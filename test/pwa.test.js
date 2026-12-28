import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('PWA manifest uses the application icon and install metadata', async () => {
  const manifest = JSON.parse(await readFile(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));

  assert.equal(manifest.name, 'Atlas Cronológico & Geográfico da Bíblia');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.theme_color, '#7a3b1f');
  assert.ok(manifest.icons.some(icon =>
    icon.src === './icon.svg' && icon.purpose.includes('maskable')
  ));
});

test('service worker precaches every app-shell module and data file', async () => {
  const source = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  const requiredPaths = [
    './index.html',
    './styles.css',
    './manifest.webmanifest',
    './icon.svg',
    './data/characters.js',
    './data/geography.js',
    './js/app.js',
    './js/map.js',
    './js/scene-url.js',
    './js/timeline.js',
    './js/pwa.js'
  ];

  for (const path of requiredPaths) {
    assert.match(source, new RegExp(path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${path} must be precached`);
  }
  assert.match(source, /SKIP_WAITING/, 'worker must support an explicit update');
  assert.match(source, /caches\.keys/, 'worker must invalidate old versioned caches');
});

test('index exposes PWA install, offline status, and update surfaces', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

  assert.match(html, /manifest\.webmanifest/);
  assert.match(html, /name="theme-color"/);
  assert.match(html, /id="pwa-status"/);
  assert.match(html, /id="pwa-update"/);
  assert.match(html, /id="pwa-update-apply"/);
});
