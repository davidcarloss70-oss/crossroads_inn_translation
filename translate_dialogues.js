const fs = require('fs');
const path = require('path');

let gameBinDir = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin';
if (fs.existsSync(path.join(__dirname, 'config.json'))) {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
    if (cfg.gameBinDir) gameBinDir = cfg.gameBinDir;
  } catch (err) {
    console.warn('Erro ao ler config.json, usando o caminho padrão.');
  }
}
const sourcePakPath = path.join(gameBinDir, 'Project - Copia.pak');
const targetPakPath = path.join(gameBinDir, 'Project.pak');
const offsetsPath = path.join(__dirname, 'dialogue_offsets.json');
const cachePath = path.join(__dirname, 'pt_translation_cache.json');

if (!fs.existsSync(sourcePakPath)) {
  console.error('Project - Copia.pak (backup limpo) não encontrado!');
  process.exit(1);
}

if (!fs.existsSync(targetPakPath)) {
  console.error('Project.pak não encontrado!');
  process.exit(1);
}

if (!fs.existsSync(offsetsPath)) {
  console.error('dialogue_offsets.json não encontrado!');
  process.exit(1);
}

const { Dialogue0: rawOffsets } = JSON.parse(fs.readFileSync(offsetsPath, 'utf8'));

const sortedRaw = [...rawOffsets].sort((a, b) => a - b);
const searchKeys = ['chinese', 'french', 'german', 'polish', 'russian', 'spanish'];
const fdCheck = fs.openSync(sourcePakPath, 'r');
const offsets = sortedRaw.filter((offset, idx) => {
  const nextOffset = (idx < sortedRaw.length - 1) ? sortedRaw[idx + 1] : offset + 150000;
  const readSize = Math.min(250000, nextOffset - offset) + 64;
  const buf = Buffer.alloc(readSize);
  fs.readSync(fdCheck, buf, 0, readSize, Math.max(0, offset - 64));
  
  const maxSearch = buf.length - 64;
  for (let i = 0; i < maxSearch; i++) {
    for (let j = 0; j < searchKeys.length; j++) {
      const lang = searchKeys[j];
      const len = lang.length;
      if (buf[i] === len) {
        const slice = buf.slice(i + 1, i + 1 + len).toString('ascii');
        if (slice === lang) {
          return true;
        }
      }
    }
  }
  return false;
});
fs.closeSync(fdCheck);

console.log(`Carregados ${offsets.length} offsets de diálogos ordenados.`);

let cache = {};
if (fs.existsSync(cachePath)) {
  cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
}

console.log(`Carregadas ${Object.keys(cache).length} traduções do cache.`);

function stringToWindows1252(str) {
  const buf = Buffer.alloc(str.length);
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code < 128) {
      buf[i] = code;
    } else {
      switch (str[i]) {
        case 'á': buf[i] = 0xe1; break;
        case 'à': buf[i] = 0xe0; break;
        case 'â': buf[i] = 0xe2; break;
        case 'ã': buf[i] = 0xe3; break;
        case 'ä': buf[i] = 0xe4; break;
        case 'é': buf[i] = 0xe9; break;
        case 'è': buf[i] = 0xe8; break;
        case 'ê': buf[i] = 0xea; break;
        case 'ë': buf[i] = 0xeb; break;
        case 'í': buf[i] = 0xed; break;
        case 'ì': buf[i] = 0xec; break;
        case 'î': buf[i] = 0xee; break;
        case 'ï': buf[i] = 0xef; break;
        case 'ó': buf[i] = 0xf3; break;
        case 'ò': buf[i] = 0xf2; break;
        case 'ô': buf[i] = 0xf4; break;
        case 'õ': buf[i] = 0xf5; break;
        case 'ö': buf[i] = 0xf6; break;
        case 'ú': buf[i] = 0xfa; break;
        case 'ù': buf[i] = 0xf9; break;
        case 'û': buf[i] = 0xfb; break;
        case 'ü': buf[i] = 0xfc; break;
        case 'ç': buf[i] = 0xe7; break;
        case 'Á': buf[i] = 0xc1; break;
        case 'À': buf[i] = 0xc0; break;
        case 'Â': buf[i] = 0xc2; break;
        case 'Ã': buf[i] = 0xc3; break;
        case 'É': buf[i] = 0xc9; break;
        case 'È': buf[i] = 0xc8; break;
        case 'Ê': buf[i] = 0xca; break;
        case 'Í': buf[i] = 0xc9; // I sem acento
        case 'Ì': buf[i] = 0xcc; break;
        case 'Î': buf[i] = 0xce; break;
        case 'Ó': buf[i] = 0xd3; break;
        case 'Ò': buf[i] = 0xd2; break;
        case 'Ô': buf[i] = 0xd4; break;
        case 'Õ': buf[i] = 0xd5; break;
        case 'Ú': buf[i] = 0xda; break;
        case 'Ù': buf[i] = 0xd9; break;
        case 'Û': buf[i] = 0xdb; break;
        case 'Ç': buf[i] = 0xc7; break;
        case '“': buf[i] = 0x93; break;
        case '”': buf[i] = 0x94; break;
        case '‘': buf[i] = 0x91; break;
        case '’': buf[i] = 0x92; break;
        case '–': buf[i] = 0x96; break;
        case '—': buf[i] = 0x97; break;
        case 'º': buf[i] = 0xba; break;
        case 'ª': buf[i] = 0xaa; break;
        default:  buf[i] = 0x3f;
      }
    }
  }
  return buf;
}

