/* Eggs Your Way — motion layer.
   Scroll reveals, the hero float pause, and number easing for the calculator.
   Everything here is progressive: if this file fails to load, the inline
   snippet in <head> drops the "motion" class and the page shows normally. */
(function(){
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var EYW = window.EYW = {};

  /* ---- number easing (used by the calculator) ---------------------------
     Always lands on the exact final value; the easing is display only. */
  EYW.tween = function(el, to, suffix){
    if (!el) return;
    var from = parseFloat(el.textContent);
    if (el._raf) cancelAnimationFrame(el._raf);
    if (reduce || isNaN(from) || from === to){ el.textContent = to + suffix; return; }
    var start = null, dur = 320;
    function step(t){
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = (p < 1 ? Math.round(from + (to - from) * e) : to) + suffix;
      if (p < 1) el._raf = requestAnimationFrame(step); else el._raf = null;
    }
    el._raf = requestAnimationFrame(step);
  };

  /* ---- mobile menu (runs for everyone, including reduced motion) -------- */
  var bar = document.querySelector('.bar'), btn = document.querySelector('.menu-btn');
  if (bar && btn){
    var label = btn.querySelector('.sr');
    var setOpen = function(open){
      bar.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (label) label.textContent = open ? 'Close menu' : 'Menu';
    };
    btn.addEventListener('click', function(){ setOpen(!bar.classList.contains('open')); });
    document.addEventListener('click', function(e){
      if (bar.classList.contains('open') && !bar.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && bar.classList.contains('open')){ setOpen(false); btn.focus(); }
    });
    var wide = window.matchMedia('(min-width: 901px)');
    var onWide = function(m){ if (m.matches) setOpen(false); };
    if (wide.addEventListener) wide.addEventListener('change', onWide); else if (wide.addListener) wide.addListener(onWide);
  }

  if (reduce || !('IntersectionObserver' in window)){
    root.classList.remove('motion');
    return;
  }

  /* ---- scroll reveals ----------------------------------------------------
     This list must match REVEAL in style.css. */
  var REVEAL = [
    '.head > *', '.egg-card', '.trio > .card', '.for-item', '.step',
    '.calc', '.temp', '.bar-row', '.duo > *', '.form', '.contact-lines'
  ].join(',');

  // arcs draw themselves in: normalise their length so CSS can use 1
  [].forEach.call(document.querySelectorAll('.arc path'), function(p){
    p.setAttribute('pathLength', '1');
  });

  function finish(el){
    if (el.classList.contains('rv-done')) return;
    el.classList.add('rv-done');
    el.classList.remove('rv-in');
    el.style.removeProperty('--rd');
  }

  var io = new IntersectionObserver(function(entries){
    var batch = entries.filter(function(e){ return e.isIntersecting; })
                       .map(function(e){ return e.target; });
    // reading order, so a row of cards staggers left to right
    batch.sort(function(a, b){
      var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return (ra.top - rb.top) || (ra.left - rb.left);
    });
    batch.forEach(function(el, i){
      io.unobserve(el);
      var delay = Math.min(i, 5) * 90;
      el.style.setProperty('--rd', delay + 'ms');
      el.classList.add('rv-in');
      // Clean up once the longest child motion (bars, arcs, pins) has ended,
      // so hover states take over from a settled element.
      setTimeout(function(){ finish(el); }, delay + 1600);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  [].forEach.call(document.querySelectorAll(REVEAL), function(el){ io.observe(el); });

  /* ---- touch screens: the card passing through the middle of the screen
     gets the same lift a mouse hover gives, so phones see it too ---------- */
  if (window.matchMedia('(hover: none)').matches){
    var focusIO = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ e.target.classList.toggle('in-focus', e.isIntersecting); });
    }, { rootMargin: '-38% 0px -38% 0px', threshold: 0 });
    [].forEach.call(document.querySelectorAll('.egg-card, .trio > .card, .for-item'), function(el){
      focusIO.observe(el);
    });
  }

  /* ---- pause the hero float when it's off screen ------------------------- */
  var hero = document.querySelector('.hero');
  if (hero){
    new IntersectionObserver(function(entries){
      hero.classList.toggle('is-off', !entries[0].isIntersecting);
    }).observe(hero);
  }

  EYW.ready = true;
})();
