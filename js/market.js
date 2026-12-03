/* Market selector (Nigeria / International).
   The initial market is set before first paint by the inline script in
   partials/head-theme.html (stored choice, else inferred from the time zone,
   else International). This file handles the switch itself. A visitor's manual
   choice is remembered in localStorage; storage access is wrapped in
   try/catch because it can throw (private mode, blocked site data). */
(function () {
  var KEY = 'shopidy-market';
  var root = document.documentElement;

  function valid(v) { return v === 'NG' || v === 'INTL'; }
  function current() { var m = root.getAttribute('data-market'); return valid(m) ? m : 'INTL'; }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function render() {
    var m = current();
    document.querySelectorAll('[data-market-set]').forEach(function (b) {
      var on = b.getAttribute('data-market-set') === m;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
  }

  function set(m, persist) {
    if (!valid(m)) return;
    root.setAttribute('data-market', m);
    root.setAttribute('data-market-source', persist ? 'chosen' : root.getAttribute('data-market-source') || 'chosen');
    if (persist) save(m);
    render();
    document.dispatchEvent(new CustomEvent('shopidy:market', { detail: { market: m } }));
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-market-set]');
    if (b) set(b.getAttribute('data-market-set'), true);
  });

  // Radio-group keyboard support: arrows move and select.
  document.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('[data-market-set]');
    if (!b || !/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return;
    e.preventDefault();
    var next = b.getAttribute('data-market-set') === 'NG' ? 'INTL' : 'NG';
    set(next, true);
    var group = b.closest('[role="radiogroup"]');
    var target = group && group.querySelector('[data-market-set="' + next + '"]');
    if (target) target.focus();
  });

  // Keep several open tabs in step.
  window.addEventListener('storage', function (e) {
    if (e.key === KEY && valid(e.newValue)) set(e.newValue, false);
  });

  // First visit: when the market was only guessed, ask once, without blocking the page.
  function banner() {
    if (!document.body || !document.createElement) return;
    if (root.getAttribute('data-market-source') !== 'inferred') return;
    try { if (sessionStorage.getItem('shopidy-market-prompted')) return; } catch (e) {}
    var bar = document.createElement('div');
    bar.className = 'mkt-prompt';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Choose your location');
    bar.innerHTML = '<p class="mkt-prompt__q"><strong>Where are you based?</strong> <span>We\u2019ll show the right prices.</span></p>' +
      '<div class="mkt-prompt__btns">' +
      '<button type="button" class="btn btn--primary btn--sm" data-pick="NG">Africa</button>' +
      '<button type="button" class="btn btn--ghost btn--sm" data-pick="INTL">Outside Africa (including Africans living abroad)</button>' +
      '</div>';
    function close() {
      try { sessionStorage.setItem('shopidy-market-prompted', '1'); } catch (e) {}
      if (bar.parentNode) bar.parentNode.removeChild(bar);
    }
    bar.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-pick]');
      if (!b) return;
      set(b.getAttribute('data-pick'), true);
      close();
    });
    document.body.appendChild(bar);
  }
  banner();

  window.ShopidyMarket = { get: current, set: function (m) { set(m, true); } };
  render();
})();