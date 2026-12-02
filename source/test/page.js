// Which build the tests open.
//   PAGE=open.html (default): dist/open.html, the presentation alone.
const path = require('path');
const ROOT = path.join(__dirname, '..');
const FILE = process.env.PAGE || 'open.html';
const url = hash => 'file://' + path.join(ROOT, 'dist', FILE) + (hash || '');
module.exports = { ROOT, FILE, url };
