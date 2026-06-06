const fs = require('fs');
const path = require('path');

const targets = [
  {
    original: 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_en\\\\message\\\\output\\\\mes_all.mes',
    backup: 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_en\\\\message\\\\output\\\\mes_all.mes.orig',
    rebuilt: path.join(__dirname, 'mes_all.mes.rebuilt')
  },
  {
    original: 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_us\\\\message\\\\output\\\\mes_all.mes',
    backup: 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_us\\\\message\\\\output\\\\mes_all.mes.orig',
    rebuilt: path.join(__dirname, 'mes_all.mes.rebuilt')
  },
  {
    original: 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_us\\\\message\\\\output\\\\mes_all2.mes',
    backup: 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_us\\\\message\\\\output\\\\mes_all2.mes.orig',
    rebuilt: path.join(__dirname, 'mes_all2.mes.rebuilt')
  }
];

for (const target of targets) {
  try {
    console.log(`Processing target: ${target.original}`);
    
    if (!fs.existsSync(target.rebuilt)) {
      console.warn(`Rebuilt file not found at: ${target.rebuilt}, skipping this target.`);
      continue;
    }

    if (!fs.existsSync(target.backup)) {
      if (fs.existsSync(target.original)) {
        fs.copyFileSync(target.original, target.backup);
        console.log(`Backup created successfully at: ${target.backup}`);
      } else {
        console.log(`Original file not found at: ${target.original}, skipping backup.`);
      }
    } else {
      console.log(`Backup already exists at: ${target.backup}`);
    }
    
    fs.copyFileSync(target.rebuilt, target.original);
    console.log(`Rebuilt file copied successfully to: ${target.original}`);
  } catch (err) {
    console.error(`Failed to process target ${target.original}:`, err.message);
  }
}
