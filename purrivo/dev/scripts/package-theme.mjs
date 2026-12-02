// Packs purrivo/theme into dist/purrivo-theme-<version>.zip for
// Shopify Admin > Online Store > Themes > Add theme > Upload zip file.
// Pure Node (zlib), no dependencies. The theme folders sit at the archive root, as Shopify expects.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const dev = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const themeDir = path.join(dev, '..', 'theme');
const distDir = path.join(dev, '..', 'dist');
const FOLDERS = ['assets', 'config', 'layout', 'locales', 'sections', 'snippets', 'templates'];

const schema = JSON.parse(fs.readFileSync(path.join(themeDir, 'config', 'settings_schema.json'), 'utf8'));
const version = schema.find((s) => s.name === 'theme_info')?.theme_version || '0.0.0';

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.name.startsWith('.')) return [];
    return entry.isDirectory() ? walk(full) : [full];
  });

const files = FOLDERS.flatMap((folder) => walk(path.join(themeDir, folder))).sort();

const dosDateTime = (date) => {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, day };
};

const local = [];
const central = [];
let offset = 0;
for (const file of files) {
  const name = Buffer.from(path.relative(themeDir, file).split(path.sep).join('/'), 'utf8');
  const data = fs.readFileSync(file);
  const deflated = zlib.deflateRawSync(data, { level: 9 });
  const stored = deflated.length >= data.length;
  const body = stored ? data : deflated;
  const crc = zlib.crc32(data);
  const { time, day } = dosDateTime(fs.statSync(file).mtime);

  const header = Buffer.alloc(30);
  header.writeUInt32LE(0x04034b50, 0);
  header.writeUInt16LE(20, 4);
  header.writeUInt16LE(0x0800, 6); // UTF-8 names
  header.writeUInt16LE(stored ? 0 : 8, 8);
  header.writeUInt16LE(time, 10);
  header.writeUInt16LE(day, 12);
  header.writeUInt32LE(crc, 14);
  header.writeUInt32LE(body.length, 18);
  header.writeUInt32LE(data.length, 22);
  header.writeUInt16LE(name.length, 26);
  local.push(header, name, body);

  const entry = Buffer.alloc(46);
  entry.writeUInt32LE(0x02014b50, 0);
  entry.writeUInt16LE(20, 4);
  entry.writeUInt16LE(20, 6);
  entry.writeUInt16LE(0x0800, 8);
  entry.writeUInt16LE(stored ? 0 : 8, 10);
  entry.writeUInt16LE(time, 12);
  entry.writeUInt16LE(day, 14);
  entry.writeUInt32LE(crc, 16);
  entry.writeUInt32LE(body.length, 20);
  entry.writeUInt32LE(data.length, 24);
  entry.writeUInt16LE(name.length, 28);
  entry.writeUInt32LE(offset, 42);
  central.push(entry, name);

  offset += header.length + name.length + body.length;
}

const centralBuf = Buffer.concat(central);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(centralBuf.length, 12);
end.writeUInt32LE(offset, 16);

fs.mkdirSync(distDir, { recursive: true });
const out = path.join(distDir, `purrivo-theme-${version}.zip`);
fs.writeFileSync(out, Buffer.concat([...local, centralBuf, end]));
console.log(`${files.length} files -> ${path.relative(process.cwd(), out)} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
