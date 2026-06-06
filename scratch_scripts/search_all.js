const fs = require('fs');
const path = require('path');

const filesToSearch = [
  'mes_translation_cache.json',
  'translation_cache.json',
  'mes_strings.json',
  'mes_strings2.json'
];

for (const file of filesToSearch) {
  const filePath = path.join(__dirname, file);
  if (!fs.existsSync(filePath)) {
    console.log(`File ${file} does not exist.`);
    continue;
  }
  
  console.log(`\nSearching in ${file}...`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  if (Array.isArray(data)) {
    data.forEach((val, idx) => {
      const s = typeof val === 'string' ? val : JSON.stringify(val);
      if (s.toLowerCase().includes('esperto') || s.toLowerCase().includes('voce se acha') || s.toLowerCase().includes('esperta')) {
        console.log(`[${idx}]: "${s}"`);
      }
    });
  } else {
    for (const [key, val] of Object.entries(data)) {
      const k = key.toLowerCase();
      const v = typeof val === 'string' ? val.toLowerCase() : JSON.stringify(val).toLowerCase();
      if (k.includes('esperto') || v.includes('esperto') || k.includes('voce se acha') || v.includes('voce se acha') || k.includes('esperta') || v.includes('esperta')) {
        console.log(`Key: "${key}" -> Val: "${JSON.stringify(val)}"`);
      }
    }
  }
}
