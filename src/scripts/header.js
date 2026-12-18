// Hides the menu bar while scrolling down and brings it back when scrolling up
// (approved by Andrew, 2026-12-18). It only toggles a class on <html>; CSS in
// Header.astro does the rest. It sends nothing anywhere, and without JavaScript the
// menu bar simply stays put.
(() => {
  const root = document.documentElement;
  let last = scrollY;
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY;
    const header = document.querySelector('.site-header');
    // Stay visible near the top, while the phone menu is open, or while using the keyboard in it
    const keep = y < 80 || document.querySelector('#site-nav:popover-open') || header?.contains(document.activeElement);
    if (keep || y < last - 4) root.classList.remove('header-hidden');
    else if (y > last + 4) root.classList.add('header-hidden');
    last = y;
  };
  addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
})();
