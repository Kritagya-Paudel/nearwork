import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'

export default function PaymentVerify() {
  const navigate = useNavigate()
  const [status, setStatus] = useState('verifying') // 'verifying' | 'success' | 'failed'

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const pidx = params.get('pidx')
    const paymentStatus = params.get('status')
    const purchaseOrderId = params.get('purchase_order_id') // job_<uuid>

    if (!pidx || paymentStatus !== 'Completed') {
      setStatus('failed')
      return
    }

    // Verify with Khalti lookup API via a simple fetch
    fetch('https://a.khalti.com/api/v2/epayment/lookup/', {
      method: 'POST',
      headers: {
        'Authorization': `Key ${import.meta.env.VITE_KHALTI_PUBLIC_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ pidx }),
    })
      .then(r => r.json())
      .then(async (data) => {
        if (data.status === 'Completed') {
          const jobId = purchaseOrderId?.replace('job_', '')
          // Update job status to active
          await supabase.from('jobs').update({ status: 'active' }).eq('id', jobId)
          // Record payment
          await supabase.from('payments').insert({
            job_id: jobId,
            amount: data.total_amount / 100,
            khalti_pidx: pidx,
            status: 'completed',
          })
          setStatus('success')
          setTimeout(() => navigate('/dashboard'), 2000)
        } else {
          setStatus('failed')
        }
      })
      .catch(() => setStatus('failed'))
  }, [])

  return (
    <div className="flex flex-col items-center justify-center h-full bg-white px-6 text-center">
      {status === 'verifying' && (
        <>
          <div className="text-4xl mb-4 animate-spin">⏳</div>
          <h2 className="text-xl font-bold text-gray-900">Verifying payment…</h2>
        </>
      )}
      {status === 'success' && (
        <>
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="text-xl font-bold text-gray-900">Payment successful!</h2>
          <p className="text-gray-500 text-sm mt-2">Your job listing is now live on the map.</p>
          <p className="text-gray-400 text-xs mt-4">Redirecting to dashboard…</p>
        </>
      )}
      {status === 'failed' && (
        <>
          <div className="text-5xl mb-4">❌</div>
          <h2 className="text-xl font-bold text-gray-900">Payment failed</h2>
          <p className="text-gray-500 text-sm mt-2">Your listing is saved as a draft. You can retry from the dashboard.</p>
          <button onClick={() => navigate('/dashboard')} className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-2xl font-semibold text-sm">
            Go to Dashboard
          </button>
        </>
      )}
    </div>
  )
}
