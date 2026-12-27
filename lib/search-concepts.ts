/**
 * Everyday words residents type, mapped to the wording business cards use.
 *
 * - `terms`: what people type ("חשמלאי").
 * - `phrases`: text on a card that shows it really offers this ("עבודות חשמל").
 *   Prefer a phrase over a bare word, so "חשמלאי" doesn't bring up a garage
 *   that mentions "חשמל ומיזוג".
 * - `exceptCategories`: categories where the phrase means something else
 *   (a building-materials shop sells plumbing parts, it isn't a plumber).
 *
 * Add a term only when a published card truly answers it. A word with no
 * matching business should keep returning zero results: that is how BY+
 * learns what is missing.
 */
export type SearchConcept = {
  terms: readonly string[];
  phrases: readonly string[];
  exceptCategories?: readonly string[];
};

const BUILDING_SUPPLIES = "חומרי בניין וטמבוריה";

export const SEARCH_CONCEPTS: readonly SearchConcept[] = [
  // Home and repairs
  {
    terms: ["חשמלאי", "חשמלאים", "חשמלאית", "תיקון חשמל", "קצר חשמלי"],
    phrases: ["עבודות חשמל", "שירותי חשמל", "תקלות חשמל"],
  },
  {
    terms: ["אינסטלטור", "אינסטלטורים", "שרברב", "שרברבים", "נזילה", "נזילות", "סתימה"],
    phrases: ["אינסטלציה"],
    exceptCategories: [BUILDING_SUPPLIES],
  },
  {
    terms: ["שיפוצניק", "שיפוצניקים", "קבלן", "קבלן שיפוצים"],
    phrases: ["שיפוצים", "שיפוץ"],
    exceptCategories: [BUILDING_SUPPLIES],
  },
  {
    terms: ["צבעי", "צביעת דירה", "צביעת בית"],
    phrases: ["צביעת דירות", "עבודות צבע", "צבע, שפכטל", "גבס, צבע"],
  },
  { terms: ["רצף", "רצפים"], phrases: ["ריצוף"] },
  { terms: ["גנן", "גננים"], phrases: ["שירותי גינון"] },
  { terms: ["דוד שמש", "דוד חשמל", "דוד מים", "תיקון דוד"], phrases: ["ודודים"] },
  { terms: ["פרגולה", "פרגולות"], phrases: ["קירוי והצללה"] },
  { terms: ["תיקון תריס", "רשת נגד יתושים"], phrases: ["תיקוני תריסים"] },
  {
    terms: ["ניקוי ספה", "ניקוי מזרן", "ניקוי מזגן"],
    phrases: ["ניקוי ספות"],
  },

  // Computers and phones
  {
    terms: [
      "טכנאי מחשבים",
      "טכנאי מחשב",
      "תיקון לפטופ",
      "תיקון מחשב נייד",
      "לפטופ",
    ],
    phrases: ["תיקון מחשבים", "שדרוג מחשבים"],
  },
  {
    terms: ["פלאפון", "פלאפונים", "סמארטפון", "טלפון נייד", "אייפון"],
    phrases: ["סלולר"],
  },
  {
    terms: ["תיקון פלאפון", "תיקון טלפון", "תיקון אייפון", "תיקון סלולר"],
    phrases: ["תיקון מחשבים וסלולר"],
  },
  { terms: ["מצלמת אבטחה", "אזעקה לבית"], phrases: ["מצלמות אבטחה"] },
  {
    terms: ["אתר אינטרנט", "בונה אתרים", "דף נחיתה"],
    phrases: ["בניית אתרים", "שבונה אתרים"],
  },

  // Health
  {
    terms: ["רופא שיניים", "רופאת שיניים", "דנטיסט", "דנטיסטית"],
    phrases: ["רפואת שיניים"],
  },
  { terms: ["קופת חולים", "רופא"], phrases: ["שירותים רפואיים"] },
  { terms: ["אופטיקאי", "אופטומטריסט", "בדיקת ראיה"], phrases: ["אופטיקה"] },

  // Beauty and body
  { terms: ["ספר לגברים", "ספר גברים", "ברבר"], phrases: ["תספורות גברים"] },
  {
    terms: ["מספרה", "תספורת", "תספורות"],
    phrases: ["תספורות גברים", "שירותי שיער"],
  },
  {
    terms: ["מעצבת שיער", "מעצב שיער", "החלקת שיער", "תסרוקת"],
    phrases: ["שירותי שיער", "עיצוב שיער"],
  },
  { terms: ["מאפרת", "איפור כלה"], phrases: ["איפור"] },
  { terms: ["קוסמטיקאית", "טיפול פנים", "ניקוי פנים"], phrases: ["טיפולי פנים"] },
  { terms: ["ציפורניים", "מניקוריסטית"], phrases: ["מניקור"] },
  { terms: ["מסאז'", "מסז'"], phrases: ["עיסוי"] },
  {
    terms: ["חדר כושר", "מכון כושר", "ג'ים"],
    phrases: ["חדר כושר", "מכון כושר"],
  },
  { terms: ["פילטיס"], phrases: ["פילאטיס"] },

  // Food and gifts
  { terms: ["פיצריה", "פיצרייה"], phrases: ["פיצות"] },
  { terms: ["עוגה", "עוגת יום הולדת"], phrases: ["עוגות"] },
  { terms: ["קונדיטור", "קונדיטורית"], phrases: ["קונדיטוריה", "עוגות מעוצבות"] },
  {
    terms: ["מסעדה", "מסעדות"],
    phrases: ["מסעדת", "מטבח איטלקי", "אוכל רחוב", "מקומות ישיבה בסניף"],
  },
  { terms: ["ירקן", "ירקות", "חנות ירקות"], phrases: ["פירות וירקות"] },
  { terms: ["מגש אירוח"], phrases: ["מגשי אירוח"] },
  { terms: ["בירה", "יין"], phrases: ["אלכוהוליים"] },
  { terms: ["זר", "זר פרחים", "משלוח פרחים"], phrases: ["זרי פרחים"] },
  { terms: ["בלון"], phrases: ["בלונים", "בלוני הליום"] },
  { terms: ["מתנה"], phrases: ["מתנות"] },
  { terms: ["תלת מימד"], phrases: ["תלת ממד"] },
  { terms: ["דוכן מזון", "דוכן אוכל", "דוכני אוכל"], phrases: ["דוכני מזון"] },
  {
    terms: ["הפעלה ליום הולדת", "מפעיל ליום הולדת", "מפעילה ליום הולדת"],
    phrases: ["הפעלות"],
  },

  // Around town
  { terms: ["מונית", "טקסי", "שדה תעופה"], phrases: ["מוניות"] },
  { terms: ["מכונאי", "מכונאי רכב", "תיקון רכב"], phrases: ["שירותי מוסך"] },
  { terms: ["חשמלאי רכב"], phrases: ["חשמל רכב", "מכונאות, דיאגנוסטיקה, חשמל"] },
  {
    terms: ["מורה לנהיגה", "שיעור נהיגה", "לימוד נהיגה"],
    phrases: ["מורה נהיגה"],
  },
  { terms: ["וטרינר", "וטרינרית", "חיסון לכלב"], phrases: ["וטרינרי"] },
  { terms: ["אוכל לכלב", "אוכל לחתול"], phrases: ["אוכל לכלבים וחתולים"] },
  { terms: ["ספריה", "ספריה עירונית"], phrases: ["ספרייה"] },
  { terms: ["יועץ מס", "החזר מס"], phrases: ["רואה חשבון"] },
  { terms: ["תיקון בגדים", "קיצור מכנסיים", "חייט"], phrases: ["תופרת"] },
];
