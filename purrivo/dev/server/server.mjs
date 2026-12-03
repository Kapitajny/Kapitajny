// PURRIVO local preview – renders the Shopify theme in ../../theme with LiquidJS and
// emulates the storefront features the theme relies on:
//   * JSON templates, sections, section groups, blocks and schema defaults
//   * Cart AJAX API (/cart.js, /cart/add(.js), /cart/change(.js), /cart/update.js)
//   * Section Rendering API (?sections=, ?section_id= and the bundled `sections` param)
//   * Shopify-like filters (t, money, image_url, image_tag, asset_url, payment_type_svg_tag …)
// It is a development tool. Real payments only happen in Shopify Checkout.
// Usage: node server/server.mjs [--port 9292]

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { Liquid, filters as builtinFilters } from 'liquidjs';
import * as data from './mock-data.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const THEME = path.resolve(here, '../../theme');
const DOCS = path.resolve(here, '../../docs');
const PORT = Number(process.argv[process.argv.indexOf('--port') + 1]) || Number(process.env.PORT) || 9292;
const LOCALE = 'pl';

const readJSON = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const locale = readJSON(path.join(THEME, `locales/${LOCALE}.json`));
const settingsSchema = readJSON(path.join(THEME, 'config/settings_schema.json'));
const settingsData = readJSON(path.join(THEME, 'config/settings_data.json'));

/* ---------------------------------------------------------------- helpers */
const escapeHTML = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const splitArgs = (args) => {
  const positional = [];
  const kw = {};
  for (const a of args) {
    if (Array.isArray(a) && a.length === 2 && typeof a[0] === 'string') kw[a[0]] = a[1];
    else positional.push(a);
  }
  return { positional, kw };
};

const formatMoney = (cents, withCurrency = false) => {
  const value = (Number(cents) || 0) / 100;
  const amount = value.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/ /g, ' ');
  return withCurrency ? `${amount} PLN` : `${amount} zł`;
};

const pluralKey = (n) => {
  if (!Number.isInteger(n)) return 'other';
  if (n === 1) return 'one';
  if (n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14)) return 'few';
  return 'many';
};

const translate = (key, vars = {}) => {
  let value = key.split('.').reduce((o, k) => (o == null ? o : o[k]), locale);
  if (value && typeof value === 'object' && 'count' in vars) {
    value = value[pluralKey(Number(vars.count))] ?? value.other;
  }
  if (typeof value !== 'string') return `translation missing: ${LOCALE}.${key}`;
  const isHTML = key.endsWith('_html');
  return value.replace(/{{\s*(\w+)\s*}}/g, (_, name) => (isHTML ? String(vars[name] ?? '') : escapeHTML(vars[name] ?? '')));
};

class ImageURL extends String {
  constructor(url, imageObj, width) {
    super(url);
    this.image = imageObj;
    this.requestedWidth = width;
  }
}

const imageObjFrom = (value) => {
  if (!value) return null;
  if (value.preview_image) return value.preview_image;
  if (value.featured_media) return value.featured_media.preview_image;
  if (value.image && value.image.src) return value.image;
  if (value.src) return value;
  return null;
};

const cdnUrl = (img, width) => `/cdn/shop/${img.src}?width=${width}`;

/* ---------------------------------------------------------------- cart */
const carts = new Map();
const getCart = (token) => {
  if (!carts.has(token)) carts.set(token, { token, lines: [], note: '', attributes: {} });
  return carts.get(token);
};

const findVariant = (id) => {
  for (const p of data.products) {
    const v = p.variants.find((x) => String(x.id) === String(id));
    if (v) return { product: p, variant: v };
  }
  return null;
};

const cartDrop = (state) => {
  const items = state.lines.map((line, index) => {
    const { product, variant } = findVariant(line.variant_id);
    const lineTotal = variant.price * line.quantity;
    const img = (variant.featured_media || product.featured_media).preview_image;
    return {
      key: line.key,
      id: variant.id,
      variant_id: variant.id,
      product_id: product.id,
      index: index + 1,
      quantity: line.quantity,
      title: product.has_only_default_variant ? product.title : `${product.title} - ${variant.title}`,
      product_title: product.title,
      variant_title: product.has_only_default_variant ? null : variant.title,
      price: variant.price,
      original_price: variant.price,
      final_price: variant.price,
      line_price: lineTotal,
      original_line_price: lineTotal,
      final_line_price: lineTotal,
      url: variant.url,
      handle: product.handle,
      image: img,
      product,
      variant,
      properties: line.properties || {},
      line_level_discount_allocations: [],
      requires_shipping: true,
    };
  });
  const total = items.reduce((sum, i) => sum + i.final_line_price, 0);
  return {
    token: state.token,
    items,
    item_count: items.reduce((sum, i) => sum + i.quantity, 0),
    total_price: total,
    original_total_price: total,
    items_subtotal_price: total,
    total_discount: 0,
    currency: { iso_code: 'PLN' },
    taxes_included: true,
    requires_shipping: items.length > 0,
    cart_level_discount_applications: [],
    discount_applications: [],
    note: state.note,
    attributes: state.attributes,
    'empty?': items.length === 0,
  };
};

