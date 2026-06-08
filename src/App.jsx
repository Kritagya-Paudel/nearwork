import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import Auth from './pages/Auth'
import Onboarding from './pages/Onboarding'
import MapView from './pages/MapView'
import SearchView from './pages/SearchView'
import PostJob from './pages/PostJob'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import PaymentVerify from './pages/PaymentVerify'
import BottomNav from './components/BottomNav'

export default function App() {
  const { session, profile, setProfile, signOut, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-white">
        <div className="text-blue-600 text-2xl font-bold animate-pulse">Nearwork</div>
      </div>
    )
  }

  if (!session) return <Auth />

  if (session && !profile) {
    return <Onboarding session={session} onComplete={() => window.location.reload()} />
  }

  const sharedProps = { profile, setProfile, signOut }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-hidden">
        <Routes>
          <Route path="/" element={<MapView {...sharedProps} />} />
          <Route path="/search" element={<SearchView {...sharedProps} />} />
          <Route path="/post" element={
            profile?.role === 'employer'
              ? <PostJob {...sharedProps} />
              : <Navigate to="/" />
          } />
          <Route path="/dashboard" element={
            profile?.role === 'employer'
              ? <Dashboard {...sharedProps} />
              : <Navigate to="/" />
          } />
          <Route path="/profile" element={<Profile {...sharedProps} />} />
          <Route path="/payment/verify" element={<PaymentVerify />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
      <BottomNav profile={profile} />
    </div>
  )
}
