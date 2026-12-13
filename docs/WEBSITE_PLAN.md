# WSKRS Website — Rebuild Plan

Goal: keep the content and identity the studio already has (Cairo post-production, "Everything after Cut.", the orange/cream/black palette, the Bricolage / Bagel Fat One type) and rebuild the front end with React, Three.js and modern CSS. No Lovable-generated design system; the visual language is ours.

## 1. Stack

| Layer | Choice | Why |
| --- | --- | --- |
| App shell | React 19 + TanStack Start (already in repo) | SSR/SEO for a portfolio site, file-based routes |
| Styling | Tailwind v4 + the existing `styles.css` tokens | Keeps the current palette and type scale |
| 3D | Three.js + React Three Fiber + Drei | Hero reel, case-study scenes, grading demo |
| Motion | CSS animations + IntersectionObserver (`reveal`) | Cheap, respects `prefers-reduced-motion` |
| Content | `src/components/wskrs/data.ts` (typed) | Move to a CMS later without rewriting pages |
| Forms / enquiries | `mailto:` now; a server route later | No backend needed for launch |
| Hosting | Cloudflare Workers via Nitro (already configured) | Current build target |

Other languages: GLSL shaders (inside Three.js materials) for the grade/film-strip effects; TypeScript everywhere else.

## 2. Information architecture

```
/                      Home (single scroll story)
  #hero                3D showreel — "Everything after Cut."
  #welcome             Studio statement
  #work                Selected work carousel → case studies
  #services            Interactive service list
  #grade               Before/after grading demo (WSKRS × Magic)
  #studio              Founders + team
  #news                Festivals and studio news ticker
  #contact             Enquiry, availability, location
/work                  All work (grid with filters: Feature / Documentary / Short)
/work/:slug            Case study (madonna is first; template for the rest)
/services/:slug        Optional deep pages per service (phase 2)
/studio                Full team page (phase 2)
/contact               Standalone enquiry form (phase 2)
*                      404
```

The home page stays a single scroll story because the studio's strongest asset is the cinematic pacing. Case studies get their own routes so they can be shared and indexed.

## 3. Design direction

- **Concept:** the site behaves like an editing timeline. Hard cuts between sections, frame-step reveals, a timecode-style label, edit marks on images.
- **Palette:** keep `paper` (cream), `ink`, `screen` (near black), `amber` (accent), `cue` (red-orange). Add one cool neutral for contrast on the 3D scenes.
- **Type:** Bagel Fat One for the big headlines, Bricolage Grotesque for display/body, Hanken Grotesk for UI, JetBrains Mono for timecodes and credits.
- **3D use:** only where it carries meaning. The hero is a rotating reel of real stills; the grading section uses a shader split. Nothing decorative that costs frame rate.
- **Performance budget:** hero under 1.5 MB of textures; 60 fps on a mid-range phone; no 3D on reduced-motion or when WebGL is unavailable (the page falls back to the still slideshow).

## 4. Phases

### Phase 1 — Foundation and hero (in progress)
- [x] Install `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three`
- [x] Confirm the existing build still passes
- [x] 3D showreel hero (`src/components/wskrs/ReelRing.tsx`, loaded lazily in `Home.tsx`) with fallback to the existing slideshow
- [x] Shared primitives: `webgl.ts` (`canRender3D`) and `Section.tsx` (`Timecode`)
- [ ] Visual check of the hero in a browser (not yet done)

### Phase 2 — Home page sections (in progress)
- [ ] Work rail: 3D-tilted rail on hover — replaced with lighter edit-mark corners + timecode badges for scroll performance
- [x] Work rail: edit-mark corners and per-card timecode badge
- [ ] Services: keep the hover list, add a 3D stage that changes per service
- [x] Grade section: WebGL shader split (`GradeCompare.tsx`), CSS fallback kept
- [ ] Studio: staggered portrait reveal
- [x] News ticker: pauses on hover

### Phase 3 — Routes and content (in progress)
- [x] `/work` grid with All / Feature / Documentary / Short filters
- [x] Case-study template: dynamic `/work/$slug` route driven by `data.ts` (`CaseStudy.tsx`); old one-off `work/madonna.tsx` removed
- [x] `/contact` — enquiry form composing a `mailto:` draft (no backend yet), studio status and direct details
- [x] Nav, footer and home rails now link to the real routes
- [ ] SEO: JSON-LD (Organization, CreativeWork), sitemap, OG images per project
- [ ] Replace placeholder copy in case studies when WSKRS confirms credits, years and festivals

### Phase 4 — Quality (in progress)
- [x] Accessibility: services list and rail already keyboard-operable; reduced-motion honored globally (CSS + `canRender3D` gate); skip link and aria-live regions present
- [ ] Accessibility: automated audit pass (axe / Lighthouse) still to run
- [x] Performance: Three.js confirmed in lazy chunks only (~900 KB, never loaded during SSR, for reduced-motion or non-WebGL visitors); eager index bundle has no 3D references
- [ ] Performance: Lighthouse ≥ 90 on mobile still to measure on the deployed site
- [x] Tests: routing expanded to /work, /contact and dynamic case studies; new data-shape test for the project list (10 tests)
- [x] SEO: JSON-LD (Organization site-wide, Movie per case study), OG images per project, sitemap.xml generated pre-build, robots.txt points at the sitemap
- [ ] Analytics and privacy notice (only if the studio wants analytics)

## 5. Content still needed from WSKRS

These are marked as placeholders in the code today and should not ship until confirmed:

- Madonna intro copy, director and producer credits, year, festival selections, pull-quote
- Year for The Matchmaker and J’ai le Cafard
- News items: the five "Placeholder" entries in `Home.tsx`
- Instagram handle check (`[verify]` in the footer)
- Studio availability text ("Booking Q1 projects [placeholder availability]")
- The "Design concept, not the live site" footer line should be removed at launch

## 6. Working rules

- Lovable-managed areas are not touched: no edits to `supabase/migrations/`, `drizzle/`, or generated files.
- Assets stay in `src/assets/wskrs` (Lovable asset records) and `public/assets/wskrs` (logos).
- Every 3D component must have a non-WebGL fallback and must not run during SSR.
