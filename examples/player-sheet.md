# Player sheet

`playerSheet()` adds a button to Grove's persistent audio player that opens
a panel of your content above or below it. Use it with the SCSS below; the
JavaScript alone doesn't position the panel.

## Hello world

Add to your theme's JavaScript:

```js
import { playerSheet } from '@5mts/canopy/player-sheet.js';

playerSheet({ trigger: 'Hi', content: '<p>Hello, world!</p>' });
```

And to its SCSS:

```scss
@use 'pkg:@5mts/canopy/patterns' as *;

@include player-sheet { background: white; padding: 1rem; }
```

A "Hi" button appears after the stream name in the player. Clicking it shows
the paragraph above or below the player, whichever side has room.

## Live captions

This adds a "CC" button after the stream name in the player. The first open
loads a captions embed into the sheet; later clicks show and hide it.

```js
import { playerSheet } from '@5mts/canopy/player-sheet.js';

let loaded = false;

playerSheet({
  trigger: '<svg width="28" height="20" viewBox="0 0 28 20" aria-hidden="true">'
    + '<rect x="1" y="1" width="26" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2"/>'
    + '<text x="14" y="14.5" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">CC</text>'
    + '</svg>',
  content: '<div id="captions"></div>',
  label: 'Live captions',
  onToggle(open) {
    if (!open || loaded) return;
    loaded = true;
    const script = document.createElement('script');
    script.src = 'https://captions.example.org/embed.js';
    script.dataset.target = '#captions';
    document.head.append(script);
  },
});
```

`trigger` and `content` take an element or an HTML string. A `button`
element is used as is; anything else goes inside a new button. Icon-only
triggers need a `label`.

## SCSS

```scss
@use 'pkg:@5mts/canopy/patterns' as *;

@include player-sheet {
  background: white;
  color: black;
  padding: 1rem;
  box-shadow: 0 0 40px rgb(0 0 0 / 20%);
}

.canopy-player-sheet-toggle {
  opacity: 0.7;
  &[aria-expanded='true'] { opacity: 1; }
}
```

The mixin positions the sheet across the player's full width and gives the
button a plain reset. Put the sheet's colors, spacing, and height in the
block; narrow it with `left`, `right`, or `max-width`. If you change
`sheetClass` or `toggleClass`, pass the same names:
`player-sheet('my-sheet', 'my-toggle')`.

## Above or below

Grove fixes the player to the bottom of small screens and sticks it near the
top from 768px. Themes often pin it to the bottom at every width, as
`audio-player-bottom` does. So the script doesn't guess from the viewport
width: each time a sheet opens, and on resize while open, it compares the
space above and below the player and opens toward the larger side. The SCSS
reads the result from `data-canopy-sheet-side="above"` or `"below"`.

Pass `side: 'above'` or `side: 'below'` to fix the side instead.

## Options

| Option | Default | Effect |
|---|---|---|
| `trigger` | required | Button content, or a `button` element |
| `content` | required | Sheet content, or the element to use as the sheet |
| `label` | none | `aria-label` for the button if it has none |
| `after` | `.BrightspotPersistentPlayer-streamInfo` | Selector inside the player; the button goes after the first match |
| `side` | `'auto'` | `'above'`, `'below'`, or measured |
| `sheetClass` | `canopy-player-sheet` | Class added to the sheet |
| `toggleClass` | `canopy-player-sheet-toggle` | Class added to the button |
| `closeOnEscape` | `false` | Escape closes the sheet and focuses the button |
| `onToggle` | none | Called as `onToggle(open, sheet)` after each change |

## Details

- The sheet has `hidden` while closed and an `id` if it had none; the button
  points to it with `aria-controls` and tracks state in `aria-expanded`.
- Opening a sheet closes any other sheet.
- The button and sheet are put back if Grove re-renders the player. Pages
  without the player are left alone.
- `playerSheet()` returns a function that removes the button and sheet,
  closing the sheet first if it is open.
