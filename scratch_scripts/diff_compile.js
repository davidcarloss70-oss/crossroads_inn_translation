const fs = require('fs');
const path = require('path');

const l1 = fs.readFileSync(path.join(__dirname, 'compile_mes.js'), 'utf8').split('\n');
const l2 = fs.readFileSync(path.join(__dirname, 'compile_mes2.js'), 'utf8').split('\n');

for (let i = 0; i < Math.max(l1.length, l2.length); i++) {
  if (l1[i] !== l2[i]) {
    console.log('Line', i + 1);
    console.log('1:', JSON.stringify(l1[i]));
    console.log('2:', JSON.stringify(l2[i]));
    console.log('----------------');
  }
}
