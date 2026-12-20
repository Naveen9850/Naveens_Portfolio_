# Follow the Query visual review

The local preview is `/follow-the-query`. It keeps the portrait entrance and adds seven stations along the same cable.

## Before and after

| Station | Before desktop | After desktop | After mobile |
| --- | --- | --- | --- |
| Hero | [Desktop](before/desktop-hero.jpg) | [Desktop](after/desktop-hero.jpg) | [Mobile](after/mobile-hero.jpg) |
| Who Am I | [Desktop](before/desktop-about.jpg) | [Desktop](after/desktop-about.jpg) | [Mobile](after/mobile-about.jpg) |
| Academic Journey | [Desktop](before/desktop-academic.jpg) | [Desktop](after/desktop-academic.jpg) | [Mobile](after/mobile-academic.jpg) |
| Technical Skills | [Desktop](before/desktop-skills.jpg) | [Desktop](after/desktop-skills.jpg) | [Mobile](after/mobile-skills.jpg) |
| Projects | [Desktop](before/desktop-work.jpg) | [Desktop](after/desktop-work.jpg) | [Mobile](after/mobile-work.jpg) |
| Experience | [Desktop](before/desktop-experience.jpg) | [Desktop](after/desktop-experience.jpg) | [Mobile](after/mobile-experience.jpg) |
| Certificates | [Desktop](before/desktop-certificates.jpg) | [Desktop](after/desktop-certificates.jpg) | [Mobile](after/mobile-certificates.jpg) |
| Contact | [Desktop](before/desktop-contact.jpg) | [Desktop](after/desktop-contact.jpg) | [Mobile](after/mobile-contact.jpg) |

The before captures are from the existing Follow the Query visual review. The after folder contains all eight stations at 1440 × 900, 1280 × 800, 768 × 1024 and 390 × 844 with both motion preferences. Files with `-reduced-` use reduced motion. The production browser suite captures these when `QUERY_CAPTURE=1`.

The Edge runs used software WebGL at desktop, laptop and tablet widths. The 390 × 844 viewport exercised the lightweight fallback. Performance on physical devices remains unmeasured.

The production build, lint, type check and all 23 Playwright tests passed. The browser tests cover navigation, scroll reversal, keyboard gallery controls, clicking a rendered 3D monitor, case-study dialogs, certificate filtering, email copying, a JavaScript-disabled fallback and automated WCAG A/AA checks.

[Missing credentials, project evidence and experience dates](../../.planning/QUERY-REDESIGN.md)
