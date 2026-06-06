const fs = require('fs');

const jsonPath = 'pak_mapped_files_correct.json';
if (!fs.existsSync(jsonPath)) {
  console.log('JSON não encontrado!');
  process.exit(1);
}

const files = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

// 8 offsets encontrados pelo script
const offsets = [
  1306912482,
  1561356001,
  2567885834,
  3525387322,
  3662790163,
  3740053071,
  3753182601,
  3787561574
];

console.log('Buscando os arquivos de metadados reais que englobam ou estão imediatamente antes de cada offset...');

offsets.forEach((absOff, idx) => {
  console.log(`\n--- Offset #${idx + 1}: ${absOff} (0x${absOff.toString(16)}) ---`);
  
  // Filtrar entradas onde o offset do arquivo é menor que absOff, mas a distância é pequena (até 50.000 bytes)
  // E o tamanho também é razoável (por exemplo, menor que 100.000 bytes para evitar colisões de exabytes)
  const candidates = files.filter(f => {
    const off = Number(f.offset);
    const sz = Number(f.size);
    if (off <= 0 || sz <= 0 || sz > 100000) return false;
    
    // O offset do match deve estar dentro do arquivo
    return absOff >= off && absOff < (off + sz);
  });

  if (candidates.length > 0) {
    candidates.forEach(c => {
      console.log(`  [OK] Arquivo #${c.index}: Name="${c.name}" | Size=${c.size} | Offset=${c.offset} | RelOffset=${absOff - Number(c.offset)}`);
    });
  } else {
    console.log('  Nenhum arquivo no JSON engloba este offset diretamente. Buscando pelo offset inferior mais próximo (distância < 5000 bytes):');
    const nearest = files
      .filter(f => {
        const off = Number(f.offset);
        const sz = Number(f.size);
        return off > 0 && off < absOff && sz > 0 && sz < 100000 && (absOff - off) < 5000;
      })
      .sort((a, b) => Number(b.offset) - Number(a.offset));

    if (nearest.length > 0) {
      nearest.slice(0, 3).forEach(c => {
        console.log(`  [PRÓXIMO] Arquivo #${c.index}: Name="${c.name}" | Size=${c.size} | Offset=${c.offset} | Distância=${absOff - Number(c.offset)}`);
      });
    } else {
      console.log('  Nenhum arquivo próximo encontrado.');
    }
  }
});
