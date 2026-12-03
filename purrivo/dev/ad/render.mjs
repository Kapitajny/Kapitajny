// Renders ad.html to MP4 (H.264, 30 fps, 1080×1920) – frames are piped straight into ffmpeg.
// Usage: node ad/render.mjs [out.mp4] [--stills]   (requires ffmpeg on PATH)
// --stills also writes one PNG per scene next to the video, for review or as thumbnails.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const out = path.resolve(args.find((a) => !a.startsWith('--')) || path.join(here, '..', '..', 'marketing', 'purrivo-reklama-9x16.mp4'));
const FPS = 30;
fs.mkdirSync(path.dirname(out), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.join(here, 'ad.html')).href);
await page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((img) => img.decode()));
});
if (!(await page.evaluate(() => document.fonts.check("700 100px 'Purrivo Sans'")))) throw new Error('Brand font did not load');
const duration = await page.evaluate(() => window.DURATION);

if (args.includes('--stills')) {
  for (const [name, t] of [['1-otwarcie', 1.8], ['2-pilka', 5.4], ['3-ogonek', 8.8], ['4-zabawa', 12.0], ['5-koniec', 14.8]]) {
    await page.evaluate((time) => window.render(time), t);
    await page.screenshot({ path: out.replace(/\.mp4$/, `-${name}.png`) });
  }
}

const ffmpeg = spawn('ffmpeg', [
  '-y', '-loglevel', 'error',
  '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p',
  '-profile:v', 'high', '-movflags', '+faststart', out,
], { stdio: ['pipe', 'inherit', 'inherit'] });
const done = new Promise((resolve, reject) => ffmpeg.on('close', (code) => (code ? reject(new Error(`ffmpeg ${code}`)) : resolve())));

const frames = Math.round(duration * FPS);
for (let i = 0; i < frames; i++) {
  await page.evaluate((time) => window.render(time), i / FPS);
  const png = await page.screenshot({ type: 'png' });
  if (!ffmpeg.stdin.write(png)) await new Promise((r) => ffmpeg.stdin.once('drain', r));
}
ffmpeg.stdin.end();
await done;
await browser.close();
console.log(`${frames} frames -> ${out}`);
