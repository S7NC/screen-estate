import { describe, expect, it } from "vitest";
import { finalizeEvent } from "nostr-tools";
import { parseListing } from "./model";
import { renderListingDetail } from "./listing-view";

const render = (country: string, address: Record<string, string>) => {
  const event = finalizeEvent(
    {
      kind: 30402,
      created_at: 1700000000,
      content: "Publisher description",
      tags: [
        ["d", "international-address"],
        ["title", "Property"],
        ["location", "Publisher's chosen public location"],
        ["country", country],
        ["price", "123000", "USD"],
        ...Object.entries(address).map(([key, value]) => [
          "vastgoed",
          key,
          value,
        ]),
      ],
    },
    new Uint8Array(32).fill(7),
  );
  const listing = parseListing(event)!;
  return renderListingDetail(
    listing,
    {},
    { back: "/search/", profile: "/profile/", report: "/contact/" },
  );
};

describe("international public addresses", () => {
  it.each([
    [
      "US",
      {
        street: "W 12th St",
        house_number: "0042",
        unit: "2B",
        postal_code: "02108",
        municipality: "Boston",
      },
    ],
    [
      "GB",
      {
        street: "Baker Street",
        house_number: "221B",
        postal_code: "NW1 6XE",
        municipality: "London",
      },
    ],
    [
      "JP",
      {
        street: "丸の内",
        unit: "二階",
        postal_code: "100-0005",
        municipality: "千代田区",
      },
    ],
    [
      "AE",
      {
        street: "Al Wasl Road",
        house_number: "Villa A",
        municipality: "Dubai",
      },
    ],
  ] as const)(
    "shows %s address components without inventing postal order",
    (country, address) => {
      const markup = render(country, address);
      expect(markup).toContain('class="listing-address-components"');
      expect(markup).toContain("Publisher&#39;s chosen public location");
      expect(markup).not.toContain('class="listing-public-address"');
      for (const value of Object.values(address))
        expect(markup).toContain(`<dd data-user-content>${value}</dd>`);
      expect(markup).toContain("<dt>Street</dt>");
      if ("postal_code" in address)
        expect(markup).toContain("<dt>Postal code</dt>");
    },
  );

  it("escapes address facts and leaves incomplete components absent", () => {
    const markup = render("JP", {
      street: '<img src=x onerror="alert(1)">',
      municipality: "東京",
    });
    expect(markup).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(markup).not.toContain("<img src=x");
    expect(markup).not.toContain("<dt>House number</dt>");
    expect(markup).not.toContain("<dt>Postal code</dt>");
  });

  it.each(["NL", "BE"])("keeps existing %s address presentation", (country) => {
    const markup = render(country, {
      street: "Oudegracht",
      house_number: "12",
      postal_code: "3511 AA",
      municipality: "Utrecht",
    });
    expect(markup).toContain(
      '<p class="listing-public-address" data-user-content>Oudegracht 12, 3511 AA Utrecht</p>',
    );
    expect(markup).not.toContain('class="listing-address-components"');
  });
});
