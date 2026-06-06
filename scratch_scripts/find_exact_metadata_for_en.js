const fs = require('fs');

const jsonPath = 'pak_mapped_files_correct.json';
if (!fs.existsSync(jsonPath)) {
  console.log('JSON não encontrado!');
  process.exit(1);
}

const files = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

// O offset de início do inglês é 2567885339
const enOffset = 2567885339;

console.log('Buscando entradas na tabela de metadados com offsets próximos ao do Inglês...');

const matches = [];
for (const f of files) {
  const off = Number(f.offset);
  if (off > 0 && Math.abs(off - enOffset) < 1000000) {
    matches.push(f);
  }
}

matches.sort((a, b) => Math.abs(Number(a.offset) - enOffset) - Math.abs(Number(b.offset) - enOffset));

console.log(`Encontradas ${matches.length} entradas próximas:`);
matches.slice(0, 10).forEach(m => {
  console.log(`Entry #${m.index}: Name="${m.name}" | Size=${m.size} | Offset=${m.offset} | Distância=${Number(m.offset) - enOffset}`);
});
