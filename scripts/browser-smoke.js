import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { isAbsolute, join, relative, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp'
};

function resolveChromeBin() {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;
  if (process.platform === 'win32') {
    const candidates = [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
    ];
    const found = candidates.find(candidate => existsSync(candidate));
    if (found) return found;
  }
  return 'google-chrome';
}

const server = createServer(async (request, response) => {
  const rawPath = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const pathname = rawPath.endsWith('/') ? `${rawPath}index.html` : rawPath;
  const file = resolve(root, `.${pathname}`);
  const rel = relative(root, file);
  if (!rel || rel.startsWith('..') || isAbsolute(rel)) {
    response.writeHead(403).end();
    return;
  }

  try {
    const body = await readFile(file);
    response.writeHead(200, { 'content-type': contentTypes[extname(file)] || 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
});

const profile = await mkdtemp(join(tmpdir(), 'atlas-chrome-'));
let browser;

try {
  await new Promise((resolveListen, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolveListen);
  });
  const { port } = server.address();
  const chrome = resolveChromeBin();
  browser = spawn(chrome, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--no-first-run',
    `--user-data-dir=${profile}`,
    '--virtual-time-budget=35000',
    '--dump-dom',
    `http://127.0.0.1:${port}/test/browser-smoke.html`
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  let stdout = '';
  let stderr = '';
  browser.stdout.setEncoding('utf8').on('data', chunk => { stdout += chunk; });
  browser.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk; });
  const exitCode = await new Promise((resolveExit, reject) => {
    const timeout = setTimeout(() => {
      browser.kill('SIGTERM');
      reject(new Error('Chrome browser smoke test timed out'));
    }, 120000);
    browser.once('error', reject);
    browser.once('close', code => {
      clearTimeout(timeout);
      resolveExit(code);
    });
  });

  if (exitCode !== 0) throw new Error(`Chrome exited with code ${exitCode}\n${stderr}`);
  const status = stdout.match(/<output id="results" data-status="([^"]+)">([\s\S]*?)<\/output>/);
  assert.ok(status, `Browser test results were not emitted\n${stderr}`);
  assert.equal(status[1], 'passed', `Browser smoke test failed:\n${status[2].replace(/<[^>]+>/g, '')}`);
  console.log(status[2].replace(/<[^>]+>/g, '').trim());
} finally {
  if (browser && browser.exitCode === null) browser.kill('SIGTERM');
  await new Promise(resolveClose => server.close(resolveClose));
  await rm(profile, { recursive: true, force: true });
}
