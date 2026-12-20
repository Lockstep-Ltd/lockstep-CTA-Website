// How it works: hides the Chrome extension section in browsers that can't install it
// (approved by Andrew, 2026-12-19). Extensions from the Chrome Web Store install in
// Chromium-based browsers (Chrome, Edge, Brave, Opera, Arc), which all report a
// "Chromium" brand; Safari and Firefox don't. Runs just before the section, so it
// never shows and then disappears. Phones are handled in CSS (no phone browser can
// install extensions). It sends nothing anywhere; without JavaScript the section shows.
(() => {
  const brands = navigator.userAgentData?.brands ?? [];
  if (!brands.some((b) => /Chromium/i.test(b.brand))) {
    document.documentElement.classList.add('no-extensions');
  }
})();
