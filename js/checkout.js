/* SHOPIDY checkout: ORIGINAL payment flow, unchanged in behaviour.
   Opens the Paystack popup with the amount taken from the table below, exactly like the original pages did
   (the price is decided in the browser, and the existing webhook records the order).
   The pages only call ShopidyCheckout.begin({itemId, email, phone}, {button, errorEl}).
   To change a price, change it here AND on the page (keep both the same). */
(function () {
  var CFG = window.SHOPIDY_CONFIG || {};
  var WA = CFG.whatsapp || '2348168784078';
  var DEFAULT_ERR = 'Please enter a valid email and phone number.';

  var ITEMS = {
    '1688-group':             { plan: '1688 Group Class',            amount: 15000, tag: '1688' },
    '1688-personal':          { plan: '1688 Private Class',          amount: 30000, tag: '1688' },
    'pinduoduo-group':        { plan: 'Pinduoduo Group Class',       amount: 10000, tag: 'PDD' },
    'pinduoduo-personal':     { plan: 'Pinduoduo Private Class',     amount: 20000, tag: 'PDD' },
    'gadget-group':           { plan: 'Gadget Importation Group Class',   amount: 20000, tag: 'GADGET' },
    'gadget-personal':        { plan: 'Gadget Importation Private Class', amount: 50000, tag: 'GADGET' },
    'procurement-commitment': { plan: 'Procurement Commitment Fee',  amount: 10000, tag: 'PROC', service: true },
    'procurement-commitment-africa': { plan: 'Procurement Commitment Fee (other African countries)', amount: 10000, tag: 'PROC', service: true },
    'hair-group':             { plan: 'Hair Importation Group Class',   amount: 25000, tag: 'HAIR' },
    'hair-personal':          { plan: 'Hair Importation Private Class', amount: 60000, tag: 'HAIR' },
    'shein-group':            { plan: 'SHEIN Bale and Bangladesh Group Class',   amount: 25000, tag: 'SHEIN' },
    'shein-personal':         { plan: 'SHEIN Bale and Bangladesh Private Class', amount: 60000, tag: 'SHEIN' }
  };

  function naira(n) { return '₦' + Number(n).toLocaleString('en-NG'); }

  function showError(el, msg) { if (el) { el.textContent = msg || DEFAULT_ERR; el.style.display = 'block'; } }

  function loadPaystack(cb) {
    if (window.PaystackPop) return cb();
    var s = document.createElement('script');
    s.src = 'https://js.paystack.co/v1/inline.js'; s.onload = function () { cb(); };
    s.onerror = function () { cb(new Error('load')); };
    document.head.appendChild(s);
  }

  function successModal(item, ref, phone) {
    var m = document.getElementById('legacy-success');
    if (m) m.remove();
    var text = item.service
      ? 'Your ' + naira(item.amount) + ' commitment fee is confirmed (Ref: ' + ref + '). Now send Idy your product links or pictures on WhatsApp to get started.'
      : 'Your payment has been confirmed. Please message Idy on WhatsApp using the button below. She’ll confirm the next steps for accessing your class.';
    var msg = item.service
      ? "Hi SHOPIDY! I just paid the " + naira(item.amount) + " procurement commitment fee. My reference is " + ref + ". My phone is " + phone + ". I'm ready to send my product links/pictures."
      : "Hi SHOPIDY! I just paid for the " + item.plan + ". My reference is " + ref + ". Please confirm the next steps.";
    m = document.createElement('div');
    m.className = 'pay-modal is-open'; m.id = 'legacy-success';
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'legacy-success-title');
    m.innerHTML = '<div class="pay-modal__card"><div class="pay-modal__icon" aria-hidden="true">🎉</div>' +
      '<div class="pay-modal__title" id="legacy-success-title">Payment received</div>' +
      '<p class="pay-modal__body"></p>' +
      '<a target="_blank" rel="noopener noreferrer" class="btn btn--wa btn--full btn--lg" style="margin-bottom:var(--space-3)">💬 Message Idy on WhatsApp</a>' +
      '<button type="button" class="btn btn--text btn--full" style="color:var(--text-muted)">Close</button></div>';
    m.querySelector('.pay-modal__body').textContent = text;
    m.querySelector('a').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    m.querySelector('button').addEventListener('click', function () { m.remove(); document.body.style.overflow = ''; });
    document.body.appendChild(m); document.body.style.overflow = 'hidden';
  }

  window.ShopidyCheckout = {
    defaultError: DEFAULT_ERR,
    begin: function (payload, ui) {
      ui = ui || {};
      var item = ITEMS[payload && payload.itemId];
      if (!item) { showError(ui.errorEl, 'This item is not available online. Please message Idy on WhatsApp.'); return; }
      if (!CFG.paystackKey) { showError(ui.errorEl, 'Payments are not set up on this page yet. Please message Idy on WhatsApp.'); return; }
      if (ui.errorEl) ui.errorEl.style.display = 'none';
      var btn = ui.button, label = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Opening secure payment…'; }
      function reset() { if (btn) { btn.disabled = false; btn.textContent = label; } }
      loadPaystack(function (err) {
        if (err || !window.PaystackPop) { reset(); showError(ui.errorEl, 'Could not load the payment window. Check your connection and try again, or message Idy on WhatsApp.'); return; }
        var fields = [{ display_name: 'Plan', variable_name: 'plan', value: item.plan }, { display_name: 'Phone', variable_name: 'phone', value: payload.phone }];
        if (item.service) fields.push({ display_name: 'Service', variable_name: 'service', value: item.plan });
        var modal = document.getElementById('checkout-modal');
        window.PaystackPop.setup({
          key: CFG.paystackKey, email: payload.email, amount: item.amount * 100, currency: 'NGN',
          ref: 'SHOPIDY_' + item.tag + '_' + Date.now(),
          metadata: { custom_fields: fields },
          callback: function (response) { reset(); if (modal) modal.classList.remove('is-open'); successModal(item, response.reference, payload.phone); },
          onClose: function () { reset(); }
        }).openIframe();
      });
    }
  };
})();