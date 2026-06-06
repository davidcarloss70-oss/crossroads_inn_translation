const fs = require('fs');

const scenarioPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Scenarios\\\\duke.scenario';
if (!fs.existsSync(scenarioPath)) {
  console.log('duke.scenario not found!');
  process.exit(1);
}

const fd = fs.openSync(scenarioPath, 'r');
const buf = Buffer.alloc(512);
fs.readSync(fd, buf, 0, 512, 0);
fs.closeSync(fd);

console.log('First 512 bytes of duke.scenario (hex):');
console.log(buf.toString('hex').match(/.{1,32}/g).join('\n'));
console.log('\nAs ASCII:');
console.log(buf.toString('ascii').replace(/[^ -~]/g, '.'));
