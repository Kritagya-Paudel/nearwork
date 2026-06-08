import { useState } from 'react'
import { X, MapPin, Clock, Banknote, Phone, User, CheckCircle } from 'lucide-react'
import { PIN_COLORS } from './JobPin'
import { supabase } from '../supabaseClient'

const CATEGORY_LABELS = {
  gig: 'Gig',
  'part-time': 'Part-time',
  'full-time': 'Full-time',
  volunteer: 'Volunteer',
  seasonal: 'Seasonal',
}

export default function JobCard({ job, profile, onClose, onLoginRequired }) {
  const [applying, setApplying] = useState(false)
  const [form, setForm] = useState({ name: profile?.name ?? '', phone: profile?.phone ?? '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)

  const color = PIN_COLORS[job.category] ?? '#6B7280'
  const isVolunteer = job.category === 'volunteer'

  async function handleApply() {
    if (!profile) { onLoginRequired(); return }
    setSaving(true)
    const { error } = await supabase.from('applications').insert({
      job_id: job.id,
      worker_id: profile.id,
      name: form.name,
      phone: form.phone,
      message: form.message,
    })
    if (!error) setSubmitted(true)
    setSaving(false)
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-50">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div
        className="relative bg-white rounded-t-3xl shadow-2xl overflow-hidden flex flex-col"
        style={{ maxHeight: '82vh' }}
      >
        {/* Color stripe */}
        <div className="h-1 w-full" style={{ background: color }} />

        {/* Handle + close */}
        <div className="flex items-center justify-between px-5 pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto" />
          <button
            onClick={onClose}
            className="absolute right-4 top-4 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500"
          >
            <X size={16} />
          </button>
        </div>

        <div className="overflow-y-auto px-5 pb-8 no-scrollbar">
          {/* Badge + title */}
          <div className="flex items-center gap-2 mt-2 mb-2">
            <span
              className="px-3 py-1 rounded-full text-white text-xs font-semibold"
              style={{ background: color }}
            >
              {CATEGORY_LABELS[job.category]}
            </span>
            {isVolunteer && (
              <span className="px-3 py-1 rounded-full bg-purple-50 text-purple-600 text-xs font-semibold">
                Free to join
              </span>
            )}
          </div>

          <h2 className="text-xl font-bold text-gray-900 leading-snug">{job.title}</h2>

          {/* Meta chips */}
          <div className="flex flex-wrap gap-2 mt-3">
            {job.location_name && (
              <div className="flex items-center gap-1.5 bg-gray-50 rounded-xl px-3 py-1.5 text-xs text-gray-600 font-medium">
                <MapPin size={12} className="text-gray-400" />
                {job.location_name}
              </div>
            )}
            {job.duration && (
              <div className="flex items-center gap-1.5 bg-gray-50 rounded-xl px-3 py-1.5 text-xs text-gray-600 font-medium">
                <Clock size={12} className="text-gray-400" />
                {job.duration}
              </div>
            )}
            {!isVolunteer && job.pay && (
              <div className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold" style={{ background: `${color}18`, color }}>
                <Banknote size={12} />
                Rs. {job.pay.toLocaleString()}
              </div>
            )}
          </div>

          {job.description && (
            <p className="mt-4 text-sm text-gray-600 leading-relaxed">{job.description}</p>
          )}

          {/* Apply section */}
          <div className="mt-6 pt-5 border-t border-gray-100">
            {submitted ? (
              <div className="text-center py-6">
                <CheckCircle size={44} className="mx-auto mb-3" style={{ color }} />
                <div className="font-bold text-gray-900 text-base">Application sent!</div>
                <div className="text-sm text-gray-500 mt-1">The employer will reach out to you.</div>
              </div>
            ) : applying ? (
              <div className="space-y-3">
                <h3 className="font-bold text-gray-900">Apply for this job</h3>
                <div className="relative">
                  <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Your name"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="input pl-9"
                  />
                </div>
                <div className="relative">
                  <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    placeholder="Phone number"
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    className="input pl-9"
                  />
                </div>
                <textarea
                  placeholder="Short message (optional)"
                  value={form.message}
                  onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                  rows={2}
                  className="input resize-none"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => setApplying(false)}
                    className="flex-1 py-3.5 rounded-2xl border border-gray-200 text-gray-600 font-semibold text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleApply}
                    disabled={!form.name || !form.phone || saving}
                    className="flex-[2] py-3.5 rounded-2xl text-white font-bold text-sm disabled:opacity-50 active:scale-95 transition-transform"
                    style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}
                  >
                    {saving ? 'Sending…' : 'Submit Application'}
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setApplying(true)}
                className="w-full py-4 rounded-2xl text-white font-bold text-base active:scale-95 transition-transform"
                style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)`, boxShadow: `0 4px 16px ${color}44` }}
              >
                {isVolunteer ? 'Join as Volunteer' : 'Apply Now'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