function readVLQ(buffer, offset) {
  let val = 0;
  let shift = 0;
  let bytesRead = 0;
  while (offset + bytesRead < buffer.length) {
    const b = buffer[offset + bytesRead];
    val |= (b & 0x7f) << shift;
    bytesRead++;
    shift += 7;
    if ((b & 0x80) === 0) break;
  }
  return { val, bytesRead };
}

function decodeEsenthelString(buffer, offset) {
  const { val: lenVal, bytesRead } = readVLQ(buffer, offset);
  if (lenVal === 0) {
    return { str: '', bytesConsumed: bytesRead, isUnicode: false, charCount: 0, vlqValue: lenVal, vlqBytes: bytesRead };
  }
  
  const isUnicode = (Math.floor(lenVal / 64) % 2 === 1);
  let charCount = 0;
  if (isUnicode) {
    const Q = Math.floor(lenVal / 128);
    charCount = lenVal - 63 - 64 * Q;
  } else {
    const Q = Math.floor(lenVal / 128);
    charCount = lenVal - 64 * Q;
  }
  
  if (charCount < 0 || charCount > 4000) {
    throw new Error(`Sanity check failed: charCount = ${charCount}`);
  }
  
  const byteLength = isUnicode ? charCount * 2 : charCount;
  const strStart = offset + bytesRead;
  if (strStart + byteLength > buffer.length) {
    throw new Error('Out of bounds reading string');
  }
  
  let str = '';
  if (isUnicode) {
    str = buffer.slice(strStart, strStart + byteLength).toString('utf16le');
  } else {
    str = buffer.slice(strStart, strStart + byteLength).toString('utf8');
  }
  
  return {
    str,
    bytesConsumed: bytesRead + byteLength,
    isUnicode,
    charCount,
    vlqValue: lenVal,
    vlqBytes: bytesRead
  };
}

function encodeVLQ(num) {
  const bytes = [];
  while (true) {
    let b = num & 0x7f;
    num >>>= 7;
    if (num > 0) {
      b |= 0x80;
      bytes.push(b);
    } else {
      bytes.push(b);
      break;
    }
  }
  return Buffer.from(bytes);
}

