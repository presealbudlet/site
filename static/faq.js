// FAQ behaviour:
//   1. Two tabs: the questions and the union busting narrative cards.
//      #union-busting in the URL opens the cards tab.
//   2. Open the FAQ answer a link points to (e.g. "Details" in How to Join
//      links to #faq-cost). Without this the page scrolls to the question but
//      leaves the answer closed. Works for direct visits to #faq-… URLs too.
//   3. Flip the union busting cards on click.
// Without JS, both panels show, the answers start closed and the cards show
// both faces (see the <noscript> styles in index.html).
(function () {
  // ── Tabs ──────────────────────────────────────────────────────────
  var tablist = document.querySelector('.faq-tabs');
  var tabs = tablist ? Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]')) : [];

  function panelOf(tab) { return document.getElementById(tab.getAttribute('aria-controls')); }

  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      panelOf(t).hidden = !on;
    });
    if (focus) tab.focus();
  }

  // Show the tab whose panel holds `el`, if that panel is hidden
  function revealPanelOf(el) {
    tabs.forEach(function (t) {
      var panel = panelOf(t);
      if (panel.hidden && panel.contains(el)) selectTab(t, false);
    });
  }

  if (tabs.length) {
    tablist.hidden = false;
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { selectTab(t, true); });
      t.addEventListener('keydown', function (e) {
        var next = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (next) selectTab(tabs[(i + next + tabs.length) % tabs.length], true);
      });
    });
    selectTab(tabs[0], false);
  }

  // ── Links to #faq-… answers and #union-busting ─────────────────────
  function openTarget(id) {
    var el = id && document.getElementById(id);
    if (!el) return;
    revealPanelOf(el);
    tabs.forEach(function (t) { if (panelOf(t) === el) selectTab(t, false); });
    if (el.tagName === 'DETAILS') el.open = true;
  }

  // Clicking the same link twice doesn't fire hashchange, so handle clicks.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#faq-"], a[href*="#union-busting"]');
    if (a) openTarget(decodeURIComponent(a.hash.slice(1)));
  });

  window.addEventListener('hashchange', function () {
    openTarget(decodeURIComponent(location.hash.slice(1)));
  });

  // On load: open the target, then scroll to it again. Switching tabs can
  // hide content above it after the browser has already scrolled.
  var initial = decodeURIComponent(location.hash.slice(1));
  var initialEl = initial && document.getElementById(initial);
  if (initialEl) {
    openTarget(initial);
    initialEl.scrollIntoView();
  }

  // ── Union busting cards ────────────────────────────────────────────
  // Click anywhere on a card (except a link) to flip it. The "Read our
  // answer" and back-arrow buttons do the same from the keyboard. The face
  // that's turned away is made inert so Tab skips its button and links.
  Array.prototype.forEach.call(document.querySelectorAll('.myth-card'), function (card) {
    var front = card.querySelector('.myth-card-front');
    var back = card.querySelector('.myth-card-back');

    function setFlipped(flipped, moveFocus) {
      card.classList.toggle('is-flipped', flipped);
      front.inert = flipped;
      back.inert = !flipped;
      if (moveFocus) (flipped ? back : front).querySelector('[data-flip]').focus({ preventScroll: true });
    }

    setFlipped(false, false);
    card.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      var fromButton = !!e.target.closest('[data-flip]');
      // A keyboard "click" on a button has detail 0: move focus to the
      // other face's button so keyboard users don't lose their place.
      setFlipped(!card.classList.contains('is-flipped'), fromButton && e.detail === 0);
    });
  });
})();
