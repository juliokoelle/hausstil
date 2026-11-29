# Company logo sources (fetched 29 Nov 2026, the companies' own sites only)

Our own copies, so the page never depends on another server. They replace the app's logo where it was wrong or lived on another origin (`LOGOS` in `main-b.js`).

- `starnotch.app.webp`: the Nova face from Starnotch's header mark, copied from the public site's repository, `~/projects/starnotch-site-public/assets/astra/nova/neutral.webp`. The header mark is this face plus the word "Starnotch" (`index.html` line 47 there); the page sets the word next to it. The app's logo for Starnotch was a mascot picture (`happy@xl.webp`).
- `gradium.ai.svg`: https://gradium.ai/_next/static/media/logo-large.d5a2dbe3.svg, the "Gradium" wordmark in the header of https://gradium.ai/. The app's logo for Gradium was a product photo from their menu.
- `vonage.com.svg`: https://developer.vonage.com/_nuxt/vonage-logo.BqMLbflE.svg, the Vonage logo in the header of Vonage's developer site. https://www.vonage.com/ answers automated requests with a bot check, so the logo comes from Vonage's own developer site. Our copy keeps only the Vonage mark and wordmark (the file's own clip group, 121 px wide); the word "DEVELOPER" next to it is cut off. The file is white (made for a dark header); the page shows it dark on Vonage's white background. The app only had a favicon that does not load.
- `trinksate.de.svg`: https://trinksate.de/favicon.svg, SATE's own icon (a small mark, so the page sets the name "SATE" next to it).
- `thedelta.io.png`: https://thedelta.io/logo.png, the logo in the header of https://thedelta.io/. The file is white (made for a dark header); the page shows it dark on The Delta's light background.
- `tavily.com.svg`: https://www.tavily.com/logos/tavily-full.svg, the logo in the header of https://www.tavily.com/.
- `deepmind.google.svg`: https://storage.googleapis.com/gdm-deepmind-com-prod-public/media/images/0xBk-c8kzB5UTrWs/nav__gdm-lockup__light.height-25.svg, the Google DeepMind lockup in the header of https://deepmind.google/ (served from Google's own storage).
- `qlykr.com.png`: https://www.qlykr.com/brand/qlykr-crt-blau.png, the hourglass mark in the header of https://www.qlykr.com/. Its name inside the mark is too small to read on a tile, so the page sets the name "Qlykr" next to it.
