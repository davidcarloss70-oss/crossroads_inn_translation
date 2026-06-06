const fs = require('fs');
const path = require('path');

const cachePath = 'pt_translation_cache.json';
const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

let total = 0;
let greater = 0;
let maxExcess = 0;

Object.keys(cache).forEach(en => {
  // Ignorar chaves longas com metadados ou estruturais
  if (en.includes('\u0000') || en.includes('Dialogue') || en.length > 1000) return;
  
  const pt = cache[en];
  total++;
  if (pt.length > en.length) {
    greater++;
    const excess = pt.length - en.length;
    if (excess > maxExcess) {
      maxExcess = excess;
    }
    if (excess > 10) {
      console.log(`Excesso > 10 chars:\n  EN (${en.length}): "${en}"\n  PT (${pt.length}): "${pt}"\n  Excesso: ${excess}\n`);
    }
  }
});

console.log(`Total de falas analisadas: ${total}`);
console.log(`Falas em PT maiores que EN: ${greater} (${((greater/total)*100).toFixed(1)}%)`);
console.log(`Excesso máximo de caracteres: ${maxExcess}`);
