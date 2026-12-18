import { describe, expect, it, vi } from "vitest";

import {
  buildSubmissionNotificationEmail,
  notifySubmissionByEmail,
} from "@/lib/submission-notification";

describe("submission email notification", () => {
  it("builds a Hebrew email without contact details", () => {
    const email = buildSubmissionNotificationEmail({
      submitterType: "business",
      businessName: "קפה שכונתי",
      category: "בתי קפה",
    });

    expect(email.subject).toBe("בקשת הצטרפות חדשה לבאר יעקב פלוס");
    expect(email.text).toContain("קפה שכונתי");
    expect(email.text).toContain("בעל/ת עסק");
    expect(email.text).toContain("בתי קפה");
    expect(email.text).toContain("https://beeryaakovplus.co.il/admin/submissions");
    expect(email.text).not.toContain("contact_info");
  });

  it("sanitizes free text and keeps the subject fixed", () => {
    const email = buildSubmissionNotificationEmail({
      submitterType: "business",
      businessName: "קפה\nhttps://example.com admin@example.com " + "א".repeat(120),
      category: "קטגוריה\r\nwww.example.com",
    });

    expect(email.subject).toBe("בקשת הצטרפות חדשה לבאר יעקב פלוס");
    expect(email.text).not.toContain("https://example.com");
    expect(email.text).not.toContain("admin@example.com");
    expect(email.text).not.toContain("www.example.com");
    expect(email.text.split("\n").find((line) => line.startsWith("שם העסק:"))?.length).toBeLessThanOrEqual(90);
  });

  it("does nothing when email configuration is missing", async () => {
    const fetchImpl = vi.fn();

    await notifySubmissionByEmail(
      { submitterType: "resident", businessName: "מספרה" },
      { apiKey: "", to: "", from: "", fetchImpl }
    );

    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("sends through Resend when configured", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => new Response("{}", { status: 200 }));

    await notifySubmissionByEmail(
      { submitterType: "business", businessName: "סטודיו לדוגמה" },
      {
        apiKey: "test-key",
        to: "admin@example.com",
        from: "BY Plus <notifications@example.com>",
        fetchImpl,
        claimSlot: async () => true,
      }
    );

    expect(fetchImpl).toHaveBeenCalledOnce();
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toMatchObject({
      from: "BY Plus <notifications@example.com>",
      to: ["admin@example.com"],
    });
  });

  it("fails open when the provider is unavailable", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new Error("network unavailable");
    });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    await expect(
      notifySubmissionByEmail(
        { submitterType: "resident" },
        {
          apiKey: "test-key",
          to: "admin@example.com",
          from: "notifications@example.com",
          fetchImpl,
          claimSlot: async () => true,
        }
      )
    ).resolves.toBeUndefined();

    expect(warn).toHaveBeenCalledWith("[submission-notification] email notification failed");
    warn.mockRestore();
  });
  it.each([429, 500])("fails open when Resend returns %s", async (status) => {
    const fetchImpl = vi.fn<typeof fetch>(async () => new Response("{}", { status }));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    await expect(
      notifySubmissionByEmail(
        { submitterType: "business", businessName: "עסק" },
        {
          apiKey: "test-key",
          to: "admin@example.com",
          from: "notifications@example.com",
          fetchImpl,
          claimSlot: async () => true,
        }
      )
    ).resolves.toBeUndefined();

    expect(fetchImpl).toHaveBeenCalledOnce();
    warn.mockRestore();
  });

  it("does not send when the persistent hourly budget is exhausted", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => new Response("{}", { status: 200 }));
    const claimSlot = vi
      .fn<(maxPerHour: number) => Promise<boolean>>()
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);
    const options = {
      apiKey: "test-key",
      to: "admin@example.com",
      from: "notifications@example.com",
      fetchImpl,
      maxPerHour: 2,
      claimSlot,
    };

    await notifySubmissionByEmail({ submitterType: "business" }, options);
    await notifySubmissionByEmail({ submitterType: "business" }, options);
    await notifySubmissionByEmail({ submitterType: "business" }, options);

    expect(claimSlot).toHaveBeenCalledTimes(3);
    expect(claimSlot).toHaveBeenCalledWith(2);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });
});
