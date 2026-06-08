import { Map, Search, Plus, LayoutDashboard, User } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'

export default function BottomNav({ profile }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const isEmployer = profile?.role === 'employer'
  const isLoggedIn = !!profile

  const items = [
    { path: '/', icon: Map, label: 'Map' },
    { path: '/search', icon: Search, label: 'Search' },
    ...(isEmployer ? [
      { path: '/post', icon: Plus, label: 'Post' },
      { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    ] : []),
    { path: '/profile', icon: User, label: isLoggedIn ? 'Profile' : 'Login' },
  ]

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-40 bg-white/95 border-t border-gray-100"
      style={{ backdropFilter: 'blur(12px)', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-end justify-around h-16">
        {items.map(({ path, icon: Icon, label }) => {
          const active = pathname === path
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className="flex flex-col items-center justify-center flex-1 h-full gap-0.5 relative"
            >
              {active && (
                <span className="absolute top-2 left-1/2 -translate-x-1/2 w-8 h-8 rounded-xl bg-blue-50" />
              )}
              <Icon
                size={20}
                className={`relative z-10 transition-colors ${active ? 'text-blue-600' : 'text-gray-400'}`}
                strokeWidth={active ? 2.5 : 1.8}
              />
              <span className={`relative z-10 text-[10px] font-medium transition-colors ${active ? 'text-blue-600' : 'text-gray-400'}`}>
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
