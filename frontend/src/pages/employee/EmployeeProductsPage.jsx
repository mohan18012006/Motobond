import { useEffect, useMemo, useState } from 'react'
import { getApiErrorMessage, getProducts, addProduct, updateProduct, deleteProduct, updateProductStock } from '../../services/api.js'
import { productCategories } from '../../data/productCategories.js'

const emptyProduct = {
  name: '',
  sku: '',
  category: productCategories[0],
  description: '',
  price: '',
  imageUrl: '',
  stock: 0,
  compatibleCarBrand: '',
  compatibleCarModel: '',
  compatibleYear: '',
  isFeatured: false,
  isBestSeller: false,
}
const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })

export default function EmployeeProductsPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [form, setForm] = useState(null)
  const [receiving, setReceiving] = useState({})
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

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
  }, [refreshKey])

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter((product) => (
      (!query || `${product.name} ${product.sku}`.toLowerCase().includes(query))
      && (!category || product.category === category)
    ))
  }, [products, search, category])

  function startCreate() {
    setNotice('')
    setError('')
    setForm({ ...emptyProduct })
  }

  function startEdit(product) {
    setNotice('')
    setError('')
    setForm({
      ...emptyProduct,
      ...product,
      price: String(product.price),
      stock: product.stock || 0,
    })
  }

  async function saveProduct(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    const price = Number(form.price)
    const stock = Number(form.stock)
    if (!Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
      setError('Enter a valid non-negative price and whole-number stock quantity.')
      return
    }

    setSaving(true)
    const payload = { ...form, price, stock, rollLength: 0 }
    try {
      if (form._id) {
        await updateProduct(form._id, payload)
        setNotice('Product updated.')
      } else {
        await addProduct(payload)
        setNotice('Product added.')
      }
      setForm(null)
      setRefreshKey((key) => key + 1)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  async function removeProduct(product) {
    if (!window.confirm(`Delete ${product.name}?`)) return
    setError('')
    setNotice('')
    try {
      await deleteProduct(product._id)
      setNotice('Product deleted.')
      setRefreshKey((key) => key + 1)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    }
  }

  async function receiveStock(product) {
    const amount = Number(receiving[product._id])
    if (!Number.isInteger(amount) || amount < 1) {
      setError('Enter a whole number greater than zero to receive stock.')
      return
    }
    setError('')
    setNotice('')
    try {
      await updateProductStock(product._id, amount, 'add')
      setReceiving((current) => ({ ...current, [product._id]: '' }))
      setNotice(`Added ${amount} unit${amount === 1 ? '' : 's'} to ${product.name}.`)
      setRefreshKey((key) => key + 1)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-sm text-[#5B6878]">{products.length} products in the catalogue</p>
        <button onClick={startCreate} className="min-h-11 rounded-md bg-[#003B70] px-5 text-sm font-bold text-white hover:bg-[#1261A0]">Add product</button>
      </div>
      {error && <p role="alert" className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-md bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</p>}

      {form && (
        <form onSubmit={saveProduct} className="mb-6 rounded-lg border border-[#DDE6EE] bg-white p-5 shadow-sm md:p-6">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-[#101C2C]">{form._id ? 'Edit product' : 'Add product'}</h2>
            <button type="button" onClick={() => setForm(null)} className="text-sm font-bold text-[#5B6878] hover:text-[#101C2C]">Close</button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <label className="grid gap-1 text-sm font-semibold">Product name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" /></label>
            <label className="grid gap-1 text-sm font-semibold">SKU<input required value={form.sku} onChange={(event) => setForm({ ...form, sku: event.target.value })} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" /></label>
            <label className="grid gap-1 text-sm font-semibold">Category
              <select required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="min-h-11 rounded-md border border-[#DDE6EE] bg-white px-3">
                {!productCategories.includes(form.category) && <option value={form.category}>{form.category}</option>}
                {productCategories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-semibold">Price<input required type="number" min="0" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" /></label>
            <label className="grid gap-1 text-sm font-semibold">Available quantity<input required type="number" min="0" step="1" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" /></label>
            <label className="grid gap-1 text-sm font-semibold">Product image URL<input type="url" value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} placeholder="https://…" className="min-h-11 rounded-md border border-[#DDE6EE] px-3" /></label>
            <label className="grid gap-1 text-sm font-semibold">Compatible car brand<input value={form.compatibleCarBrand} onChange={(event) => setForm({ ...form, compatibleCarBrand: event.target.value })} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" /></label>
            <label className="grid gap-1 text-sm font-semibold">Compatible car model<input value={form.compatibleCarModel} onChange={(event) => setForm({ ...form, compatibleCarModel: event.target.value })} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" /></label>
            <label className="grid gap-1 text-sm font-semibold">Compatible year<input value={form.compatibleYear} onChange={(event) => setForm({ ...form, compatibleYear: event.target.value })} placeholder="e.g. 2020–2024" className="min-h-11 rounded-md border border-[#DDE6EE] px-3" /></label>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={Boolean(form.isFeatured)} onChange={(event) => setForm({ ...form, isFeatured: event.target.checked })} />
              Feature on homepage
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={Boolean(form.isBestSeller)} onChange={(event) => setForm({ ...form, isBestSeller: event.target.checked })} />
              Mark as best seller
            </label>
            <label className="grid gap-1 text-sm font-semibold sm:col-span-2 xl:col-span-3">Description<textarea rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="rounded-md border border-[#DDE6EE] px-3 py-2" /></label>
          </div>
          <div className="mt-5 flex gap-3">
            <button disabled={saving} className="min-h-11 rounded-md bg-[#003B70] px-5 text-sm font-bold text-white hover:bg-[#1261A0] disabled:opacity-60">{saving ? 'Saving…' : 'Save product'}</button>
            <button type="button" onClick={() => setForm(null)} className="min-h-11 rounded-md border border-[#DDE6EE] px-5 text-sm font-bold">Cancel</button>
          </div>
        </form>
      )}

      <section className="overflow-hidden rounded-lg border border-[#DDE6EE] bg-white shadow-sm">
        <div className="grid gap-3 border-b border-[#DDE6EE] p-4 md:grid-cols-[1fr_260px]">
          <label><span className="sr-only">Search products</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by product name or SKU" className="min-h-11 w-full rounded-md border border-[#DDE6EE] px-3 text-sm" /></label>
          <label><span className="sr-only">Filter by category</span><select value={category} onChange={(event) => setCategory(event.target.value)} className="min-h-11 w-full rounded-md border border-[#DDE6EE] bg-white px-3 text-sm"><option value="">All categories</option>{productCategories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        </div>
        {loading ? <p className="p-8 text-center text-sm text-[#5B6878]">Loading products…</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs uppercase tracking-wide text-[#5B6878]">
                <tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Compatibility</th><th className="px-4 py-3">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-[#E8EDF2]">
                {visibleProducts.map((product) => (
                  <tr key={product._id} className="align-top">
                    <td className="px-4 py-4">
                      <div className="flex gap-3">
                        {product.imageUrl && <img src={product.imageUrl} alt="" className="h-12 w-14 rounded object-cover" />}
                        <div><p className="font-bold text-[#101C2C]">{product.name}</p><p className="mt-1 text-xs text-[#5B6878]">SKU: {product.sku}</p><p className="mt-1 max-w-xs text-xs leading-5 text-[#5B6878]">{product.description}</p></div>
                      </div>
                    </td>
                    <td className="px-4 py-4">{product.category}</td>
                    <td className="px-4 py-4 font-semibold">{priceFormat.format(product.price)}</td>
                    <td className="px-4 py-4">
                      <span className={`font-bold ${product.stock > 0 ? 'text-green-700' : 'text-red-700'}`}>{product.stock > 0 ? product.stock : 'Out of stock'}</span>
                      <div className="mt-2 flex gap-1">
                        <input aria-label={`Quantity received for ${product.name}`} type="number" min="1" step="1" value={receiving[product._id] || ''} onChange={(event) => setReceiving({ ...receiving, [product._id]: event.target.value })} placeholder="+ stock" className="w-24 rounded border border-[#DDE6EE] px-2 py-1 text-xs" />
                        <button onClick={() => receiveStock(product)} className="rounded bg-[#EAF3FA] px-2 py-1 text-xs font-bold text-[#003B70] hover:bg-[#D8EAF7]">Receive</button>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs leading-5 text-[#5B6878]">{[product.compatibleCarBrand, product.compatibleCarModel, product.compatibleYear].filter(Boolean).join(' · ') || '—'}</td>
                    <td className="px-4 py-4">
                      <div className="flex flex-col items-start gap-2">
                        <button onClick={() => startEdit(product)} className="font-bold text-[#1261A0] hover:underline">Edit details</button>
                        <button onClick={() => removeProduct(product)} className="font-bold text-red-700 hover:underline">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {visibleProducts.length === 0 && <tr><td colSpan="6" className="px-4 py-12 text-center text-[#5B6878]">No matching products found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
