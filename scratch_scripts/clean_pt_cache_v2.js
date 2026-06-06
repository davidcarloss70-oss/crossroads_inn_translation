const fs = require('fs');
const path = require('path');

const cachePath = path.join(__dirname, 'pt_translation_cache.json');
if (!fs.existsSync(cachePath)) {
  console.error('pt_translation_cache.json não encontrado!');
  process.exit(1);
}

const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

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
      return true;
    }
  }
  
  // 2. Estruturas de controle Lua comuns em scripts puros
  const hasScriptOperators = /[=><~]/.test(str) || str.includes('(');
  if (hasScriptOperators) {
    if (strLower.includes('if ') && (strLower.includes('then') || strLower.includes('end'))) {
      return true;
    }
    if (strLower.includes('elseif ') || strLower.includes('else\n') || strLower.includes('else\r')) {
      return true;
    }
  }
  
  // 3. Comentários Lua
  if (str.includes('--')) {
    return true;
  }
  
  // 4. Atribuição de variáveis ou tabelas Lua
  if (str.includes('=') && (str.includes('{') || str.includes('}') || str.includes('nil') || str.includes('true') || str.includes('false') || str.includes('getRandomOwnedResources'))) {
    return true;
  }
  
  // 5. Linhas de atribuição simples como "wantedItem = nil" ou "gossip = 3"
  if (/^[a-zA-Z0-9_]+\s*=\s*/.test(str) && (str.includes('"') || str.includes("'") || str.includes('nil') || /[0-9]/.test(str) || str.includes('true') || str.includes('false'))) {
    return true;
  }
  
  // 6. Chamadas genéricas de funções sem espaços normais de texto (ex: "MB(-1)", "Var(\"SideKnight\",-1)")
  if (/^[a-zA-Z0-9_]+\s*\([^)]*\)\s*$/.test(str.trim())) {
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
      return true;
    }
  }
  
  return false;
}

console.log('Iniciando limpeza e correção profunda do cache (V2)...');

let luaReverted = 0;
let tagsCorrected = 0;
let textAdjusted = 0;

const updatedCache = {};

for (let [en, pt] of Object.entries(cache)) {
  let finalPt = pt;
  
  if (isLuaCode(en)) {
    // Reverter código Lua para o original em inglês
    if (pt !== en) {
      finalPt = en;
      luaReverted++;
    }
  } else {
    // Ajustes de tags e termos de diálogos humanos
    
    // Corrigir #fim -> #end
    if (finalPt.includes('#fim') && !en.includes('#fim')) {
      finalPt = finalPt.replace(/#fim/gi, '#end');
      tagsCorrected++;
    }
    
    // Corrigir #nome -> #name
    if (finalPt.includes('#nome1') && !en.includes('#nome1')) {
      finalPt = finalPt.replace(/#nome1/gi, '#name1');
      tagsCorrected++;
    }
    if (finalPt.includes('#nome2') && !en.includes('#nome2')) {
      finalPt = finalPt.replace(/#nome2/gi, '#name2');
      tagsCorrected++;
    }
    if (finalPt.includes('#nome3') && !en.includes('#nome3')) {
      finalPt = finalPt.replace(/#nome3/gi, '#name3');
      tagsCorrected++;
    }
    if (finalPt.includes('#nome') && !en.includes('#nome')) {
      finalPt = finalPt.replace(/#nome/gi, '#name');
      tagsCorrected++;
    }
    
    // Corrigir #relação ou #relacionamento -> #relation
    if (finalPt.includes('#relação') && !en.includes('#relação')) {
      finalPt = finalPt.replace(/#relação/gi, '#relation');
      tagsCorrected++;
    }
    if (finalPt.includes('#relacionamento') && !en.includes('#relacionamento')) {
      finalPt = finalPt.replace(/#relacionamento/gi, '#relation');
      tagsCorrected++;
    }
    
    // Corrigir "mais apertado" -> "mais próximo" nas frases de relacionamento
    if (finalPt.includes('mais apertado') && !en.includes('mais apertado')) {
      finalPt = finalPt.replace(/mais apertado/gi, 'mais próximo');
      textAdjusted++;
    }
  }
  
  updatedCache[en] = finalPt;
}

fs.writeFileSync(cachePath, JSON.stringify(updatedCache, null, 2), 'utf8');

console.log('Limpeza de cache V2 concluída!');
console.log(`- Códigos Lua revertidos para o original: ${luaReverted}`);
console.log(`- Diálogos com tags # corrigidas: ${tagsCorrected}`);
console.log(`- Textos de relacionamento ajustados ("mais próximo"): ${textAdjusted}`);