function encodeEsenthelString(str, forceUnicode = false) {
  let isUnicode = (forceUnicode === true) || (forceUnicode !== false && /[^\x00-\x7F]/.test(str));
  const charCount = str.length;
  let vlqValue = 0;
  let dataBuf;
  
  if (isUnicode) {
    if (charCount === 0) {
      vlqValue = 0;
      dataBuf = Buffer.alloc(0);
    } else {
      const cMinus1 = charCount - 1;
      const R = cMinus1 & 63;
      const Q = cMinus1 >> 6;
      vlqValue = (Q << 7) | 64 | R;
      dataBuf = Buffer.from(str, 'utf16le');
    }
  } else {
    const R = charCount & 63;
    const Q = charCount >> 6;
    vlqValue = (Q << 7) | R;
    dataBuf = stringToWindows1252(str);
  }
  
  const vlqBuf = encodeVLQ(vlqValue);
  return Buffer.concat([vlqBuf, dataBuf]);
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
  
  // 7. Sequência de comandos Lua simples in múltiplas linhas sem falas humanas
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

// 1. Fase de varredura e extração (Lendo sempre do backup limpo)
async function scanAndTranslateAll() {
  console.log('=== Fase 1: Varredura de strings de diálogos (Backup Limpo) ===');
  const enTexts = new Set();
  
  const fd = fs.openSync(sourcePakPath, 'r');
  
  for (let idx = 0; idx < offsets.length; idx++) {
    const offset = offsets[idx];
    const nextOffset = (idx < offsets.length - 1) ? offsets[idx + 1] : offset + 150000;
    
    const readOffset = offset - 64;
    const readSize = Math.min(250000, nextOffset - offset) + 64;
    
    const buf = Buffer.alloc(readSize);
    fs.readSync(fd, buf, 0, readSize, readOffset);
    
    const maxSearchIndex = buf.length - 64;
    let pos = 0;
    while (true) {
      const idx = buf.indexOf('Dialogue', pos);
      if (idx === -1 || idx >= maxSearchIndex) break;
      
      let digitLen = 0;
      while (idx + 8 + digitLen < buf.length) {
        const charCode = buf[idx + 8 + digitLen];
        if (charCode >= 48 && charCode <= 57) {
          digitLen++;
        } else {
          break;
        }
      }
      
      if (digitLen > 0) {
        const slice = 'Dialogue' + buf.slice(idx + 8, idx + 8 + digitLen).toString('ascii');
        const totalLen = 8 + digitLen;
        
        for (let k = idx - 1; k >= Math.max(0, idx - 100); k--) {
          try {
            const decoded = decodeEsenthelString(buf, k);
            if (k + decoded.bytesConsumed === idx + totalLen) {
              if (decoded.str.endsWith(slice)) {
                const startValueOffset = k + decoded.bytesConsumed;
                const valDecoded = decodeEsenthelString(buf, startValueOffset);
                const rawStr = valDecoded.str;
                const textPart = rawStr.split('\0')[0];
                if (textPart.trim().length > 0 && !isLuaCode(textPart)) {
                  enTexts.add(textPart);
                }
                break;
              }
            }
          } catch (e) {
            // ignore
          }
        }
      }
      pos = idx + 1;
    }
  }
  
  fs.closeSync(fd);
  
  const uniqueEn = [...enTexts];
  console.log(`Encontradas ${uniqueEn.length} strings de diálogos em inglês únicas (scripts Lua ignorados).`);
  
  const toTranslate = uniqueEn.filter(txt => !cache[txt]);
  console.log(`Falta traduzir ${toTranslate.length} strings únicas.`);
  
  if (toTranslate.length > 0) {
    console.log('Traduzindo novos diálogos...');
    for (let i = 0; i < toTranslate.length; i++) {
      const en = toTranslate[i];
      const pt = await translateSingle(en);
      cache[en] = pt;
      
      if (i % 20 === 0 || i === toTranslate.length - 1) {
        fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2), 'utf8');
        console.log(`Progresso tradução: ${i + 1} / ${toTranslate.length}`);
      }
      await sleep(200);
    }
    fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2), 'utf8');
  }
  
  console.log('Traduções de diálogos prontas no cache!');
}

