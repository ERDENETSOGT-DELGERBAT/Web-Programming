const fs = require('fs/promises');
const path = require('path');

async function listFiles(directory = process.cwd()) {
  try {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    const rows = [];

    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const fullPath = path.join(directory, entry.name);
      const info = await fs.stat(fullPath);
      rows.push({ file: entry.name, sizeBytes: info.size });
    }

    rows.sort((a, b) => a.file.localeCompare(b.file));
    console.table(rows);
    console.log(`Found ${rows.length} file(s) in ${directory}`);
  } catch (error) {
    console.error(`Could not list files: ${error.message}`);
    process.exitCode = 1;
  }
}

listFiles(process.argv[2] ? path.resolve(process.argv[2]) : process.cwd());
