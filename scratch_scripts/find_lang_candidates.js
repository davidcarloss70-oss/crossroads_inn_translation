const fs = require('fs');

const jsonPath = 'clean_mapped_files.json';
if (!fs.existsSync(jsonPath)) {
  console.log('JSON não encontrado!');
  process.exit(1);
}

const files = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

// Filtra arquivos com tamanho próximo a 22787 (por exemplo, entre 22000 e 24000)
const candidates = files.filter(f => {
  const s = Number(f.size);
  return s >= 22000 && s <= 24000;
});

console.log(`Encontrados ${candidates.length} arquivos candidatos com tamanho de 22 KB a 24 KB:`);
candidates.forEach(f => {
  console.log(`File #${f.index}: "${f.name}" | Size: ${f.size} | Offset: ${f.offset}`);
});
