/* PURRIVO static preview – stands in for Shopify's Cart AJAX API.
 * The theme's own theme.js runs unchanged: it calls /cart/add.js and /cart/change.js and swaps in
 * the returned section HTML. Here those calls are answered from cart-data.js, which holds the
 * cart sections pre-rendered by the theme's Liquid for every possible quantity of the product.
 * No payment is taken anywhere: "Przejdź do kasy" opens checkout.html, an explanation page.
 */
(() => {
  'use strict';
  const data = window.PURRIVO_CART;
  if (!data) return;

  // Cart state { q, note }: localStorage when the page may use it, otherwise window.name,
  // which survives same-tab navigation between the preview's pages.
  const KEY = 'purrivo-preview-cart';
  const parse = (raw) => {
    try {
      const value = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (typeof value === 'number') return { q: value, note: '' };
      if (value && typeof value === 'object') return { q: Number(value.q) || 0, note: String(value.note || '') };
    } catch {
      /* ignore malformed state */
    }
    return null;
  };
  const load = () => {
    let state = null;
    try {
      state = parse(window.localStorage.getItem(KEY));
    } catch {
      /* storage blocked */
    }
    if (!state) {
      try {
        state = parse((JSON.parse(window.name || '{}') || {})[KEY]);
      } catch {
        state = null;
      }
    }
    state = state || { q: 0, note: '' };
    if (!Number.isInteger(state.q) || state.q < 0 || state.q > data.max) state.q = 0;
    return state;
  };
  const save = (state) => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage blocked: window.name below still carries it */
    }
    window.name = JSON.stringify({ [KEY]: state });
  };
  const read = () => load().q;
  const write = (q) => save({ ...load(), q });
  window.PURRIVO_STORE = { load, save, read, write };

  const escapeHTML = (text) =>
    text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  // The pre-rendered cart page has an empty order note; put the saved one back in.
  const withNote = (html) => html.replace(/(data-cart-note[^>]*>)[\s\S]*?(<\/textarea>)/, (_, open, close) => open + escapeHTML(load().note) + close);

  const sectionsFor = (quantity, ids) => {
    const state = data.states[quantity];
    const out = {};
    ids.forEach((id) => {
      if (id === 'cart-count') out[id] = state.count;
      else if (id === 'cart-drawer') out[id] = state.drawer;
      else out[id] = withNote(state.main);
    });
    return out;
  };

  const json = (body, status = 200) =>
    new Promise((resolve) => {
      // A short delay so the theme's loading states show, as they would against Shopify.
      window.setTimeout(
        () => resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })),
        180
      );
    });

  const cartJSON = (quantity) => ({ item_count: quantity, total_price: quantity * data.unitPrice, currency: 'PLN' });

  const nativeFetch = window.fetch.bind(window);
  window.fetch = (input, init = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url, window.location.href);
    const route = url.pathname.replace(/^.*\/cart/, '/cart');

    if (route === '/cart/add.js') {
      const body = init.body instanceof FormData ? init.body : new FormData();
      const add = Math.max(1, parseInt(body.get('quantity'), 10) || 1);
      const current = read();
      if (current + add > data.max) {
        return json({ status: 422, message: 'Cart Error', description: data.addError.replace('{current}', current) }, 422);
      }
      write(current + add);
      const ids = String(body.get('sections') || '').split(',').filter(Boolean);
      return json({ id: data.variantId, quantity: current + add, sections: sectionsFor(current + add, ids) });
    }

    if (route === '/cart/change.js') {
      const body = JSON.parse(init.body || '{}');
      const quantity = Math.max(0, Number(body.quantity) || 0);
      if (quantity > data.max) {
        return json({ status: 422, message: 'Cart Error', description: data.changeError, errors: data.changeError }, 422);
      }
      write(quantity);
      return json({ ...cartJSON(quantity), sections: sectionsFor(quantity, body.sections || []) });
    }

    if (route === '/cart/update.js') {
      const body = JSON.parse(init.body || '{}');
      if (typeof body.note === 'string') save({ ...load(), note: body.note.slice(0, 500) });
      return json({ ...cartJSON(read()), note: load().note });
    }

    if (route === '/cart.js') return json(cartJSON(read()));
    return nativeFetch(input, init);
  };

  // Paint the stored cart into the static markup before the theme script starts
  // (same extraction as the theme's Cart.render).
  const fragment = (html, selector) => {
    const el = new DOMParser().parseFromString(html, 'text/html').querySelector(selector);
    return el ? el.outerHTML : '';
  };
  const paint = () => {
    const quantity = read();
    const state = data.states[quantity];
    const count = document.getElementById('CartCount');
    if (count) count.innerHTML = fragment(state.count, '[data-cart-count]');
    const drawer = document.getElementById('CartDrawerContents');
    if (drawer) drawer.innerHTML = fragment(state.drawer, '[data-cart-contents]');
    document.querySelectorAll('[data-cart-section]').forEach((el) => {
      el.innerHTML = fragment(withNote(state.main), '[data-cart-contents]');
    });
    document.querySelectorAll('[data-checkout-count]').forEach((el) => {
      el.textContent = String(quantity);
    });
    document.querySelectorAll('[data-checkout-total]').forEach((el) => {
      el.textContent = state.total;
    });
    document.querySelectorAll('[data-checkout-filled]').forEach((el) => {
      el.hidden = quantity === 0;
    });
    document.querySelectorAll('[data-checkout-empty]').forEach((el) => {
      el.hidden = quantity !== 0;
    });
  };
  window.PURRIVO_PAINT = paint;

  // Forms that would post to Shopify: checkout opens the explanation page, the contact form
  // says plainly that nothing is sent, anything else simply stays on the page.
  document.addEventListener('submit', (event) => {
    if (event.defaultPrevented) return;
    event.preventDefault();
    const form = event.target;
    if (event.submitter && event.submitter.name === 'checkout') {
      window.location.href = 'checkout.html';
      return;
    }
    if (form.querySelector('[name="form_type"][value="contact"]')) {
      let note = form.querySelector('.preview-form-note');
      if (!note) {
        note = document.createElement('p');
        note.className = 'preview-form-note';
        note.setAttribute('role', 'status');
        form.append(note);
      }
      note.textContent = 'To podgląd motywu, więc wiadomość nie została wysłana. W sklepie Shopify formularz wyśle ją na adres e-mail sklepu.';
    }
  });
})();
