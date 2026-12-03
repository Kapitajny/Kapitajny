import { test, expect } from '@playwright/test';

const PRODUCT = '/products/purrivo-smart-ball';
const PAGES = ['/', PRODUCT, '/pages/o-pilce', '/cart', '/collections/all', '/pages/kontakt', '/search?q=purrivo', '/policies/refund-policy'];

// Collects uncaught exceptions and console errors for every test.
test.beforeEach(async ({ page }, testInfo) => {
  testInfo.errors_ = [];
  page.on('pageerror', (e) => testInfo.errors_.push(`pageerror: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && testInfo.errors_.push(`console: ${m.text()}`));
});

test.afterEach(async ({}, testInfo) => {
  // A test may declare an expected HTTP error (e.g. Shopify's 422 for exceeding stock);
  // the browser logs every failed request as a console error.
  const allowed = testInfo.annotations.filter((a) => a.type === 'expected-http').map((a) => a.description);
  const errors = testInfo.errors_.filter((e) => !allowed.some((code) => e.includes(`status of ${code}`)));
  expect(errors, 'JavaScript errors').toEqual([]);
});

const isMobile = (testInfo) => testInfo.project.name === 'mobile';

const addToCart = async (page) => {
  await page.goto(PRODUCT);
  await page.locator('.product-form__submit').click();
  await expect(page.locator('#CartDrawer')).toBeVisible();
  await expect(page.locator('#CartDrawer .cart-line')).toHaveCount(1);
};

test('1. strona główna się otwiera', async ({ page }) => {
  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  await expect(page).toHaveTitle(/PURRIVO/);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toContainText('Play more.');
  await expect(page.getByRole('link', { name: 'Kup teraz' }).first()).toBeVisible();
  for (const id of ['#faq', '#jak-to-dziala']) await expect(page.locator(id)).toHaveCount(1);
  await expect(page.locator('.final-cta')).toBeVisible();
  await expect(page.locator('footer.footer')).toBeVisible();
});

test('2. nawigacja między sekcjami i stronami', async ({ page }, testInfo) => {
  await page.goto('/');
  const open = async () => {
    if (isMobile(testInfo)) {
      await page.locator('[data-menu-open]').click();
      await expect(page.locator('#MenuDrawer')).toBeVisible();
      return page.locator('#MenuDrawer');
    }
    return page.locator('.header__nav');
  };

  let nav = await open();
  await nav.getByRole('link', { name: 'FAQ' }).click();
  await expect(page).toHaveURL(/#faq$/);
  await expect(page.locator('#faq h2')).toBeInViewport();

  nav = await open();
  await nav.getByRole('link', { name: 'O piłce' }).click();
  await expect(page).toHaveURL(/\/pages\/o-pilce$/);
  await expect(page.locator('h1')).toHaveText('O piłce');
  for (const heading of ['Jak działa piłka?', 'Jak używać?', 'Jakie korzyści daje kotu?', 'Jak dbać o produkt?']) {
    await expect(page.getByRole('heading', { name: heading })).toBeVisible();
  }

  nav = await open();
  await nav.getByRole('link', { name: 'Sklep' }).click();
  await expect(page).toHaveURL(new RegExp(`${PRODUCT}$`));
});

test('3. otwarcie produktu i galeria', async ({ page }) => {
  await page.goto('/');
  await page.locator('.hero').getByRole('link', { name: 'Kup teraz' }).click();
  await expect(page).toHaveURL(new RegExp(`${PRODUCT}$`));
  await expect(page.locator('h1')).toHaveText('PURRIVO Smart Ball');
  await expect(page.locator('.product__price .price__current')).toHaveText('149,00 zł');
  await expect(page.locator('.product__price .price__compare')).toHaveText('199,00 zł');
  await expect(page.locator('.product__omnibus')).toContainText('Najniższa cena z 30 dni przed obniżką');
  await expect(page.getByText('14 dni na zwrot', { exact: true })).toBeVisible();
  await expect(page.getByText('Dostawa', { exact: true })).toBeVisible();

  const thumbs = page.locator('.gallery__thumb');
  await expect(thumbs).toHaveCount(3);
  await thumbs.nth(1).click();
  await expect(thumbs.nth(1)).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('.gallery__slide').nth(1)).toBeInViewport({ ratio: 0.6 });
});

test('4. dodanie produktu do koszyka', async ({ page }) => {
  await addToCart(page);
  await expect(page.locator('#CartCount [aria-hidden]')).toHaveText('1');
  await expect(page.locator('#CartDrawer .cart-line__title')).toHaveText('PURRIVO Smart Ball');
  await expect(page.locator('#CartDrawer [data-cart-total]')).toHaveText('149,00 PLN');
  const cart = await page.evaluate(() => fetch('/cart.js').then((r) => r.json()));
  expect(cart.item_count).toBe(1);
  expect(cart.total_price).toBe(14900);
});

test('4b. dodanie wybranej ilości z karty produktu', async ({ page }) => {
  await page.goto(PRODUCT);
  await page.locator('.product-form__quantity [name="plus"]').click();
  await page.locator('.product-form__quantity [name="plus"]').click();
  await expect(page.locator('.product-form__quantity input')).toHaveValue('3');
  await page.locator('.product-form__submit').click();
  await expect(page.locator('#CartDrawer .quantity__input')).toHaveValue('3');
  await expect(page.locator('#CartDrawer [data-cart-total]')).toHaveText('447,00 PLN');
});

test('5. zmiana ilości i przeliczenie sumy', async ({ page }) => {
  await addToCart(page);
  const drawer = page.locator('#CartDrawer');
  await drawer.locator('[name="plus"]').click();
  await expect(drawer.locator('.quantity__input')).toHaveValue('2');
  await expect(drawer.locator('[data-cart-total]')).toHaveText('298,00 PLN');
  await expect(page.locator('#CartCount [aria-hidden]')).toHaveText('2');

  await drawer.locator('.quantity__input').fill('4');
  await drawer.locator('.quantity__input').press('Enter');
  await expect(drawer.locator('[data-cart-total]')).toHaveText('596,00 PLN');

  await drawer.locator('[name="minus"]').click();
  await expect(drawer.locator('[data-cart-total]')).toHaveText('447,00 PLN');
  const cart = await page.evaluate(() => fetch('/cart.js').then((r) => r.json()));
  expect(cart.items[0].quantity).toBe(3);
  expect(cart.total_price).toBe(44700);
});

test('5b. przekroczenie stanu magazynowego pokazuje błąd Shopify', async ({ page }, testInfo) => {
  testInfo.annotations.push({ type: 'expected-http', description: '422' });
  await addToCart(page);
  const drawer = page.locator('#CartDrawer');
  await drawer.locator('.quantity__input').fill('30');
  await drawer.locator('.quantity__input').press('Enter');
  await expect(drawer.locator('.cart-line__error')).toContainText('maksymalnie 25');
  const cart = await page.evaluate(() => fetch('/cart.js').then((r) => r.json()));
  expect(cart.items[0].quantity).toBe(1);
});

test('6. usuwanie produktu i pusty koszyk', async ({ page }) => {
  await addToCart(page);
  await page.locator('#CartDrawer').getByRole('button', { name: /Usuń/ }).click();
  await expect(page.locator('#CartDrawer .cart__empty-title')).toHaveText('Twój koszyk jest pusty');
  await expect(page.locator('#CartDrawer').getByRole('link', { name: 'Zobacz PURRIVO Smart Ball' })).toBeVisible();
  await expect(page.locator('#CartCount [aria-hidden]')).toBeHidden();
});

test('7. przejście do checkout', async ({ page }) => {
  await addToCart(page);
  await page.locator('#CartDrawer .cart__checkout').click();
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.locator('[data-checkout-simulation]')).toBeVisible();
  await expect(page.locator('[data-checkout-count]')).toHaveText('1');
});

test('7b. strona koszyka: zmiana ilości, suma, checkout', async ({ page }) => {
  await addToCart(page);
  await page.goto('/cart');
  const cartPage = page.locator('.cart-page');
  await expect(cartPage.locator('.cart-line')).toHaveCount(1);
  await cartPage.locator('[name="plus"]').click();
  await expect(cartPage.locator('[data-cart-total]')).toHaveText('298,00 PLN');
  await cartPage.locator('.cart__checkout').click();
  await expect(page.locator('[data-checkout-count]')).toHaveText('2');
});

test('7d. strona koszyka: kroki zamówienia i uwagi do zamówienia zapisywane w Shopify', async ({ page }) => {
  await addToCart(page);
  await expect(page.locator('#CartDrawer .cart__view-link')).toBeVisible();
  await page.locator('#CartDrawer .cart__view-link').click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.locator('.checkout-steps [aria-current="step"]')).toContainText('Koszyk');
  const saved = page.waitForResponse((r) => r.url().includes('/cart/update.js') && r.ok());
  await page.locator('#CartNote').fill('Proszę bez dzwonienia domofonem');
  await page.locator('#CartNote').blur();
  await saved;
  await page.reload();
  await expect(page.locator('#CartNote')).toHaveValue('Proszę bez dzwonienia domofonem');
});

test('7c. pusty koszyk na stronie /cart', async ({ page }) => {
  await page.goto('/cart');
  await expect(page.locator('.cart-page .cart__empty-title')).toHaveText('Twój koszyk jest pusty');
});

test('8. responsywność – brak poziomego przewijania', async ({ page }) => {
  for (const width of [360, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', PRODUCT, '/pages/o-pilce', '/cart']) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${path} @ ${width}px`).toBeLessThanOrEqual(0);
    }
  }
});

