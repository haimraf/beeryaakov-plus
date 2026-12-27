import { describe, expect, it } from "vitest";

import {
  compactSearchText,
  normalizeSearchText,
  searchBusinesses,
} from "@/lib/business-search";
import { SEARCH_CONCEPTS } from "@/lib/search-concepts";

// Shortened public card text: [id, name, category, description].
const CARDS = [
  ["omer", "עומר – שירותי חשמל", "שירותים ומקצוענים", "שירותי חשמל וטיפול בתקלות חשמל בבתים ובעסקים. מענה לקריאות דחופות."],
  ["meir", "מאיר חשמל והנדימן", "בית ותיקונים", "שירותי הנדימן ותיקונים קטנים. עבודות חשמל — בהתאם לרישיון."],
  ["garage", "הילוך שישי — מרכז שירות", "רכב ותחבורה", "שירותי מוסך, מכונאות, דיאגנוסטיקה, חשמל ומיזוג, פחחות וצבע."],
  ["supplies", "א. נור רחמים חומרי בניין", "חומרי בניין וטמבוריה", "חומרים לשיפוצים, צבעים, גבס, אינסטלציה, חשמל, כלי עבודה."],
  ["plumber", "אלי אינסטלטור אקספרס", "בית ותיקונים", "שירותי אינסטלציה, פתיחת סתימות ותיקון פיצוצי מים."],
  ["painter", "Ns - עולם של יצירה בצבע", "בית ותיקונים", "עבודות צבע, צביעת דירות וקירות דקורטיביים."],
  ["computers", "פי סי טק מחשבים", "שירותים ומקצוענים", "מעבדת מחשבים מקומית, שירותי תיקון מחשבים בבית הלקוח."],
  ["pharm", "סופר־פארם קניון באר יעקב", "בריאות", "סניף פארם ובית מרקחת, מוצרי תינוקות, מזרנים וקוסמטיקה."],
  ["dentist", "מרפאת שיניים גבריאלוב", "בריאות", "שירותי רפואת שיניים למשפחה, כתרים ויישור שיניים."],
  ["vet", "מרפאה לחיות בית — ד״ר קרן אדלר", "חיות מחמד", "מרפאה וטרינרית עם חיסונים וטיפולי שיניים."],
  ["taxi", "שחר מוניות", "רכב ותחבורה", "שירות מוניות מבאר יעקב לנתב״ג."],
  ["library", "הספרייה העירונית באר יעקב", "שימושי בעיר", "שירותי השאלת ספרים, קריאה ולמידה."],
  ["pizza", "פיצה האט באר יעקב", "קפה ואוכל", "סניף מקומי עם פיצות ותוספות."],
  ["fruit", "E&Y FRUITS", "מיתוג ומתנות", "מגשי פירות, קינוחים אישיים, בלוני הליום."],
  ["flowers", "כל זר", "מיתוג ומתנות", "חנות פרחים ומתנות המציעה זרי פרחים."],
  ["massage", "נופר לוי", "יופי וטיפוח", "עיסוי רפואי עמוק, אבנים חמות וכוסות רוח."],
  ["accountant", "רו\"ח שמוליק גרונברג", "שירותים ומקצוענים", "משרד רואה חשבון המתמחה במיסוי."],
  ["bass", "באס מערכות B-A-S-S", "רכב ותחבורה", "מערכות שמע, חשמל רכב, מצברים."],
  ["studio", "Studio Haim", "שירותים ומקצוענים", "סטודיו דיגיטלי שבונה אתרים וכלי AI."],
] as const;

const ITEMS = CARDS.map(([id, name, category, description]) => ({
  id,
  haystack: normalizeSearchText([name, description, category].join(" ")),
  compactName: compactSearchText(name),
  category,
}));

const search = (query: string) =>
  searchBusinesses(ITEMS, query).map((item) => item.id);

describe("everyday words", () => {
  it.each([
    ["חשמלאי", ["omer", "meir"]],
    ["אינסטלטור", ["plumber"]],
    ["שרברב", ["plumber"]],
    ["צבעי", ["painter"]],
    ["טכנאי מחשבים", ["computers"]],
    ["רופא שיניים", ["dentist"]],
    ["מונית", ["taxi"]],
    ["ספריה", ["library"]],
    ["פיצריה", ["pizza"]],
    ["מסאז'", ["massage"]],
    ["חשמלאי רכב", ["garage", "bass"]],
  ])("%s", (query, expected) => {
    expect(search(query)).toEqual(expected);
  });

  it("keeps a coincidence inside a longer word out of a known word", () => {
    expect(search("זר")).toEqual(["flowers"]);
  });

  it("finds a future card that uses the everyday word itself", () => {
    const item = {
      haystack: normalizeSearchText("יוסי, חשמלאי מוסמך"),
      compactName: compactSearchText("יוסי"),
      category: "בית ותיקונים",
    };
    expect(searchBusinesses([item], "חשמלאי")).toEqual([item]);
  });
});

describe("spelling and punctuation", () => {
  it.each([
    ["סופר פארם", "pharm"],
    ["סופר-פארם", "pharm"],
    ["סופרפארם", "pharm"],
    ["נתבג", "taxi"],
    ["נתב\"ג", "taxi"],
    ["דר קרן", "vet"],
    ["רו״ח", "accountant"],
    ["bass", "bass"],
    ["STUDIO haim", "studio"],
    ["סִפְרִיָּה", "library"],
  ])("%s", (query, expected) => {
    expect(search(query)).toEqual([expected]);
  });
});

describe("searches that already worked", () => {
  it("shows everything for an empty search", () => {
    expect(search("  ")).toHaveLength(ITEMS.length);
  });

  it("matches part of a word while typing", () => {
    expect(search("פיצ")).toEqual(["plumber", "pizza"]);
    expect(search("חשמלא")).toEqual(expect.arrayContaining(["omer", "meir"]));
  });

  it("matches a category name", () => {
    expect(search("חיות מחמד")).toEqual(["vet"]);
  });
});

describe("longer searches", () => {
  it("ignores the town's name when it is only an addition", () => {
    expect(search("חשמלאי בבאר יעקב")).toEqual(["omer", "meir"]);
    expect(search("פיצה באר יעקב")).toEqual(["pizza"]);
  });

  it("still searches for the town's name on its own", () => {
    expect(search("באר יעקב")).toEqual(["pharm", "taxi", "library", "pizza"]);
  });

  it("finds all the words wherever they are on the card", () => {
    expect(search("קינוחי פירות")).toEqual(["fruit"]);
  });
});

describe("nothing to find", () => {
  it.each(["עורך דין", "עו\"ד", "מנעולן", "הדברה", "טכנאי מזגנים", "דלתות פנים", "ffff", "\"", "-"])(
    "%s",
    (query) => {
      expect(search(query)).toEqual([]);
    }
  );
});

describe("the word list", () => {
  it("gives each word one meaning", () => {
    const terms = SEARCH_CONCEPTS.flatMap((concept) =>
      concept.terms.map(normalizeSearchText)
    );
    expect(terms.filter((term, index) => terms.indexOf(term) !== index)).toEqual([]);
  });

  it("has no empty words or phrases", () => {
    for (const { terms, phrases } of SEARCH_CONCEPTS) {
      expect([...terms, ...phrases].map(normalizeSearchText)).not.toContain("");
      expect(phrases.length).toBeGreaterThan(0);
    }
  });
});
