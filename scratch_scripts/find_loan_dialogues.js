const fs = require('fs');
const path = require('path');

const cachePath = path.join(__dirname, 'pt_translation_cache.json');
if (!fs.existsSync(cachePath)) {
  console.error('Cache não encontrado!');
  process.exit(1);
}

const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

console.log('=== Buscando termos de empréstimo/banco no cache ===');
for (const [en, pt] of Object.entries(cache)) {
  const enLower = en.toLowerCase();
  if (enLower.includes('loan') || enLower.includes('bank') || enLower.includes('borrow') || enLower.includes('debt') || enLower.includes('trovin')) {
    console.log(`EN: "${en}"`);
    console.log(`PT: "${pt}"`);
    console.log('-'.repeat(50));
  }
}
