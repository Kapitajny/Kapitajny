// Exports a static, clickable copy of the theme (rendered by the local preview) to purrivo/dist/static,
// e.g. to share it as a web page before the store exists.
// Usage: npm run preview (in another terminal), then: node scripts/export-static.mjs [outDir]
//
// Pages are the theme's own Liquid output. The cart keeps working through static/cart-shim.js,
// which answers the theme's Cart API calls from cart sections pre-rendered for every quantity.
// Payment logos are rendered off (no operator configured) and checkout leads to an explanation page.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { product } from '../server/mock-data.mjs';

const dev = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const themeAssets = path.join(dev, '..', 'theme', 'assets');
const out = path.resolve(process.argv[2] || path.join(dev, '..', 'dist', 'static'));
const BASE = process.env.PREVIEW_URL || 'http://localhost:9292';
const QUERY = '__payments=none';


const PAGES = {
  '/': 'home.html',
  [`/products/${product.handle}`]: 'produkt.html',
  '/pages/o-pilce': 'o-pilce.html',
  '/pages/kontakt': 'kontakt.html',
  '/cart': 'koszyk.html',
  '/collections/all': 'sklep.html',
  '/collections': 'sklep.html',
  '/policies/terms-of-service': 'regulamin.html',
  '/policies/privacy-policy': 'polityka-prywatnosci.html',
  '/policies/refund-policy': 'zwroty-i-reklamacje.html',
  '/policies/shipping-policy': 'warunki-dostawy.html',
  '/policies/contact-information': 'informacje-o-sprzedawcy.html',
};

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'assets'), { recursive: true });

const copied = new Set();
const copyAsset = (file) => {
  if (!copied.has(file)) {
    fs.copyFileSync(path.join(themeAssets, file), path.join(out, 'assets', file));
    copied.add(file);
  }
  return `assets/${file}`;
};

// Maps one URL from the rendered HTML to its place in the export.
const mapUrl = (raw, { entry = false, link = true } = {}) => {
  if (!raw.startsWith('/') || raw.startsWith('//')) return raw;
  const url = new URL(raw, BASE);
  if (url.pathname.startsWith('/assets/')) return copyAsset(path.basename(url.pathname));
  if (url.pathname.startsWith('/cdn/shop/files/')) {
    const name = path.basename(url.pathname);
    const image = product.images.find((i) => i.file === name);
    const width = Number(url.searchParams.get('width')) || 4000;
    return copyAsset(`${name}${image && width <= image.base_width ? '' : '@2x'}.webp`);
  }
  if (entry && url.pathname === '/' && url.hash) return url.hash;
  const page = PAGES[url.pathname.replace(/\/$/, '') || '/'];
  if (page) return page + url.hash;
  return link ? '404.html' : raw;
};

const rewrite = (html, options = {}) =>
  html
    .replace(/<link rel="canonical"[^>]*>/g, '')
    .replace(/<meta (property="og:|name="twitter:)[^>]*>\s*/g, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace(/\b(href|src)="([^"]*)"/g, (_, attr, value) => `${attr}="${mapUrl(value, options)}"`)
    .replace(/\baction="([^"]*)"/g, (_, value) => `action="${mapUrl(value, { ...options, link: false })}"`)
    .replace(/\bsrcset="([^"]*)"/g, (_, value) =>
      `srcset="${value
        .split(',')
        .map((part) => {
          const [url, descriptor] = part.trim().split(/\s+/);
          return [mapUrl(url, options), descriptor].filter(Boolean).join(' ');
        })
        .join(', ')}"`
    )
    .replace(/url\('([^']*)'\)/g, (_, value) => `url('${mapUrl(value, options)}')`);

const HEAD_EXTRA = `<script src="cart-data.js"></script><script src="cart-shim.js"></script>
<style>.preview-note{background:#E8E6E1;color:#202020;font-size:13px;line-height:1.45;text-align:center;padding:8px max(16px,4vw)}.preview-form-note{margin-top:1rem}</style>`;
const NOTE = '<div class="preview-note" role="note">Podgląd motywu PURRIVO na przykładowych danych. Płatności są wyłączone.</div>';
const PAINT = '<script>window.PURRIVO_PAINT && window.PURRIVO_PAINT();</script>';

const decorate = (html) =>
  html
    .replace(/<head>/, `<head>\n${HEAD_EXTRA}`)
    .replace(/(<body[^>]*>)/, `$1\n${NOTE}`)
    .replace(/<\/body>/, `${PAINT}\n</body>`);

const get = async (pathname, cookie) => {
  const sep = pathname.includes('?') ? '&' : '?';
  const response = await fetch(`${BASE}${pathname}${sep}${QUERY}`, { headers: cookie ? { Cookie: cookie } : {} });
  if (!response.ok) throw new Error(`${pathname}: HTTP ${response.status}`);
  return response.text();
};

