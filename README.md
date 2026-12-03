# Gamebrew

MIS321 interface prototype for a no-code game creation platform. [Open the GitHub Pages site](https://suladzhan.github.io/ai-instant-game-buider-ui-mis-321/).

- Home `#/` accepts and validates a guest game idea and can save it for the current browser tab.
- Registration `#/register` validates sample entries, requests an age range and previews the Creator signup experience.
- Game Gallery `#/explore` searches and filters nine fictional public game listings. Search, filters and sorting are reflected in the URL.
- Game Details `#/games/:id` displays a moving preview, the original creator, the game concept and a remix handoff to demo registration. Play Cloudroot Peak, Dune Dash, Emberline Run or Pulse Range from their detail pages. The Lantern Below has an interactive camera.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

The production build lives in `dist/`. GitHub Pages serves the root of the `gh-pages` branch. Publish the contents of `dist/` to that branch with an empty `.nojekyll` file. Routes use URL fragments so detail links and filtered galleries can open directly on static hosting.

This prototype uses local sample listings, nine moving previews, three playable 3D games, one playable 2D game and an explorable 3D scene. Videos only play in view. Pause previews from the Home, Gallery or Details page. Users with a reduced-motion preference start with static images. The soundtrack is enabled by default. Browsers that limit autoplay start the track on the first interaction. The Music button remembers the listener’s choice across visits. Navigation uses a short blur and slide where supported, with an instant transition for reduced-motion users. It saves only guest game ideas and pending remix IDs in tab session storage. Demo registration creates no account, sends no email and stores no registration entries. AI generation, playable games, publishing user games and community actions belong to the full product.

The [requirements traceability matrix](UI_REQUIREMENTS_TRACEABILITY.md) links the prototype to the four MIS321 phases and lecture. Original coursework is kept in the local project folder. See [asset credits](ASSET_CREDITS.md) for art and font licensing.
