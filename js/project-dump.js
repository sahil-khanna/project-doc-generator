import fs from 'fs';
import path from 'path';

// load .gitignore entries
function loadGitignore(root) {
  const file = path.join(root, '.gitignore');
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8')
    .split('\n')
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('#'));
}

// simple gitignore matcher
function matchIgnore(rel, patterns) {
  for (const p of patterns) {
    const pat = p.replace(/\\/g, '/');

    if (pat.endsWith('/')) {
      if (rel.startsWith(pat) || rel.includes(`/${pat}`)) return true;
    } else if (pat.includes('*')) {
      const reg = new RegExp(
        '^' +
        pat.replace(/\./g, '\\.')
           .replace(/\*\*/g, '.*')
           .replace(/\*/g, '[^/]*') +
        '$'
      );
      if (reg.test(rel)) return true;
    } else {
      if (rel === pat || rel.endsWith('/' + pat)) return true;
    }
  }
  return false;
}

function isHidden(name) {
  return name.startsWith('.');
}

function walk(dir, root, patterns) {
  let out = '';
  const files = fs.readdirSync(dir);

  for (const f of files) {
    if (isHidden(f)) continue;              // ignore hidden files/dirs

    const full = path.join(dir, f);
    const rel = full
      .replace(root, '')
      .replace(/\\/g, '/')
      .replace(/^\//, '');

    const stat = fs.statSync(full);
    const isDir = stat.isDirectory();

    if (matchIgnore(rel, patterns)) continue;

    if (isDir) {
      out += `\n## DIR: /${rel}\n`;
      out += walk(full, root, patterns);
    } else {
      out += `\n### FILE: /${rel}\n`;
      try {
        out += fs.readFileSync(full, 'utf8') + '\n';
      } catch {
        out += '(binary file skipped)\n';
      }
    }
  }
  return out;
}

const root = path.resolve(process.argv[2]);
const patterns = loadGitignore(root);

const output = walk(root, root, patterns);
fs.writeFileSync(path.join(process.cwd(), 'project-dump.txt'), output, 'utf8');