const fs = require('fs');
const path = require('path');

const scenarioDir = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Scenarios';
const targetStr = "That's more like it!";

if (fs.existsSync(scenarioDir)) {
  const files = fs.readdirSync(scenarioDir);
  files.forEach(f => {
    const p = path.join(scenarioDir, f);
    if (fs.statSync(p).isFile()) {
      const buf = fs.readFileSync(p);
      const idx = buf.indexOf(Buffer.from(targetStr, 'utf8'));
      if (idx !== -1) {
        console.log(`Found "${targetStr}" in scenario file: ${f} at offset ${idx}`);
      } else {
        console.log(`NOT found in ${f}`);
      }
    }
  });
} else {
  console.log('Scenarios directory not found');
}
