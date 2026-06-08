import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export function useJobs(filters = {}) {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let query = supabase.from('jobs').select('*, users(name)').eq('status', 'active')
    if (filters.category) query = query.eq('category', filters.category)

    query.then(({ data, error }) => {
      if (!error && data) setJobs(data)
      setLoading(false)
    })
  }, [filters.category])

  return { jobs, loading }
}
