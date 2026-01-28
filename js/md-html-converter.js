import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { marked } from 'marked';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const docsRoot = path.resolve(__dirname, '../generated/docs');
const outDir   = path.resolve(__dirname, '../generated/html');

// ---- Rewrite MD links to HTML & strip docs/ prefix ----
function rewriteLinks(html) {
  return html
    // remove docs/ prefix
    .replace(/href="docs\/([^"]+)\.md"/g, 'href="$1.html"')
    // also handle normal *.md
    .replace(/href="([^"]+)\.md"/g, 'href="$1.html"');
}

function convert(fullPath) {
  const md = fs.readFileSync(fullPath, 'utf8');
  let html = marked(md);
  html = rewriteLinks(html);

  const rel = path.relative(docsRoot, fullPath);
  const out = path.join(outDir, rel.replace(/\.md$/, '.html'));

  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}

function findMdLinks(md) {
  const regex = /\[[^\]]+]\(([^)]+\.md)\)/gi;
  const links = [];
  let m;
  while ((m = regex.exec(md))) links.push(m[1]);
  return links;
}

// normalize link paths
function clean(link) {
  return link
    .replace(/^docs\//, '')   // remove docs/
    .replace(/^\.\//, '');    // remove ./
}

function processFile(rel, visited = new Set()) {
  const full = path.join(docsRoot, rel);

  if (!fs.existsSync(full)) return;
  if (visited.has(full)) return;
  visited.add(full);

  const md = fs.readFileSync(full, 'utf8');
  convert(full);

  findMdLinks(md).forEach(l => processFile(clean(l), visited));
}

processFile('README.md');
console.log('exported');
