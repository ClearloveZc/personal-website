# Zhenchao Chai

[zhenchaochai.github.io](https://zhenchaochai.github.io/)

A personal site covering my internships in AI and software engineering, network security research at BUPT, and selected projects. The site uses static HTML, CSS, inline SVG and vanilla JavaScript. It makes no requests for third-party assets and has no build step.

## Run locally

From the repository root, run `python3 -m http.server 8000` and open [localhost](http://localhost:8000/). You can also open `index.html` directly. Clipboard support requires HTTPS or localhost.

## Edit the site

- `index.html` contains the introduction, internships, research, project summaries, education, links and the detail templates inside each article.
- `styles.css` defines typography, responsive layouts, system light and dark colors, and reduced-motion behavior.
- `site.js` manages navigation, accessible dialogs, the email copy action, the research illustration, and the two SVG project illustrations.
- `field.js` projects a seeded 3D point cloud onto a canvas. It renders on resize or interaction and stops drawing when the shape settles.
- `monogram.svg` is the site icon.

## Publish

GitHub Pages serves the root of `main` in each repository over HTTPS. The `.nojekyll` file skips Jekyll. Keep asset paths relative so the site works at both addresses and on localhost.

- [zhenchaochai.github.io](https://zhenchaochai.github.io/) publishes from [ZhenchaoChai/zhenchaochai.github.io](https://github.com/ZhenchaoChai/zhenchaochai.github.io).
- [clearlovezc.github.io/personal-website](https://clearlovezc.github.io/personal-website/) publishes from [ClearloveZc/personal-website](https://github.com/ClearloveZc/personal-website).

To update both sites, commit changes to `ClearloveZc/personal-website` on `main`, then use **Sync fork** and **Update branch** in `ZhenchaoChai/zhenchaochai.github.io`. Check the [primary deployment](https://github.com/ZhenchaoChai/zhenchaochai.github.io/actions) and the [original deployment](https://github.com/ClearloveZc/personal-website/actions) after syncing.

## Design and credits

The visual design draws on [Apple Design Skill](https://github.com/dickwu/apple-design-skill). The initials, interactive point cloud, network illustration and project illustrations are original. GitHub, LinkedIn, TikTok and ByteDance marks are adapted from [Simple Icons v13](https://github.com/simple-icons/simple-icons/tree/13.0.0), under [CC0](https://github.com/simple-icons/simple-icons/blob/13.0.0/LICENSE.md). Trademarks belong to their respective owners.
