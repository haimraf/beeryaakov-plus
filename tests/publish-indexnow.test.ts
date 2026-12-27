import { beforeEach, describe, expect, it, vi } from "vitest";

import type { BusinessRow } from "@/lib/businesses";

const mocks = vi.hoisted(() => ({
  business: null as BusinessRow | null,
  after: vi.fn(),
  buildBusinessUrl: vi.fn(
    (slug: string) => `https://directory.example/business/${slug}`
  ),
  dedupeUrls: vi.fn((urls: string[]) => urls),
  submitIndexNow: vi.fn(),
  revalidatePath: vi.fn(),
  redirect: vi.fn(),
  mutateBeforeNextUpdate: false,
  updateFilters: [] as Array<[string, unknown]>,
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn(() => ({
    from: vi.fn(() => {
      const filters = new Map<string, unknown>();
      let updatePayload: Record<string, unknown> | null = null;
      const query = {
        select: vi.fn(() => query),
        update: vi.fn((payload: Record<string, unknown>) => {
          updatePayload = payload;
          return query;
        }),
        eq: vi.fn((column: string, value: unknown) => {
          filters.set(column, value);
          mocks.updateFilters.push([column, value]);
          return query;
        }),
        maybeSingle: vi.fn(async () => ({ data: mocks.business, error: null })),
        then: (
          resolve: (value: { error: null; count: number }) => unknown,
          reject?: (reason: unknown) => unknown
        ) => {
          try {
            if (mocks.mutateBeforeNextUpdate && mocks.business) {
              mocks.mutateBeforeNextUpdate = false;
              mocks.business.status = "duplicate_merged";
              mocks.business.merge_target_business_id = "canonical-business-id";
            }

            const matches =
              mocks.business !== null &&
              [...filters.entries()].every(([column, value]) =>
                column === "id"
                  ? mocks.business?.id === value
                  : column === "status"
                    ? mocks.business?.status === value
                    : true
              );
            if (matches && mocks.business && updatePayload) {
              Object.assign(mocks.business, updatePayload);
            }
            return Promise.resolve(resolve({ error: null, count: matches ? 1 : 0 }));
          } catch (error) {
            return reject ? Promise.resolve(reject(error)) : Promise.reject(error);
          }
        },
      };
      return query;
    }),
  })),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: vi.fn(() => ({ value: "admin-token" })) })),
}));
vi.mock("next/server", () => ({ after: mocks.after }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/lib/admin-session", () => ({
  ADMIN_SESSION_COOKIE_NAME: "admin-session",
  isAdminSessionCookieValid: vi.fn(() => true),
}));
vi.mock("@/lib/indexnow", () => ({
  buildIndexNowBusinessUrl: mocks.buildBusinessUrl,
  dedupeIndexNowUrls: mocks.dedupeUrls,
  hasPublicBusinessContentChanged: vi.fn(),
  submitIndexNow: mocks.submitIndexNow,
}));

import { publishBusiness } from "@/app/admin/submissions/actions";

function readyDraft(publishedAt: string | null): BusinessRow {
  return {
    id: "business-id",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    source_submission_id: null,
    name: "Example Business",
    slug: "example-business",
    category: "example-category",
    description: "A ready public business description.",
    city: "Beer Yaakov",
    address: "Example address",
    neighborhood: null,
    service_area_type: "local",
    service_mode: null,
    service_area_note: null,
    public_phone: "0500000000",
    public_whatsapp: null,
    opening_hours_text: null,
    availability_mode: "by_appointment",
    opening_hours_structured: null,
    availability_note: null,
    timezone: "Asia/Jerusalem",
    website_url: null,
    ordering_url: null,
    social_url: null,
    status: "draft",
    is_founder_business: false,
    founder_position: null,
    launch_benefit_text: null,
    verified_at: null,
    published_at: publishedAt,
    last_reviewed_at: null,
    admin_notes: null,
    merge_target_business_id: null,
    duplicate_merged_at: null,
    duplicate_merge_note: null,
  };
}

