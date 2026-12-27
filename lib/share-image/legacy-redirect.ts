import { findOnlyPublishedBusinessByName } from "@/lib/share-image/find-business";
import {
  buildBusinessShareImageBasePath,
  type BusinessShareImageFormat,
} from "@/lib/share-links";
import { couldBeBusinessSlug } from "@/lib/slugs";

const GENERAL_IMAGE_PATH = "/og.jpg";

/**
 * The old image URLs carried the text of the picture in the query string.
 * Send them to the business's cached image: by slug where the old URL had one,
 * otherwise by exact name. A name that matches no published business, or more
 * than one, gets the site's general image. Nothing from the URL is ever drawn.
 */
export async function redirectLegacyShareImage(
  request: Request,
  format: BusinessShareImageFormat
): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug")?.trim() ?? "";
  if (couldBeBusinessSlug(slug)) {
    return redirectTo(buildBusinessShareImageBasePath(slug, format));
  }

  const name = searchParams.get("name")?.trim().slice(0, 200);
  if (!name) {
    return redirectTo(GENERAL_IMAGE_PATH);
  }
  try {
    const business = await findOnlyPublishedBusinessByName(name);
    return redirectTo(
      business
        ? buildBusinessShareImageBasePath(business.slug, format)
        : GENERAL_IMAGE_PATH
    );
  } catch {
    return redirectTo(GENERAL_IMAGE_PATH, "no-store");
  }
}

// An hour on the server as well: these are not cleared by the admin actions,
// and answering one again is only a small database read.
function redirectTo(
  location: string,
  cacheControl = "public, max-age=3600, s-maxage=3600"
): Response {
  return new Response(null, {
    status: 307,
    headers: { Location: location, "Cache-Control": cacheControl },
  });
}
