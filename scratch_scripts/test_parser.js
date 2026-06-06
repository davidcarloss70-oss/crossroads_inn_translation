const fs = require('fs');

const text = fs.readFileSync('en_text.txt', 'utf8');

let parsedKeys = 0;
let inMultilineValue = false;
let currentKey = '';
let currentValue = '';
const elements = [];

// Split by newlines, but preserve the exact newline characters in the reconstructed file
let lines = text.split(/\r?\n/);

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  if (inMultilineValue) {
    currentValue += '\n' + line;
    if (line.endsWith('`')) {
      inMultilineValue = false;
      elements.push({ type: 'keyval', key: currentKey, value: currentValue });
      parsedKeys++;
    }
  } else {
    // Check if it's a key=value line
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
        elements.push({ type: 'keyval', key: prefix + key, value: value });
        parsedKeys++;
      }
    } else {
      elements.push({ type: 'raw', text: line });
    }
  }
}

console.log('Total parsed keys:', parsedKeys);

// Test reconstruct
let reconstructed = '';
for (const el of elements) {
  if (el.type === 'raw') {
    reconstructed += el.text + '\n';
  } else {
    reconstructed += el.key + '=' + el.value + '\n';
  }
}
reconstructed = reconstructed.replace(/\n$/, '');

const original = text.replace(/\r/g, '');
if (reconstructed === original) {
  console.log('Reconstruction matches original!');
} else {
  console.log('Reconstruction DOES NOT match original!');
  fs.writeFileSync('reconstructed.txt', reconstructed);
}
