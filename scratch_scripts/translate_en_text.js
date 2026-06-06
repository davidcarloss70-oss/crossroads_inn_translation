const fs = require('fs');

const enTextPath = 'en_text.txt';
const cachePath = 'pt_translation_cache.json';

const textLimit = 506216;
const textBuf = fs.readFileSync(enTextPath).subarray(0, textLimit);
const originalText = textBuf.toString('utf8');

let inMultilineValue = false;
let currentKey = '';
let currentValue = '';
const elements = [];

let lines = originalText.split(/\n/);

for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  
  if (inMultilineValue) {
    currentValue += '\n' + line;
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
  // If it's just a number or very short, skip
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

async function translateBatch(batch) {
  let retries = 3;
  while (retries > 0) {
    try {
      // Use a separator that translate won't mess up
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

function buildReconstructed(els) {
  let reconstructed = '';
  for (let i = 0; i < els.length; i++) {
    const el = els[i];
    if (el.type === 'raw') {
      reconstructed += el.text + '\n';
    } else {
      reconstructed += el.key + '=' + el.value + '\n';
    }
  }
  return reconstructed.replace(/\n$/, '');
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
  console.log(`Need to translate ${uniqueToTranslate.length} unique strings.`);
  
  const batchSize = 25;
  for (let i = 0; i < uniqueToTranslate.length; i += batchSize) {
    const batch = uniqueToTranslate.slice(i, i + batchSize);
    
    // Check if total URL length is too large
    if (encodeURIComponent(batch.join('\n[|||]\n')).length > 7000) {
      console.log('Batch URL too large, falling back to individual translation for this batch');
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
    
    if (i % 250 === 0) {
        fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2));
        console.log(`Translated ${Math.min(i + batchSize, uniqueToTranslate.length)} / ${uniqueToTranslate.length}`);
    }
    await sleep(250);
  }
  
  fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2));
  console.log('Translation step complete!');
  
  // Apply translations
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    if (el.type === 'keyval') {
      const val = el.originalValue;
      if (isTranslatable(val)) {
        const cleanVal = stripFormatting(val);
        let ptVal = cache[cleanVal] || cleanVal;
        ptVal = ptVal.replace(/\$/g, '$$'); // Escape $ for replace
        el.value = restoreFormatting(val, ptVal);
      }
    }
  }
  
  // Try to build and check size
  let reconstructed = buildReconstructed(elements);
  let size = Buffer.byteLength(reconstructed, 'utf8');
  console.log('Initial Reconstructed size:', size);
  
  if (size > textLimit) {
    console.log(`Size exceeds limit ${textLimit}! Truncating longest strings back to English...`);
    
    // Sort elements by the amount of bytes they ADDED to the file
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
    
    // Sort descending by diff (revert the ones that grew the most first)
    growEls.sort((a, b) => b.diff - a.diff);
    
    for (const g of growEls) {
      const el = elements[g.index];
      el.value = el.originalValue; // revert to english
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
  
  fs.writeFileSync('pt_text.txt', reconstructed, 'utf8');
  console.log('Saved to pt_text.txt');
}

main().catch(console.error);
