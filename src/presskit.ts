import { translate } from "./i18n";
import "../assets/css/presskit.css";

export function renderPresskit(root: HTMLElement): void {
  root.className = "page-shell presskit-page";
  root.setAttribute("aria-label", "Presskit");
  root.innerHTML = `<header class="presskit-heading">
    <p class="eyebrow">Screen Estate / Presskit</p>
    <h1>Presskit</h1>
    <div class="presskit-intro">
      <p>Original artwork and a few words about what we are building. For stories, references, and introductions to Screen Estate.</p>
      <a class="button" href="/assets/presskit/screen-estate-presskit.zip" download="screen-estate-presskit.zip">Download the presskit <span>ZIP</span></a>
    </div>
  </header>
  <section class="presskit-artwork" aria-labelledby="presskit-artwork-title">
    <div class="presskit-section-heading">
      <p class="eyebrow">01 / The artwork</p>
      <h2 id="presskit-artwork-title">One signature. Two inks.</h2>
      <p>Original vector artwork, ready to scale.</p>
    </div>
    <div class="presskit-specimens">
      <figure class="presskit-specimen presskit-specimen-light">
        <div class="presskit-preview"><img src="/assets/images/screen-estate-dark.svg" width="620" height="120" alt="Complete Screen Estate wordmark in dark ink"></div>
        <figcaption><span>Dark ink / light surface</span><a href="/assets/images/screen-estate-dark.svg" download="screen-estate-dark.svg">Download SVG</a></figcaption>
      </figure>
      <figure class="presskit-specimen presskit-specimen-dark">
        <div class="presskit-preview"><img src="/assets/images/screen-estate-light.svg" width="620" height="120" alt="Complete Screen Estate wordmark in light ink"></div>
        <figcaption><span>Light ink / dark surface</span><a href="/assets/images/screen-estate-light.svg" download="screen-estate-light.svg">Download SVG</a></figcaption>
      </figure>
    </div>
    <p class="presskit-guidance">Keep the original proportions and the full wordmark. Leave breathing room around the artwork and choose the ink that contrasts with your background. The SVGs contain the artwork; no font files are needed or included.</p>
  </section>
  <section class="presskit-mission" aria-labelledby="presskit-mission-title">
    <div class="presskit-section-heading">
      <p class="eyebrow">02 / The mission</p>
      <h2 id="presskit-mission-title">An open door to property.</h2>
      <a class="text-link" href="/assets/presskit/MISSION.md" download="MISSION.md">Download mission / Markdown</a>
    </div>
    <div class="presskit-mission-copy">
      <p class="presskit-lead">Screen Estate exists to make property publishing open, free, and direct.</p>
      <p>Anyone can publish property listings and search for property for free. People connect directly with the publisher to ask questions, arrange a viewing, and discuss the next steps.</p>
      <p>Built on Nostr, an open communication protocol, the network uses public, digitally signed listings rather than a closed listing database. Publishers use an independent, key-based identity that can travel across compatible Nostr services. Open listings and portable identity help people participate without tying their presence to a single platform.</p>
      <p>Our aim is a real estate network where access to publishing and direct communication is open to everyone.</p>
      <aside class="presskit-editorial-note"><strong>Editorial note.</strong> A signature links a listing to its publishing key. It does not verify the publisher's identity, property ownership, or the accuracy of the listing. Always make your own checks before making a commitment.</aside>
    </div>
  </section>
  <div class="presskit-colophon"><span>Screen Estate / Property, without borders.</span><a href="/about/">More about the network</a></div>`;
  document
    .querySelector<HTMLElement>(".publish-section")
    ?.setAttribute("hidden", "");
  translate(root);
}
