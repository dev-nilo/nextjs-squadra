import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

/**
 * The toasts take the design tokens through one selector in globals.css that
 * names sonner's theme attribute. Sonner 2 renamed it (`data-theme` to
 * `data-sonner-theme`) and the toasts silently fell back to sonner's own
 * colours: nothing broke, they just looked foreign. This pins the selector to
 * the attribute the installed sonner actually uses.
 */
describe("the toasts on the design tokens", () => {
  it("names the theme attribute sonner sets", () => {
    const globais = readFileSync("app/globals.css", "utf8");
    const nosso = /html \[data-sonner-toaster\]\[(data-[a-z-]+)\]\s*\{/.exec(globais)?.[1];
    expect(nosso, "globals.css has no override for sonner's toaster").toBeDefined();

    const require = createRequire(import.meta.url);
    const doSonner = readFileSync(require.resolve("sonner/dist/styles.css"), "utf8");
    expect(doSonner).toContain(`[data-sonner-toaster][${nosso}=`);
  });
});
