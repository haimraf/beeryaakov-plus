import { ImageResponse } from "next/og";

export const runtime = "edge";

type SocialAssetFormat = "square" | "story";

const SIZES: Record<SocialAssetFormat, { width: number; height: number }> = {
  square: { width: 1080, height: 1080 },
  story: { width: 1080, height: 1920 },
};

// Successful renders are deterministic from query params. Bumping the `v=`
// param in lib/share-links.ts invalidates the URL when the design changes.
const IMMUTABLE_CACHE_HEADER =
  "public, max-age=31536000, s-maxage=31536000, immutable";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const format = getFormat(searchParams.get("format"));
    const name = cleanParam(searchParams.get("name"), 90);
    const category = cleanParam(searchParams.get("category"), 64);
    const serviceAreaLabel = cleanParam(
      searchParams.get("serviceAreaLabel"),
      54
    );
    const badge = cleanParam(searchParams.get("badge"), 54);
    const slug = cleanSlug(searchParams.get("slug"));
    const fonts = await loadHebrewFonts(request.url);

    return renderBusinessSocialAsset({
      format,
      name: name || "באר יעקב פלוס",
      category: category || "עסקים ושירותים",
      serviceAreaLabel,
      badge,
      slug,
      fonts,
      cacheControl: IMMUTABLE_CACHE_HEADER,
    });
  } catch {
    // Error fallback intentionally skips long-lived caching so a transient
    // font fetch failure can't pin a degraded image at the edge.
    return renderBusinessSocialAsset({
      format: "square",
      name: "באר יעקב פלוס",
      category: "עסקים ושירותים",
      serviceAreaLabel: null,
      badge: "נבדק ידנית",
      slug: null,
      fonts: [],
    });
  }
}

