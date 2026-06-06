const fs = require('fs');
const path = require('path');

const cachePath = path.join(__dirname, 'pt_translation_cache.json');
const block2Path = path.join(__dirname, 'block_3753182381_exact.txt');

const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

console.log('=== Checking cache for "Resume" ===');
for (const [en, pt] of Object.entries(cache)) {
  if (en.toLowerCase() === 'resume' || pt.toLowerCase() === 'currículo' || pt.toLowerCase() === 'curriculo') {
    console.log(`Cache entry: "${en}" => "${pt}"`);
  }
}

console.log('\n=== Checking Block 2 keys/values containing "Resume" or "Currículo" ===');
const text = fs.readFileSync(block2Path, 'utf8');
const lines = text.split('\r\n');
lines.forEach((line, idx) => {
  if (line.toLowerCase().includes('resume') || line.toLowerCase().includes('currículo') || line.toLowerCase().includes('curriculo')) {
    console.log(`Line ${idx+1}: ${line}`);
  }
});
