# Beyond the Interface

The portfolio of Naveen Mustipalli, AI & Full Stack Engineer. The portrait-led 3D portfolio is the homepage at `/`. The earlier sculpture portfolio lives at `/classic`. Built with Next.js App Router, React, TypeScript, Tailwind, Three.js, React Three Fiber, Drei, GSAP ScrollTrigger, Motion and Lucide.

## Local development

Use Node.js 24 and npm. On Windows PowerShell, `npm.cmd` avoids dependence on the PowerShell script shim.

```powershell
npm.cmd ci
npm.cmd run dev
```

The server binds to loopback. Open the URL displayed by Next.js. Production preview and checks:

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd test
npm.cmd run start -- --port 3100
```

`npm test` can start the production server if needed. Browser tests default to Microsoft Edge. To use an installed Chrome channel, set `PLAYWRIGHT_CHANNEL=chrome` in the process environment.

With the production server running, use `node scripts/capture.mjs` to capture the classic portfolio at four viewport sizes and `npm.cmd run audit` for local Lighthouse reports. The audit defaults to Chrome when installed and falls back to Edge. Set `CHROME_PATH` to select the executable explicitly.

## Project organization

- `src/app/` contains the home page, case-study routes, site layout and SEO endpoints.
- `src/content/` contains typed profile, project, architecture and timeline data.
- `src/components/` contains navigation, diagram controls, galleries, motion and the 3D scene.
- `public/media/` contains local optimized assets. The interactive sculpture uses a Meshopt-compressed GLB and a Cycles-rendered fallback poster. The printable résumé is a public derivative.
- `assets/blender/` contains the editable Blender scene and construction script.
- `tests/`, `scripts/` and `reports/` contain verification and reproducible checks.
- `.planning/` contains the GSD milestones and bounded refinement log.

The project content is readable as HTML. On capable desktops, the sculpture starts as a poster, then loads the live scene on interaction. The live 3D control also switches back to the still. The first scroll activates the coordinated motion timeline. The operating system reduced-motion preference selects the still and disables scroll-driven changes. Contact opens the visitor’s email client using the approved public address.

## Vercel handoff

After approval to publish, use this folder as the project root in a dedicated repository and import it into Vercel as a Next.js application with Node.js 24. Use `npm ci` and `npm run build`, and set `NEXT_PUBLIC_SITE_URL` to the final HTTPS origin. Preview and local builds intentionally instruct crawlers not to index them. Production enables indexing when a public origin is available. Confirm the final URL is reflected in canonical metadata, Open Graph, sitemap and robots responses. No external API credentials are required for the portfolio runtime.

The workspace has a private `references/` folder excluded by `.gitignore`. Verify any publishing workflow packages only the application and its approved public derivatives. See [asset sources](ASSETS.md) and [verification notes](reports/VERIFICATION.md).
