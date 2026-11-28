---
name: raycast-on-brand
description: Use before creating anything Raycast shows to the outside world (copy, slides, pages, emails, graphics). Applies Raycast's colors, typography, motion and voice, and checks the result against the brand rules.
---

# Working on-brand for Raycast

1. Read `brand/identity.md` and `brand/voice.md` in this repository.
2. Use only these colors: Raycast Red `#ff6363` (primary), Obsidian Base `#07080a` (background), Carbon Frame `#1b1c1e` (surface), Keycap Silver `#e6e6e6` (accent), Pure White `#ffffff` (text), Slate Silver `#9c9c9d` (muted), Graphite Ink `#2f3031` (border).
3. Use only these typefaces: Inter, GeistMono.
4. Write like this: concise, craft-obsessed, direct, developer-native, approachable. Never: Avoid enterprise buzzwords, inflated marketing hype, or vague abstract claims; Do not write long multi-clause hero statements; keep display headlines to 3–6 words and subheads under two lines; Avoid talking down to users or hiding technical details when developers want to know how things work under the hood.
5. Follow every rule in `brand/rules.md`. The most important:
   - Use #07080a as the default page canvas and reserve #ff6363 for the logo mark, atmospheric hero lighting, active focus borders, and highlighted links rather than large flat fills.
   - Style primary CTA buttons with an inverted #e6e6e6 background, #2f3031 text, 8px border radius, and 8px 12px padding so they achieve maximum contrast on #07080a.
   - Separate dark glass and card surfaces with hairline translucent white borders (#ffffff1a or #ffffff0f) and 1px solid ring shadows (rgb(27, 28, 30) 0px 0px 0px 1px) rather than heavy outer drop shadows.
   - Use Inter across all marketing and UI copy: 64px weight 600 (line-height 1.1) for hero h1, 18px weight 400 for lead paragraphs, and 14px weight 500 for navigation and primary buttons.
   - Render technical requirements, CLI install hints, and shortcut metadata in GeistMono at 12px–13px using muted text (#9c9c9d or translucent white).
   - Constrain primary content to 1204px (--container-width, up to 1280px max) beneath a floating 76px-tall navigation bar with 16px corner radius inset 16px from the top viewport edge.
6. Before you hand anything over, check colors, fonts and contrast against the rules. If tone or fit is uncertain, ask a person.
