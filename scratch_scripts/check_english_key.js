const fs = require('fs');
const path = require('path');

const cachePath = path.join(__dirname, 'pt_translation_cache.json');
const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

const searchStr = "Good job! Remember that all tasks";
console.log('=== Buscando a chave no cache ===');
let found = false;
for (const [en, pt] of Object.entries(cache)) {
  if (en.toLowerCase().includes(searchStr.toLowerCase())) {
    console.log(`EN: "${en}"`);
    console.log(`PT: "${pt}"`);
    found = true;
  }
}
if (!found) {
  console.log('Chave não encontrada no cache.');
}
