const fs = require('fs');

const origPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const activePak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const offset = 4872353326;

const fdOrig = fs.openSync(origPak, 'r');
const fdActive = fs.openSync(activePak, 'r');

// Vamos ler 15000 bytes ao redor do offset relativo 8510
const readOffset = offset - 64 + 8000;
const readSize = 2000;

const bufOrig = Buffer.alloc(readSize);
const bufActive = Buffer.alloc(readSize);

fs.readSync(fdOrig, bufOrig, 0, readSize, readOffset);
fs.readSync(fdActive, bufActive, 0, readSize, readOffset);

fs.closeSync(fdOrig);
fs.closeSync(fdActive);

console.log('=== ORIGINAL HEX (ao redor de bank) ===');
let idxOrig = bufOrig.indexOf("I'm marking on your map");
if (idxOrig !== -1) {
  console.log(`Original encontrado na posição ${idxOrig}`);
  console.log('Hex original (da chave Dialogue até 100 bytes após o texto):');
  
  // Vamos buscar a chave 'Dialogue' anterior
  let keyIdx = bufOrig.lastIndexOf('Dialogue', idxOrig);
  if (keyIdx !== -1) {
    const len = idxOrig - keyIdx + 150;
    console.log(bufOrig.slice(keyIdx, keyIdx + len).toString('hex'));
    console.log('ASCII correspondente:');
    console.log(bufOrig.slice(keyIdx, keyIdx + len).toString('ascii').replace(/[^ -~]/g, '.'));
  }
}

console.log('\n=== ACTIVE HEX (ao redor de bank) ===');
let idxActive = bufActive.indexOf("I'm marking on your map");
// Se não achar o texto original em inglês (porque foi traduzido), procura por "mapa" ou "banco"
if (idxActive === -1) {
  idxActive = bufActive.indexOf("banco");
}
if (idxActive === -1) {
  idxActive = bufActive.indexOf("mapa");
}

if (idxActive !== -1) {
  console.log(`Ativo encontrado na posição ${idxActive}`);
  console.log('Hex ativo (da chave Dialogue até 100 bytes após o texto):');
  
  let keyIdx = bufActive.lastIndexOf('Dialogue', idxActive);
  if (keyIdx !== -1) {
    const len = idxActive - keyIdx + 150;
    console.log(bufActive.slice(keyIdx, keyIdx + len).toString('hex'));
    console.log('ASCII correspondente:');
    console.log(bufActive.slice(keyIdx, keyIdx + len).toString('ascii').replace(/[^ -~]/g, '.'));
  }
}
