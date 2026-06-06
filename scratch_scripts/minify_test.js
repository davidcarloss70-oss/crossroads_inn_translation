const fs = require('fs');

const buf = fs.readFileSync('en_text.txt');
const textBuf = buf.subarray(0, 506216);
const text = textBuf.toString('utf8');

// Strip all newlines and tabs where they are used just for structural formatting.
// But we must NOT strip newlines that are inside backticks!
let out = '';
let inStr = false;

for (let i = 0; i < text.length; i++) {
  const c = text[i];
  if (c === '`') {
    inStr = !inStr;
    out += c;
  } else if (!inStr) {
    // Structural part. Remove \r, \n, \t
    if (c === '\r' || c === '\n' || c === '\t') {
      // replace with nothing or space if needed?
      // let's just omit them. Wait, keys and values are separated by newlines?
      // `key=val` `key2=val2`
      // If we remove newlines between them, does the engine parse it?
      // Engine might need newlines. Let's just remove tabs and \r.
      if (c === '\n') {
        out += '\n';
      }
    } else {
      out += c;
    }
  } else {
    out += c;
  }
}

console.log('Original size:', Buffer.byteLength(text, 'utf8'));
console.log('No-tabs size:', Buffer.byteLength(out, 'utf8'));

// If we remove the space around brackets:
out = out.replace(/\n\{\n/g, '{').replace(/\n\}\n/g, '}\n').replace(/=\n/g, '=');
console.log('Compact size:', Buffer.byteLength(out, 'utf8'));
