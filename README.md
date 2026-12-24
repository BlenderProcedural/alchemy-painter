# Product page of Alchemy Painter

A static page: no build step, no trackers. The only thing it loads from elsewhere is its font (Google Fonts) and, once you set the ids, the YouTube player.

| File | What it is |
|---|---|
| `index.html` | the product page |
| `docs.html` | the documentation, made from the user guide |
| `release.js` | version, size and the two YouTube ids: change these for a new release |
| `embed-preview.html` | shows the page as the store will show it, and measures its height |
| `assets/`, `media/`, `images/` | styles, scripts, films, pictures |

## Put it online (GitHub Pages)

1. Make a public repository named `alchemy-painter` in the account `blenderprocedural` and upload the contents of this folder to its main branch. The largest file is `media/course.mp4` (about 70 MB). The website of GitHub takes files up to 25 MB, so use GitHub Desktop or `git push`, or set the YouTube ids first and leave the two films out.
2. In the repository open **Settings > Pages**, choose **Deploy from a branch**, `main`, `/ (root)`.
3. After a minute the page stands at `https://blenderprocedural.github.io/alchemy-painter/`.
4. Paste `../store/description_iframe.html` into the description of the product.

## The films

`film` and `course` in `release.js` take the part of the YouTube address after `watch?v=`. While they are empty, the page plays `media/film.mp4` and `media/course.mp4`. A click on a chapter works with both.

## If you change the page

The store shows the page in a frame of a fixed shape. After a change of its length, open `embed-preview.html` through a web server, read the new height at the top and put it into `description_iframe.html` in both places.
