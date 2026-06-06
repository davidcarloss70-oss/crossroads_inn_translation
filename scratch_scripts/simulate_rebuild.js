const fs = require('fs');
const path = require('path');

const originalPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const cachePath = 'pt_translation_cache.json';

const block1Offset = 2567885632;
const block1Limit = 506216;

const block2Offset = 3753182381;
const block2Limit = 513571;

let cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

// Fix "Resume" translation in cache
cache["Resume"] = "Retomar";

function isTranslatable(str) {
  if (!/[a-zA-Z]/.test(str)) return false;
  if (str.length < 2 && !/[A-Za-z]/.test(str)) return false;
  return true;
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

function parseBlockText(text, lineSeparator) {
  let inMultilineValue = false;
  let currentKey = '';
  let currentValue = '';
  let currentSection = '';
  const elements = [];
  
  let lines = text.split(lineSeparator);
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    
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

function simulateBlock(offset, limit, lineSeparator, blockName) {
  const fd = fs.openSync(originalPak, 'r');
  const buf = Buffer.alloc(limit);
  fs.readSync(fd, buf, 0, limit, offset);
  fs.closeSync(fd);
  
  const originalText = buf.toString('utf8');
  const elements = parseBlockText(originalText, lineSeparator);
  
  let totalKeys = 0;
  let translatedKeys = 0;
  let emptiedKeys = 0;
  
  for (const el of elements) {
    if (el.type === 'keyval') {
      totalKeys++;
      const sec = el.section || '';
      const k = el.key.trim().toLowerCase().replace(/`/g, '');
      
      // Determine if it should be emptied
      const isSong = sec === 'song';
      const isWorkers = sec === 'workers';
      const isLoreDesc = sec === 'lore' && (k.endsWith('desc') || k.includes('desc@'));
      const isLocationDesc = sec === 'location' && (k.endsWith('desc') || k.includes('desc@'));
      
      if (isSong || isWorkers || isLoreDesc || isLocationDesc) {
        emptiedKeys++;
        // Replace value with dot, keeping backticks if present
        if (el.originalValue.startsWith('`') && el.originalValue.endsWith('`')) {
          el.value = '`.`';
        } else {
          el.value = '.';
        }
      } else {
        const val = el.originalValue;
        if (isTranslatable(val)) {
          translatedKeys++;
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
  
  const reconstructed = buildBlockText(elements, lineSeparator);
  const size = Buffer.byteLength(reconstructed, 'utf8');
  
  console.log(`\n=== Simulation for ${blockName} ===`);
  console.log(`Total keyvals: ${totalKeys}`);
  console.log(`Emptied keyvals: ${emptiedKeys}`);
  console.log(`Translated keyvals: ${translatedKeys}`);
  console.log(`Reconstructed size: ${size} bytes (Limit: ${limit} bytes)`);
  console.log(`Remaining space: ${limit - size} bytes`);
  if (size > limit) {
    console.error(`ERROR: Size exceeds limit by ${size - limit} bytes!`);
  } else {
    console.log(`SUCCESS: Block fits with ${limit - size} bytes of padding!`);
  }
}

simulateBlock(block1Offset, block1Limit, '\n', 'Block 1');
simulateBlock(block2Offset, block2Limit, '\r\n', 'Block 2');
