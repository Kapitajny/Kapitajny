/* Tylko podgląd statyczny: zastępuje akcje, które w Shopify obsługuje serwer (koszyk, kasa, formularz). */
(() => {
  let toast, timer;
  const say = (msg) => {
    if (!toast) { toast = document.createElement('div'); toast.className = 'pv-toast'; toast.setAttribute('role', 'status'); document.body.appendChild(toast); }
    toast.textContent = msg; toast.classList.add('is-on'); clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('is-on'), 3600);
  };
  const CART = 'Podgląd: w sklepie Shopify ten przycisk dodaje produkt do koszyka i otwiera szufladę koszyka.';
  document.addEventListener('submit', (e) => {
    const form = e.target; e.preventDefault();
    if (form.id === 'ContactForm') {
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const box = document.createElement('div');
      box.className = 'klarvo-form__status klarvo-form__status--success'; box.setAttribute('role', 'status');
      box.innerHTML = '<p>Podgląd: w sklepie wiadomość zostanie wysłana na adres e-mail sklepu.</p>';
      form.querySelector('.klarvo-form__status')?.remove(); form.prepend(box); form.reset(); return;
    }
    say(CART);
  });
  document.addEventListener('click', (e) => {
    const cart = e.target.closest('[data-pv-cart]');
    if (cart) { e.preventDefault(); say('Podgląd: w sklepie tu otwiera się natywny koszyk Shopify.'); }
    const thumb = e.target.closest('.pv-thumb');
    if (thumb) {
      const main = document.getElementById('pvMain'); const img = thumb.querySelector('img');
      main.src = thumb.dataset.src; main.width = img.width; main.alt = thumb.getAttribute('aria-label').replace('Pokaż zdjęcie: ', '');
      document.querySelectorAll('.pv-thumb').forEach((t) => t.classList.toggle('is-active', t === thumb));
    }
    const q = e.target.closest('[data-q]');
    if (q) { const i = document.getElementById('pvQty'); i.value = Math.max(1, (+i.value || 1) + +q.dataset.q); }
  });
})();
