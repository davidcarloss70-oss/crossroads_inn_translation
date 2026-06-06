const fs = require('fs');
const path = require('path');

const scenarioDir = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Scenarios';
const files = fs.readdirSync(scenarioDir).filter(f => f.endsWith('.scenario'));

const searchTerms = ['Melleburg', 'Mavia', 'Trovin', 'Lady Commander'];

console.log('Buscando termos de diálogo de en_text.txt nos arquivos .scenario...');

files.forEach(file => {
  const filePath = path.join(scenarioDir, file);
  const content = fs.readFileSync(filePath, 'utf8');
  
  console.log(`\nArquivo: ${file}`);
  searchTerms.forEach(term => {
    const count = (content.match(new RegExp(term, 'gi')) || []).length;
    console.log(`  - "${term}": ${count} ocorrências`);
  });
});
