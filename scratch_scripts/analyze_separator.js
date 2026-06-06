const fs = require('fs');
const path = require('path');

const cachePath = path.join(__dirname, 'pt_translation_cache.json');
const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

for (const en of Object.keys(cache)) {
  if (en.includes('Var(') && en.includes('&as.')) {
    console.log(`Original: ${JSON.stringify(en)}`);
    console.log(`Length: ${en.length}`);
    
    // Vamos procurar por caracteres não-gráficos ou tabulações
    for (let i = 0; i < en.length; i++) {
      const charCode = en.charCodeAt(i);
      if (charCode < 32 || charCode > 126) {
        console.log(`Char at index ${i}: code=${charCode}, representation=${JSON.stringify(en[i])}`);
      }
    }
    break;
  }
}
