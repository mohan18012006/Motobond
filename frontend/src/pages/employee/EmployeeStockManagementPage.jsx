import { useEffect, useMemo, useState } from 'react'
import { getApiErrorMessage, getProducts, updateProductStock } from '../../services/api.js'

export default function EmployeeStockManagementPage() {
  const [products, setProducts] = useState([])
  const [quantities, setQuantities] = useState({})
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true
    getProducts()
      .then((result) => {
        if (active) {
          setProducts(result)
          setQuantities(Object.fromEntries(result.map((product) => [product._id, String(product.stock)])))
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

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter((product) => `${product.name} ${product.sku}`.toLowerCase().includes(query))
  }, [products, search])

  async function saveStock(product, operation) {
    const quantity = Number(quantities[product._id])
    if (!Number.isInteger(quantity) || quantity < 0 || (operation === 'add' && quantity === 0)) {
      setError(operation === 'add' ? 'Enter a whole number greater than zero.' : 'Enter a non-negative whole number.')
      return
    }

    setError('')
    setNotice('')
    setSavingId(product._id)
    try {
      await updateProductStock(product._id, quantity, operation)
      setNotice(operation === 'add' ? `Received ${quantity} units for ${product.name}.` : `Stock updated for ${product.name}.`)
      setRefreshKey((key) => key + 1)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setSavingId('')
    }
  }

  return (
    <div>
      {error && <p role="alert" className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-md bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</p>}
      <section className="overflow-hidden rounded-lg border border-[#DDE6EE] bg-white shadow-sm">
        <div className="border-b border-[#DDE6EE] p-4">
          <p className="text-sm text-[#5B6878]">Set the available quantity or receive additional stock. Changes update the customer catalogue.</p>
          <label className="mt-3 block"><span className="sr-only">Search stock</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by product name or SKU" className="min-h-11 w-full rounded-md border border-[#DDE6EE] px-3 text-sm" /></label>
        </div>
        {loading ? <p className="p-8 text-center text-sm text-[#5B6878]">Loading stock…</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs uppercase tracking-wide text-[#5B6878]">
                <tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">SKU</th><th className="px-4 py-3">Current stock</th><th className="px-4 py-3">New / received quantity</th><th className="px-4 py-3">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-[#E8EDF2]">
                {visibleProducts.map((product) => (
                  <tr key={product._id}>
                    <td className="px-4 py-4 font-semibold">{product.name}</td>
                    <td className="px-4 py-4 text-xs">{product.sku}</td>
                    <td className="px-4 py-4 font-bold">{product.stock}</td>
                    <td className="px-4 py-4">
                      <input
                        aria-label={`Quantity for ${product.name}`}
                        type="number"
                        min="0"
                        step="1"
                        value={quantities[product._id] ?? ''}
                        onChange={(event) => setQuantities((current) => ({ ...current, [product._id]: event.target.value }))}
                        className="min-h-10 w-32 rounded-md border border-[#DDE6EE] px-3"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" disabled={savingId === product._id} onClick={() => saveStock(product, 'set')} className="min-h-9 rounded-md bg-[#003B70] px-3 text-xs font-bold text-white disabled:opacity-60">Set quantity</button>
                        <button type="button" disabled={savingId === product._id} onClick={() => saveStock(product, 'add')} className="min-h-9 rounded-md border border-[#003B70] px-3 text-xs font-bold text-[#003B70] disabled:opacity-60">Receive stock</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {visibleProducts.length === 0 && <tr><td colSpan="5" className="px-4 py-10 text-center text-[#5B6878]">No matching products found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
