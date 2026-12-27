import { redirectLegacyShareImage } from "@/lib/share-image/legacy-redirect";

// Old address of the 1200x630 card, still present in links shared before the
// move to /share/business/<slug>/og.png. It no longer draws anything.
export function GET(request: Request) {
  return redirectLegacyShareImage(request, "og");
}
