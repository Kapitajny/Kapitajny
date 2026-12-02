// SAMPLE DATA for the local preview only. Nothing here is uploaded to Shopify.
// Price, stock and policies are placeholders – real values live in Shopify admin.

const image = (file, base, w, h, alt) => ({
  id: base,
  src: `files/${file}`,
  file,
  width: w * 2,
  height: h * 2,
  base_width: w,
  aspect_ratio: w / h,
  alt,
  media_type: 'image',
});

const heroImg = image('purrivo-ball-hero', 31001, 446, 448, 'PURRIVO Smart Ball – niebieska piłka z limonkowym ogonkiem');
const detailImg = image('purrivo-ball-detail', 31002, 432, 433, 'Piłka PURRIVO z bliska z ogonkiem na zaczepie i dwoma kociętami');
const catsImg = image('purrivo-ball-cats', 31003, 225, 222, 'Kocięta bawiące się piłką PURRIVO, obok kabel USB');

const media = [heroImg, detailImg, catsImg].map((img, i) => ({
  id: 41001 + i,
  alt: img.alt,
  media_type: 'image',
  position: i + 1,
  preview_image: img,
}));

const makeVariant = (product, data) => ({
  inventory_management: 'shopify',
  inventory_policy: 'deny',
  inventory_quantity: 25,
  available: true,
  requires_shipping: true,
  featured_media: null,
  ...data,
  product_id: product.id,
  url: `${product.url}?variant=${data.id}`,
});

const makeProduct = ({ id, handle, title, description, price, compare, variants, options, metafields }) => {
  const product = {
    id,
    handle,
    title,
    url: `/products/${handle}`,
    description,
    vendor: 'PURRIVO',
    type: 'Zabawki dla kotów',
    media,
    images: media.map((m) => m.preview_image),
    featured_media: media[0],
    featured_image: media[0].preview_image,
    metafields: metafields || { custom: {} },
    tags: [],
    available: true,
    object_type: 'product',
  };
  product.variants = variants.map((v) => makeVariant(product, { price, compare_at_price: compare, ...v }));
  product.has_only_default_variant = product.variants.length === 1 && product.variants[0].title === 'Default Title';
  product.options = options.map((o) => o.name);
  product.options_with_values = options.map((o, i) => ({
    name: o.name,
    position: i + 1,
    values: o.values,
    selected_value: product.variants[0].options[i],
  }));
  product.selected_or_first_available_variant = product.variants.find((v) => v.available) || product.variants[0];
  product.selected_variant = null;
  product.first_available_variant = product.selected_or_first_available_variant;
  const prices = product.variants.map((v) => v.price);
  product.price = Math.min(...prices);
  product.price_min = Math.min(...prices);
  product.price_max = Math.max(...prices);
  product.price_varies = product.price_min !== product.price_max;
  product.compare_at_price = product.variants[0].compare_at_price;
  return product;
};

const description = `
<p>PURRIVO Smart Ball to interaktywna piłka z ruchomym ogonkiem. Po włączeniu toczy się sama, a ogonek podąża za nią – kot ma za czym gonić, nawet gdy Ty masz chwilę dla siebie.</p>
<p><em>[Przykładowy opis z podglądu lokalnego. Docelowy opis produktu dodajesz w Shopify: Produkty &gt; PURRIVO Smart Ball. Gotowy szablon: purrivo/docs/PRODUCT-CONTENT.md]</em></p>`;

export const product = makeProduct({
  id: 9001,
  handle: 'purrivo-smart-ball',
  title: 'PURRIVO Smart Ball',
  description,
  price: 14900, // sample
  compare: 19900, // sample
  options: [{ name: 'Title', values: ['Default Title'] }],
  variants: [{ id: 50001, title: 'Default Title', options: ['Default Title'], option1: 'Default Title', sku: 'PURRIVO-BALL' }],
  metafields: { custom: { lowest_price_30d: { value: 199.0, type: 'number_decimal' } } },
});

// Test-only product exercising the variant picker (not linked anywhere).
export const variantProduct = makeProduct({
  id: 9002,
  handle: 'test-warianty',
  title: 'Produkt testowy z wariantami',
  description: '<p>Produkt wyłącznie do testów automatycznych wyboru wariantu.</p>',
  price: 14900,
  compare: null,
  options: [{ name: 'Kolor', values: ['Niebieski', 'Szary'] }],
  variants: [
    { id: 50011, title: 'Niebieski', options: ['Niebieski'], option1: 'Niebieski', price: 14900 },
    { id: 50012, title: 'Szary', options: ['Szary'], option1: 'Szary', price: 15900, available: false, inventory_quantity: 0 },
  ],
});
variantProduct.variants[1].featured_media = media[1];

export const products = [product, variantProduct];

export const collection = {
  id: 7001,
  handle: 'all',
  title: 'Sklep',
  url: '/collections/all',
  description: '<p>Jedna piłka. Zaprojektowana do zabawy.</p>',
  products: [product],
  products_count: 1,
};

export const pages = {
  'o-pilce': { id: 6001, handle: 'o-pilce', title: 'O piłce', url: '/pages/o-pilce', content: '', template_suffix: 'about-ball' },
  kontakt: { id: 6002, handle: 'kontakt', title: 'Kontakt', url: '/pages/kontakt', content: '', template_suffix: 'contact' },
};

export const menus = {
  'main-menu': [
    { title: 'Sklep', url: '/products/purrivo-smart-ball' },
    { title: 'O piłce', url: '/pages/o-pilce' },
    { title: 'Jak to działa', url: '/#jak-to-dziala' },
    { title: 'FAQ', url: '/#faq' },
  ],
  footer: [
    { title: 'PURRIVO Smart Ball', url: '/products/purrivo-smart-ball' },
    { title: 'O piłce', url: '/pages/o-pilce' },
    { title: 'FAQ', url: '/#faq' },
    { title: 'Kontakt', url: '/pages/kontakt' },
  ],
};

export const policyFiles = [
  { handle: 'terms-of-service', title: 'Regulamin sklepu', file: 'regulamin.md' },
  { handle: 'privacy-policy', title: 'Polityka prywatności', file: 'polityka-prywatnosci.md' },
  { handle: 'refund-policy', title: 'Zwroty i reklamacje', file: 'zwroty-i-reklamacje.md' },
  { handle: 'shipping-policy', title: 'Warunki dostawy', file: 'warunki-dostawy.md' },
  { handle: 'contact-information', title: 'Informacje o sprzedawcy', file: 'informacje-o-sprzedawcy.md' },
];

export const shopBase = {
  name: 'PURRIVO',
  description: 'PURRIVO Smart Ball – interaktywna piłka dla kota. Smart play. Happy cats.',
  currency: 'PLN',
  money_format: '{{amount_with_comma_separator}} zł',
  money_with_currency_format: '{{amount_with_comma_separator}} PLN',
  taxes_included: true,
  password_message: 'Sklep PURRIVO otwiera się już wkrótce.',
  // Simulates a store whose payment provider reports these types. Override with ?__payments=none
  enabled_payment_types: ['blik', 'visa', 'master', 'apple_pay', 'google_pay', 'paypal'],
};
