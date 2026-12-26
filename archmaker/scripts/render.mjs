#!/usr/bin/env node
// Desenha em PNG os diagramas Mermaid de um arquivo .mmd ou .md.
// Uso: node render.mjs <arquivo> [pasta-de-saida]
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const VERSION = process.env.MERMAID_VERSION ?? '13.0.0';
const PAGE_WIDTH = 1000; // largura aproximada de um README no GitHub
const MARGIN = 16;

const BROWSERS = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/microsoft-edge',
];

function fail(message) {
  console.error(message);
  process.exit(1);
}

function diagramsIn(file) {
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

  if (extname(file).toLowerCase() !== '.md') {
    return [text];
  }

  return [...text.matchAll(/^[ \t]*```mermaid[^\n]*\n([\s\S]*?)^[ \t]*```/gm)].map((match) => match[1]);
}

// Baixa a biblioteca uma vez; depois disso funciona sem internet
async function mermaidLibrary() {
  const folder = join(tmpdir(), 'archmaker');
  const library = join(folder, `mermaid-${VERSION}.min.js`);

  if (existsSync(library)) {
    return library;
  }

  const response = await fetch(`https://cdn.jsdelivr.net/npm/mermaid@${VERSION}/dist/mermaid.min.js`);

  if (!response.ok) {
    throw new Error(`o servidor respondeu ${response.status}`);
  }

  mkdirSync(folder, { recursive: true });
  const partial = `${library}.${process.pid}`;
  writeFileSync(partial, await response.text());
  renameSync(partial, library);

  return library;
}

function pageOf(diagram, library) {
  const code = JSON.stringify(diagram).replace(/</g, '\\u003c');

  return `<!doctype html><meta charset="utf-8">
<body style="margin:${MARGIN}px;background:#fff"><div id="out"></div>
<script src="${pathToFileURL(library)}"></script>
<script>
(async () => {
  try {
    mermaid.initialize({ startOnLoad: false });
    const { svg } = await mermaid.render('diagram', ${code});
    const out = document.getElementById('out');
    out.innerHTML = svg;
    const drawn = out.querySelector('svg');
    document.body.dataset.natural = Math.ceil(drawn.viewBox.baseVal.width);
    document.body.dataset.height = Math.ceil(drawn.getBoundingClientRect().height);
  } catch (error) {
    document.body.dataset.error = encodeURIComponent(error.message);
  }
})();
</script>`;
}

function browse(browser, profile, page, height, ...action) {
  return spawnSync(browser, [
    '--headless', '--disable-gpu', '--no-first-run', '--hide-scrollbars', '--allow-file-access-from-files',
    `--user-data-dir=${profile}`, '--virtual-time-budget=10000', `--window-size=${PAGE_WIDTH},${height}`,
    ...action, pathToFileURL(page).href,
  ], { encoding: 'utf8', timeout: 60000, maxBuffer: 64 * 1024 * 1024 });
}

const [input, output] = process.argv.slice(2);

if (!input || !existsSync(input)) {
  fail('Uso: node render.mjs <arquivo.mmd|arquivo.md> [pasta-de-saida]');
}

const browser = BROWSERS.find((path) => path && existsSync(path));

if (!browser) {
  fail('Chrome ou Edge não encontrado. Informe o caminho na variável CHROME_PATH.');
}

const diagrams = diagramsIn(input);

if (diagrams.length === 0) {
  fail('Nenhum bloco mermaid no arquivo.');
}

const library = await mermaidLibrary().catch((error) => fail(`Não foi possível baixar o Mermaid: ${error.message}`));
const work = mkdtempSync(join(tmpdir(), 'archmaker-'));
const folder = resolve(output ?? join(tmpdir(), 'archmaker', 'png'));
mkdirSync(folder, { recursive: true });

let failed = false;

diagrams.forEach((diagram, index) => {
  const page = join(work, `${index}.html`);
  const image = join(folder, `${basename(input, extname(input))}-${index + 1}.png`);
  const profile = join(work, 'profile');
  writeFileSync(page, pageOf(diagram, library));
  rmSync(image, { force: true });

  const dom = browse(browser, profile, page, 800, '--dump-dom').stdout ?? '';
  const error = dom.match(/data-error="([^"]*)"/)?.[1];
  const natural = Number(dom.match(/data-natural="(\d+)"/)?.[1]);
  const height = Number(dom.match(/data-height="(\d+)"/)?.[1]);

  if (error || !natural) {
    failed = true;
    console.error(`Diagrama ${index + 1}: ${error ? decodeURIComponent(error) : 'o navegador não terminou o desenho'}`);
    return;
  }

  // O modo headless desconta a barra da janela, por isso a folga na altura
  browse(browser, profile, page, height + 2 * MARGIN + 100, `--screenshot=${image}`);

  if (!existsSync(image)) {
    failed = true;
    console.error(`Diagrama ${index + 1}: o navegador não gerou a imagem`);
    return;
  }

  const scale = Math.min(100, Math.round(((PAGE_WIDTH - 2 * MARGIN) / natural) * 100));
  const warning = scale < 80 ? ' - texto pequeno demais: encurte ou divida o diagrama' : '';
  console.log(`${image}\n  largura natural ${natural}px, aparece em ${scale}% do tamanho num README${warning}`);
});

rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
process.exitCode = failed ? 1 : 0;
