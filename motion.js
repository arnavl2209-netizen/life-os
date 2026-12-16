/* Life OS — shared page motion system */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var style = document.createElement('style');
  style.id = 'lifeos-motion-styles';
  style.textContent = [
    '.lifeos-motion-enter{animation:lifeosPageEnter 520ms cubic-bezier(.22,.72,.2,1) both!important;will-change:opacity,transform}',
    '@keyframes lifeosPageEnter{from{opacity:0;transform:translate3d(0,14px,0) scale(.995)}to{opacity:1;transform:translate3d(0,0,0) scale(1)}}',
    '.lifeos-nav-overlay{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;pointer-events:none;opacity:0;background:radial-gradient(circle at center,rgba(201,168,76,.10),rgba(6,6,6,.98) 48%,#060606 100%);transition:opacity 280ms cubic-bezier(.22,.72,.2,1)}',
    '.lifeos-nav-overlay.is-active{opacity:1}',
    '.lifeos-nav-bolt{color:#e8c96a;font:800 2.6rem/1 Inter,sans-serif;text-shadow:0 0 18px rgba(201,168,76,.55),0 0 48px rgba(201,168,76,.3);animation:lifeosBoltArrive 460ms cubic-bezier(.16,1,.3,1) both}',
    '@keyframes lifeosBoltArrive{0%{opacity:0;transform:scale(.58) translateY(8px);filter:blur(7px)}58%{opacity:1;transform:scale(1.18) translateY(-1px);filter:blur(0)}100%{opacity:1;transform:scale(1) translateY(0)}}',
    'body.lifeos-navigating .os-shell,body.lifeos-navigating .app-shell,body.lifeos-navigating .container{opacity:0!important;transform:translate3d(0,7px,0) scale(.995)!important;transition:opacity 220ms ease,transform 220ms cubic-bezier(.22,.72,.2,1)!important}',
    '@media(prefers-reduced-motion:reduce){.lifeos-motion-enter{animation:none!important}.lifeos-nav-overlay,.lifeos-nav-bolt{transition:none!important;animation:none!important}body.lifeos-navigating .os-shell,body.lifeos-navigating .app-shell,body.lifeos-navigating .container{transition:none!important}}'
  ].join('\n');
  document.head.appendChild(style);
  var pageRoot = document.querySelector('.os-shell, .app-shell');
  if (pageRoot && !reduceMotion) requestAnimationFrame(function(){ pageRoot.classList.add('lifeos-motion-enter'); });
  var navigating = false;

  // A page restored from the browser back-forward cache keeps its old DOM.
  // Clear any transition overlay/state so it cannot cover the restored page.
  function resetNavigationState() {
    navigating = false;
    document.body.classList.remove('lifeos-navigating');
    document.querySelectorAll('.lifeos-nav-overlay').forEach(function(overlay) {
      overlay.remove();
    });
  }
  window.addEventListener('pageshow', resetNavigationState);
  window.addEventListener('pagehide', function(event) {
    if (event.persisted) resetNavigationState();
  });
  var featurePath = new RegExp('/life-os/(?:Study-tracker|Journal-tracker|JEE-tracker|Habit-Tracker|Analytics|Pomodoro|Expense-Tracker|Flashcards)(?:/|$)', 'i');
  var homePath = new RegExp('/life-os/(?:index\.html)?$', 'i');
  document.addEventListener('click', function(event) {
    if(event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if(!link || link.hasAttribute('download') || (link.target && link.target.toLowerCase() !== '_self')) return;
    var destination;
    try { destination = new URL(link.href, window.location.href); } catch(error) { return; }
    if(destination.origin !== window.location.origin || !(featurePath.test(destination.pathname) || homePath.test(destination.pathname))) return;
    // Returning home must never wait behind a transition overlay. Older tool pages
    // still contain legacy exit handlers; capture-phase navigation bypasses them.
    if(homePath.test(destination.pathname)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if(navigating) return;
      navigating = true;
      // Tell the homepage to bypass its intro splash on this return navigation.
      try { sessionStorage.setItem('lifeos_returning_home', '1'); } catch (error) {}
      window.location.assign(destination.href);
      return;
    }
    if(reduceMotion) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if(navigating) return;
    navigating = true;
    var overlay = document.createElement('div');
    overlay.className = 'lifeos-nav-overlay';
    overlay.setAttribute('aria-hidden','true');
    overlay.innerHTML = '<span class="lifeos-nav-bolt">⚡</span>';
    document.body.appendChild(overlay);
    requestAnimationFrame(function(){ overlay.classList.add('is-active'); document.body.classList.add('lifeos-navigating'); });
    window.setTimeout(function(){ window.location.assign(destination.href); }, 290);
  }, true);
})();