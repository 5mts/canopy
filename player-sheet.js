// Add a button to Grove's persistent player that opens a sheet of your content
// above or below it. Grove fixes the player to the bottom on small screens and
// sticks it near the top from 768px; themes often pin it to the bottom at every
// width. So the side is measured, not assumed: the sheet opens toward the larger
// space between the player and the viewport edge. Use with the player-sheet
// SCSS mixin, which positions the sheet from that measurement.
//
//   playerSheet({
//     trigger: '<svg …></svg>',   // element or HTML; wrapped in a button unless it is one
//     content: '<p>Hello</p>',    // element or HTML shown in the sheet
//     label: 'Live captions',     // accessible name for an icon-only trigger
//   });
//
// Runs on load, content changes, and navigation. Returns a function that
// removes the button and sheet. Opening a sheet closes other sheets.
//
// SCSS uses these names; keep them in sync:
//   canopy-player-sheet marks the sheet (sheetClass). It has hidden while
//     closed and data-canopy-sheet-side="above" or "below" while open.
//   canopy-player-sheet-toggle marks the button (toggleClass); aria-expanded
//     tracks its state.

import { onGroveRender } from "./ready.js";
import { grove } from "./selectors.js";

const STREAM_INFO = ".BrightspotPersistentPlayer-streamInfo";
const SIDES = ["auto", "above", "below"];

let uid = 0;
const sheets = new Set();  // setters for every sheet, so opening one closes the rest
const buttons = new Set(); // placed triggers, so sheets sharing an anchor line up instead of fighting

export function playerSheet(options = {}) {
  const {
    trigger,
    content,
    label,
    after = STREAM_INFO,          // the trigger goes after the player's first match
    side = "auto",
    sheetClass = "canopy-player-sheet",
    toggleClass = "canopy-player-sheet-toggle",
    closeOnEscape = false,        // Escape also focuses the trigger
    onToggle,                     // onToggle(open, sheet)
  } = options;
  if (!trigger || !content) throw new Error("[canopy] playerSheet needs trigger and content");
  if (!SIDES.includes(side)) {
    throw new Error(`[canopy] playerSheet: side must be auto, above, or below (got '${side}')`);
  }

  const sheet = toElement(content);
  sheet.classList.add(sheetClass);
  sheet.hidden = true;
  if (!sheet.id) sheet.id = `canopy-player-sheet-${++uid}`;
  if (side !== "auto") sheet.dataset.canopySheetSide = side;

  const button = toButton(trigger);
  button.type = "button";
  button.classList.add(toggleClass);
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", sheet.id);
  if (label && !button.hasAttribute("aria-label")) button.setAttribute("aria-label", label);

  let isOpen = false;

  function measure() {
    const rect = sheet.parentElement.getBoundingClientRect();
    return window.innerHeight - rect.bottom >= rect.top ? "below" : "above";
  }

  function set(open) {
    if (open === isOpen) return;
    isOpen = open;
    if (isOpen) {
      for (const other of sheets) if (other !== set) other(false);
      if (side === "auto") sheet.dataset.canopySheetSide = measure();
    }
    sheet.hidden = !isOpen;
    button.setAttribute("aria-expanded", String(isOpen));
    onToggle?.(isOpen, sheet);
  }

  button.addEventListener("click", () => set(!isOpen));

  const onResize = () => {
    if (isOpen && side === "auto") sheet.dataset.canopySheetSide = measure();
  };
  window.addEventListener("resize", onResize);

  if (closeOnEscape) {
    const onKey = (event) => {
      if (event.key !== "Escape" || !isOpen) return;
      set(false);
      button.focus();
    };
    button.addEventListener("keydown", onKey);
    sheet.addEventListener("keydown", onKey);
  }

  // Only write when out of place; repeated writes would keep triggering onGroveRender.
  function place() {
    const player = document.querySelector(grove("audio-player"));
    if (!player) return;
    if (sheet.parentElement !== player) player.append(sheet);
    const anchor = player.querySelector(after);
    if (!anchor || follows(anchor, button)) return;
    let ref = anchor;
    while (buttons.has(ref.nextElementSibling)) ref = ref.nextElementSibling; // after earlier sheets' triggers
    ref.after(button);
  }

  const stop = onGroveRender(place);
  sheets.add(set);
  buttons.add(button);

  return () => {
    set(false); // so onToggle hears the close
    stop();
    sheets.delete(set);
    buttons.delete(button);
    window.removeEventListener("resize", onResize);
    button.remove();
    sheet.remove();
  };
}

function follows(anchor, el) {
  return el.parentElement === anchor.parentElement
    && Boolean(anchor.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
}

function toElement(content) {
  if (typeof content !== "string") return content;
  const el = document.createElement("div");
  el.innerHTML = content;
  return el;
}

function toButton(trigger) {
  if (typeof trigger !== "string" && trigger.tagName === "BUTTON") return trigger;
  const button = document.createElement("button");
  if (typeof trigger === "string") button.innerHTML = trigger;
  else button.append(trigger);
  return button;
}
