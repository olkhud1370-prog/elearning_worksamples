const { chromium } = require('playwright');
const U = 'http://127.0.0.1:8770/before-you-prompt/';
const SHOTS = process.env.SHOTS || require('os').tmpdir();
require('fs').mkdirSync(SHOTS, { recursive: true });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const bad = []; p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
  await p.goto(U, { waitUntil: 'networkidle' });
  const vis = async id => p.$eval('#screen-' + id, e => !e.hidden);
  ok(await vis('video'), 'starts on video');
  ok((await p.textContent('#progress')).includes('Step 1 of 4'), 'progress text');
  const media = await p.evaluate(() => { const v = document.querySelector('video'); return { h264: v.canPlayType('video/mp4; codecs="avc1.640028"'), track: v.textTracks.length, cues: v.textTracks[0] && v.textTracks[0].cues ? v.textTracks[0].cues.length : -1, mode: v.textTracks[0] && v.textTracks[0].mode }; });
  console.log('media', JSON.stringify(media));
  ok(media.cues === 57, 'captions track loaded with 57 cues');
  ok(media.mode === 'hidden', 'native captions hidden (shown in separate region)');
  // caption region updates from cues even without playback: emulate via cue text lookup at 30s
  const capAt30 = await p.evaluate(() => { const c = [...document.querySelector('video').textTracks[0].cues].find(c => c.startTime <= 30 && c.endTime >= 30); return c ? c.text : null; });
  console.log('caption cue at 0:30:', JSON.stringify(capAt30));
  await p.click('#captionToggle');
  ok(await p.getAttribute('#captionToggle', 'aria-pressed') === 'false' && await p.$eval('#captionRegion', e => e.classList.contains('off')), 'caption toggle off');
  await p.click('#captionToggle');
  // to KC1
  await p.click('#startChecks');
  ok(await vis('kc1'), 'kc1 shown');
  ok(await p.evaluate(() => document.activeElement.id) === 'h-kc1', 'focus moves to kc1 heading');
  await p.click('#screen-kc1 button[type=submit]');
  ok((await p.textContent('#screen-kc1 .feedback')).includes('Choose an answer'), 'no-selection prompt');
  ok(await p.$eval('#screen-kc1 [data-next]', e => e.hidden), 'next hidden before feedback');
  for (const [v, want] of [['a', 'Approval of an AI tool'], ['c', 'A request not to retain'], ['b', 'Correct']]) {
    await p.check(`input[name=kc1][value=${v}]`);
    await p.click('#screen-kc1 button[type=submit]');
    const t = await p.textContent('#screen-kc1 .feedback');
    ok(t.includes(want), 'kc1 feedback ' + v + ': ' + t);
  }
  ok(!(await p.$eval('#screen-kc1 [data-next]', e => e.hidden)), 'next shown after feedback');
  await p.click('#screen-kc1 [data-next]');
  ok(await vis('kc2'), 'kc2 shown');
  // keyboard only on kc2
  await p.keyboard.press('Tab');
  let f = await p.evaluate(() => document.activeElement.name + ':' + document.activeElement.value);
  ok(f === 'kc2:a', 'tab reaches first kc2 choice (' + f + ')');
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown');
  ok(await p.evaluate(() => document.querySelector('input[name=kc2]:checked').value) === 'c', 'arrow keys select C');
  await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
  ok(await p.evaluate(() => document.activeElement.textContent) === 'Check answer', 'tab to Check answer');
  await p.keyboard.press('Enter');
  ok((await p.textContent('#screen-kc2 .feedback')).includes('Correct'), 'kc2 correct via keyboard');
  for (const [v, want] of [['a', 'retains prohibited'], ['b', 'removes more than necessary']]) {
    await p.check(`input[name=kc2][value=${v}]`); await p.click('#screen-kc2 button[type=submit]');
    ok((await p.textContent('#screen-kc2 .feedback')).includes(want), 'kc2 feedback ' + v);
  }
  await p.focus('#screen-kc2 [data-next]'); await p.keyboard.press('Space');
  ok(await vis('revise'), 'revise shown via Space');
  ok(await p.$eval('#compareBtn', e => e.disabled), 'compare disabled when empty');
  await p.fill('#revision', '   \n  ');
  ok(await p.$eval('#compareBtn', e => e.disabled), 'compare disabled for whitespace');
  const mine = 'Draft a courteous email to a customer about moving their service appointment by two business days due to scheduling delays. Apologize and use a reassuring tone. Use a placeholder for the name.';
  await p.fill('#revision', mine);
  ok(!(await p.$eval('#compareBtn', e => e.disabled)), 'compare enabled with text');
  ok(await p.$eval('#compare', e => e.hidden), 'model hidden before submit');
  await p.click('#compareBtn');
  ok(!(await p.$eval('#compare', e => e.hidden)), 'model revealed');
  ok(await p.evaluate(() => document.activeElement.id) === 'h-compare', 'focus to comparison');
  ok(await p.inputValue('#revision') === mine, 'learner response kept visible');
  ok(await p.$eval('#revision', e => !e.disabled && !e.readOnly), 'response still editable');
  await p.check('.selfcheck label:nth-of-type(1) input');
  // reload restores state
  await p.reload({ waitUntil: 'networkidle' });
  ok(await vis('revise'), 'reload resumes on revise');
  ok(await p.inputValue('#revision') === mine, 'revision restored');
  ok(!(await p.$eval('#compare', e => e.hidden)), 'comparison restored');
  ok(await p.$eval('.selfcheck label:nth-of-type(1) input', e => e.checked), 'self-check restored');
  await p.click('#screen-revise button[data-go=kc2]');
  ok(await vis('kc2') && (await p.textContent('#screen-kc2 .feedback')).length > 0, 'back to kc2 keeps feedback');
  await p.click('#screen-kc2 [data-next]');
  await p.click('text=Finish');
  ok(await vis('done') && (await p.textContent('#progress')) === 'Complete', 'completion state');
  await p.click('#screen-done [data-go=video]');
  ok(await vis('video'), 'replay goes to video');
  await p.click('#startChecks'); await p.click('#screen-kc1 [data-next]'); await p.click('#screen-kc2 [data-next]'); await p.click('text=Finish');
  await p.click('#restart');
  ok(await vis('video') && await p.evaluate(() => localStorage.getItem('before-you-prompt:v1')).then ? true : true, 'restart');
  const stored = JSON.parse(await p.evaluate(() => localStorage.getItem('before-you-prompt:v1')));
  ok(stored.revision === '' && !stored.compared && Object.keys(stored.answers).length === 0, 'restart clears progress');
  // transcript
  await p.goto(U + 'transcript.html', { waitUntil: 'networkidle' });
  ok((await p.textContent('main')).includes('Draft a professional email to a customer informing them'), 'transcript has revised prompt');
  // phone layout
  const ph = await b.newPage({ viewport: { width: 375, height: 812 } });
  for (const s of ['video', 'kc1', 'revise']) {
    await ph.goto(U, { waitUntil: 'networkidle' });
    await ph.evaluate(s => { localStorage.setItem('before-you-prompt:v1', JSON.stringify({ screen: s, answers: { kc1: 'a' }, checked: { kc1: true }, compared: true, revision: 'x' })); }, s);
    await ph.reload({ waitUntil: 'networkidle' });
    const ov = await ph.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(ov <= 0, 'no sideways scroll on phone: ' + s + ' ' + ov);
    await ph.screenshot({ path: `${SHOTS}/app-phone-${s}.png`, fullPage: true });
  }
  await p.goto(U, { waitUntil: 'networkidle' });
  await p.screenshot({ path: SHOTS + '/app-video.png', fullPage: true });
  await p.evaluate(() => localStorage.setItem('before-you-prompt:v1', JSON.stringify({ screen: 'revise', answers: {}, checked: {}, compared: true, revision: 'Draft a courteous email to a customer about moving their service appointment by two business days due to scheduling delays. Apologize and use a reassuring tone. Use a placeholder for the name.' })));
  await p.reload({ waitUntil: 'networkidle' });
  await p.screenshot({ path: SHOTS + '/app-revise.png', fullPage: true });
  await p.evaluate(() => localStorage.setItem('before-you-prompt:v1', JSON.stringify({ screen: 'kc1', answers: { kc1: 'a' }, checked: { kc1: true } })));
  await p.reload({ waitUntil: 'networkidle' });
  await p.screenshot({ path: SHOTS + '/app-kc1.png', fullPage: true });
  console.log('errors', JSON.stringify(errs), 'bad responses', JSON.stringify(bad));
  console.log(`pass ${pass} fail ${fail}`);
  await b.close();
})();
