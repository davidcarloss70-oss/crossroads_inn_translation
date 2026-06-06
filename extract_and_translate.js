const fs = require('fs');
const path = require('path');

let gameBinDir = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin';
if (fs.existsSync(path.join(__dirname, 'config.json'))) {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
    if (cfg.gameBinDir) gameBinDir = cfg.gameBinDir;
  } catch (err) {
    console.warn('Erro ao ler config.json, usando o caminho padrão.');
  }
}
const originalPak = path.join(gameBinDir, 'Project - Copia.pak');
const activePak = path.join(gameBinDir, 'Project.pak');
const cachePath = path.join(__dirname, 'pt_translation_cache.json');

const block1Offset = 2567885632;
const block1Limit = 506216;

const block2Offset = 3753182381;
const block2Limit = 513571;

let cache = {};
if (fs.existsSync(cachePath)) {
  cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
}

// Guarantee that "Resume" translates to "Retomar" instead of "Currículo"
cache["Resume"] = "Retomar";
fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2));

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function isTranslatable(str) {
  if (!/[a-zA-Z]/.test(str)) return false;
  if (str.length < 2 && !/[A-Za-z]/.test(str)) return false;
  return true;
}

// Sophisticated formatting stripper
function stripFormatting(str) {
  let prefix = '';
  let suffix = '';
  let parts = [];
  
  if (str.startsWith('[') && str.endsWith(']')) {
    prefix = '[';
    suffix = ']';
    const inner = str.slice(1, -1);
    const rawParts = inner.split('~');
    for (const part of rawParts) {
      if (part.startsWith('`') && part.endsWith('`')) {
        parts.push({ text: part.slice(1, -1), prefix: '`', suffix: '`' });
      } else {
        parts.push({ text: part, prefix: '', suffix: '' });
      }
    }
  } else if (str.startsWith('`') && str.endsWith('`')) {
    prefix = '`';
    suffix = '`';
    parts.push({ text: str.slice(1, -1), prefix: '', suffix: '' });
  } else {
    parts.push({ text: str, prefix: '', suffix: '' });
  }
  
  return { prefix, suffix, parts };
}

function restoreFormatting(formatObj, translatedParts) {
  const reconstructedParts = [];
  for (let i = 0; i < formatObj.parts.length; i++) {
    const p = formatObj.parts[i];
    reconstructedParts.push(p.prefix + translatedParts[i] + p.suffix);
  }
  const inner = reconstructedParts.join('~');
  return formatObj.prefix + inner + formatObj.suffix;
}

async function translateSingle(str) {
  let retries = 2;
  while (retries > 0) {
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=${encodeURIComponent(str)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      return json[0].map(x => x[0]).join('').trim();
    } catch (err) {
      retries--;
      await sleep(1000);
    }
  }
  return str;
}

async function translateBatch(batch) {
  let retries = 3;
  while (retries > 0) {
    try {
      const batchText = batch.join('\n[|||]\n');
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=${encodeURIComponent(batchText)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json || !json[0]) throw new Error('Invalid JSON format');
      
      let translated = json[0].map(x => x[0]).join('');
      let lines = translated.split(/\n?\[\s*\|\|\|\s*\]\n?/gi).map(l => l.trim());
      
      if (lines.length === batch.length) {
        return lines;
      }
      throw new Error(`Length mismatch: got ${lines.length}, expected ${batch.length}`);
    } catch (err) {
      retries--;
      if (retries === 0) {
        let individual = [];
        for (const str of batch) {
          individual.push(await translateSingle(str));
          await sleep(150);
        }
        return individual;
      }
      await sleep(1000);
    }
  }
}

