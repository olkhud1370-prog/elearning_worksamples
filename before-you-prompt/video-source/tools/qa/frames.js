const { chromium } = require('playwright');
const [,, out, ...names] = process.argv;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + require('path').resolve(__dirname, '../../composition.html') + '?render');
  await p.waitForFunction(() => window.renderAt, null, { timeout: 15000 });
  for (const spec of names) {
    const [name, expr] = spec.split('=');
    const t = await p.evaluate(e => Function('C', 'return ' + e)(window.CUE), expr);
    await p.evaluate(t => window.renderAt(t), t);
    await p.screenshot({ path: `${out}/${name}.png` });
    console.log(name, t.toFixed(2));
  }
  console.log('errors', JSON.stringify(errs));
  await b.close();
})();
