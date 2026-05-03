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

      // חילוץ אגרסיבי: מחפש רק את כתובת ה-URL ומתעלם מכל מסגרת של Markdown או רווחים
      const cleanUrl = rawUrl.match(/https:\/\/[a-zA-Z0-9-]+\.supabase\.co/)?.[0] || rawUrl.trim()
      const cleanKey = rawKey.trim()

      if (!cleanUrl || !cleanKey) {
        throw new Error("משתני הסביבה לא הוגדרו נכון. הכתובת שנמצאה: " + cleanUrl)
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
    <main className="min-h-screen bg-gradient-to-br from-blue-900 to-indigo-800 flex items-center justify-center p-6 text-white font-sans text-right" dir="rtl">
      <div className="bg-white bg-opacity-10 backdrop-blur-lg border border-white border-opacity-20 rounded-3xl p-8 max-w-md w-full shadow-2xl">
        
        {!submitted ? (
          <>
            <h1 className="text-4xl font-bold mb-4">באר יעקב+</h1>
            <p className="text-blue-100 mb-8 leading-relaxed">
              הקהילה הדיגיטלית של באר יעקב יוצאת לדרך. הצטרפו אלינו לבניית המדריך המקיף ביותר לעסקים ותושבים.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm mb-1">מי אתם?</label>
                <select 
                  className="w-full bg-white bg-opacity-20 rounded-xl p-3 border-none text-white focus:ring-2 focus:ring-blue-400"
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                  value={formData.type}
                >
                  <option value="resident" className="text-black">תושב/ת</option>
                  <option value="business" className="text-black">בעל/ת עסק</option>
                </select>
              </div>

              <div>
                <label className="block text-sm mb-1">שם מלא / שם העסק</label>
                <input 
                  required
                  type="text" 
                  /* הוספתי text-white כדי שהטקסט יהיה קריא */
                  className="w-full bg-white bg-opacity-20 rounded-xl p-3 border-none text-white placeholder-blue-200 focus:ring-2 focus:ring-blue-400"
                  placeholder="הזינו כאן..."
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm mb-1">דרכי התקשרות (טלפון/אימייל)</label>
                <input 
                  required
                  type="text" 
                  /* הוספתי text-white כדי שהטקסט יהיה קריא */
                  className="w-full bg-white bg-opacity-20 rounded-xl p-3 border-none text-white placeholder-blue-200 focus:ring-2 focus:ring-blue-400"
                  placeholder="05X-XXXXXXX"
                  onChange={(e) => setFormData({...formData, contact_info: e.target.value})}
                />
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-blue-500 hover:bg-blue-400 text-white font-bold py-3 rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50"
              >
                {loading ? 'שולח...' : 'הצטרפות לקהילה'}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center py-10">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold mb-2">תודה, חיים!</h2>
            <p className="text-blue-100 text-lg">הפרטים נשמרו בהצלחה. נעדכן אותך בקרוב על שלבי הפרויקט הבאים.</p>
          </div>
        )}
      </div>
    </main>
  )
}