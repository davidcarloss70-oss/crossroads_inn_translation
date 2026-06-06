const fs = require('fs');

const originalPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const offsets = [2567885632, 3753182381];

const fd = fs.openSync(originalPak, 'r');

function findBoundary(startOffset) {
  // Read 2MB from the offset
  const buf = Buffer.alloc(2 * 1024 * 1024);
  fs.readSync(fd, buf, 0, buf.length, startOffset);
  
  // Scan forward for the first byte that is "binary"
  // A binary byte is any byte that is:
  // - less than 32 (except 9=\t, 10=\n, 13=\r)
  // - 127 (DEL)
  // - above 127 if it doesn't form a valid UTF-8 sequence (but let's just allow UTF-8 printable characters.
  // Actually, to be safe, any byte < 32 (except 9, 10, 13) or byte 0 is definitely binary.
  // Esenthel engine binary files will have lots of null bytes (0) and small integers.
  let firstBinaryPos = -1;
  for (let i = 0; i < buf.length; i++) {
    const b = buf[i];
    if (b === 0 || (b < 32 && b !== 9 && b !== 10 && b !== 13)) {
      firstBinaryPos = i;
      break;
    }
  }
  
  if (firstBinaryPos === -1) {
    console.log(`For offset ${startOffset}, no binary byte found in 2MB!`);
    return;
  }
  
  // Now, find the last '}' (byte 125) before firstBinaryPos
  let lastBracePos = -1;
  for (let i = firstBinaryPos; i >= 0; i--) {
    if (buf[i] === 125) { // '}'
      lastBracePos = i;
      break;
    }
  }
  
  if (lastBracePos !== -1) {
    const exactSize = lastBracePos + 1; // Include the '}'
    // Let's also check if it is followed by \r\n or \n
    let finalSize = exactSize;
    if (buf[exactSize] === 13 && buf[exactSize+1] === 10) {
      finalSize += 2; // Include \r\n
    } else if (buf[exactSize] === 10) {
      finalSize += 1; // Include \n
    }
    
    console.log(`\nOffset: ${startOffset}`);
    console.log(`First binary byte at relative pos: ${firstBinaryPos} (byte value: ${buf[firstBinaryPos]})`);
    console.log(`Last '}' at relative pos: ${lastBracePos}`);
    console.log(`Exact text file size: ${finalSize} bytes`);
    
    // Print the last 100 bytes of the text file
    const textBytes = buf.subarray(0, finalSize);
    console.log('Last 100 chars of text:');
    console.log(textBytes.subarray(textBytes.length - 100).toString('utf8'));
    
    // Print the next 50 bytes of binary data
    const binBytes = buf.subarray(finalSize, finalSize + 50);
    console.log('Next 50 bytes of binary:');
    console.log(binBytes.toString('hex'));
  } else {
    console.log(`For offset ${startOffset}, found binary byte at ${firstBinaryPos} but no closing brace before it!`);
  }
}

for (const off of offsets) {
  findBoundary(off);
}

fs.closeSync(fd);
