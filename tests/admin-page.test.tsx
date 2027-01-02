import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getAdminSessionCookieValue } from "@/lib/admin-session";

type Row = Record<string, unknown>;
const db: Record<string, Row[]> = {};
const reads: string[] = [];
let cookie = "";

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: cookie }) }),
}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/submissions",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ refresh() {} }),
}));
vi.mock("@/app/admin/submissions/actions", () => {
  const action = async () => null;
  return {
    archiveBusinessFromForm: action,
    correctBusinessSlugFromForm: action,
    createBusinessDraftFromSubmissionFromForm: action,
    deleteBusinessDraftFromForm: action,
    deleteSubmissionFromForm: action,
    mergeDuplicateBusinessDraftFromForm: action,
    publishBusinessFromForm: action,
    restoreBusinessFromForm: action,
    unpublishBusinessFromForm: action,
    updateBusinessFromForm: action,
    updateCorrectionFromForm: action,
    updateSubmissionFromForm: action,
  };
});
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from(table: string) {
      reads.push(table);
      const query = {
        select: () => query,
        order: () => query,
        limit: () => query,
        gte: () => query,
        range: () => query,
        then: (done: (value: unknown) => unknown) =>
          Promise.resolve({ data: db[table] ?? [], error: null }).then(done),
      };
      return query;
    },
  }),
}));

// Invented rows only.
const submission = (id: string, over: Row = {}): Row => ({
  id,
  created_at: "2026-12-31T08:00:00Z",
  updated_at: "2026-12-31T08:00:00Z",
  status: "pending",
  submitter_type: "business",
  submitter_name: "נועם (דוגמה)",
  contact_info: "050-0000001",
  request_details: "עסק לדוגמה",
  suggested_business_name: `עסק ${id}`,
  suggested_category: "יופי וטיפוח",
  ...over,
});
const business = (id: string, over: Row = {}): Row => ({
  id,
  created_at: "2026-05-01T08:00:00Z",
  updated_at: "2026-05-01T08:00:00Z",
  name: `כרטיס ${id}`,
  slug: `demo-${id}`,
  category: "יופי וטיפוח",
  description: "תיאור לדוגמה",
  city: "באר יעקב",
  service_mode: "at_business",
  source_submission_id: null,
  status: "published",
  last_reviewed_at: "2026-12-30T08:00:00Z",
  ...over,
});

async function render(params: Record<string, string> = {}): Promise<string> {
  const { default: Page } = await import("@/app/admin/submissions/page");
  return renderToStaticMarkup(await Page({ searchParams: Promise.resolve(params) }));
}

beforeEach(() => {
  vi.stubEnv("ADMIN_PANEL_TOKEN", "test-only");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:1");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-only");
  cookie = getAdminSessionCookieValue("test-only");
  reads.length = 0;
  db.business_submissions = [
    submission("חדש"),
    submission("עדכון", {
      request_details: "עדכון פרטים עבור: כרטיס ישן (demo-old)\nיש טלפון חדש",
    }),
    submission("סגור", { status: "approved" }),
  ];
  db.businesses = [
    business("old"),
    business("linked", { source_submission_id: "סגור" }),
  ];
  db.business_corrections = [];
  db.launch_events = [];
  db.search_events = [];
});

describe("admin page", () => {
  it("shows nothing and reads nothing without a valid session", async () => {
    cookie = "wrong";
    const markup = await render();
    expect(markup).not.toContain("עסק חדש");
    expect(markup).not.toContain("050-0000001");
    expect(reads).toEqual([]);
  });

  it("opens on what waits only, without loading events", async () => {
    const markup = await render();
    expect(markup).toContain("2 דברים מחכים לך");
    expect(markup).toContain("עסק חדש");
    expect(markup).not.toContain("עסק סגור");
    expect(reads).not.toContain("launch_events");
  });

  it("sends an update request to the card it is about", async () => {
    const markup = await render();
    expect(markup).toContain("עדכון לכרטיס קיים");
    expect(markup).toContain("/admin/submissions?view=businesses&amp;business=old");
    expect(markup).toContain("עודכן, לסגור");
  });

  it("lists and opens a card that has no request behind it", async () => {
    expect(await render({ view: "businesses" })).toContain("כרטיס old");
    const card = await render({ view: "businesses", business: "old" });
    expect(card).toContain('value="old"');
    expect(card).toContain("ערוך פרטי עסק");
  });

  it("falls back to the list when an address names a row that is gone", async () => {
    expect(await render({ view: "businesses", business: "missing" })).toContain("כרטיס old");
    expect(await render({ view: "submissions", submission: "missing" })).toContain("עסק חדש");
  });

  it("keeps old bookmarks of the reports and health tabs working", async () => {
    for (const view of ["reports", "health"]) {
      expect(await render({ view })).toContain("דוחות להעתקה");
    }
  });
});
