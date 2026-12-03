⚠️ NOTICE

Forking this repository does NOT grant permission to use, modify, publish, or distribute the code.
You MUST request permission from the author for any usage beyond personal viewing.

---

# buildwithmk.app

Personal portfolio of Murali Kumar S, built with React (Vite), GSAP + ScrollTrigger, Lenis smooth scrolling and Three.js via React Three Fiber.

## Develop

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve dist/ locally
```

Hosting needs a build step now: build command `npm run build`, output directory `dist`. The `Dockerfile` builds the site and serves it with nginx.

## Where things live

| Path | What |
| --- | --- |
| `src/data/portfolio.js` | All content: profile, experience, skills, projects, education, links. Edit this to update the site. |
| `src/sections/` | One component + stylesheet per page section. |
| `src/three/SkillSphere.jsx` | The 3D skill sphere (lazy-loaded, its own chunk). |
| `src/components/` | Loader, navbar, cursor, section heading, magnetic hover. |
| `src/lib/` | GSAP plugin registration and Lenis smooth-scroll setup. |
| `public/` | Static files served as-is: images, robots.txt, sitemap, manifest, favicon. |

## Motion

- **Hero**: split-character intro after the loader, rotating role line, scroll-out parallax.
- **About**: paragraph lights up word by word with scroll; counters for the stats.
- **Experience**: a timeline rail that fills as you scroll, with a travelling dot and staggered bullet reveals.
- **Skills**: pinned on desktop; scrolling steps through the skill groups and turns the 3D sphere, and the active group is highlighted in its own colour. The sphere can be dragged.
- **Work**: pinned horizontal scroll on desktop with image parallax and speed-based skew; a vertical stack on mobile.
- **Contact**: marquee whose speed and direction follow the scroll.

Pinning and horizontal scrolling switch off below 900px and for visitors who prefer reduced motion.
