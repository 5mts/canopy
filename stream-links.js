// Turn links to the home page with a #stream-name= or #stream-id= hash into
// buttons that play that stream, copied from the persistent player's list.
// Runs on load, content changes, and navigation. Call once from your theme.
//
//   <a href="https://example.org/#stream-name=WTRN">Listen live</a>
//   <a href="https://example.org/#stream-id=stream-0000…">Listen live</a>
//
// Each matching link becomes
//   <ps-stream data-stream-… data-canopy-stream-link>
//     <ps-stream-url …>
//     <button type="button" class="… canopy-stream-link">Listen live</button>
//   </ps-stream>
//
// Grove's ps-stream handles clicks itself and sets [playing] while its stream
// plays. The button keeps the link's attributes, except link-only ones, so
// existing styles apply. Links stay links until the stream list is on the page.
//
// SCSS uses these names; keep them in sync:
//   data-canopy-stream-link marks the ps-stream made from a link.
//   canopy-stream-link marks the button (linkClass option).

import { onGroveRender } from "./ready.js";

const SOURCE = "[data-streams-list] ps-stream";
const HASH = /^#stream-(name|id)=(.+)$/;
const LINK_ONLY = new Set([
  "href", "target", "rel", "download", "ping", "hreflang", "referrerpolicy", "type",
]);

// Returns a function that stops it.
export function streamLinks(options = {}) {
  const { linkClass = "canopy-stream-link" } = options;
  return onGroveRender(() => {
    const links = document.querySelectorAll('a[href*="#stream-"]');
    if (!links.length) return;
    const streams = [...document.querySelectorAll(SOURCE)];
    if (!streams.length) return; // no player yet; try again on the next render
    for (const link of links) {
      const source = findStream(streams, link);
      if (source) link.replaceWith(build(source, link, linkClass));
    }
  });
}

function findStream(streams, link) {
  if (link.origin !== location.origin || link.pathname !== "/") return null;
  const match = HASH.exec(link.hash);
  if (!match) return null;
  const value = decode(match[2]);
  if (match[1] === "id") {
    return streams.find(s => s.getAttribute("data-stream-id") === value) ?? null;
  }
  const name = fold(value); // Grove's names can carry a trailing space
  return streams.find(s => fold(s.getAttribute("data-stream-name")) === name) ?? null;
}

const fold = text => (text ?? "").trim().toLowerCase();

function decode(text) {
  try { return decodeURIComponent(text); } catch { return text; }
}

function build(source, link, linkClass) {
  const stream = source.cloneNode(false); // attributes only; drop Grove's button
  stream.setAttribute("data-canopy-stream-link", "");
  for (const url of source.querySelectorAll("ps-stream-url")) {
    stream.append(url.cloneNode(true));
  }
  // Grove keeps play state in a plain property; copy it so the first click pauses.
  stream.playing = source.playing;

  const button = document.createElement("button");
  for (const { name, value } of link.attributes) {
    if (!LINK_ONLY.has(name)) button.setAttribute(name, value);
  }
  button.type = "button";
  button.classList.add(linkClass);
  button.append(...link.childNodes);
  stream.append(button);
  return stream;
}
