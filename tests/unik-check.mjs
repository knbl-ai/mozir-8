// UNIK&PARK page: the interactions. node tests/unik-check.mjs [base]
import { chromium } from '@playwright/test';
const base = process.argv[2] || 'http://localhost:3090';
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined });
const fails = [], ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) fails.push(m); };
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('pageerror', e => fails.push('pageerror ' + e.message));
await page.goto(base + '/unik-park?lang=en', { waitUntil: 'load' }); await page.waitForTimeout(3500);
await page.getByRole('button', { name: /^Reject$/ }).click({ timeout: 1500 }).catch(() => {});
// each tower outline on the cover opens its own tower
for (const [x, y, n] of [[640, 400, '8B'], [1100, 420, '8A']]) {
 await page.mouse.click(x, y); await page.waitForTimeout(1500);
 ok(new URL(page.url()).searchParams.get('b') === n, `cover click at ${x},${y} opens ${n}`);
 await page.keyboard.press('Escape'); await page.waitForTimeout(900);
 ok(!new URL(page.url()).searchParams.get('b'), 'Escape returns to the cover');
}
await page.goto(base + '/unik-park?lang=en&b=8A', { waitUntil: 'load' }); await page.waitForTimeout(6000);
const side = await page.locator('aside[aria-live]').boundingBox();
ok(side.width / 1440 >= .5, `home panel is ${(side.width / 14.4).toFixed(0)}% of the width`);
// a click on a home's outline on the tower picks that home
const hit = await page.evaluate(() => { const p = [...document.querySelectorAll('polygon[data-slot]')].find(q => !q.hasAttribute('data-pinned') && q.getBoundingClientRect().width > 60); const r = p.getBoundingClientRect(); return { slot: p.dataset.slot, x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
const at = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('[data-slot]')?.dataset.slot, hit);
await page.mouse.click(hit.x, hit.y); await page.waitForTimeout(600);
ok(new URL(page.url()).searchParams.get('u') === at, `tower click picks ${at}`);
// turning: drag changes the view
const before = await page.evaluate(() => document.querySelector('polygon[data-slot]')?.getAttribute('points'));
await page.mouse.move(200, 600); await page.mouse.down(); await page.mouse.move(380, 600, { steps: 12 }); await page.mouse.up(); await page.waitForTimeout(1200);
ok(before !== await page.evaluate(() => document.querySelector('polygon[data-slot]')?.getAttribute('points')), 'dragging turns the tower');
// floor list picks a home and the tower turns to it
await page.getByRole('button', { name: /Homes by floor/ }).click(); await page.waitForTimeout(400);
await page.getByRole('button', { name: /Type B, floor 5|Type B · Floor 5/i }).first().click().catch(e => fails.push('list: ' + e.message.split('\n')[0])); await page.waitForTimeout(1500);
ok(new URL(page.url()).searchParams.get('u') === '8A-f05-NW', 'floor list picks 8A-f05-NW');
ok(await page.evaluate(() => !!document.querySelector('polygon[data-pinned]')), 'the tower shows the picked home');
await page.getByRole('button', { name: /Homes by floor/ }).click();
// plan tab + lightbox
await page.getByRole('tab', { name: /Floor plan/ }).click(); await page.waitForTimeout(500);
ok(await page.locator('aside img[src*="/media/plans/f1/B"]').count() > 0, 'plan tab shows the type B plan');
await page.getByRole('tab', { name: /Images/ }).click();
// the grip: pull toward the tower opens the home full screen; back returns
const g = await page.locator('button[title="Step inside"]').first().boundingBox();
await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2); await page.mouse.down(); await page.mouse.move(g.x - 80, g.y + g.height / 2, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(1400);
ok(new URL(page.url()).searchParams.get('in') === '1', 'pulling the grip opens the home full screen');
await page.getByRole('button', { name: /Back to the tower/ }).click(); await page.waitForTimeout(1200);
ok(!new URL(page.url()).searchParams.get('in'), 'back returns to the tower');
const side2 = await page.locator('aside[aria-live]').boundingBox();
ok(Math.abs(side2.width - side.width) < 2, 'panel is back to its width');
// phone
const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await m.goto(base + '/unik-park?lang=he', { waitUntil: 'load' }); await m.waitForTimeout(3500);
await m.getByRole('button', { name: /^דחייה$/ }).click({ timeout: 1500 }).catch(() => {});
await m.touchscreen.tap(110, 420); await m.waitForTimeout(1500);
ok(new URL(m.url()).searchParams.get('b') === '8B', 'phone: tap on the left tower opens 8B');
await m.keyboard.press('Escape'); await m.waitForTimeout(900);
await m.touchscreen.tap(310, 440); await m.waitForTimeout(1500);
ok(new URL(m.url()).searchParams.get('b') === '8A', 'phone: tap on the right tower opens 8A');
await browser.close();
console.log(fails.length ? `\n${fails.length} failed:\n` + fails.join('\n') : '\nall passed');
