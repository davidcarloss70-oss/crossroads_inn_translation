const fs = require('fs');

const jsonPath = 'pak_mapped_files_correct.json';
if (!fs.existsSync(jsonPath)) {
  console.log('JSON não encontrado!');
  process.exit(1);
}

const files = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const maxPakSize = 14249595297n; // 14.2 GB em BigInt

console.log(`Filtrando ${files.length} entradas...`);

const cleanFiles = [];

for (const f of files) {
  if (f.name === 'UNKNOWN') continue;
  
  // Ignora nomes com caracteres estranhos/braille/chineses que sabemos serem lixo de colisão
  if (f.name.includes('쎧') || f.name.includes('⠡')) continue;

  const size = BigInt(f.size);
  const offset = BigInt(f.offset);

  if (size > 0n && offset > 0n && (offset + size) <= maxPakSize) {
    cleanFiles.push({
      index: f.index,
      name: f.name,
      nameOff: f.nameOff,
      size: size.toString(),
      offset: offset.toString(),
      origSize: f.origSize
    });
  }
}

console.log(`\nFiltro concluído! Encontrados ${cleanFiles.length} arquivos limpos e válidos.`);

fs.writeFileSync('clean_mapped_files.json', JSON.stringify(cleanFiles, null, 2), 'utf8');
console.log('Salvo em clean_mapped_files.json');

// Imprime os primeiros 50 arquivos limpos encontrados
console.log('\nPrimeiros 50 arquivos limpos:');
cleanFiles.slice(0, 50).forEach(f => {
  console.log(`File #${f.index}: "${f.name}" | Size: ${f.size} | Offset: ${f.offset}`);
});

// Busca por palavras de tradução/texto nos arquivos limpos
console.log('\nBuscando arquivos de texto/tradução nos arquivos limpos...');
const keywords = ['txt', 'xml', 'json', 'csv', 'lang', 'local', 'translation', 'menu', 'dialog', 'english', 'text'];
const textMatches = cleanFiles.filter(f => {
  const nameLower = f.name.toLowerCase();
  return keywords.some(kw => nameLower.includes(kw));
});

console.log(`Encontrados ${textMatches.length} arquivos de texto nos limpos.`);
textMatches.forEach(m => {
  console.log(`File #${m.index}: "${m.name}" | Size: ${m.size} | Offset: ${m.offset}`);
});
