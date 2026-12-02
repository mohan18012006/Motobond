import { useEffect, useMemo, useState } from 'react'
import { getApiErrorMessage, getOrders, getProducts, updateOrderStatus } from '../../services/api.js'

const statuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
const legacyStatuses = ['Completed']
const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })

export default function EmployeeOrdersPage() {
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)
  const [updatingId, setUpdatingId] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([getOrders(), getProducts()])
      .then(([orderList, productList]) => {
        if (active) {
          setOrders(orderList)
          setProducts(productList)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [refreshKey])

  useEffect(() => {
    const timer = window.setInterval(() => setRefreshKey((key) => key + 1), 15000)
    return () => window.clearInterval(timer)
  }, [])

  const visibleOrders = useMemo(() => {
    const query = search.trim().toLowerCase()
    return orders.filter((order) => {
      const matchesSearch = !query
        || order._id.toLowerCase().includes(query)
        || order.customerName.toLowerCase().includes(query)
      return matchesSearch && (!statusFilter || order.orderStatus === statusFilter)
    })
  }, [orders, search, statusFilter])

  const availableCount = products.filter((product) => product.stock > 0).length
  const outOfStockCount = products.length - availableCount

  async function changeStatus(order, status) {
    setError('')
    setNotice('')
    setUpdatingId(order._id)
    try {
      await updateOrderStatus(order._id, status)
      setNotice(`Order ${order._id} updated to ${status}.`)
      setRefreshKey((key) => key + 1)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setUpdatingId('')
    }
  }

  return (
    <div>
      {error && <p role="alert" className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-md bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</p>}

      <section className="mb-7 grid gap-4 sm:grid-cols-3">
        <article className="rounded-lg border border-[#DDE6EE] bg-white p-5">
          <p className="text-sm font-semibold text-[#5B6878]">Customer orders</p>
          <p className="mt-2 text-2xl font-extrabold text-[#101C2C]">{orders.length}</p>
        </article>
        <article className="rounded-lg border border-[#DDE6EE] bg-white p-5">
          <p className="text-sm font-semibold text-[#5B6878]">Available products</p>
          <p className="mt-2 text-2xl font-extrabold text-green-700">{availableCount}</p>
        </article>
        <article className="rounded-lg border border-[#DDE6EE] bg-white p-5">
          <p className="text-sm font-semibold text-[#5B6878]">Out of stock</p>
          <p className="mt-2 text-2xl font-extrabold text-red-700">{outOfStockCount}</p>
        </article>
      </section>

      <section className="mb-8 overflow-hidden rounded-lg border border-[#DDE6EE] bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DDE6EE] p-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-xl font-bold text-[#101C2C]">Customer orders</h2>
            <p className="mt-1 text-sm text-[#5B6878]">{visibleOrders.length} of {orders.length} orders</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-[minmax(240px,1fr)_190px]">
            <label><span className="sr-only">Search orders by order ID or customer</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search order ID or customer" className="min-h-11 w-full rounded-md border border-[#DDE6EE] px-3 text-sm" /></label>
            <label><span className="sr-only">Filter orders by status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="min-h-11 w-full rounded-md border border-[#DDE6EE] bg-white px-3 text-sm"><option value="">All statuses</option>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}{legacyStatuses.map((status) => <option key={status} value={status}>{status} (legacy)</option>)}</select></label>
          </div>
        </div>

        {loading ? <p className="p-8 text-center text-sm text-[#5B6878]">Loading orders…</p> : visibleOrders.length === 0 ? (
          <p className="p-10 text-center text-sm text-[#5B6878]">{orders.length ? 'No orders match your search.' : 'Customer orders will appear here.'}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1150px] text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs uppercase tracking-wide text-[#5B6878]">
                <tr><th className="px-4 py-3">Order ID</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Products and remaining stock</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Order date</th><th className="px-4 py-3">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-[#E8EDF2]">
                {visibleOrders.map((order) => {
                  const total = order.totalAmount ?? order.products.reduce((sum, item) => sum + (item.unitPrice || 0) * item.quantity, 0)
                  const orderStatuses = order.orderStatus === 'Completed' ? [...statuses, 'Completed'] : statuses
                  return (
                    <tr key={order._id} className="align-top">
                      <td className="max-w-40 break-all px-4 py-4 font-mono text-xs text-[#5B6878]">{order._id}</td>
                      <td className="px-4 py-4">
                        <p className="font-bold text-[#101C2C]">{order.customerName}</p>
                        <p className="mt-1 text-xs text-[#5B6878]">{order.phone}</p>
                        <p className="text-xs text-[#5B6878]">{order.email}</p>
                        <p className="mt-1 max-w-48 text-xs leading-5 text-[#5B6878]">{order.address}</p>
                      </td>
                      <td className="px-4 py-4">
                        <ul className="grid gap-2">
                          {order.products.map((item, index) => {
                            const product = item.productId
                            const stock = product?.stock
                            return (
                              <li key={`${product?._id || item.productId}-${index}`} className="text-xs leading-5">
                                <span className="font-semibold text-[#263445]">{item.productName || product?.name || 'Product removed'} × {item.quantity}</span>
                                <span className={`block ${stock > 0 ? 'text-green-700' : 'text-red-700'}`}>
                                  {product ? (stock > 0 ? `${stock} remaining` : 'Out of stock') : 'Product no longer in catalogue'}
                                </span>
                              </li>
                            )
                          })}
                        </ul>
                      </td>
                      <td className="px-4 py-4 font-semibold">{priceFormat.format(total)}</td>
                      <td className="px-4 py-4 text-xs text-[#5B6878]">{new Date(order.createdAt).toLocaleString()}</td>
                      <td className="px-4 py-4">
                        <select
                          aria-label={`Status for order ${order._id}`}
                          value={order.orderStatus}
                          disabled={updatingId === order._id || order.orderStatus === 'Cancelled'}
                          onChange={(event) => changeStatus(order, event.target.value)}
                          className="min-h-10 rounded-md border border-[#DDE6EE] bg-white px-2 text-sm disabled:bg-[#F4F6F8]"
                        >
                          {orderStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                        </select>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-lg border border-[#DDE6EE] bg-white shadow-sm">
        <div className="border-b border-[#DDE6EE] p-4">
          <h2 className="text-xl font-bold text-[#101C2C]">Product availability</h2>
          <p className="mt-1 text-sm text-[#5B6878]">Current stock shared with the customer website.</p>
        </div>
        {loading ? <p className="p-8 text-center text-sm text-[#5B6878]">Loading products…</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs uppercase tracking-wide text-[#5B6878]">
                <tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">SKU</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Available stock</th><th className="px-4 py-3">Availability</th></tr>
              </thead>
              <tbody className="divide-y divide-[#E8EDF2]">
                {products.map((product) => (
                  <tr key={product._id}>
                    <td className="px-4 py-3 font-semibold">{product.name}</td>
                    <td className="px-4 py-3 text-xs">{product.sku}</td>
                    <td className="px-4 py-3">{product.category}</td>
                    <td className="px-4 py-3">{product.stock}</td>
                    <td className={`px-4 py-3 font-bold ${product.stock > 0 ? 'text-green-700' : 'text-red-700'}`}>{product.stock > 0 ? 'Available' : 'Out of stock'}</td>
                  </tr>
                ))}
                {products.length === 0 && <tr><td colSpan="5" className="px-4 py-10 text-center text-[#5B6878]">No products found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
