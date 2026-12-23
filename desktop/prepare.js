// Copies the web app into desktop/app, with bundled fonts in place of Google Fonts and without the service worker.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'app');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const swap = (re, to) => { if (!re.test(html)) throw new Error('index.html no longer contains ' + re); html = html.replace(re, to); };
swap(/<link rel="preconnect"[^>]*googleapis[^>]*>\s*/, '');
swap(/<link rel="preconnect"[^>]*gstatic[^>]*>\s*/, '');
swap(/<link href="https:\/\/fonts\.googleapis[^>]*>/, '<link href="fonts/fonts.css" rel="stylesheet">');
swap(/if\('serviceWorker' in navigator\)\{[^\n]*?\}(?=\s)/, '');
fs.writeFileSync(path.join(out, 'index.html'), html);
for (const f of ['manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) fs.copyFileSync(path.join(root, f), path.join(out, f));
fs.cpSync(path.join(root, 'sounds'), path.join(out, 'sounds'), { recursive: true });
fs.cpSync(path.join(__dirname, 'fonts'), path.join(out, 'fonts'), { recursive: true });
console.log('app ready:', fs.readdirSync(path.join(out, 'sounds')).length, 'sound files');
