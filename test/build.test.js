import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = path.join(root, 'docs', 'index.html');

test('built docs/index.html exists and has no unreplaced placeholders', () => {
  assert.ok(existsSync(htmlPath), 'run npm run build first');
  const html = readFileSync(htmlPath, 'utf8');
  assert.equal(/\{\{[A-Z]+\}\}/.test(html), false);
  assert.ok(html.length > 20_000);
});

test('built page embeds all schemes, questions and documents', () => {
  const html = readFileSync(htmlPath, 'utf8');
  const grab = (id) => {
    const m = html.match(new RegExp(`<script type="application/json" id="${id}">([\\s\\S]*?)</script>`));
    assert.ok(m, `missing data block ${id}`);
    return JSON.parse(m[1]);
  };
  const schemes = grab('schemes-data');
  const questions = grab('questions-data');
  const docs = grab('documents-data');
  assert.ok(schemes.length >= 20);
  assert.ok(questions.sections.length >= 3);
  assert.ok(docs.length >= 15);
});

test('built page has no external script or stylesheet dependencies', () => {
  const html = readFileSync(htmlPath, 'utf8');
  assert.equal(/<script[^>]+src=/.test(html), false);
  assert.equal(/<link[^>]+rel="stylesheet"/.test(html), false);
});

test('static PWA files are copied next to the built page', () => {
  for (const f of ['manifest.webmanifest', 'sw.js', 'icon.svg']) {
    assert.ok(existsSync(path.join(root, 'docs', f)), `missing docs/${f}`);
  }
});

test('built page inlines self-hosted fonts so it works offline', () => {
  const html = readFileSync(htmlPath, 'utf8');
  assert.match(html, /@font-face\s*\{[^}]*font-family:\s*"?Fraunces"?/);
  assert.match(html, /@font-face\s*\{[^}]*font-family:\s*"Public Sans"/);
  assert.ok(html.includes('data:font/woff2;base64,'), 'fonts should be inlined as data URIs');
  assert.equal(/cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(html), false);
  assert.equal(/\{\{[^}]+\}\}/.test(html), false);
});
