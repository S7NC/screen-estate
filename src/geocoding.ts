export interface LocationMatch {
  label: string;
  latitude: number;
  longitude: number;
  country: string;
}

const cache = new Map<string, LocationMatch[]>();
let lastRequest = 0;

export async function findLocations(
  address: string,
  country = "",
  language = "en",
): Promise<LocationMatch[]> {
  const query = address.trim();
  if (query.length < 3)
    throw new Error("Enter a property address or city first.");
  const code = /^[a-z]{2}$/i.test(country.trim())
    ? country.trim().toLowerCase()
    : "";
  let locale = "en";
  try {
    locale = Intl.getCanonicalLocales(language)[0] ?? "en";
  } catch {
    // Keep an invalid preference out of the service request and cache key.
  }
  const key = JSON.stringify([query.toLowerCase(), code, locale]);
  if (cache.has(key)) return cache.get(key)!;
  const time = Date.now();
  if (time - lastRequest < 1100)
    throw new Error("Please wait a moment before looking up another address.");
  lastRequest = time;
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.search = new URLSearchParams({
    q: query,
    format: "jsonv2",
    addressdetails: "1",
    limit: "5",
    "accept-language": locale,
    ...(code ? { countrycodes: code } : {}),
  }).toString();
  const response = await fetch(url, {
    signal: AbortSignal.timeout(12000),
    credentials: "omit",
    headers: { Accept: "application/json" },
  });
  if (!response.ok)
    throw new Error(
      "Address lookup is unavailable. Try again later or enter coordinates manually.",
    );
  const data: unknown = await response.json();
  if (!Array.isArray(data))
    throw new Error("Address lookup returned an invalid response.");
  const results: LocationMatch[] = [];
  for (const item of data.slice(0, 5)) {
    if (!item || typeof item !== "object") continue;
    const latitude = Number(item.lat);
    const longitude = Number(item.lon);
    if (
      typeof item.display_name !== "string" ||
      typeof item.lat !== "string" ||
      !item.lat.trim() ||
      typeof item.lon !== "string" ||
      !item.lon.trim() ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 ||
      Math.abs(longitude) > 180
    )
      continue;
    results.push({
      label: item.display_name,
      latitude,
      longitude,
      country:
        typeof item.address?.country_code === "string" &&
        /^[a-z]{2}$/i.test(item.address.country_code)
          ? item.address.country_code.toUpperCase()
          : "",
    });
  }
  if (cache.size >= 50) cache.delete(cache.keys().next().value!);
  cache.set(key, results);
  return results;
}
