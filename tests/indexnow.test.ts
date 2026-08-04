import { describe, expect, it, vi } from "vitest";

import {
  buildIndexNowPayload,
  buildPublicBusinessUrl,
  dedupeIndexNowUrls,
  isAllowedIndexNowUrl,
  submitIndexNow,
} from "@/lib/indexnow";

const SITE_URL = "https://directory.example";
const TEST_KEY = "test-key-1234";
const PUBLIC_URL = "https://directory.example/business/example-business";

describe("IndexNow helpers", () => {
  it("builds a canonical public business URL", () => {
    expect(buildPublicBusinessUrl("example business", SITE_URL)).toBe("https://directory.example/business/example%20business");
    expect(buildPublicBusinessUrl("   ", SITE_URL)).toBeNull();
  });

  it("filters non-public URLs and deduplicates within a submission", () => {
    const urls = [
      PUBLIC_URL,
      PUBLIC_URL,
      "https://directory.example/admin/submissions",
      "https://directory.example/api/health",
      "https://directory.example/business/example-business?preview=1",
      "https://localhost:3000/business/example-business",
      "http://directory.example/business/example-business",
      "https://preview.example/business/example-business",
    ];

    expect(isAllowedIndexNowUrl(PUBLIC_URL, SITE_URL)).toBe(true);
    expect(dedupeIndexNowUrls(urls, SITE_URL)).toEqual([PUBLIC_URL]);
  });

  it("builds the protocol payload with the root verification file", () => {
    expect(
      buildIndexNowPayload({
        key: TEST_KEY,
        urls: [PUBLIC_URL, PUBLIC_URL],
        siteUrl: SITE_URL,
      })
    ).toEqual({
      host: "directory.example",
      key: TEST_KEY,
      keyLocation: `https://directory.example/${TEST_KEY}.txt`,
      urlList: [PUBLIC_URL],
    });
  });

  it("does not throw when the endpoint is unavailable", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new Error("network unavailable");
    });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    await expect(
      submitIndexNow([PUBLIC_URL], { key: TEST_KEY, siteUrl: SITE_URL, fetchImpl })
    ).resolves.toBeUndefined();

    expect(fetchImpl).toHaveBeenCalledOnce();
    expect(warn).toHaveBeenCalledWith("[IndexNow] submission failed");
    warn.mockRestore();
  });
});
