const fs = require('fs');
const path = require('path');

const cachePath = path.join(__dirname, 'pt_translation_cache.json');
if (!fs.existsSync(cachePath)) {
  console.error('Cache não encontrado!');
  process.exit(1);
}

const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

// Padrões que indicam que a string na verdade é código Lua ou script
function isLuaCode(str) {
  // 1. Atribuição de variáveis Lua comuns ou tabelas
  if (str.includes('=') && (str.includes('{') || str.includes('}') || str.includes('nil') || str.includes('RandomNumber') || str.includes('socials') || str.includes('Var('))) {
    return true;
  }
  // 2. Chamadas de funções do jogo com parênteses
  if (str.includes('replaceTextToKey(') || str.includes('StartReplacingText(') || str.includes('luaAdd(') || str.includes('getRandomOwnedResources(')) {
    return true;
  }
  // 3. Estruturas de controle Lua
  if (str.includes('if ') && (str.includes('then') || str.includes('end'))) {
    return true;
  }
  // 4. Comentários Lua
  if (str.includes('--')) {
    return true;
  }
  // 5. Linhas de código Lua simples
  if (/^[a-zA-Z0-9_]+\s*=\s*/.test(str) && (str.includes('"') || str.includes("'") || str.includes('nil') || /[0-9]/.test(str))) {
    // Excluir se for algo como "key = value" simples que não seja código, mas nos diálogos isso é raro
    return true;
  }
  return false;
}

console.log('=== Analisando Cache para Código Lua ===');
let count = 0;
for (const [en, pt] of Object.entries(cache)) {
  if (isLuaCode(en)) {
    console.log(`[LUA DETECTADO]`);
    console.log(`EN:\n"""\n${en}\n"""`);
    console.log(`PT:\n"""\n${pt}\n"""`);
    console.log('='.repeat(60));
    count++;
  }
}
console.log(`Total de entradas Lua detectadas no cache: ${count}`);
