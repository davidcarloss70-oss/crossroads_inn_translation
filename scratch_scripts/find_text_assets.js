const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const jsonPath = 'pak_mapped_files_correct.json';

if (!fs.existsSync(pakPath) || !fs.existsSync(jsonPath)) {
  console.log('Arquivos necessários não encontrados!');
  process.exit(1);
}

const files = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const fd = fs.openSync(pakPath, 'r');

console.log(`Analisando ${files.length} arquivos para identificar assets de texto/tradução...`);

const textCandidates = [];

for (const f of files) {
  if (f.name === 'UNKNOWN') continue; // Ignora arquivos não mapeados corretamente com offsets inválidos

  const size = Number(f.size);
  const offset = Number(f.offset);

  // Filtra por tamanho realista para arquivos de texto (entre 500 bytes e 2 MB)
  if (size >= 500 && size <= 2000000 && offset > 0) {
    const readSize = Math.min(size, 256);
    const buf = Buffer.alloc(readSize);
    fs.readSync(fd, buf, 0, readSize, offset);

    // Verifica se os bytes contêm majoritariamente caracteres ASCII legíveis (32 a 126, mais tab, newline)
    let printableCount = 0;
    for (let j = 0; j < buf.length; j++) {
      const b = buf[j];
      if ((b >= 32 && b <= 126) || b === 9 || b === 10 || b === 13) {
        printableCount++;
      }
    }

    const ratio = printableCount / buf.length;
    // Se mais de 85% dos bytes iniciais forem caracteres imprimíveis ASCII, é um forte candidato a arquivo de texto plano (TXT, XML, JSON, CSV)
    if (ratio > 0.85) {
      textCandidates.push({
        index: f.index,
        name: f.name,
        size,
        offset,
        ratio,
        preview: buf.toString('ascii').replace(/[^ -~]/g, '.').slice(0, 160)
      });
    } else {
      // Também verifica se é UTF-16 legível
      let printableUTF16 = 0;
      for (let j = 0; j < buf.length - 1; j += 2) {
        const charCode = buf.readUInt16LE(j); // tenta LE
        if ((charCode >= 32 && charCode <= 126) || charCode === 9 || charCode === 10 || charCode === 13) {
          printableUTF16++;
        }
      }
      const ratioLE = (printableUTF16 * 2) / buf.length;
      
      let printableUTF16BE = 0;
      for (let j = 0; j < buf.length - 1; j += 2) {
        const charCode = buf.readUInt16BE(j); // tenta BE
        if ((charCode >= 32 && charCode <= 126) || charCode === 9 || charCode === 10 || charCode === 13) {
          printableUTF16BE++;
        }
      }
      const ratioBE = (printableUTF16BE * 2) / buf.length;

      if (ratioLE > 0.85) {
        textCandidates.push({
          index: f.index,
          name: f.name,
          size,
          offset,
          ratio: ratioLE,
          encoding: 'UTF-16 LE',
          preview: buf.toString('utf16le').replace(/[^ -~]/g, '.').slice(0, 80)
        });
      } else if (ratioBE > 0.85) {
        // Converte BE para LE para ler no JS
        const leBuf = Buffer.alloc(buf.length);
        for (let j = 0; j < buf.length - 1; j += 2) {
          leBuf.writeUInt16LE(buf.readUInt16BE(j), j);
        }
        textCandidates.push({
          index: f.index,
          name: f.name,
          size,
          offset,
          ratio: ratioBE,
          encoding: 'UTF-16 BE',
          preview: leBuf.toString('utf16le').replace(/[^ -~]/g, '.').slice(0, 80)
        });
      }
    }
  }
}

fs.closeSync(fd);

console.log(`\nEncontrados ${textCandidates.length} candidatos a arquivos de texto.`);

// Ordena os candidatos por tamanho para facilitar visualização
textCandidates.sort((a, b) => a.size - b.size);

fs.writeFileSync('text_assets_candidates.json', JSON.stringify(textCandidates, null, 2), 'utf8');
console.log('Candidatos salvos em text_assets_candidates.json');

console.log('\n--- TOP 40 CANDIDATOS A ARQUIVOS DE TEXTO (Por tamanho) ---');
textCandidates.slice(0, 40).forEach((c, idx) => {
  console.log(`${idx + 1}. [Idx #${c.index}] Name: "${c.name}" | Size: ${c.size} bytes | Enc: ${c.encoding || 'ASCII'} | Ratio: ${c.ratio.toFixed(2)}`);
  console.log(`   Preview: "${c.preview}"`);
});
