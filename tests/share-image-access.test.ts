import {
  getRedirectUrl,
  unstable_getResponseFromNextConfig,
} from "next/experimental/testing/server";
import { describe, expect, it } from "vitest";

import nextConfig from "@/next.config";

// What reaches the share image route is decided by the redirects in
// next.config.ts. See the comment there.
async function redirectOf(path: string, headers: Record<string, string> = {}) {
  const response = await unstable_getResponseFromNextConfig({
    url: `https://site.example${path}`,
    nextConfig,
    headers,
  });
  const url = getRedirectUrl(response);
  return url ? new URL(url).pathname : null;
}

const IMAGE = "/share/business/biz-1/square.png";

describe("requests that may reach the share image route", () => {
  it.each([
    IMAGE,
    `${IMAGE}?v=5-abc&utm_source=x`,
    "/share/business/a/og.png",
    "/share/business/2-go/story.png",
  ])("%s", async (path) => {
    expect(await redirectOf(path)).toBeNull();
  });

  it("with the headers browsers and crawlers send", async () => {
    const headers = { accept: "image/*", "content-type": "application/json" };
    expect(await redirectOf(IMAGE, headers)).toBeNull();
  });
});

describe("requests turned away before the share image route", () => {
  it.each([
    `${IMAGE}.rsc`,
    `${IMAGE}.rsc.rsc`,
    `${IMAGE}.prefetch.rsc`,
    `${IMAGE}.segments/x.segment.rsc`,
    `${IMAGE}.segments/a/b.segment.rsc`,
    `${IMAGE}/more`,
    "/share/business/b%69z-1/square.png",
    "/share/business/biz-1/squar%65.png",
    "/share/business/biz-1%2Fsquare.png",
    "/share/business/[slug]/[asset]?nxtPslug=biz-1&nxtPasset=og.png",
    "/share/business/biz-1/other.png",
    "/share/business/biz_1/og.png",
    "/share/business/biz-1",
  ])("%s", async (path) => {
    expect(await redirectOf(path)).toBe("/og.jpg");
  });

  it.each<Record<string, string>>([
    { rsc: "1" },
    { rsc: "1", "next-router-prefetch": "1", "next-router-segment-prefetch": "/x" },
    { "next-router-segment-prefetch": "/x" },
    { "next-action": "x" },
    { "x-nextjs-data": "1" },
    { "content-type": "multipart/form-data; boundary=x" },
    { "content-type": "Multipart/Form-Data" },
  ])("a plain address with %j", async (headers) => {
    expect(await redirectOf(IMAGE, headers)).toBe("/og.jpg");
  });
});

it("leaves the other pages alone", async () => {
  expect(await redirectOf("/business/biz-1", { rsc: "1" })).toBeNull();
  expect(await redirectOf("/business/nopr-loi")).toBe("/business/nofar-levi");
});
