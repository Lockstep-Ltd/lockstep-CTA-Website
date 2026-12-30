# Lockstep website

The public website for [Lockstep](https://lockstep.uk), a UK-based mobile app that helps people reduce gambling by redirecting urges towards healthier, real-world alternatives. The app is live on the [App Store](https://apps.apple.com/app/id6772143111).

This is a full rebuild of the current Bubble site. The Bubble site stays live until this one is ready; then the `lockstep.uk` domain switches over.

This README is the source of truth for the project. Keep it updated as things change.

## Positioning

The site keeps the live lockstep.uk messaging: an app for anyone who wants to reduce gambling ("Regain control. Redirect the urge."). Decided by Andrew on 2026-10-06, replacing the earlier brief's "preventative tools for 18–25s" framing. Site copy comes from the original site word for word, with three approved tone edits recorded in [src/data/product.ts](src/data/product.ts).

## Audiences

1. **People who want to reduce gambling** and may use the Lockstep app
2. **Partners**: universities, charities and support services
3. **Funders and supporters**, e.g. social enterprise funders such as UnLtd

## Brand

### Colours

| Role | Colour | Hex | CSS variable |
|---|---|---|---|
| Primary | Deep Forest Green | `#1E3D36` | `--color-green` |
| Background | Soft Cream / Beige | `#FBF6E8` | `--color-cream` |
| Secondary green | Muted Emerald | `#2F5C50` | `--color-emerald` |
| Text / neutral | Charcoal Grey | `#374151` | `--color-charcoal` |
| White | White | `#FFFFFF` | `--color-white` |

All text/background pairings used on the site pass WCAG AAA contrast (7:1 or higher). For example, green on cream is 10.95:1. Tokens live in [src/styles/tokens.css](src/styles/tokens.css).

### Logo

The logo (a padlock with steps, plus the "Lockstep" wordmark) and the app icon are Lockstep's official artwork (updated at Andrew's request on 2026-12-29), kept in [src/assets/brand/](src/assets/brand/README.md). **Never redraw, recolour or retype them.** Only resizing is allowed. On dark green areas the logo sits on a cream tile instead of being recoloured. The favicon, Apple touch icon and social sharing images all use the same lock.

### Typography

- **Headings:** Geist, a sans-serif in the style of Revolut's headings (switched from Newsreader at Andrew's request on 2026-12-18). The articles section keeps **Newsreader** serif headings for a newspaper feel like the Financial Times: those pages import `@fontsource-variable/newsreader/opsz.css` and pass `serifHeadings` to `BaseLayout`, and their share images use it too. The articles section on the home page uses it as well, via the `serif-section` class. **Body and interface text:** Inter. Both are open-licensed (OFL).
- Self-hosted through `@fontsource-variable` packages, so they're bundled at build time with no third-party font requests.
- Change them via `--font-heading` / `--font-body` in `tokens.css`.

### Motion

