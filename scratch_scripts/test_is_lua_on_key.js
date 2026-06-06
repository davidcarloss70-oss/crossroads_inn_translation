const fs = require('fs');

function isLuaCode(str) {
  const strLower = str.toLowerCase();
  
  // 1. Palavras-chave ou funções conhecidas do jogo (case-insensitive para segurança)
  const luaKeywords = [
    'var(', 'varadd(', 'trovindebt', 'challange', 'challfull', 'talkchall', 'factionsum',
    'timerconversation', 'timerscript', 'questinfo', 'discover(', 'unlockcrops',
    'spawnresident', 'chrtenant', 'chraddrequirement', 'chrremove', 'luaadd',
    'replacetexttokey', 'startreplacingtext', 'getrandomownedresources', 'furnitureunlock',
    'questinfo2', 'guestrentedroomid', 'getroomstats', 'randomnumber', 'socials[', 'prizes['
  ];
  
  for (const keyword of luaKeywords) {
    if (strLower.includes(keyword)) {
      console.log(`Matched keyword: ${keyword}`);
      return true;
    }
  }
  
  // 2. Estruturas de controle Lua comuns em scripts puros
  const hasScriptOperators = /[=><~]/.test(str) || str.includes('(');
  if (hasScriptOperators) {
    if (strLower.includes('if ') && (strLower.includes('then') || strLower.includes('end'))) {
      console.log('Matched if-then-end with operators');
      return true;
    }
    if (strLower.includes('elseif ') || strLower.includes('else\n') || strLower.includes('else\r')) {
      console.log('Matched elseif-else with operators');
      return true;
    }
  }
  
  // 3. Comentários Lua
  if (str.includes('--')) {
    console.log('Matched --');
    return true;
  }
  
  // 4. Atribuição de variáveis ou tabelas Lua
  if (str.includes('=') && (str.includes('{') || str.includes('}') || str.includes('nil') || str.includes('true') || str.includes('false') || str.includes('getRandomOwnedResources'))) {
    console.log('Matched = with braces/nil/bool');
    return true;
  }
  
  // 5. Linhas de atribuição simples como "wantedItem = nil" ou "gossip = 3"
  if (/^[a-zA-Z0-9_]+\s*=\s*/.test(str) && (str.includes('"') || str.includes("'") || str.includes('nil') || /[0-9]/.test(str) || str.includes('true') || str.includes('false'))) {
    console.log('Matched simple assignment');
    return true;
  }
  
  // 6. Chamadas genéricas de funções sem espaços normais de texto (ex: "MB(-1)", "Var(\"SideKnight\",-1)")
  if (/^[a-zA-Z0-9_]+\s*\([^)]*\)\s*$/.test(str.trim())) {
    console.log('Matched function call');
    return true;
  }
  
  // 7. Sequência de comandos Lua simples em múltiplas linhas sem falas humanas
  if (str.includes('\n') || str.includes('\r')) {
    const lines = str.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
    let maybeLuaLines = 0;
    lines.forEach(line => {
      if (line.includes('(') && line.includes(')')) maybeLuaLines++;
      if (line.includes('=')) maybeLuaLines++;
      if (line.startsWith('--')) maybeLuaLines++;
    });
    if (maybeLuaLines > 0 && maybeLuaLines >= lines.length * 0.7) {
      console.log(`Matched multi-line check: lines=${lines.length}, luaLines=${maybeLuaLines}`);
      return true;
    }
  }
  
  return false;
}

const key1 = "\"Good job! Remember that all tasks I'm giving you are written down in the Innkeeper's Journal. If you're not sure what to do, look it up. Now mark the task as complete in the Journal and collect your reward - then we'll talk again.\"";

console.log('Testing Key 1:');
console.log('isLuaCode:', isLuaCode(key1));
