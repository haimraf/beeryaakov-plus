import { beforeEach, describe, expect, it, vi } from "vitest";

// Every admin action that changes what a share image shows, or whether it
// exists, must clear all three cached images of that business.
const mocks = vi.hoisted(() => ({
  rows: {} as Record<string, Record<string, unknown>>,
  linked: [] as Array<Record<string, unknown>>,
  revalidatePath: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    rpc: async () => ({ error: null }),
    from: (table: string) => {
      const filters = new Map<string, unknown>();
      const query = {
        select: () => query,
        update: () => query,
        delete: () => query,
        is: () => query,
        neq: () => query,
        eq: (column: string, value: unknown) => {
          filters.set(column, value);
          return query;
        },
        maybeSingle: async () => ({
          data:
            table === "businesses"
              ? (mocks.rows[String(filters.get("id"))] ?? null)
              : null,
          error: null,
        }),
        then: (resolve: (value: unknown) => unknown) =>
          Promise.resolve(
            resolve({
              data: filters.has("source_submission_id") ? mocks.linked : [],
              error: null,
              count: 1,
            })
          ),
      };
      return query;
    },
  }),
}));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: "admin-token" }) }),
}));
vi.mock("next/server", () => ({ after: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/lib/admin-session", () => ({
  ADMIN_SESSION_COOKIE_NAME: "admin-session",
  isAdminSessionCookieValid: () => true,
}));

import * as actions from "@/app/admin/submissions/actions";

function business(status: string, over: Record<string, unknown> = {}) {
  return {
    id: "a",
    name: "עסק לדוגמה",
    slug: "biz-a",
    category: "קפה ואוכל",
    description: "תיאור לדוגמה של עסק מקומי.",
    city: "באר יעקב",
    address: "רחוב הדוגמה 1",
    service_area_type: "local",
    public_phone: "0500000000",
    availability_mode: "by_appointment",
    status,
    merge_target_business_id: null,
    ...over,
  };
}

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

function clearedSlugs(): string[] {
  const paths = mocks.revalidatePath.mock.calls.map(([path]) => String(path));
  const slugs = paths.flatMap(
    (path) => path.match(/^\/share\/business\/([^/]+)\/og\.png$/)?.[1] ?? []
  );
  for (const slug of slugs) {
    expect(paths).toContain(`/share/business/${slug}/square.png`);
    expect(paths).toContain(`/share/business/${slug}/story.png`);
  }
  return [...new Set(slugs)].sort();
}

describe("admin actions clear the cached share images", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://db.example");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test");
    mocks.linked = [];
  });

  const id = { business_id: "a" };
  it.each([
    ["publish", "draft", actions.publishBusiness, id],
    ["unpublish", "published", actions.unpublishBusiness, id],
    ["archive", "published", actions.archiveBusiness, id],
    ["restore", "archived", actions.restoreBusiness, id],
    ["delete", "draft", actions.deleteBusinessDraft, id],
    [
      "edit",
      "published",
      actions.updateBusiness,
      { ...id, name: "שם חדש", category: "קפה ואוכל", description: "תיאור" },
    ],
  ])("%s", async (_name, status, action, fields) => {
    mocks.rows = { a: business(status) };
    await action(form(fields));
    expect(mocks.redirect).toHaveBeenCalled();
    expect(clearedSlugs()).toEqual(["biz-a"]);
  });

  it("slug correction, for the old and the new slug", async () => {
    mocks.rows = { a: business("published") };
    await actions.correctBusinessSlug(
      form({ ...id, new_slug: "biz-new", confirm: "on" })
    );
    expect(mocks.redirect).toHaveBeenCalled();
    expect(clearedSlugs()).toEqual(["biz-a", "biz-new"]);
  });

  it("merge, for the business that was merged into", async () => {
    mocks.rows = {
      a: business("draft", { description: "תיאור אחר" }),
      b: business("published", { id: "b", slug: "biz-b" }),
    };
    await actions.mergeDuplicateBusinessDraft(
      form({
        source_business_id: "a",
        target_business_id: "b",
        merge_field: "description",
        confirm_overwrite: "on",
      })
    );
    expect(mocks.redirect).toHaveBeenCalled();
    expect(clearedSlugs()).toEqual(["biz-b"]);
  });

  it("submission deletion, for every business deleted with it", async () => {
    mocks.linked = [
      business("draft"),
      business("archived", { id: "b", slug: "biz-b" }),
    ];
    await actions.deleteSubmission(form({ submission_id: "s" }));
    expect(mocks.redirect).toHaveBeenCalled();
    expect(clearedSlugs()).toEqual(["biz-a", "biz-b"]);
  });
});
