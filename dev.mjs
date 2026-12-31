// Lokální běh bez Vercelu: node dev.mjs → http://localhost:3000
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const api = { traffic: (await import('./api/traffic.js')).default, metar: (await import('./api/metar.js')).default, route: (await import('./api/route.js')).default, ac: (await import('./api/ac.js')).default };
const types = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  const m = u.pathname.match(/^\/api\/(\w+)/);
  if (m && api[m[1]]) {
    req.query = Object.fromEntries(u.searchParams);
    res.status = c => (res.statusCode = c, res);
    res.json = o => (res.setHeader('content-type', 'application/json'), res.end(JSON.stringify(o)));
    return api[m[1]](req, res);
  }
  const f = path.join('public', /^\/nova\/?(index\.html)?$/.test(u.pathname) ? 'index.html' : u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname);
  fs.readFile(f, (e, b) => { if (e) { res.statusCode = 404; return res.end('404'); } res.setHeader('content-type', types[path.extname(f)] || 'application/octet-stream'); res.end(b); });
}).listen(process.env.PORT||3000, () => console.log('http://localhost:'+(process.env.PORT||3000)));
