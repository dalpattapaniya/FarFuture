# FarFuture

FarFuture’s studio website, live at https://farfuture.studio: a single screen with no page scroll. To preview it locally, serve the folder (for example `python3 -m http.server`) and open it in a browser.

## Work reel

The work cards drift sideways in an endless loop (`assets/reel.js`). Hovering over a card or focusing it brings the reel to a stop. You can also drag it or use the mouse wheel. Only the cards on screen play their videos. With reduced motion on, the reel becomes a normal horizontal scroller and each card shows its poster image.

The cards are Tessera UI component demos: Holographic Sticker, Ambient Weather, Fireworks, Window Bloom, Scratch Card and Waving Flag. Each one has five files in `assets/work/`, named after the component:

- `*.alpha.mov`: transparent HEVC, for Safari
- `*.alpha.webm`: transparent VP9, for Chrome and Edge
- `*.av1.mp4` and `*.mp4`: opaque fallbacks for other browsers
- `*.webp`: the poster image

## SEO and link previews

None of this adds text to the homepage:

- **`<head>` of `index.html`:** the title and description, a canonical URL, robots preview settings, Open Graph and Twitter tags, and JSON-LD structured data for the studio, the page and each work video (so the videos can appear in Google video results).
- **`sitemap.xml`:** the homepage, plus its preview image and the six videos.
- **`robots.txt`:** allows everyone, including AI assistants.
- **`llms.txt`:** a plain-text summary of the studio for AI assistants like ChatGPT and Perplexity.
- **`404.html`:** unknown URLs get a real 404 instead of a copy of the homepage.
- **`_headers`:** Cloudflare headers that keep `farfuture.pages.dev` and preview deployments out of search, and cache assets for a week.
- **`site.webmanifest` and `assets/icons/`:** the icons. They're a Geist "F".
- **`<32 hex characters>.txt`:** the IndexNow key, which lets the deploy script notify Bing and other engines of changes.

Everything assumes the site lives at `https://farfuture.studio/` and the Pages project is `farfuture`.

`assets/og.jpg` is the 1200×630 link-preview image: a screenshot of the homepage. Retake it after changing the header or the cards.

## Deploying

The site is on Cloudflare Pages. It isn't connected to GitHub yet, so pushing doesn't deploy. To deploy the committed site:

```
npx wrangler login      # once
./scripts/deploy.sh
```

To deploy on every push instead, create a Pages project connected to this GitHub repo (no build command, output directory `/`) and move the `farfuture.studio` domain to it.

## Adding work

To add a card, put its files in `assets/work/` and copy one of the `<li class="card">` blocks in `index.html`. Set the video's `width` and `height` to the clip's real size.
