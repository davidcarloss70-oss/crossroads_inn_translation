const fs = require('fs');

const path = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Scenarios\\\\ellisa.scenario';
if (!fs.existsSync(path)) {
  console.log('ellisa.scenario não encontrado!');
  process.exit(1);
}

const buf = fs.readFileSync(path);
console.log(`Tamanho do ellisa.scenario: ${buf.length} bytes`);
console.log('Cabeçalho em Hex:', buf.toString('hex').slice(0, 100));
console.log('Cabeçalho em ASCII:', buf.toString('ascii').replace(/[^ -~\n\r\t]/g, '.').slice(0, 500));
