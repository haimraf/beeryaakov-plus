import { ImageResponse } from "next/og";

export const runtime = "edge";

const size = {
  width: 1200,
  height: 630,
};

// Successful renders are deterministic from query params, so they're safe
// to cache aggressively at the edge and in the browser. Bumping the `v=`
// param in lib/share-links.ts invalidates the URL when the design changes.
const IMMUTABLE_CACHE_HEADER =
  "public, max-age=31536000, s-maxage=31536000, immutable";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const name = cleanParam(searchParams.get("name"));
    const category = cleanParam(searchParams.get("category"));
    const serviceAreaLabel = cleanParam(searchParams.get("serviceAreaLabel"));
    const badge = cleanParam(searchParams.get("badge"));

    const notoSansHebrew = await loadHebrewFonts(request.url);

    return renderBusinessOgImage({
      name: name || "באר יעקב פלוס",
      category: category || "עסקים ושירותים",
      serviceAreaLabel,
      badge,
      fonts: notoSansHebrew,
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
  fonts: Array<{ data: ArrayBuffer; weight: 400 | 700 }>;
  cacheControl?: string;
}) {
  const labels = [category, serviceAreaLabel, badge].filter(
    (label): label is string => Boolean(label)
  );
  const displayName = toRtlText(name);
  const displayCategory = toRtlText(category);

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
          backgroundColor: "#0D0E1A",
          backgroundImage:
            "radial-gradient(circle at 82% 20%, rgba(79,111,232,0.45) 0, rgba(79,111,232,0) 34%), radial-gradient(circle at 15% 85%, rgba(45,212,191,0.32) 0, rgba(45,212,191,0) 35%), linear-gradient(135deg, #0D0E1A 0%, #161728 56%, #111220 100%)",
          color: "#EEF0FF",
          fontFamily: "Noto Sans Hebrew, Arial, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 42,
            display: "flex",
            border: "1px solid rgba(238,240,255,0.14)",
            borderRadius: 36,
            background: "rgba(22,23,40,0.72)",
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
                color: "#2DD4BF",
                fontSize: 32,
                fontWeight: 700,
              }}
            >
              <span>BY+</span>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  background: "#2DD4BF",
                }}
              />
              <span style={{ color: "#9DA3C8", fontSize: 26, fontWeight: 700 }}>
                {toRtlText("באר יעקב פלוס")}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                border: "1px solid rgba(45,212,191,0.35)",
                borderRadius: 999,
                padding: "10px 18px",
                color: "#2DD4BF",
                background: "rgba(45,212,191,0.1)",
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              {toRtlText("כרטיס עסק")}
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
                color: "#9AA9FF",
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
                color: "#FFFFFF",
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
              {labels.map((label) => (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    border: "1px solid rgba(238,240,255,0.16)",
                    borderRadius: 999,
                    padding: "10px 18px",
                    color: label === serviceAreaLabel ? "#9AA9FF" : "#EEF0FF",
                    background:
                      label === serviceAreaLabel
                        ? "rgba(79,111,232,0.15)"
                        : "rgba(238,240,255,0.08)",
                    fontSize: 24,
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
              justifyContent: "space-between",
              alignItems: "center",
              color: "#9DA3C8",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            <span>{toRtlText("וואטסאפ, חיוג, ניווט וזמינות במקום אחד")}</span>
            <span>beeryaakovplus.co.il</span>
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
    throw new Error(`Failed to load Hebrew OG font: ${path}`);
  }
  return response.arrayBuffer();
}

function cleanParam(value: string | null): string | null {
  const cleaned = value?.trim().replace(/\s+/g, " ") ?? "";
  return cleaned.length > 0 ? cleaned.slice(0, 90) : null;
}

function toRtlText(value: string): string {
  return Array.from(value).reverse().join("");
}