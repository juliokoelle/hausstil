# Brand audit

_PayPal · generated from https://www.paypal.com/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Conflict: The live homepage capture was intercepted by a bot-protection block screen, preventing automated measurement of production marketing styles.

- Evidence: Measured styles returned empty collections across all properties (`colors: {background:[], text:[], border:[]}`, `fonts: {family:[], headings:[], body:null}`, `fontSizes: []`, `radii: []`, `buttons: []`, `cssVariables: {}`), and the 1440x900 screenshot renders 'You have been blocked. We couldn’t load the security challenge.'
- Suggestion: Re-run style extraction from an allowlisted browser session on `paypal.com` and `developer.paypal.com`, or supply internal brand files to capture the full marketing color palette, buttons, and typography.

## Intentional: PayPal preserves its crisp monochrome black wordmark and uncluttered light-mode hierarchy even on fallback security interstitials.

- Evidence: The screenshot displays the bold `#000000` 'PayPal' wordmark centered on a `#ffffff` background above a single `#f5f5f5` card framed by a `#cccccc` border.
- Suggestion: Maintain this clean, high-contrast monochrome structure across all authentication and security screens to reinforce immediate brand recognition.

## Drift: No branded webfont was loaded or measured on the security-challenge screen, leaving headings and metadata in fallback system sans-serif typography.

- Evidence: `measured.fonts` returned `family: []`, `headings: []`, and `body: null`, and the captured screen renders 'You have been blocked.' and the diagnostic ID in generic system sans-serif.
- Suggestion: Decide whether fallback system fonts are an intentional resilience measure for blocked/offline pages or whether a subsetted brand display font should be inlined for headings.

## Intentional: PayPal maintains a disciplined dual-register copy system across consumer wallet pages and developer documentation.

- Evidence: `paypal.com` uses concise benefit-first imperatives ('Send in seconds.', 'Request money easily.', 'No late fees.') while `developer.paypal.com` uses structured technical phrasing ('Build powerful payment experiences with PayPal APIs, SDKs, and integration guides.').
- Suggestion: Document both consumer and developer registers side by side in the brand system so agents apply the right level of warmth and technical precision per surface.

## Conflict: Reassuring consumer trust messaging contrasts with the abrupt, low-guidance UX of the security-block screen and external support sentiment.

- Evidence: Site copy emphasizes 'peace of mind' and effortless usability, whereas the captured error screen states only 'You have been blocked.' and 'We couldn’t load the security challenge.' above a small 'Submit feedback' link and raw reference ID (`ID: 0d2d4002-7895-9898-317b-d1582f2de9d8`), echoing external Trustpilot reviews citing unhelpful support.
- Suggestion: Rewrite security-block microcopy to match PayPal's pragmatic, reassuring voice with clear recovery steps (retry action, browser troubleshooting tips, and a direct Help Center link).
