const fs = require('fs');
const path = require('path');

const originalPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const cachePath = 'pt_translation_cache.json';

const block2Offset = 3753182381;
const block2Limit = 513571;

const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

const fd = fs.openSync(originalPak, 'r');
const buf = Buffer.alloc(block2Limit);
fs.readSync(fd, buf, 0, block2Limit, block2Offset);
fs.closeSync(fd);

const text = buf.toString('utf8');

let inMultilineValue = false;
let currentKey = '';
let currentValue = '';
const elements = [];

let lines = text.split('\r\n');

let currentCategory = '';

for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  
  const catMatch = line.match(/^([a-zA-Z0-9_]+)=$/);
  if (catMatch) {
    currentCategory = catMatch[1];
  }
  
  if (inMultilineValue) {
    currentValue += '\r\n' + line;
    if (line.endsWith('`')) {
      inMultilineValue = false;
      elements.push({ type: 'keyval', key: currentKey, value: currentValue, originalValue: currentValue, category: currentCategory });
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
        elements.push({ type: 'keyval', key: prefix + key, value: value, originalValue: value, category: currentCategory });
      }
    } else {
      elements.push({ type: 'raw', text: line });
    }
  }
}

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

function isTranslatable(str) {
  if (!/[a-zA-Z]/.test(str)) return false;
  if (str.length < 2 && !/[A-Za-z]/.test(str)) return false;
  return true;
}

let totalGrowth = 0;

for (const el of elements) {
  if (el.type === 'keyval' && isTranslatable(el.value)) {
    const fmt = stripFormatting(el.originalValue);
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
    const ptValue = restoreFormatting(fmt, translatedParts);
    
    const origSize = Buffer.byteLength(el.originalValue, 'utf8');
    const newSize = Buffer.byteLength(ptValue, 'utf8');
    const diff = newSize - origSize;
    
    if (diff > 0) {
      totalGrowth += diff;
    }
  }
}

console.log(`Block 2 Total Growth: ${totalGrowth} bytes`);
