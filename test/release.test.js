import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('release policy and changelog document the delivery process', async () => {
  const policy = await readFile(new URL('../RELEASE.md', import.meta.url), 'utf8');
  const changelog = await readFile(new URL('../CHANGELOG.md', import.meta.url), 'utf8');

  assert.match(policy, /npm run check/);
  assert.match(policy, /npm test/);
  assert.match(policy, /npm run test:browser/);
  assert.match(policy, /GitHub Pages/);
  assert.match(policy, /Privacidade/);
  assert.match(changelog, /Fase 8/);
  assert.match(changelog, /personagens/);
});

test('CI validates pull requests and produces a preview artifact', async () => {
  const ci = await readFile(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');

  assert.match(ci, /pull_request/);
  assert.match(ci, /npm run test:browser/);
  assert.match(ci, /roteiros lugares personagens livros/);
  assert.match(ci, /actions\/upload-artifact@v4/);
  assert.match(ci, /atlas-preview-pr-/);
});

test('main branch has an explicit GitHub Pages deployment workflow', async () => {
  const pages = await readFile(new URL('../.github/workflows/pages.yml', import.meta.url), 'utf8');

  assert.match(pages, /branches: \[main\]/);
  assert.match(pages, /needs: validate/);
  assert.match(pages, /npm run test:browser/);
  assert.match(pages, /roteiros lugares personagens livros/);
  assert.match(pages, /path: dist/);
  assert.match(pages, /actions\/upload-pages-artifact@v3/);
  assert.match(pages, /actions\/deploy-pages@v4/);
});
