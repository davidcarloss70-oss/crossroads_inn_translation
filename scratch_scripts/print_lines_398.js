const fs = require('fs');
const path = require('path');

const block2Path = path.join(__dirname, 'block_3753182381_exact.txt');
const text = fs.readFileSync(block2Path, 'utf8');
const lines = text.split('\r\n');

for (let i = 390; i <= 405; i++) {
  console.log(`Line ${i}: ${lines[i-1]}`);
}
