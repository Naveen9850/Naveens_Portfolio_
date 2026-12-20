# Follow the Query glass port

The local review route is `/follow-the-query`. The public case-study route for the new Nemo project is `/work/nemo-ai`. Public deployment requires owner approval.

## Source decisions

- The public reference was reviewed from commit `c058b09fd7b8a293e534ed59a020c7e915f60f6b`. It supplied the section layouts, interaction patterns, avatar, public contact rows, coursework and archive descriptions.
- The old site lists 8.58 CGPA and an ongoing degree. The current portfolio and the Stripe résumé agree on 8.71 and 2022–2026.
- The old site and Stripe résumé describe Plasmid as ongoing. The existing verified title and period remain **Unpaid Blockchain Internship Program**, January 2026. The timeline highlights the newest dated entry.
- The Stripe résumé describes PlantX as a personal Next.js website. The portfolio uses the verified crop-stress classifier, seven class labels, and documented PyTorch, FastAPI, React and Vercel stack.
- The old reference routes several project cards to a general GitHub profile. The new cards use specific verified destinations where available and local case studies. The archive gives the older work descriptions without generic repository redirects.
- The supplied Stripe PDF informed the profile, skills, education, project and experience text. The résumé download serves the redacted public PDF.

## Nemo AI

The case study covers the Expo interface, SafeSpend and Future estimates, SmartScan review and the Gemini tool flow. Its three optimized screenshots came from the local synthetic walkthrough with demo data. The source workspace records emulator verification and disposable-account integration checks. The backend source repository is private. The public repository has a title-only README, and the deployment health request timed out during review, so the case study links to the local evidence through the portfolio.

## Contact, motion and remaining evidence

The contact form builds a `mailto:` draft and the visitor sends it from their mail app. The fallback requires no service key or environment variable.

The glass layer uses the existing 3D renderer as its backdrop. The desktop glass uses a 6px blur. Smaller viewports use translucent surfaces to reduce compositing work. Reveal timing follows in-section scroll distance. Decorative tickers and pulses suspend off screen and respect reduced motion. The optional particle layer was skipped to limit animation overhead.

Certificate files, official credential URLs, certificate years and two issuers are still missing. Calendar dates for the short-term AIMER Society / APSCHE internship and Innovation Club leadership remain unavailable. Legacy project-specific links and any additional measured outcomes can be incorporated when provided.

## Pinned section handoffs

After the hero, each section pins below the navigation while native scroll advances its entrance, reading space and exit. The heading leads the entrance. During the exit the heading slides left, the panel recedes to the right, and a light sweep marks the handoff. The outgoing scene clears before the next one enters. Taller panels reveal their remaining content within the pinned frame. The existing camera advances during the exit corridor, and reversing scroll reverses all the motion. Reduced-motion and no-JavaScript visitors use the document layout. Who Am I uses one centered biography card.

Contact releases its pin into the footer after the reading portion. The final camera framing places the ring below the heading, and the shorter desktop form keeps the submit action in the initial frame.

## Hero entrance restoration

The original Field Studio checkpoint provided the `power4.out` easing and the name, portrait, then controls sequence. The desktop fallback introduced in `9e77866` painted the chapter backdrop over the sticky hero until WebGL started loading. The hero now stays above that backdrop during the entrance. React development effect replay and slower hydration could also invalidate the previous first-paint marker, and `#query-top` was treated as a chapter deep link. The entrance now uses a single GSAP timeline with mount-local completion and no dependency on WebGL loading. Chapter links and reduced-motion visits show their settled content immediately.

The portfolio with the portrait hero is served at `/` and retains the original `/follow-the-query` link. The sculpture homepage is archived at `/classic`. Case-study navigation returns to the projects section on the portrait homepage.
