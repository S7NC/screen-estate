import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { brandMarkup } from "./brand";

describe("Screen Estate artwork", () => {
  it("keeps dark and light logo geometry and lettering identical", () => {
    const geometry = (ink: string) =>
      readFileSync(
        new URL(`../assets/images/screen-estate-${ink}.svg`, import.meta.url),
        "utf8",
      )
        .replace(/<(?:title|desc)\b[^>]*>[\s\S]*?<\/(?:title|desc)>/g, "")
        .replace(/\s(?:fill|stroke)="#[^"]+"/g, "");
    expect(geometry("dark")).toEqual(geometry("light"));
  });

  for (const ink of ["dark", "light"]) {
    it(`keeps the ${ink} logo local, safe and fully lettered at 620x120`, () => {
      const svg = readFileSync(
        new URL(`../assets/images/screen-estate-${ink}.svg`, import.meta.url),
        "utf8",
      );
      expect(svg).toMatch(/<svg\b[^>]*\bwidth="620"[^>]*\bheight="120"/);
      expect(svg).toContain('viewBox="0 0 620 120"');
      expect(svg).toContain('<title id="title">Screen Estate</title>');
      const lettering = [...svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)]
        .map(([, text]) => text.replace(/<[^>]+>/g, ""))
        .join("");
      expect(lettering).toBe("Screen Estate");
      expect(svg).toMatch(/<path\b[^>]*\bd="[^"]+"/);
      expect(svg).not.toMatch(
        /<(?:image|script|foreignObject|iframe|object|embed|animate\w*|set)\b|\bon\w+\s*=|<!DOCTYPE|<!ENTITY/i,
      );
      expect(svg).not.toMatch(
        /@font-face|@import|\b(?:href|src)\s*=|url\s*\(/i,
      );
      expect(svg.replace('xmlns="http://www.w3.org/2000/svg"', "")).not.toMatch(
        /https?:\/\/|\/\//i,
      );
    });
  }
});

describe("brandMarkup", () => {
  it("renders both intrinsic-size local image variants without a CSS wordmark", () => {
    const markup = brandMarkup();
    const images = markup.match(/<img\b[^>]*>/g) ?? [];
    expect(images).toHaveLength(2);
    for (const ink of ["dark", "light"]) {
      const image = images.find((tag) => tag.includes(`brand-ink-${ink}`));
      expect(image).toContain("brand-wordmark");
      expect(image).toContain(`src="/assets/images/screen-estate-${ink}.svg"`);
      expect(image).toContain('width="620"');
      expect(image).toContain('height="120"');
      expect(image).toContain('alt="Screen Estate"');
    }
    expect(markup).not.toMatch(
      /<span\b|brand-symbol|brand-name|brand-suffix|mask|<a\b/,
    );
  });

  it("supports a deployment root without changing artwork or intrinsic dimensions", () => {
    const markup = brandMarkup({ rootPath: "/network/" });
    for (const ink of ["dark", "light"]) {
      expect(markup).toContain(
        `src="/network/assets/images/screen-estate-${ink}.svg"`,
      );
    }
    expect(markup.match(/width="620"/g)).toHaveLength(2);
    expect(markup.match(/height="120"/g)).toHaveLength(2);
  });

  it("escapes deployment roots rather than injecting image attributes", () => {
    const markup = brandMarkup({ rootPath: '/network/" onerror="alert(1)&' });
    expect(markup.match(/<img\b/g)).toHaveLength(2);
    expect(markup).toContain("&quot; onerror=&quot;alert(1)&amp;");
    expect(markup).not.toContain('" onerror="');
  });
});
