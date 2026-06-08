import { useState } from 'react'
import Map, { Marker } from 'react-map-gl/maplibre'
import 'maplibre-gl/dist/maplibre-gl.css'
import { supabase } from '../supabaseClient'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, MapPin } from 'lucide-react'

const MAP_CENTER = { longitude: 85.3240, latitude: 27.7172, zoom: 13 }
const FEE = { gig: 50, 'part-time': 100, 'full-time': 200, volunteer: 0, seasonal: 75 }
const STEPS = ['Details', 'Location', 'Review']
const CATEGORY_COLORS = {
  gig: '#F97316', 'part-time': '#3B82F6', 'full-time': '#14B8A6', volunteer: '#A855F7', seasonal: '#F59E0B',
}

function DropPin({ color }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="38" viewBox="0 0 30 38" style={{ display: 'block', filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.35))' }}>
      <path d="M15 2C8.925 2 4 6.925 4 13c0 8.75 11 23 11 23S26 21.75 26 13c0-6.075-4.925-11-11-11z" fill={color} stroke="white" strokeWidth="2"/>
      <circle cx="15" cy="13" r="4.5" fill="rgba(255,255,255,0.6)"/>
    </svg>
  )
}

export default function PostJob({ profile }) {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ title: '', category: 'gig', pay: '', duration: '', workers_needed: 1, description: '' })
  const [pin, setPin] = useState(null)
  const [locationName, setLocationName] = useState('')
  const [saving, setSaving] = useState(false)

  const fee = FEE[form.category] ?? 50
  const isVolunteer = form.category === 'volunteer'
  const catColor = CATEGORY_COLORS[form.category] ?? '#2563eb'

  function set(field, val) { setForm(f => ({ ...f, [field]: val })) }

  async function handleSubmit() {
    setSaving(true)
    const { data: job, error } = await supabase.from('jobs').insert({
      employer_id: profile.id,
      title: form.title, category: form.category,
      pay: isVolunteer ? null : Number(form.pay),
      duration: form.duration, workers_needed: form.workers_needed,
      description: form.description,
      location_lat: pin.lat, location_lng: pin.lng, location_name: locationName,
      status: isVolunteer ? 'active' : 'draft',
    }).select().single()

    if (error) { console.error(error); setSaving(false); return }
    if (isVolunteer) { navigate('/dashboard'); return }

    const res = await fetch('https://a.khalti.com/api/v2/epayment/initiate/', {
      method: 'POST',
      headers: { 'Authorization': `Key ${import.meta.env.VITE_KHALTI_PUBLIC_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        return_url: `${window.location.origin}/payment/verify`,
        website_url: window.location.origin,
        amount: fee * 100,
        purchase_order_id: `job_${job.id}`,
        purchase_order_name: `Nearwork listing: ${job.title}`,
        customer_info: { name: profile.name, email: profile.email ?? '', phone: profile.phone ?? '' },
      }),
    })
    const khalti = await res.json()
    if (khalti.payment_url) window.location.href = khalti.payment_url
    else navigate('/dashboard')
  }

  const canNext = step === 0 ? !!form.title : step === 1 ? !!pin : true

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white px-4 pt-12 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-3 mb-4">
          {step > 0 && (
            <button onClick={() => setStep(s => s - 1)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
              <ChevronLeft size={18} />
            </button>
          )}
          <h1 className="text-lg font-bold text-gray-900">Post a Job</h1>
        </div>
        <div className="flex gap-1.5">
          {STEPS.map((s, i) => (
            <div key={s} className="flex-1">
              <div className="h-1.5 rounded-full transition-all duration-300" style={{ background: i <= step ? catColor : '#e5e7eb' }} />
              <span className="mt-1 block text-center text-[10px] font-medium" style={i === step ? { color: catColor, fontWeight: 700 } : { color: '#9ca3af' }}>{s}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 pb-8 space-y-4 no-scrollbar">
        {step === 0 && (
          <>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Job Title *</label>
              <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Tea stall helper" className="input" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Category *</label>
              <select value={form.category} onChange={e => set('category', e.target.value)} className="input">
                <option value="gig">Gig (one-off)</option>
                <option value="part-time">Part-time</option>
                <option value="full-time">Full-time</option>
                <option value="volunteer">Volunteer (free listing)</option>
                <option value="seasonal">Seasonal</option>
              </select>
            </div>
            {!isVolunteer && (
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Pay (NPR)</label>
                <input type="number" value={form.pay} onChange={e => set('pay', e.target.value)} placeholder="e.g. 1500" className="input" />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Duration</label>
              <input value={form.duration} onChange={e => set('duration', e.target.value)} placeholder="e.g. 1 day, Ongoing" className="input" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Workers Needed</label>
              <input type="number" min={1} value={form.workers_needed} onChange={e => set('workers_needed', e.target.value)} className="input" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Description</label>
              <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} placeholder="Describe the job, requirements, contact time…" className="input resize-none" />
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div className="bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3 text-sm text-blue-700 font-medium flex items-center gap-2">
              <MapPin size={16} />
              Tap the map to drop a pin at the job location.
            </div>
            <div className="rounded-2xl overflow-hidden shadow-sm" style={{ height: 300 }}>
              <Map
                initialViewState={MAP_CENTER}
                style={{ width: '100%', height: '100%' }}
                mapStyle="https://tiles.openfreemap.org/styles/bright"
                onClick={e => setPin({ lat: e.lngLat.lat, lng: e.lngLat.lng })}
                cursor="crosshair"
              >
                {pin && (
                  <Marker longitude={pin.lng} latitude={pin.lat} anchor="bottom">
                    <DropPin color={catColor} />
                  </Marker>
                )}
              </Map>
            </div>
            {pin ? (
              <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-100 rounded-xl px-3 py-2">
                <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                Pin dropped · {pin.lat.toFixed(4)}, {pin.lng.toFixed(4)}
              </div>
            ) : (
              <div className="text-xs text-gray-400 text-center">No pin yet — tap the map above</div>
            )}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Area / Neighbourhood</label>
              <input value={locationName} onChange={e => setLocationName(e.target.value)} placeholder="e.g. Thamel, Patan, Baneshwor" className="input" />
            </div>
          </>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="h-1.5" style={{ background: catColor }} />
              <div className="p-4 space-y-3">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-white text-xs font-semibold mb-2" style={{ background: catColor }}>
                    {form.category}
                  </span>
                  <div className="font-bold text-gray-900 text-lg">{form.title}</div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {form.duration && (
                    <div className="bg-gray-50 rounded-xl px-3 py-2">
                      <div className="text-xs text-gray-400 mb-0.5">Duration</div>
                      <div className="font-medium text-gray-800">{form.duration}</div>
                    </div>
                  )}
                  {!isVolunteer && form.pay && (
                    <div className="bg-gray-50 rounded-xl px-3 py-2">
                      <div className="text-xs text-gray-400 mb-0.5">Pay</div>
                      <div className="font-medium text-gray-800">Rs. {Number(form.pay).toLocaleString()}</div>
                    </div>
                  )}
                  {locationName && (
                    <div className="bg-gray-50 rounded-xl px-3 py-2 col-span-2">
                      <div className="text-xs text-gray-400 mb-0.5">Location</div>
                      <div className="font-medium text-gray-800">{locationName}</div>
                    </div>
                  )}
                </div>
                {form.description && <p className="text-sm text-gray-600">{form.description}</p>}
              </div>
            </div>
            <div
              className="rounded-2xl p-4 text-sm font-semibold"
              style={isVolunteer
                ? { background: '#f5f3ff', color: '#7c3aed', border: '1px solid #ede9fe' }
                : { background: '#eff6ff', color: '#1d4ed8', border: '1px solid #dbeafe' }}
            >
              {isVolunteer
                ? '🎉 Volunteer listing — FREE. Goes live immediately.'
                : `💳 Listing fee: Rs. ${fee}. Pay with Khalti to publish.`}
            </div>
          </div>
        )}
      </div>

      <div className="bg-white px-4 py-4 border-t border-gray-100">
        {step < 2 ? (
          <button
            onClick={() => setStep(s => s + 1)}
            disabled={!canNext}
            className="w-full py-4 rounded-2xl text-white font-bold text-sm disabled:opacity-40 active:scale-95 transition-transform"
            style={{ background: canNext ? `linear-gradient(135deg, ${catColor}, ${catColor}cc)` : '#e5e7eb', boxShadow: canNext ? `0 4px 16px ${catColor}44` : 'none', color: canNext ? 'white' : '#9ca3af' }}
          >
            Continue
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={saving || !pin}
            className="w-full py-4 rounded-2xl text-white font-bold text-sm disabled:opacity-40 active:scale-95 transition-transform"
            style={{ background: `linear-gradient(135deg, ${catColor}, ${catColor}cc)`, boxShadow: `0 4px 16px ${catColor}44` }}
          >
            {saving ? 'Publishing…' : isVolunteer ? 'Publish Free' : `Pay Rs. ${fee} & Publish`}
          </button>
        )}
      </div>
    </div>
  )
}
