// Runs Lighthouse (CLI, must be installed: `npm i -g lighthouse`) against the local preview.
// Usage: node scripts/lighthouse.mjs [baseUrl]   (default http://localhost:9292 – start `npm run preview` first)
// Reports are written to dev/lighthouse/*.html|json. Set CHROME_PATH to use a specific Chrome.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out = path.join(root, 'lighthouse');
fs.mkdirSync(out, { recursive: true });

const base = process.argv[2] || 'http://localhost:9292';
const pages = { home: '/', product: '/products/purrivo-smart-ball', about: '/pages/o-pilce', cart: '/cart' };
const chromePath = process.env.CHROME_PATH || (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : '');
const categories = ['performance', 'accessibility', 'best-practices', 'seo'];

const rows = [];
let failed = false;
for (const [name, route] of Object.entries(pages)) {
  for (const form of ['mobile', 'desktop']) {
    const file = path.join(out, `${name}-${form}`);
    const args = [
      `${base}${route}`,
      '--quiet',
      '--output=json',
      '--output=html',
      `--output-path=${file}`,
      `--only-categories=${categories.join(',')}`,
      '--chrome-flags=--headless=new --no-sandbox',
      ...(form === 'desktop' ? ['--preset=desktop'] : []),
    ];
    execFileSync('lighthouse', args, { stdio: 'inherit', env: { ...process.env, ...(chromePath && { CHROME_PATH: chromePath }) } });
    const report = JSON.parse(fs.readFileSync(`${file}.report.json`, 'utf8'));
    const scores = Object.fromEntries(categories.map((c) => [c, Math.round(report.categories[c].score * 100)]));
    if (Object.values(scores).some((s) => s < 90)) failed = true;
    const audits = report.audits;
    rows.push({
      page: `${name} (${form})`,
      ...scores,
      LCP: audits['largest-contentful-paint'].displayValue,
      CLS: audits['cumulative-layout-shift'].displayValue,
      TBT: audits['total-blocking-time'].displayValue,
    });
  }
}

console.table(rows);
fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify(rows, null, 2));
if (failed) {
  console.error('At least one category scored below 90.');
  process.exitCode = 1;
}