// 2. Fase de reconstrução e injeção (Lê do backup limpo, grava no Project.pak ativo)
function injectDialogues() {
  console.log('\n=== Fase 2: Injeção de diálogos no Project.pak ===');
  const searchKeys = ['chinese', 'french', 'german', 'polish', 'russian', 'spanish'];
  
  const fdSource = fs.openSync(sourcePakPath, 'r');
  const fdTarget = fs.openSync(targetPakPath, 'r+');
  let totalInjected = 0;
  
  for (let idx = 0; idx < offsets.length; idx++) {
    const offset = offsets[idx];
    const nextOffset = (idx < offsets.length - 1) ? offsets[idx + 1] : offset + 150000;
    
    const readOffset = offset - 64;
    const readSize = Math.min(250000, nextOffset - offset) + 64;
    
    const buf = Buffer.alloc(readSize);
    fs.readSync(fdSource, buf, 0, readSize, readOffset);
    
    const matchedItems = [];
    const maxSearchIndex = buf.length - 64;
    
    // 1. Search for Dialogue keys using backward search
    let pos = 0;
    while (true) {
      const idx = buf.indexOf('Dialogue', pos);
      if (idx === -1 || idx >= maxSearchIndex) break;
      
      let digitLen = 0;
      while (idx + 8 + digitLen < buf.length) {
        const charCode = buf[idx + 8 + digitLen];
        if (charCode >= 48 && charCode <= 57) {
          digitLen++;
        } else {
          break;
        }
      }
      
      if (digitLen > 0) {
        const slice = 'Dialogue' + buf.slice(idx + 8, idx + 8 + digitLen).toString('ascii');
        const totalLen = 8 + digitLen;
        
        for (let k = idx - 1; k >= Math.max(0, idx - 100); k--) {
          try {
            const decoded = decodeEsenthelString(buf, k);
            if (k + decoded.bytesConsumed === idx + totalLen) {
              if (decoded.str.endsWith(slice)) {
                matchedItems.push({
                  type: 'dialogue_key',
                  keyName: decoded.str,
                  offsetKey: k,
                  keyBytesConsumed: decoded.bytesConsumed
                });
                break;
              }
            }
          } catch (e) {
            // ignore
          }
        }
      }
      pos = idx + 1;
    }
    
    // 2. Search for language keys
    for (let i = 50; i < maxSearchIndex; i++) {
      searchKeys.forEach(lang => {
        const len = lang.length;
        if (buf[i] === len) {
          const slice = buf.slice(i + 1, i + 1 + len).toString('ascii');
          if (slice === lang) {
            matchedItems.push({
              type: 'lang_key',
              keyName: slice,
              offsetKey: i,
              keyBytesConsumed: 1 + len
            });
          }
        }
      });
    }
    
    matchedItems.sort((a, b) => a.offsetKey - b.offsetKey);
    
    // Decodificar itens
    const decodedItems = [];
    matchedItems.forEach(item => {
      const startValueOffset = item.offsetKey + item.keyBytesConsumed;
      try {
        const decoded = decodeEsenthelString(buf, startValueOffset);
        item.value = decoded.str;
        item.offsetValue = startValueOffset;
        item.bytesConsumed = decoded.bytesConsumed;
        item.originalVLQBytes = decoded.vlqBytes;
        item.originalDataBytes = decoded.bytesConsumed - decoded.vlqBytes;
        decodedItems.push(item);
      } catch (e) {
        // Ignora falsos positivos
      }
    });
    
    // FILTRAGEM DE SOBREPOSIÇÃO
    const validItems = [];
    let lastOffset = 0;
    decodedItems.forEach(item => {
      if (item.offsetKey >= lastOffset) {
        validItems.push(item);
        lastOffset = item.offsetValue + item.bytesConsumed;
      }
    });
    
    if (validItems.length === 0) {
      console.log(`[Offset ${offset}] Nenhuma chave válida encontrada. Pulando.`);
      continue;
    }
    
    const groups = [];
    let currentGroup = null;
    validItems.forEach(item => {
      if (item.type === 'dialogue_key') {
        if (currentGroup) groups.push(currentGroup);
        currentGroup = { dialogueItem: item, langItems: [] };
      } else if (item.type === 'lang_key') {
        if (currentGroup) currentGroup.langItems.push(item);
      }
    });
    if (currentGroup) groups.push(currentGroup);
    
    let lastCopiedOffset = 0;
    const finalBlockPieces = [];
    
    groups.sort((a, b) => a.dialogueItem.offsetValue - b.dialogueItem.offsetValue);
    
    for (const group of groups) {
      const groupStartOffset = group.dialogueItem.offsetValue;
      
      if (groupStartOffset > lastCopiedOffset) {
        finalBlockPieces.push(buf.slice(lastCopiedOffset, groupStartOffset));
      }
      
      const dialogueItem = group.dialogueItem;
      const langItems = group.langItems;
      
      if (langItems.length === 0) {
        // CASE B: Dialogue node with 0 translations (script or English-only)
        const parts = dialogueItem.value.split('\0');
        const enText = parts[0];
        const metadata = parts.slice(1).join('\0');
        const ptText = cache[enText] || enText;
        
        const sizeOriginalTotal = dialogueItem.bytesConsumed;
        let targetBuf = null;
        
        const originalCharCount = dialogueItem.value.length;
        
        let ptValue = ptText;
        if (parts.length > 1) ptValue += '\0' + metadata;
        
        if (ptValue.length === originalCharCount) {
          targetBuf = encodeEsenthelString(ptValue, false);
        } else if (ptValue.length < originalCharCount) {
          const diff = originalCharCount - ptValue.length;
          const spaces = ' '.repeat(diff);
          let paddedValue = ptText + spaces;
          if (parts.length > 1) paddedValue += '\0' + metadata;
          targetBuf = encodeEsenthelString(paddedValue, false);
        } else {
          const diff = ptValue.length - originalCharCount;
          const cutText = ptText.substring(0, Math.max(1, ptText.length - diff));
          let cutValue = cutText;
          if (parts.length > 1) cutValue += '\0' + metadata;
          
          if (cutValue.length < originalCharCount) {
            const spaces = ' '.repeat(originalCharCount - cutValue.length);
            cutValue = cutText + spaces;
            if (parts.length > 1) cutValue += '\0' + metadata;
          }
          targetBuf = encodeEsenthelString(cutValue, false);
        }
        
        if (!targetBuf || targetBuf.length !== sizeOriginalTotal) {
          console.error(`[Offset ${offset}] CASO B fallback para original: tamanho não bateu.`);
          targetBuf = buf.slice(groupStartOffset, groupStartOffset + dialogueItem.bytesConsumed);
        }
        
        finalBlockPieces.push(targetBuf);
        lastCopiedOffset = groupStartOffset + dialogueItem.bytesConsumed;
        
      } else {
        // CASE A: Multilingual dialogue node
        const lastLangItem = langItems[langItems.length - 1];
        const groupEndOffset = lastLangItem.offsetValue + lastLangItem.bytesConsumed;
        const groupOriginalSize = groupEndOffset - groupStartOffset;
        
        const paddingItem = langItems[0];
        
        const parts = dialogueItem.value.split('\0');
        const enText = parts[0];
        const metadata = parts.slice(1).join('\0');
        const ptText = cache[enText] || enText;
        
        let ptValue = ptText;
        if (parts.length > 1) ptValue += '\0' + metadata;
        
        dialogueItem.newValue = ptValue;
        dialogueItem.newBuf = encodeEsenthelString(dialogueItem.newValue, false);
        
        langItems.forEach(item => {
          if (item === paddingItem) {
            item.isPadding = true;
          } else {
            item.newValue = '.';
            item.newBuf = encodeEsenthelString('.', false);
          }
        });
        
        const groupItems = [dialogueItem, ...langItems].sort((a, b) => a.offsetValue - b.offsetValue);
        
        let groupLastCopiedOffset = groupStartOffset;
        const groupPieces = [];
        
        groupItems.forEach(item => {
          if (item.offsetValue > groupLastCopiedOffset) {
            groupPieces.push(buf.slice(groupLastCopiedOffset, item.offsetValue));
          }
          
          if (item.isPadding) {
            groupPieces.push({ type: 'padding_placeholder' });
          } else {
            groupPieces.push(item.newBuf);
          }
          
          groupLastCopiedOffset = item.offsetValue + item.bytesConsumed;
        });
        
        if (groupEndOffset > groupLastCopiedOffset) {
          groupPieces.push(buf.slice(groupLastCopiedOffset, groupEndOffset));
        }
        
        let partialSize = 0;
        groupPieces.forEach(p => {
          if (p instanceof Buffer) {
            partialSize += p.length;
          }
        });
        
        let sizeTarget = groupOriginalSize - partialSize;
        let paddingBuf = null;
        
        if (sizeTarget >= 1) {
          let C = sizeTarget - 1;
          while (C >= 0) {
            const testPaddingStr = ' '.repeat(C);
            const testPaddingBuf = encodeEsenthelString(testPaddingStr, false);
            if (testPaddingBuf.length === sizeTarget) {
              paddingBuf = testPaddingBuf;
              break;
            }
            C--;
          }
        }
        
        if (!paddingBuf) {
          let currentExcess = 1 - sizeTarget;
          const cutText = ptText.substring(0, Math.max(1, ptText.length - currentExcess));
          let cutValue = cutText;
          if (parts.length > 1) cutValue += '\0' + metadata;
          
          dialogueItem.newBuf = encodeEsenthelString(cutValue, false);
          
          let fallbackPieces = [];
          let fallbackLastOffset = groupStartOffset;
          groupItems.forEach(item => {
            if (item.offsetValue > fallbackLastOffset) {
              fallbackPieces.push(buf.slice(fallbackLastOffset, item.offsetValue));
            }
            if (item.isPadding) {
              fallbackPieces.push({ type: 'padding_placeholder' });
            } else {
              fallbackPieces.push(item.newBuf);
            }
            fallbackLastOffset = item.offsetValue + item.bytesConsumed;
          });
          if (groupEndOffset > fallbackLastOffset) {
            fallbackPieces.push(buf.slice(fallbackLastOffset, groupEndOffset));
          }
          
          let fallbackPartialSize = 0;
          fallbackPieces.forEach(p => {
            if (p instanceof Buffer) {
              fallbackPartialSize += p.length;
            }
          });
          sizeTarget = groupOriginalSize - fallbackPartialSize;
          
          if (sizeTarget >= 1) {
            let C = sizeTarget - 1;
            while (C >= 0) {
              const testPaddingStr = ' '.repeat(C);
              const testPaddingBuf = encodeEsenthelString(testPaddingStr, false);
              if (testPaddingBuf.length === sizeTarget) {
                paddingBuf = testPaddingBuf;
                break;
              }
              C--;
            }
          }
          
          if (paddingBuf) {
            groupPieces.length = 0;
            groupPieces.push(...fallbackPieces);
          }
        }
        
        if (!paddingBuf) {
          console.error(`[Offset ${offset}] CASO A ERRO: Não foi possível bater o tamanho do grupo!`);
          finalBlockPieces.push(buf.slice(groupStartOffset, groupEndOffset));
        } else {
          const finalGroupPiecesArr = [];
          groupPieces.forEach(p => {
            if (p.type === 'padding_placeholder') {
              finalGroupPiecesArr.push(paddingBuf);
            } else {
              finalGroupPiecesArr.push(p);
            }
          });
          
          const finalGroupBuf = Buffer.concat(finalGroupPiecesArr);
          if (finalGroupBuf.length !== groupOriginalSize) {
            console.error(`[Offset ${offset}] CASO A ERRO DE TAMANHO DO GRUPO: original = ${groupOriginalSize}, final = ${finalGroupBuf.length}`);
            finalBlockPieces.push(buf.slice(groupStartOffset, groupEndOffset));
          } else {
            finalBlockPieces.push(finalGroupBuf);
          }
        }
        
        lastCopiedOffset = groupEndOffset;
      }
    }
    
    if (buf.length > lastCopiedOffset) {
      finalBlockPieces.push(buf.slice(lastCopiedOffset, buf.length));
    }
    
    const finalBlockBuf = Buffer.concat(finalBlockPieces);
    
    if (finalBlockBuf.length !== buf.length) {
      console.error(`[Offset ${offset}] ERRO TOTAL DE BLOCO: original = ${buf.length}, final = ${finalBlockBuf.length}`);
      continue;
    }
    
    fs.writeSync(fdTarget, finalBlockBuf, 0, buf.length, readOffset);
    totalInjected++;
  }
  
  fs.closeSync(fdSource);
  fs.closeSync(fdTarget);
  console.log(`\nGravação concluída! Sucesso em ${totalInjected} / ${offsets.length} diálogos.`);
}

async function main() {
  await scanAndTranslateAll();
  injectDialogues();
}

main().catch(console.error);
