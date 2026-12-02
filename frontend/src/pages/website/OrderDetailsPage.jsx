import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { getApiErrorMessage, getOrder } from '../../services/api.js'

const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })

export default function OrderDetailsPage() {
  const { id } = useParams()
  const location = useLocation()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const loadOrder = async () => {
      try {
        const result = await getOrder(id)
        if (active) {
          setOrder(result)
          setError('')
        }
      } catch (requestError) {
        if (active) setError(getApiErrorMessage(requestError))
      } finally {
        if (active) setLoading(false)
      }
    }

    loadOrder()
    const refresh = window.setInterval(loadOrder, 15000)
    return () => {
      active = false
      window.clearInterval(refresh)
    }
  }, [id])

  if (loading) return <p className="py-20 text-center text-[#5B6878]">Loading order…</p>
  if (error || !order) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-16">
        <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error || 'Order not found'}</p>
        <Link to="/track-order" className="mt-5 inline-block font-bold text-[#003B70] hover:underline">Try another order ID</Link>
      </section>
    )
  }

  return (
    <section className="bg-[#F4F6F8] py-12 lg:py-16">
      <div className="mx-auto max-w-3xl px-5">
        <div className="rounded-lg border border-[#DDE6EE] bg-white p-6 shadow-sm md:p-8">
          {location.state?.orderConfirmed && (
            <p role="status" className="mb-5 rounded-md bg-green-50 px-4 py-3 text-sm font-semibold text-green-800">
              Order placed successfully. Your order has been saved.
            </p>
          )}
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#1261A0]">Order details</p>
          <h1 className="mt-2 break-all text-2xl font-semibold text-[#101C2C]">Order #{order._id}</h1>
          <div className="mt-5 grid gap-2 border-b border-[#E8EDF2] pb-5 text-sm text-[#5B6878] sm:grid-cols-2">
            <p>Status: <span className="font-bold text-[#003B70]">{order.orderStatus}</span></p>
            <p>Placed: {new Date(order.createdAt).toLocaleString()}</p>
          </div>
          <h2 className="mt-5 font-bold text-[#101C2C]">Items</h2>
          <ul className="mt-3 grid gap-3">
            {order.products.map((item, index) => (
              <li key={`${item.productId?._id || item.productId}-${index}`} className="flex justify-between gap-4 border-b border-[#E8EDF2] pb-3 text-sm">
                <span>{item.productName || item.productId?.name || 'Product'} × {item.quantity}</span>
                <span className="font-semibold">{priceFormat.format(item.unitPrice * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-right text-lg font-extrabold text-[#003B70]">Total {priceFormat.format(order.totalAmount)}</p>
          <div className="mt-6 rounded-md bg-[#F4F6F8] p-4 text-sm leading-6 text-[#5B6878]">
            <p className="font-bold text-[#101C2C]">Delivery details</p>
            <p>{order.customerName} · {order.phone}</p>
            <p>{order.email}</p>
            <p className="whitespace-pre-wrap">{order.address}</p>
          </div>
          <Link to="/products" className="mt-6 inline-flex min-h-11 items-center rounded-md bg-[#003B70] px-5 font-bold text-white hover:bg-[#1261A0]">Continue shopping</Link>
        </div>
      </div>
    </section>
  )
}
