import { translate } from "./i18n";
import { safeUrl, type Listing } from "./model";
import { renderPrice } from "./price-view";

const escape = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ]!,
  );

const arrow = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>`;
const rendered = new WeakMap<HTMLElement, string>();

export function homeHeroMarkup(): string {
  return `<section class="home-intro" aria-labelledby="home-title">
    <div class="home-intro-copy">
      <p class="eyebrow">A clearer view of home</p>
      <h1 id="home-title"><span>Find your</span><br><em>next place.</em></h1>
      <p class="home-intro-description">From your first home to a new horizon. Discover property, connect directly, and make your next move.</p>
      <div id="home-search-slot" class="home-intro-search"></div>
      <div class="home-intro-note"><span class="home-inventory-total" data-loaded-count data-user-content>0</span> <span data-home-listing-label data-i18n="listings loaded">listings loaded</span><span class="home-note-divider" aria-hidden="true"></span><span>Open to explore. Free to publish.</span></div>
    </div>
    <figure class="home-intro-art">
      <img class="home-architecture" src="/assets/images/home-residence.jpg" alt="Modern residence with expansive windows, a sunlit terrace, and a swimming pool" width="1400" height="933" decoding="async" fetchpriority="high">
      <div class="home-photo-label"><span class="home-photo-index" aria-hidden="true">SE / 01</span><span>A different perspective.<br><strong>A world of possibilities.</strong></span></div>
      <figcaption class="home-art-caption">Architectural inspiration. Not a property listing.</figcaption>
    </figure>
  </section>
  <section class="home-values" aria-label="The Screen Estate approach"><div><span class="home-value-number" aria-hidden="true">01</span><p><strong>A wider perspective</strong><span>Explore places near and far.</span></p></div><div><span class="home-value-number" aria-hidden="true">02</span><p><strong>A direct connection</strong><span>Get to know the publisher.</span></p></div><div><span class="home-value-number" aria-hidden="true">03</span><p><strong>Your next move, your way</strong><span>No account needed to browse.</span></p></div></section>
  <section class="home-recent" aria-labelledby="home-latest-title"><div class="home-recent-heading"><p class="eyebrow">Just arrived</p><h2 id="home-latest-title" class="home-latest-heading">New to the network</h2></div><div id="home-spotlight" hidden></div></section>`;
}

export function renderHomeSpotlight(
  root: HTMLElement,
  listings: Listing[],
  options: {
    href: (listing: Listing) => string;
  },
): void {
  const active = listings
    .filter((listing) => listing.status === "active")
    .sort((a, b) => b.createdAt - a.createdAt || a.id.localeCompare(b.id));
  const cards: string[] = [];
  for (const listing of active) {
    if (cards.length === 3) break;
    const href = options.href(listing).trim();
    // Resolve relative app routes too, but never allow executable URL schemes.
    try {
      const url = new URL(href, "https://vastgoed.invalid/");
      if (url.protocol !== "https:" || url.username || url.password) continue;
    } catch {
      continue;
    }
    const image = listing.images.map(safeUrl).find((url) => url !== null);
    const transaction =
      listing.transaction === "sale"
        ? "For sale"
        : listing.transaction === "rent"
          ? "For rent"
          : "Property";
    cards.push(`<li><a class="home-spotlight-card" href="${escape(href)}" data-listing-id="${escape(listing.id)}">
      ${image ? `<img class="home-spotlight-image" src="${escape(image)}" alt="" referrerpolicy="no-referrer" loading="eager" decoding="async">` : `<svg class="home-spotlight-placeholder" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false"><path d="M12 65V31L40 13l28 18v34H12Z M30 65V46a10 10 0 0 1 20 0v19 M8 31 40 9l32 22"/></svg>`}
      <div class="home-spotlight-copy">
        <span class="home-spotlight-kicker">${transaction}</span>
        <span class="home-spotlight-title" data-user-content>${escape(listing.title)}</span>
        <span class="home-spotlight-location" data-user-content>${escape([listing.location, listing.country].filter(Boolean).join(", "))}</span>
        <span class="home-spotlight-price" data-user-content>${renderPrice(listing)}</span>
      </div>
      ${arrow}
    </a></li>`);
  }
  if (!cards.length) {
    root.hidden = true;
    root.replaceChildren();
    rendered.delete(root);
    return;
  }

  const markup = `<ol class="home-spotlight-list" aria-labelledby="home-latest-title">${cards.join("")}</ol>`;
  if (rendered.get(root) !== markup) {
    root.innerHTML = markup;
    rendered.set(root, markup);
  }
  root.hidden = false;
  translate(root);
}
