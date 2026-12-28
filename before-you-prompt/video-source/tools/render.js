/* Render the composition to MP4, frame by frame.
   Run from video-source/ after tools/build_cues.py:
     node tools/render.js            full render to ../media/before-you-prompt.mp4
     node tools/render.js 20 30      render 20 s to 30 s only (to build/preview.mp4)
   Needs Node with Playwright (Chromium) and ffmpeg on the PATH. */
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const BUILD = path.join(ROOT, 'build');
const WORKERS = Number(process.env.WORKERS || 4);
const FPS = 30;

function encoder(file) {
  return spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS), file],
    { stdio: ['pipe', 'inherit', 'inherit'] });
}

async function renderRange(browser, from, to, file, label) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => { throw e; });
  await page.goto('file://' + path.join(ROOT, 'composition.html') + '?render');
  await page.waitForFunction(() => window.renderAt, null, { timeout: 30000 });
  const ff = encoder(file);
  const done = new Promise((res, rej) => ff.on('close', c => (c ? rej(new Error('ffmpeg ' + c)) : res())));
  for (let f = from; f < to; f++) {
    await page.evaluate(t => window.renderAt(t), f / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 94 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - from) % 300 === 0) console.log(`${label}: frame ${f - from}/${to - from}`);
  }
  ff.stdin.end();
  await done;
  await page.close();
}

(async () => {
  fs.mkdirSync(BUILD, { recursive: true });
  const timeline = JSON.parse(fs.readFileSync(path.join(ROOT, 'cues.json'), 'utf8'));
  const partial = process.argv.length > 2;
  const start = partial ? Number(process.argv[2]) : 0;
  const end = partial ? Number(process.argv[3]) : timeline.duration;
  const f0 = Math.round(start * FPS), f1 = Math.ceil(end * FPS);
  const browser = await chromium.launch();
  const per = Math.ceil((f1 - f0) / WORKERS);
  const parts = [];
  const t0 = Date.now();
  await Promise.all(Array.from({ length: WORKERS }, (_, i) => {
    const a = f0 + i * per, b = Math.min(f1, a + per);
    const file = path.join(BUILD, `part${i}.mp4`);
    parts.push(file);
    return a < b ? renderRange(browser, a, b, file, `worker ${i + 1}`) : null;
  }));
  await browser.close();
  console.log(`frames rendered in ${((Date.now() - t0) / 1000).toFixed(0)} s`);

  const list = path.join(BUILD, 'parts.txt');
  fs.writeFileSync(list, parts.filter(p => fs.existsSync(p)).map(p => `file '${p}'`).join('\n'));
  const out = partial ? path.join(BUILD, 'preview.mp4') : path.join(ROOT, '..', 'media', 'before-you-prompt.mp4');
  const args = ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list,
    '-ss', String(start), '-t', String(end - start), '-i', path.join(BUILD, 'narration_edit.wav')];
  if (!partial) args.push('-i', path.join(ROOT, '..', 'media', 'captions.vtt'));
  args.push('-map', '0:v', '-map', '1:a');
  if (!partial) args.push('-map', '2:s', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng');
  args.push('-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-movflags', '+faststart', out);
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  if (!process.env.KEEP) parts.forEach(p => fs.existsSync(p) && fs.unlinkSync(p));
  console.log('wrote', out);
})().catch(e => { console.error(e); process.exit(1); });
