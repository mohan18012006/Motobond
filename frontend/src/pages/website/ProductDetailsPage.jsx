import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { getApiErrorMessage } from '../../services/api.js'
import { getStoreProduct } from '../../services/storeCatalog.js'
import { automotivePhotos } from '../../data/automotivePhotos.js'
import { getStoreCategory, isStoreProduct } from '../../data/productCategories.js'
import { useCart } from '../../context/useCart.js'

export default function ProductDetailsPage() {
  const { id } = useParams()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isDemo, setIsDemo] = useState(false)
  const [cartMessage, setCartMessage] = useState('')
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    let active = true
    const loadProduct = async () => {
      try {
        const result = await getStoreProduct(id)
        if (active) {
          if (isStoreProduct(result.product)) {
            setProduct(result.product)
            setIsDemo(result.isDemo)
            setError('')
          } else {
            setProduct(null)
            setIsDemo(false)
            setError('Product not found')
          }
        }
      } catch (requestError) {
        if (active) setError(getApiErrorMessage(requestError))
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProduct()
    const refresh = window.setInterval(loadProduct, 15000)
    return () => {
      active = false
      window.clearInterval(refresh)
    }
  }, [id])

  function addProductToCart(event) {
    event.preventDefault()
    setCartMessage('')
    if (!product || product.stock < 1) {
      setCartMessage('This product is currently not available.')
      return
    }
    if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1 || Number(quantity) > product.stock) {
      setCartMessage(`Enter a quantity between 1 and ${product.stock}.`)
      return
    }
    try {
      addToCart(product, Number(quantity))
      setCartMessage(`${quantity} item${Number(quantity) === 1 ? '' : 's'} added to your cart.`)
    } catch (cartError) {
      setCartMessage(cartError.message)
    }
  }

  if (loading) {
    return <p className="mx-auto max-w-[1440px] px-5 py-20 text-center text-[#5B6878]">Loading product…</p>
  }
  if (error || !product) {
    return (
      <section className="mx-auto max-w-[1440px] px-5 py-16 lg:px-10">
        <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-red-700">{error || 'Product not found'}</p>
        <Link to="/products" className="mt-5 inline-flex items-center gap-2 font-bold text-[#003B70]">
          <ArrowLeft size={18} /> Back to products
        </Link>
      </section>
    )
  }

  const available = product.stock > 0
  const price = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(product.price)

  return (
    <section className="bg-[#F4F6F8] py-10 lg:py-14">
      <div className="mx-auto max-w-[1200px] px-5 lg:px-10">
        <Link to="/products" className="inline-flex items-center gap-2 text-sm font-bold text-[#003B70] hover:text-[#1261A0]">
          <ArrowLeft size={17} /> All products
        </Link>
        <div className="mt-7 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="overflow-hidden rounded-lg bg-white shadow-sm">
            <img
              src={product.imageUrl || automotivePhotos.product}
              alt={product.name}
              className="h-full min-h-72 max-h-[560px] w-full object-cover"
              onError={(event) => {
                event.currentTarget.onerror = null
                event.currentTarget.src = automotivePhotos.product
              }}
            />
          </div>
          <div className="rounded-lg bg-white p-6 shadow-sm md:p-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#1261A0]">{getStoreCategory(product.category)}</p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight text-[#101C2C] md:text-4xl">{product.name}</h1>
            {isDemo && <p role="status" className="mt-4 rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-900">Sample product for preview. Stock and price are examples; orders require the live backend.</p>}
            <p className="mt-4 text-2xl font-extrabold text-[#003B70]">{price}</p>
            <p className={`mt-4 inline-flex rounded-full px-3 py-1 text-sm font-bold ${available ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {available ? `Available · ${product.stock} in stock` : 'Currently Not Available'}
            </p>
            <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-[#5B6878]">{product.description || 'Contact us for product details.'}</p>
            {(product.compatibleCarBrand || product.compatibleCarModel || product.compatibleYear) && (
              <div className="mt-5 rounded-md bg-[#F4F6F8] p-4">
                <h2 className="text-sm font-bold text-[#101C2C]">Car compatibility</h2>
                <p className="mt-2 text-sm text-[#5B6878]">
                  {[product.compatibleCarBrand, product.compatibleCarModel, product.compatibleYear].filter(Boolean).join(' · ')}
                </p>
              </div>
            )}

            {cartMessage && <p role="status" className="mt-5 rounded-md bg-[#EAF3FA] px-4 py-3 text-sm text-[#003B70]">{cartMessage}</p>}
            {available ? (
              <form onSubmit={addProductToCart} className="mt-6 grid gap-3 border-t border-[#E3EAF0] pt-6">
                <h2 className="font-bold text-[#101C2C]">Add to your cart</h2>
                <label className="grid max-w-40 gap-1 text-sm font-semibold text-[#263445]">
                  Quantity
                  <input required type="number" min="1" max={product.stock} step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" />
                </label>
                <div className="flex flex-wrap gap-3">
                  <button className="mt-2 min-h-12 rounded-md bg-[#003B70] px-5 font-bold text-white transition-colors hover:bg-[#1261A0]">
                    Add to cart
                  </button>
                  <Link to="/cart" className="mt-2 inline-flex min-h-12 items-center rounded-md border border-[#003B70] px-5 font-bold text-[#003B70] hover:bg-[#EAF3FA]">
                    View cart
                  </Link>
                </div>
              </form>
            ) : (
              <p className="mt-6 border-t border-[#E3EAF0] pt-6 text-sm font-semibold text-red-700">This item cannot be ordered while it is out of stock.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
