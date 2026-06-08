import { useState } from 'react'
import Map, { NavigationControl } from 'react-map-gl/maplibre'
import 'maplibre-gl/dist/maplibre-gl.css'
import JobPin from '../components/JobPin'
import JobCard from '../components/JobCard'
import FilterBar from '../components/FilterBar'
import { useJobs } from '../hooks/useJobs'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'

const MAP_STYLE = 'https://tiles.openfreemap.org/styles/bright'
const INITIAL_VIEW = { longitude: 85.3240, latitude: 27.7172, zoom: 13 }

const DUMMY_JOBS = [
  { id: 'd1', title: 'Tea stall helper', category: 'gig', pay: 800, duration: '1 day', location_lat: 27.7172, location_lng: 85.3240, location_name: 'Thamel', description: 'Help serve tea and snacks at a busy stall near Thamel chowk.' },
  { id: 'd2', title: 'Delivery rider', category: 'part-time', pay: 15000, duration: 'Ongoing', location_lat: 27.7050, location_lng: 85.3157, location_name: 'Patan', description: 'Food delivery on a motorbike, morning and evening shifts.' },
  { id: 'd3', title: 'Office cleaner', category: 'full-time', pay: 18000, duration: 'Permanent', location_lat: 27.7300, location_lng: 85.3310, location_name: 'Baneshwor', description: 'Full-time cleaning staff for a corporate office.' },
  { id: 'd4', title: 'Tree planting drive', category: 'volunteer', pay: null, duration: 'Sunday', location_lat: 27.7200, location_lng: 85.3450, location_name: 'Pashupatinath', description: 'Join us to plant 500 saplings near the river bank.' },
  { id: 'd5', title: 'Festival sales assistant', category: 'seasonal', pay: 1200, duration: '3 days', location_lat: 27.7080, location_lng: 85.3000, location_name: 'Kirtipur', description: 'Help manage sales counter during Dashain festival.' },
  { id: 'd6', title: 'Plumber', category: 'gig', pay: 1500, duration: 'Half day', location_lat: 27.7400, location_lng: 85.3380, location_name: 'Balaju', description: 'Fix pipe leakage in a residential flat.' },
  { id: 'd7', title: 'English tutor', category: 'part-time', pay: 500, duration: '2 hrs/day', location_lat: 27.7250, location_lng: 85.3150, location_name: 'Lazimpat', description: 'Teach English to grade 8 students, Mon–Fri mornings.' },
]

export default function MapView({ profile }) {
  const [activeFilter, setActiveFilter] = useState(null)
  const [selectedJob, setSelectedJob] = useState(null)
  const { jobs } = useJobs({ category: activeFilter })
  const navigate = useNavigate()

  const displayJobs = jobs.length > 0
    ? jobs
    : DUMMY_JOBS.filter(j => !activeFilter || j.category === activeFilter)

  return (
    <div className="relative h-full w-full">
      <FilterBar active={activeFilter} onChange={setActiveFilter} />

      <Map
        initialViewState={INITIAL_VIEW}
        style={{ width: '100%', height: '100%' }}
        mapStyle={MAP_STYLE}
      >
        <NavigationControl position="bottom-right" showCompass={false} style={{ bottom: 160, right: 16 }} />

        {displayJobs.map(job => (
          <JobPin key={job.id} job={job} onClick={setSelectedJob} />
        ))}
      </Map>

      {profile?.role === 'employer' && (
        <button
          onClick={() => navigate('/post')}
          className="absolute bottom-24 right-4 z-20 flex items-center gap-2 pl-4 pr-5 h-14 rounded-full text-white text-sm font-bold active:scale-95 transition-transform"
          style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', boxShadow: '0 4px 20px rgba(37,99,235,0.45)' }}
        >
          <Plus size={20} strokeWidth={2.5} />
          Post Job
        </button>
      )}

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
