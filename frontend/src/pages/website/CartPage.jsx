import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getApiErrorMessage, addOrder } from '../../services/api.js'
import { getStoreCatalog } from '../../services/storeCatalog.js'
import { automotivePhotos } from '../../data/automotivePhotos.js'
import { useCart } from '../../context/useCart.js'
import { getStoreCategory } from '../../data/productCategories.js'

const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, refreshProducts, clearCart } = useCart()
  const navigate = useNavigate()
  const orderRequest = useRef({ signature: '', idempotencyKey: '' })
  const [customer, setCustomer] = useState({ customerName: '', phone: '', email: '', address: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [catalogIsDemo, setCatalogIsDemo] = useState(false)
  const [catalogNotice, setCatalogNotice] = useState('')

  useEffect(() => {
    let active = true
    getStoreCatalog()
      .then(({ products, isDemo, notice }) => {
        if (active) {
          setCatalogIsDemo(isDemo)
          setCatalogNotice(notice)
          if (!isDemo) refreshProducts(products)
        }
      })
      .catch((requestError) => {
        if (active) setError(`Could not refresh inventory: ${getApiErrorMessage(requestError)}`)
      })
    return () => { active = false }
  }, [refreshProducts])

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const hasDemoItems = items.some((item) => item.product.isDemo)
  const orderUnavailable = catalogIsDemo || hasDemoItems

  function changeQuantity(productId, quantity) {
    try {
      updateQuantity(productId, quantity)
      setError('')
    } catch (quantityError) {
      setError(quantityError.message)
    }
  }

  async function placeOrder(event) {
    event.preventDefault()
    setError('')
    if (items.length === 0) {
      setError('Your cart is empty.')
      return
    }
    if (catalogIsDemo || items.some((item) => item.product.isDemo)) {
      setError('Sample products are for preview only. Connect the backend to place orders.')
      return
    }

    setLoading(true)
    try {
      const orderDetails = {
        ...customer,
        products: items.map((item) => ({
          productId: item.product._id,
          quantity: item.quantity,
        })),
      }
      const signature = JSON.stringify(orderDetails)
      const isRetry = orderRequest.current.signature === signature
      if (orderRequest.current.signature !== signature) {
        orderRequest.current = {
          signature,
          idempotencyKey: window.crypto.randomUUID(),
        }
      }

      if (!isRetry) {
        const catalog = await getStoreCatalog()
        if (catalog.isDemo) {
          throw new Error('Live inventory could not be verified. Connect the backend before placing an order.')
        }
        const currentById = new Map(catalog.products.map((product) => [product._id, product]))
        for (const item of items) {
          const currentProduct = currentById.get(item.product._id)
          if (!currentProduct) {
            throw new Error(`${item.product.name} is no longer available. Remove it from your cart to continue.`)
          }
          if (currentProduct.stock < item.quantity) {
            throw new Error(`${currentProduct.name} has only ${currentProduct.stock} in stock. Update your cart quantity to continue.`)
          }
        }
      }

      const order = await addOrder({
        ...orderDetails,
        idempotencyKey: orderRequest.current.idempotencyKey,
      })
      clearCart()
      navigate(`/orders/${order._id}`, { state: { orderConfirmed: true } })
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="bg-[#F4F6F8] py-10 lg:py-14">
      <div className="mx-auto max-w-[1200px] px-5 lg:px-10">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#1261A0]">Checkout</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#101C2C] md:text-4xl">Your cart</h1>
        {hasDemoItems && <p role="status" className="mt-5 rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-900">Sample products are for preview only. Connect the backend to place orders.</p>}
        {catalogNotice && !hasDemoItems && <p role="status" className="mt-5 rounded-md bg-[#EAF3FA] px-4 py-3 text-sm text-[#003B70]">{catalogNotice}</p>}
        {error && <p role="alert" className="mt-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        {items.length === 0 ? (
          <div className="mt-7 rounded-lg border border-[#DDE6EE] bg-white p-8 text-center">
            <p className="text-[#5B6878]">Your cart is empty.</p>
            <Link to="/products" className="mt-4 inline-flex min-h-11 items-center rounded-md bg-[#003B70] px-5 font-bold text-white hover:bg-[#1261A0]">Browse products</Link>
          </div>
        ) : (
          <div className="mt-7 grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="grid gap-4">
              {items.map(({ product, quantity }) => (
                <article key={product._id} className="flex flex-col gap-4 rounded-lg border border-[#DDE6EE] bg-white p-4 sm:flex-row">
                  <img
                    src={product.imageUrl || automotivePhotos.product}
                    alt={product.name}
                    className="h-36 w-full rounded-md object-cover sm:w-44"
                    onError={(event) => {
                      event.currentTarget.onerror = null
                      event.currentTarget.src = automotivePhotos.product
                    }}
                  />
                  <div className="flex flex-1 flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-[#1261A0]">{getStoreCategory(product.category)}</p>
                      <h2 className="mt-1 font-bold text-[#101C2C]">{product.name}</h2>
                      <p className="mt-2 text-sm text-[#5B6878]">{priceFormat.format(product.price)} each</p>
                      <p className={`mt-2 text-xs font-bold ${product.stock >= quantity ? 'text-green-700' : 'text-red-700'}`}>
                        {product.stock >= quantity ? `${product.stock} in stock` : `Only ${product.stock} available`}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:justify-between">
                      <label className="text-xs font-semibold text-[#5B6878]">
                        Quantity
                        <input
                          aria-label={`Quantity of ${product.name}`}
                          type="number"
                          min="1"
                          max={product.stock}
                          step="1"
                          value={quantity}
                          onChange={(event) => changeQuantity(product._id, event.target.value)}
                          className="ml-2 w-20 rounded-md border border-[#DDE6EE] px-2 py-2 text-sm text-[#263445]"
                        />
                      </label>
                      <button type="button" onClick={() => removeFromCart(product._id)} className="text-sm font-bold text-red-700 hover:underline">Remove</button>
                    </div>
                  </div>
                </article>
              ))}
              <p className="text-xs leading-5 text-[#5B6878]">Inventory is checked again when you place your order.</p>
            </div>

            <form onSubmit={placeOrder} className="grid gap-4 rounded-lg border border-[#DDE6EE] bg-white p-5 shadow-sm md:p-6">
              <div className="flex items-center justify-between border-b border-[#E8EDF2] pb-4">
                <h2 className="text-xl font-bold text-[#101C2C]">Customer details</h2>
                <p className="font-bold text-[#003B70]">Total {priceFormat.format(total)}</p>
              </div>
              <label className="grid gap-1 text-sm font-semibold">Full name
                <input required autoComplete="name" value={customer.customerName} onChange={(event) => setCustomer({ ...customer, customerName: event.target.value })} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" />
              </label>
              <label className="grid gap-1 text-sm font-semibold">Phone
                <input required type="tel" autoComplete="tel" value={customer.phone} onChange={(event) => setCustomer({ ...customer, phone: event.target.value })} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" />
              </label>
              <label className="grid gap-1 text-sm font-semibold">Email
                <input required type="email" autoComplete="email" value={customer.email} onChange={(event) => setCustomer({ ...customer, email: event.target.value })} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" />
              </label>
              <label className="grid gap-1 text-sm font-semibold">Delivery address
                <textarea required autoComplete="street-address" rows="3" value={customer.address} onChange={(event) => setCustomer({ ...customer, address: event.target.value })} className="rounded-md border border-[#DDE6EE] px-3 py-2" />
              </label>
              <button disabled={loading || orderUnavailable || items.some((item) => item.quantity > item.product.stock)} className="min-h-12 rounded-md bg-[#003B70] px-5 font-bold text-white hover:bg-[#1261A0] disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? 'Placing order…' : orderUnavailable ? 'Backend required to place order' : 'Place order'}
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  )
}
