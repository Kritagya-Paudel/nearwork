import { useState } from 'react'
import { Search, MapPin, Clock, Banknote, X } from 'lucide-react'
import { PIN_COLORS } from '../components/JobPin'
import JobCard from '../components/JobCard'
import { useNavigate } from 'react-router-dom'

const DUMMY_JOBS = [
  { id: 'd1', title: 'Tea stall helper', category: 'gig', pay: 800, duration: '1 day', location_lat: 27.7172, location_lng: 85.3240, location_name: 'Thamel', description: 'Help serve tea and snacks at a busy stall.' },
  { id: 'd2', title: 'Delivery rider', category: 'part-time', pay: 15000, duration: 'Ongoing', location_lat: 27.7050, location_lng: 85.3157, location_name: 'Patan', description: 'Food delivery on a motorbike, morning and evening shifts.' },
  { id: 'd3', title: 'Office cleaner', category: 'full-time', pay: 18000, duration: 'Permanent', location_lat: 27.7300, location_lng: 85.3310, location_name: 'Baneshwor', description: 'Full-time cleaning staff for a corporate office.' },
  { id: 'd4', title: 'Tree planting drive', category: 'volunteer', pay: null, duration: 'Sunday', location_lat: 27.7200, location_lng: 85.3450, location_name: 'Pashupatinath', description: 'Join us to plant 500 saplings near the river bank.' },
  { id: 'd5', title: 'Festival sales assistant', category: 'seasonal', pay: 1200, duration: '3 days', location_lat: 27.7080, location_lng: 85.3000, location_name: 'Kirtipur', description: 'Help manage sales counter during Dashain festival.' },
]

const CATEGORY_LABELS = { gig: 'Gig', 'part-time': 'Part-time', 'full-time': 'Full-time', volunteer: 'Volunteer', seasonal: 'Seasonal' }

export default function SearchView({ profile }) {
  const [query, setQuery] = useState('')
  const [selectedJob, setSelectedJob] = useState(null)
  const navigate = useNavigate()

  const results = DUMMY_JOBS.filter(j =>
    !query || j.title.toLowerCase().includes(query.toLowerCase()) || j.location_name.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Search bar */}
      <div className="bg-white px-4 pt-12 pb-4 shadow-sm">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search jobs or areas…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-10 pr-10 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            >
              <X size={15} />
            </button>
          )}
        </div>
        {query && (
          <p className="text-xs text-gray-400 mt-2 px-1">{results.length} result{results.length !== 1 ? 's' : ''} for "{query}"</p>
        )}
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 pb-24 no-scrollbar">
        {results.length === 0 && (
          <div className="text-center mt-16 px-8">
            <div className="text-4xl mb-3">🔍</div>
            <div className="font-bold text-gray-700">No jobs found</div>
            <div className="text-sm text-gray-400 mt-1">Try a different job title or area name.</div>
          </div>
        )}

        {results.map(job => {
          const color = PIN_COLORS[job.category] ?? '#6B7280'
          return (
            <button
              key={job.id}
              onClick={() => setSelectedJob(job)}
              className="w-full text-left bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden active:scale-[0.98] transition-transform"
            >
              <div className="h-1" style={{ background: color }} />
              <div className="p-4">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1">
                    <div className="font-bold text-gray-900 text-sm">{job.title}</div>
                    <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                      <MapPin size={10} />
                      {job.location_name}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-white text-xs font-semibold shrink-0" style={{ background: color }}>
                    {CATEGORY_LABELS[job.category]}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <Clock size={11} className="text-gray-400" />
                    {job.duration}
                  </span>
                  {job.category !== 'volunteer' && job.pay && (
                    <span className="flex items-center gap-1 font-semibold" style={{ color }}>
                      <Banknote size={11} />
                      Rs. {job.pay.toLocaleString()}
                    </span>
                  )}
                  {job.category === 'volunteer' && (
                    <span className="text-purple-500 font-semibold">Free · Volunteer</span>
                  )}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {selectedJob && (
        <JobCard
          job={selectedJob}
          profile={profile}
          onClose={() => setSelectedJob(null)}
          onLoginRequired={() => navigate('/profile')}
        />
      )}
    </div>
  )
}