function renderBusinessSocialAsset({
  format,
  name,
  category,
  serviceAreaLabel,
  badge,
  slug,
  fonts,
  cacheControl,
}: {
  format: SocialAssetFormat;
  name: string;
  category: string;
  serviceAreaLabel: string | null;
  badge: string | null;
  slug: string | null;
  fonts: Array<{ data: ArrayBuffer; weight: 400 | 700 }>;
  cacheControl?: string;
}) {
  const isStory = format === "story";
  const size = SIZES[format];
  const labels = [category, serviceAreaLabel, badge].filter(
    (label): label is string => Boolean(label)
  );
  const path = slug ? `/business/${slug}` : null;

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
          backgroundColor: "#070A14",
          backgroundImage:
            "radial-gradient(circle at 86% 12%, rgba(79,111,232,0.44) 0, rgba(79,111,232,0) 32%), radial-gradient(circle at 10% 82%, rgba(45,212,191,0.34) 0, rgba(45,212,191,0) 35%), linear-gradient(140deg, #070A14 0%, #10162C 48%, #17172B 100%)",
          color: "#EEF0FF",
          fontFamily: "Noto Sans Hebrew, Arial, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: isStory ? 54 : 44,
            display: "flex",
            border: "1px solid rgba(238,240,255,0.14)",
            borderRadius: isStory ? 54 : 46,
            background:
              "linear-gradient(145deg, rgba(20,24,43,0.82), rgba(9,12,25,0.68))",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: isStory ? 92 : 70,
            right: isStory ? 84 : 72,
            bottom: isStory ? 92 : 70,
            left: isStory ? 84 : 72,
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
                gap: 16,
                color: "#2DD4BF",
                fontSize: isStory ? 42 : 34,
                fontWeight: 700,
              }}
            >
              <div style={{ display: "flex" }}>BY+</div>
              <div
                style={{
                  width: isStory ? 12 : 10,
                  height: isStory ? 12 : 10,
                  display: "flex",
                  borderRadius: 999,
                  background: "#2DD4BF",
                }}
              />
              <div
                style={{
                  display: "flex",
                  color: "#9DA3C8",
                  fontSize: isStory ? 28 : 23,
                  fontWeight: 700,
                }}
              >
                {toRtlText("באר יעקב פלוס")}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                border: "1px solid rgba(45,212,191,0.35)",
                borderRadius: 999,
                padding: isStory ? "13px 22px" : "10px 18px",
                color: "#BFFEF4",
                background: "rgba(45,212,191,0.11)",
                fontSize: isStory ? 26 : 21,
                fontWeight: 700,
              }}
            >
              {toRtlText("כרטיס עסק ב־BY+")}
            </div>
          </div>

          <div
            dir="rtl"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: isStory ? 34 : 24,
              textAlign: "right",
              direction: "rtl",
            }}
          >
            <div
              style={{
                display: "flex",
                width: "100%",
                justifyContent: "flex-end",
                color: "#9AA9FF",
                fontSize: isStory ? 42 : 32,
                fontWeight: 700,
                textAlign: "right",
                direction: "rtl",
              }}
            >
              {toRtlText(category)}
            </div>
            <div
              style={{
                display: "flex",
                maxWidth: isStory ? 860 : 900,
                justifyContent: "flex-end",
                color: "#FFFFFF",
                fontSize: getNameFontSize(name, isStory),
                fontWeight: 700,
                lineHeight: 1.05,
                letterSpacing: 0,
                textAlign: "right",
                direction: "rtl",
              }}
            >
              {toRtlText(name)}
            </div>
            <div
              style={{
                display: "flex",
                width: "100%",
                flexWrap: "wrap",
                justifyContent: "flex-end",
                gap: 14,
                direction: "rtl",
              }}
            >
              {labels.map((label) => (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    border: "1px solid rgba(238,240,255,0.16)",
                    borderRadius: 999,
                    padding: isStory ? "13px 20px" : "10px 17px",
                    color: label === serviceAreaLabel ? "#AFC0FF" : "#EEF0FF",
                    background:
                      label === serviceAreaLabel
                        ? "rgba(79,111,232,0.17)"
                        : "rgba(238,240,255,0.08)",
                    fontSize: isStory ? 28 : 22,
                    fontWeight: 700,
                  }}
                >
                  {toRtlText(label)}
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: isStory ? 32 : 22,
            }}
          >
            <div
              style={{
                display: "flex",
                border: "1px solid rgba(45,212,191,0.2)",
                borderRadius: isStory ? 32 : 28,
                background: "rgba(45,212,191,0.08)",
                padding: isStory ? "24px 30px" : "18px 24px",
                color: "#D7FFF8",
                fontSize: isStory ? 34 : 27,
                fontWeight: 700,
                lineHeight: 1.32,
                textAlign: "right",
                justifyContent: "flex-end",
                direction: "rtl",
              }}
            >
              {toRtlText("כל הפרטים, יצירת קשר ושיתוף במקום אחד")}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 20,
                color: "#9DA3C8",
                fontSize: isStory ? 28 : 23,
                fontWeight: 700,
              }}
            >
              <div style={{ display: "flex" }}>beeryaakovplus.co.il</div>
              {path ? (
                <div
                  dir="ltr"
                  style={{
                    display: "flex",
                    color: "#6EE7D8",
                    fontSize: isStory ? 24 : 20,
                    direction: "ltr",
                  }}
                >
                  {path}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: fonts.map((font) => ({
        name: "Noto Sans Hebrew",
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

async function loadHebrewFonts(
  requestUrl: string
): Promise<Array<{ data: ArrayBuffer; weight: 400 | 700 }>> {
  const [regular, bold] = await Promise.all([
    fetchFont("/fonts/NotoSansHebrew-Regular.ttf", requestUrl),
    fetchFont("/fonts/NotoSansHebrew-Bold.ttf", requestUrl),
  ]);

  return [
    { data: regular, weight: 400 },
    { data: bold, weight: 700 },
  ];
}

async function fetchFont(path: string, requestUrl: string): Promise<ArrayBuffer> {
  const response = await fetch(new URL(path, requestUrl));
  if (!response.ok) {
    throw new Error(`Failed to load Hebrew social font: ${path}`);
  }
  return response.arrayBuffer();
}

function getFormat(value: string | null): SocialAssetFormat {
  return value === "story" ? "story" : "square";
}

function cleanParam(value: string | null, maxLength: number): string | null {
  const cleaned = value?.trim().replace(/\s+/g, " ") ?? "";
  return cleaned.length > 0 ? cleaned.slice(0, maxLength) : null;
}

function cleanSlug(value: string | null): string | null {
  const cleaned = value?.trim().replace(/^\/+|\/+$/g, "") ?? "";
  return cleaned.length > 0 ? cleaned.slice(0, 90) : null;
}

function getNameFontSize(name: string, isStory: boolean): number {
  if (isStory) {
    return name.length > 36 ? 74 : name.length > 24 ? 88 : 104;
  }
  return name.length > 36 ? 62 : name.length > 24 ? 72 : 86;
}

function toRtlText(value: string): string {
  return Array.from(value).reverse().join("");
}
