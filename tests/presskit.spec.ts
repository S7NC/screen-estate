import { expect, test } from "@playwright/test";

for (const width of [390, 1280]) {
  test(`${width}px presskit previews, usable downloads and footer navigation`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route("**/*", (route) => {
      if (new URL(route.request().url()).origin === "http://127.0.0.1:5173")
        return route.continue();
      return route.abort();
    });
    const response = await page.goto("/presskit/");
    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { level: 1, name: "Presskit", exact: true }),
    ).toBeVisible();
    const main = page.getByRole("main");
    await expect(main).toContainText(/mission/i);
    for (const ink of ["dark", "light"]) {
      const preview = main.locator(`img[src$="screen-estate-${ink}.svg"]`);
      await expect(preview).toBeVisible();
      await expect(preview).toHaveAttribute("width", "620");
      await expect(preview).toHaveAttribute("height", "120");
      await expect(preview).toHaveAccessibleName(
        `Complete Screen Estate wordmark in ${ink} ink`,
      );
      await expect
        .poll(() =>
          preview.evaluate(
            (img: HTMLImageElement) =>
              img.complete &&
              img.naturalWidth === 620 &&
              img.naturalHeight === 120,
          ),
        )
        .toBe(true);
      const box = (await preview.boundingBox())!;
      expect(box.width / box.height).toBeCloseTo(620 / 120, 2);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      const download = main.locator(
        `a[download][href$="screen-estate-${ink}.svg"]`,
      );
      await expect(download).toBeVisible();
      await expect(download).toHaveAttribute(
        "download",
        `screen-estate-${ink}.svg`,
      );
      await expect(download).toHaveAccessibleName(/\S/);
      const asset = await request.get((await download.getAttribute("href"))!);
      expect(asset.ok()).toBe(true);
      expect(asset.headers()["content-type"]).toMatch(/image\/svg\+xml/);
      const svg = await asset.text();
      expect(svg).toMatch(/<svg\b/);
      expect(svg).toContain('viewBox="0 0 620 120"');
      expect(svg).toMatch(/<path\b/);
      expect(svg).toContain("Screen Estate");
      expect(svg).not.toMatch(
        /<(?:script|image|foreignObject|iframe|object|embed)\b|\bon\w+\s*=|\b(?:href|src)\s*=|@import|@font-face|url\s*\(|<!DOCTYPE|<!ENTITY/i,
      );
      expect(svg.replace('xmlns="http://www.w3.org/2000/svg"', "")).not.toMatch(
        /https?:\/\/|\/\//i,
      );
    }
    const zip = main.locator('a[download][href$=".zip"]');
    await expect(zip).toBeVisible();
    await expect(zip).toHaveAttribute("download", "screen-estate-presskit.zip");
    await expect(zip).toHaveAttribute(
      "href",
      "/assets/presskit/screen-estate-presskit.zip",
    );
    await expect(zip).toHaveAccessibleName(/\S/);
    const archive = await request.get((await zip.getAttribute("href"))!);
    expect(archive.ok()).toBe(true);
    const bytes = await archive.body();
    expect(bytes.length).toBeGreaterThan(22);
    expect([...bytes.subarray(0, 4)]).toEqual([0x50, 0x4b, 0x03, 0x04]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
    const footerLink = page.locator('.site-footer a[href="/presskit/"]');
    await expect(footerLink).toHaveAccessibleName(/presskit/i);
    await footerLink.click();
    await expect(page).toHaveURL("http://127.0.0.1:5173/presskit/");
    await expect(
      page.getByRole("heading", { level: 1, name: "Presskit", exact: true }),
    ).toBeVisible();
  });
}
