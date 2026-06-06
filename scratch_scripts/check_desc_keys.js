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

let descCount = 0;
let descBytes = 0;
const descBySection = {};

keyvals.forEach(kv => {
  const k = kv.key.trim().toLowerCase().replace(/`/g, '');
  if (k.endsWith('desc') || k.includes('desc@')) {
    descCount++;
    const bytes = Buffer.byteLength(kv.value, 'utf8');
    descBytes += bytes;
    descBySection[kv.section] = (descBySection[kv.section] || 0) + bytes;
  }
});

console.log(`Total desc/Desc keys: ${descCount}`);
console.log(`Total bytes used by desc/Desc keys: ${descBytes} bytes`);
console.log(`\nBytes used by desc/Desc keys per section:`);
Object.entries(descBySection)
  .sort((a, b) => b[1] - a[1])
  .forEach(([sec, bytes]) => {
    console.log(`  ${sec}: ${bytes} bytes`);
  });
