# Alchemy Painter: product page

This repository holds only the description page of **Alchemy Painter**, a texture painting add-on for Blender 4.5 to 5.3. It does not contain the add-on.

Live page: https://blenderprocedural.github.io/alchemy-painter/

## Embedding

The store description shows the page in an iframe; the code stands in `store/description_iframe.html` of the delivery. Inside a frame (or with `?embed=1`) the page is laid out 832 px wide and zoomed to the width of the frame, so its height is always the same multiple of its width and the iframe's `aspect-ratio` fits at any column width. The frame never scrolls.

After a change of the page's length, open `embed-preview.html` through a web server, read the new height at the top and put it into the iframe in both places. Raise the `?v=` number when files change: GitHub Pages lets browsers keep them for about ten minutes.

Inside a frame, `assets/embed.js` opens links in a new tab and posts `{type: "alchemy-painter-height", height}` to the page around it.

## Contents

- `index.html`, `assets/`: the page, its style and scripts. `loops.js` plays the silent loops when they come into view, `page.js` drives the steps of the project, the window recordings and the chapters of the tutorial
- `docs.html`: the documentation, made from the user guide, with `assets/docs.css`
- `release.js`: the version, the size and the YouTube ids of the two films. The ids stand in the iframes of `index.html` too
- `embed-preview.html`: the page inside an 832 px column, as the store shows it
- `media/`: silent loops with their first pictures (`ui_*` are recordings of Blender, `phys_1` ... the physics brushes, five in a film, `phys_s1` ... the same in rows of three for phones, the others renders), and `docs/`, the pictures of the documentation
- `images/balls/`: smart materials on the preview model of the shelf; `images/store/`: pictures of the store; `images/email/`: pictures of the launch email
- `fonts/`: Inter, under the SIL Open Font License 1.1
- `404.html`: what GitHub Pages shows for an address that does not exist

The renders are made with Cycles. The truck is Monster Truck by vvaris (CC0). The spaceship is a bought model: it is only shown, never included.

© Blender Procedural. All rights reserved.
