// #43 section reveal on scroll (fade up once, above-the-fold untouched) + #52 header shadow and current-section link.
(function () {
  var header = document.querySelector('.nav');

  // #52.3 header shadow once scrolled past 8px
  if (header) {
    var shadow = function () { header.classList.toggle('scrolled', (window.scrollY || 0) > 8); };
    window.addEventListener('scroll', shadow, { passive: true });
    shadow();
  }

  // #52.4 current section link (Home / Services / Contact) for the menu underline
  if ('IntersectionObserver' in window) {
    var ids = ['home', 'services', 'contact'];
    var links = {};
    ids.forEach(function (id) { links[id] = document.querySelector('#nav-menu a[href="#' + id + '"]'); });
    var setCurrent = function (id) {
      ids.forEach(function (k) {
        if (!links[k]) return;
        var on = k === id;
        links[k].classList.toggle('is-current', on);
        if (on) links[k].setAttribute('aria-current', 'true'); else links[k].removeAttribute('aria-current');
      });
    };
    setCurrent('home');
    var cur = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setCurrent(en.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    ids.forEach(function (id) { var el = document.getElementById(id); if (el) cur.observe(el); });
  }

  // #43.2 / #72 reveal (not under reduced motion): fade up once, <=300 ms, starts 20% of the viewport before the element enters,
  // elements already passed show instantly, each element is revealed once and then unobserved. No scroll listeners, no layout reads.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;
  var els = [].slice.call(document.querySelectorAll('.head, .cat-title, .card, .quick-card, .qm-title, .trc, .hotels-head, .travel-card'));
  var vh = window.innerHeight || document.documentElement.clientHeight;
  var targets = els.filter(function (el) {
    var r = el.getBoundingClientRect();
    if (!r.width && !r.height) return false;      // not displayed at this width
    if (r.bottom <= 0) return false;               // already above the screen: shown as is
    if (r.top < vh) return false;                  // on the first screen: untouched
    el.classList.add('rv');
    return true;
  });
  var clear = function (el, ms) { setTimeout(function () { el.classList.remove('rv', 'rv-in', 'rv-now'); }, ms); };
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var el = en.target;
      if (en.isIntersecting) {
        io.unobserve(el);
        el.classList.add('rv-in');
        clear(el, 320);
      } else if (en.boundingClientRect.top < 0) {  // scrolled past before it was seen: no catching up
        io.unobserve(el);
        el.classList.add('rv-now', 'rv-in');
        clear(el, 40);
      }
    });
  }, { rootMargin: '0px 0px 20% 0px', threshold: 0 });
  targets.forEach(function (el) { io.observe(el); });
})();
