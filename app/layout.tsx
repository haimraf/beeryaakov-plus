import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// המטא-דאטה החדש של באר יעקב+
export const metadata: Metadata = {
  title: "באר יעקב+ | תשובה ב-10 שניות",
  description: "כל העסקים, השירותים וההטבות של באר יעקב במקום אחד. המיזם הקהילתי העצמאי של העיר.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // הגדרת כיווניות לימין (RTL) ושפה לעברית (he)
    <html
      lang="he"
      dir="rtl"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}