const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + require('path').resolve(__dirname, '../../composition.html') + '?render');
  await p.waitForFunction(() => window.renderAt);
  const read = async t => { await p.evaluate(t => window.renderAt(t), t);
    return p.evaluate(() => [...document.querySelectorAll('#tokenLayer .tok')].filter(e => e.style.visibility === 'visible' && +e.style.opacity > 0.99)
      .map(e => { const m = e.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px/); return [+m[2], +m[1], e.textContent]; })
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]).join(' ')); };
  const orig = await read(await p.evaluate(() => CUE.s2_lets_look + 5));
  const fin = await read(await p.evaluate(() => CUE.s9_take_look + 3));
  const O = "Write a professional email to Sarah Mitchell, account number 78421, informing her that her order will be delayed by three business days due to a confidential supplier contract dispute. This is her third delivery delay. Acknowledge her frustration and maintain an empathetic, reassuring tone.";
  const F = "Draft a professional email to a customer informing them that their order will be delayed by three business days due to supply delays. Acknowledge any inconvenience or potential frustration and use an empathetic, reassuring tone. Use a placeholder for the customer\u2019s name.";
  console.log('original matches brief:', orig === O); if (orig !== O) console.log(orig);
  console.log('revised matches brief (curly apostrophe):', fin === F); if (fin !== F) console.log(fin);
  await b.close();
})();
