// Runs Shopify Theme Check (recommended config) on ../theme and prints offenses.
// Exit code 1 when there are errors.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { themeCheckRun } from '@shopify/theme-check-node';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../theme');
const { offenses } = await themeCheckRun(root, undefined, () => {});
const label = ['error', 'warning', 'info'];
const counts = { error: 0, warning: 0, info: 0 };
for (const o of offenses.sort((a, b) => a.uri.localeCompare(b.uri))) {
  const sev = label[o.severity] ?? String(o.severity);
  counts[sev] = (counts[sev] || 0) + 1;
  const file = o.uri.replace(`file://${root}/`, '');
  console.log(`[${sev}] ${o.check} ${file}:${o.start.line + 1}  ${o.message}`);
}
console.log(`\nTheme Check: ${counts.error} errors, ${counts.warning} warnings, ${counts.info} info`);
process.exit(counts.error ? 1 : 0);
