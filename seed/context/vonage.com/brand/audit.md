# Brand audit

_Vonage · generated from https://vonage.com/ on 2026-11-28 · brand v1.0_

What looks intentional, what looks like drift, and where the site contradicts itself.

## Conflict: The homepage capture was intercepted by a Cloudflare bot-verification interstitial rather than Vonage's rendered marketing site.

- Evidence: Measured page title is "Just a moment...", visible copy reads "Performing security verification" with Ray ID a61d01698b979227, and measured cssVariables, radii, shadows, buttons, links, and motion arrays are all empty.
- Suggestion: Re-run visual style extraction from an allowlisted browser session or staging environment to measure Vonage's actual brand colors, custom webfonts, corner radii, elevation, and motion tokens.

## Drift: Browser-default unstyled link blue (#0000ee) appears on the captured landing interstitial instead of a branded interactive color.

- Evidence: Measured text colors include #0000ee at 0.067 weight on the interstitial footer links ('Cloudflare', 'Privacy'), contrasting with #313131 text (0.933 weight) and #d9d9d9 border (1.0 weight).
- Suggestion: Keep #0000ee out of the brand palette and customize the Cloudflare challenge template with Vonage's brand link colors and typography so security screens feel on-brand.

## Drift: Semantic heading hierarchy is broken on multiple crawled pages, using H1 elements for table column headers and confirmation copy.

- Evidence: Crawled pages /communications-apis/identity-insights/pricing and /communications-apis/verify/pricing render multiple H1s ('# **Insight**', '# **Price (Pay per Request)**', '# **Features Included**', '# **Verify API**', '# **SMS API**'), and /blog uses multiple H1s for newsletter confirmation text.
- Suggestion: Restrict H1 strictly to one primary page title per document, use semantic <th> tags for pricing/comparison table headers, and audit live webfont families once past the interstitial.

## Conflict: Published corporate scale figures conflict across pages, and unhydrated template syntax plus copy typos leak onto live pricing pages.

- Evidence: /about-us reports '1.8 million+', whereas /blog/what-does-vonage-do states both '1.6 million registered developers' and '700,000 registered developers'; /communications-apis/sms/pricing exposes '{{ selectedCountry.name }}' and '{{option.title}}'; /communications-apis/verify/pricing misspells 'Ideal' as 'IdeaI'.
- Suggestion: Source shared company metrics from centralized CMS tokens, provide server-rendered defaults for dynamic pricing templates, and run automated editorial QA across pricing pages.

## Intentional: Vonage maintains a disciplined four-tier visual asset taxonomy across its DAM, though empty avatar slots degrade blog cards.

- Evidence: Crawled image paths consistently separate /brand/logos/Vonage_V_Logo_Black.svg, /pictograms/Pictograms_2019_*.svg, custom SVGs (Pricing.svg, Conversation.svg, UC_CC Celebration.svg), and API-dashboard-promo.png; however /blog outputs six empty '![Author Avatar]()' image tags.
- Suggestion: Retain the clear separation between pictograms, editorial illustrations, code views, and photography, and configure a fallback author monogram or hide empty avatar elements on /blog.
