/* Shared behaviours for the site shell and the training pages.
   Payments: the Nigerian checkout modal only collects contact details and calls
   ShopidyCheckout.begin (js/checkout.js) with {itemId, market:'NG', email, phone}.
   It never sends a price; the server decides amount and currency from its catalogue. */
(function () {
  /* ── Learn menu: close on outside click and on Escape ── */
  var menus = function () { return document.querySelectorAll('details.nav__menu'); };
  document.addEventListener('click', function (e) {
    menus().forEach(function (d) { if (d.open && !d.contains(e.target)) d.open = false; });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    menus().forEach(function (d) {
      if (d.open) { d.open = false; var s = d.querySelector('summary'); if (s) s.focus(); }
    });
  });

  /* ── Mobile drawer (pages that still carry their own copy keep working: same behaviour) ── */
  if (typeof window.toggleNav !== 'function') {
    window.toggleNav = function (burger) {
      var drawer = document.getElementById('nav-drawer');
      var isOpen = burger.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(isOpen));
      drawer.classList.toggle('is-open', isOpen);
      drawer.setAttribute('aria-hidden', String(!isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };
    document.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('.nav__drawer-link')) return;
      var burger = document.querySelector('.nav__burger'), drawer = document.getElementById('nav-drawer');
      if (!burger || !drawer) return;
      burger.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false');
      drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    });
  }

  /* ── Nigerian checkout modal ── */
  var modal = document.getElementById('checkout-modal');
  var form = document.getElementById('checkout-form');
  if (!modal || !form) return;                                     // pages with their own payment form (procurement) are left alone
  var emailEl = document.getElementById('checkout-email'), phoneEl = document.getElementById('checkout-phone');
  var errEl = document.getElementById('checkout-error'), planEl = document.getElementById('checkout-plan');
  var goBtn = document.getElementById('checkout-continue');
  var activeItem = null, lastFocus = null;
  var bankBtn = document.getElementById('bank-toggle'), bankPanel = document.getElementById('bank-panel');
  function bankSet(on) {
    if (!bankBtn || !bankPanel) return;
    bankPanel.hidden = !on; bankBtn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) {
      var amt = document.getElementById('bank-amount'), paid = document.getElementById('bank-paid');
      var parts = planEl.textContent.split(' \u2014 '); var priceTxt = parts.length > 1 ? parts[parts.length - 1] : '';
      amt.textContent = priceTxt || 'the course fee';
      var num = (window.ShopidyWA && window.ShopidyWA.NUMBER) || '2348168784078';
      paid.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent("Hi SHOPIDY! I've paid by bank transfer for " + planEl.textContent.trim() + '. Please confirm my payment.');
    }
  }
  if (bankBtn) bankBtn.addEventListener('click', function () { bankSet(bankPanel.hidden); });

  function open(btn) {
    var card = btn.closest('[data-item]');
    if (!card) return;
    activeItem = card.getAttribute('data-item');
    var priceEl = card.querySelector('[data-price]');
    planEl.textContent = (card.getAttribute('data-plan') || '') + (priceEl ? ' — ' + priceEl.textContent.trim() : '');   // display only
    emailEl.value = ''; phoneEl.value = ''; errEl.style.display = 'none'; bankSet(false);
    lastFocus = btn;
    modal.classList.add('is-open'); document.body.style.overflow = 'hidden';
    setTimeout(function () { if (document.activeElement !== phoneEl) emailEl.focus(); }, 30);
  }
  function close() {
    modal.classList.remove('is-open'); document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-buy]');
    if (b) { e.preventDefault(); open(b); return; }
    if (e.target === modal || (e.target.closest && e.target.closest('[data-close-checkout]'))) close();
  });
  document.addEventListener('keydown', function (e) {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;                                   // keep focus inside the dialog
    var f = modal.querySelectorAll('input, button:not([disabled])');
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = emailEl.value.trim(), phone = phoneEl.value.trim();
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && phone.replace(/\D/g, '').length >= 10;
    if (!ok) { errEl.textContent = window.ShopidyCheckout.defaultError; errEl.style.display = 'block'; return; }
    errEl.style.display = 'none';
    window.ShopidyCheckout.begin({ itemId: activeItem, market: 'NG', email: email, phone: phone }, { button: goBtn, errorEl: errEl });
  });
})();

/* Sticky phone bar: appears after the first screen */
(function () {
  var bar = document.querySelector('.mbar');
  if (!bar) return;
  function upd() { bar.classList.toggle('is-on', (window.scrollY || 0) > 420); }
  window.addEventListener('scroll', upd, { passive: true }); upd();
})();

/* Tap-to-play screen recordings */
(function () {
  document.querySelectorAll('[data-clip]').forEach(function (btn) {
    var v = btn.querySelector('video');
    if (!v) return;
    btn.addEventListener('click', function () {
      if (v.paused) { v.play(); btn.classList.add('is-playing'); } else { v.pause(); btn.classList.remove('is-playing'); }
    });
  });
})();