function publishFormData(): FormData {
  const formData = new FormData();
  formData.set("business_id", "business-id");
  return formData;
}

describe("publishBusiness IndexNow notifications", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://project.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key";
    mocks.mutateBeforeNextUpdate = false;
    mocks.updateFilters = [];
    mocks.after.mockImplementation((callback: () => Promise<void>) => {
      void callback();
    });
    mocks.submitIndexNow.mockResolvedValue(undefined);
  });

  it("submits the public URL on first publication", async () => {
    mocks.business = readyDraft(null);

    await expect(publishBusiness(publishFormData())).resolves.toBeUndefined();

    expect(mocks.submitIndexNow).toHaveBeenCalledWith([
      "https://directory.example/business/example-business",
    ]);
  });

  it("submits the public URL when republishing after an unpublish kept publication history", async () => {
    mocks.business = readyDraft("2026-01-01T00:00:00.000Z");

    await expect(publishBusiness(publishFormData())).resolves.toBeUndefined();

    expect(mocks.submitIndexNow).toHaveBeenCalledWith([
      "https://directory.example/business/example-business",
    ]);
  });

  it("does not let IndexNow scheduling failure abort publication", async () => {
    mocks.business = readyDraft("2026-01-01T00:00:00.000Z");
    mocks.after.mockImplementation(() => {
      throw new Error("scheduler unavailable");
    });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    await expect(publishBusiness(publishFormData())).resolves.toBeUndefined();

    expect(warn).toHaveBeenCalledWith(
      "[IndexNow] submission could not be scheduled"
    );
    warn.mockRestore();
  });

  it("keeps a merged duplicate private when a stale publish action arrives", async () => {
    mocks.business = readyDraft(null);
    mocks.mutateBeforeNextUpdate = true;

    await expect(publishBusiness(publishFormData())).resolves.toEqual({
      ok: false,
      reason: "wrong_state",
    });

    expect(mocks.business.status).toBe("duplicate_merged");
    expect(mocks.updateFilters).toContainEqual(["status", "draft"]);
    expect(mocks.submitIndexNow).not.toHaveBeenCalled();
  });
});

describe("publishBusiness completeness gate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://project.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key";
    mocks.mutateBeforeNextUpdate = false;
    mocks.updateFilters = [];
  });

  const withoutLocationAndHours = {
    address: null,
    neighborhood: null,
    availability_mode: "unknown",
    opening_hours_text: null,
  } as const;

  it("blocks a physical business without a location or hours", async () => {
    mocks.business = {
      ...readyDraft(null),
      ...withoutLocationAndHours,
      service_mode: "at_business",
    };

    await expect(publishBusiness(publishFormData())).resolves.toEqual({
      ok: false,
      reason: "not_ready",
    });
    expect(mocks.business.status).toBe("draft");
  });

  it("does not block an online service on address, neighborhood or hours", async () => {
    mocks.business = {
      ...readyDraft(null),
      ...withoutLocationAndHours,
      service_mode: "online",
    };

    await expect(publishBusiness(publishFormData())).resolves.toBeUndefined();
    expect(mocks.business.status).toBe("published");
  });

  it("needs a service area, not an address, for home visits", async () => {
    mocks.business = {
      ...readyDraft(null),
      ...withoutLocationAndHours,
      service_mode: "home_visit",
    };
    await expect(publishBusiness(publishFormData())).resolves.toEqual({
      ok: false,
      reason: "not_ready",
    });

    mocks.business.service_area_note = "שירות בבאר יעקב והסביבה";
    await expect(publishBusiness(publishFormData())).resolves.toBeUndefined();
    expect(mocks.business.status).toBe("published");
  });

  it("still blocks an online service without contact details", async () => {
    mocks.business = {
      ...readyDraft(null),
      ...withoutLocationAndHours,
      service_mode: "online",
      public_phone: null,
    };

    await expect(publishBusiness(publishFormData())).resolves.toEqual({
      ok: false,
      reason: "not_ready",
    });
  });
});
