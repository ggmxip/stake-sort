const host = window.location.hostname;

// Inject CSS safely once head is available
function injectCSS() {
  try {
    if (document.head) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = chrome.runtime.getURL('styles.css');
      document.head.appendChild(link);
    }
  } catch(e) {}
}
injectCSS();
// Retry if head wasn't ready
if (!document.head) {
  const headObserver = new MutationObserver(() => {
    if (document.head) {
      injectCSS();
      headObserver.disconnect();
    }
  });
  headObserver.observe(document.documentElement, { childList: true, subtree: true });
}

function sportsUrl() {
  return 'https://' + host + '/sports/';
}

const casinoPathPatterns = [
  '/casino', '/games/', '/originals/', '/slots/', '/limbo/', '/mines/', '/casino/home'
];

const casinoTextTerms = ['Casino', 'Slots', 'Live Casino', 'Limbo', 'Mines', 'Roulette', 'Blackjack', 'Baccarat'];

function isCasinoPath(path) {
  for (let i = 0; i < casinoPathPatterns.length; i++) {
    if (path.includes(casinoPathPatterns[i])) return true;
  }
  return false;
}

function isCasinoEl(el) {
  const tag = el.tagName;
  if ((tag === 'A' || tag === 'BUTTON') && el.href) {
    for (let i = 0; i < casinoPathPatterns.length; i++) {
      if (el.href.toLowerCase().includes(casinoPathPatterns[i])) return true;
    }
  }
  const text = el.textContent || '';
  for (let i = 0; i < casinoTextTerms.length; i++) {
    if (text.includes(casinoTextTerms[i])) return true;
  }
  return false;
}

// Remove casino elements from DOM entirely
function purgeCasinoElements() {
  const selectors = [
    'a[href*="/casino"]',
    'a[href*="/games/"]',
    'a[href*="/originals/"]',
    'a[href*="/slots/"]',
    'a[href*="/limbo/"]',
    'a[href*="/mines/"]',
    'a[aria-label*="Casino"]',
    'a[aria-label*="Slots"]',
    'a[aria-label*="Limbo"]',
    'a[aria-label*="Mines"]',
    '[data-cy*="casino"]',
    '[data-testid*="casino"]'
  ].join(',');

  const els = document.querySelectorAll(selectors);
  let count = 0;
  for (let i = 0; i < els.length; i++) {
    const el = els[i];
    if (!el.hasAttribute('data-cb-removed') && isCasinoEl(el)) {
      el.setAttribute('data-cb-removed', '1');
      el.remove();
      count++;
    }
  }
  return count;
}

// Redirect if on casino page
function emergencyRedirect() {
  if (isCasinoPath(window.location.pathname)) {
    window.location.replace(sportsUrl());
    return true;
  }
  return false;
}

// Intercept ALL clicks on casino links at capture phase
function interceptCasino(e) {
  let target = e.target;
  while (target && target !== document.body) {
    if ((target.tagName === 'A' || target.tagName === 'BUTTON') && isCasinoEl(target)) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      window.location.replace(sportsUrl());
      return;
    }
    target = target.parentElement;
  }
}

document.addEventListener('mousedown', interceptCasino, true);
document.addEventListener('click', interceptCasino, true);
document.addEventListener('pointerdown', interceptCasino, true);
document.addEventListener('touchstart', interceptCasino, { capture: true, passive: false });

// Intercept keyboard navigation (Enter/Space on focused casino links)
document.addEventListener('keydown', function(e) {
  if (e.key === 'Enter' || e.key === ' ') {
    let target = e.target;
    while (target && target !== document.body) {
      if ((target.tagName === 'A' || target.tagName === 'BUTTON') && isCasinoEl(target)) {
        e.preventDefault();
        e.stopPropagation();
        window.location.replace(sportsUrl());
        return;
      }
      target = target.parentElement;
    }
  }
}, true);

// Patch history API
const origPush = history.pushState;
const origReplace = history.replaceState;
history.pushState = function() { origPush.apply(this, arguments); setTimeout(emergencyRedirect, 0); };
history.replaceState = function() { origReplace.apply(this, arguments); setTimeout(emergencyRedirect, 0); };
window.addEventListener('popstate', function() { setTimeout(emergencyRedirect, 0); });

// MutationObserver for dynamically added casino elements
const observer = new MutationObserver(function() {
  emergencyRedirect();
  purgeCasinoElements();
});
observer.observe(document.documentElement, { childList: true, subtree: true });

// High-frequency interval
setInterval(function() {
  emergencyRedirect();
  purgeCasinoElements();
}, 25);

// Visibility change
document.addEventListener('visibilitychange', function() {
  if (!document.hidden) {
    emergencyRedirect();
    purgeCasinoElements();
  }
});

// Initial purge
emergencyRedirect();
purgeCasinoElements();
