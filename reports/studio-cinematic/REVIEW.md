# Cinematic entrance and full portfolio preview

The entrance uses the approved portrait, display type, light paper background, and lime controls. The local review is served at [Field Studio](http://127.0.0.1:3122/studio-preview), with direct links to the individual case studies.

| Time | Entrance action |
| --- | --- |
| 0.00–0.70 s | The name halves slide inward from opposing edges. |
| 0.70–1.00 s | The complete name holds above the empty foreground. |
| 1.00–1.80 s | The photo rises into place in front of the type. |
| 1.40–1.80 s | A diffused shadow develops from the photo’s alpha silhouette. |
| 1.60–2.00 s | The professional role, navigation and hero actions appear in a stagger. |
| 2.00 s onward | Fine-pointer parallax and ScrollTrigger start. Desktop scrolls into the live Blender set. Mobile moves into the same set’s still rendering using native scroll. |

The portrait layer and directional background light respond on separate transforms. A GSAP timeline stages the title and portrait with power4.out easing. ScrollTrigger writes normalized scroll progress for the split lettering, shadow, and workbench camera. The workbench canvas mounts during the transition, and the portrait canvas mounts after the opening movement. Reduced-motion and JavaScript-disabled visits present readable content in the resting layout.

The expanded portfolio includes the legal RAG architecture and screen exhibit, Evently’s booking gallery and verified test metrics, PlantX’s seven model labels, KVolt’s labeled concept illustration and in-development status, the two technical studies, archive, skills, experience and education, process, and contact. Each featured project links to its existing case study.

## Tool use and browser review

- **Context7 MCP** resolved the official GSAP documentation collection and verified absolute timeline positions. [GSAP timeline documentation](https://gsap.com/docs/v3/GSAP/Timeline/fromTo/)
- **Scrolltide AI Studio** informed the independent stage layers and ran its real-browser checkpoints at desktop, phone and reduced-motion sizes. [Scrolltide QA](scrolltide/report.json)
- **Frontend Design** guided the quiet entrance, restrained depth and different exhibit treatments for booking, crop classification and EV charging.
- **Playwright MCP** opened the local route and verified the hero and section headings in the browser. The project Playwright scripts tested fixed time samples, motion preferences, pointer movement, scroll reversal and gallery and keyboard interactions.

[Desktop timing at 0.82 s](desktop-name-clear.png) · [Desktop rest at 2.13 s](desktop-settled.png) · [Mobile rest at 2.13 s](mobile-settled.png) · [Desktop scroll handoff](desktop-handoff.png)

[Desktop section checkpoints](desktop-checkpoints.jpg) · [Mobile section checkpoints](mobile-checkpoints.jpg) · [Refined mobile handoff](mobile-refinement/mobile-005.png)

[Entrance measurements](entrance-results.json) · [Viewport and accessibility checks](browser-results.json) · [Walkthrough](walkthrough.webm)

The walkthrough cuts the extended idle hold between the entrance and scroll recording. The timed stills and measurements show the actual entrance positions.

The controlled entrance captures measured CLS of 0 at 1440 × 900 and 390 × 844. The nine preview combinations covered four viewport sizes with full and reduced motion and a separate forced still-image check. They reported no horizontal overflow, page errors, or automated WCAG A/AA violations. The 12 existing portfolio browser tests also passed.
