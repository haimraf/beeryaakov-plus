import { unstable_cache } from "next/cache";

import { lookupBusinessSlugRedirect } from "@/lib/business-slug-redirects";
import { getBusinessTrustBadge } from "@/lib/businesses";
import { getPublicServiceAreaBadgeText } from "@/lib/service-area";
import { findPublishedBusinessBySlug } from "@/lib/share-image/find-business";
import { loadShareImageFonts } from "@/lib/share-image/fonts";
import { renderBusinessOgImage } from "@/lib/share-image/og-card";
import { renderBusinessSocialAsset } from "@/lib/share-image/social-card";
import {
  buildBusinessShareImageBasePath,
  type BusinessShareImageFormat,
} from "@/lib/share-links";
import { couldBeBusinessSlug } from "@/lib/slugs";

// Rendered once per business and format, then served from the ISR cache. The
// content comes from the database, never from the URL, so a query string can
// neither change the picture nor trigger another render.
//
// Refresh: revalidatePublicBusinessPaths() clears these paths when a business
// changes in the admin. `revalidate` is only the safety net for changes made
// outside it.
//
// A database failure must throw: an error is not cached, a 404 is.
//
// No response may have an empty body: Next's in-memory cache refuses those.
export const dynamic = "force-static";
export const revalidate = 86400;

// Long on the server, where it can be cleared; short in browsers, where it
// can't. `v` in the URL (lib/share-links.ts) changes with the content.
const CACHE_CONTROL = "public, max-age=3600, s-maxage=86400";
const NOT_FOUND_SECONDS = 300;

const FORMATS: Record<string, BusinessShareImageFormat> = {
  "og.png": "og",
  "square.png": "square",
  "story.png": "story",
};

// Nothing at build time; every image is created on its first request.
export function generateStaticParams() {
  return [];
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string; asset: string }> }
) {
  const { slug, asset } = await params;
  const format = Object.hasOwn(FORMATS, asset) ? FORMATS[asset] : null;
  if (!format || !couldBeBusinessSlug(slug)) {
    return imageNotFound();
  }
  if (isEncodedSpelling(request, buildBusinessShareImageBasePath(slug, format))) {
    // Thrown, so that it is not cached. Where the cache does decode paths, as
    // in `next start`, a cached 404 would take the place of the real image.
    throw new Error("Share image: encoded spelling of a plain address");
  }

  const business = await findPublishedBusinessBySlug(slug);
  if (!business) {
    const currentSlug = await lookupBusinessSlugRedirect(slug);
    // Redirect instead of drawing: a second copy under the old slug would not
    // be cleared when the business changes.
    return currentSlug && (await findPublishedBusinessBySlug(currentSlug))
      ? new Response("Moved", {
          status: 307,
          headers: {
            Location: buildBusinessShareImageBasePath(currentSlug, format),
            "Cache-Control": CACHE_CONTROL,
          },
        })
      : imageNotFound();
  }

  const content = {
    category: clean(business.category, format === "og" ? 90 : 64) ?? "עסקים ושירותים",
    serviceAreaLabel: clean(
      getPublicServiceAreaBadgeText(business),
      format === "og" ? 90 : 54
    ),
    badge: clean(getBusinessTrustBadge(business).label, format === "og" ? 90 : 54),
    name: clean(business.name, 90) ?? "באר יעקב פלוס",
    fonts: await loadShareImageFonts(),
    cacheControl: CACHE_CONTROL,
  };

  const image =
    format === "og"
      ? renderBusinessOgImage(content)
      : renderBusinessSocialAsset({ ...content, format, slug: business.slug });

  // ImageResponse draws while streaming. Finish here, so that a failed render
  // is an error and not a broken picture kept in the cache.
  return new Response(await image.arrayBuffer(), { headers: image.headers });
}

// `params` arrive decoded, but Vercel caches by the path as it was written, so
// "s%74udio" would be drawn and stored next to "studio". next.config.ts turns
// these away first; this is the second line, before anything is drawn.
function isEncodedSpelling(request: Request, canonicalPath: string): boolean {
  const { pathname } = new URL(request.url);
  try {
    return (
      pathname !== canonicalPath &&
      decodeURIComponent(pathname) === canonicalPath
    );
  } catch {
    return false;
  }
}

// Next takes the lifetime of a static response from the shortest `revalidate`
// used while producing it. This cached no-op shortens it for the 404 alone.
const shortenLifetime = unstable_cache(
  async () => true,
  ["share-image-not-found"],
  { revalidate: NOT_FOUND_SECONDS }
);

// Returned rather than thrown: notFound() in a static route handler loses the
// lifetime, and the 404 would stay cached without an expiry.
async function imageNotFound(): Promise<Response> {
  await shortenLifetime();
  return new Response("Not found", {
    status: 404,
    headers: {
      "Cache-Control": `public, max-age=${NOT_FOUND_SECONDS}, s-maxage=${NOT_FOUND_SECONDS}`,
    },
  });
}

function clean(
  value: string | null | undefined,
  maxLength: number
): string | null {
  const cleaned = value?.trim().replace(/\s+/g, " ") ?? "";
  return cleaned.length > 0 ? cleaned.slice(0, maxLength) : null;
}
