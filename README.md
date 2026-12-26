# Product page of Alchemy Painter

A static page: no build step, no trackers. The only thing it loads from elsewhere is its font (Google Fonts) and, once you set the ids, the YouTube player.

| File | What it is |
|---|---|
| `index.html` | the product page |
| `docs.html` | the documentation, made from the user guide |
| `release.js` | version, size and the two YouTube ids: change these for a new release |
| `embed-preview.html` | shows the page as the store will show it, and measures its height |
| `assets/`, `media/`, `images/` | styles, scripts, films, pictures |

## Where it is online

The page stands at https://blenderprocedural.github.io/alchemy-painter/. It comes from the public repository `alchemy-painter` of the account `BlenderProcedural` (GitHub Pages, branch `main`, folder `/`). To change it, change the files there and push; a minute later the page is new. The largest file is `media/tutorial.mp4` (about 80 MB). The website of GitHub takes files up to 25 MB, so use GitHub Desktop or `git push` for the films.

In the store, paste `../store/description_iframe.html` into the description of the product.

## The films

`film` and `tutorial` in `release.js` take the part of the YouTube address after `watch?v=`. While they are empty, the page plays `media/film.mp4` and `media/tutorial.mp4`. A click on a chapter works with both.

## If you change the page

The store shows the page in a frame of a fixed shape. After a change of its length, open `embed-preview.html` through a web server, read the new height at the top and put it into `description_iframe.html` in both places.