const cartJSON = (state) => {
  const c = cartDrop(state);
  return {
    token: c.token,
    note: c.note,
    attributes: c.attributes,
    item_count: c.item_count,
    total_price: c.total_price,
    original_total_price: c.original_total_price,
    items_subtotal_price: c.items_subtotal_price,
    total_discount: 0,
    currency: 'PLN',
    requires_shipping: c.requires_shipping,
    items: c.items.map((i) => ({
      key: i.key,
      id: i.id,
      variant_id: i.variant_id,
      product_id: i.product_id,
      quantity: i.quantity,
      title: i.title,
      product_title: i.product_title,
      variant_title: i.variant_title,
      price: i.price,
      line_price: i.line_price,
      final_price: i.final_price,
      final_line_price: i.final_line_price,
      url: i.url,
      handle: i.handle,
      properties: i.properties,
    })),
  };
};

class CartError extends Error {
  constructor(description) {
    super(description);
    this.description = description;
  }
}

const addToCart = (state, variantId, quantity, properties = {}) => {
  const found = findVariant(variantId);
  if (!found) throw new CartError('Nie znaleziono wariantu produktu.');
  const { product, variant } = found;
  if (!variant.available) throw new CartError(`${product.title} jest wyprzedany.`);
  const key = `${variant.id}:${crypto.createHash('md5').update(JSON.stringify(properties)).digest('hex').slice(0, 8)}`;
  const existing = state.lines.find((l) => l.key === key);
  const current = existing ? existing.quantity : 0;
  if (variant.inventory_policy === 'deny' && current + quantity > variant.inventory_quantity) {
    throw new CartError(`W koszyku jest już ${current} szt. Dostępnych jest ${variant.inventory_quantity} szt. produktu ${product.title}.`);
  }
  if (existing) existing.quantity += quantity;
  else state.lines.push({ key, variant_id: variant.id, quantity, properties });
  return state.lines.find((l) => l.key === key);
};

const changeLine = (state, { line, id, quantity }) => {
  let index = -1;
  if (line) index = Number(line) - 1;
  else if (id) index = state.lines.findIndex((l) => l.key === String(id) || String(l.variant_id) === String(id));
  if (index < 0 || index >= state.lines.length) throw new CartError('Nie znaleziono pozycji w koszyku.');
  const q = Math.max(0, Number(quantity) || 0);
  if (q === 0) {
    state.lines.splice(index, 1);
    return;
  }
  const { variant, product } = findVariant(state.lines[index].variant_id);
  if (variant.inventory_policy === 'deny' && q > variant.inventory_quantity) {
    throw new CartError(`Możesz dodać maksymalnie ${variant.inventory_quantity} szt. produktu ${product.title}.`);
  }
  state.lines[index].quantity = q;
};

/* ---------------------------------------------------------------- liquid */
const engine = new Liquid({
  root: [THEME],
  partials: [path.join(THEME, 'snippets')],
  extname: '.liquid',
  cache: false,
  dynamicPartials: true,
  relativeReference: false,
  jsTruthy: false,
});

const rawBlock = (name) => ({
  parse(token, remain) {
    while (remain.length) {
      const t = remain.shift();
      if (t.name === `end${name}`) return;
    }
    throw new Error(`{% ${name} %} not closed`);
  },
  render() {
    return '';
  },
});
['schema', 'doc', 'javascript', 'stylesheet'].forEach((n) => engine.registerTag(n, rawBlock(n)));

const wrapBlock = (name, open, close, extendScope) => ({
  parse(token, remain) {
    this.args = token.args;
    this.tpls = [];
    let closed = false;
    while (remain.length) {
      const t = remain.shift();
      if (t.name === `end${name}`) {
        closed = true;
        break;
      }
      this.tpls.push(this.liquid.parser.parseToken(t, remain));
    }
    if (!closed) throw new Error(`{% ${name} %} not closed`);
  },
  *render(ctx, emitter) {
    const scope = extendScope ? extendScope.call(this, ctx) : null;
    emitter.write(typeof open === 'function' ? open.call(this, ctx, scope) : open);
    if (scope) ctx.push(scope.vars || {});
    yield this.liquid.renderer.renderTemplates(this.tpls, ctx, emitter);
    if (scope) ctx.pop();
    emitter.write(close);
  },
});

engine.registerTag('style', wrapBlock('style', '<style>', '</style>'));

