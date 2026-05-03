import React from 'react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans dir-rtl" dir="rtl">
      {/* Hero Section */}
      <header className="bg-white border-b border-slate-200 py-12 px-6 text-center">
        <h1 className="text-4xl md:text-6xl font-black text-blue-600 mb-4">
          באר יעקב+
        </h1>
        <p className="text-xl md:text-2xl font-bold mb-6">
          מחפשים משהו בעיר? תקבלו תשובה ב-10 שניות.
        </p>
        <div className="max-w-2xl mx-auto text-lg text-slate-600">
          כל העסקים, השירותים וההטבות של באר יעקב במקום אחד. אנחנו מקימים את הבית הדיגיטלי החדש של העיר – הצטרפו אלינו עכשיו.
        </div>
      </header>

      <main className="max-w-4xl mx-auto py-12 px-6 grid md:grid-cols-2 gap-12">
        
        {/* Business Lead Form */}
        <section className="bg-blue-50 p-8 rounded-2xl border border-blue-100 shadow-sm">
          <h2 className="text-2xl font-bold mb-4 text-blue-800">בעלי עסקים?</h2>
          <p className="mb-6 text-blue-900">
            היו בין 50 העסקים הראשונים ותקבלו חשיפה מוגדלת ותג "מצטרף ראשון" ללא עלות.
          </p>
          <form className="space-y-4">
            <input type="text" placeholder="שם העסק" className="w-full p-3 rounded-lg border border-blue-200 focus:ring-2 focus:ring-blue-500 outline-none" required />
            <input type="tel" placeholder="טלפון נייד" className="w-full p-3 rounded-lg border border-blue-200 focus:ring-2 focus:ring-blue-500 outline-none" required />
            <select className="w-full p-3 rounded-lg border border-blue-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white">
              <option>בחר קטגוריה...</option>
              <option>אוכל ומסעדות</option>
              <option>בעלי מקצוע</option>
              <option>טיפוח ויופי</option>
              <option>אחר</option>
            </select>
            <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors">
              אני רוצה להופיע באתר
            </button>
          </form>
        </section>

        {/* Resident WhatsApp Button */}
        <section className="bg-green-50 p-8 rounded-2xl border border-green-100 shadow-sm flex flex-col justify-center text-center">
          <h2 className="text-2xl font-bold mb-4 text-green-800">תושבי באר יעקב?</h2>
          <p className="mb-8 text-green-900 text-lg">
            הצטרפו לערוץ הווטסאפ השקט שלנו ותהיו הראשונים לדעת מי פתוח ואיפה יש הטבות שוות באמת.
          </p>
          <a href="#" className="inline-block bg-green-500 text-white font-bold py-4 px-8 rounded-full shadow-lg hover:bg-green-600 transition-transform hover:scale-105">
             הצטרפות לערוץ הווטסאפ
          </a>
        </section>

      </main>

      <footer className="py-12 text-center text-slate-400 text-sm">
        <p>© {new Date().getFullYear()} באר יעקב+ | מיזם קהילתי עצמאי</p>
      </footer>
    </div>
  );
}