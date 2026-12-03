// Gera os prints de referência do UtiliT em design-ref/ com dados fictícios.
// Uso (na raiz do UtiliT):
//   npm i --no-save --no-package-lock --prefix design-ref playwright-core
//   node design-ref/capturar.mjs
// Usa o Chrome instalado (headless, perfil temporário: não toca nos seus dados). Depois apague design-ref/node_modules.
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname, normalize } from 'node:path';

const OUT = dirname(fileURLToPath(import.meta.url));
const ROOT = join(OUT, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };

// Servidor estático mínimo (ES Modules não rodam via file://).
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  const rel = path === '/' || path === '\\' ? 'index.html' : path;
  try {
    const file = await readFile(join(ROOT, rel));
    res.writeHead(200, { 'Content-Type': MIME[extname(rel)] || 'application/octet-stream' }).end(file);
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const URL_APP = `http://127.0.0.1:${server.address().port}/`;

const mk = (id, name, url, icon) => ({ id, name, url, ...(icon ? { icon } : {}) });
const data = {
  version: '1.0',
  topics: [
    { id: 'trabalho', title: 'Trabalho', sites: [mk('site_1', 'GitHub', 'https://github.com'), mk('site_2', 'Google Drive', 'https://drive.google.com'), mk('site_3', 'Notion', 'https://notion.so'), mk('site_4', 'Figma', 'https://figma.com'), mk('site_5', 'Calendário', 'https://calendar.google.com', 'calendar_month')] },
    { id: 'lazer', title: 'Lazer', sites: [mk('site_6', 'YouTube', 'https://youtube.com'), mk('site_7', 'Spotify', 'https://spotify.com'), mk('site_8', 'Twitch', 'https://twitch.tv'), mk('site_9', 'Reddit', 'https://reddit.com')] },
    { id: 'estudos', title: 'Estudos', sites: [] },
  ],
  orphans: [mk('site_10', 'Wikipedia', 'https://wikipedia.org')],
  settings: { theme: 'dark' },
};

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const p = await ctx.newPage();
// Semeia só na primeira carga; os reloads abaixo preservam o que o próprio app/script gravou.
await p.addInitScript((d) => { if (!localStorage.getItem('utilit_data')) localStorage.setItem('utilit_data', JSON.stringify(d)); }, data);

const settle = async () => { await p.waitForLoadState('networkidle').catch(() => {}); await p.waitForTimeout(2500); };
const shot = async (n) => { await p.waitForTimeout(900); await p.screenshot({ path: join(OUT, `${n}.png`) }); console.log('ok', n); };
const setSettings = async (s) => {
  await p.evaluate((s) => { const d = JSON.parse(localStorage.getItem('utilit_data')); d.settings = s; localStorage.setItem('utilit_data', JSON.stringify(d)); }, s);
  await p.reload(); await settle();
};
const fecharModal = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(500); };
const abrirMenu = async (item) => { await p.click('.fab'); await p.click(`.fab-item:has-text("${item}")`); await p.waitForTimeout(600); };
const tile = (n) => p.locator('.site .button').nth(n);

try {
  await p.goto(URL_APP); await settle();
  await shot('01-escuro-geral');
  await tile(1).hover(); await shot('02-hover-tile');
  await p.mouse.move(5, 500);
  await p.click('.fab'); await shot('03-botao-mais-torre');
  await p.click('.fab-item:has-text("Temas")'); await p.waitForTimeout(600); await shot('04-modal-temas');
  await fecharModal();
  await abrirMenu('Nova partição');
  // Sem `required`, o erro vem do próprio app e não do balão nativo do navegador.
  await p.evaluate(() => document.querySelectorAll('.modal [required]').forEach((e) => { e.required = false; }));
  await p.click('.modal .btn-primary'); await p.waitForTimeout(150); await shot('05-modal-erro-validacao');
  await fecharModal();
  await tile(0).click({ button: 'right' }); await shot('06-gota-engrenagem');
  await p.click('.gota-engrenagem').catch(() => {}); await shot('07-gota-acoes');
  await p.keyboard.press('Escape'); await p.mouse.click(700, 880); await p.waitForTimeout(600);
  await abrirMenu('Novo atalho'); await shot('08-modal-atalho');
  await fecharModal();
  await tile(2).click({ modifiers: ['Control'] }); await tile(3).click({ modifiers: ['Control'] }); await shot('09-selecao-multipla-lixeira');
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  // Partição com nome já existente dispara o toast "Já existia uma partição...".
  await abrirMenu('Nova partição');
  await p.fill('.modal input', 'Trabalho'); await p.click('.modal .btn-primary');
  await p.waitForTimeout(700); await p.screenshot({ path: join(OUT, '10-toast.png') }); console.log('ok 10-toast');
  await setSettings({ theme: 'light' }); await shot('11-claro-geral');
  await setSettings({ theme: 'dark', accent: '#3b7ef0' }); await tile(1).hover(); await shot('12-escuro-destaque-azul');
  await setSettings({ theme: 'light', accent: '#e8590c' }); await tile(1).hover(); await shot('13-claro-destaque-laranja');
} catch (e) {
  console.error('Falhou:', e.message);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
