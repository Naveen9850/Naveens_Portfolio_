# Portfolio overhaul review

[Open the local portfolio](http://127.0.0.1:3123/studio-preview)

## What the reference changed

Analyzed 192 samples from the supplied 47.9-second recording at quarter-second intervals, then scrolled the live Racing Driver preview from beginning to end. Playwright MCP also verified reverse scrolling, pointer input, and the expandable menu. The recording study is in [the planning notes](../../.planning/STUDIO-OVERHAUL.md). [Racing Driver live preview](https://webild-mcp-components.vercel.app/templates/racing-driver)

| Observed in Racing Driver | Applied to this portfolio |
| --- | --- |
| The map draws while the heading stays spatially readable. | The legal query traces a branch-and-return path, and the reader can inspect each stage separately. |
| The camera keeps a single object in view while perspective and technical context shift. | A single original Blender instrument changes from front-quarter to overhead to opposite-quarter. The traced signal moves through it and the reader can lift the modules. The instrument is a visual interpretation of the software pipeline. |
| Layered frames add foreground depth, and a different-paced gallery breaks up the main technical sequence. | Evently’s booking evidence folds out in perspective, PlantX gets a classifier scan, and the methodology studies travel sideways with independent image drift. |
| The end reprises a familiar subject in a distinct color field. | The portrait returns at contact against the hero’s lime accent. |

Webild’s Web Agency preview also showed a stable project index while media moves. Its Music Artist preview demonstrated an angled paper-mask transition. Racing Driver remains the primary reference. [Web Agency](https://webild-mcp-components.vercel.app/templates/web-design-studio) · [Music Artist](https://webild-mcp-components.vercel.app/templates/drake)

## Tools used

- **Scrolltide AI Studio** supplied the drawn-path, layered-stage, and sideways-reel patterns. In this Next.js project they share native scroll and a GSAP ScrollTrigger progress value per chapter. Scrolltide’s screenshot checker ran the page from first paint through contact in desktop, mobile, and reduced-motion configurations.
- **Blender** authored and rendered a 252 KB GLB and 49 KB poster. **Blender MCP** opened the editable asset in an isolated Blender 5.3.1 session and verified the five real module targets. **Poly Haven** returned lighting metadata and **Sketchfab** returned no matches for the selected heat-sink query. The scene uses local materials and authored geometry.
- **Context7 MCP** checked ScrollTrigger’s progress and refresh APIs. **21st.dev MCP** returned component references for an accessible reel and screenshot controls. The controls were adapted to the real portfolio evidence and keyboard interaction. **Spline MCP** verified the authenticated session. React Three Fiber runs the production canvas so it shares the page’s existing scroll progress and asset loading.
- **Playwright MCP** drove the Webild previews. Local Playwright drove the portfolio and captured each chapter at five progress positions. **UI/UX Pro Max** informed progressive enhancement and keyboard visibility. **Frontend Design** informed the composition changes between the evidence diagram, workstation, booking screens, classifier, and project reel.
- **GSD** recorded the checkpoint, research, and verification milestones. **Ralph** structured bounded iteration checks in Codex. The installed skill provides PRD conversion and uses an external agent runner for unattended cycles.

## Visual proof

- [About, trace, and live 3D instrument](desktop-choreography-1.jpg)
- [Evently, PlantX, and KVolt](desktop-choreography-2.jpg)
- [Horizontal reel, skill circuit, and experience](desktop-choreography-3.jpg)
- [Engineering process and contact](desktop-choreography-4.jpg)
- [Opened 3D modules](desktop-exploded.jpg) · [Mobile flagship](mobile-studio-work.jpg) · [Mobile contact](mobile-studio-contact.jpg)
- [Chapter measurements](checkpoints.json) · [Interaction checks](interaction-checks.json) · [Hero timing regression](hero-entrance-results.json)

The build, lint, type check, and 12 existing browser tests passed. Playwright verified keyboard focus in the reel, the visible change inside the 3D canvas when the modules open, screenshot selection, reverse path tracing, and the six featured case-study URLs. The automated accessibility checks passed on phone and reduced-motion layouts. Interactive 3D and pinned motion are desktop enhancements. The phone and reduced-motion layouts retain the project evidence, controls, and Blender poster with ordinary scrolling.

Run the normal project checks from the workspace. The local browser capture script accepts the preview’s base URL as its first argument. Run the entrance regression check separately with `node scripts/verify-studio-entrance.mjs http://127.0.0.1:3123 reports/studio-overhaul/hero`.