function parseBlockText(text, lineSeparator) {
  let inMultilineValue = false;
  let currentKey = '';
  let currentValue = '';
  let currentSection = '';
  const elements = [];
  
  let lines = text.split(lineSeparator);
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    
    // Check if section header starts
    const sectionMatch = line.match(/^([a-zA-Z0-9_]+)=$/);
    if (sectionMatch) {
      currentSection = sectionMatch[1];
      elements.push({ type: 'section_header', name: currentSection, text: line });
      continue;
    }
    
    if (line.trim() === '{') {
      elements.push({ type: 'section_start', section: currentSection, text: line });
      continue;
    }
    if (line.trim() === '}') {
      elements.push({ type: 'section_end', section: currentSection, text: line });
      continue;
    }
    
    if (inMultilineValue) {
      currentValue += lineSeparator + line;
      if (line.endsWith('`')) {
        inMultilineValue = false;
        elements.push({ type: 'keyval', section: currentSection, key: currentKey, value: currentValue, originalValue: currentValue });
      }
    } else {
      const match = line.match(/^(\s*)([^=]+)=(.*)$/);
      if (match && !line.trim().startsWith('{') && !line.trim().startsWith('}')) {
        const prefix = match[1];
        const key = match[2];
        let value = match[3];
        
        if (value.startsWith('`') && !value.endsWith('`')) {
          inMultilineValue = true;
          currentKey = prefix + key;
          currentValue = value;
        } else {
          elements.push({ type: 'keyval', section: currentSection, key: prefix + key, value: value, originalValue: value });
        }
      } else {
        elements.push({ type: 'raw', text: line });
      }
    }
  }
  return elements;
}

function buildBlockText(elements, lineSeparator) {
  let reconstructed = '';
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    if (el.type === 'raw') {
      reconstructed += el.text + lineSeparator;
    } else if (el.type === 'section_header') {
      reconstructed += el.text + lineSeparator;
    } else if (el.type === 'section_start') {
      reconstructed += el.text + lineSeparator;
    } else if (el.type === 'section_end') {
      reconstructed += el.text + lineSeparator;
    } else {
      reconstructed += el.key + '=' + el.value + lineSeparator;
    }
  }
  return reconstructed.substring(0, reconstructed.length - lineSeparator.length);
}

