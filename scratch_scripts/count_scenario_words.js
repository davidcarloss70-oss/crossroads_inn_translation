const fs = require('fs');
const path = require('path');

const scenarioDir = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Scenarios';
if (!fs.existsSync(scenarioDir)) {
  console.log('Pasta Scenarios não encontrada!');
  process.exit(1);
}

const files = fs.readdirSync(scenarioDir).filter(f => f.endsWith('.scenario'));
console.log(`Encontrados ${files.length} arquivos de cenário.`);

files.forEach(file => {
  const filePath = path.join(scenarioDir, file);
  const buf = fs.readFileSync(filePath);
  
  // Vamos contar quantas strings legíveis parecidas com chaves existem
  // Em arquivos .scenario, os textos geralmente estão misturados com bytes binários.
  // Vamos buscar por strings de texto em ASCII legíveis que parecem ser textos de diálogo ou nomes.
  // Uma string legível aqui é uma sequência de caracteres imprimíveis (de 32 a 126, mais acentos/quebras) de tamanho >= 4.
  let printableCount = 0;
  let charsCount = 0;
  
  let currentStr = '';
  for (let i = 0; i < buf.length; i++) {
    const c = buf[i];
    const isPrintable = (c >= 32 && c <= 126) || c === 10 || c === 13 || c === 9;
    
    if (isPrintable) {
      currentStr += String.fromCharCode(c);
    } else {
      if (currentStr.trim().length >= 4) {
        printableCount++;
        charsCount += currentStr.trim().length;
      }
      currentStr = '';
    }
  }
  
  console.log(`Arquivo "${file}": ~${printableCount} blocos de texto legíveis, total de ~${charsCount} caracteres.`);
});
