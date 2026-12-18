import { describe, expect, it } from "vitest";

import { enforcePublicCooldown } from "@/lib/public-rate-limit";

describe("public rate limit", () => {
  it("does not reset when client-controlled headers rotate", () => {
    const scope = `test-${Date.now()}-${Math.random()}`;
    const first = new Headers({
      "x-vercel-forwarded-for": "203.0.113.10",
      "user-agent": "first-agent",
      "accept-language": "he",
    });
    const rotated = new Headers({
      "x-vercel-forwarded-for": "203.0.113.10",
      "user-agent": "second-agent",
      "accept-language": "en",
    });

    expect(enforcePublicCooldown({ scope, headers: first }).allowed).toBe(true);
    expect(enforcePublicCooldown({ scope, headers: rotated }).allowed).toBe(false);
  });
});
