import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Onboarding({ session, onComplete }) {
  const [step, setStep] = useState('role') // 'role' | 'name'
  const [role, setRole] = useState(null)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!name.trim()) return
    setSaving(true)
    const { error } = await supabase.from('users').upsert({
      id: session.user.id,
      email: session.user.email,
      name: name.trim(),
      role,
    })
    if (!error) onComplete()
    else { console.error(error); setSaving(false) }
  }

  if (step === 'role') {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome to Nearwork</h1>
        <p className="text-gray-500 mb-10 text-center">Are you looking for work or posting jobs?</p>
        <div className="w-full max-w-xs space-y-4">
          <button
            onClick={() => { setRole('worker'); setStep('name') }}
            className="w-full py-4 rounded-2xl bg-blue-600 text-white font-semibold text-lg shadow"
          >
            🔍 Find Work
          </button>
          <button
            onClick={() => { setRole('employer'); setStep('name') }}
            className="w-full py-4 rounded-2xl bg-teal-600 text-white font-semibold text-lg shadow"
          >
            📌 Post Jobs
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">What's your name?</h1>
      <p className="text-gray-500 mb-8 text-center">This will show on your profile and applications.</p>
      <div className="w-full max-w-xs space-y-4">
        <input
          type="text"
          placeholder="Your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
          autoFocus
        />
        <button
          onClick={handleSave}
          disabled={!name.trim() || saving}
          className="w-full py-4 rounded-2xl bg-blue-600 text-white font-semibold text-lg shadow disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Get Started →'}
        </button>
      </div>
    </div>
  )
}