test('8b. przyciski zakupowe mają min. 44 px wysokości (mobile)', async ({ page }, testInfo) => {
  test.skip(!isMobile(testInfo), 'mobile only');
  await page.goto(PRODUCT);
  for (const selector of ['.product-form__submit', '.quantity__button', '.header__cart', '.header__menu-toggle']) {
    const box = await page.locator(selector).first().boundingBox();
    expect(box.height, selector).toBeGreaterThanOrEqual(44);
  }
});

test('9. grafiki się wyświetlają i mają ALT', async ({ page }) => {
  for (const path of ['/', PRODUCT, '/pages/o-pilce']) {
    await page.goto(path);
    const images = page.locator('main img');
    const count = await images.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const img = images.nth(i);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toHaveAttribute('alt', /.*/);
      await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0), { message: `${path} img ${i}` }).toBe(true);
    }
    const missingAlt = await page.locator('main img:not([alt])').count();
    expect(missingAlt).toBe(0);
  }
});

test('9b. obrazy poniżej linii zgięcia ładują się leniwie, hero priorytetowo', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero img')).toHaveAttribute('fetchpriority', 'high');
  await expect(page.locator('.hero img')).toHaveAttribute('loading', 'eager');
  await expect(page.locator('.showcase img')).toHaveAttribute('loading', 'lazy');
  const avif = await page.locator('.hero source[type="image/avif"]').count();
  expect(avif).toBe(1);
});

