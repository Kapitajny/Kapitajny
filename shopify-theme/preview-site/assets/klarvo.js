/* KLARVO – drobne usprawnienia interfejsu (bez zależności). */
(() => {
  const root = document.documentElement;

  /* Subtelne pojawianie się elementów podczas przewijania. */
  const initReveal = (scope = document) => {
    const items = scope.querySelectorAll('.klarvo-reveal:not(.is-visible)');
    if (!items.length) return;
    if (!root.classList.contains('klarvo-anim') || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
    );
    items.forEach((el) => observer.observe(el));
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initReveal());
  } else {
    initReveal();
  }

  /* Edytor motywu: sekcje ładowane dynamicznie. */
  document.addEventListener('shopify:section:load', (event) => initReveal(event.target));
  document.addEventListener('shopify:block:select', (event) => {
    event.target.classList.add('is-visible');
    event.target.querySelectorAll('.klarvo-reveal').forEach((el) => el.classList.add('is-visible'));
  });

  /* Galeria z podglądem pełnoekranowym (natywny <dialog>). */
  if (!customElements.get('klarvo-gallery')) {
    customElements.define(
      'klarvo-gallery',
      class KlarvoGallery extends HTMLElement {
        connectedCallback() {
          this.dialog = this.querySelector('.klarvo-lightbox');
          this.buttons = Array.from(this.querySelectorAll('.klarvo-gallery__button'));
          if (!this.dialog || typeof this.dialog.showModal !== 'function') return;
          this.stage = this.dialog.querySelector('.klarvo-lightbox__stage');
          this.caption = this.dialog.querySelector('.klarvo-lightbox__caption');
          this.index = 0;

          this.buttons.forEach((button, i) => button.addEventListener('click', () => this.open(i)));
          this.dialog.querySelector('[data-close]').addEventListener('click', () => this.dialog.close());
          this.dialog.querySelector('[data-prev]').addEventListener('click', () => this.show(this.index - 1));
          this.dialog.querySelector('[data-next]').addEventListener('click', () => this.show(this.index + 1));
          this.dialog.addEventListener('click', (event) => {
            if (event.target === this.dialog || event.target === this.stage) this.dialog.close();
          });
          this.dialog.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowLeft') this.show(this.index - 1);
            if (event.key === 'ArrowRight') this.show(this.index + 1);
          });
          this.dialog.addEventListener('close', () => {
            document.body.style.overflow = '';
            this.buttons[this.index]?.focus();
          });

          const single = this.buttons.length < 2;
          this.dialog.querySelectorAll('[data-prev], [data-next]').forEach((el) => (el.hidden = single));
        }

        open(i) {
          this.show(i);
          document.body.style.overflow = 'hidden';
          this.dialog.showModal();
        }

        show(i) {
          const count = this.buttons.length;
          if (!count) return;
          this.index = (i + count) % count;
          const button = this.buttons[this.index];
          const source = button.querySelector('img');
          if (!source) return;
          const img = document.createElement('img');
          img.src = source.currentSrc || source.src;
          if (source.srcset) {
            img.srcset = source.srcset;
            img.sizes = '100vw';
          }
          img.alt = source.alt || '';
          this.stage.replaceChildren(img);
          const figcaption = button.closest('figure')?.querySelector('figcaption');
          this.caption.textContent = figcaption ? figcaption.textContent.trim() : source.alt || '';
        }
      }
    );
  }
})();
