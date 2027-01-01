// One self-contained HTML file: no server, no network, the PDF never leaves the device.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const at = (p) => new URL('../' + p, import.meta.url);
const out = await build({ entryPoints: [at('src/app.js').pathname], bundle: true, format: 'esm', minify: true, write: false, target: 'es2022', legalComments: 'inline', loader: { '.pdf': 'base64' }, logLevel: 'error', external: ['node:*', '@napi-rs/canvas'] });
const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = (await readFile(at('src/index.html'), 'utf8')).replace('/*CSS*/', () => '').replace('<!--JS-->', () => `<script type="module">${js}</script>`);
await mkdir(at('dist'), { recursive: true });
await writeFile(at('dist/paint-takeoff.html'), html);
console.log('dist/paint-takeoff.html', (html.length / 1e6).toFixed(1) + ' MB');
