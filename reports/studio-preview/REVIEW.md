# Field Studio review

Local review route is [/studio-preview](http://127.0.0.1:3122/studio-preview). The preview contains three parts: a centered title portrait, a scroll-controlled workstation, and one interactive legal RAG exhibit. The approved case study is linked from the exhibit.

## Verified tool usage

| Tool | Available capabilities | Operation and result | Contribution or output |
| --- | --- | --- | --- |
| Blender MCP | Scene and add-on inspection, Blender Python execution, linked asset discovery, scene viewport operations | Connected to the isolated Blender session on port 9877 and ran the scene authoring script. Blender rendered and exported the resulting scene. | Editable Blender source, 222 KB GLB, and a Cycles fallback image. The model contains the desk, two monitors, stand, lamp, keyboard, and props. Its monitors are textured with the existing legal research and document analysis screens. |
| Sketchfab via Blender MCP | Search model catalog and import compatible assets | Queried for desk-lamp metadata with previews disabled. The search returned model records. | Informed whether a licensed asset was needed. Built the lamp in Blender to match the set. |
| Poly Haven via Blender MCP | Metadata search for models, textures, and HDRIs, plus import | Queried the available model metadata with previews disabled. The search returned assets. | Confirmed access. Used original geometry and local lighting. |
| Spline MCP | Profile, project and scene tools, geometry, materials, and scene editing | Read the authenticated Spline profile and verified the tool catalog. | Used React Three Fiber for the workspace and depth portrait so both can follow the same local ScrollTrigger progress value. |
| 21st.dev Magic MCP | Find components, retrieve source, and generate or refine interface components | Ran component discovery for editorial galleries. The authenticated search returned candidates. | Assessed gallery patterns for the exhibit. Used a purpose-built screen selector tailored to the three available screenshots. |
| Context7 MCP | Resolve libraries and retrieve version-aware documentation | Queried current App Router guidance for a client-only canvas with server-rendered fallback content. | Applied to the lazy WebGL entry and server-rendered poster. |
| Playwright MCP | Navigate, inspect, wait for live UI, and take screenshots | Opened creative reference sites and captured their browser output. Also opened the local preview. | Reference captures and independent browser smoke check. The repeatable project-local Playwright script records the full viewport and interaction matrix. |
| Scrolltide AI Studio | Scroll composition guidance and Playwright checkpoint captures | Applied the installed scroll handoff and checkpoint guidance, then ran the installed scrollshot script in desktop, mobile, and reduced-motion modes. | Checkpoint captures and its separate QA report. |
| UI/UX Pro Max | Search design, accessibility, and responsive recommendations | Ran the installed search utility for editorial composition and accessible motion. | Informed navigation contrast, target sizes, native scrolling, reduced motion, and image fallbacks. |
| Frontend Design | Guidance for original typography, hierarchy, and composition | Read and applied the installed guidance to the display type, portrait overlap, restrained controls, and exhibit. | A photo-led composition and one detailed application device. |
| GSD | Roadmap and milestone inspection and tracking | Ran the installed roadmap analyzer and added a scoped milestone and browser verification checkpoint. | Review gate and visual iteration notes in the planning folder. |
| Ralph | Converts a specification to small, verifiable stories for a Ralph runner | Read its installed workflow and used two bounded stories for the visual passes. | Composition and handoff corrections recorded in the GSD notes. The installed skill delegates autonomous loops to an external runner, so the iterations ran in Codex. |

The cutout came from the supplied hero.png. The local depth pipeline used it for the web portrait and its depth texture. Project media and portrait processing stayed local. Fallbacks use the same cutout and the Blender render.

## Reference study

- **Akaru** uses oversized text as the main graphic while keeping navigation structurally separate. Applied the type scale and restraint to the portrait stage. [Akaru](https://akaru.fr/)
- **Scrolltide** separates foreground type from atmospheric background light. Used a similar separation of roles with a directional light pattern, a type layer and the original foreground photo. [Scrolltide](https://www.scrolltide.co/)
- **GSAP Showreel** uses a strong change of visual plane to move between subjects. Applied this to the angled reveal between the portrait stage and the workbench. [GSAP Showcase](https://gsap.com/showcase/)
- **Reactive Depth** explains how to bind an R3F scene to scroll progress. Adapted the progress-to-camera relationship for the workbench dolly. [Codrops walkthrough](https://tympanus.net/codrops/2026/02/17/reactive-depth-building-a-scroll-driven-3d-image-tube-with-react-three-fiber/)
- **Sketching the Impossible** demonstrates how image planes and perspective can convey physical depth. Applied that principle to a locally generated depth texture on the user's actual cutout. [Codrops walkthrough](https://tympanus.net/codrops/2026/06/11/sketching-the-impossible-a-3d-portfolio-built-without-a-single-3d-model/)

Awwwards, Godly, Three.js showcases, Spline Community, and 21st.dev were browsed for discovery. Land-book and the Codrops demo returned browser challenges. The Lusion and Obys captures remained on their loaders during the reference run.

## Verify locally

The production build, lint, type check, and all 12 existing portfolio browser tests passed. The separate preview check covered 1920×1080, 1440×900, 768×1024, and 390×844 with full and reduced motion, plus a forced still-image desktop visit. Scrolltide completed its final checkpoint run without warnings. At desktop, the measured stage progress at the three requested sample positions was approximately 0.26, 0.55, and 0.87.

- [Desktop hero](desktop-hero.png) · [Scroll handoff](desktop-handoff.png) · [Workspace](desktop-workspace.png) · [Exhibit](desktop-project.png)
- [Mobile hero](mobile-hero.png) · [Mobile exhibit](mobile-project.png) · [Reduced-motion workspace](desktop-reduced-workspace.png)
- [Browser walkthrough](walkthrough.webm) · [Preview test results](browser-results.json) · [Scrolltide QA](scrolltide/report.json)

Run the normal production build and serve it on port 3122. Run the checks with Node and the installed Edge browser.

```powershell
npm.cmd run build
npm.cmd run start -- --port 3122
# In a second terminal
node scripts/capture-studio.mjs http://127.0.0.1:3122
```

Review the walkthrough for timing and the fixed-position browser captures for composition. The desktop test checks pointer input, measured GSAP progress, and loaded WebGL scenes. Each layout checks overflow, the keyboard-operated screenshot selector, the case-study route, browser errors, and automated WCAG A/AA rules. Automated checks complement visual review and do not constitute a full accessibility or hardware performance audit.
