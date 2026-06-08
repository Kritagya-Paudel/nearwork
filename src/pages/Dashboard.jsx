import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { ChevronDown, ChevronUp, Phone } from 'lucide-react'
import { PIN_COLORS } from '../components/JobPin'

const STATUS_ORDER = ['active', 'draft', 'filled', 'expired']
const STATUS_STYLE = {
  active: { bg: '#dcfce7', color: '#15803d', label: 'Active' },
  draft: { bg: '#fef9c3', color: '#a16207', label: 'Draft' },
  filled: { bg: '#e0f2fe', color: '#0369a1', label: 'Filled' },
  expired: { bg: '#f3f4f6', color: '#6b7280', label: 'Expired' },
}

export default function Dashboard({ profile }) {
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState({})
  const [expanded, setExpanded] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profile) return
    supabase.from('jobs').select('*').eq('employer_id', profile.id).order('created_at', { ascending: false })
      .then(({ data }) => { setJobs(data ?? []); setLoading(false) })
  }, [profile])

  async function loadApplications(jobId) {
    if (applications[jobId]) { setExpanded(expanded === jobId ? null : jobId); return }
    const { data } = await supabase.from('applications').select('*').eq('job_id', jobId).order('created_at', { ascending: false })
    setApplications(a => ({ ...a, [jobId]: data ?? [] }))
    setExpanded(jobId)
  }

  async function updateAppStatus(appId, status) {
    await supabase.from('applications').update({ status }).eq('id', appId)
    setApplications(a => {
      const next = { ...a }
      for (const jid in next) next[jid] = next[jid].map(app => app.id === appId ? { ...app, status } : app)
      return next
    })
  }

  async function markFilled(jobId) {
    await supabase.from('jobs').update({ status: 'filled' }).eq('id', jobId)
    setJobs(js => js.map(j => j.id === jobId ? { ...j, status: 'filled' } : j))
  }

  const grouped = STATUS_ORDER.reduce((acc, s) => { acc[s] = jobs.filter(j => j.status === s); return acc }, {})
  const activeCount = grouped.active.length
  const draftCount = grouped.draft.length
  const totalApps = Object.values(applications).flat().length

  if (loading) return (
    <div className="flex items-center justify-center h-full bg-gray-50">
      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white px-4 pt-12 pb-4 border-b border-gray-100">
        <h1 className="text-lg font-bold text-gray-900">My Listings</h1>
        <p className="text-xs text-gray-400 mt-0.5">Employer dashboard</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 px-4 pt-4">
        {[
          { label: 'Total', value: jobs.length, color: '#2563eb', bg: '#eff6ff' },
          { label: 'Active', value: activeCount, color: '#15803d', bg: '#dcfce7' },
          { label: 'Draft', value: draftCount, color: '#a16207', bg: '#fef9c3' },
        ].map(stat => (
          <div key={stat.label} className="rounded-2xl p-3 text-center" style={{ background: stat.bg }}>
            <div className="text-2xl font-extrabold" style={{ color: stat.color }}>{stat.value}</div>
            <div className="text-xs font-medium mt-0.5" style={{ color: stat.color }}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 pb-24 space-y-6 no-scrollbar mt-2">
        {STATUS_ORDER.map(status => grouped[status].length > 0 && (
          <div key={status}>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              {STATUS_STYLE[status].label} · {grouped[status].length}
            </h2>
            <div className="space-y-3">
              {grouped[status].map(job => {
                const color = PIN_COLORS[job.category] ?? '#6B7280'
                const isOpen = expanded === job.id
                const apps = applications[job.id] ?? []
                const st = STATUS_STYLE[status]
                return (
                  <div key={job.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <button onClick={() => loadApplications(job.id)} className="w-full flex items-center p-4 text-left gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}18` }}>
                        <span className="w-3 h-3 rounded-full" style={{ background: color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-gray-900 text-sm truncate">{job.title}</div>
                        <div className="text-xs text-gray-400 mt-0.5">{job.location_name} · {job.category}</div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ background: st.bg, color: st.color }}>
                          {st.label}
                        </span>
                        {isOpen ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="border-t border-gray-100 px-4 py-3 space-y-3 bg-gray-50/50">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-gray-500">{apps.length} applicant{apps.length !== 1 ? 's' : ''}</span>
                          {status === 'active' && (
                            <button
                              onClick={() => markFilled(job.id)}
                              className="text-xs text-blue-600 border border-blue-200 bg-blue-50 rounded-full px-3 py-1 font-medium"
                            >
                              Mark as Filled
                            </button>
                          )}
                        </div>

                        {apps.length === 0 && (
                          <div className="text-xs text-gray-400 py-2 text-center">No applications yet.</div>
                        )}

                        {apps.map(app => (
                          <div key={app.id} className="bg-white rounded-xl p-3 border border-gray-100 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-sm text-gray-900">{app.name}</span>
                              <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                                app.status === 'hired' ? 'bg-green-100 text-green-700' :
                                app.status === 'rejected' ? 'bg-red-100 text-red-600' :
                                'bg-gray-100 text-gray-500'
                              }`}>{app.status}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                              <Phone size={11} className="text-gray-400" />
                              {app.phone}
                            </div>
                            {app.message && (
                              <div className="text-xs text-gray-600 bg-gray-50 rounded-lg px-3 py-2 italic">
                                "{app.message}"
                              </div>
                            )}
                            {app.status === 'pending' && (
                              <div className="flex gap-2 pt-1">
                                <button onClick={() => updateAppStatus(app.id, 'hired')}
                                  className="flex-1 py-2 rounded-xl bg-green-600 text-white text-xs font-bold">
                                  Hire
                                </button>
                                <button onClick={() => updateAppStatus(app.id, 'rejected')}
                                  className="flex-1 py-2 rounded-xl bg-white text-red-500 border border-red-200 text-xs font-bold">
                                  Reject
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}

        {jobs.length === 0 && (
          <div className="text-center mt-16 px-8">
            <div className="text-5xl mb-4">📋</div>
            <div className="font-bold text-gray-800 text-base">No listings yet</div>
            <div className="text-sm text-gray-400 mt-1">Tap Post to create your first job listing.</div>
          </div>
        )}
      </div>
    </div>
  )
}
