// How it works opening: each swipe or scroll moves exactly one stop (first screen,
// the steps, then each "Inside the app" card), however hard it was (approved by
// Andrew, 2026-12-18). Past those it does nothing and the page scrolls as normal.
// It also adds two classes to <html>: .opening-timed (the opening plays on a timer)
// and .opening-open (the phone has grown), set the moment a swipe heads either way.
// CSS does all the animating. It sends nothing anywhere, and without JavaScript (or
// with reduced motion) the page scrolls normally.
(() => {
  const opening = document.querySelector('.opening');
  if (!opening || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  const root = document.documentElement;
  // Set before anything reads the page's styles, so nothing animates on load. (The
  // staircase in the phone needs CSS that can divide one length by another.)
  if (CSS.supports('scale', 'calc(1px / 1px)')) root.classList.add('opening-timed');
  const setOpen = (open) => root.classList.toggle('opening-open', open);
  setOpen(scrollY > 2);
  // Only when the animated opening is on (it turns on snapping)
  if (!getComputedStyle(root).scrollSnapType.includes('mandatory')) {
    root.classList.remove('opening-timed', 'opening-open');
    return;
  }

  // The steps on the phone build straight away, as the title comes in (rather than
  // waiting for the usual staircase reveal)
  opening.querySelector('.stairs')?.classList.add('is-visible');

  const top = (el) => (el ? Math.round(el.getBoundingClientRect().top + scrollY) : Infinity);
  const stops = () => {
    const steps = opening.querySelector('.opening__steps');
    const list = [0, top(steps)];
    // If the steps are taller than the screen, stop at their end too
    const extra = steps ? steps.offsetHeight - innerHeight : 0;
    if (extra > 2) list.push(top(steps) + extra);
    // Where the "Inside the app" cards stack (larger screens), each card is a stop as
    // it reaches the top; otherwise the start of the section is the last stop
    const scenes = [...document.querySelectorAll('.scene')];
    if (scenes[1] && getComputedStyle(scenes[1]).position === 'sticky') {
      // Worked out from the layout, as stuck cards report where they're stuck
      let y = top(document.querySelector('.scenes'));
      scenes.forEach((scene, i) => {
        if (i) y += scenes[i - 1].offsetHeight + parseFloat(getComputedStyle(scene).marginTop);
        list.push(y);
      });
    } else {
      list.push(top(document.querySelector('.tools')));
    }
    return list;
  };

  let busyUntil = 0;
  let lastWheel = 0;
  // Moves one stop; returns false where the page should just scroll normally
  const step = (down) => {
    const list = stops();
    const y = scrollY;
    const last = list[list.length - 1];
    if (y > last + 8 || (down && y >= last - 8) || (!down && y <= 2)) return false;
    const next = down ? list.find((s) => s > y + 2) : list.findLast((s) => s < y - 2);
    if (next === undefined) return false;
    setOpen(next > 2);
    scrollTo({ top: next, behavior: 'smooth' });
    busyUntil = performance.now() + 900;
    return true;
  };
  const inZone = () => scrollY <= stops().at(-1) + 8;

  // Wheel and trackpad: one stop per gesture. The trailing momentum of a hard swipe
  // is swallowed until it dies down, so it can't carry on to the next stop.
  addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
      const now = performance.now();
      const quiet = now - lastWheel > 160;
      lastWheel = now;
      if (!inZone()) return;
      if (now < busyUntil || !quiet) {
        if (now < busyUntil + 600 && event.cancelable) event.preventDefault();
        return;
      }
      if (step(event.deltaY > 0) && event.cancelable) event.preventDefault();
    },
    { passive: false },
  );

  // Touch: the swipe's direction decides; the page doesn't move under the finger
  let startY = null;
  let handled = false;
  let touched = false;
  let fingerDown = false;
  let release = null;
  const lift = () => {
    fingerDown = false;
    if (release) setTimeout(release, 120);
  };
  addEventListener('touchend', lift, { passive: true });
  addEventListener('touchcancel', lift, { passive: true });
  addEventListener('touchstart', (event) => {
    touched = true;
    fingerDown = true;
    startY = event.touches.length === 1 ? event.touches[0].clientY : null;
    handled = false;
  }, { passive: true });
  addEventListener(
    'touchmove',
    (event) => {
      if (startY === null || !inZone()) return;
      const dy = startY - event.touches[0].clientY;
      if (handled || performance.now() < busyUntil) {
        if (event.cancelable) event.preventDefault();
        return;
      }
      if (Math.abs(dy) < 12) return;
      if (step(dy > 0)) {
        handled = true;
        if (event.cancelable) event.preventDefault();
      } else {
        startY = null;
      }
    },
    { passive: false },
  );

  // Coming back up from further down the page, a hard swipe would sail past
  // "Inside the app" to the top; it stops at the start of "Inside the app" instead
  let lastY = scrollY;
  addEventListener(
    'scroll',
    () => {
      const y = scrollY;
      const before = lastY;
      lastY = y;
      // Scrolling by other means (keys, the scroll bar) opens and closes it too
      if (performance.now() >= busyUntil) setOpen(y > 2);
      if (y >= before || performance.now() < busyUntil) return;
      const last = stops().at(-1);
      if (before > last + 2 && y < last - 2) {
        busyUntil = performance.now() + 900;
        if (touched) {
          // A finger's swipe can't be redirected, only stopped: scrolling pauses
          // right at the start of "Inside the app" until the finger lifts
          root.style.overflowY = 'hidden';
          scrollTo({ top: last, behavior: 'instant' });
          release = () => {
            release = null;
            root.style.removeProperty('overflow-y');
          };
          if (!fingerDown) lift();
        } else {
          scrollTo({ top: last, behavior: 'smooth' });
        }
      }
    },
    { passive: true },
  );
})();
