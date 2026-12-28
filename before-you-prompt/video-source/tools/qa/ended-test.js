const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('http://127.0.0.1:8770/before-you-prompt/', { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: 'networkidle' });
  const dur = await p.evaluate(() => new Promise(r => { const v = document.querySelector('video'); if (v.readyState >= 1) r(v.duration); else v.addEventListener('loadedmetadata', () => r(v.duration)); }));
  await p.evaluate(() => document.querySelector('video').dispatchEvent(new Event('ended')));
  await p.waitForTimeout(200);
  const r = await p.evaluate(() => ({ note: document.querySelector('#endedNote').textContent, focus: document.activeElement.id, label: document.activeElement.textContent }));
  console.log('duration', dur.toFixed(2), JSON.stringify(r));
  await p.keyboard.press('Enter');
  console.log('after Enter, kc1 visible:', await p.$eval('#screen-kc1', e => !e.hidden));
  await b.close();
})();
