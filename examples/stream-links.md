# Live stream links

`streamLinks()` turns links to your home page that end in `#stream-name=`
or `#stream-id=` into buttons that play that stream in Grove's persistent
player. Editors can then start a stream from any menu or page link.

## JavaScript

Call it once in your theme:

```js
import { streamLinks } from '@5mts/canopy/stream-links.js';

streamLinks();
```

Pass `{ linkClass: 'my-stream-link' }` to change the class added to each
button (default: `canopy-stream-link`).

## Add a link in the CMS

Link to the site's home page, with no path, and add the stream's name or
id after `#`:

```html
<a href="https://www.example.org/#stream-name=WTRN">Listen live</a>
<a href="https://www.example.org/#stream-id=stream-00000177-6a47-df44-a377-6f7776ce0001">Listen live</a>
```

Find both values in the player's station list. In your browser's developer
tools, each station is a `ps-stream` element with `data-stream-name` and
`data-stream-id` attributes. Names ignore case and surrounding spaces; ids
must match exactly.

Each matching link becomes:

```html
<ps-stream data-stream-name="WTRN" data-stream-id="stream-…" data-canopy-stream-link>
  <ps-stream-url data-stream-format="audio/mp3" data-stream-url="https://…"></ps-stream-url>
  <button type="button" class="NavLink canopy-stream-link">Listen live</button>
</ps-stream>
```

The button keeps the link's attributes, except `href`, `target`, `rel`,
`download`, `ping`, `hreflang`, `referrerpolicy`, and `type`. Styles written
for the link's classes still apply; styles written for `a` elements do not.

## SCSS

```scss
// Let the button take the link's place in flex or grid menus.
ps-stream[data-canopy-stream-link] { display: contents; }

// Zero specificity, so your existing link styles win.
:where(.canopy-stream-link) {
  background: none;
  border: 0;
  padding: 0;
  font: inherit;
  color: inherit;
  cursor: pointer;
}

// Grove sets [playing] on the ps-stream while its stream plays.
ps-stream[playing] > .canopy-stream-link { font-weight: bold; }
```

## Details

- Links stay ordinary links until the player's station list is on the page.
  Before JavaScript runs, or on pages without the player, they open the home
  page.
- Links to other sites, or to a path on your site, are left alone.
- Only the `ps-stream` and its `ps-stream-url` children are copied. The
  list item and Grove's own button are not.
- `streamLinks()` returns a function that stops it.
