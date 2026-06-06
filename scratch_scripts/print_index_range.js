const fs = require('fs');
const path = require('path');

const jsonPath = path.join(__dirname, 'pak_mapped_files_correct.json');

if (fs.existsSync(jsonPath)) {
  const files = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  console.log(`Printing entries from 7245 to 7265:`);
  for (let i = 7245; i <= 7265; i++) {
    if (files[i]) {
      console.log(`Index ${i}:`, files[i]);
    }
  }
} else {
  console.log('pak_mapped_files_correct.json not found');
}
