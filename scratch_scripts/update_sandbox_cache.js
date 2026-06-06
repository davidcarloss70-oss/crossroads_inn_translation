const fs = require('fs');
const path = require('path');

const cachePath = path.join(__dirname, 'pt_translation_cache.json');
const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

// Atualizar chaves
cache['Sandbox'] = 'Sandbox';
cache['sandbox'] = 'Sandbox';
cache['Select Sandbox Mode'] = 'Selecionar Modo Sandbox';
cache['Select sandbox mode'] = 'Selecionar Modo Sandbox';
cache['Select Sandbox mode'] = 'Selecionar Modo Sandbox';

fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2), 'utf8');
console.log('Cache atualizado com sucesso para chaves de Sandbox!');
