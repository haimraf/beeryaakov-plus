import { ImageResponse } from "next/og";

import { toRtlImageText } from "@/lib/bidi-text";

export const runtime = "edge";

type ImageFont = {
  name: "Noto Sans Hebrew" | "Geist";
  data: ArrayBuffer;
  weight: 400 | 700;
};

const size = {
  width: 1200,
  height: 630,
};
const IMAGE_FONT_FAMILY = "Noto Sans Hebrew, Geist, Arial, sans-serif";
const LATIN_FONT_FAMILY = "Geist, Arial, sans-serif";

// Successful renders are deterministic from query params, so they're safe
// to cache aggressively at the edge and in the browser. Bumping the `v=`
// param in lib/share-links.ts invalidates the URL when the design changes.
const IMMUTABLE_CACHE_HEADER =
  "public, max-age=31536000, s-maxage=31536000, immutable";
const FALLBACK_CACHE_HEADER = "no-store";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const name = cleanParam(searchParams.get("name"));
    const category = cleanParam(searchParams.get("category"));
    const serviceAreaLabel = cleanParam(searchParams.get("serviceAreaLabel"));
    const badge = cleanParam(searchParams.get("badge"));

    const fonts = await loadImageFonts(request.url);

    return renderBusinessOgImage({
      name: name || "באר יעקב פלוס",
      category: category || "עסקים ושירותים",
      serviceAreaLabel,
      badge,
      fonts,
      cacheControl: IMMUTABLE_CACHE_HEADER,
    });
  } catch {
    // Error fallback intentionally skips long-lived caching so a transient
    // font fetch failure can't pin a degraded image at the edge.
    return renderBusinessOgImage({
      name: "באר יעקב פלוס",
      category: "עסקים ושירותים",
      serviceAreaLabel: null,
      badge: "נבדק ידנית",
      fonts: [],
      cacheControl: FALLBACK_CACHE_HEADER,
    });
  }
}

