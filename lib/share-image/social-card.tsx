import { ImageResponse } from "next/og";

import { toRtlImageText } from "@/lib/bidi-text";
import type { ImageFont } from "@/lib/share-image/fonts";

type SocialAssetFormat = "square" | "story";

const SIZES: Record<SocialAssetFormat, { width: number; height: number }> = {
  square: { width: 1080, height: 1080 },
  story: { width: 1080, height: 1920 },
};
const IMAGE_FONT_FAMILY = "Noto Sans Hebrew, Geist, Arial, sans-serif";
const LATIN_FONT_FAMILY = "Geist, Arial, sans-serif";
const ACTION_HINT = "וואטסאפ · חיוג · ניווט · שיתוף";
const AVAILABILITY_HINT = "זמינות לפי פרטי הכרטיס";

export function renderBusinessSocialAsset({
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
  fonts: ImageFont[];
  cacheControl: string;
}) {
  const isStory = format === "story";
  const size = SIZES[format];
  const path = slug ? `/business/${slug}` : null;

  // Chips: founder/award/verified gets the warm-amber treatment; service
  // area chip gets the soft teal; everything else is a neutral cream chip.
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
  const businessPath = path ?? "/";

  // Asset content contract:
  // Allowed: business name, category, safe service-area/address label, BY+
  // trust/founder badge, conservative availability copy, action hint, domain,
  // and the public business path. Intentionally not shown: raw phone numbers,
  // unverified promises, municipal/official approval language, live "open now"
  // claims, or long free-text hours. These images are cached for a long time, so
  // availability and hours copy must stay conservative and durable.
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
            "radial-gradient(circle at 86% 12%, rgba(245,196,81,0.30) 0, rgba(245,196,81,0) 34%), radial-gradient(circle at 10% 82%, rgba(15,143,131,0.18) 0, rgba(15,143,131,0) 36%), linear-gradient(140deg, #FFFEFA 0%, #FBF7EF 52%, #FFF7EA 100%)",
          color: "#14231E",
          fontFamily: IMAGE_FONT_FAMILY,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: isStory ? 54 : 44,
            display: "flex",
            border: "1px solid #E8DDD0",
            borderRadius: isStory ? 54 : 46,
            background: "#FFFEFA",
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
                color: "#0F8F83",
                fontSize: isStory ? 42 : 34,
                fontWeight: 700,
                fontFamily: IMAGE_FONT_FAMILY,
              }}
            >
              <div style={{ display: "flex", fontFamily: LATIN_FONT_FAMILY }}>
                BY+
              </div>
              <div
                style={{
                  width: isStory ? 12 : 10,
                  height: isStory ? 12 : 10,
                  display: "flex",
                  borderRadius: 999,
                  background: "#0F8F83",
                }}
              />
              <div
                style={{
                  display: "flex",
                  color: "#5C6B64",
                  fontSize: isStory ? 28 : 23,
                  fontWeight: 700,
                }}
              >
                {toRtlImageText("באר יעקב פלוס")}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                border: "1px solid #E8D6A8",
                borderRadius: 999,
                padding: isStory ? "13px 22px" : "10px 18px",
                color: "#9A6504",
                background: "#FFF8E8",
                fontSize: isStory ? 26 : 21,
                fontWeight: 700,
                direction: "rtl",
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
                color: "#0F766E",
                fontSize: isStory ? 42 : 32,
                fontWeight: 700,
                textAlign: "right",
                direction: "rtl",
              }}
            >
              {toRtlImageText(category)}
            </div>
            <div
              style={{
                display: "flex",
              maxWidth: isStory ? 860 : 900,
              justifyContent: "flex-end",
                color: "#14231E",
                fontSize: getNameFontSize(name, isStory),
                fontWeight: 700,
                lineHeight: 1.05,
              letterSpacing: 0,
              textAlign: "right",
              direction: "rtl",
              overflowWrap: "break-word",
              whiteSpace: "nowrap",
            }}
          >
            {toRtlImageText(name)}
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
                      padding: isStory ? "13px 20px" : "10px 17px",
                      color: palette.color,
                      background: palette.bg,
                      fontSize: isStory ? 28 : 22,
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
              flexDirection: "column",
              gap: isStory ? 30 : 20,
            }}
          >
            <div
              style={{
                display: "flex",
                border: "1px solid #BCE0D2",
                borderRadius: isStory ? 32 : 28,
                background: "#F5FBF7",
                padding: isStory ? "24px 30px" : "18px 24px",
                color: "#0F766E",
                fontSize: isStory ? 34 : 27,
                fontWeight: 700,
                lineHeight: 1.32,
                textAlign: "right",
                justifyContent: "flex-end",
                direction: "rtl",
              }}
            >
              {toRtlImageText(ACTION_HINT)}
            </div>
            <div
              style={{
                display: "flex",
                border: "1px solid #E8DDD0",
                borderRadius: isStory ? 28 : 24,
                background: "#FFFBF2",
                padding: isStory ? "18px 26px" : "14px 22px",
                color: "#5C6B64",
                fontSize: isStory ? 28 : 23,
                fontWeight: 700,
                lineHeight: 1.28,
                textAlign: "right",
                justifyContent: "flex-end",
                direction: "rtl",
              }}
            >
              {toRtlImageText(AVAILABILITY_HINT)}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 20,
                color: "#5C6B64",
                fontSize: isStory ? 28 : 23,
                fontWeight: 700,
              }}
            >
              <div style={{ display: "flex", fontFamily: LATIN_FONT_FAMILY }}>
                beeryaakovplus.co.il
              </div>
              {path ? (
                <div
                  dir="ltr"
                  style={{
                    display: "flex",
                    color: "#0F8F83",
                    fontSize: isStory ? 24 : 20,
                    direction: "ltr",
                    fontFamily: LATIN_FONT_FAMILY,
                    maxWidth: isStory ? 560 : 470,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {businessPath}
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
        name: font.name,
        data: font.data,
        style: "normal",
        weight: font.weight,
      })),
      headers: { "Cache-Control": cacheControl },
    }
  );
}

function getNameFontSize(name: string, isStory: boolean): number {
  if (isStory) {
    return name.length > 36 ? 58 : name.length > 20 ? 64 : 76;
  }
  return name.length > 36 ? 60 : name.length > 24 ? 70 : 82;
}