test('10. brak błędów JavaScript i HTTP na wszystkich stronach', async ({ page }) => {
  const failed = [];
  page.on('response', (r) => r.status() >= 400 && failed.push(`${r.status()} ${r.url()}`));
  for (const path of PAGES) {
    const res = await page.goto(path);
    expect(res.status(), path).toBe(200);
  }
  expect(failed).toEqual([]);
});

test('szuflada: Esc zamyka, fokus wraca', async ({ page }) => {
  await addToCart(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('#CartDrawer')).toBeHidden();
  await page.locator('.header__cart').click();
  await expect(page.locator('#CartDrawer')).toBeVisible();
  await expect(page.locator('#CartDrawerTitle')).toBeFocused();
  await page.locator('#CartDrawer [data-drawer-close]').click();
  await expect(page.locator('#CartDrawer')).toBeHidden();
  await expect(page.locator('.header__cart')).toBeFocused();
});

test('pasek zakupu pojawia się po przewinięciu i dodaje do koszyka', async ({ page }) => {
  await page.goto(PRODUCT);
  const bar = page.locator('sticky-buy-bar');
  await expect(bar).not.toHaveClass(/is-visible/);
  await page.locator('.details').scrollIntoViewIfNeeded();
  await expect(bar).toHaveClass(/is-visible/);
  await bar.getByRole('button', { name: 'Dodaj do koszyka' }).click();
  await expect(page.locator('#CartDrawer .cart-line')).toHaveCount(1);
});

