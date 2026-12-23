# Echo & Altar Records

The label's website: one card per release and one per salon, laid out as an altar.

## Folders

- `docs/`: the finished website. Plain HTML, images and fonts, so any web host can serve this folder as it is.
- `src/`: the page sources. Make changes here.
- `build.mjs`: turns `src/` into `docs/`.

## Change something

1. Edit a page in `src/`.
2. Run `node build.mjs` (Node 18 or later, nothing to install).
3. Commit both `src/` and `docs/`.

Images live in `docs/images/`.

## Add a card

Add an entry with its `date` to the `all` list in `src/index.html`. The newest release goes in the middle on its own, older ones move outwards, and salons sit outermost.

## Put it online with GitHub Pages

In the repository: Settings > Pages > Deploy from a branch > `main`, folder `/docs`.

## Fonts

Cinzel and Open Sans, under the SIL Open Font License. The licences are in `docs/fonts/`.
