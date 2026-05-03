import Link from "next/link";

const footerLinks = [
  { href: "/privacy", label: "מדיניות פרטיות" },
  { href: "/terms", label: "תנאי שימוש" },
  { href: "/accessibility", label: "הצהרת נגישות" },
  { href: "/contact", label: "יצירת קשר" },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-[rgba(99,108,200,0.18)] bg-[#111220] px-4 py-6 text-sm text-[#9DA3C8]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold text-[#EEF0FF]">BY+ | התשובה שלכם ב־10 שניות.</p>
          <nav aria-label="קישורי מידע" className="flex flex-wrap gap-2">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-3 py-1.5 transition hover:bg-[#161728] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#111220]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="max-w-4xl leading-7 text-[#5B6080]">
          יוזמה פרטית ועצמאית, לא אתר רשמי של העירייה. עסקים יוצגו באתר רק לאחר
          בדיקה ואישור.
        </p>
      </div>
    </footer>
  );
}
