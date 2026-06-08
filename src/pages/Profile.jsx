import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { LogOut, Phone, Mail, Pencil } from 'lucide-react'

const SKILLS = ['Cooking', 'Driving', 'Cleaning', 'Tutoring', 'Delivery', 'Construction', 'Gardening', 'Security', 'IT/Tech', 'Tailoring']

const ROLE_COLORS = { worker: '#2563eb', employer: '#7c3aed' }
const ROLE_BG = { worker: '#eff6ff', employer: '#f5f3ff' }

function Avatar({ name, role }) {
  const letter = name?.charAt(0)?.toUpperCase() ?? '?'
  const color = ROLE_COLORS[role] ?? '#2563eb'
  return (
    <div
      className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-extrabold shadow-lg"
      style={{ background: `linear-gradient(135deg, ${color}, ${color}aa)` }}
    >
      {letter}
    </div>
  )
}

export default function Profile({ profile, setProfile, signOut }) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: profile?.name ?? '', phone: profile?.phone ?? '', skills: profile?.skills ?? [] })
  const [saving, setSaving] = useState(false)

  function toggleSkill(s) {
    setForm(f => ({ ...f, skills: f.skills.includes(s) ? f.skills.filter(x => x !== s) : [...f.skills, s] }))
  }

  async function save() {
    setSaving(true)
    const { data } = await supabase.from('users').update({ name: form.name, phone: form.phone, skills: form.skills }).eq('id', profile.id).select().single()
    if (data) setProfile(data)
    setEditing(false)
    setSaving(false)
  }

  if (!profile) return (
    <div className="flex flex-col h-full items-center justify-center bg-white px-6 text-center">
      <div className="w-20 h-20 rounded-3xl bg-blue-50 flex items-center justify-center mb-5">
        <span className="text-4xl">👋</span>
      </div>
      <h2 className="text-xl font-bold text-gray-900">Sign in to continue</h2>
      <p className="text-gray-500 text-sm mt-2 max-w-xs">Create an account to apply for jobs or post listings on the map.</p>
    </div>
  )

  const roleColor = ROLE_COLORS[profile.role] ?? '#2563eb'
  const roleBg = ROLE_BG[profile.role] ?? '#eff6ff'

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white px-4 pt-12 pb-4 border-b border-gray-100 flex items-center justify-between">
        <h1 className="text-lg font-bold text-gray-900">Profile</h1>
        <button onClick={signOut} className="flex items-center gap-1.5 text-red-500 text-sm font-semibold px-3 py-1.5 rounded-xl bg-red-50">
          <LogOut size={13} /> Sign out
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 pb-24 space-y-4 no-scrollbar">
        {/* Identity card */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-4 mb-4">
            <Avatar name={profile.name} role={profile.role} />
            <div className="flex-1">
              <div className="font-extrabold text-gray-900 text-base">{profile.name || 'No name yet'}</div>
              <span
                className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-bold capitalize"
                style={{ background: roleBg, color: roleColor }}
              >
                {profile.role}
              </span>
            </div>
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500"
              >
                <Pencil size={15} />
              </button>
            )}
          </div>

          {!editing ? (
            <div className="space-y-2">
              {profile.phone && (
                <div className="flex items-center gap-2.5 text-sm text-gray-700 bg-gray-50 rounded-xl px-3 py-2.5">
                  <Phone size={14} className="text-gray-400 shrink-0" />
                  {profile.phone}
                </div>
              )}
              {profile.email && (
                <div className="flex items-center gap-2.5 text-sm text-gray-700 bg-gray-50 rounded-xl px-3 py-2.5">
                  <Mail size={14} className="text-gray-400 shrink-0" />
                  {profile.email}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Name</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Phone</label>
                <input type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="input" />
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={() => setEditing(false)} className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600">Cancel</button>
                <button onClick={save} disabled={saving} className="flex-1 py-3 rounded-xl bg-blue-600 text-white text-sm font-bold disabled:opacity-50">
                  {saving ? 'Saving…' : 'Save'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Skills card */}
        {profile.role === 'worker' && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-900 text-sm mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map(s => {
                const selected = editing ? form.skills.includes(s) : profile.skills?.includes(s)
                return (
                  <button
                    key={s}
                    onClick={editing ? () => toggleSkill(s) : undefined}
                    disabled={!editing}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold transition-colors"
                    style={selected
                      ? { background: roleColor, color: 'white' }
                      : { background: '#f3f4f6', color: '#6b7280' }}
                  >
                    {s}
                  </button>
                )
              })}
            </div>
            {editing && (
              <button onClick={save} disabled={saving} className="mt-4 w-full py-3 rounded-xl bg-blue-600 text-white text-sm font-bold disabled:opacity-50">
                {saving ? 'Saving…' : 'Save Skills'}
              </button>
            )}
            {!editing && !profile.skills?.length && (
              <p className="text-xs text-gray-400 mt-2">Tap Edit Profile to add your skills.</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
