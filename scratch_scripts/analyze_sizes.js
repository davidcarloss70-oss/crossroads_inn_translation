const fs = require('fs');

const originalPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const block1Offset = 2567885632;
const block1Limit = 506216;

const fd = fs.openSync(originalPak, 'r');
const buf = Buffer.alloc(block1Limit);
fs.readSync(fd, buf, 0, block1Limit, block1Offset);
fs.closeSync(fd);

const text = buf.toString('utf8');
const lines = text.split('\n');

const catSizes = {};
let currentCategory = 'unknown';
let currentCategoryText = '';

for (const line of lines) {
  const catMatch = line.match(/^([a-zA-Z0-9_]+)=$/);
  if (catMatch) {
    catSizes[currentCategory] = (catSizes[currentCategory] || 0) + Buffer.byteLength(currentCategoryText, 'utf8');
    currentCategory = catMatch[1];
    currentCategoryText = '';
  } else {
    currentCategoryText += line + '\n';
  }
}
catSizes[currentCategory] = (catSizes[currentCategory] || 0) + Buffer.byteLength(currentCategoryText, 'utf8');

console.log('Original sizes per category in Block 1:');
const sorted = Object.entries(catSizes).sort((a,b)=>b[1]-a[1]);
sorted.forEach(([cat, size]) => console.log(`${cat}: ${size} bytes`));
