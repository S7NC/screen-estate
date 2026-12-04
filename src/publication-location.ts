import type { Event as NostrEvent } from "nostr-tools";
import { getLanguage, t } from "./i18n";
import { countryChoices } from "./countries";
import "../assets/css/publication-location.css";

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
let dispose: (() => void) | undefined;

export function mountPublicationLocation(
  form: HTMLFormElement,
  event: NostrEvent | null,
): {
  section: HTMLElement;
  mapHost: HTMLElement;
  refresh(): void;
} {
  dispose?.();
  const section = document.createElement("section");
  section.className = "publication-location";
  section.dataset.publicationLocation = "";
  section.setAttribute("aria-labelledby", "publication-location-title");
  const heading = document.createElement("h3");
  heading.id = "publication-location-title";
  heading.dataset.i18n = "Public location";
  const warning = document.createElement("p");
  warning.className = "publication-location-warning";
  warning.id = "publication-location-warning";
  warning.dataset.i18n =
    "Everything entered here is public, including the exact address and confirmed map coordinates. Only enter information you are entitled to publish.";
  const legalNotice = document.createElement("p");
  legalNotice.className = "publication-location-warning";
  legalNotice.dataset.locationLegalNotice = "";
  legalNotice.dataset.i18n =
    "Local legal requirements are not covered for this country. Review them independently; publication does not certify compliance.";
  const grid = document.createElement("div");
  grid.className = "form-grid";
  const mapHost = document.createElement("div");
  mapHost.dataset.publicationLocationMap = "";
  section.append(heading, warning, legalNotice, grid, mapHost);
  const location = form.elements.namedItem("location") as Control | null;
  const anchor = location?.closest("label") ?? form.querySelector(".form-grid");
  if (anchor) anchor.before(section);
  else form.prepend(section);

  const captions: Record<string, string> = {
    country: "Country",
    jurisdiction: "Region",
    location: "Public address or location",
    street: "Street",
    house_number: "House number",
    unit: "Apartment or unit",
    postal_code: "Postal code",
    municipality: "Town or city",
    latitude: "Latitude (public)",
    longitude: "Longitude (public)",
    location_precision: "Map accuracy",
    full_address_public: "Complete address in public location",
  };
  const labels = new Map<string, HTMLLabelElement>();
  for (const [name, caption] of Object.entries(captions)) {
    let control = form.elements.namedItem(name) as Control | null;
    if (!control) continue;
    const label = control.closest("label");
    if (!label) continue;
    if (name === "country" && !(control instanceof HTMLSelectElement)) {
      const select = document.createElement("select");
      select.name = control.name;
      select.id = control.id;
      select.required = control.required;
      select.add(new Option(control.value, control.value, true, true));
      control.replaceWith(select);
      control = select;
    }
    for (const node of [...label.childNodes])
      if (node !== control) node.remove();
    const text = document.createElement("span");
    text.dataset.i18n = caption;
    label.prepend(text);
    control.setAttribute("aria-describedby", warning.id);
    labels.set(name, label);
    grid.append(label);
  }
  const field = (name: string) =>
    form.elements.namedItem(name) as Control | null;
  const country = field("country");
  const jurisdiction = field("jurisdiction");
  const originalCountry = country?.value;
  const originalJurisdiction = jurisdiction?.value;
  const choose = (control: Control | null, value: string) => {
    if (!control) return;
    if (
      control instanceof HTMLSelectElement &&
      ![...control.options].some((option) => option.value === value)
    ) {
      const option = new Option(value, value);
      option.dataset.userContent = "";
      control.add(option);
    }
    control.value = value;
  };
  const precision = () => {
    if (field("latitude")?.value.trim() && field("longitude")?.value.trim())
      choose(field("location_precision"), "exact");
  };
  let localized = "";
  let localizedRegion = "";
  let previousCountry = country?.value;
  const refresh = () => {
    // Draft restoration can arrive after mount. Never replace supplied metadata.
    if (!event) {
      if (!field("location_precision")?.value) precision();
    }
    previousCountry = country?.value;
    legalNotice.hidden = ["NL", "BE"].includes(country?.value ?? "");
    if (jurisdiction)
      jurisdiction.required =
        country?.value === "BE" &&
        (!event ||
          country.value !== originalCountry ||
          jurisdiction.value !== originalJurisdiction);
    for (const [name, label] of labels) {
      if (label.parentElement !== grid) grid.append(label);
      const hidden =
        (name === "jurisdiction" &&
          ((country?.value === "NL" && jurisdiction?.value === "NL") ||
            (country?.value !== "BE" && !jurisdiction?.value))) ||
        name === "location_precision" ||
        name === "full_address_public";
      if (label.hidden !== hidden) label.hidden = hidden;
      const span = label.querySelector<HTMLElement>("span[data-i18n]")!;
      const text = `${t(captions[name])}${name === "jurisdiction" && country?.value === "BE" ? ` (${t("Required")})` : ""}`;
      if (span.textContent !== text) span.textContent = text;
    }
    heading.textContent = t(heading.dataset.i18n!);
    warning.textContent = t(warning.dataset.i18n!);
    legalNotice.textContent = t(legalNotice.dataset.i18n!);
    const language = getLanguage();
    if (localized !== language) {
      localized = language;
      if (country instanceof HTMLSelectElement) {
        const value = country.value;
        const choices = countryChoices(language);
        if (value && !choices.some(([code]) => code === value))
          choices.push([value, value]);
        country.replaceChildren(
          ...[["", t("Choose a country")], ...choices].map(([code, label]) => {
            const option = new Option(label, code, false, code === value);
            option.dataset.userContent = "";
            return option;
          }),
        );
        country.value = value;
      }
    }
    const regionKey = JSON.stringify([
      language,
      country?.value,
      jurisdiction?.value,
    ]);
    if (localizedRegion !== regionKey) {
      localizedRegion = regionKey;
      if (jurisdiction instanceof HTMLSelectElement) {
        const value = jurisdiction.value;
        const choices = [["", "Choose a region"]];
        if (country?.value === "NL") choices.push(["NL", "Netherlands"]);
        if (country?.value === "BE")
          choices.push(
            ["BE-VLG", "Flanders"],
            ["BE-BRU", "Brussels"],
            ["BE-WAL", "Wallonia"],
          );
        if (value && !choices.some(([code]) => code === value))
          choices.push([value, value]);
        jurisdiction.replaceChildren(
          ...choices.map(([code, caption]) => {
            const option = new Option(
              code === value &&
                !["", "NL", "BE-VLG", "BE-BRU", "BE-WAL"].includes(code)
                ? caption
                : t(caption),
              code,
              false,
              code === value,
            );
            option.dataset.userContent = "";
            // Imported out-of-context regions remain data, not new choices.
            option.hidden =
              !!code &&
              (country?.value === "NL"
                ? code !== "NL"
                : country?.value === "BE"
                  ? !["BE-VLG", "BE-BRU", "BE-WAL"].includes(code)
                  : true);
            return option;
          }),
        );
        jurisdiction.value = value;
      }
    }
  };
  const change = (change: Event) => {
    if (change.target === country && country?.value !== previousCountry) {
      if (country?.value === "NL") choose(jurisdiction, "NL");
      else choose(jurisdiction, "");
    } else if (
      change.target === field("latitude") ||
      change.target === field("longitude")
    )
      precision();
    refresh();
  };
  // Commit coherent values before the profile's bubbling refresh reads FormData.
  form.addEventListener("input", change, true);
  form.addEventListener("change", change, true);
  form.addEventListener("input", refresh);
  form.addEventListener("change", refresh);
  window.addEventListener("vastgoed:languagechange", refresh);
  const observer = new MutationObserver(() => {
    if (!form.isConnected) {
      observer.disconnect();
      return;
    }
    if ([...labels.values()].some((label) => label.parentElement !== grid))
      refresh();
  });
  observer.observe(form, { childList: true, subtree: true });
  dispose = () => {
    observer.disconnect();
    window.removeEventListener("vastgoed:languagechange", refresh);
  };
  refresh();
  return { section, mapHost, refresh };
}
