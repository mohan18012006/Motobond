import { useEffect, useState } from 'react'
import { Boxes, CircleOff, PackageCheck, ShoppingBasket } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getApiErrorMessage, getOrders, getProducts } from '../../services/api.js'
import { useEmployeeAuth } from '../../context/useEmployeeAuth.js'

const numberFormat = new Intl.NumberFormat('en-IN')
const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })

export default function EmployeeDashboard() {
  const { employee } = useEmployeeAuth()
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    let timeoutId
    const refresh = async () => {
      try {
        const [productList, orderList] = await Promise.all([getProducts(), getOrders()])
        if (!active) return
        setProducts(productList)
        setOrders(orderList)
        setError('')
      } catch (requestError) {
        if (active) setError(getApiErrorMessage(requestError))
      } finally {
        if (active) timeoutId = window.setTimeout(refresh, 15000)
      }
    }

    refresh()
    return () => {
      active = false
      window.clearTimeout(timeoutId)
    }
  }, [])

  const outOfStockCount = products.filter((product) => product.stock === 0).length
  const stockCount = products.reduce((total, product) => total + (product.stock || 0), 0)
  const recentOrders = orders.slice(0, 5)
  const cards = [
    { title: 'Total products', value: numberFormat.format(products.length), Icon: Boxes, color: 'text-blue-700' },
    { title: 'Available stock', value: numberFormat.format(stockCount), Icon: PackageCheck, color: 'text-green-700' },
    { title: 'Out of stock', value: numberFormat.format(outOfStockCount), Icon: CircleOff, color: 'text-red-700' },
    { title: 'Customer orders', value: numberFormat.format(orders.length), Icon: ShoppingBasket, color: 'text-violet-700' },
  ]

  return (
    <div>
      {error && <p role="alert" className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <section className="mb-7 rounded-lg border border-[#DDE6EE] bg-white p-5 shadow-sm md:p-7">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#1261A0]">Employee profile</p>
        <h2 className="mt-2 text-xl font-bold text-[#101C2C]">{employee.name}</h2>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
          <div><dt className="text-[#5B6878]">Employee ID</dt><dd className="mt-1 font-semibold">{employee.employeeId}</dd></div>
          <div><dt className="text-[#5B6878]">Email</dt><dd className="mt-1 font-semibold">{employee.email}</dd></div>
          <div><dt className="text-[#5B6878]">Role</dt><dd className="mt-1 font-semibold capitalize">{employee.role}</dd></div>
        </dl>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ title, value, Icon, color }) => (
          <article key={title} className="rounded-lg border border-[#DDE6EE] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#5B6878]">{title}</p>
              <Icon size={22} className={color} />
            </div>
            <p className="mt-4 text-3xl font-extrabold text-[#101C2C]">{value}</p>
          </article>
        ))}
      </div>
      <section className="mt-7 rounded-lg border border-[#DDE6EE] bg-white p-5 md:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-[#101C2C]">Store operations</h2>
            <p className="mt-1 text-sm text-[#5B6878]">{orders.length} customer orders recorded</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/employee/products" className="rounded-md bg-[#003B70] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1261A0]">Manage products</Link>
            <Link to="/employee/orders" className="rounded-md border border-[#DDE6EE] px-4 py-2.5 text-sm font-bold text-[#003B70] hover:bg-[#F4F6F8]">View orders</Link>
          </div>
        </div>
      </section>
      <section className="mt-7 overflow-hidden rounded-lg border border-[#DDE6EE] bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-[#DDE6EE] p-5">
          <div>
            <h2 className="text-xl font-bold text-[#101C2C]">Recent customer orders</h2>
            <p className="mt-1 text-sm text-[#5B6878]">The latest orders from the customer website.</p>
          </div>
          <Link to="/employee/orders" className="shrink-0 text-sm font-bold text-[#1261A0] hover:underline">View all</Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="p-6 text-sm text-[#5B6878]">No customer orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs uppercase tracking-wide text-[#5B6878]">
                <tr><th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-[#E8EDF2]">
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="px-5 py-3 font-mono text-xs">{order._id}</td>
                    <td className="px-5 py-3 font-semibold">{order.customerName}</td>
                    <td className="px-5 py-3 text-xs text-[#5B6878]">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-3 font-semibold">{priceFormat.format(order.totalAmount || 0)}</td>
                    <td className="px-5 py-3">{order.orderStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
