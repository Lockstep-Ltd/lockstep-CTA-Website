// About opening: each swipe or scroll moves exactly one slide through the green
// opening (the title, then each paragraph), however hard or soft, and one more swipe
// brings in "Philosophy & principles" (approved by Andrew, 2026-12-18). Past that the
// page scrolls as normal.
// The slides change on a timer (CSS transitions on .is-current / .is-past, with
// html.talk-timed), so the zoom always plays at the same pace. Inside the slides the
// page never scrolls freely, so it can't stop between two of them. It sends nothing
// anywhere; without JavaScript the zoom simply follows the scroll, and with reduced
// motion (or without scroll-linked animation) the page scrolls normally.
(() => {
  const talk = document.querySelector('.talk');
  const pin = talk?.querySelector('.talk__pin');
  if (!pin || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  // Only when the slides are pinned (the CSS turns that on where it's supported)
  if (getComputedStyle(pin).position !== 'sticky') return;
  const root = document.documentElement;
  const slides = [...talk.querySelectorAll('.talk__slide')];

  // How long after a slide change starts before the next can begin (a swipe made
  // sooner waits until then, rather than being lost)
  const LOCK = 650;

  const top = (el) => Math.round(el.getBoundingClientRect().top + scrollY);
  // A scroll position for each slide, spread through the pinned section, then the
  // start of the principles
  const stops = () => {
    const start = top(talk);
    const travel = talk.offsetHeight - innerHeight;
    const list = slides.map((_, i) => (i ? Math.round(start + (i / (slides.length - 1)) * travel) : 0));
    // (Looked up each time: this script runs before the principles are on the page)
    const next = document.querySelector('.principles');
    list.push(next ? top(next) : top(talk) + talk.offsetHeight);
    return list;
  };
  const last = () => stops().at(-1);

  let current = -1;
  const show = (index) => {
    index = Math.max(0, Math.min(slides.length - 1, index));
    if (index === current) return;
    current = index;
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-current', i === index);
      slide.classList.toggle('is-past', i < index);
    });
  };
  // The slide for a scroll position (for the scroll bar, keys, or a reload part-way)
  const slideAt = (y) => {
    const list = stops();
    let best = 0;
    for (let i = 0; i < slides.length; i++) if (Math.abs(list[i] - y) < Math.abs(list[best] - y)) best = i;
    return best;
  };

  root.classList.add('talk-timed');
  show(slideAt(scrollY));

  let busyUntil = 0;
  let stop = -1; // the stop we're at or heading to
  let queued = []; // swipes made during a change (up to two), played as soon as it ends
  let timer = 0;
  const go = (index) => {
    const list = stops();
    stop = index;
    show(index);
    // Inside the pinned green the jump is invisible; to and from the principles it
    // scrolls smoothly
    scrollTo({ top: list[index], behavior: 'smooth' });
    busyUntil = performance.now() + LOCK;
    clearTimeout(timer);
    timer = setTimeout(() => {
      const down = queued.shift();
      if (down === undefined) return;
      if (handles(down)) move(down);
      else queued = [];
    }, LOCK);
  };

  // Which stop the page is at (or the one it's heading for)
  const here = () => {
    if (performance.now() < busyUntil && stop >= 0) return stop;
    const list = stops();
    const y = scrollY;
    let best = 0;
    for (let i = 0; i < list.length; i++) if (Math.abs(list[i] - y) < Math.abs(list[best] - y)) best = i;
    return best;
  };

  // Whether a swipe this way should be handled here (rather than scroll the page):
  // anywhere from the top to the principles, except down from the principles or up
  // from the very top
  const handles = (down) => {
    const y = scrollY;
    const end = last();
    if (y > end + 24) return false;
    if (down) return here() < slides.length;
    return here() > 0 || y > 2;
  };

  const move = (down) => {
    const now = here();
    const next = down ? now + 1 : now - 1;
    if (next < 0 || next > slides.length) return;
    go(next);
  };

  // A swipe: acts now, or (during a change) as soon as the change is over
  const swipe = (down) => {
    if (performance.now() >= busyUntil) return move(down);
    // A change of direction replaces anything waiting
    if (queued.length && queued[0] !== down) queued = [];
    if (queued.length < 2) queued.push(down);
  };

  // Wheel and trackpad. Inside the slides the page never scrolls by itself.
  // A swipe starts after a short pause, or when a push rises again out of the
  // fading momentum of the last one; it acts once it has moved a few pixels.
  // Everything after that (the rest of the push and its momentum) is swallowed.
  let lastTime = 0;
  let armed = false; // a new swipe has started and hasn't acted yet
  let moved = 0; // how far it has moved so far
  let peak = 0; // the strongest push since it acted
  let low = Infinity; // the weakest since the push started to fade
  let fading = false;
  let firedAt = 0;
  addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
      const now = performance.now();
      const size = Math.abs(event.deltaY);
      const down = event.deltaY > 0;
      if (now - lastTime > 150) {
        // After a pause: a brand new swipe
        armed = true;
        moved = 0;
      } else if (!armed) {
        // Mid-stream: has the last push faded, and has a new one started?
        // (Strict, so the uneven push of a single swipe isn't taken for two)
        peak = Math.max(peak, size);
        if (size < peak * 0.5) fading = true;
        if (fading) {
          low = Math.min(low, size);
          if (now - firedAt > 250 && size >= 8 && size > low * 2.5 + 8) {
            armed = true;
            moved = 0;
          }
        }
      }
      lastTime = now;
      if (!handles(down)) {
        // This swipe is scrolling the page normally; it doesn't also move a slide
        armed = false;
        return;
      }
      if (event.cancelable) event.preventDefault();
      if (!armed) return;
      moved += size;
      if (moved < 4) return;
      armed = false;
      firedAt = now;
      peak = size;
      low = Infinity;
      fading = false;
      swipe(down);
    },
    { passive: false },
  );

  // Touch: one slide per swipe, decided by its direction; the page doesn't move
  // under the finger
  let startY = null;
  let done = false;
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
    done = false;
  }, { passive: true });
  addEventListener(
    'touchmove',
    (event) => {
      if (startY === null) return;
      const dy = startY - event.touches[0].clientY;
      if (!done && Math.abs(dy) < 6) {
        // Too small to tell yet; hold the page still if we're inside the slides
        if (scrollY > 2 && scrollY < last() - 2 && event.cancelable) event.preventDefault();
        return;
      }
      if (!done && !handles(dy > 0)) {
        startY = null;
        return;
      }
      if (event.cancelable) event.preventDefault();
      if (done) return;
      done = true;
      swipe(dy > 0);
    },
    { passive: false },
  );

  // Scrolling by other means (scroll bar, keys) still shows the right slide. And
  // coming back up from further down the page, a hard swipe would sail past the
  // principles into the slides; it stops at the start of the principles instead.
  let lastY = scrollY;
  addEventListener(
    'scroll',
    () => {
      const y = scrollY;
      const before = lastY;
      lastY = y;
      if (performance.now() < busyUntil) return;
      const end = last();
      if (y < before && before > end + 2 && y < end - 2) {
        stop = slides.length;
        busyUntil = performance.now() + LOCK;
        if (touched) {
          // A finger's swipe can't be redirected, only stopped: scrolling pauses at
          // the start of the principles until the finger lifts
          root.style.overflowY = 'hidden';
          scrollTo({ top: end, behavior: 'instant' });
          release = () => {
            release = null;
            root.style.removeProperty('overflow-y');
          };
          if (!fingerDown) lift();
        } else {
          scrollTo({ top: end, behavior: 'smooth' });
        }
        return;
      }
      show(slideAt(y));
    },
    { passive: true },
  );
})();
