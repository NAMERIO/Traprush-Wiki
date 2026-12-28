# TrapRush Wiki

The wiki for [TrapRush](https://traprush.io): items and traps, maps, skins, hats, the shop, the battle pass and
guides. It is a static site hosted on GitHub Pages.

## Develop

```sh
pnpm install
pnpm dev
pnpm build
pnpm typecheck
```

`pnpm build` also writes an HTML file for every page (`/items/laser/`), the pictures for link previews and the
sitemap, and fails when a link, picture or sound is broken. Use `pnpm preview` to open the result.

## Update from the game

The numbers, texts, pictures and sounds in `apps/wiki/public` come from the game's own code. With the game in `../traprush`
(or the folder in `TRAPRUSH_DIR`), its packages installed, and Chrome on your computer:

```sh
pnpm extract
pnpm extract data
```

The first one draws every picture and clip and records every sound again. The second only updates the numbers and texts.