// {% form 'type', object, key: value, ... %}
const parseFormArgs = (args) => {
  const parts = args.match(/(?:[^,'"]+|'[^']*'|"[^"]*")+/g).map((s) => s.trim());
  const type = parts.shift().replace(/['"]/g, '');
  const attrs = {};
  let objectExpr = null;
  for (const p of parts) {
    const m = p.match(/^([\w-]+)\s*:\s*(.+)$/);
    if (m) attrs[m[1]] = m[2];
    else objectExpr = p;
  }
  return { type, attrs, objectExpr };
};

engine.registerTag(
  'form',
  wrapBlock(
    'form',
    function (ctx, scope) {
      const { type, attrs } = parseFormArgs(this.args);
      const html = Object.entries(attrs)
        .map(([k, expr]) => `${k}="${escapeHTML(engine.evalValueSync(expr, ctx))}"`)
        .join(' ');
      const actions = { product: '/cart/add', contact: '/contact#ContactForm', storefront_password: '/password' };
      const enctype = type === 'product' ? ' enctype="multipart/form-data"' : '';
      return `<form method="post" action="${actions[type] || '/'}" accept-charset="UTF-8"${enctype} ${html}><input type="hidden" name="form_type" value="${type}"><input type="hidden" name="utf8" value="✓">`;
    },
    '</form>',
    function () {
      return { vars: { form: { errors: null, 'posted_successfully?': false, name: '', email: '', body: '' } } };
    }
  )
);

engine.registerTag(
  'paginate',
  wrapBlock('paginate', '', '', function () {
    return { vars: { paginate: { pages: 1, current_page: 1, previous: null, next: null, items: 0 } } };
  })
);

// {% sections 'header-group' %}
engine.registerTag('sections', {
  parse(token) {
    this.group = token.args.trim().replace(/['"]/g, '');
  },
  *render(ctx, emitter) {
    emitter.write(yield renderGroup(this.group, ctx.globals.__req));
  },
});

engine.registerTag('section', {
  parse(token) {
    this.name = token.args.trim().replace(/['"]/g, '');
  },
  *render(ctx, emitter) {
    emitter.write(yield renderSection(this.name, this.name, {}, ctx.globals.__req));
  },
});

/* filters */
engine.registerFilter('t', (key, ...args) => translate(key, splitArgs(args).kw));
engine.registerFilter('money', (v) => formatMoney(v));
engine.registerFilter('money_with_currency', (v) => formatMoney(v, true));
engine.registerFilter('money_without_currency', (v) => formatMoney(v).replace(' zł', ''));
engine.registerFilter('money_without_trailing_zeros', (v) => formatMoney(v).replace(',00', ''));
engine.registerFilter('divided_by', (a, b) => {
  const x = Number(a);
  const y = Number(b);
  return Number.isInteger(x) && Number.isInteger(y) ? Math.floor(x / y) : x / y;
});
const handleize = (v) =>
  String(v ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ł/g, 'l')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
engine.registerFilter('handle', handleize);
engine.registerFilter('handleize', handleize);
engine.registerFilter('asset_url', (name) => `/assets/${name}?v=1`);
engine.registerFilter('stylesheet_tag', (url) => `<link href="${url}" rel="stylesheet" type="text/css" media="all">`);
engine.registerFilter('script_tag', (url) => `<script src="${url}" type="text/javascript"></script>`);
engine.registerFilter('preload_tag', (url, ...args) => {
  const { kw } = splitArgs(args);
  const attrs = Object.entries(kw)
    .map(([k, v]) => `${k}="${escapeHTML(v)}"`)
    .join(' ');
  return `<link href="${url}" rel="preload" ${attrs}>`;
});
engine.registerFilter('image_url', (value, ...args) => {
  const img = imageObjFrom(value);
  if (!img) return '';
  const { kw } = splitArgs(args);
  const width = Math.min(Number(kw.width) || img.width, img.width);
  return new ImageURL(cdnUrl(img, width), img, width);
});
engine.registerFilter('image_tag', (url, ...args) => {
  if (!(url instanceof ImageURL)) return '';
  const img = url.image;
  const { kw } = splitArgs(args);
  const width = Number(kw.width) || url.requestedWidth;
  const height = Math.round(width / img.aspect_ratio);
  const widths = String(kw.widths || '')
    .split(',')
    .map((w) => parseInt(w, 10))
    .filter((w) => w && w <= img.width);
  const attrs = { src: String(url), alt: kw.alt ?? img.alt ?? '' };
  if (widths.length) attrs.srcset = widths.map((w) => `${cdnUrl(img, w)} ${w}w`).join(', ');
  attrs.width = width;
  attrs.height = height;
  for (const [k, v] of Object.entries(kw)) {
    if (['widths', 'width', 'height', 'alt', 'preload'].includes(k) || v == null || v === '') continue;
    attrs[k] = v;
  }
  return `<img ${Object.entries(attrs)
    .map(([k, v]) => `${k}="${escapeHTML(v)}"`)
    .join(' ')}>`;
});
const paymentSvgs = new Map();
engine.registerFilter('payment_type_svg_tag', (type, ...args) => {
  const { kw } = splitArgs(args);
  if (!paymentSvgs.has(type)) {
    const file = path.join(here, 'payment-icons', `${type}.svg`);
    paymentSvgs.set(type, fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim() : '');
  }
  const svg = paymentSvgs.get(type);
  return kw.class ? svg.replace('<svg ', `<svg class="${escapeHTML(kw.class)}" `) : svg;
});
engine.registerFilter('placeholder_svg_tag', (name, cls) => {
  const c = typeof cls === 'string' ? cls : '';
  return `<svg class="${escapeHTML(c)}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 525 525" role="img" aria-label="Placeholder ${escapeHTML(name)}"><rect width="525" height="525" fill="#F1EEE8"/><circle cx="262" cy="262" r="120" fill="none" stroke="#A39F98" stroke-width="3"/></svg>`;
});
engine.registerFilter('payment_button', () => '');
engine.registerFilter('default_errors', (errors) => `<ul><li>${escapeHTML(errors)}</li></ul>`);
engine.registerFilter('format_code', (v) => String(v).replace(/(.{4})/g, '$1 ').trim());
const nativeDate = builtinFilters.date;
engine.registerFilter('date', function (v, ...args) {
  const { positional, kw } = splitArgs(args);
  if (kw.format === 'date') return new Date(v).toLocaleDateString('pl-PL');
  return nativeDate.call(this, v, ...positional);
});
engine.registerFilter('structured_data', (obj) => {
  if (!obj || !obj.variants) return '{}';
  const base = `http://localhost:${PORT}`;
  const offer = (v) => ({
    '@type': 'Offer',
    sku: v.sku,
    availability: v.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    price: (v.price / 100).toFixed(2),
    priceCurrency: 'PLN',
    url: base + v.url,
  });
  const json = {
    '@context': 'http://schema.org/',
    '@type': obj.has_only_default_variant ? 'Product' : 'ProductGroup',
    name: obj.title,
    url: base + obj.url,
    image: obj.images.map((i) => `${base}${cdnUrl(i, i.width)}`),
    description: obj.description.replace(/<[^>]+>/g, '').trim(),
    brand: { '@type': 'Brand', name: obj.vendor },
  };
  if (obj.has_only_default_variant) json.offers = [offer(obj.variants[0])];
  else
    json.hasVariant = obj.variants.map((v) => ({ '@type': 'Product', name: `${obj.title} - ${v.title}`, offers: offer(v) }));
  return JSON.stringify(json);
});

/* ---------------------------------------------------------------- sections */
const schemaCache = new Map();
const sectionSchema = (type) => {
  const file = path.join(THEME, 'sections', `${type}.liquid`);
  const src = fs.readFileSync(file, 'utf8');
  const m = src.match(/{%-?\s*schema\s*-?%}([\s\S]*?){%-?\s*endschema\s*-?%}/);
  const schema = m ? JSON.parse(m[1]) : { settings: [] };
  schemaCache.set(type, schema);
  return schema;
};

const linklist = (handle, reqCtx) => {
  const links = data.menus[handle] || [];
  return {
    handle,
    links: links.map((l) => ({ ...l, current: l.url === reqCtx.path, active: l.url === reqCtx.path })),
  };
};

const resolveSettings = (defs, values, reqCtx) => {
  const out = {};
  for (const def of defs || []) {
    if (!def.id) continue;
    let v = values && def.id in values ? values[def.id] : def.default;
    if (def.type === 'link_list') v = v ? linklist(v, reqCtx) : null;
    else if (def.type === 'product') v = v ? data.products.find((p) => p.handle === v) || null : null;
    else if (def.type === 'image_picker') v = null;
    else if (def.type === 'checkbox') v = Boolean(v);
    else if (v === undefined) v = null;
    out[def.id] = v;
  }
  return out;
};

const renderSection = async (type, id, config, reqCtx) => {
  const schema = sectionSchema(type);
  const settings = resolveSettings(schema.settings, config.settings, reqCtx);
  let blocks = [];
  if (config.blocks) {
    const order = config.block_order || Object.keys(config.blocks);
    blocks = order.map((key) => {
      const b = config.blocks[key];
      const def = (schema.blocks || []).find((x) => x.type === b.type) || {};
      return {
        id: key,
        type: b.type,
        settings: resolveSettings(def.settings, b.settings, reqCtx),
        shopify_attributes: `data-shopify-editor-block="${escapeHTML(key)}"`,
      };
    });
  } else if (!config.settings && schema.presets?.[0]?.blocks) {
    blocks = schema.presets[0].blocks.map((b, i) => {
      const def = (schema.blocks || []).find((x) => x.type === b.type) || {};
      return { id: `${b.type}-${i}`, type: b.type, settings: resolveSettings(def.settings, b.settings, reqCtx), shopify_attributes: '' };
    });
  }
  const section = { id, type, settings, blocks };
  const html = await engine.renderFile(`sections/${type}`, { section }, { globals: reqCtx.globals });
  const tag = schema.tag || 'div';
  const cls = ['shopify-section', config.group ? `shopify-section-group-${config.group}` : '', schema.class || '']
    .filter(Boolean)
    .join(' ');
  return `<${tag} id="shopify-section-${id}" class="${cls}">${html}</${tag}>`;
};

const renderGroup = async (group, reqCtx) => {
  const json = readJSON(path.join(THEME, 'sections', `${group}.json`));
  const out = [];
  for (const key of json.order) {
    out.push(await renderSection(json.sections[key].type, `sections--purrivo__${key}`, { ...json.sections[key], group }, reqCtx));
  }
  return out.join('\n');
};

const templateJSON = (name) => {
  const file = path.join(THEME, 'templates', `${name}.json`);
  return fs.existsSync(file) ? readJSON(file) : null;
};

const renderTemplate = async (templateName, reqCtx) => {
  const json = templateJSON(templateName);
  const out = [];
  for (const key of json.order) {
    const config = json.sections[key];
    if (config.disabled) continue;
    out.push(await renderSection(config.type, `template--${templateName}__${key}`, config, reqCtx));
  }
  return { html: out.join('\n'), layout: json.layout ?? 'theme' };
};

// Resolves a section id from the Section Rendering API back to a section.
const renderSectionById = async (id, reqCtx) => {
  const m = id.match(/^template--(.+)__(.+)$/);
  if (m) {
    const json = templateJSON(m[1]);
    if (!json?.sections[m[2]]) return null;
    return renderSection(json.sections[m[2]].type, id, json.sections[m[2]], reqCtx);
  }
  const g = id.match(/^sections--purrivo__(.+)$/);
  if (g) {
    for (const group of ['header-group', 'footer-group']) {
      const json = readJSON(path.join(THEME, 'sections', `${group}.json`));
      if (json.sections[g[1]]) return renderSection(json.sections[g[1]].type, id, { ...json.sections[g[1]], group }, reqCtx);
    }
    return null;
  }
  if (fs.existsSync(path.join(THEME, 'sections', `${id}.liquid`))) return renderSection(id, id, {}, reqCtx);
  return null;
};

/* ---------------------------------------------------------------- policies */
const markdownToHTML = (md) => {
  const lines = md.split('\n');
  const out = [];
  let list = null;
  let para = [];
  const inline = (s) =>
    escapeHTML(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  const flushPara = () => {
    if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`);
    para = [];
  };
  const flushList = () => {
    if (list) out.push(`<${list.tag}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`);
    list = null;
  };
  let table = null;
  const flushTable = () => {
    if (table) {
      const [head, ...rows] = table;
      out.push(
        `<table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows
          .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`)
          .join('')}</tbody></table>`
      );
    }
    table = null;
  };
  for (const line of lines) {
    if (/^\|.*\|\s*$/.test(line)) {
      flushPara();
      flushList();
      const cells = line.trim().slice(1, -1).split('|').map((c) => c.trim());
      if (!cells.every((c) => /^-+$/.test(c))) (table ||= []).push(cells);
      continue;
    }
    flushTable();
    const h = line.match(/^(#{1,3})\s+(.*)/);
    const ul = line.match(/^\s*[-*]\s+(.*)/);
    const ol = line.match(/^\s*\d+[.)]\s+(.*)/);
    if (h) {
      flushPara();
      flushList();
      const level = Math.min(h[1].length + 1, 3);
      out.push(`<h${level}>${inline(h[2])}</h${level}>`);
    } else if (ul || ol) {
      flushPara();
      const tag = ul ? 'ul' : 'ol';
      if (!list || list.tag !== tag) {
        flushList();
        list = { tag, items: [] };
      }
      list.items.push((ul || ol)[1]);
    } else if (!line.trim()) {
      flushPara();
      flushList();
    } else if (!line.startsWith('>')) {
      flushList();
      para.push(line.trim());
    }
  }
  flushPara();
  flushList();
  flushTable();
  return out.join('\n');
};

const policies = () =>
  data.policyFiles
    .filter((p) => fs.existsSync(path.join(DOCS, 'legal', p.file)))
    .map((p) => ({
      id: p.handle,
      title: p.title,
      url: `/policies/${p.handle}`,
      handle: p.handle,
      body: markdownToHTML(fs.readFileSync(path.join(DOCS, 'legal', p.file), 'utf8').replace(/^# .*\n/, '')),
    }));

/* ---------------------------------------------------------------- request context */
const buildContext = ({ url, cartState, pageType, templateName, extra = {} }) => {
  const origin = `http://localhost:${PORT}`;
  const settingsDefaults = {};
  for (const group of settingsSchema) {
    for (const def of group.settings || []) if (def.id) settingsDefaults[def.id] = def.default ?? null;
  }
  const reqCtx = { path: url.pathname };
  const settings = { ...resolveSettings(
    settingsSchema.flatMap((g) => g.settings || []),
    { ...settingsDefaults, ...settingsData.current, featured_product: 'purrivo-smart-ball' },
    reqCtx
  ) };
  if (url.searchParams.get('__payments_confirmed') === 'blik') settings.payment_confirmed_blik = true;
  if (url.searchParams.get('__cart') === 'page') settings.cart_type = 'page';

  const shopPolicies = policies();
  const policy = (handle) => shopPolicies.find((p) => p.handle === handle) || null;
  const shop = {
    ...data.shopBase,
    url: origin,
    policies: shopPolicies,
    refund_policy: policy('refund-policy'),
    shipping_policy: policy('shipping-policy'),
    privacy_policy: policy('privacy-policy'),
    terms_of_service: policy('terms-of-service'),
    enabled_payment_types: url.searchParams.get('__payments') === 'none' ? [] : data.shopBase.enabled_payment_types,
  };
  const [tplName, tplSuffix] = templateName.split('.');
  const pageTitles = {
    index: `${shop.name} – interaktywna piłka dla kota | Smart play. Happy cats.`,
  };
  const globals = {
    shop,
    settings,
    cart: cartDrop(cartState),
    request: {
      design_mode: url.searchParams.get('__design_mode') === '1',
      page_type: pageType,
      path: url.pathname,
      host: `localhost:${PORT}`,
      origin,
      locale: { iso_code: LOCALE, primary: true },
    },
    routes: {
      root_url: '/',
      cart_url: '/cart',
      cart_add_url: '/cart/add',
      cart_change_url: '/cart/change',
      cart_update_url: '/cart/update',
      all_products_collection_url: '/collections/all',
      search_url: '/search',
      collections_url: '/collections',
    },
    template: { name: tplName, suffix: tplSuffix || null },
    canonical_url: origin + url.pathname,
    page_title: pageTitles[pageType] || shop.name,
    page_description: shop.description,
    page_image: null,
    content_for_header: '',
    current_page: 1,
    current_tags: null,
    collections: [data.collection],
    linklists: Object.fromEntries(Object.keys(data.menus).map((h) => [h, linklist(h, reqCtx)])),
    ...extra,
  };
  globals.__req = reqCtx;
  reqCtx.globals = globals;
  return reqCtx;
};

const renderPage = async ({ url, cartState, pageType, templateName, extra, contentOverride }) => {
  const reqCtx = buildContext({ url, cartState, pageType, templateName, extra });
  let content;
  let layout = 'theme';
  if (contentOverride != null) content = contentOverride;
  else {
    const result = await renderTemplate(templateName, reqCtx);
    content = result.html;
    layout = result.layout;
  }
  reqCtx.globals.content_for_layout = content;
  return engine.renderFile(`layout/${layout}`, {}, { globals: reqCtx.globals });
};

/* ---------------------------------------------------------------- static files */
const MIME = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

const sendFile = (res, file, cacheable = true) => {
  if (!fs.existsSync(file)) return notFoundPlain(res);
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
    'Cache-Control': cacheable ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  fs.createReadStream(file).pipe(res);
};

const notFoundPlain = (res) => {
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
};

// Emulates Shopify's image CDN: picks 1x/2x by ?width and AVIF/WebP by Accept header.
const sendCdnImage = (req, res, url) => {
  const name = path.basename(url.pathname);
  const width = Number(url.searchParams.get('width')) || 4000;
  const product = data.products[0].images.find((i) => i.file === name);
  if (!product) return notFoundPlain(res);
  const suffix = width <= product.base_width ? '' : '@2x';
  const accept = req.headers.accept || '';
  const ext = accept.includes('image/avif') ? 'avif' : 'webp';
  res.setHeader('Vary', 'Accept');
  return sendFile(res, path.join(THEME, 'assets', `${name}${suffix}.${ext}`));
};

/* ---------------------------------------------------------------- server */
const readBody = async (req) => {
  const request = new Request('http://localhost', {
    method: 'POST',
    headers: req.headers,
    body: Readable.toWeb(req),
    duplex: 'half',
  });
  const type = req.headers['content-type'] || '';
  if (type.includes('application/json')) return request.json();
  if (type.includes('multipart/form-data') || type.includes('application/x-www-form-urlencoded')) {
    const form = await request.formData();
    const obj = {};
    for (const [k, v] of form.entries()) {
      if (k.endsWith('[]')) (obj[k] ||= []).push(v);
      else obj[k] = v;
    }
    return obj;
  }
  return {};
};

const parseCookies = (req) =>
  Object.fromEntries((req.headers.cookie || '').split(';').filter(Boolean).map((c) => c.trim().split('=')));

const sendJSON = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
};

const sendHTML = (res, status, html) => {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
  res.end(html);
};

const redirect = (res, location) => {
  res.writeHead(302, { Location: location });
  res.end();
};

const bundledSections = async (sectionsParam, sectionsUrl, cartState) => {
  if (!sectionsParam) return undefined;
  const ids = (Array.isArray(sectionsParam) ? sectionsParam : String(sectionsParam).split(','))
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 5);
  const url = new URL(sectionsUrl || '/', 'http://localhost');
  const reqCtx = buildContext({ url, cartState, pageType: 'cart', templateName: 'cart' });
  const out = {};
  for (const id of ids) out[id] = await renderSectionById(id, reqCtx);
  return out;
};

const routeTable = (url) => {
  const p = url.pathname.replace(/\/$/, '') || '/';
  if (p === '/') return { pageType: 'index', templateName: 'index' };
  let m;
  if ((m = p.match(/^\/products\/([\w-]+)$/))) {
    const product = data.products.find((x) => x.handle === m[1]);
    if (!product) return null;
    const variantId = url.searchParams.get('variant');
    const selected = product.variants.find((v) => String(v.id) === variantId);
    const prod = selected
      ? { ...product, selected_variant: selected, selected_or_first_available_variant: selected, options_with_values: product.options_with_values.map((o, i) => ({ ...o, selected_value: selected.options[i] })) }
      : product;
    return {
      pageType: 'product',
      templateName: 'product',
      extra: {
        product: prod,
        page_title: prod.title,
        page_description: prod.description.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160),
        page_image: prod.featured_image,
      },
    };
  }
  if ((m = p.match(/^\/collections\/([\w-]+)$/)) && m[1] === 'all') {
    return { pageType: 'collection', templateName: 'collection', extra: { collection: data.collection, page_title: data.collection.title } };
  }
  if (p === '/collections') return { pageType: 'list-collections', templateName: 'list-collections', extra: { page_title: 'Kolekcje' } };
  if ((m = p.match(/^\/pages\/([\w-]+)$/)) && data.pages[m[1]]) {
    const page = data.pages[m[1]];
    return {
      pageType: 'page',
      templateName: page.template_suffix ? `page.${page.template_suffix}` : 'page',
      extra: { page, page_title: page.title },
    };
  }
  if (p === '/cart') return { pageType: 'cart', templateName: 'cart', extra: { page_title: 'Koszyk' } };
  if (p === '/search') {
    const q = (url.searchParams.get('q') || '').trim();
    const results = q ? data.products.slice(0, 1).filter((x) => x.title.toLowerCase().includes(q.toLowerCase())) : [];
    return {
      pageType: 'search',
      templateName: 'search',
      extra: { page_title: 'Szukaj', search: { performed: Boolean(q), terms: q, results, results_count: results.length } },
    };
  }
  if (p === '/password') return { pageType: 'password', templateName: 'password' };
  return null;
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const cookies = parseCookies(req);
  let token = cookies.cart;
  if (!token) {
    token = crypto.randomUUID();
    res.setHeader('Set-Cookie', `cart=${token}; Path=/; SameSite=Lax`);
  }
  const cartState = getCart(token);

  try {
    // static
    if (url.pathname.startsWith('/assets/')) return sendFile(res, path.join(THEME, 'assets', path.basename(url.pathname)));
    if (url.pathname.startsWith('/cdn/shop/files/')) return sendCdnImage(req, res, url);
    if (url.pathname === '/favicon.ico') return notFoundPlain(res);
    if (url.pathname === '/robots.txt') {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      return res.end('User-agent: *\nAllow: /\n');
    }

    // Cart AJAX API
    if (url.pathname === '/cart.js' || url.pathname === '/cart.json') return sendJSON(res, 200, cartJSON(cartState));

    if (req.method === 'POST' && (url.pathname === '/cart/add.js' || url.pathname === '/cart/add')) {
      const body = await readBody(req);
      const items = body.items || [{ id: body.id, quantity: body.quantity, properties: body.properties }];
      try {
        const added = items.map((i) => addToCart(cartState, i.id, Math.max(1, Number(i.quantity) || 1), i.properties || {}));
        if (url.pathname === '/cart/add') return redirect(res, '/cart');
        const json = cartJSON(cartState);
        const result = json.items.find((i) => i.key === added[0].key);
        const sections = await bundledSections(body.sections, body.sections_url, cartState);
        return sendJSON(res, 200, { ...result, ...(body.items ? { items: json.items } : {}), sections });
      } catch (error) {
        if (!(error instanceof CartError)) throw error;
        if (url.pathname === '/cart/add') return redirect(res, '/cart');
        return sendJSON(res, 422, { status: 422, message: 'Cart Error', description: error.description });
      }
    }

    if (req.method === 'POST' && (url.pathname === '/cart/change.js' || url.pathname === '/cart/change')) {
      const body = await readBody(req);
      try {
        changeLine(cartState, body);
      } catch (error) {
        if (!(error instanceof CartError)) throw error;
        return sendJSON(res, 422, { status: 422, message: 'Cart Error', description: error.description, errors: error.description });
      }
      if (url.pathname === '/cart/change') return redirect(res, '/cart');
      const sections = await bundledSections(body.sections, body.sections_url, cartState);
      return sendJSON(res, 200, { ...cartJSON(cartState), sections });
    }

    if (req.method === 'POST' && url.pathname === '/cart/update.js') {
      const body = await readBody(req);
      if (typeof body.note === 'string') cartState.note = body.note.slice(0, 5000);
      for (const [id, q] of Object.entries(body.updates || {})) changeLine(cartState, { id, quantity: q });
      const sections = await bundledSections(body.sections, body.sections_url, cartState);
      return sendJSON(res, 200, { ...cartJSON(cartState), sections });
    }

    // Classic (no-JS) cart form: updates[] + optional checkout
    if (req.method === 'POST' && url.pathname === '/cart') {
      const body = await readBody(req);
      if (typeof body.note === 'string') cartState.note = body.note.slice(0, 5000);
      const updates = body['updates[]'] || [];
      [...updates].reverse().forEach((q, i) => {
        const line = updates.length - i;
        changeLine(cartState, { line, quantity: q });
      });
      return redirect(res, 'checkout' in body ? '/checkout' : '/cart');
    }

    // Simulated hand-off to Shopify Checkout (local preview only)
    if (url.pathname === '/checkout') {
      const c = cartDrop(cartState);
      return sendHTML(
        res,
        200,
        `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Shopify Checkout – symulacja</title>
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <style>body{font-family:system-ui;margin:3rem auto;max-width:36rem;padding:0 1rem;color:#202020}code{background:#eee;padding:2px 4px}</style></head>
        <body><h1 data-checkout-simulation>Shopify Checkout (symulacja)</h1>
        <p>W prawdziwym sklepie w tym miejscu Shopify przekierowuje do bezpiecznego Checkoutu, gdzie klient podaje adres, wybiera dostawę i płaci przez skonfigurowaną bramkę płatniczą. Lokalny podgląd <strong>nie pobiera żadnych płatności</strong>.</p>
        <p>Produkty: <strong data-checkout-count>${c.item_count}</strong>, suma: <strong data-checkout-total>${formatMoney(c.total_price)}</strong></p>
        <p><a href="/cart">Wróć do koszyka</a></p></body></html>`
      );
    }

    // Section Rendering API (GET)
    const sectionsParam = url.searchParams.get('sections');
    const sectionId = url.searchParams.get('section_id');
    if (sectionsParam || sectionId) {
      const route = routeTable(url) || { pageType: '404', templateName: '404' };
      const reqCtx = buildContext({ url, cartState, ...route });
      if (sectionId) {
        const html = await renderSectionById(sectionId, reqCtx);
        return html ? sendHTML(res, 200, html) : notFoundPlain(res);
      }
      const out = {};
      for (const id of sectionsParam.split(',').slice(0, 5)) out[id] = await renderSectionById(id.trim(), reqCtx);
      return sendJSON(res, 200, out);
    }

    // Policies
    const policyMatch = url.pathname.match(/^\/policies\/([\w-]+)$/);
    if (policyMatch) {
      const policy = policies().find((p) => p.handle === policyMatch[1]);
      if (policy) {
        // Mirrors the markup Shopify generates for /policies/* (themes cannot template it).
        const content = `<div class="shopify-policy__container"><div class="shopify-policy__title"><h1>${escapeHTML(policy.title)}</h1></div><div class="shopify-policy__body"><div class="rte">${policy.body}</div></div></div>`;
        const html = await renderPage({ url, cartState, pageType: 'policy', templateName: 'page', extra: { page_title: policy.title }, contentOverride: content });
        return sendHTML(res, 200, html);
      }
    }

    // Storefront pages
    const route = routeTable(url);
    if (route) return sendHTML(res, 200, await renderPage({ url, cartState, ...route }));

    const html = await renderPage({ url, cartState, pageType: '404', templateName: '404', extra: { page_title: 'Nie znaleziono strony' } });
    return sendHTML(res, 404, html);
  } catch (error) {
    console.error(error);
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Liquid render error:\n${error.stack || error.message}`);
  }
});

server.listen(PORT, () => {
  console.log(`PURRIVO preview: http://localhost:${PORT}`);
});
