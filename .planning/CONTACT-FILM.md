# Contact film prototype

The last chapter contains a fitted 3D stage and a separate HTML form. The miniature was modeled against the approved portrait and jacket reference. Blender MCP generated the original geometry, the 29-bone deformation rig and five NLA tracks. The Blender source includes individual finger and thumb bones, eyelids, a jaw and baked character timing. The browser serves a Meshopt GLB and a reduced-resolution lighting map.

The film starts with the character on the letter caps, then sits and yawns, stands and stretches, takes steps, jumps and lands on the email pad. ScrollTrigger seeks the main clip through Three.js AnimationMixer in either direction. The existing sticky stage supplies the scroll runway and leaves the form on the document's reading path. The `Wave`, `Point`, `Call` and `Celebrate` actions blend over the final pose. A DOM heading and the original contact actions remain available for reduced motion, data saver and WebGL failure.

## Tool results

- Blender MCP initially reported connection refused on port 9876. Starting an isolated Blender instance made the scene and edit tools available. Two exports passed, and the second version adjusted the eye opening, hand pose and jump framing after reviewing browser screenshots.
- The studio environment is Greg Zaal's [Studio Small 03](https://polyhaven.com/a/studio_small_03), CC0, resized locally to 512×256. The character and motion are original.
- Context7 supplied ScrollTrigger and AnimationMixer API references. Scrolltide's engine pattern supplied named scroll windows and direct rendering updates. The 21st search yielded conventional contact layouts, and its code review returned zero errors or warnings.
- The local GSD command stopped because its installation lacks `@anthropic-ai/claude-agent-sdk`. The work was executed inline and tracked here. Ralph acceptance stories are recorded in `contact-film-prd.json`.

The first prototype lands at the email pad. Separate landings on phone, LinkedIn and GitHub, and a separate running action, are follow-up choreography.

## Verification

The production build, lint and type checks passed. Playwright captured the four film beats at 1440×900 and 390×844 and checked reverse scrolling, still-view content and the form's visibility above the footer. The full portfolio suite completed with one Contact deep-link retry before the final startup correction. After the correction, all eight repeated Contact checks passed.

## Entry playback refinement

The scene begins once the Contact panel is readable and at least 65 percent of the stage is on screen. The mixer then advances in time and pauses offscreen. Replay restarts the scene. The final pose looks down and points toward the HTML email link, which lights up at the end on desktop and mobile. Blender now uses rounded sentence-case lettering, a shorter walking surface and a wider landing pad. The extra scroll distance for scrubbing has been removed.

The stage now frames the dimensional heading around its vertical midpoint. The taller frame reserves space for the jump, and the email link follows the landing pad above the lower edge.
