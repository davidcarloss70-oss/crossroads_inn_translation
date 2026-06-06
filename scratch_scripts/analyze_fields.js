const fs = require('fs');

const orig = fs.readFileSync('block_3753182381_exact.txt', 'utf8');
const lines = orig.split('\r\n');

const formats = new Set();
for (const line of lines) {
  const match = line.match(/^\s*([^=]+)=(.*)$/);
  if (match) {
    let val = match[2].trim();
    
    // Abstract the value format
    let fmt = '';
    if (val.startsWith('[`') && val.endsWith('`]')) {
      fmt = '[``]';
    } else if (val.startsWith('`') && val.endsWith('`')) {
      fmt = '``';
    } else if (val.startsWith('[') && val.endsWith(']')) {
      fmt = '[]';
    } else if (val.includes('`')) {
      fmt = 'has-tick';
    } else {
      fmt = 'plain';
    }
    formats.add(fmt);
  }
}

console.log('Value formats present in file:');
console.log(Array.from(formats));