async function processBlock(blockId, offset, limit, lineSeparator) {
  console.log(`\n--- Processing Block ${blockId} (offset ${offset}, limit ${limit}) ---`);
  
  const fdOrig = fs.openSync(originalPak, 'r');
  const buf = Buffer.alloc(limit);
  fs.readSync(fdOrig, buf, 0, limit, offset);
  fs.closeSync(fdOrig);
  
  const originalText = buf.toString('utf8');
  const elements = parseBlockText(originalText, lineSeparator);
  
  console.log(`Parsed ${elements.length} elements`);
  
  const toTranslate = [];
  for (const el of elements) {
    if (el.type === 'keyval') {
      const sec = el.section || '';
      const k = el.key.trim().toLowerCase().replace(/`/g, '');
      
      const isSong = sec === 'song';
      const isLoreDesc = sec === 'lore' && (k.endsWith('desc') || k.includes('desc@'));
      const isLocationDesc = sec === 'location' && (k.endsWith('desc') || k.includes('desc@'));
      const isLowPriority = isSong || isLoreDesc || isLocationDesc;
      
      if (isLowPriority) {
        continue;
      }
      
      const val = el.value;
      if (isTranslatable(val)) {
        const fmt = stripFormatting(val);
        for (const p of fmt.parts) {
          if (isTranslatable(p.text) && !cache[p.text]) {
            toTranslate.push(p.text);
          }
        }
      }
    }
  }
  
  const uniqueToTranslate = [...new Set(toTranslate)];
  console.log(`Need to translate ${uniqueToTranslate.length} unique strings.`);
  
  if (uniqueToTranslate.length > 0) {
    const batchSize = 25;
    for (let i = 0; i < uniqueToTranslate.length; i += batchSize) {
      const batch = uniqueToTranslate.slice(i, i + batchSize);
      if (encodeURIComponent(batch.join('\n[|||]\n')).length > 7000) {
        for (const str of batch) {
          cache[str] = await translateSingle(str);
          await sleep(100);
        }
      } else {
        const results = await translateBatch(batch);
        for (let j = 0; j < batch.length; j++) {
          cache[batch[j]] = results[j];
        }
      }
      fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2));
      console.log(`Translated ${Math.min(i + batchSize, uniqueToTranslate.length)} / ${uniqueToTranslate.length}`);
      await sleep(250);
    }
  }
  
  // Apply translations & Low Priority Space Saving
  for (const el of elements) {
    if (el.type === 'keyval') {
      const sec = el.section || '';
      const k = el.key.trim().toLowerCase().replace(/`/g, '');
      
      const isSong = sec === 'song';
      const isLoreDesc = sec === 'lore' && (k.endsWith('desc') || k.includes('desc@'));
      const isLocationDesc = sec === 'location' && (k.endsWith('desc') || k.includes('desc@'));
      const isLowPriority = isSong || isLoreDesc || isLocationDesc;
      
      if (isLowPriority) {
        if (el.originalValue.startsWith('`') && el.originalValue.endsWith('`')) {
          el.value = '`.`';
        } else {
          el.value = '.';
        }
      } else {
        const val = el.originalValue;
        if (isTranslatable(val)) {
          const fmt = stripFormatting(val);
          const translatedParts = [];
          for (const p of fmt.parts) {
            if (isTranslatable(p.text)) {
              let ptVal = cache[p.text] || p.text;
              ptVal = ptVal.replace(/\$/g, '$$');
              translatedParts.push(ptVal);
            } else {
              translatedParts.push(p.text);
            }
          }
          el.value = restoreFormatting(fmt, translatedParts);
        }
      }
    }
  }
  
  let reconstructed = buildBlockText(elements, lineSeparator);
  let size = Buffer.byteLength(reconstructed, 'utf8');
  console.log(`Initial reconstructed size: ${size}`);
  
  if (size > limit) {
    console.log(`Size ${size} exceeds limit ${limit}! Shrinking...`);
    const growEls = [];
    for (let i = 0; i < elements.length; i++) {
      const el = elements[i];
      if (el.type === 'keyval' && el.value !== el.originalValue) {
        const origSize = Buffer.byteLength(el.originalValue, 'utf8');
        const newSize = Buffer.byteLength(el.value, 'utf8');
        const diff = newSize - origSize;
        if (diff > 0) {
          growEls.push({ index: i, diff });
        }
      }
    }
    
    growEls.sort((a, b) => b.diff - a.diff);
    
    for (const g of growEls) {
      const el = elements[g.index];
      el.value = el.originalValue;
      reconstructed = buildBlockText(elements, lineSeparator);
      size = Buffer.byteLength(reconstructed, 'utf8');
      if (size <= limit) {
        break;
      }
    }
  }
  
  size = Buffer.byteLength(reconstructed, 'utf8');
  console.log(`Final size after possible shrink: ${size}`);
  
  if (size < limit) {
    const padding = limit - size;
    reconstructed += ' '.repeat(padding);
    console.log(`Padded with ${padding} spaces.`);
  }
  
  // Verify line endings
  const checkBuf = Buffer.from(reconstructed, 'utf8');
  let badLf = 0;
  for (let i = 0; i < checkBuf.length; i++) {
    if (checkBuf[i] === 10) {
      if (lineSeparator === '\r\n') {
        if (i === 0 || checkBuf[i-1] !== 13) {
          badLf++;
        }
      } else {
        if (i > 0 && checkBuf[i-1] === 13) {
          badLf++;
        }
      }
    }
  }
  console.log(`Line endings verification: Mismatches = ${badLf}`);
  
  // Inject
  console.log(`Injecting into ${activePak}...`);
  const fdActive = fs.openSync(activePak, 'r+');
  fs.writeSync(fdActive, Buffer.from(reconstructed, 'utf8'), 0, limit, offset);
  fs.closeSync(fdActive);
  console.log(`Successfully patched Block ${blockId}!`);
}

async function main() {
  if (!fs.existsSync(originalPak)) {
    console.error('Backup pak not found!');
    process.exit(1);
  }
  
  await processBlock(1, block1Offset, block1Limit, '\n');
  await processBlock(2, block2Offset, block2Limit, '\r\n');
  
  console.log('\nAll blocks successfully processed and injected!');
}

main().catch(console.error);
