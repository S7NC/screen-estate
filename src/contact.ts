import { translate } from "./i18n";

export function renderContact(root: HTMLElement): void {
  root.className = "page-shell contact-page";
  root.setAttribute("aria-label", "Contact");
  root.innerHTML = `<section class="contact-panel" aria-labelledby="contact-title">
    <p class="eyebrow">Contact</p>
    <h1 id="contact-title">Let's connect.</h1>
    <p class="contact-description">Have a question, an idea, or want to work together? Connect with us on Nostr.</p>
    <p>To report a listing, send its link and your concerns to our Nostr contact.</p>
    <div class="contact-nostr" data-user-content><a class="text-link" href="https://primal.net/p/npub1vastg0edsr4jl4aajj3t6z7v3wm8z607erc3nwzpj5spt4y3jnhq4zd6g3" target="_blank" rel="noopener noreferrer">Nostr <span aria-hidden="true">&#8599;</span></a><code>npub1vastg0edsr4jl4aajj3t6z7v3wm8z607erc3nwzpj5spt4y3jnhq4zd6g3</code></div>
    <a class="text-link" href="/search/">Back to property search</a>
  </section>`;
  document
    .querySelector<HTMLElement>(".publish-section")
    ?.setAttribute("hidden", "");
  translate(root);
}
