import { useEffect, useState } from 'react'
import { ArrowRight, CarFront, CheckCircle2, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../../components/common/Button.jsx'
import StoreProductCard from '../../components/website/StoreProductCard.jsx'
import { automotivePhotos } from '../../data/automotivePhotos.js'
import { demoProducts } from '../../data/demoProducts.js'
import { productCategories } from '../../data/productCategories.js'
import { getApiErrorMessage } from '../../services/api.js'
import { demoCatalogLoadingNotice, getStoreCatalog } from '../../services/storeCatalog.js'

const categoryDetails = {
  Brakes: ['Dependable braking components for safer, confident drives.', automotivePhotos.brakes],
  Mirrors: ['Replacement mirrors and visibility accessories.', automotivePhotos.mirrors],
  Tyres: ['Tyres and wheels for your vehicle and driving needs.', automotivePhotos.tyres],
  'Car Painting': ['Paint, colour and finishing products for your car.', automotivePhotos.painting],
  'Paint Protection': ['Care products to help protect your vehicle finish.', automotivePhotos.protection],
  'Seat Covers': ['Comfortable interior upgrades and seat protection.', automotivePhotos.seats],
  'Car Accessories': ['Useful upgrades for everyday driving.', automotivePhotos.accessories],
  Lighting: ['Automotive lights for visibility and style.', automotivePhotos.lighting],
  'Other Automotive Products': ['Discover more products for your vehicle.', automotivePhotos.other],
}

function ProductSection({ eyebrow, title, description, products }) {
  if (products.length === 0) return null

  return (
    <section className="py-8 lg:py-12">
      <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#1261A0]">{eyebrow}</p>
            <h2 className="mt-2 text-3xl font-semibold text-[#101C2C]">{title}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5B6878]">{description}</p>
          </div>
          <Link to="/products" className="inline-flex items-center gap-2 text-sm font-bold text-[#003B70] hover:text-[#1261A0]">
            Browse all products <ArrowRight size={17} />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => <StoreProductCard key={product._id} product={product} />)}
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {
  const [products, setProducts] = useState(demoProducts)
  const [error, setError] = useState('')
  const [catalogNotice, setCatalogNotice] = useState(demoCatalogLoadingNotice)

  useEffect(() => {
    let active = true
    const loadProducts = async () => {
      try {
        const catalog = await getStoreCatalog()
        if (active) {
          setProducts(catalog.products)
          setCatalogNotice(catalog.notice)
          setError('')
        }
      } catch (requestError) {
        if (active) setError(getApiErrorMessage(requestError))
      }
    }

    loadProducts()
    const refresh = window.setInterval(loadProducts, 15000)
    return () => {
      active = false
      window.clearInterval(refresh)
    }
  }, [])

  const featuredProducts = products.filter((product) => product.isFeatured).slice(0, 4)
  const bestSellers = products.filter((product) => product.isBestSeller).slice(0, 4)
  const availableProducts = products.filter((product) => product.stock > 0).slice(0, 4)

  return (
    <>
      <section className="relative min-h-[560px] overflow-hidden bg-[#101C2C] lg:min-h-[660px]">
        <img
          src={automotivePhotos.hero}
          alt="Modified sports car"
          className="absolute inset-0 h-full w-full object-cover object-center"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,25,42,.92)_0%,rgba(10,25,42,.68)_48%,rgba(10,25,42,.12)_100%)]" />
        <div className="relative mx-auto flex min-h-[560px] max-w-[1440px] items-center px-5 py-20 lg:min-h-[660px] lg:px-10">
          <div className="max-w-2xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#C9E6FA]">
              <CarFront size={17} /> Motobond automotive
            </p>
            <h1 className="text-4xl font-semibold leading-[1.08] text-white sm:text-5xl lg:text-[64px]">
              Make every drive your own.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-[#E1EAF1]">
              Shop car accessories, tyres, lighting, interior upgrades and more. Find products for your car and check live stock before you order.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button to="/products" className="sm:min-w-44">Shop products <ArrowRight size={18} /></Button>
              <Button to="/contact" variant="secondary" className="sm:min-w-44">Ask our team</Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-white/90">
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={17} className="text-[#87C3E8]" /> Live stock information</span>
              <span className="inline-flex items-center gap-2"><Truck size={18} className="text-[#87C3E8]" /> Helpful customer support</span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F4F6F8] py-14 lg:py-18">
        <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#1261A0]">Shop by category</p>
            <h2 className="mt-2 text-3xl font-semibold text-[#101C2C]">Find the right fit for your car</h2>
            <p className="mt-3 text-sm leading-6 text-[#5B6878]">Browse our automotive categories to find parts, upgrades and care products.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {productCategories.map((category) => {
              const [description, image] = categoryDetails[category]
              return (
                <Link
                  key={category}
                  to={`/products?category=${encodeURIComponent(category)}`}
                  className="group overflow-hidden rounded-lg border border-[#DDE6EE] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="h-40 overflow-hidden bg-[#EAF3FA]">
                    <img src={image} alt={category} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-[#101C2C] group-hover:text-[#1261A0]">{category}</h3>
                    <p className="mt-1 text-sm leading-5 text-[#5B6878]">{description}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {catalogNotice && <p role="status" className="mx-auto mt-8 max-w-[1440px] rounded-md bg-[#EAF3FA] px-5 py-3 text-sm text-[#003B70] lg:px-10">{catalogNotice}</p>}
      {error && <p role="alert" className="mx-auto mt-8 max-w-[1440px] px-5 text-sm text-red-700 lg:px-10">{error}</p>}

      <ProductSection
        eyebrow="Picked for you"
        title="Featured products"
        description="A selection chosen by the Motobond team."
        products={featuredProducts}
      />

      <section className="bg-[#F4F6F8]">
        <ProductSection
          eyebrow="Customer favourites"
          title="Best sellers"
          description="Popular products highlighted by our team."
          products={bestSellers}
        />
      </section>

      <ProductSection
        eyebrow="Ready to shop"
        title="Available accessories"
        description="These products are currently in stock. Availability refreshes automatically."
        products={availableProducts}
      />

      <section className="bg-[#003B70] py-14 lg:py-16">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-5 md:flex-row md:items-center lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#B9DCF3]">Need a hand?</p>
            <h2 className="mt-2 text-2xl font-semibold text-white md:text-3xl">Not sure which accessory fits your vehicle?</h2>
            <p className="mt-3 text-sm leading-6 text-[#E1EAF1]">Send our team an enquiry with your car make and model. We’ll help you find the right product.</p>
          </div>
          <Button to="/contact" variant="secondary" className="shrink-0">Send an enquiry <ArrowRight size={18} /></Button>
        </div>
      </section>
    </>
  )
}
