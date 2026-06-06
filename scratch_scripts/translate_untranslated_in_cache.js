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

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function translateSingle(str) {
  let retries = 3;
  while (retries > 0) {
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=${encodeURIComponent(str)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json && json[0]) {
        return json[0].map(x => x[0]).join('').trim();
      }
      throw new Error('Formato de resposta inválido');
    } catch (err) {
      retries--;
      await sleep(1000);
    }
  }
  return str;
}

async function main() {
  console.log('=== Buscando diálogos legítimos não traduzidos ===');
  const toTranslate = [];
  
  for (const [en, pt] of Object.entries(cache)) {
    if (en === pt && !isLuaCode(en) && en.trim().length > 0) {
      toTranslate.push(en);
    }
  }
  
  console.log(`Encontradas ${toTranslate.length} chaves legítimas que ainda estão em inglês.`);
  
  if (toTranslate.length > 0) {
    console.log('Traduzindo chaves pendentes...');
    for (let i = 0; i < toTranslate.length; i++) {
      const en = toTranslate[i];
      const pt = await translateSingle(en);
      cache[en] = pt;
      
      if (i % 10 === 0 || i === toTranslate.length - 1) {
        fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2), 'utf8');
        console.log(`Progresso: ${i + 1} / ${toTranslate.length}`);
      }
      await sleep(250);
    }
    fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2), 'utf8');
    console.log('Todas as chaves traduzidas e salvas no cache!');
  } else {
    console.log('Nenhuma chave pendente encontrada.');
  }
}

main().catch(console.error);
