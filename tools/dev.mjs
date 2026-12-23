// Local test server: rebuilds on every page load, so edit src/ and refresh the browser.
import { createServer } from 'node:http';
import { build } from './build.mjs';
const port = process.env.PORT || 5173;
createServer((req, res) => {
  if (req.url.split('?')[0] !== '/') { res.writeHead(404); return res.end(); }
  try { const html = build(); res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); res.end(html); }
  catch (e) { res.writeHead(500, { 'content-type': 'text/plain' }); res.end(String(e.stack)); }
}).listen(port, '127.0.0.1', () => console.log('Play at http://localhost:' + port));
