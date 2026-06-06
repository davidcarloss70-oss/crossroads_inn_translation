const fs = require('fs');
const path = require('path');

const rootDir = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition';
const searchTerm = Buffer.from("stuffed deer's head", 'ascii'); // Search for ascii representation
const searchTermUtf16 = Buffer.from("s\u0000t\u0000u\u0000f\u0000f\u0000e\u0000d\u0000 \u0000d\u0000e\u0000e\u0000r\u0000'\u0000s\u0000 \u0000h\u0000e\u0000a\u0000d", 'utf8');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    const isDirectory = fs.statSync(dirPath).isDirectory();
    if (isDirectory) {
      walkDir(dirPath, callback);
    } else {
      callback(dirPath);
    }
  });
}

console.log('Searching for files containing "stuffed deer\'s head"...');
walkDir(rootDir, (filePath) => {
  if (filePath.endsWith('.log') || filePath.endsWith('.exe') || filePath.endsWith('.dll') || filePath.endsWith('.lnk') || filePath.endsWith('.ico')) {
    return;
  }
  
  try {
    const data = fs.readFileSync(filePath);
    let found = false;
    
    // Check for ASCII
    if (data.indexOf(searchTerm) !== -1) {
      found = true;
    }
    
    // Check for UTF-16 style shift (our offset encoding: character code - 0x20)
    // In our encoding: "stuffed deer's head"
    // 's' (115 - 32 = 83 -> 0x0053 UInt16LE: 53 00)
    // Let's build a buffer with our custom encoding for "stuffed deer's head on"
    const customEncoding = [];
    const text = "stuffed deer's head";
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      const val = code === 32 ? 0 : code - 0x20;
      customEncoding.push(val & 0xff, (val >> 8) & 0xff);
    }
    const customBuf = Buffer.from(customEncoding);
    if (data.indexOf(customBuf) !== -1) {
      found = true;
    }
    
    if (found) {
      console.log(`Found in: ${filePath}`);
    }
  } catch (err) {
    // Ignore errors
  }
});
console.log('Search finished.');