// 1. Pages
const pageFiles = [...new Set(Object.values(PAGES))];
for (const [route, file] of Object.entries(PAGES)) {
  if (!pageFiles.includes(file)) continue;
  pageFiles.splice(pageFiles.indexOf(file), 1);
  fs.writeFileSync(path.join(out, file), decorate(rewrite(await get(route))));
}
fs.writeFileSync(path.join(out, '404.html'), decorate(rewrite(await fetch(`${BASE}/nie-ma-takiej-strony?${QUERY}`).then((r) => r.text()))));

// 2. Checkout explanation page, built on the cart page's layout
const cartPage = fs.readFileSync(path.join(out, 'koszyk.html'), 'utf8');
const checkoutMain = `<section class="section--tight not-found" aria-labelledby="CheckoutTitle">
  <div class="container container--narrow not-found__inner">
    <h1 class="page-intro__title" id="CheckoutTitle">Tu otwiera się Shopify Checkout</h1>
    <p class="lead">W sklepie klient podaje w tym miejscu adres, wybiera dostawę i płaci przez operatora skonfigurowanego w Shopify. Ten podgląd nie przyjmuje płatności.</p>
    <p data-checkout-filled hidden>W koszyku: <strong data-checkout-count>0</strong> szt. ${product.title}, razem <strong data-checkout-total></strong>.</p>
    <p data-checkout-empty>Koszyk jest pusty.</p>
    <div class="not-found__actions">
      <a href="koszyk.html" class="button button--primary">Wróć do koszyka</a>
      <a href="home.html" class="button button--secondary">Strona główna</a>
    </div>
  </div>
</section>`;
fs.writeFileSync(
  path.join(out, 'checkout.html'),
  cartPage
    .replace(/(<main\b[^>]*>)[\s\S]*<\/main>/, `$1\n${checkoutMain}\n</main>`)
    .replace(/<title>[^<]*<\/title>/, '<title>Kasa – PURRIVO</title>')
);

// 3. Cart sections for every quantity, rendered by the theme's Liquid
const variant = product.variants[0];
const max = variant.inventory_quantity;
const states = [];
for (let q = 0; q <= max; q++) {
  const cookie = `cart=static-export-${q}-${Date.now()}`;
  if (q > 0) {
    const added = await fetch(`${BASE}/cart/add.js`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ id: variant.id, quantity: q }),
    });
    if (!added.ok) throw new Error(`add ${q}: HTTP ${added.status}`);
  }
  const bundle = JSON.parse(await get('/?sections=cart-drawer,cart-count', cookie));
  const main = JSON.parse(await get('/cart?sections=template--cart__main', cookie))['template--cart__main'];
  const drawer = rewrite(bundle['cart-drawer']);
  states.push({
    count: rewrite(bundle['cart-count']),
    drawer,
    main: rewrite(main),
    total: (drawer.match(/data-cart-total[^>]*>([^<]+)</) || [, ''])[1].trim(),
  });
}
const cartData = {
  max,
  variantId: variant.id,
  unitPrice: variant.price,
  addError: `W koszyku jest już {current} szt. Dostępnych jest ${max} szt. produktu ${product.title}.`,
  changeError: `Możesz dodać maksymalnie ${max} szt. produktu ${product.title}.`,
  states,
};
fs.writeFileSync(path.join(out, 'cart-data.js'), `window.PURRIVO_CART = ${JSON.stringify(cartData)};\n`);
fs.copyFileSync(path.join(dev, 'static', 'cart-shim.js'), path.join(out, 'cart-shim.js'));

// 4. Entry page: the home page as page content (the host adds the document skeleton)
const home = rewrite(await get('/'), { entry: true });
const head = home.match(/<head>([\s\S]*)<\/head>/)[1].replace(/<title>[^<]*<\/title>/, '<title>Sklep PURRIVO</title>');
const [, bodyAttrs, body] = home.match(/<body([^>]*)>([\s\S]*)<\/body>/);
const bodyClass = (bodyAttrs.match(/class="([^"]*)"/) || [, ''])[1];
fs.writeFileSync(
  path.join(out, 'index.html'),
  `${HEAD_EXTRA}\n${head}\n${NOTE}\n<script>document.documentElement.lang='pl';document.documentElement.classList.add('js');document.body.classList.add(...${JSON.stringify(bodyClass.split(' ').filter(Boolean))});</script>\n${body}\n${PAINT}\n`
);

const files = fs.readdirSync(out, { recursive: true }).filter((f) => fs.statSync(path.join(out, f)).isFile());
const size = files.reduce((sum, f) => sum + fs.statSync(path.join(out, f)).size, 0);
console.log(`${files.length} files, ${(size / 1024).toFixed(0)} KB -> ${out}`);
