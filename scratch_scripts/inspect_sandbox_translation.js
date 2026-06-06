const fs = require('fs');

const activePak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const block2Offset = 3753182381;
const block2Limit = 513571;

const fd = fs.openSync(activePak, 'r');
const buf = Buffer.alloc(block2Limit);
fs.readSync(fd, buf, 0, block2Limit, block2Offset);
fs.closeSync(fd);

const text = buf.toString('utf8');
const lines = text.split('\r\n');
lines.forEach((line, idx) => {
  if (line.includes('MainMenuSand') || line.includes('sandbox=')) {
    console.log(`Line ${idx+1}: ${line}`);
  }
});
