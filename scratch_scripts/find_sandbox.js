const fs = require('fs');
const path = require('path');

const cachePath = path.join(__dirname, 'pt_translation_cache.json');
const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

console.log('=== Buscando "MainMenuSand" ou chaves similares no cache ===');
for (const [key, val] of Object.entries(cache)) {
  if (key.includes('MainMenuSand') || key.toLowerCase().includes('sandbox') || val.toLowerCase().includes('caixa') || val.toLowerCase().includes('sand')) {
    console.log(`Cache: "${key}" -> "${val}"`);
  }
}

const block2Path = path.join(__dirname, 'block_3753182381_exact.txt');
if (fs.existsSync(block2Path)) {
  console.log('\n=== Buscando no block_3753182381_exact.txt ===');
  const text = fs.readFileSync(block2Path, 'utf8');
  const lines = text.split('\r\n');
  lines.forEach((line, idx) => {
    if (line.includes('MainMenuSand') || line.toLowerCase().includes('sandbox') || line.toLowerCase().includes('caixa')) {
      console.log(`Line ${idx+1}: ${line}`);
    }
  });
}
