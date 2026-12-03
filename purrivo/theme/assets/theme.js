/* PURRIVO theme – progressive enhancement. No dependencies.
 * Cart: Shopify Cart AJAX API (/cart/add.js, /cart/change.js) + Section Rendering API
 * (bundled `sections` param) so the drawer, the cart page and the header count are
 * re-rendered by Liquid – prices and totals always come from Shopify, never from JS math.
 */
(() => {
  'use strict';

  const P = window.Purrivo || { routes: {}, strings: {} };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const announce = (message) => {
    const region = document.getElementById('LiveRegion');
    if (!region || !message) return;
    region.textContent = '';
    window.setTimeout(() => {
      region.textContent = message;
    }, 60);
  };

  const parseHTML = (html) => new DOMParser().parseFromString(html, 'text/html');

  /* ---------- Dialog drawers ---------- */
  // Each close gets a token; reopening (or a second close) invalidates pending finishers,
  // so a late timer or animationend can never shut a drawer that was opened again.
  const closeTokens = new WeakMap();

  const openDialog = (dialog) => {
    if (!dialog) return;
    closeTokens.delete(dialog);
    dialog.classList.remove('is-closing');
    if (!dialog.open) dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
  };

  const closeDialog = (dialog) => {
    if (!dialog || !dialog.open || closeTokens.has(dialog)) return;
    const token = {};
    closeTokens.set(dialog, token);
    const finish = () => {
      if (closeTokens.get(dialog) !== token) return;
      closeTokens.delete(dialog);
      dialog.classList.remove('is-closing');
      dialog.close();
      document.documentElement.style.overflow = '';
    };
    if (reduceMotion.matches) return finish();
    dialog.classList.add('is-closing');
    const onEnd = (event) => {
      if (event.target !== dialog) return;
      dialog.removeEventListener('animationend', onEnd);
      finish();
    };
    dialog.addEventListener('animationend', onEnd);
    window.setTimeout(() => {
      dialog.removeEventListener('animationend', onEnd);
      finish();
    }, 400);
  };

  const wireDialog = (dialog) => {
    if (!dialog) return;
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog || event.target.closest('[data-drawer-close]')) closeDialog(dialog);
    });
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeDialog(dialog);
    });
  };

  class MenuDrawer extends HTMLElement {
    connectedCallback() {
      this.dialog = this.querySelector('dialog');
      wireDialog(this.dialog);
      document.querySelectorAll('[data-menu-open]').forEach((button) => {
        button.addEventListener('click', () => openDialog(this.dialog));
      });
      this.dialog.addEventListener('click', (event) => {
        if (event.target.closest('a[href]')) closeDialog(this.dialog);
      });
    }
  }

  class CartDrawer extends HTMLElement {
    connectedCallback() {
      this.dialog = this.querySelector('dialog');
      wireDialog(this.dialog);
      document.addEventListener('click', (event) => {
        const trigger = event.target.closest('[data-cart-open]');
        if (!trigger || event.metaKey || event.ctrlKey) return;
        event.preventDefault();
        this.open();
      });
    }

    open() {
      openDialog(this.dialog);
      const title = this.dialog.querySelector('#CartDrawerTitle');
      if (title) {
        title.setAttribute('tabindex', '-1');
        title.focus({ preventScroll: true });
      }
    }

    close() {
      closeDialog(this.dialog);
    }
  }

  /* ---------- Sticky header ---------- */
  class StickyHeader extends HTMLElement {
    connectedCallback() {
      const onScroll = () => this.classList.toggle('is-scrolled', window.scrollY > 8);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
  }

  /* ---------- Announcement bar ---------- */
  class AnnouncementBar extends HTMLElement {
    connectedCallback() {
      this.messages = [...this.querySelectorAll('.announcement__message')];
      if (this.messages.length < 2 || reduceMotion.matches) return;
      this.index = 0;
      const interval = Number(this.dataset.interval) || 5000;
      this.timer = window.setInterval(() => this.next(), interval);
      this.addEventListener('mouseenter', () => window.clearInterval(this.timer));
      this.addEventListener('mouseleave', () => {
        this.timer = window.setInterval(() => this.next(), interval);
      });
    }

    next() {
      this.messages[this.index].hidden = true;
      this.index = (this.index + 1) % this.messages.length;
      this.messages[this.index].hidden = false;
    }

    disconnectedCallback() {
      window.clearInterval(this.timer);
    }
  }

  /* ---------- Quantity stepper ---------- */
  class QuantityInput extends HTMLElement {
    connectedCallback() {
      this.input = this.querySelector('input');
      this.querySelectorAll('button').forEach((button) => {
        button.addEventListener('click', () => {
          const previous = this.input.value;
          if (button.name === 'plus') this.input.stepUp();
          else this.input.stepDown();
          if (previous !== this.input.value) {
            this.input.dispatchEvent(new Event('change', { bubbles: true }));
          }
        });
      });
      this.input.addEventListener('focus', () => this.input.select());
    }
  }

  /* ---------- Cart (drawer + page) ---------- */
  const Cart = {
    sectionIds() {
      const ids = ['cart-count'];
      if (document.getElementById('CartDrawer')) ids.push('cart-drawer');
      document.querySelectorAll('[data-cart-section]').forEach((el) => ids.push(el.dataset.cartSection));
      return ids;
    },

    render(sections) {
      if (!sections) return;
      if (sections['cart-count']) {
        const fresh = parseHTML(sections['cart-count']).querySelector('[data-cart-count]');
        const target = document.getElementById('CartCount');
        if (fresh && target) target.innerHTML = fresh.outerHTML;
      }
      if (sections['cart-drawer']) {
        const fresh = parseHTML(sections['cart-drawer']).querySelector('[data-cart-contents]');
        const target = document.getElementById('CartDrawerContents');
        if (fresh && target) target.innerHTML = fresh.outerHTML;
      }
      document.querySelectorAll('[data-cart-section]').forEach((el) => {
        const html = sections[el.dataset.cartSection];
        if (!html) return;
        const fresh = parseHTML(html).querySelector('[data-cart-contents]');
        if (fresh) el.innerHTML = fresh.outerHTML;
      });
    },

    async change(line, quantity, container) {
      const lineEl = container.querySelector(`[data-line="${line}"]`);
      lineEl?.classList.add('is-loading');
      const context = container.dataset.context;
      try {
        const response = await fetch(`${P.routes.cartChange}.js`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            line,
            quantity,
            sections: Cart.sectionIds(),
            sections_url: window.location.pathname,
          }),
        });
        const state = await response.json();
        if (!response.ok || state.errors || state.status) {
          throw new Error(state.errors || state.description || state.message || P.strings.error);
        }
        Cart.render(state.sections);
        announce(quantity === 0 ? P.strings.itemRemoved : P.strings.quantityUpdated);
        Cart.restoreFocus(context, line);
      } catch (error) {
        lineEl?.classList.remove('is-loading');
        const message = lineEl?.querySelector('.cart-line__error');
        if (message) {
          message.textContent = error.message || P.strings.error;
          message.hidden = false;
        }
        announce(error.message || P.strings.error);
      }
    },

    restoreFocus(context, line) {
      const container = document.querySelector(`[data-cart-contents][data-context="${context}"]`);
      if (!container) return;
      const input = container.querySelector(`[data-line="${line}"] .quantity__input`);
      if (input) return input.focus({ preventScroll: true });
      const fallback = container.querySelector('.quantity__input, .cart__empty a');
      fallback?.focus({ preventScroll: true });
    },

    // Order note (cart.note): saved on change so a quantity re-render keeps it,
    // and sent again with the form when the customer goes to checkout.
    async saveNote(textarea) {
      try {
        const response = await fetch(`${P.routes.cartUpdate}.js`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ note: textarea.value }),
        });
        if (!response.ok) throw new Error();
        announce(P.strings.noteSaved);
      } catch {
        announce(P.strings.error);
      }
    },

    init() {
      let timer;
      document.addEventListener('change', (event) => {
        if (event.target.matches('[data-cart-note]')) Cart.saveNote(event.target);
      });
      document.addEventListener('change', (event) => {
        const input = event.target.closest('[data-cart-contents] .quantity__input');
        if (!input) return;
        const container = input.closest('[data-cart-contents]');
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          const quantity = Math.max(0, parseInt(input.value, 10) || 0);
          Cart.change(Number(input.dataset.line), quantity, container);
        }, 350);
      });
      document.addEventListener('click', (event) => {
        const remove = event.target.closest('[data-remove-line]');
        if (!remove) return;
        event.preventDefault();
        Cart.change(Number(remove.dataset.removeLine), 0, remove.closest('[data-cart-contents]'));
      });
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && event.target.matches('[data-cart-contents] .quantity__input')) {
          event.preventDefault();
          event.target.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
    },
  };

  /* ---------- Product form ---------- */
  class ProductForm extends HTMLElement {
    connectedCallback() {
      this.form = this.querySelector('form');
      this.error = this.querySelector('[data-form-error]');
      this.form.addEventListener('submit', (event) => this.onSubmit(event));
    }

    buttons() {
      return [...document.querySelectorAll(`[data-add-button]`)].filter(
        (button) => button.form === this.form || this.form.contains(button)
      );
    }

    setLoading(loading) {
      this.buttons().forEach((button) => {
        button.classList.toggle('is-loading', loading);
        button.setAttribute('aria-busy', String(loading));
        if (loading) button.disabled = true;
        else button.disabled = button.dataset.unavailable === 'true';
      });
    }

    async onSubmit(event) {
      event.preventDefault();
      if (this.buttons().some((button) => button.getAttribute('aria-busy') === 'true')) return;
      this.error.hidden = true;
      this.setLoading(true);

      const body = new FormData(this.form);
      const sections = Cart.sectionIds();
      body.append('sections', sections.join(','));
      body.append('sections_url', window.location.pathname);

      try {
        const response = await fetch(`${P.routes.cartAdd}.js`, {
          method: 'POST',
          headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
          body,
        });
        const data = await response.json();
        if (!response.ok || data.status) {
          throw new Error(data.description || data.message || P.strings.error);
        }
        if (P.cartType !== 'drawer' || !document.getElementById('CartDrawer')) {
          window.location.href = P.routes.cart;
          return;
        }
        Cart.render(data.sections);
        announce(P.strings.added);
        document.querySelector('cart-drawer')?.open();
      } catch (error) {
        this.error.textContent = error.message || P.strings.error;
        this.error.hidden = false;
        announce(this.error.textContent);
      } finally {
        this.setLoading(false);
      }
    }
  }

  /* ---------- Variant picker ---------- */
  class VariantPicker extends HTMLElement {
    connectedCallback() {
      try {
        this.variants = JSON.parse(this.querySelector('[data-variants]').textContent);
      } catch {
        this.variants = [];
      }
      this.form = document.getElementById(this.dataset.form);
      this.addEventListener('change', () => this.onChange());
      this.markAvailability();
    }

    selected() {
      return [...this.querySelectorAll('fieldset')].map(
        (fieldset) => fieldset.querySelector('input:checked')?.value
      );
    }

    markAvailability() {
      const selected = this.selected();
      this.querySelectorAll('.option__input').forEach((input) => {
        const position = Number(input.dataset.position) - 1;
        const candidate = [...selected];
        candidate[position] = input.value;
        const match = this.variants.find((variant) =>
          variant.options.every((value, index) => value === candidate[index])
        );
        input.classList.toggle('is-unavailable', !match || !match.available);
      });
    }

    onChange() {
      const selected = this.selected();
      this.querySelectorAll('[data-option-value]').forEach((el) => {
        el.textContent = selected[Number(el.dataset.optionValue) - 1] || '';
      });
      const variant = this.variants.find((candidate) =>
        candidate.options.every((value, index) => value === selected[index])
      );
      this.markAvailability();
      this.update(variant);
    }

    update(variant) {
      const idInput = this.form?.querySelector('[data-variant-id]');
      const available = Boolean(variant && variant.available);
      if (idInput && variant) idInput.value = variant.id;

      document.querySelectorAll('[data-add-button]').forEach((button) => {
        if (button.form !== this.form && !this.form?.contains(button)) return;
        button.dataset.unavailable = String(!available);
        button.disabled = !available;
        const label = button.querySelector('[data-add-label]');
        if (label) {
          label.textContent = !variant
            ? P.strings.unavailable
            : available
              ? P.strings.addToCart
              : P.strings.soldOut;
        }
      });

      if (!variant) return;
      const priceHTML = variant.compare
        ? `<div class="price price--sale" data-price><span class="visually-hidden">${P.strings.salePrice}</span><span class="price__current">${variant.price}</span><span class="visually-hidden">${P.strings.regularPrice}</span><s class="price__compare">${variant.compare}</s></div>`
        : `<div class="price" data-price><span class="price__current">${variant.price}</span></div>`;
      const price = document.getElementById(`Price-${this.dataset.section}`);
      if (price) price.innerHTML = priceHTML;
      const barPrice = document.querySelector('[data-buy-bar-price]');
      if (barPrice) barPrice.innerHTML = priceHTML;

      const url = new URL(window.location.href);
      url.searchParams.set('variant', variant.id);
      window.history.replaceState({}, '', url.toString());

      if (variant.media) document.querySelector('product-gallery')?.show(variant.media);
    }
  }

  /* ---------- Product gallery ---------- */
  class ProductGallery extends HTMLElement {
    connectedCallback() {
      this.track = this.querySelector('[data-gallery-slides]');
      this.thumbs = [...this.querySelectorAll('.gallery__thumb')];
      this.thumbs.forEach((thumb) => {
        thumb.addEventListener('click', () => this.show(thumb.dataset.mediaId));
      });
      if (!this.thumbs.length || !('IntersectionObserver' in window)) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) this.setCurrent(entry.target.dataset.mediaId);
          });
        },
        { root: this.track, threshold: 0.6 }
      );
      this.track.querySelectorAll('.gallery__slide').forEach((slide) => observer.observe(slide));
    }

    setCurrent(mediaId) {
      this.thumbs.forEach((thumb) => {
        thumb.setAttribute('aria-current', String(thumb.dataset.mediaId === String(mediaId)));
      });
    }

    show(mediaId) {
      const slide = this.track.querySelector(`[data-media-id="${mediaId}"]`);
      if (!slide) return;
      this.track.scrollTo({
        left: slide.offsetLeft - this.track.offsetLeft,
        behavior: reduceMotion.matches ? 'auto' : 'smooth',
      });
      this.setCurrent(mediaId);
    }
  }

  /* ---------- Sticky buy bar ---------- */
  class StickyBuyBar extends HTMLElement {
    connectedCallback() {
      const form = document.getElementById(this.dataset.form);
      const anchor = form?.querySelector('[data-add-button]');
      if (!anchor || !('IntersectionObserver' in window)) return;
      this.hidden = false;
      this.setVisible(false);
      const footer = document.querySelector('.footer');
      let pastButton = false;
      let footerVisible = false;
      const sync = () => this.setVisible(pastButton && !footerVisible);
      // IntersectionObserver only fires on crossings, so a jump from below the fold straight
      // past the button (anchor link, fast fling) would be missed. A rAF-throttled scroll check
      // reads one rect per frame at most.
      let frame = 0;
      const check = () => {
        frame = 0;
        pastButton = anchor.getBoundingClientRect().bottom < 0;
        sync();
      };
      window.addEventListener('scroll', () => {
        if (!frame) frame = window.requestAnimationFrame(check);
      }, { passive: true });
      check();
      if (footer) {
        new IntersectionObserver((entries) => {
          footerVisible = entries[entries.length - 1].isIntersecting;
          sync();
        }).observe(footer);
      }
    }

    setVisible(visible) {
      this.classList.toggle('is-visible', visible);
      this.inert = !visible;
      this.setAttribute('aria-hidden', String(!visible));
    }
  }

  const define = (name, element) => {
    if (!customElements.get(name)) customElements.define(name, element);
  };

  define('menu-drawer', MenuDrawer);
  define('cart-drawer', CartDrawer);
  define('sticky-header', StickyHeader);
  define('announcement-bar', AnnouncementBar);
  define('quantity-input', QuantityInput);
  define('product-form', ProductForm);
  define('variant-picker', VariantPicker);
  define('product-gallery', ProductGallery);
  define('sticky-buy-bar', StickyBuyBar);
  Cart.init();
})();
