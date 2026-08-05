/**
 * The homepage is intentionally configured in one small, local content layer.
 * It keeps editorial refreshes out of the rendering components without adding
 * a CMS or duplicating a broader site-content system.
 */
export const HOMEPAGE_CONTENT = {
  hero: {
    eyebrow: "BY+ | המדריך המקומי של באר יעקב",
    independenceNotice: "יוזמה פרטית ועצמאית, לא שירות עירוני",
    title: "התשובה המקומית ב־10 שניות",
    description:
      "עסקים ונותני שירות בבאר יעקב והסביבה, עם מידע שנבדק ידנית ומתעדכן בהדרגה.",
    primaryCta: "חפשו עסק או שירות",
    primaryCtaHref: "#byplus-search",
    secondaryCta: "הוספת עסק ללא עלות",
    secondaryCtaHref: "/for-businesses?source=homepage-owner-cta",
  },
  trustSignals: [
    "יוזמה עצמאית",
    "נבדק ידנית",
    "מתעדכן בהדרגה",
    "הופעה בסיסית ללא עלות",
  ],
  featuredBusinessLimit: 4,
  recentlyAddedLimit: 3,
  fallbackQuickSuggestions: [
    "\u05e7\u05e4\u05d4",
    "\u05d8\u05db\u05e0\u05d0\u05d9 \u05de\u05d6\u05d2\u05e0\u05d9\u05dd",
    "\u05de\u05e1\u05e4\u05e8\u05d4",
    "\u05d0\u05d5\u05e4\u05d8\u05d9\u05e7\u05d4",
  ],
  recentlyAdded: {
    eyebrow: "\u05e2\u05d3\u05db\u05d5\u05df \u05de\u05d4\u05de\u05d0\u05d2\u05e8",
    title: "\u05d7\u05d3\u05e9 \u05d1\u05beBY+",
    badge: "\u05d7\u05d3\u05e9",
  },
  featured: {
    countSuffix: "\u05e2\u05e1\u05e7\u05d9\u05dd \u05d5\u05e0\u05d5\u05ea\u05e0\u05d9 \u05e9\u05d9\u05e8\u05d5\u05ea\u05d9\u05dd \u05d1\u05de\u05d0\u05d2\u05e8",
    title: "\u05d8\u05e2\u05d9\u05de\u05d4 \u05de\u05d4\u05de\u05d0\u05d2\u05e8 \u05d4\u05de\u05e7\u05d5\u05de\u05d9",
    allBusinessesLabel: "\u05dc\u05db\u05dc \u05d4\u05e2\u05e1\u05e7\u05d9\u05dd",
  },
  joinCta: {
    title: "מכירים עסק או נותן שירות שחסר במאגר?",
    description:
      "שלחו לנו המלצה או בקשה להוספת עסק. כל פרט נבדק ידנית לפני פרסום.",
    label: "הוספת עסק ללא עלות",
    href: "/join?source=homepage-cta",
  },
} as const;
