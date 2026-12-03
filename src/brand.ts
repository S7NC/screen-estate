export function brandMarkup(options: { rootPath?: string } = {}): string {
  const root = `${(options.rootPath ?? "").replace(/\/$/, "")}/`;
  return (["dark", "light"] as const)
    .map((ink) => {
      const headerSource =
        options.rootPath === undefined && typeof document !== "undefined"
          ? document
              .querySelector<HTMLImageElement>(
                `.site-header .brand-ink-${ink}[src*="screen-estate-${ink}.svg"]`,
              )
              ?.getAttribute("src")
          : null;
      const source = (
        headerSource ??
        `${root}assets/images/screen-estate-${ink}.svg`
      ).replace(
        /[&<>"']/g,
        (character) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[character]!,
      );
      return `<img class="brand-wordmark brand-ink-${ink}" src="${source}" width="620" height="120" alt="Screen Estate" decoding="async">`;
    })
    .join("");
}
