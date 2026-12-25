// Headless check: open a page, collect console errors, screenshot each [data-scene] after given seconds.
// Usage: node shot.mjs <url> <outPrefix> [seconds...]   FULL=1 adds a full-page shot.
import puppeteer from 'puppeteer-core';

const [url, outPrefix, ...times] = process.argv.slice(2);
const b = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--window-size=1400,1000'],
});
const p = await b.newPage();
await p.setViewport({ width: 1400, height: 1000 });
const errs = [];
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.type() + ': ' + m.text()); });
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
await p.goto(url, { waitUntil: 'networkidle0' });
const only = process.env.ONLY;
if (process.env.CLICK) { for (const sel of process.env.CLICK.split('|')) { await p.click(sel); } }
const hosts = await p.$$(only ? only : '.mc');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const t of (times.length ? times : ['2']).map(Number)) {
  let i = 0;
  for (const h of hosts) {
    await h.scrollIntoView();
    await sleep(t * 1000);
    await h.screenshot({ path: `${outPrefix}-${i++}-${t}.png` });
  }
}
// SEEK="0.3,0.9": shot every scene at those fractions of its length, paused, whatever the clock says.
if (process.env.SEEK) {
  let i = 0;
  for (const h of hosts) {
    await h.scrollIntoView();
    await sleep(300);
    for (const at of (await h.$('[data-scrub]')) ? process.env.SEEK.split(',').map(Number) : []) {
      await h.$eval('[data-scrub]', (s, f) => { s.value = String(Math.round(Number(s.max) * f)); s.dispatchEvent(new Event('input')); }, at);
      await sleep(400);
      await h.screenshot({ path: `${outPrefix}-${i}-at${at}.png` });
    }
    i++;
  }
}
if (process.env.FULL) await p.screenshot({ path: `${outPrefix}-full.png`, fullPage: true });
console.log(errs.length ? errs.join('\n') : 'no console errors');
await b.close();