test('warianty: wybór zmienia cenę, URL i dostępność', async ({ page }) => {
  await page.goto('/products/test-warianty');
  await expect(page.locator('.product__price .price__current')).toHaveText('149,00 zł');
  await page.locator('label', { hasText: 'Szary' }).click();
  await expect(page.locator('.product__price .price__current')).toHaveText('159,00 zł');
  await expect(page).toHaveURL(/variant=50012/);
  await expect(page.locator('.product-form__submit')).toBeDisabled();
  await expect(page.locator('.product-form__submit')).toContainText('Wyprzedane');
  await page.locator('label', { hasText: 'Niebieski' }).click();
  await expect(page.locator('.product-form__submit')).toBeEnabled();
  await page.locator('.product-form__submit').click();
  await expect(page.locator('#CartDrawer .cart-line__meta').first()).toHaveText('Niebieski');
});

test('logotypy płatności tylko dla aktywnych metod', async ({ page }) => {
  await page.goto('/?__payments=none');
  await expect(page.locator('.payment-icons')).toHaveCount(0);
  await page.goto('/?__payments=none&__payments_confirmed=blik');
  await expect(page.locator('.footer .payment-icon')).toHaveCount(1);
  await expect(page.locator('.footer .payment-icons title')).toHaveText('BLIK');
  await page.goto('/');
  await expect(page.locator('.footer .payment-icon')).toHaveCount(6);
});

test('tryb koszyka „strona”: dodanie przenosi do /cart', async ({ page }) => {
  await page.goto(`${PRODUCT}?__cart=page`);
  await expect(page.locator('#CartDrawer')).toHaveCount(0);
  await page.locator('.product-form__submit').click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.locator('.cart-page .cart-line')).toHaveCount(1);
});

test('SEO: meta, Open Graph, dane strukturalne, nagłówki', async ({ page, request }) => {
  await page.goto(PRODUCT);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/products\/purrivo-smart-ball$/);
  for (const prop of ['og:title', 'og:description', 'og:image', 'og:type', 'og:price:amount']) {
    await expect(page.locator(`meta[property="${prop}"]`)).toHaveCount(1);
  }
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const types = blocks.map((b) => JSON.parse(b)['@type']);
  expect(types).toContain('Product');
  expect(types).toContain('FAQPage');
  await expect(page.locator('h1')).toHaveCount(1);

  await page.goto('/');
  const homeTypes = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((b) => JSON.parse(b)['@type']);
  expect(homeTypes).toEqual(expect.arrayContaining(['Organization', 'WebSite', 'FAQPage']));
  const res = await request.get('/assets/purrivo-og.jpg');
  expect(res.ok()).toBe(true);
});

test('dokumenty prawne są podlinkowane w stopce', async ({ page }) => {
  await page.goto('/');
  const footer = page.locator('footer.footer');
  for (const name of ['Regulamin sklepu', 'Polityka prywatności', 'Zwroty i reklamacje', 'Warunki dostawy', 'Informacje o sprzedawcy']) {
    await expect(footer.getByRole('link', { name })).toHaveAttribute('href', /\/policies\//);
  }
  await footer.getByRole('link', { name: 'Zwroty i reklamacje' }).click();
  await expect(page.locator('h1')).toHaveText('Zwroty i reklamacje');
  await expect(page.locator('main')).toContainText('[UZUPEŁNIJ');
});

test('edytor motywu: podpowiedzi dla brakujących danych tylko w trybie edycji', async ({ page }) => {
  await page.goto(PRODUCT);
  await expect(page.locator('.editor-hint')).toHaveCount(0);
  await expect(page.locator('.specs')).toHaveCount(0);
  await page.goto(`${PRODUCT}?__design_mode=1`);
  await expect(page.locator('.specs__row--empty')).toHaveCount(11);
});
