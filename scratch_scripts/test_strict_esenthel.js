const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
if (!fs.existsSync(pakPath)) {
  console.log('Project.pak not found!');
  process.exit(1);
}

const fd = fs.openSync(pakPath, 'r');

// 1. Ler cabeçalho
const headerBuf = Buffer.alloc(20);
fs.readSync(fd, headerBuf, 0, 20, 0);
const magic = headerBuf.toString('ascii', 0, 3);
const ver = headerBuf.readUInt8(4);
const elements = headerBuf.readUInt16BE(18); // Assumindo elements = 10273 (BE) ou nameSize = 10273?
// Espera! No cabeçalho bruto:
// Offset 10..13: 00 00 00 a8 = 168 (BE)
// Offset 18..19: 28 21 = 10273 (BE)
// E se elements = 168 e nameSize = 10273?
// Ou elements = 10273 e nameSize = 168?
// Vamos testar ambos!

function runTest(testElements, testNameSizeChars, testEntrySize, isLEMeta = true) {
  const testNameSizeBytes = testNameSizeChars * 2;
  const testMetaStart = 20 + testNameSizeBytes;

  console.log(`\n=== TESTE: Elements=${testElements} | NameSizeChars=${testNameSizeChars} (${testNameSizeBytes} bytes) | EntrySize=${testEntrySize} | MetaStart=${testMetaStart} | LE=${isLEMeta} ===`);

  // Ler strings
  const stringsBuf = Buffer.alloc(testNameSizeBytes);
  fs.readSync(fd, stringsBuf, 0, testNameSizeBytes, 20);

  const names = [];
  const nameCharOffsets = [];
  let byteOff = 0;
  while (byteOff < stringsBuf.length - 1) {
    const charOffset = byteOff / 2;
    let str = '';
    while (byteOff < stringsBuf.length - 1) {
      const charCode = stringsBuf.readUInt16BE(byteOff);
      byteOff += 2;
      if (charCode === 0) break;
      str += String.fromCharCode(charCode);
    }
    names.push(str);
    nameCharOffsets.push(charOffset);
  }

  // Ler metadados
  const metaBuf = Buffer.alloc(testElements * testEntrySize);
  try {
    fs.readSync(fd, metaBuf, 0, metaBuf.length, testMetaStart);
  } catch (e) {
    console.log(`Falha ao ler metadados: ${e.message}`);
    return;
  }

  let validNamesCount = 0;
  const files = [];

  for (let i = 0; i < testElements; i++) {
    const byteOffMeta = i * testEntrySize;
    if (byteOffMeta + testEntrySize > metaBuf.length) break;

    const nameOff = isLEMeta 
      ? metaBuf.readUInt32LE(byteOffMeta) 
      : metaBuf.readUInt32BE(byteOffMeta);

    const nameIdx = nameCharOffsets.indexOf(nameOff);
    if (nameIdx !== -1) {
      validNamesCount++;
      files.push({ index: i, name: names[nameIdx], nameOff });
    }
  }

  console.log(`Resultado: ${validNamesCount} / ${testElements} nomes válidos encontrados (${((validNamesCount/testElements)*100).toFixed(2)}%)`);
  if (files.length > 0) {
    console.log('Primeiras 5 correspondências válidas:');
    console.log(files.slice(0, 5));
  }
}

// Caso A: Elements = 168 (do offset 10 BE), NameSizeChars = 10273 (do offset 18 BE)
// Testando com entradas de 36 bytes (QuickBMS original) e 48 bytes (v5 64-bit)
runTest(168, 10273, 36, true);
runTest(168, 10273, 48, true);
runTest(168, 10273, 36, false);
runTest(168, 10273, 48, false);

// Caso B: Elements = 10273, NameSizeChars = 168?
// Se nameSizeChars fosse 168 (336 bytes de tabela de strings)
runTest(10273, 168, 36, true);
runTest(10273, 168, 48, true);

fs.closeSync(fd);
