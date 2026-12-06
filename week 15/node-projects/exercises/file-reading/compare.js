const fs = require('fs');
const path = require('path');
const filePath = path.join(__dirname, 'sample.txt');

console.log('1. Script started');

// Synchronous read: execution waits until the file is read.
const syncText = fs.readFileSync(filePath, 'utf8');
console.log(`2. Sync read finished (${syncText.length} characters)`);

console.log('3. Starting asynchronous read');
fs.readFile(filePath, 'utf8', (error, asyncText) => {
  if (error) {
    console.error('Async read failed:', error.message);
    return;
  }
  console.log(`5. Async callback: read finished (${asyncText.length} characters)`);
});

console.log('4. This message runs before the async callback');