- **Mostly CSS.** The exceptions are two tiny inline scripts put into every page by `BaseLayout.astro`. `src/scripts/reveal.js` (allowed by Andrew on 2026-10-11) only notes when a `.reveal` element or the staircase scrolls into view and adds `.is-visible`; CSS does all the animating. `src/scripts/header.js` (allowed by Andrew on 2026-12-18) adds `.header-hidden` to `<html>` while scrolling down and removes it on scrolling up, so the menu bar slides out of the way. Both work the same in every browser, including Safari on iPhone, and send nothing anywhere. How it works and About add a third, `src/scripts/swipe.js` (allowed by Andrew on 2026-12-18; one shared script since 2026-12-19). With a mouse or trackpad, each swipe or scroll moves exactly one stop, however hard it is: through the How it works opening (the phone that grows into the four steps: first screen, steps, then each "Inside the app" card where they stack), and through the zoom slides (`src/components/ZoomSlides.astro`, styles in `src/styles/talk.css`), which are the green About opening and "Ethics & transparency" on How it works. Each zoom-slides section pins for four slides, then one more swipe moves on; past them the page scrolls normally. The script sets classes on `<html>` (`.opening-timed`, `.opening-open`, `.talk-timed`) and marks the slide showing (`.is-current`, `.is-past`); CSS does the animating. **On phones and tablets it handles no swipes** (iPhone Safari fought it, Andrew 2026-12-19): the browser's own CSS snapping (`scroll-snap-type: y mandatory`, with `scroll-snap-stop: always` on each section and on small `.talk__mark` markers, one per slide) settles on each stop, the zoom follows the scroll, and the script only opens and closes the How it works phone. It does nothing with reduced motion; without JavaScript the zoom follows the scroll. How it works also has `src/scripts/extension.js` (allowed by Andrew on 2026-12-19), which adds `.no-extensions` to `<html>` outside Chromium browsers (Chrome, Edge, Brave, Opera…) so the Chrome extension section is hidden there; it is always hidden on touch screens (CSS), and shown if JavaScript is off. On How it works, the feature currently shown in each "Inside the app" card enlarges (CSS only).
- **Page fades:** the browser's cross-document View Transitions.
- **Scroll reveals:** sections fade up as they come into view, and items arriving together are slightly staggered.
- **Staircase:** each step grows up from the floor in turn (a `clip-path` reveal, so the numbers aren't squashed), then its number and text settle in.
- **Partner page:** the headline's words slide up on load, and four coloured tiles link to the four audience sections. Each section is a full-width sheet that slides up over the one before, with a large number that rises into place (and on larger screens stays in view beside the text). Line icons (`PartnerIcon.astro`) draw themselves in, then make a small occasional movement (the globe turns, the heart beats). The points' dividing rules draw across and their ticks pop in, one after another. The dark call-to-action panels elsewhere (`.cta-panel` in `global.css`) have a slowly drifting glow.
- **Scroll-driven CSS:** the header edge and the article reading-progress bar.
- **Fallbacks:** with reduced motion turned on, without JavaScript, or when printing, everything shows straight away with no animation.
- **Hero:** the lock-and-steps illustration fades up with the hero text when the page loads. On phones and tablets it sits above the headline so the animation plays on screen.
- **Phone menu:** below 48rem the header links are behind a Menu button. It uses the native HTML popover (no JavaScript), so tapping outside or pressing Escape closes it. The header stays at the top of the screen as you scroll, slimmer on phones.
- **Legal pages on phones:** a "Contents" button in the corner (shown once you scroll, CSS scroll-driven) jumps back to the "On this page" list.
- **Reduced motion:** everything is switched off when the visitor asks for reduced motion.
- **Unsupported browsers:** they just show the content.
- **Classes:** use `.enter` (with `--i` for stagger) for load-in and `.reveal` for on-scroll.

### Tone of voice

- Warm, non-judgemental and stigma-free.
- Talk about building healthy habits and staying in control.
- Never glamorise gambling. Never use gambling imagery (chips, cards, slot machines, odds).
- Avoid shaming language such as "addict".
- Don't state facts, figures or claims about the tools (e.g. "free", "private") until they're confirmed. Cite sources for statistics.

## Standards

- **Mobile-first and responsive.** Layouts are designed for phones first.
- **Accessible to WCAG 2.2 AA:** semantic HTML, sufficient contrast, keyboard navigable, visible focus states, a skip link, alt text on all images.
- **Fast:** almost no client-side JavaScript (one tiny inline script for scroll reveals); optimise all images.
- **Privacy:** no analytics, cookies or third-party trackers. If any are added later, they need a UK GDPR-compliant consent banner first.
- **Secrets:** never commit secrets, API keys or personal data. Use environment variables; `.env` files are ignored by Git (see `.env.example`).
- **Support signposting:** every page footer has a one-line "Need support now?" strip; the full list of UK support services is on the Contact page. These details must be checked against official sources before launch.

## Tech stack

| Area | Choice | Why |
|---|---|---|
| Framework | [Astro](https://astro.build) 7 | Builds plain, fast HTML pages; no JavaScript is sent to visitors unless we add it |
| Styling | Plain CSS with custom properties (design tokens) | No heavy UI framework; brand values defined in one place |
| Language | TypeScript (for small data files) | Catches mistakes when the site is built |
| SEO | `@astrojs/sitemap`, Open Graph tags, JSON-LD structured data, `robots.txt` | Search engines and link previews (see "Search engines" below) |
| Hosting | [Vercel](https://vercel.com) | Chosen by the founder. Note: Vercel's free Hobby plan is for non-commercial use, so a Pro plan may be needed for Lockstep Ltd |
| Deployment | GitHub Actions → Vercel | Pushes to `main` deploy automatically; pull requests are build-checked |
| Fonts | Geist + Inter via `@fontsource` (Newsreader on the articles pages) | Self-hosted (no requests to Google) |
| Content | Astro content collections (Markdown) | Articles and legal pages are plain text files |
| Article editor | [Keystatic](https://keystatic.com) (local only, uses React) | Edit articles in the browser at `/keystatic` during `npm run dev`; never shipped to visitors |
| Social images | `astro-og-canvas` | Sharing images generated at build time |
| Hosting adapter | `@astrojs/vercel` | Pages stay static; only `/api/suggest-article` runs as a serverless function |
| Email | [Resend](https://resend.com) (HTTP API, no SDK) | Sends article suggestions to articles@lockstep.uk |
| Testing | Playwright + axe | WCAG 2.2 AA checks on every page, run on every pull request |
| Node.js | 22 or newer (see `.nvmrc`) | Required by Astro 7 |

The site has no logins, accounts or database. Every page is static except one small server function, which emails article suggestions to articles@lockstep.uk (see "Article suggestions" below). Nothing visitors submit is stored by the website.

## Project structure

```text
.
├── .github/workflows/deploy.yml   # Build check on PRs; deploy to Vercel on push to main
├── public/                        # Files served as-is
│   ├── favicon.ico                # 16, 32 and 48px, made from the official logo
│   ├── icon-192.png               # Made from the official logo (search results, Android)
│   ├── apple-touch-icon.png       # Made from the official logo
│   └── robots.txt
├── scripts/
│   └── check-launch.mjs           # Lists remaining placeholders/TODOs (npm run check:launch)
├── src/
│   ├── components/
│   │   ├── Header.astro           # Logo + main navigation (Menu button on phones)
│   │   ├── Footer.astro           # Support section, footer links, social links, legal line
│   │   ├── SocialIcon.astro       # Instagram and LinkedIn icons (inline SVG)
│   │   ├── PartnerIcon.astro      # Self-drawing line icons for the partner sections
│   │   ├── Staircase.astro        # The four steps, laid out as rising stairs
│   │   ├── ArticleCard.astro      # Article preview (feature or row style)
│   │   ├── Figure.astro           # Image slot: placeholder until a photo is supplied
│   │   ├── SupportSignpost.astro  # Full UK support services list (Contact page)
│   │   └── PageHero.astro         # Page title + intro block
│   ├── assets/brand/              # Official logo, icon and lock artwork (do not modify)
│   ├── assets/images/             # Photos and screenshots, optimised at build
│   ├── content/articles/          # One Markdown file per article
│   ├── content/legal/             # Privacy policy, terms, community guidelines, affiliate disclosure
│   ├── content.config.ts          # Article fields (title, date, author, ...)
│   ├── lib/articles.ts            # Article sorting, date formatting, URLs, topics
│   ├── lib/citation-links.mjs     # Links in-text citations to the References list (build time)
│   ├── lib/structured-data.ts     # JSON-LD for search engines (organisation, articles)
│   ├── scripts/                   # Inline scripts, hashed for the Content Security Policy (see Security)
│   ├── data/
│   │   ├── site.ts                # Site name, contact email, navigation, SEO defaults
│   │   ├── faq.ts                 # FAQ questions and answers (page + search engine data)
│   │   ├── product.ts             # App copy: tagline, steps, principles, ethics, status
│   │   └── support.ts             # UK support services (VERIFY BEFORE LAUNCH)
│   ├── layouts/
│   │   └── BaseLayout.astro       # Shared page shell: <head>, SEO tags, header, footer
│   ├── pages/                     # One file per page; the file name becomes the URL
│   │   ├── index.astro            # /
│   │   ├── about.astro            # /about/
│   │   ├── how-it-works.astro     # /how-it-works/
│   │   ├── articles/index.astro   # /articles/
│   │   ├── articles/[slug].astro  # /articles/<file-name>/
│   │   ├── articles.json.ts       # /articles.json: article feed for the app (built at build time)
│   │   ├── rss.xml.ts             # /rss.xml: RSS feed of the articles for feed readers
│   │   ├── llms.txt.ts            # /llms.txt: plain-text site summary for AI assistants
│   │   ├── articles/suggest/      # Suggest-an-article form, thanks and error pages
│   │   ├── api/suggest-article.ts # Form handler: emails suggestions via Resend (serverless)
│   │   ├── [legal].astro          # /privacy_policy, /terms_of_use, /community_guidelines, /affiliate_disclosure
│   │   ├── og/[...route].ts       # Social sharing images, generated at build (astro-og-canvas)
│   │   ├── partner.astro          # /partner/
│   │   ├── contact.astro          # /contact/
│   │   ├── faq.astro              # /faq/: frequently asked questions (linked from the footer)
│   │   └── 404.astro              # "Page not found"
│   └── styles/
│       ├── tokens.css             # Design tokens: colours, type scale, spacing
│       └── global.css             # Base styles, layout helpers, buttons
├── tests/a11y.spec.ts             # Automated accessibility checks (axe + Playwright)
├── keystatic.config.ts            # Article editor fields (dev only, /keystatic)
├── playwright.config.ts
├── astro.config.mjs
├── package.json
└── tsconfig.json
```

## Working on the site

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
npm install          # first time only: downloads the tools the site needs
npm run dev          # live preview at http://localhost:4321, updates as you edit
npm run build        # checks the code and builds the final site (static pages in dist/client/)
npm run preview      # previews the built site
npm run check:launch # lists every placeholder and unverified item still left
npm run test:a11y    # WCAG 2.2 AA checks on every page (run after a build)
```

### Editing articles in the browser (Keystatic)

Run `npm run dev` and open http://localhost:4321/keystatic. You can write, edit and preview articles there. Changes are saved straight to the Markdown files in `src/content/articles/`, ready to commit.

The editor only runs locally, so the live site stays fully static. Putting the editor online (GitHub mode) needs a server adapter and a GitHub app, so it's left for later.

Keystatic rewrites a file's frontmatter when you save it. Any `# TODO` comments in that file will be removed, so note them elsewhere first.

### Legal pages (fixed URLs)

- **Source:** the privacy policy, terms of use, community guidelines and affiliate disclosure are Markdown files in `src/content/legal/`, migrated word for word from the old site. On 2026-10-13 Andrew had the privacy policy and terms updated for the move off Bubble: they now name Lockstep Ltd and the services used (Supabase, Vercel, Resend, Daily, Mapbox, postcodes.io, Skiddle, Ticketmaster). **If you add a service that handles personal data, add it to the privacy policy's provider list.**
- **Fixed URLs:** the Lockstep app links to these exact paths, with underscores: `/privacy_policy`, `/terms_of_use`, `/community_guidelines` and `/affiliate_disclosure`. It also links to `/articles`.
- **Before renaming or removing one:** update the app's links in the same release, or add a redirect.

### Article feed (for the app)

The Lockstep app lists articles from `https://lockstep.uk/articles.json` and opens each one on the website. It's generated at build time by [src/pages/articles.json.ts](src/pages/articles.json.ts), so publishing an article here is all it takes for the app to show it.

- **What's in it:** a `version` number and the published articles, newest first. Each has `id` (the file name), `url`, `title`, `description`, `date` (YYYY-MM-DD), `author`, `readingTime` and `image` (the sharing image), plus `updated`, `authorRole` and `watchUrl` when the article has them. Drafts are left out.
- **Fixed URL:** the app depends on `/articles.json`. Don't move or remove it.
- **Keep it backwards compatible:** adding fields is fine. Renaming or removing one needs a new `version` and an app update in the same release.
- **IDs are permanent:** an article's file name is its ID in the app, so renaming a file makes it look like a new article.
- **Headers** (in `vercel.json`): `Access-Control-Allow-Origin: *` so the app can read it, and a 5-minute cache so new articles show up quickly.

### Article suggestions

- **The page:** `/articles/suggest/` is a plain HTML form that works without JavaScript. It posts to [src/pages/api/suggest-article.ts](src/pages/api/suggest-article.ts).
- **The email:** the form handler checks the fields and emails the suggestion to `SUGGEST_TO_EMAIL` (default articles@lockstep.uk) through Resend. Reply-to is set to the visitor, so replying reaches them. The visitor then sees `/articles/suggest/thanks/` or `/articles/suggest/error/`.
- **Spam protection:**
  - a hidden "website" field: bots fill it in and are silently ignored
  - length limits, and only http(s) links are accepted
  - posts from other websites are blocked (Astro's origin check)
- **Stored data:** none. The suggestion exists only as an email in the inbox.
- **Testing locally:** with no `RESEND_API_KEY` in `.env`, `npm run dev` prints the email to the dev log (`npx astro dev logs`) instead of sending it.

### Security

- **Content Security Policy:** set with `security.csp` in [astro.config.mjs](astro.config.mjs). Every built page gets a `<meta>` tag that only allows files from lockstep.uk itself, plus hashes of the page's inline styles and of the scripts in `src/scripts/`. A browser refuses to run any other script, so injected code can't run.
  - **Adding or changing a script:** put it in `src/scripts/` and include it with `<script is:inline set:html={...} />` from a `?raw` import (see `BaseLayout.astro`). Its hash is worked out on every build. A plain `<script is:inline>` written straight into a page or component is blocked.
  - **Checking it:** the policy is off in `npm run dev`. Check changes in a built page and look for "Content Security Policy" errors in the browser console.
- **Headers:** `vercel.json` adds `frame-ancestors 'none'` and `X-Frame-Options` (no other site can show lockstep.uk in a frame), `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy` to every response.
- **Form abuse:** the spam protection above doesn't stop a script that sends the form directly, and each valid post sends an email. A Vercel Firewall rate limit on `/api/suggest-article` (Vercel → Project → Firewall, not in this repo) caps that: 5 posts a minute per IP address (paths starting with `/api/suggest-article`, so the trailing-slash address is covered too), then a 429. Set up on 2026-10-14.
- **Email spoofing:** `lockstep.uk` has SPF and DKIM for Google Workspace and Resend. A DMARC record (`_dmarc.lockstep.uk`) tells other mail servers what to do with mail that fails them. Live at `p=none` (reports only) since about 2026-10-14. Moving it to `p=quarantine` is still to do (DNS, not in this repo).
- **Reporting problems:** [public/.well-known/security.txt](public/.well-known/security.txt) tells security researchers to write to contact@lockstep.uk. Its `Expires` date (2027-12-01) must be moved on before it passes, or the file stops counting. Keep it under a year ahead.
- **Dependencies:** run `npm audit` now and then, and `npm audit fix` on a branch (never `--force`: it "fixes" some advisories by downgrading Astro or the Vercel adapter by several major versions). `package.json` `overrides` forces `path-to-regexp` 6.3.0 under `@vercel/routing-utils`, which still asks for a vulnerable 6.1.0. Since 2026-12-22, the advisories left in `npm audit` are all in build-time tools (`tar` under `@vercel/nft`, `css-what`/`svgo` under Astro) that never run on the live site. They need fixes from those packages.
- **Deploys:** the workflow deploys only from `main`, even when run by hand, and only the deploy job gets the Vercel secrets. Actions are pinned to commit SHAs (see the comment at the top of the workflow).

### Old Bubble links

[vercel.json](vercel.json) redirects the old site's addresses so saved and shared links keep working:

- **Home page sections:** `/?section=…` links go to the matching page. `philosophy` goes to `/about/#philosophy` and `status` goes to `/index.html#status` (the home page under another address: Vercel keeps the query on a redirect, so sending it to `/` would match this rule again and loop).
- **Old pages:** `/index` and `/mobile_index` go to the home page.
- **Legal pages:** these keep their exact old URLs, so they need no redirects.

These rules only run on Vercel, not with `npm run dev`.

### Images

Put photos and screenshots in `src/assets/images/` and pass them to `<Figure src={...} alt="...">`. It shows a placeholder until an image is supplied, then serves optimised AVIF/WebP at the right size. See `src/assets/images/README.md`.

### Search engines

- **Page titles and descriptions:** every page passes a `title` and `description` to `BaseLayout`. Aim for titles under 60 characters and descriptions of 70–160 characters. Article descriptions come from the frontmatter.
- **Headings:** one `<h1>` per page, then `<h2>` and `<h3>` in order, without skipping levels.
- **Canonical URLs** end with a slash (`/about/`). Link to that form inside the site. The app's legal links without the slash still work.
- **Sitemap:** built automatically at `/sitemap-index.xml`, with each article's date as `<lastmod>`. `/sitemap.xml` redirects there (in `vercel.json`) and `robots.txt` points to it. Pages marked `noindex` (the 404 page) are left out.
- **Structured data:** `src/lib/structured-data.ts` describes Lockstep Ltd, its founder (linked to "Meet the founder" on the About page), the website and the app on every page, and adds article and breadcrumb data to articles. It uses only facts already on the site.
- **Telling Lockstep apart from other "Lockstep"s:** the name is shared with other companies (such as Sage's accounting software), so the search engine data gives the App Store name ("Lockstep: Habit Management") as an alternate name and lists Lockstep Ltd's official pages elsewhere (`profiles` in `src/data/site.ts`, shown as `sameAs`). Add each new official profile or directory listing there.
- **App facts:** the app and the Chrome extension are both free (confirmed by Andrew, 2026-10-16), so the search engine data includes a free `Offer` and the app's feature list. The extension's full name is "Lockstep: Gambling Content Blocker" (as on the Chrome Web Store); use it rather than just "Lockstep".
- **AI assistants:** `/llms.txt` (built by `src/pages/llms.txt.ts`) is a plain-text summary of the site and a list of its pages and articles, following [llmstxt.org](https://llmstxt.org). New articles appear in it automatically; it reuses wording already on the site. `robots.txt` allows all crawlers, AI ones included (checked 2026-10-16: GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot and others all get through).
- **Article dates:** the publish date is `date`. If you change an article in a meaningful way, set `updated` (the "Last updated" field in Keystatic). It isn't shown on the page; it goes into the sitemap and the search engine data.
- **Icons:** Google shows the site icon next to search results and needs one that's a multiple of 48px, so `favicon.ico` includes a 48px size and there's a 192px PNG. All three are the green lock centred on cream, as in the official icon (never colour-reversed: a cream-on-green favicon went live briefly on 2026-12-30 and was put back). The links to them carry a version tag (`?v=2`, `?v=3` for the favicon) so browsers and Google fetch new icons instead of their saved copies; when an icon changes, bump its number in `BaseLayout.astro` (and in `src/lib/structured-data.ts` for the Apple touch icon).
- **App banner:** an `apple-itunes-app` meta tag makes Safari on iPhone show a "Get the app" banner linking to the App Store. It's built into Safari: no script, nothing tracked. Check changes with Google's [Rich Results Test](https://search.google.com/test/rich-results).
- **Sharing images:** generated at build time by `src/pages/og/[...route].ts`.

### Accessibility tests

- `tests/a11y.spec.ts` runs axe against every page in the sitemap, plus the 404 page, at phone and desktop widths.
- It serves the built `dist/client/` files directly to the browser, so no web server is needed, and it blocks any third-party request.
- It uses your installed Google Chrome.
- It runs on every pull request; a failure lists the rule and the element.

### Common edits

- **Page text:** edit the files in `src/pages/`. App copy shared across pages (steps, principles, the feature list, the Chrome extension and so on) lives in `src/data/product.ts`. The feature list on How it works is the App Store description's wording; keep the two in step.
- **Articles:** add a Markdown file to `src/content/articles/`. Copy the frontmatter from an existing article. The file name becomes the URL (don't name one `all`: `/articles/all/` lists every article). Articles are ordered by date: the newest is featured on `/articles/` with the next three beside it, and "See all articles" leads to the full list. Set `draft: true` to hide one. Published articles also appear in the app through the [article feed](#article-feed-for-the-app); don't rename an article's file once it's published.
- **External articles:** set `watchUrl` to the original's address (the "Link to original" field in Keystatic) and write a short summary as the article text. A summary should be short, credit the original's author, and explain the context and perspective they're writing from. The page here is clearly marked as a summary, with a "Read the full article" button at the top and the end. On cards, summaries have a "Summary" tag, a Muted Emerald background with cream text and "Original by <author>". Cards still open the summary page, which is also what the Lockstep app opens.
- **All articles page:** a two-column grid. On screens wide enough for two columns, a "Sorted by date" switch puts every article in one column, newest first. It's a checkbox styled as a switch, and CSS does the rest (`:has()`), so it adds no JavaScript. It isn't remembered between visits.
- **Topics:** tag articles with `topics` (Research, Young people, Policy & industry, Recovery & support), the "Topics" field in Keystatic. They show under the title, and "Keep reading" suggests articles sharing the most topics, then the newest. The list lives in `src/lib/articles.ts`, `src/content.config.ts` and `keystatic.config.ts`: change all three together.
- **Citations:** in-text citations like "(Aubin et al., 2012)" link to their entry in the References list automatically. A citation matches a reference when the reference's first word (usually the first author's surname, or an organisation) appears in it and the years match. Anything ambiguous stays as plain text. This runs at build time, as a plugin for Astro's Markdown processor, in `src/lib/citation-links.mjs`.
- **Contents list:** an article with three or more `##` sections gets an "In this article" list of links under its header.
- **RSS feed:** `/rss.xml` lists every article for feed readers and news apps. It isn't linked visibly, since most visitors have no use for it. Feed readers find it through a `<link rel="alternate">` tag in every page's `<head>`. It's separate from `/articles.json`, which is the app's feed.
- **Authors:** cards and the top of an article say "By The Lockstep Team" for our own articles. The writer's name and role (`author`, `authorRole`) appear only at the end of the article, and in the search engine data.
- **Article sources:** keep citations in the text short, e.g. "(Gambling Commission, 2025)", and list the full source under `references` in the frontmatter (or the References field in Keystatic). They appear behind a "References" link at the end of the article.
- **Navigation or contact email:** `src/data/site.ts`.
- **Social links:** `social` in `src/data/site.ts` (Instagram @lockstep.app, LinkedIn, TikTok @lockstepapp, Facebook and YouTube @LockstepApp). They show as icons under the logo in the footer and are listed in the search engine data. A new network also needs an icon in `src/components/SocialIcon.astro`. They're plain links: nothing loads from any of these sites. The TikTok, Facebook and YouTube icons come from Simple Icons (CC0).
- **FAQs:** questions and answers are in `src/data/faq.ts`, grouped by topic. The page at `/faq/` is linked from the footer only, not the header. Each answer opens with a native `<details>` element, so it needs no JavaScript. Each question has an `id`, so you can link straight to it (e.g. `/faq/#is-it-free`). The same questions go to search engines as FAQPage structured data. Answers were drafted on 2026-10-19 from wording already on the site and in the legal pages; Andrew to approve before launch.
- **Support services:** `src/data/support.ts`. Set `verified: true` once each entry is checked.
- **Colours, fonts, spacing:** `src/styles/tokens.css`.

### Placeholders

Anything not yet supplied is marked `PLACEHOLDER`, `TODO` or `VERIFY BEFORE LAUNCH`. Placeholder text appears on the page with an orange dashed outline so it can't be missed. Run `npm run check:launch` to list them all.

## Workflow

- Work on a branch (e.g. `setup/foundations`), never directly on `main`.
- Make small, logical commits with clear messages (e.g. "Add base layout and navigation").
- Open a pull request into `main`. GitHub checks the site builds before merging.
- Merging into `main` deploys to Vercel automatically.

## Speed

Measured with Lighthouse (simulated mid-range phone on slow 4G) on 2026-10-11: performance 98–99, accessibility, best practices and SEO 100 on every page tested.

- **Pages are static HTML** with the stylesheet inlined (`build.inlineStylesheets: 'always'`), so nothing blocks the first paint.
- **JavaScript:** small inline scripts in `src/scripts/` (scroll reveals, and tapping the home page lock to replay it). No libraries.
- **Fonts:** self-hosted woff2, by far the largest download (about 177 KB). Geist is a single variable file covering every weight.
- **Form function:** `/api/suggest-article` runs in London (`regions` in `vercel.json`). The unused `sharp` image library is left out of it (`excludeFiles` in `astro.config.mjs`), shrinking it from 23 MB to 3.4 MB for quicker cold starts.
- **Caching:** files in `/_astro/` have content hashes and are cached for a year (set by the Vercel adapter).

## Deployment

Deploys run from [.github/workflows/deploy.yml](.github/workflows/deploy.yml). One-time setup:

1. Create a Vercel project for this repo (Framework preset: Astro).
2. In the Vercel project settings, **disable automatic Git deployments**, so the GitHub workflow is the only thing deploying (otherwise every push deploys twice).
3. Run `npx vercel link` locally, then copy `orgId` and `projectId` from `.vercel/project.json` (this folder is ignored by Git).
4. Create a Vercel access token (Vercel → Account Settings → Tokens).
5. In GitHub → repo Settings → Secrets and variables → Actions, add:
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID`
   - `VERCEL_PROJECT_ID`

**Article suggestion emails (one-time):**

1. Create a [Resend](https://resend.com) account. The free plan covers 3,000 emails a month.
2. In Resend → Domains, add `lockstep.uk` and add the DNS records it shows (SPF/DKIM) wherever lockstep.uk's DNS is managed. The site's sender is `website@lockstep.uk`.
3. Create an API key with "Sending access" only, and add it in Vercel → Project → Settings → Environment Variables as `RESEND_API_KEY` (Production).
4. Make sure the `articles@lockstep.uk` mailbox or alias exists.

Without the key, the live form shows its error page, which links to articles@lockstep.uk.

The custom domain (`lockstep.uk`) is **not** configured yet. Do that only when the site is ready to replace the Bubble site.

## Launch checklist

- [ ] Replace all placeholder copy, images, logo, favicon and sharing image (`npm run check:launch` shows 0 items)
- [ ] Verify every support service name, number and link against official sources
- [x] Confirm contact email, company number and registered address
- [ ] Update the privacy policy once the site is off Bubble: it still says the website runs on Bubble and mentions analytics. Also mention that article suggestions are emailed via Resend (Andrew to update at the domain switch)
- [ ] Set up Resend and `RESEND_API_KEY` (see "Deployment"), then send a test suggestion
- [ ] Review the site with real users and a screen reader
- [ ] Point `lockstep.uk` at Vercel and retire the Bubble site
- [ ] Verify `lockstep.uk` in Google Search Console and Bing Webmaster Tools (DNS record, so nothing is added to the site) and submit `https://lockstep.uk/sitemap-index.xml`
