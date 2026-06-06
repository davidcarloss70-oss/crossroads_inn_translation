const fs = require('fs');
const path = require('path');

const block2Path = path.join(__dirname, 'block_3753182381_exact.txt');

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
      continue;
    }
    if (line.trim() === '{' || line.trim() === '}') continue;
    
    if (inMultilineValue) {
      currentValue += lineSeparator + line;
      if (line.endsWith('`')) {
        inMultilineValue = false;
        elements.push({ section: currentSection, key: currentKey, value: currentValue });
      }
    } else {
      const match = line.match(/^(\s*)([^=]+)=(.*)$/);
      if (match) {
        const prefix = match[1];
        const key = match[2];
        let value = match[3];
        
        if (value.startsWith('`') && !value.endsWith('`')) {
          inMultilineValue = true;
          currentKey = prefix + key;
          currentValue = value;
        } else {
          elements.push({ section: currentSection, key: prefix + key, value: value });
        }
      }
    }
  }
  return elements;
}

const text = fs.readFileSync(block2Path, 'utf8');
const keyvals = parseBlockText(text, '\r\n');

function printSample(section, count = 10) {
  console.log(`\n=== Sample keys for section: ${section} ===`);
  const filtered = keyvals.filter(kv => kv.section === section);
  console.log(`Total keys in this section: ${filtered.length}`);
  filtered.slice(0, count).forEach(kv => {
    console.log(`  Key: ${kv.key.trim()} => Value: ${kv.value}`);
  });
}

printSample('location', 5);
printSample('lore', 5);
printSample('song', 5);
printSample('workers', 5);
printSample('ObjectTrait', 5);
printSample('opinion', 5);
