"use client";

import Link from "next/link";

import type { BusinessRow } from "@/lib/businesses";

type Props = {
    publishedBusinesses: BusinessRow[];
};

export default function JoinForm({ publishedBusinesses }: Props) {
    return (
        <section
            className="rounded-3xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-7"
            aria-labelledby="join-form-title"
        >
            <div className="space-y-4">
                <p className="text-sm font-semibold text-[#4F6FE8]">
                    טופס הצטרפות
                </p>

                <h2
                    id="join-form-title"
                    className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
                >
                    שליחת עסק לבדיקה
                </h2>

                <p className="max-w-2xl text-sm leading-7 text-[#9DA3C8]">
                    עמוד ההצטרפות החדש הוקם. בשלב הבא נעביר לכאן את הטופס המלא
                    מעמוד הבית בצורה מסודרת, בלי לשבור את הלוגיקה הקיימת.
                </p>

                <div className="rounded-2xl border border-[rgba(45,212,191,0.22)] bg-[rgba(45,212,191,0.06)] px-4 py-3 text-sm leading-7 text-[#9DA3C8]">
                    כרגע קיימים במאגר {publishedBusinesses.length.toLocaleString("he-IL")} עסקים שפורסמו.
                </div>

                <Link
                    href="/#join-byplus"
                    className="inline-flex rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-5 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(79,111,232,0.24)] transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
                >
                    מעבר לטופס הקיים בעמוד הבית
                </Link>
            </div>
        </section>
    );
}