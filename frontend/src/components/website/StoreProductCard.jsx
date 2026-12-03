import { useState } from 'react'
import { Link } from 'react-router-dom'
import { automotivePhotos } from '../../data/automotivePhotos.js'
import { getStoreCategory } from '../../data/productCategories.js'
import { useCart } from '../../context/useCart.js'

const priceFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

export default function StoreProductCard({ product }) {
  const { addToCart } = useCart()
  const [cartMessage, setCartMessage] = useState('')
  const available = product.stock > 0

  function addProduct() {
    try {
      addToCart(product)
      setCartMessage('Added to your cart.')
    } catch (error) {
      setCartMessage(error.message)
    }
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-[#DDE6EE] bg-white shadow-sm transition-shadow hover:shadow-md">
      <Link to={`/products/${product._id}`} className="h-52 overflow-hidden bg-[#EAF3FA]">
        <img
          src={product.imageUrl || automotivePhotos.product}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null
            event.currentTarget.src = automotivePhotos.product
          }}
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-[#1261A0]">{getStoreCategory(product.category)}</p>
        {product.isDemo && <p className="mt-1 text-xs font-bold uppercase tracking-wide text-amber-700">Sample product</p>}
        <h3 className="mt-2 text-lg font-bold text-[#101C2C]">
          <Link to={`/products/${product._id}`} className="hover:text-[#1261A0]">{product.name}</Link>
        </h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-[#5B6878]">
          {product.description || 'Contact us for product details.'}
        </p>
        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="text-lg font-extrabold text-[#101C2C]">{priceFormat.format(product.price)}</span>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${available ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {available ? 'Available' : 'Currently Not Available'}
          </span>
        </div>
        {cartMessage && <p role="status" className="mt-3 text-xs text-[#1261A0]">{cartMessage}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            to={`/products/${product._id}`}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#003B70] px-3 text-sm font-bold text-[#003B70] hover:bg-[#EAF3FA]"
          >
            View details
          </Link>
          <button
            type="button"
            onClick={addProduct}
            disabled={!available}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#003B70] px-3 text-sm font-bold text-white transition-colors hover:bg-[#1261A0] disabled:cursor-not-allowed disabled:bg-[#94A3B8]"
          >
            Add to cart
          </button>
        </div>
      </div>
    </article>
  )
}
