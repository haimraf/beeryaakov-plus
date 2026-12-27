import { redirectLegacyShareImage } from "@/lib/share-image/legacy-redirect";

// Old address of the square and story images. It no longer draws anything.
export function GET(request: Request) {
  const format = new URL(request.url).searchParams.get("format");
  return redirectLegacyShareImage(
    request,
    format === "story" ? "story" : "square"
  );
}
