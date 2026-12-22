import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PAGES = [
  'index.html',
  'bio.html',
  'music.html',
  'event.html',
  'news.html',
  'contact.html',
  'shop.html',
  'stats.html'
];

// Serveur statique local ultra-leger natif
const server = http.createServer((req, res) => {
  const urlPath = req.url.split('?')[0];
  const safePath = path.normalize(urlPath).replace(/^(\.\.[\/\\])+/, '');
  const filePath = path.join(process.cwd(), safePath === '/' ? 'index.html' : safePath);

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }
    const ext = path.extname(filePath);
    const contentType = ext === '.html' ? 'text/html; charset=utf-8' : 'text/plain';
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
});

async function runTests() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  console.log(`[*] Serveur de smoke test demarre sur http://127.0.0.1:${port}`);

  const errors = [];

  for (const page of PAGES) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/${page}`);
      if (res.status !== 200) {
        errors.push(`${page}: Code HTTP ${res.status}`);
        continue;
      }
      const html = await res.text();

      if (!html.includes('<html') || !html.includes('</html>')) {
        errors.push(`${page}: Balises <html> manquantes`);
      }
      if (!html.includes('<title>') || !html.includes('</title>')) {
        errors.push(`${page}: Balise <title> manquante`);
      }

      console.log(`  [PASS] /${page} (HTTP 200, ${html.length} octets)`);
    } catch (e) {
      errors.push(`${page}: Erreur de rendu reseau - ${e.message}`);
    }
  }

  server.close();

  if (errors.length > 0) {
    console.error('\n[!] ECHEC DU SMOKE TEST :');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  } else {
    console.log('\n[✓] Smoke test reussi : Les 8 pages cles repondent avec un HTML valide.');
    process.exit(0);
  }
}

runTests();
