const fs = require('fs');
const path = require('path');

const cachePath = path.join(__dirname, 'pt_translation_cache.json');
if (!fs.existsSync(cachePath)) {
  console.error('Cache não encontrado!');
  process.exit(1);
}

const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

console.log('--- Buscando termos com # no cache ---');
let count = 0;
for (const [en, pt] of Object.entries(cache)) {
  const matchesEn = en.match(/#[a-zA-Z0-9_]+/g);
  const matchesPt = pt.match(/#[a-zA-Z0-9_]+/g);
  
  if (matchesEn || matchesPt) {
    console.log(`EN: "${en}"`);
    console.log(`PT: "${pt}"`);
    console.log(`EN tags: ${matchesEn ? matchesEn.join(', ') : 'none'}`);
    console.log(`PT tags: ${matchesPt ? matchesPt.join(', ') : 'none'}`);
    console.log('-'.repeat(40));
    count++;
  }
}
console.log(`Total de entradas com tags #: ${count}`);
