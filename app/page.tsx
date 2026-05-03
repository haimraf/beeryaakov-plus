"use client"
import { useState } from 'react'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

export default function LandingPage() {
  const [formData, setFormData] = useState({ name: '', contact_info: '', type: 'resident' })
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      const rawKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

      const cleanUrl = rawUrl.match(/https:\/\/[a-zA-Z0-9-]+\.supabase\.co/)?.[0] || rawUrl.trim()
      const cleanKey = rawKey.trim()

      if (!cleanUrl || !cleanKey) {
        throw new Error("משתני הסביבה לא הוגדרו נכון.")
      }

      const supabase = createClient(cleanUrl, cleanKey)

      const { error } = await supabase
        .from('leads')
        .insert([formData])

      if (error) throw error
      
      setSubmitted(true)
    } catch (err: any) {
      console.error('Submission Error:', err)
      alert('שגיאה: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative min-h-screen flex items-center justify-center overflow-hidden bg-slate-950 font-sans text-right" dir="rtl">
      
      {/* רקע אנימטיבי - כדורי אור מטושטשים */}
      <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-blue-600 rounded-full mix-blend-screen filter blur-[128px] opacity-40 animate-pulse"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-600 rounded-full mix-blend-screen filter blur-[128px] opacity-30 animate-pulse" style={{ animationDelay: '2s' }}></div>
      <div className="absolute top-[20%] left-[20%] w-72 h-72 bg-indigo-600 rounded-full mix-blend-screen filter blur-[128px] opacity-30 animate-pulse" style={{ animationDelay: '4s' }}></div>

      {/* תוכן מרכזי */}
      <div className="relative z-10 w-full max-w-lg p-6">
        
        <div className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-3xl p-8 sm:p-10 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
          
          {!submitted ? (
            <div className="transition-all duration-500 ease-in-out">
              <div className="text-center mb-10">
                <div className="inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-emerald-400 text-sm font-medium tracking-wide mb-5 shadow-sm">
                  🚀 פרויקט חדש יוצא לדרך
                </div>
                <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 mb-4 tracking-tight">
                  באר יעקב<span className="text-emerald-500">+</span>
                </h1>
                <p className="text-slate-400 text-lg leading-relaxed">
                  הקהילה הדיגיטלית שתרכז הכל במקום אחד. המדריך המקיף לעסקים, תושבים והזדמנויות.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 mr-1">איך נגדיר אותך?</label>
                  <div className="relative">
                    <select 
                      className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 text-white appearance-none focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all shadow-inner hover:bg-slate-800/50"
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                      value={formData.type}
                    >
                      <option value="resident" className="bg-slate-900">🏠 תושב/ת העיר</option>
                      <option value="business" className="bg-slate-900">💼 בעל/ת עסק</option>
                    </select>
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                      ▼
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 mr-1">שם מלא / שם העסק</label>
                  <input 
                    required
                    type="text" 
                    className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all shadow-inner hover:bg-slate-800/50"
                    placeholder="ישראל ישראלי"
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 mr-1">איך ניצור קשר?</label>
                  <input 
                    required
                    type="text" 
                    className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all shadow-inner hover:bg-slate-800/50"
                    placeholder="טלפון או אימייל"
                    onChange={(e) => setFormData({...formData, contact_info: e.target.value})}
                  />
                </div>

                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full relative group overflow-hidden bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold text-lg py-4 rounded-xl transition-all duration-300 shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:hover:scale-100 mt-2"
                >
                  <span className="relative inline-flex items-center justify-center gap-2">
                    {loading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        מקים חיבור מאובטח...
                      </>
                    ) : 'הצטרפו לרשימת ההמתנה'}
                  </span>
                </button>
              </form>
            </div>
          ) : (
            <div className="text-center py-10 transition-all duration-500 ease-in-out">
              <div className="w-24 h-24 bg-gradient-to-br from-emerald-400/20 to-teal-500/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(16,185,129,0.2)] border border-emerald-500/30">
                <span className="text-5xl">✨</span>
              </div>
              <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 mb-4 tracking-tight">
                ברוך הבא לקהילה!
              </h2>
              <p className="text-slate-300 text-lg leading-relaxed">
                שמרנו את הפרטים שלך בהצלחה. אנחנו עובדים במרץ על הפלטפורמה ונעדכן אותך ברגע שנעלה לאוויר.
              </p>
            </div>
          )}
        </div>
        
        {/* Footer קטן וסולידי */}
        <div className="text-center mt-8 text-slate-500 text-sm font-medium tracking-wide">
          נבנה באהבה עבור תושבי באר יעקב
        </div>
      </div>
    </main>
  )
}