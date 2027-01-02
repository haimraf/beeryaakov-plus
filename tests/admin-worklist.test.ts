import { describe, expect, it } from "vitest";

import {
  buildBusinessSearchKey,
  buildWorklist,
  findUpdatedBusiness,
  formatWaiting,
  isReviewStale,
  isUpdateRequest,
} from "@/lib/admin-worklist";

// Invented rows only.
const submission = (id: string, over: Record<string, unknown> = {}) => ({
  id,
  created_at: "2027-01-01T08:00:00Z",
  status: "pending",
  submitter_type: "business",
  request_details: "עסק לדוגמה",
  ...over,
});
const business = (id: string, over: Record<string, unknown> = {}) => ({
  id,
  slug: `demo-${id}`,
  status: "published",
  source_submission_id: null as string | null,
  created_at: "2027-01-01T08:00:00Z",
  ...over,
});
const correction = (id: string, status: string) => ({
  id,
  status,
  created_at: "2026-08-05T08:00:00Z",
});

const UPDATE = "עדכון פרטים עבור: סטודיו דוגמה (demo-b1)\nיש טלפון חדש";

describe("update requests", () => {
  it("recognises the site's update form and free text, and nothing else", () => {
    expect(isUpdateRequest({ request_details: UPDATE })).toBe(true);
    expect(isUpdateRequest({ request_details: "עדכון לכרטיס הקיים שלנו" })).toBe(true);
    expect(isUpdateRequest({ request_details: "אנחנו עושים עדכון מערכות (מחשבים)" })).toBe(false);
  });

  it("finds the card by its slug, and returns null instead of guessing", () => {
    const cards = [business("b1"), business("b2")];
    expect(findUpdatedBusiness({ request_details: UPDATE }, cards)?.id).toBe("b1");
    expect(
      findUpdatedBusiness(
        { request_details: "עדכון לכרטיס https://example.test/business/demo-b2" },
        cards
      )?.id
    ).toBe("b2");
    expect(findUpdatedBusiness({ request_details: "עדכון לכרטיס שלנו" }, cards)).toBeNull();
    expect(findUpdatedBusiness({ request_details: "עסק חדש demo-b1" }, cards)).toBeNull();
  });
});

describe("buildWorklist", () => {
  it("lists only what waits, reports first and the longest wait on top", () => {
    const items = buildWorklist({
      submissions: [
        submission("new-young", { created_at: "2027-01-02T08:00:00Z" }),
        submission("new-old", { created_at: "2026-12-31T08:00:00Z" }),
        submission("update", { request_details: UPDATE }),
        submission("info", { status: "needs_info" }),
        submission("ok-no-card", { status: "approved" }),
        submission("ok-with-card", { status: "approved" }),
        submission("no", { status: "rejected" }),
      ],
      businesses: [business("b1", { source_submission_id: "ok-with-card" })],
      corrections: [correction("open", "open"), correction("done", "resolved"), correction("bad", "rejected")],
    });
    expect(items.map((item) => `${item.kind}:${item.key}`)).toEqual([
      "correction:open",
      "new:new-old",
      "update:update",
      "new:new-young",
      "approved:ok-no-card",
      "needs_info:info",
    ]);
  });

  it("does not ask for a second card after an approved update", () => {
    expect(
      buildWorklist({
        submissions: [submission("s", { status: "approved", request_details: UPDATE })],
        businesses: [business("b1")],
        corrections: [],
      })
    ).toEqual([]);
  });

  it("shows a draft until it is published, but not one whose request was rejected", () => {
    const items = buildWorklist({
      submissions: [
        submission("yes", { status: "approved" }),
        submission("no", { status: "rejected" }),
      ],
      businesses: [
        business("waiting", { status: "draft", source_submission_id: "yes" }),
        business("left-behind", { status: "draft", source_submission_id: "no" }),
      ],
      corrections: [],
    });
    expect(items.map((item) => item.key)).toEqual(["waiting"]);
  });
});

describe("dates and search", () => {
  const now = Date.parse("2027-01-02T12:00:00Z");

  it("says how long something waits in plain words", () => {
    expect(formatWaiting("2027-01-02T08:00:00Z", now)).toBe("היום");
    expect(formatWaiting("2027-01-01T08:00:00Z", now)).toBe("מאתמול");
    expect(formatWaiting("2026-12-31T08:00:00Z", now)).toBe("2 ימים");
    expect(formatWaiting("2026-08-05T08:00:00Z", now)).toBe("5 חודשים");
    expect(formatWaiting("not a date", now)).toBe("");
  });

  it("marks a card for review after 60 days, or when it was never reviewed", () => {
    expect(isReviewStale("2026-12-20T00:00:00Z", now)).toBe(false);
    expect(isReviewStale("2026-10-01T00:00:00Z", now)).toBe(true);
    expect(isReviewStale(null, now)).toBe(true);
  });

  it("finds a card by its current name, address on the site and phone digits", () => {
    const key = buildBusinessSearchKey(
      {
        name: "סטודיו דוגמה",
        slug: "demo-b1",
        category: "יופי וטיפוח",
        neighborhood: null,
        address: null,
        public_phone: "050-000 0001",
        public_whatsapp: null,
      },
      { submitter_name: "נועם", suggested_business_name: "השם הישן" }
    );
    for (const needle of ["סטודיו דוגמה", "demo-b1", "0500000001", "השם הישן"]) {
      expect(key).toContain(needle);
    }
  });
});
