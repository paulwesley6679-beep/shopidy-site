/* Light 3D tilt for the home hero photo. Only for fine pointers, and off when
   the visitor prefers reduced motion. Nothing here is needed for the page to work. */
(function () {
  var el = document.querySelector('[data-tilt]');
  if (!el || !window.matchMedia) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var inner = el.querySelector('.hero__tilt');
  if (!inner) return;
  var raf = 0;
  el.addEventListener('pointermove', function (e) {
    var r = el.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width - 0.5;
    var y = (e.clientY - r.top) / r.height - 0.5;
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () {
      inner.style.transform = 'rotateY(' + (x * 12).toFixed(2) + 'deg) rotateX(' + (-y * 10).toFixed(2) + 'deg)';
    });
  });
  el.addEventListener('pointerleave', function () { inner.style.transform = ''; });
})();

/* Scroll-in for lists, steps and price cards. Content stays visible if this does not run. */
(function () {
  if (!('IntersectionObserver' in window) || !window.matchMedia) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var sel = '.mods li, .how li, .fmt-card, .pick__item, .incl__box, .fit__col, .tfaq details, .offer, .steps';
  var els = document.querySelectorAll(sel);
  if (!els.length) return;
  document.documentElement.classList.add('mo');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  var groups = new Map();
  els.forEach(function (el) {
    var parent = el.parentElement, n = groups.get(parent) || 0;
    groups.set(parent, n + 1);
    el.style.setProperty('--d', Math.min(n, 5) * 80 + 'ms');
    io.observe(el);
  });
})();