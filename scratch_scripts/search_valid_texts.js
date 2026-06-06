const fs = require('fs');

const path = 'valid_filenames.txt';
if (!fs.existsSync(path)) {
  console.log('valid_filenames.txt não encontrado!');
  process.exit(1);
}

const content = fs.readFileSync(path, 'utf8');
const lines = content.split('\n');

console.log(`Total de arquivos válidos indexados: ${lines.length}`);

const keywords = ['txt', 'xml', 'json', 'csv', 'lang', 'local', 'translation', 'menu', 'dialog', 'english', 'text'];

const matches = lines.filter(line => {
  const lineLower = line.toLowerCase();
  return keywords.some(kw => lineLower.includes(kw));
});

console.log(`\nEncontrados ${matches.length} arquivos contendo palavras-chave de texto/idioma:`);
matches.forEach(m => console.log(m));
