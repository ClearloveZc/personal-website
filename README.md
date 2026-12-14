# Zhenchao Chai

[zhenchaochai.github.io](https://zhenchaochai.github.io/)

A bilingual personal site covering my internships in AI and software engineering, network security research at BUPT, and selected projects. The site uses static HTML, CSS, inline SVG and vanilla JavaScript. It makes no requests for third-party assets and has no build step.

## Run locally

From the repository root, run `python3 -m http.server 8000` and open [localhost](http://localhost:8000/). You can also open `index.html` directly. Clipboard support requires HTTPS or localhost.

## Languages

Use the globe button in the header to switch between [English](https://zhenchaochai.github.io/?lang=en) and [Simplified Chinese](https://zhenchaochai.github.io/?lang=zh). The language in a shared URL takes priority. On visits without a language parameter the page uses the visitor’s last selection, defaulting to English.

## Edit the site

- `index.html` contains the introduction, internships, research, project summaries, education, links and the detail templates inside each article. Keep Chinese translations alongside the English text in `data-zh` and accessible labels in `data-zh-label`. The two introductions use separate `lang` attributes so each language can have its own emphasis.
- `styles.css` defines typography, responsive layouts, system light and dark colors, and reduced-motion behavior.
- `site.js` manages language selection, navigation, accessible dialogs, the email copy action, the research illustration, and the two SVG project illustrations.
- `field.js` projects a seeded 3D point cloud onto a canvas. Hover to turn the surface and displace nearby particles. Drag for a full turn. Moving away restores the original pose. The canvas stops drawing once it settles and respects reduced motion.
- `monogram.svg` is the site icon. `tiger-brokers.png` is served locally with the other site assets.

## Publish

GitHub Pages serves the root of `main` in each repository over HTTPS. The `.nojekyll` file skips Jekyll. Keep asset paths relative so the site works at both addresses and on localhost.

- [zhenchaochai.github.io](https://zhenchaochai.github.io/) publishes from [ZhenchaoChai/zhenchaochai.github.io](https://github.com/ZhenchaoChai/zhenchaochai.github.io).
- [clearlovezc.github.io/personal-website](https://clearlovezc.github.io/personal-website/) publishes from [ClearloveZc/personal-website](https://github.com/ClearloveZc/personal-website).

To update both sites, commit changes to `ClearloveZc/personal-website` on `main`, then use **Sync fork** and **Update branch** in `ZhenchaoChai/zhenchaochai.github.io`. Check the [primary deployment](https://github.com/ZhenchaoChai/zhenchaochai.github.io/actions) and the [original deployment](https://github.com/ClearloveZc/personal-website/actions) after syncing.

## Design and credits

The visual design draws on [Apple Design Skill](https://github.com/dickwu/apple-design-skill). The initials, interactive point cloud, network illustration and project illustrations are original. GitHub, LinkedIn, TikTok and ByteDance marks are adapted from [Simple Icons v13](https://github.com/simple-icons/simple-icons/tree/13.0.0), under [CC0](https://github.com/simple-icons/simple-icons/blob/13.0.0/LICENSE.md). The Tiger Brokers mark comes from [the TIGR icon in ticker-logos](https://github.com/rohitbkamat/ticker-logos/blob/HEAD/ticker_icons/TIGR.png). The OS and A monograms are original initials used in place of official logos for Oideion Studios and Aishang Fashion Technology. Trademarks belong to their respective owners.
