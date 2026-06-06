const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const offset = 139520380;

const fd = fs.openSync(pakPath, 'r');
const buf = Buffer.alloc(4000);
fs.readSync(fd, buf, 0, 4000, offset - 64);
fs.closeSync(fd);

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
    charCount = lenVal;
  }
  const byteLength = isUnicode ? charCount * 2 : charCount;
  const strStart = offset + bytesRead;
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

// Vamos procurar a chave Dialogue e decodificá-la
const searchKeys = ['chinese', 'french', 'german', 'polish', 'russian', 'spanish'];
const matched = [];

for (let i = 50; i < buf.length - 20; i++) {
  if (buf[i] === 9) {
    const slice = buf.slice(i + 1, i + 1 + 9).toString('ascii');
    if (/^Dialogue\d$/.test(slice)) {
      matched.push({ type: 'dialogue_key', keyName: slice, offsetKey: i });
    }
  }
  searchKeys.forEach(lang => {
    const len = lang.length;
    if (buf[i] === len) {
      const slice = buf.slice(i + 1, i + 1 + len).toString('ascii');
      if (slice === lang) {
        matched.push({ type: 'lang_key', keyName: slice, offsetKey: i });
      }
    }
  });
}

console.log('Chaves encontradas:');
matched.forEach(item => {
  const startValue = item.offsetKey + 1 + item.keyName.length;
  const decoded = decodeEsenthelString(buf, startValue);
  console.log(`Key: "${item.keyName}" | Offset: ${item.offsetKey}`);
  console.log(`  Value: "${decoded.str}"`);
  console.log(`  Unicode: ${decoded.isUnicode} | VLQBytes: ${decoded.vlqBytes} | DataBytes: ${decoded.bytesConsumed - decoded.vlqBytes}`);
});
