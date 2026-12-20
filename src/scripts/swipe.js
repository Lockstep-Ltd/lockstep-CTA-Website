// One swipe, one step (approved by Andrew, 2026-12-18; one shared script since
// 2026-12-19). With a mouse or trackpad, each swipe or scroll moves exactly one stop,
// however hard it was, through:
// - the How it works opening: the first screen, the steps, then each "Inside the app"
//   card (it also adds .opening-timed and .opening-open to <html>);
// - zoom slides (ZoomSlides.astro): each slide, then out to what follows
//   (it adds .talk-timed to <html> and marks slides .is-current and .is-past).
// Everywhere else the page scrolls as normal. On phones and tablets it handles no
// swipes at all: the browser's own snapping settles on each stop, and the zoom
// follows the scroll. CSS does all the animating. It sends nothing anywhere, and
// without JavaScript (or with reduced motion) the page scrolls normally.
(() => {
  if (window.lockstepSwipe || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  window.lockstepSwipe = true;
  const root = document.documentElement;
  const fine = matchMedia('(pointer: fine)').matches;
  const top = (el) => (el ? Math.round(el.getBoundingClientRect().top + scrollY) : Infinity);
  const maxScroll = () => root.scrollHeight - innerHeight;
  const nearest = (list, y) => {
    let best = 0;
    for (let i = 0; i < list.length; i++) if (Math.abs(list[i] - y) < Math.abs(list[best] - y)) best = i;
    return best;
  };

  // Each zone: its stops (scroll positions, top to bottom; the last is where the
  // page carries on as normal), what to show when heading to one, what to show when
  // the page is scrolled some other way, and how long a change takes.
  const zones = [];

  // ---- The How it works opening ----
  const opening = document.querySelector('.opening');
  if (opening) {
    // Set before anything reads the page's styles, so nothing animates on load. (The
    // staircase in the phone needs CSS that can divide one length by another.)
    if (CSS.supports('scale', 'calc(1px / 1px)')) root.classList.add('opening-timed');
    const setOpen = (open) => root.classList.toggle('opening-open', open);
    setOpen(scrollY > 2);
    if (!getComputedStyle(root).scrollSnapType.includes('mandatory')) {
      // The animated opening is off (it comes with snapping)
      root.classList.remove('opening-timed', 'opening-open');
    } else {
      // The steps on the phone build straight away, as the title comes in
      opening.querySelector('.stairs')?.classList.add('is-visible');
      zones.push({
        lock: 900,
        stops() {
          const steps = opening.querySelector('.opening__steps');
          const list = [0, top(steps)];
          // If the steps are taller than the screen, stop at their end too
          const extra = steps ? steps.offsetHeight - innerHeight : 0;
          if (extra > 2) list.push(top(steps) + extra);
          // Where the "Inside the app" cards stack (larger screens), each card is a
          // stop as it reaches the top; otherwise the start of the section is the last
          const scenes = [...document.querySelectorAll('.scene')];
          if (scenes[1] && getComputedStyle(scenes[1]).position === 'sticky') {
            // Worked out from the layout, as stuck cards report where they're stuck
            let y = top(document.querySelector('.scenes'));
            scenes.forEach((scene, i) => {
              if (i) y += scenes[i - 1].offsetHeight + parseFloat(getComputedStyle(scene).marginTop);
              list.push(y);
            });
            // Then on to the extension (where it's shown) and the ethics slides, as
            // the page's snapping won't cross that gap for a mouse wheel
            const shown = (el) => el && el.getClientRects().length;
            const ext = document.querySelector('.extension');
            if (shown(ext)) list.push(top(ext));
            const talk = document.querySelector('.talk');
            if (shown(talk)) list.push(top(talk));
          } else {
            list.push(top(document.querySelector('.tools')));
          }
          return list;
        },
        go: (i, list) => setOpen(list[i] > 2),
        // Scrolling by other means (keys, the scroll bar, a finger) opens and closes it
        at: (y) => setOpen(y > 2),
      });
    }
  }

  // ---- Zoom slides ----
  // Looked up again once the page has loaded, as this script can run before
  // later slides are on the page
  const talkZones = () => {
    if (!fine) return; // On phones the zoom simply follows the scroll
    document.querySelectorAll('.talk:not([data-swipe])').forEach((talk) => {
      const pin = talk.querySelector('.talk__pin');
      // Only when the slides are pinned (the CSS turns that on where it's supported)
      if (!pin || getComputedStyle(pin).position !== 'sticky') return;
      talk.dataset.swipe = '';
      root.classList.add('talk-timed');
      const slides = [...talk.querySelectorAll('.talk__slide')];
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
      const zone = {
        lock: 650,
        // A stop for each slide, spread through the pinned section (the first at the
        // very top if the section starts the page), then the end of the section
        stops() {
          const start = top(talk);
          const travel = talk.offsetHeight - innerHeight;
          const list = slides.map((_, i) => Math.round(start + (i / (slides.length - 1)) * travel));
          if (start < innerHeight / 2) list[0] = 0;
          list.push(Math.min(start + talk.offsetHeight, maxScroll()));
          return list;
        },
        go: (i) => show(i),
        at: (y) => show(nearest(zone.stops().slice(0, -1), y)),
      };
      zones.push(zone);
      zone.at(scrollY);
    });
    zones.sort((a, b) => a.stops()[0] - b.stops()[0]);
  };
  talkZones();
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', talkZones);

  if (!fine) {
    addEventListener('scroll', () => zones.forEach((z) => z.at(scrollY)), { passive: true });
    return;
  }

  // ---- Mouse and trackpad ----
  let busyUntil = 0;
  let target = null; // { zone, index }: where the page is heading
  let queued = []; // swipes made during a change (up to two), played as soon as it ends
  let timer = 0;

  // Which stop of a zone the page is at (or heading for)
  const here = (zone) => {
    if (performance.now() < busyUntil && target?.zone === zone) return target.index;
    return nearest(zone.stops(), scrollY);
  };
  // The zone that moves the page this way from here, if any (where one zone ends
  // and the next begins, the one that can go that way)
  const zoneFor = (down) => {
    if (target && performance.now() < busyUntil) return target.zone;
    const y = scrollY;
    return zones.find((z) => {
      const list = z.stops();
      if (y < list[0] - 24 || y > list.at(-1) + 24) return false;
      const i = nearest(list, y);
      return down ? i < list.length - 1 : i > 0;
    });
  };
  // Whether a swipe this way moves a stop here (rather than scrolling the page)
  const handles = (down) => {
    const zone = zoneFor(down);
    if (!zone) return false;
    const i = here(zone);
    return down ? i < zone.stops().length - 1 : i > 0;
  };

  const go = (zone, index) => {
    const list = zone.stops();
    target = { zone, index };
    zone.go(index, list);
    scrollTo({ top: list[index], behavior: 'smooth' });
    busyUntil = performance.now() + zone.lock;
    clearTimeout(timer);
    timer = setTimeout(() => {
      const down = queued.shift();
      if (down === undefined) return;
      if (handles(down)) move(down);
      else queued = [];
    }, zone.lock);
  };
  const move = (down) => {
    const zone = zoneFor(down);
    if (!zone) return;
    const next = here(zone) + (down ? 1 : -1);
    if (next >= 0 && next < zone.stops().length) go(zone, next);
  };
  // A swipe: acts now, or (during a change) as soon as the change is over
  const swipe = (down) => {
    if (performance.now() >= busyUntil) return move(down);
    // A change of direction replaces anything waiting
    if (queued.length && queued[0] !== down) queued = [];
    if (queued.length < 2) queued.push(down);
  };

  // A swipe starts after a short pause, or when a push rises again out of the fading
  // momentum of the last one; it acts once it has moved a few pixels. Everything
  // after that (the rest of the push and its momentum) is swallowed.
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
        // This swipe is scrolling the page normally; it doesn't also move a stop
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

  // Scrolling by other means (scroll bar, keys) still shows the right thing. And
  // coming back up from further down the page, a hard scroll would sail past the
  // end of a zone into it; it stops at the end instead.
  let lastY = scrollY;
  addEventListener(
    'scroll',
    () => {
      const y = scrollY;
      const before = lastY;
      lastY = y;
      if (performance.now() < busyUntil) return;
      for (const zone of zones) {
        const list = zone.stops();
        const end = list.at(-1);
        if (y < before && before > end + 2 && y < end - 2 && y > list[0]) {
          go(zone, list.length - 1);
          return;
        }
      }
      zones.forEach((z) => z.at(y));
    },
    { passive: true },
  );
})();
