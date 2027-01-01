import { createRequire } from 'node:module';
import { planSvg } from './plan.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), p = await b.newPage();
await p.setContent(`<style>@page{size:420mm 297mm;margin:0}*{margin:0}svg{display:block}</style>${planSvg()}`);
await p.pdf({ path: new URL('../sample/sample-plan.pdf', import.meta.url).pathname, width: '420mm', height: '297mm', printBackground: true, pageRanges: '1' });
await b.close();
