const fs = require('fs');
const path = require('path');

const block1Path = path.join(__dirname, 'block_2567885632.txt');
const block2Path = path.join(__dirname, 'block_3753182381_exact.txt');

function parseBlockText(text, lineSeparator) {
  let inMultilineValue = false;
  let currentKey = '';
  let currentValue = '';
  
  // Track current section
  let currentSection = '';
  
  const elements = [];
  
  let lines = text.split(lineSeparator);
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    
    // Check if we are starting a section
    // Section matches e.g. "basic="
    const sectionMatch = line.match(/^([a-zA-Z0-9_]+)=$/);
    if (sectionMatch) {
      currentSection = sectionMatch[1];
      elements.push({ type: 'section_header', name: currentSection });
      continue;
    }
    
    if (line.trim() === '{') {
      elements.push({ type: 'section_start', section: currentSection });
      continue;
    }
    if (line.trim() === '}') {
      elements.push({ type: 'section_end', section: currentSection });
      // We don't reset section immediately, but keep it or not.
      continue;
    }
    
    if (inMultilineValue) {
      currentValue += lineSeparator + line;
      if (line.endsWith('`')) {
        inMultilineValue = false;
        elements.push({ type: 'keyval', section: currentSection, key: currentKey, value: currentValue });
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
          elements.push({ type: 'keyval', section: currentSection, key: prefix + key, value: value });
        }
      } else {
        elements.push({ type: 'raw', text: line });
      }
    }
  }
  return elements;
}

function analyze(filePath, name) {
  const text = fs.readFileSync(filePath, 'utf8');
  const elements = parseBlockText(text, filePath.includes('3753182381') ? '\r\n' : '\n');
  const keyvals = elements.filter(el => el.type === 'keyval');
  
  console.log(`\n=== Analysis for ${name} ===`);
  console.log(`Total elements: ${elements.length}`);
  console.log(`Total keyvals: ${keyvals.length}`);
  
  const sectionCounts = {};
  const sectionSizes = {};
  
  keyvals.forEach(kv => {
    const sec = kv.section || '(none)';
    sectionCounts[sec] = (sectionCounts[sec] || 0) + 1;
    sectionSizes[sec] = (sectionSizes[sec] || 0) + Buffer.byteLength(kv.value, 'utf8');
  });
  
  console.log('Sections by number of keys:');
  Object.entries(sectionCounts)
    .sort((a, b) => b[1] - a[1])
    .forEach(([sec, count]) => {
      console.log(`  ${sec}: ${count} keys, total value size: ${sectionSizes[sec]} bytes`);
    });
}

analyze(block1Path, 'Block 1 (DLC/Anniversary)');
analyze(block2Path, 'Block 2 (Base/Menus)');
