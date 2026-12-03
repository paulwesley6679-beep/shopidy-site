/* Theme toggle. The initial theme is applied before first paint by the
   inline script in partials/head-theme.html; this file only handles the
   toggle button and OS-preference changes. Storage access is wrapped in
   try/catch because it can throw (private mode, blocked site data). */
(function () {
  var KEY = 'shopidy-theme';
  var root = document.documentElement;

  function stored() {
    try { var v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : null; }
    catch (e) { return null; }
  }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function osTheme() {
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function current() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }

  function apply(t) {
    root.setAttribute('data-theme', t);
    var dark = t === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(dark));
      b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    });
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-theme-toggle]');
    if (!btn) return;
    var next = current() === 'dark' ? 'light' : 'dark';
    apply(next);
    save(next);
  });

  // Follow the OS only while the visitor has not made an explicit choice.
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    var onChange = function () { if (!stored()) apply(osTheme()); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  apply(current());
  // Enable colour transitions only after first paint (avoids a flash).
  requestAnimationFrame(function () { root.classList.add('theme-ready'); });
})();