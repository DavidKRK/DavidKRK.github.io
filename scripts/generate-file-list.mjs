import fs from 'node:fs';
import path from 'node:path';

const IGNORED_PREFIXES = [
  '.git',
  '.bundle',
  'node_modules',
  '.github'
];

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    const relPath = path.relative(process.cwd(), fullPath).replace(/\\/g, '/');

    if (IGNORED_PREFIXES.some((prefix) => relPath === prefix || relPath.startsWith(prefix + '/'))) {
      return;
    }

    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else {
      arrayOfFiles.push(relPath);
    }
  });

  return arrayOfFiles;
}

const allFiles = getAllFiles(process.cwd()).sort();
fs.writeFileSync('file_list.txt', allFiles.join('\n') + '\n', 'utf8');
console.log(`[✓] file_list.txt généré avec succès (${allFiles.length} fichiers indexés).`);
