# Prakash Karekar — Behind the screen

A static Next.js App Router portfolio with a playable Three.js introduction, a six-layer processor, and four case studies.

[3D start screen](review/after/start-1440.png) · [Mobile view](review/after/start-390.png) · [Processor](review/after/live-core-1440.png)

The complete screenshot set, test results and performance measurements are in the local review bundle under `review/QA.md`.

## Run locally

Use Node.js 22.18 or later, npm, Python 3 for the static preview and installed Google Chrome for the browser tests.

```sh
npm ci
npm run dev
```

Visit [development](http://127.0.0.1:3000/). A new session at the root shows the rover. Choose **View portfolio** or press Escape for the conventional site. Use **Play in 3D** to reopen the scene. A direct link such as [selected work](http://127.0.0.1:3000/#work) skips the introduction.

Drive with WASD, arrow keys or touch controls. Press Space to brake, or use the map to jump to any of the six stops. When parked, follow the destination link or press Enter with the driving canvas focused. The reset button returns the rover to the center. The motor is optional and starts muted.

## Build and verify

```sh
npm run build
npm run typecheck
npm run test:browser
npm run test:dev
npm run preview
```

The production tests use the static export. The development test covers scroll animation lifecycle and responsive changes. The [production preview](http://127.0.0.1:4173/) uses Python's HTTP server.

## Release

Set `SITE_URL` in `.env.local` before building if the public origin differs from `https://prakashkarekar.dpdns.org`. Use a host with directory indexes and HTTPS, serving from the domain root. Enable Brotli or gzip for text assets. Serve `404.html` on unknown paths.

After building, run `node scripts/package-release.mjs` using Windows tar (bsdtar with ZIP support). Publish the extracted contents of `review/Prakash-Karekar-site.zip`. The raw `out/` directory can include local design references and starter assets from `public/` that the packager intentionally excludes. The résumé is the original authorized PDF and includes a phone number. No contact server or secrets are required.

## Content and implementation

- `src/data/portfolio.ts` holds project details, technology lists, certifications and contact information. The homepage has experience, leadership and impact copy. The four case pages share `src/app/work/[slug]/page.tsx`.
- `src/components/world.tsx` controls the introduction. `world-model.ts` builds the island, rover and scenery. `drive.ts` handles steering, collisions, camera, GSAP reveal, rendering and motor sound. `src/lib/destinations.ts` connects coordinates with portfolio links. The loading percentage tracks initialization stages.
- `processor.ts`, `sculpture.tsx` and `hero-core.tsx` connect the 3D processor to accessible HTML controls. The artwork switches to pre-rendered views on smaller screens, with reduced motion or if WebGL fails. The processor rests while the world is open. `timeline.ts` uses GSAP ScrollTrigger with native scrolling.
- Local Geist, Geist Mono and a subset of Caveat Bold are in `src/app/fonts/`. License notices also ship under `public/fonts/`. The models and diagrams are generated locally. Merlin uses the existing site screenshot. The other three projects use conceptual illustrations. The security demonstration uses fixed synthetic examples and accepts no credentials.

## Regenerate artwork

The generated art is already in `public/`. To regenerate it after changing a model or the typography, use the installed Next.js image dependency Sharp and Playwright Chromium, then rebuild.

```sh
npx playwright install chromium
node scripts/render-core.mjs
node scripts/render-world.mjs
node scripts/studies.mjs
node scripts/share.mjs
```

## Archived implementation notes

The following entries describe earlier versions. Use the current build and release instructions above.

## Previous baseline verification — 10 October 2026

Production build and strict TypeScript checks passed. All four Playwright scenarios passed, covering the homepage and four case studies, real desktop WebGL, keyboard controls, mobile navigation, no horizontal overflow at 320/390/768/1440px, reduced motion, no WebGL, and basic navigation without JavaScript. The desktop route test checks for runtime exceptions and failed local HTTP requests. Axe reported no WCAG A/AA violations in the tested mobile homepage and desktop case-study states; automated checks do not constitute a full accessibility audit.

In local Chrome at a 390×844 viewport, reduced motion enabled, and a 4× CPU slowdown, observed LCP was 2.78 seconds and CLS was 0. This is a local lab observation, not a field Core Web Vitals score or a physical-device measurement. Check real devices and the deployed host before relying on performance targets.

ThetaTracker, CertifyPro, and Merlin responded successfully during direct browser checks. Rotra timed out after 20 seconds; its resume-provided URL is retained. No source was published or pushed.

## Upgrade audit — 13 October 2026

The retained codebase is Next.js App Router with static export, React 19, strict TypeScript, Tailwind/PostCSS and global CSS. It contains a homepage with ten sections, four generated case studies, a not-found page, metadata, robots and sitemap routes. Content remains in `src/data/portfolio.ts`; none of the project facts, employer chronology, certifications, contact destinations, or metrics were changed.

The baseline already had semantic sections, mobile navigation, focus styles, lazy WebGL, reduced-motion handling and Playwright/axe checks. Gaps found: generic ring/particle geometry with no engineering narrative; a second continuously rendered WebGL network; click-only architecture; no section-aware navigation; no Escape dismissal; no count-up implementation; and very small mobile labels and descriptions. Existing factual provenance and the real Merlin screenshot are preserved.

Design direction: retain ivory, graphite, olive and copper, Geist typography and Instrument Serif accents. Separate the hero headline and core into balanced columns, then stack text and the static processor on mobile. Keep the existing editorial approach, numbered case studies, timeline, security demo, technical index and contact composition.

Component architecture:

- `motion-shell.tsx`: responsive GSAP lifecycle, desktop smoother and reusable reveal/diagram/count selectors.
- `system-state.tsx`: shared layer selection and scroll progress.
- `hero-core.tsx`: accessible layer controls and contextual description.
- `scene-loader.tsx`: dynamic import, SVG fallback, visibility and capability gates.
- `sculpture.tsx`: procedural CPU, instanced pins, circuit connections and context-loss handling.
- `engineering.tsx`: SVG request/response diagram, scroll activation and keyboard tabs.
- Existing navigation, projects, security demo and content modules remain in place.

Dependency changes: add `@gsap/react`; remove Lenis and Motion so one animation system owns the page. ScrollSmoother is included in the existing GSAP dependency. Next.js, React, Three.js, Fiber, Drei, Lucide and test/build tooling are retained.

## Model evaluation

The supplied Sketchfab URLs returned HTTP 403 during research, so download availability, file size, geometry and license could not be verified:

- [Motherboard and Components](https://sketchfab.com/3d-models/motherboard-components-3bc94057328243d4b341a55f59160f8a)
- [Low-poly Server Rack](https://sketchfab.com/3d-models/server-rack-1348f8c5313f4059b9a2b5b3f37c81f3)
- [Server Rack](https://sketchfab.com/3d-models/server-rack-62f6779cb7e448b19aaf58544c3c7218)

Reviewed the [Three.js glTF examples](https://threejs.org/examples/?q=gltf) and [R3F gltfjsx tooling](https://github.com/pmndrs/gltfjsx). These provide integration/optimization paths but do not establish licensing for the supplied assets. Selected original procedural geometry for visual coherence, zero model downloads and no external model attribution requirements. The live portfolio origin was also unavailable through the research browser; the local source is the audit baseline.

Implementation references: [GSAP ScrollSmoother](https://gsap.com/docs/v3/Plugins/ScrollSmoother/) and [R3F performance guidance](https://r3f.docs.pmnd.rs/advanced/scaling-performance).

## Production deployment checklist

- Build with `SITE_URL=https://prakashkarekar.dpdns.org` (or the actual destination) and run the production browser suite.
- Upload the complete `out/` directory to the existing static host, preserving directory-index routing.
- Serve `404.html` for missing routes; verify all four `/work/<slug>/` URLs directly.
- Check HTTPS, sitemap origin, social preview image, fonts, images, external project links and mailto on the deployed domain.
- Smoke-test mobile Safari/Chrome, keyboard navigation, reduced motion and WebGL unavailable.
- Run Lighthouse on the deployed host and test physical lower-powered devices. Local CPU throttling does not establish field Core Web Vitals.
- Keep the previous release available for rollback; check HTML cache invalidation and immutable caching for hashed assets.

This task prepares the static release locally; it does not alter the existing domain or hosting configuration.

## Upgrade verification — 13 October 2026

The production export and TypeScript build checks passed. The six-scenario Playwright suite passed in local Google Chrome, including all four case-study routes, real desktop WebGL, core controls, scroll-driven layer changes, manual-selection priority, back/forward and repeated-anchor navigation, mobile Escape handling, keyboard tabs, dynamic reduced-motion changes, WebGL unavailable/context-loss fallback, and navigation without JavaScript. Viewport checks covered 320, 390, 768, 1024, 1440 and 1920px with no horizontal overflow.

Axe reported zero WCAG A/AA violations in the tested mobile homepage and desktop case-study states. Desktop, mobile and architecture screenshots were reviewed. The last full-suite mobile observation at 390 × 844 with reduced motion and 4× CPU throttling reported LCP 884ms and CLS 0; this local observation used no network throttling and is not a Lighthouse score or field measurement. Physical devices and deployed-host performance remain unverified.

The generated `out/sitemap.xml` contains the existing public origin and all four project URLs. The static deployment artifact is `out/`. Source changes remain local and uncommitted.

After the final context-remount fix, the production build and targeted Engineering Core regression passed again, including recovery when returning to the hero after a simulated WebGL context loss. The temporary preview server was stopped after verification.

### ScrollTrigger reload regression

Reloading a deep link in development exposed a deferred project-timeline refresh that could remove once-only triggers while the next trigger initialized, throwing `Cannot read properties of undefined (reading 'end')`. Project diagram reveals now use a single staggered tween with immediate trigger initialization, and cards without diagram nodes skip that animation. Image parallax is retained. `npm run test:dev` runs a regression against Next.js development mode; the same regression also runs in the production browser suite. It covers deep-link reloads, responsive reinitialization, reduced-motion changes and visible project reveals.
