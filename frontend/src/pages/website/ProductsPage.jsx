import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { getApiErrorMessage } from '../../services/api.js'
import { demoProducts } from '../../data/demoProducts.js'
import { demoCatalogLoadingNotice, getStoreCatalog } from '../../services/storeCatalog.js'
import { getStoreCategory, isStoreProduct, productCategories } from '../../data/productCategories.js'
import StoreProductCard from '../../components/website/StoreProductCard.jsx'

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState(demoProducts)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [catalogNotice, setCatalogNotice] = useState(demoCatalogLoadingNotice)
  const category = searchParams.get('category') || ''

  useEffect(() => {
    let active = true
    const loadProducts = async () => {
      try {
        const catalog = await getStoreCatalog()
        if (active) {
          setProducts(catalog.products.filter(isStoreProduct))
          setCatalogNotice(catalog.notice)
          setError('')
        }
      } catch (requestError) {
        if (active) setError(getApiErrorMessage(requestError))
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProducts()
    const refresh = window.setInterval(loadProducts, 15000)
    return () => {
      active = false
      window.clearInterval(refresh)
    }
  }, [])

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter((product) => (
      (!query || `${product.name} ${product.category} ${getStoreCategory(product.category)}`.toLowerCase().includes(query))
      && (!category || getStoreCategory(product.category) === category)
    ))
  }, [products, search, category])

  return (
    <>
      <section className="bg-[#F4F6F8] py-12 lg:py-16">
        <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1261A0]">Motobond online store</p>
          <h1 className="mt-3 text-4xl font-semibold text-[#101C2C] md:text-5xl">Automotive products</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#5B6878]">
            Browse our automotive parts and accessories. Live inventory appears when the backend is connected; sample listings are shown for preview when it is unavailable.
          </p>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
          <div className="grid gap-3 rounded-lg border border-[#DDE6EE] bg-white p-4 shadow-sm md:grid-cols-[1fr_260px]">
            <label className="flex min-h-12 items-center gap-3 rounded-md border border-[#DDE6EE] px-4">
              <Search size={19} className="shrink-0 text-[#5B6878]" />
              <span className="sr-only">Search products by name or category</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products by name or category"
                className="w-full border-0 bg-transparent text-sm outline-none"
              />
            </label>
            <label className="flex min-h-12 items-center gap-3 rounded-md border border-[#DDE6EE] px-4">
              <span className="shrink-0 text-sm font-bold text-[#263445]">Category</span>
              <select
                value={category}
                onChange={(event) => setSearchParams(event.target.value ? { category: event.target.value } : {})}
                className="w-full bg-white text-sm outline-none"
              >
                <option value="">All categories</option>
                {productCategories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>

          {error && <p role="alert" className="mt-6 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {catalogNotice && <p role="status" className="mt-6 rounded-md bg-[#EAF3FA] px-4 py-3 text-sm text-[#003B70]">{catalogNotice}</p>}
          {loading && <p role="status" className="py-4 text-sm text-[#5B6878]">Checking live inventory…</p>}
          {!loading && !error && visibleProducts.length === 0 && (
            <p className="py-14 text-center text-[#5B6878]">
              {products.length === 0 ? 'Automotive products will appear here when the team adds them to the store categories.' : 'No products match your search.'}
            </p>
          )}
          {visibleProducts.length > 0 && (
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleProducts.map((product) => <StoreProductCard key={product._id} product={product} />)}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
