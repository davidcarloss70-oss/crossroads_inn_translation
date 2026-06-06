const fs = require('fs');
const path = require('path');

const cachePath = path.join(__dirname, 'mes_translation_cache.json');
if (!fs.existsSync(cachePath)) {
  console.error('Cache file not found!');
  process.exit(1);
}

const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

// Update specific menu button translations for a more professional feel
cache["Observe"] = "Observar";
cache["Run"] = "Correr";
cache["Talk"] = "Conversar";

fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2), 'utf8');
console.log('Successfully updated menu button translations in cache.');
