const fs = require('fs');

const cachePath = 'pt_translation_cache.json';
if (!fs.existsSync(cachePath)) {
  console.error('Cache pt_translation_cache.json não encontrado!');
  process.exit(1);
}

const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
let fixedCount = 0;
let tagFixedCount = 0;

// Lista de substituições de tags comuns traduzidas erroneamente
const tagReplacements = [
  { from: /#nome1/g, to: '#name1' },
  { from: /# nome1/g, to: '#name1' },
  { from: /#nome2/g, to: '#name2' },
  { from: /# nome2/g, to: '#name2' },
  { from: /#nome/g, to: '#name' },
  { from: /# nome/g, to: '#name' },
  { from: /#fim/g, to: '#end' },
  { from: /# fim/g, to: '#end' },
  { from: /#fim do ouro/g, to: '#end gold' },
  { from: /# fim do ouro/g, to: '#end gold' }
];

Object.keys(cache).forEach(key => {
  let val = cache[key];
  let originalVal = val;
  
  // 1. Correções específicas solicitadas pelo usuário
  if (key === 'Relationship with #name1 tightens!') {
    val = 'Relacionamento com #name1 fica mais próximo!';
  } else if (key === 'Relationship with #name1 weakens...') {
    val = 'Relacionamento com #name1 enfraquece...';
  } else {
    // 2. Corrigir termos de relacionamento traduzidos incorretamente em outras strings
    if (val.includes('fica mais apertado') && key.toLowerCase().includes('relationship') && key.toLowerCase().includes('tighten')) {
      val = val.replace('fica mais apertado', 'fica mais próximo');
    }
    
    // 3. Alinhamento genérico de tags baseadas em hashtag (#)
    // Extrai todas as hashtags da chave original (ex: #name1, #end, etc.)
    const originalTags = key.match(/#\w+/g);
    if (originalTags) {
      originalTags.forEach(tag => {
        // Mapeia a tradução comum da tag para tentar encontrá-la no valor traduzido
        let translatedTagBase = '';
        if (tag === '#name1') translatedTagBase = 'nome1';
        else if (tag === '#name2') translatedTagBase = 'nome2';
        else if (tag === '#name') translatedTagBase = 'nome';
        else if (tag === '#end') translatedTagBase = 'fim';
        else if (tag === '#value') translatedTagBase = 'valor';
        
        if (translatedTagBase) {
          // Tenta substituir variações como #nome1, # nome1, #fim, etc.
          const regexStr = '#' + '\\s*' + translatedTagBase;
          const regex = new RegExp(regexStr, 'gi');
          if (regex.test(val)) {
            val = val.replace(regex, tag);
            tagFixedCount++;
          }
        }
      });
    }
    
    // 4. Substituições de tags via dicionário fixo (fallback)
    tagReplacements.forEach(rep => {
      if (rep.from.test(val)) {
        val = val.replace(rep.from, rep.to);
        tagFixedCount++;
      }
    });
  }
  
  if (val !== originalVal) {
    cache[key] = val;
    fixedCount++;
    console.log(`Corrigido:\n  Original: "${key.substring(0, 80)}..."\n  Antes:    "${originalVal.substring(0, 80)}..."\n  Depois:   "${val.substring(0, 80)}..."\n`);
  }
});

fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2), 'utf8');
console.log(`Correção concluída. Total de entradas de cache modificadas: ${fixedCount}. Substituições de tags: ${tagFixedCount}.`);
