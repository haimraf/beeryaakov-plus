import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import NotFound from "@/app/not-found";

const sourcePath = fileURLToPath(new URL("../app/not-found.tsx", import.meta.url));

describe("not-found page", () => {
  it("renders the primary home and business-directory links", () => {
    const markup = renderToStaticMarkup(<NotFound />);

    expect(markup).toContain('href="/"');
    expect(markup).toContain('href="/businesses"');
  });

  it("does not redirect and does not use the previous dark palette", () => {
    const source = readFileSync(sourcePath, "utf8");

    expect(source).not.toMatch(/redirect\s*\(/);
    expect(source).toContain("bg-[#FBF7EF]");
    expect(source).not.toContain("#0D0E1A");
    expect(source).not.toContain("#EEF0FF");
  });
});
