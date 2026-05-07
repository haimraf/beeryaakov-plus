"use client";

import { useEffect } from "react";

const FLAG = "__by_console_branded__";

export default function ConsoleBranding() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const w = window as typeof window & { [FLAG]?: boolean };
    if (w[FLAG]) return;
    w[FLAG] = true;

    console.log(
      `%c BY+ %c באר יעקב פלוס `,
      "background: linear-gradient(to right, #8a2be2, #00ced1); color: white; font-weight: bold; padding: 4px 8px; border-radius: 4px 0 0 4px;",
      "background: #333; color: #fff; padding: 4px 8px; border-radius: 0 4px 4px 0;"
    );

    console.log(
      `%c👋 שלום למפתחים ולסקרנים!
%cבוחנים את הארכיטקטורה שלנו? מחפשים איך לבנות נבחרת עסקים מקומית מנצחת?

במקום לבזבז חודשים על פיתוח מאפס, בואו נשתף פעולה.
אנחנו מציעים פתרון White-Label מוכן, מהיר ומותאם אישית לעיר או לקהילה שלכם.

🚀 לפרטים על שיתופי פעולה: https://beeryaakovplus.co.il/partnerships

%cנבנה בקפידה ע"י Studio Haim | studio-haim.com`,
      "font-size: 14px; font-weight: bold; color: #8a2be2;",
      "font-size: 12px; color: #555;",
      "font-size: 11px; font-style: italic; color: #888;"
    );
  }, []);

  return null;
}
