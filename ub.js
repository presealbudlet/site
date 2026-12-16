/* "What You May Hear" carousel — progressive enhancement.
   With no JS the track is a native scroll-snap row and each card shows both
   faces, one above the other. Here we:
   - flip cards (click/tap a card, or its "Read our answer" / "Back" button).
     The face that's turned away is `inert`, so its links and button are out
     of the tab order and hidden from assistive tech;
   - add arrows, dots and a counter that page through the cards a view at a
     time (2, or 1 on phones — set in the CSS);
   - open /#ub-3 on card 3. */
(function () {
  'use strict';

  var smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-ub]').forEach(function (root) {
    var track = root.querySelector('[data-ub-track]');
    var cards = Array.prototype.slice.call(root.querySelectorAll('[data-ub-card]'));
    var dotsEl  = root.querySelector('[data-ub-dots]');
    var counter = root.querySelector('[data-ub-count]');
    var prevBtn = root.querySelector('[data-ub-prev]');
    var nextBtn = root.querySelector('[data-ub-next]');
    if (!track || !cards.length) return;

    root.classList.add('is-enhanced');

    /* ── Flipping ─────────────────────────────────────────────── */
    function setFlipped(card, flipped, moveFocus) {
      var front = card.querySelector('[data-ub-front]');
      var back  = card.querySelector('[data-ub-back]');
      card.classList.toggle('is-flipped', flipped);
      front.inert = flipped;
      back.inert = !flipped;
      if (moveFocus) {
        var btn = (flipped ? back : front).querySelector('[data-ub-flip]');
        if (btn) btn.focus({ preventScroll: true });
      }
    }

    cards.forEach(function (card) {
      setFlipped(card, false, false);
      card.addEventListener('click', function (e) {
        if (e.target.closest('a')) return; // links on the back still work
        if (window.getSelection && String(window.getSelection())) return; // selecting text
        var viaButton = !!e.target.closest('[data-ub-flip]');
        setFlipped(card, !card.classList.contains('is-flipped'), viaButton);
      });
    });

    /* ── Paging ───────────────────────────────────────────────── */
    var per = 1;      // cards in view
    var first = 0;    // index of the first card in view
    var pages = 0;

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function step() {
      return cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
    }

    function measure() {
      per = Math.max(1, Math.round(track.clientWidth / step()));
      var n = Math.ceil(cards.length / per);
      if (n !== pages) {
        pages = n;
        dotsEl.innerHTML = '';
        for (var p = 0; p < pages; p++) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'ub-dot';
          var from = p * per + 1, to = Math.min(cards.length, from + per - 1);
          b.setAttribute('aria-label', per > 1 ? 'Cards ' + from + ' to ' + to : 'Card ' + from);
          b.addEventListener('click', goPage.bind(null, p));
          dotsEl.appendChild(b);
        }
      }
    }

    function maxFirst() { return Math.max(0, cards.length - per); }

    function render() {
      var page = first >= maxFirst() ? pages - 1 : Math.floor(first / per);
      Array.prototype.forEach.call(dotsEl.children, function (d, i) {
        d.classList.toggle('is-active', i === page);
        if (i === page) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
      var last = Math.min(cards.length, first + per);
      counter.textContent = (per > 1 ? pad(first + 1) + '–' + pad(last) : pad(first + 1)) +
        ' / ' + pad(cards.length);
      prevBtn.disabled = first <= 0;
      nextBtn.disabled = first >= maxFirst();
    }

    function goTo(i, instant) {
      first = Math.max(0, Math.min(maxFirst(), i));
      track.scrollTo({ left: cards[first].offsetLeft - cards[0].offsetLeft,
                       behavior: smooth && !instant ? 'smooth' : 'auto' });
      render();
    }

    function goPage(p) { goTo(p * per); }

    function sync() {
      var i = Math.round(track.scrollLeft / step());
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) i = maxFirst();
      first = Math.max(0, Math.min(maxFirst(), i));
      render();
    }

    var ticking = false;
    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; sync(); });
    }, { passive: true });

    prevBtn.addEventListener('click', function () { goTo(first - per); });
    nextBtn.addEventListener('click', function () { goTo(first + per); });

    root.addEventListener('keydown', function (e) {
      if (e.target.closest('a, button')) return; // let controls keep their keys
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(first + per); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(first - per); }
    });

    window.addEventListener('resize', function () { measure(); sync(); });

    measure();
    var m = /^#ub-(\d+)$/.exec(window.location.hash);
    if (m && cards[+m[1] - 1]) {
      goTo(+m[1] - 1, true);
      root.scrollIntoView();
    } else {
      sync();
    }
  });
})();
