#!/usr/bin/env node
// Build the single-file offline app into docs/index.html (used by GitHub Pages
// and by the local server). No dependencies.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const read = (rel) => readFileSync(path.join(root, rel), 'utf8');

function safeJson(rel) {
  return JSON.stringify(JSON.parse(read(rel))).replace(/</g, '\\u003c');
}

const fontCache = new Map();
function fontDataUri(name) {
  if (!fontCache.has(name)) {
    const file = path.join(root, 'src', 'web', 'fonts', name);
    const b64 = readFileSync(file).toString('base64');
    fontCache.set(name, `data:font/woff2;base64,${b64}`);
  }
  return fontCache.get(name);
}

const engine = read('src/engine.js').replace(/^export\s+/gm, '');
const app = read('src/web/app.js');
const script = `${engine}\n${app}`;
const styles = read('src/web/styles.css')
  .replace(/\{\{font:([A-Za-z0-9._-]+)\}\}/g, (_, name) => fontDataUri(name));

const replacements = {
  STYLES: styles,
  SCHEMES: safeJson('data/schemes.json'),
  QUESTIONS: safeJson('data/questions.json'),
  DOCUMENTS: safeJson('data/documents.json'),
  SCRIPT: script,
};

let html = read('src/web/index.html');
for (const [key, value] of Object.entries(replacements)) {
  // A function replacer avoids "$" sequences in the content being interpreted.
  html = html.replaceAll(`{{${key}}}`, () => value);
}

const leftover = html.match(/\{\{[^}]+\}\}/);
if (leftover) throw new Error(`Unreplaced placeholder in template: ${leftover[0]}`);

const docsDir = path.join(root, 'docs');
mkdirSync(docsDir, { recursive: true });
writeFileSync(path.join(docsDir, 'index.html'), html, 'utf8');

const staticDir = path.join(root, 'src', 'web', 'static');
if (existsSync(staticDir)) {
  for (const name of readdirSync(staticDir)) {
    copyFileSync(path.join(staticDir, name), path.join(docsDir, name));
  }
}

console.log(`Built docs/index.html (${(Buffer.byteLength(html) / 1024).toFixed(1)} kB)`);
