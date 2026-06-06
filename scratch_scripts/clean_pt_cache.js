const fs = require('fs');
const path = require('path');

const cachePath = path.join(__dirname, 'pt_translation_cache.json');
if (!fs.existsSync(cachePath)) {
  console.error('pt_translation_cache.json não encontrado!');
  process.exit(1);
}

const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

function isLuaCode(str) {
  // 1. Atribuição de variáveis Lua comuns ou tabelas
  if (str.includes('=') && (str.includes('{') || str.includes('}') || str.includes('nil') || str.includes('RandomNumber') || str.includes('socials') || str.includes('Var('))) {
    return true;
  }
  // 2. Chamadas de funções do jogo com parênteses
  if (str.includes('replaceTextToKey(') || str.includes('StartReplacingText(') || str.includes('luaAdd(') || str.includes('getRandomOwnedResources(') || str.includes('FurnitureUnlock(') || str.includes('TimerConversation(')) {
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
    return true;
  }
  // 6. Chamadas genéricas de funções sem espaços comuns em textos humanos
  if (str.includes('ChallangeFulfill(') || str.includes('ChallangeUnlock(') || str.includes('SpawnResident(') || str.includes('ChrTenant(') || str.includes('ChrAddRequirement(') || str.includes('TimerScript(') || str.includes('QuestInfo(') || str.includes('Discover(') || str.includes('UnlockCrops(') || str.includes('QuestInfo2(') || str.includes('GuestRentedRoomId(') || str.includes('getRoomStats(')) {
    return true;
  }
  return false;
}

console.log('Iniciando limpeza e correção do cache...');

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

console.log('Limpeza de cache concluída!');
console.log(`- Códigos Lua revertidos para o original: ${luaReverted}`);
console.log(`- Diálogos com tags # corrigidas: ${tagsCorrected}`);
console.log(`- Textos de relacionamento ajustados ("mais próximo"): ${textAdjusted}`);
