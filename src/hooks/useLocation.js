import { useEffect, useState } from 'react'

export function useLocation() {
  const [location, setLocation] = useState(null)

  useEffect(() => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {} // silently fall back to Kathmandu default
    )
  }, [])

  return location
}
