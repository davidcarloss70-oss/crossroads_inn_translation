const fs = require('fs');
const path = require('path');

const cachePath = path.join(__dirname, 'pt_translation_cache.json');
if (!fs.existsSync(cachePath)) {
  console.error('Cache não encontrado!');
  process.exit(1);
}

const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

console.log('=== Buscando chamadas de Var( ou VarAdd( no cache ===');
for (const [en, pt] of Object.entries(cache)) {
  if (en.includes('Var(') || en.includes('VarAdd(') || en.includes('TrovinDebt(')) {
    if (en !== pt) {
      console.log(`EN: "${en}"`);
      console.log(`PT: "${pt}"`);
      console.log('-'.repeat(50));
    }
  }
}
