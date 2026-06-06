const fs = require('fs');
const path = require('path');

const mappedPath = path.join(__dirname, 'pak_mapped_files_correct.json');
const offsetsPath = path.join(__dirname, 'dialogue_offsets.json');

if (!fs.existsSync(mappedPath) || !fs.existsSync(offsetsPath)) {
  console.log('Arquivos necessários não encontrados!');
  process.exit(1);
}

const files = JSON.parse(fs.readFileSync(mappedPath, 'utf8'));
const { Dialogue0 } = JSON.parse(fs.readFileSync(offsetsPath, 'utf8'));

console.log(`Carregados ${files.length} arquivos mapeados.`);
console.log(`Carregados ${Dialogue0.length} offsets de Dialogue0.`);

// Para cada offset de Dialogue0, vamos encontrar qual arquivo do PAK o contém.
// Um arquivo contem o offset se: offset_arquivo <= offset_dialogue0 < offset_arquivo + tamanho_arquivo
const matchedDialogues = [];

Dialogue0.forEach((diagOffset) => {
  const bigOffset = BigInt(diagOffset);
  const found = files.find(f => {
    const fOffset = BigInt(f.offset);
    const fSize = BigInt(f.size);
    return bigOffset >= fOffset && bigOffset < (fOffset + fSize);
  });
  
  if (found) {
    matchedDialogues.push({
      dialogueOffset: diagOffset,
      fileIndex: found.index,
      fileName: found.name,
      fileOffset: found.offset,
      fileSize: found.size
    });
  }
});

console.log(`\nCruzamento concluído. Encontrados ${matchedDialogues.length} arquivos correspondentes aos offsets.`);

// Mostrar os primeiros 10
console.log('\nPrimeiros 10 arquivos correspondentes:');
matchedDialogues.slice(0, 10).forEach((md, idx) => {
  console.log(`Offset Diálogo: ${md.dialogueOffset} -> Arquivo #${md.fileIndex}: "${md.fileName}" | Offset PAK: ${md.fileOffset} | Tamanho: ${md.fileSize}`);
});

// Agrupar por tipo/extensão
const extensions = {};
matchedDialogues.forEach(md => {
  const ext = path.extname(md.fileName) || 'No Extension';
  extensions[ext] = (extensions[ext] || 0) + 1;
});
console.log('\nExtensões dos arquivos correspondentes:', extensions);

// Salvar resultado
fs.writeFileSync('mapped_dialogues.json', JSON.stringify(matchedDialogues, null, 2), 'utf8');
console.log('Resultados salvos em mapped_dialogues.json');
