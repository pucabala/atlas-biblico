import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';

test('PWA manifest uses the application icon and install metadata', async () => {
  const manifest = JSON.parse(await readFile(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));

  assert.equal(manifest.name, 'Atlas Cronológico & Geográfico da Bíblia');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.theme_color, '#0F5C6E');
  assert.ok(manifest.icons.some(icon =>
    icon.src === './icon.svg' && icon.purpose.includes('maskable')
  ));
  assert.ok(manifest.icons.some(icon =>
    icon.src === './icon-192.png' && icon.sizes === '192x192' && icon.type === 'image/png'
  ));
  assert.ok(manifest.icons.some(icon =>
    icon.src === './icon-512.png' && icon.sizes === '512x512' && icon.type === 'image/png'
  ));
  assert.ok(Array.isArray(manifest.screenshots) && manifest.screenshots.length >= 2, 'manifest must expose wide and narrow screenshots');
  assert.ok(manifest.screenshots.some(s => s.form_factor === 'wide'), 'missing wide screenshot');
  assert.ok(manifest.screenshots.some(s => s.form_factor === 'narrow'), 'missing narrow screenshot');
});

test('service worker precaches every app-shell module and data file', async () => {
  const source = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  const requiredPaths = [
    './index.html',
    './styles.css',
    './manifest.webmanifest',
    './icon.svg',
    './icon-192.png',
    './icon-512.png',
    './apple-touch-icon.png',
    './og-cover.png'
  ];

  for (const dir of ['data', 'js']) {
    const entries = await readdir(new URL(`../${dir}/`, import.meta.url));
    for (const file of entries) {
      if (file.endsWith('.js')) requiredPaths.push(`./${dir}/${file}`);
    }
  }

  for (const path of requiredPaths) {
    assert.match(source, new RegExp(path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${path} must be precached`);
  }
  assert.match(source, /SKIP_WAITING/, 'worker must support an explicit update');
  assert.match(source, /caches\.keys/, 'worker must invalidate old versioned caches');
  assert.match(source, /fonts\.googleapis\.com/, 'worker must cache editorial Google Fonts');
});

test('index exposes PWA install, offline status, and update surfaces', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

  assert.match(html, /manifest\.webmanifest/);
  assert.match(html, /name="theme-color"/);
  assert.match(html, /name="apple-mobile-web-app-capable"/);
  assert.match(html, /apple-touch-icon\.png/);
  assert.match(html, /property="og:image" content="https:\/\/pucabala\.github\.io\/atlas-biblico\/og-cover\.png"/);
  assert.match(html, /property="og:url" content="https:\/\/pucabala\.github\.io\/atlas-biblico\/"/);
  assert.match(html, /rel="canonical" href="https:\/\/pucabala\.github\.io\/atlas-biblico\/"/);
  assert.match(html, /id="card-ill-seg"/);
  assert.match(html, /name="twitter:card"/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /id="bible-version-select"/);
  assert.match(html, /id="card-modal"/);
  assert.match(html, /id="btn-install"/);
  assert.match(html, /id="pwa-status"/);
  assert.match(html, /id="pwa-update"/);
  assert.match(html, /id="pwa-update-apply"/);
});
