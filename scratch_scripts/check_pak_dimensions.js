const fs = require('fs');

const originalPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const fd = fs.openSync(originalPak, 'r');
const buf = Buffer.alloc(317477);
fs.readSync(fd, buf, 0, 317477, 3753182381);
fs.closeSync(fd);

// Count \r\n vs \n
let crlfCount = 0;
let lfCount = 0;
for (let i = 0; i < buf.length; i++) {
  if (buf[i] === 10) { // \n
    if (i > 0 && buf[i-1] === 13) { // \r
      crlfCount++;
    } else {
      lfCount++;
    }
  }
}

console.log('CRLF Count:', crlfCount);
console.log('LF Count:', lfCount);
