import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState('')
  const navigate = useNavigate()

  function trackOrder(event) {
    event.preventDefault()
    const id = orderId.trim()
    if (id) navigate(`/orders/${encodeURIComponent(id)}`)
  }

  return (
    <section className="mx-auto max-w-3xl px-5 py-16 lg:py-24">
      <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#1261A0]">Order support</p>
      <h1 className="mt-2 text-3xl font-semibold text-[#101C2C]">Track your order</h1>
      <p className="mt-3 text-sm leading-6 text-[#5B6878]">Enter the order ID from your confirmation to view its current status and details.</p>
      <form onSubmit={trackOrder} className="mt-7 flex flex-col gap-3 rounded-lg border border-[#DDE6EE] bg-white p-5 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">Order ID</span>
          <input required value={orderId} onChange={(event) => setOrderId(event.target.value)} placeholder="Order ID" className="min-h-12 w-full rounded-md border border-[#DDE6EE] px-4" />
        </label>
        <button className="min-h-12 rounded-md bg-[#003B70] px-6 font-bold text-white hover:bg-[#1261A0]">Track order</button>
      </form>
    </section>
  )
}
