import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  buildBusinessShareImagePath,
  buildBusinessShareImageUrl,
} from "@/lib/share-links";

const db = vi.hoisted(() => ({
  rows: [] as Array<{ name: string; slug: string }>,
  redirects: {} as Record<string, string>,
  failing: [] as string[],
  lookups: [] as Array<[string, unknown]>,
}));

vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: (table: string) => {
      const filters: Array<[string, unknown]> = [];
      const query = {
        select: () => query,
        eq: (column: string, value: unknown) => {
          filters.push([column, value]);
          return query;
        },
        maybeSingle: async () => {
          if (db.failing.includes(table)) {
            return { data: null, error: { message: "down" } };
          }
          const target = db.redirects[String(filters[0][1])];
          return { data: target ? { new_slug: target } : null, error: null };
        },
        limit: async () => {
          db.lookups.push(...filters);
          if (db.failing.includes(table)) {
            return { data: null, error: { message: "down" } };
          }
          const [column, value] = filters[1];
          return {
            data: db.rows.filter(
              (row) => row[column as "name" | "slug"] === value
            ),
            error: null,
          };
        },
      };
      return query;
    },
  }),
}));

const business = {
  slug: "biz-1",
  name: "עסק לדוגמה",
  category: "קפה ואוכל",
  serviceAreaLabel: "באר יעקב",
  badge: "עסק מייסד",
};

describe("share image URLs", () => {
  it("keeps one server cache address per business and format", () => {
    const pathname = (name: string) =>
      new URL(buildBusinessShareImageUrl("og", { ...business, name })!).pathname;
    expect(pathname("א")).toBe("/share/business/biz-1/og.png");
    expect(pathname("ב")).toBe(pathname("א"));
  });

  it("changes `v` when any text in the picture changes, and only then", () => {
    const path = buildBusinessShareImagePath("og", business);
    expect(buildBusinessShareImagePath("og", { ...business })).toBe(path);
    for (const change of [
      { name: "שם חדש" },
      { category: "יופי וטיפוח" },
      { serviceAreaLabel: null },
      { badge: "נבדק ידנית" },
    ]) {
      expect(buildBusinessShareImagePath("og", { ...business, ...change })).not.toBe(path);
    }
  });

  it("returns null without a slug, name or category", () => {
    expect(buildBusinessShareImagePath("og", { ...business, slug: " " })).toBeNull();
    expect(buildBusinessShareImagePath("og", { ...business, name: "" })).toBeNull();
    expect(buildBusinessShareImagePath("og", { ...business, category: "" })).toBeNull();
  });
});

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://db.example");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "test");
  db.rows = [{ name: "עסק לדוגמה", slug: "biz-1" }];
  db.redirects = {};
  db.failing = [];
  db.lookups = [];
});

describe("share image route, when there is nothing to draw", () => {
  const image = async (
    slug: string,
    asset = "og.png",
    path = `/share/business/${slug}/${asset}`
  ) => {
    const { GET } = await import("@/app/share/business/[slug]/[asset]/route");
    return GET(new Request(`http://site.example${path}`), {
      params: Promise.resolve({ slug, asset }),
    });
  };

  it("answers an unknown business with a short-lived 404", async () => {
    const response = await image("no-such-business");
    expect(response.status).toBe(404);
    expect(response.headers.get("cache-control")).toBe(
      "public, max-age=300, s-maxage=300"
    );
  });

  it.each([
    ["Biz-1", "og.png"],
    ["biz_1", "og.png"],
    ["%D7%A2", "og.png"],
    ["a".repeat(81), "og.png"],
    ["biz-1", "other.png"],
    ["biz-1", "constructor"],
  ])("rejects %s/%s without asking the database", async (slug, asset) => {
    expect((await image(slug, asset)).status).toBe(404);
    expect(db.lookups).toEqual([]);
  });

  it.each(["/share/business/b%69z-1/og.png", "/share/business/biz-1/og%2Epng"])(
    "neither draws nor caches anything for the spelling %s",
    async (path) => {
      await expect(image("biz-1", "og.png", path)).rejects.toThrow("encoded");
      expect(db.lookups).toEqual([]);
    }
  );

  it.each(["businesses", "business_slug_redirects"])(
    "throws instead of a cacheable 404 when reading %s fails",
    async (table) => {
      db.failing = [table];
      await expect(image("no-such-business")).rejects.toThrow("down");
    }
  );

  it("redirects an old slug to the current one", async () => {
    db.redirects = { "old-biz": "biz-1" };
    const response = await image("old-biz", "story.png");
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "/share/business/biz-1/story.png"
    );
  });

  it("answers 404 when the current slug is not published", async () => {
    db.redirects = { "old-biz": "biz-2" };
    expect((await image("old-biz")).status).toBe(404);
  });
});

describe("old share image URLs", () => {
  const og = async (query: Record<string, string>) => {
    const { GET } = await import("@/app/api/og/business/route");
    return GET(new Request(`http://site.example/api/og/business?${new URLSearchParams(query)}`));
  };
  const social = async (query: Record<string, string>) => {
    const { GET } = await import("@/app/api/social/business/route");
    return GET(new Request(`http://site.example/api/social/business?${new URLSearchParams(query)}`));
  };

  it("finds the business by name, among published ones only", async () => {
    const response = await og({ name: "עסק לדוגמה", category: "x", v: "4" });
    expect(response.headers.get("location")).toBe("/share/business/biz-1/og.png");
    expect(db.lookups).toContainEqual(["status", "published"]);
  });

  it("does not draw arbitrary text", async () => {
    const response = await og({ name: "טקסט מומצא" });
    expect(response.headers.get("location")).toBe("/og.jpg");
  });

  it("does not choose between two businesses with the same name", async () => {
    db.rows.push({ name: "עסק לדוגמה", slug: "biz-2" });
    const response = await og({ name: "עסק לדוגמה" });
    expect(response.headers.get("location")).toBe("/og.jpg");
  });

  it("does not put a malformed slug in the address", async () => {
    const response = await social({ slug: "../../x", name: "טקסט מומצא" });
    expect(response.headers.get("location")).toBe("/og.jpg");
  });

  it("uses the slug of the social image without a lookup", async () => {
    const story = await social({ format: "story", slug: "biz-1", name: "ישן" });
    expect(story.headers.get("location")).toBe("/share/business/biz-1/story.png");
    const square = await social({ slug: "biz-1" });
    expect(square.headers.get("location")).toBe("/share/business/biz-1/square.png");
    expect(db.lookups).toEqual([]);
  });

  it("does not cache a fallback caused by a database error", async () => {
    db.failing = ["businesses"];
    const response = await og({ name: "עסק לדוגמה" });
    expect(response.headers.get("location")).toBe("/og.jpg");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
});
