const fs = require('fs');

const originalPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const activePak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const cachePath = 'pt_translation_cache.json';
const sourceFile = 'block_3753182381_exact.txt';

const startOffset = 3753182381;
const textLimit = 513571;

if (!fs.existsSync(sourceFile)) {
  console.error(`Source file not found: ${sourceFile}`);
  process.exit(1);
}

const originalText = fs.readFileSync(sourceFile, 'utf8');

// Parse keys
let inMultilineValue = false;
let currentKey = '';
let currentValue = '';
const elements = [];

// Split strictly by \r\n
let lines = originalText.split('\r\n');

for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  
  if (inMultilineValue) {
    currentValue += '\r\n' + line;
    if (line.endsWith('`')) {
      inMultilineValue = false;
      elements.push({ type: 'keyval', key: currentKey, value: currentValue, originalValue: currentValue });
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
        elements.push({ type: 'keyval', key: prefix + key, value: value, originalValue: value });
      }
    } else {
      elements.push({ type: 'raw', text: line });
    }
  }
}

let cache = {};
if (fs.existsSync(cachePath)) {
  cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function isTranslatable(str) {
  if (!/[a-zA-Z]/.test(str)) return false;
  if (str.length < 2 && !/[A-Za-z]/.test(str)) return false;
  return true;
}

function stripFormatting(str) {
  let stripped = str;
  if (stripped.startsWith('`') && stripped.endsWith('`')) {
    stripped = stripped.slice(1, -1);
  }
  return stripped;
}

function restoreFormatting(original, translated) {
  if (original.startsWith('`') && original.endsWith('`')) {
    return '`' + translated + '`';
  }
  return translated;
}

function buildReconstructed(els) {
  let reconstructed = '';
  for (let i = 0; i < els.length; i++) {
    const el = els[i];
    if (el.type === 'raw') {
      reconstructed += el.text + '\r\n';
    } else {
      reconstructed += el.key + '=' + el.value + '\r\n';
    }
  }
  return reconstructed.replace(/\r\n$/, '');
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
      await sleep(500);
    }
  }
  return str;
}

async function main() {
  const toTranslate = [];
  for (const el of elements) {
    if (el.type === 'keyval') {
      const rawVal = el.value;
      if (isTranslatable(rawVal)) {
        const cleanVal = stripFormatting(rawVal);
        if (!cache[cleanVal]) {
          toTranslate.push(cleanVal);
        }
      }
    }
  }
  
  const uniqueToTranslate = [...new Set(toTranslate)];
  console.log(`Need to translate ${uniqueToTranslate.length} unique strings for Block 2 (out of ${elements.filter(e => e.type === 'keyval').length} total keys).`);
  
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
    fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2));
  }
  
  console.log('Translation step complete!');
  
  // Apply translations
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    if (el.type === 'keyval') {
      const val = el.originalValue;
      if (isTranslatable(val)) {
        const cleanVal = stripFormatting(val);
        let ptVal = cache[cleanVal] || cleanVal;
        ptVal = ptVal.replace(/\$/g, '$$');
        el.value = restoreFormatting(val, ptVal);
      }
    }
  }
  
  // Build and check size
  let reconstructed = buildReconstructed(elements);
  let size = Buffer.byteLength(reconstructed, 'utf8');
  console.log('Initial Reconstructed size:', size);
  
  if (size > textLimit) {
    console.log(`Size exceeds limit ${textLimit}! Truncating longest strings back to English...`);
    
    const growEls = [];
    for (let i = 0; i < elements.length; i++) {
      const el = elements[i];
      if (el.type === 'keyval' && el.value !== el.originalValue) {
        const origSize = Buffer.byteLength(el.originalValue, 'utf8');
        const newSize = Buffer.byteLength(el.value, 'utf8');
        const diff = newSize - origSize;
        if (diff > 0) {
          growEls.push({ index: i, diff: diff });
        }
      }
    }
    
    growEls.sort((a, b) => b.diff - a.diff);
    
    for (const g of growEls) {
      const el = elements[g.index];
      el.value = el.originalValue;
      reconstructed = buildReconstructed(elements);
      size = Buffer.byteLength(reconstructed, 'utf8');
      if (size <= textLimit) {
        break;
      }
    }
  }
  
  size = Buffer.byteLength(reconstructed, 'utf8');
  console.log('Final Reconstructed size:', size);
  
  if (size < textLimit) {
    const padding = textLimit - size;
    reconstructed += ' '.repeat(padding);
    console.log(`Padded with ${padding} spaces.`);
  }
  
  // Verify if it contains any \n without \r
  const checkBuf = Buffer.from(reconstructed, 'utf8');
  let badLf = 0;
  for (let i = 0; i < checkBuf.length; i++) {
    if (checkBuf[i] === 10) {
      if (i === 0 || checkBuf[i-1] !== 13) {
        badLf++;
      }
    }
  }
  console.log('Verification: LF without CR =', badLf);
  
  fs.writeFileSync('pt_text2.txt', reconstructed, 'utf8');
  console.log('Saved to pt_text2.txt');
  
  // Inject
  const ptBuf = Buffer.from(reconstructed, 'utf8');
  console.log(`Opening ${activePak} for writing...`);
  const fd = fs.openSync(activePak, 'r+');
  const written = fs.writeSync(fd, ptBuf, 0, textLimit, startOffset);
  fs.closeSync(fd);
  console.log(`Successfully wrote ${written} bytes at offset ${startOffset}!`);
}

main().catch(console.error);
