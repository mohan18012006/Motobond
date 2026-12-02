import { useEffect, useMemo, useState } from 'react'
import { getApiErrorMessage, getProducts } from '../../services/api.js'

export default function EmployeeInventoryPage() {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    getProducts()
      .then((result) => {
        if (active) {
          setProducts(result)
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
  }, [])

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter((product) => `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(query))
  }, [products, search])

  const totalStock = products.reduce((sum, product) => sum + (product.stock || 0), 0)
  const outOfStock = products.filter((product) => product.stock === 0).length

  return (
    <div>
      {error && <p role="alert" className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <section className="mb-5 grid gap-4 sm:grid-cols-3">
        <article className="rounded-lg border border-[#DDE6EE] bg-white p-5"><p className="text-sm text-[#5B6878]">Catalogue products</p><p className="mt-2 text-2xl font-extrabold">{products.length}</p></article>
        <article className="rounded-lg border border-[#DDE6EE] bg-white p-5"><p className="text-sm text-[#5B6878]">Available units</p><p className="mt-2 text-2xl font-extrabold text-green-700">{totalStock}</p></article>
        <article className="rounded-lg border border-[#DDE6EE] bg-white p-5"><p className="text-sm text-[#5B6878]">Out-of-stock products</p><p className="mt-2 text-2xl font-extrabold text-red-700">{outOfStock}</p></article>
      </section>

      <section className="overflow-hidden rounded-lg border border-[#DDE6EE] bg-white shadow-sm">
        <div className="border-b border-[#DDE6EE] p-4">
          <p className="text-sm text-[#5B6878]">Live product quantities shared with the customer catalogue.</p>
          <label className="mt-3 block"><span className="sr-only">Search inventory</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search product, SKU or category" className="min-h-11 w-full rounded-md border border-[#DDE6EE] px-3 text-sm" /></label>
        </div>
        {loading ? <p className="p-8 text-center text-sm text-[#5B6878]">Loading inventory…</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs uppercase tracking-wide text-[#5B6878]">
                <tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">SKU</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Quantity</th><th className="px-4 py-3">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-[#E8EDF2]">
                {visibleProducts.map((product) => (
                  <tr key={product._id}>
                    <td className="px-4 py-3 font-semibold">{product.name}</td>
                    <td className="px-4 py-3 text-xs">{product.sku}</td>
                    <td className="px-4 py-3">{product.category}</td>
                    <td className="px-4 py-3 font-bold">{product.stock}</td>
                    <td className={`px-4 py-3 font-bold ${product.stock > 0 ? 'text-green-700' : 'text-red-700'}`}>{product.stock > 0 ? 'Available' : 'Out of stock'}</td>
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
