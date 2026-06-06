const fs = require('fs');

const path = 'en_text.txt';
if (!fs.existsSync(path)) {
  console.log('en_text.txt não encontrado!');
  process.exit(1);
}

const content = fs.readFileSync(path, 'utf8');
const lines = content.split('\n');

let totalKeys = 0;
let totalChars = 0;
let sampleLines = [];

for (const line of lines) {
  const trimmed = line.trim();
  if (trimmed === '' || trimmed === '{' || trimmed === '}' || trimmed.endsWith('=')) continue;
  
  const eqIdx = trimmed.indexOf('=');
  if (eqIdx !== -1) {
    let value = trimmed.slice(eqIdx + 1).trim();
    // Remover crases iniciais e finais
    if (value.startsWith('`') && value.endsWith('`')) {
      value = value.slice(1, -1);
    }
    
    if (value.length > 0) {
      totalKeys++;
      totalChars += value.length;
      if (sampleLines.length < 10) {
        sampleLines.push({ line: trimmed, value });
      }
    }
  }
}

console.log(`Estatísticas do arquivo en_text.txt:`);
console.log(`- Total de linhas no arquivo: ${lines.length}`);
console.log(`- Total de chaves traduzíveis identificadas: ${totalKeys}`);
console.log(`- Total de caracteres a serem traduzidos: ${totalChars}`);
console.log(`- Tamanho médio das strings: ${(totalChars / totalKeys).toFixed(1)} caracteres`);

console.log('\nAmostra das primeiras 10 chaves e valores:');
sampleLines.forEach((s, i) => {
  console.log(`${i + 1}: [Original] ${s.line} => [Texto Extraído] "${s.value}"`);
});
