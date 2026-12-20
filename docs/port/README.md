# Glass portfolio visual review

[Open Follow the Query locally](http://127.0.0.1:3000/follow-the-query) or [see the Nemo AI case study](http://127.0.0.1:3000/work/nemo-ai).

| Section | Before | After desktop | After mobile |
| --- | --- | --- | --- |
| Hero | [Before](before/desktop-hero.jpg) | [Desktop](after/desktop-hero.jpg) | [Mobile](after/mobile-hero.jpg) |
| Who Am I | [Before](before/desktop-about.jpg) | [Desktop](after/desktop-about.jpg) | [Mobile](after/mobile-about.jpg) |
| Academic Journey | [Before](before/desktop-academic.jpg) | [Desktop](after/desktop-academic.jpg) | [Mobile](after/mobile-academic.jpg) |
| Technical Skills | [Before](before/desktop-skills.jpg) | [Desktop](after/desktop-skills.jpg) | [Mobile](after/mobile-skills.jpg) |
| Projects | [Before](before/desktop-work.jpg) | [Desktop](after/desktop-work.jpg) | [Mobile](after/mobile-work.jpg) |
| Experience | [Before](before/desktop-experience.jpg) | [Desktop](after/desktop-experience.jpg) | [Mobile](after/mobile-experience.jpg) |
| Certificates | [Before](before/desktop-certificates.jpg) | [Desktop](after/desktop-certificates.jpg) | [Mobile](after/mobile-certificates.jpg) |
| Contact | [Before](before/desktop-contact.jpg) | [Desktop](after/desktop-contact.jpg) | [Mobile](after/mobile-contact.jpg) |

The after folder includes captures from the production build at 1440 × 900, 1280 × 800, 768 × 1024, and 390 × 844, in both motion settings. The files labelled `reduced` use reduced motion. The before folder includes the previous desktop and mobile captures.

The desktop and tablet checks used Edge with software WebGL. The mobile checks used a touch-enabled browser viewport and the lightweight fallback. The browser run did not measure performance on physical hardware.

The production build, lint, type check and all 24 Playwright tests passed. The browser suite checked section links, reveal and tilt behavior, ticker pause, the scroll-to-top control, case studies, certificate filters, clipboard copying, email draft preparation and automated accessibility checks.

[Nemo synthetic gallery preview](after/nemo-gallery.jpg)

[Source conflicts, pending evidence and contact setup](../../.planning/PORT-GLASS-FOLLOW-QUERY.md)
