# FarFuture

FarFuture’s studio website: a single screen with no page scroll. To preview it, serve the folder (for example `python3 -m http.server`) and open it in a browser.

## Work reel

The work cards drift sideways in an endless loop (`assets/reel.js`). Hovering over a card or focusing it brings the reel to a stop. You can also drag it or use the mouse wheel. Only the cards on screen play their videos. With reduced motion on, the reel becomes a normal horizontal scroller and each card shows its poster image.

The cards are Tessera UI component demos: Holographic Sticker, Ambient Weather, Fireworks, Window Bloom, Scratch Card and Waving Flag. Each one has five files in `assets/work/`, named after the component:

- `*.alpha.mov`: transparent HEVC, for Safari
- `*.alpha.webm`: transparent VP9, for Chrome and Edge
- `*.av1.mp4` and `*.mp4`: opaque fallbacks for other browsers
- `*.webp`: the poster image

## SEO and link previews

Search and sharing details live in the `<head>` of `index.html`, so none of them add text to the page:

- the title and description
- a canonical URL
- Open Graph and Twitter tags for link previews
- JSON-LD structured data describing the studio

`robots.txt` and `sitemap.xml` sit at the root. Everything assumes the site lives at `https://farfuture.studio/`, so update those URLs if the domain differs.

`assets/og.jpg` is the 1200×630 link-preview image: a screenshot of the homepage. Retake it after changing the header or the cards. The icons in `assets/icons/` are a Geist "F".

## Adding work

To add a card, put its files in `assets/work/` and copy one of the `<li class="card">` blocks in `index.html`. Set the video's `width` and `height` to the clip's real size.
