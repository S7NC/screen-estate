import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("property address lookup", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("looks up only on request, restricts country and reuses cached results", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          lat: "52.09",
          lon: "5.12",
          display_name: "Utrecht, Netherlands",
          address: { country_code: "nl" },
        },
      ],
    });
    vi.stubGlobal("fetch", fetcher);
    const { findLocations } = await import("./geocoding");
    expect(fetcher).not.toHaveBeenCalled();
    const matches = await findLocations(" Utrecht ", "NL");
    expect(matches).toEqual([
      {
        latitude: 52.09,
        longitude: 5.12,
        label: "Utrecht, Netherlands",
        country: "NL",
      },
    ]);
    const url = fetcher.mock.calls[0][0] as URL;
    expect(url.origin).toBe("https://nominatim.openstreetmap.org");
    expect(url.searchParams.get("q")).toBe("Utrecht");
    expect(url.searchParams.get("countrycodes")).toBe("nl");
    expect(await findLocations("utrecht", "nl")).toEqual(matches);
    expect(fetcher).toHaveBeenCalledTimes(1);
    await expect(findLocations("Amsterdam")).rejects.toThrow("wait a moment");
  });

  it("rejects invalid coordinates and unsafe country codes", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        { lat: "91", lon: "5", display_name: "Out of range" },
        { lat: null, lon: "5", display_name: "Missing" },
        { lat: "NaN", lon: "5", display_name: "Not a number" },
        {
          lat: "0",
          lon: "0",
          display_name: "Zero is valid",
          address: { country_code: "unexpected" },
        },
      ],
    });
    vi.stubGlobal("fetch", fetcher);
    const { findLocations } = await import("./geocoding");
    expect(await findLocations("Somewhere", "nl,be")).toEqual([
      { latitude: 0, longitude: 0, label: "Zero is valid", country: "" },
    ]);
    expect(
      (fetcher.mock.calls[0][0] as URL).searchParams.has("countrycodes"),
    ).toBe(false);
  });

  it("keeps localized lookup results in separate caches without changing coordinates", async () => {
    const clock = vi.spyOn(Date, "now").mockReturnValue(2000);
    const fetcher = vi.fn().mockImplementation(async (url: URL) => ({
      ok: true,
      json: async () => [
        {
          lat: "35.6812",
          lon: "139.7671",
          display_name:
            url.searchParams.get("accept-language") === "ja-JP"
              ? "東京駅"
              : "Tokyo Station",
          address: { country_code: "jp" },
        },
      ],
    }));
    vi.stubGlobal("fetch", fetcher);
    const { findLocations } = await import("./geocoding");
    const japanese = await findLocations("Tokyo Station", "JP", "ja-jp");
    expect(japanese[0]).toMatchObject({
      label: "東京駅",
      latitude: 35.6812,
      longitude: 139.7671,
      country: "JP",
    });
    expect(
      (fetcher.mock.calls[0][0] as URL).searchParams.get("countrycodes"),
    ).toBe("jp");
    expect(await findLocations("tokyo station", "jp", "ja-JP")).toEqual(
      japanese,
    );
    expect(fetcher).toHaveBeenCalledTimes(1);
    clock.mockReturnValue(4000);
    const english = await findLocations("Tokyo Station", "JP", "en-GB");
    expect(english[0]).toMatchObject({
      label: "Tokyo Station",
      latitude: 35.6812,
      longitude: 139.7671,
    });
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(
      (fetcher.mock.calls[1][0] as URL).searchParams.get("accept-language"),
    ).toBe("en-GB");
    clock.mockReturnValue(6000);
    await findLocations("Tokyo Station", "JP", "invalid_locale");
    expect(
      (fetcher.mock.calls[2][0] as URL).searchParams.get("accept-language"),
    ).toBe("en");
  });

  it("handles unavailable services and empty addresses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    const { findLocations } = await import("./geocoding");
    await expect(findLocations("  ")).rejects.toThrow("address or city");
    await expect(findLocations("Utrecht")).rejects.toThrow(
      "enter coordinates manually",
    );
  });
});
