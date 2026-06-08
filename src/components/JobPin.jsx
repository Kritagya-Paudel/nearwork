import { Marker } from 'react-map-gl/maplibre'

export const PIN_COLORS = {
  gig: '#F97316',
  'part-time': '#3B82F6',
  'full-time': '#14B8A6',
  volunteer: '#A855F7',
  seasonal: '#F59E0B',
}

function PinSVG({ color }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="38" viewBox="0 0 30 38" style={{ display: 'block', filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.3))' }}>
      <path d="M15 2C8.925 2 4 6.925 4 13c0 8.75 11 23 11 23S26 21.75 26 13c0-6.075-4.925-11-11-11z" fill={color} stroke="white" strokeWidth="2"/>
      <circle cx="15" cy="13" r="4.5" fill="rgba(255,255,255,0.6)"/>
    </svg>
  )
}

export default function JobPin({ job, onClick }) {
  const color = PIN_COLORS[job.category] ?? '#6B7280'
  return (
    <Marker
      longitude={job.location_lng}
      latitude={job.location_lat}
      anchor="bottom"
      onClick={e => { e.originalEvent.stopPropagation(); onClick(job) }}
      style={{ cursor: 'pointer' }}
    >
      <PinSVG color={color} />
    </Marker>
  )
}
