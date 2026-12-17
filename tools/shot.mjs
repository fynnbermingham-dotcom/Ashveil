import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
const [url, out, w=900, h=520] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(url); await p.waitForTimeout(800); await p.screenshot({ path: out }); await b.close();