function renderBusinessOgImage({
  name,
  category,
  serviceAreaLabel,
  badge,
  fonts,
  cacheControl,
}: {
  name: string;
  category: string;
  serviceAreaLabel: string | null;
  badge: string | null;
  fonts: ImageFont[];
  cacheControl?: string;
}) {
  const displayName = toRtlImageText(name);
  const displayCategory = toRtlImageText(category);

  const chips: Array<{ label: string; tone: "amber" | "teal" | "neutral" }> = [];
  if (category) {
    chips.push({ label: category, tone: "neutral" });
  }
  if (serviceAreaLabel) {
    chips.push({ label: serviceAreaLabel, tone: "teal" });
  }
  if (badge) {
    chips.push({ label: badge, tone: "amber" });
  }

  return new ImageResponse(
    (
      <div
        dir="rtl"
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#FBF7EF",
          backgroundImage:
            "radial-gradient(circle at 82% 20%, rgba(245,196,81,0.32) 0, rgba(245,196,81,0) 36%), radial-gradient(circle at 15% 85%, rgba(15,143,131,0.20) 0, rgba(15,143,131,0) 35%), linear-gradient(135deg, #FFFEFA 0%, #FBF7EF 56%, #FFF7EA 100%)",
          color: "#14231E",
          fontFamily: IMAGE_FONT_FAMILY,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 42,
            display: "flex",
            border: "1px solid #E8DDD0",
            borderRadius: 36,
            background: "#FFFEFA",
            boxShadow: "0 24px 64px rgba(90,64,28,0.10)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 72,
            right: 78,
            left: 78,
            bottom: 72,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 24,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                color: "#0F8F83",
                fontSize: 32,
                fontWeight: 700,
              }}
            >
              <span style={{ fontFamily: LATIN_FONT_FAMILY }}>BY+</span>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  background: "#0F8F83",
                }}
              />
              <span style={{ color: "#5C6B64", fontSize: 26, fontWeight: 700 }}>
                {toRtlImageText("באר יעקב פלוס")}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                border: "1px solid #E8D6A8",
                borderRadius: 999,
                padding: "10px 18px",
                color: "#9A6504",
                background: "#FFF8E8",
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              {toRtlImageText("כרטיס עסק")}
            </div>
          </div>

          <div
            dir="rtl"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: 28,
              textAlign: "right",
              direction: "rtl",
            }}
          >
            <div
              style={{
                display: "flex",
                width: "100%",
                color: "#0F766E",
                fontSize: 34,
                fontWeight: 700,
                textAlign: "right",
                justifyContent: "flex-end",
                direction: "rtl",
              }}
            >
              {displayCategory}
            </div>
            <div
              style={{
                display: "flex",
                maxWidth: 940,
                color: "#14231E",
                textAlign: "right",
                justifyContent: "flex-end",
                direction: "rtl",
                fontSize: name.length > 34 ? 64 : 78,
                fontWeight: 700,
                lineHeight: 1.08,
                letterSpacing: 0,
              }}
            >
              {displayName}
            </div>
            <div
              dir="rtl"
              style={{
                display: "flex",
                width: "100%",
                flexWrap: "wrap",
                justifyContent: "flex-end",
                gap: 14,
                direction: "rtl",
              }}
            >
              {chips.map((chip) => {
                const palette =
                  chip.tone === "amber"
                    ? { border: "#E8D6A8", bg: "#FFF8E8", color: "#9A6504" }
                    : chip.tone === "teal"
                      ? { border: "#BCE0D2", bg: "#F5FBF7", color: "#0F766E" }
                      : { border: "#E8DDD0", bg: "#FFFBF2", color: "#43534C" };
                return (
                  <div
                    key={`${chip.tone}-${chip.label}`}
                    style={{
                      display: "flex",
                      border: `1px solid ${palette.border}`,
                      borderRadius: 999,
                      padding: "10px 18px",
                      color: palette.color,
                      background: palette.bg,
                      fontSize: 24,
                      fontWeight: 700,
                    }}
                  >
                    {toRtlImageText(chip.label)}
                  </div>
                );
              })}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              color: "#5C6B64",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            <span>
              {toRtlImageText("וואטסאפ, חיוג, ניווט וזמינות במקום אחד")}
            </span>
            <span style={{ fontFamily: LATIN_FONT_FAMILY }}>
              beeryaakovplus.co.il
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: fonts.map((font) => ({
        name: font.name,
        data: font.data,
        style: "normal",
        weight: font.weight,
      })),
      ...(cacheControl
        ? { headers: { "Cache-Control": cacheControl } }
        : {}),
    }
  );
}

async function loadImageFonts(
  requestUrl: string
): Promise<ImageFont[]> {
  const [regular, bold, geist] = await Promise.all([
    fetchFont("/fonts/NotoSansHebrew-Regular.ttf", requestUrl),
    fetchFont("/fonts/NotoSansHebrew-Bold.ttf", requestUrl),
    fetchFont("/fonts/Geist-Regular.ttf", requestUrl),
  ]);

  return [
    { name: "Noto Sans Hebrew", data: regular, weight: 400 },
    { name: "Noto Sans Hebrew", data: bold, weight: 700 },
    { name: "Geist", data: geist, weight: 400 },
    { name: "Geist", data: geist, weight: 700 },
  ];
}

async function fetchFont(path: string, requestUrl: string): Promise<ArrayBuffer> {
  const response = await fetch(new URL(path, requestUrl));
  if (!response.ok) {
    throw new Error(`Failed to load Hebrew OG font: ${path}`);
  }
  return response.arrayBuffer();
}

function cleanParam(value: string | null): string | null {
  const cleaned = value?.trim().replace(/\s+/g, " ") ?? "";
  return cleaned.length > 0 ? cleaned.slice(0, 90) : null;
}
