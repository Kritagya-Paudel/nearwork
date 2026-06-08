import { PIN_COLORS } from './JobPin'

const FILTERS = [
  { key: null, label: 'All' },
  { key: 'gig', label: 'Gig' },
  { key: 'part-time', label: 'Part-time' },
  { key: 'full-time', label: 'Full-time' },
  { key: 'volunteer', label: 'Volunteer' },
  { key: 'seasonal', label: 'Seasonal' },
]

export default function FilterBar({ active, onChange }) {
  return (
    <div className="absolute top-4 left-0 right-0 z-10 pointer-events-none">
      <div className="flex gap-2 px-3 overflow-x-auto no-scrollbar pointer-events-auto">
        {FILTERS.map(({ key, label }) => {
          const isActive = active === key
          const color = key ? PIN_COLORS[key] : '#2563eb'
          return (
            <button
              key={key ?? 'all'}
              onClick={() => onChange(key)}
              className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all duration-150"
              style={isActive ? {
                background: color,
                color: 'white',
                boxShadow: `0 2px 12px ${color}55`,
              } : {
                background: 'rgba(255,255,255,0.95)',
                color: '#374151',
                boxShadow: '0 1px 6px rgba(0,0,0,0.15)',
                backdropFilter: 'blur(8px)',
              }}
            >
              {key && (
                <span
                  className="inline-block w-2 h-2 rounded-full shrink-0"
                  style={{ background: isActive ? 'rgba(255,255,255,0.7)' : color }}
                />
              )}
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
