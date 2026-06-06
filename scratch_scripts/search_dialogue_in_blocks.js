const fs = require('fs');
const path = require('path');

const targetStr = "That's more like it!";

const files = [
  'en_text.txt',
  'block_2567885632.txt',
  'block_3753182381_exact.txt',
  'pt_text.txt',
  'pt_text2.txt'
];

files.forEach(f => {
  const p = path.join(__dirname, f);
  if (fs.existsSync(p)) {
    const text = fs.readFileSync(p, 'utf8');
    if (text.includes(targetStr)) {
      console.log(`Found "${targetStr}" in ${f}`);
    } else {
      console.log(`NOT found in ${f}`);
    }
  } else {
    console.log(`File not found: ${f}`);
  }
});
