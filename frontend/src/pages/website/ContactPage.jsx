  import { useEffect, useState } from 'react'
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import SectionHeading from '../../components/common/SectionHeading.jsx'
import { getApiErrorMessage } from '../../services/api.js'
import { getStoreProduct } from '../../services/storeCatalog.js'
import { isStoreProduct } from '../../data/productCategories.js'

const fieldClass = 'mt-2 w-full border border-[#CBD6E0] bg-white px-4 py-3 text-sm text-[#263445] outline-none transition focus:border-[#1261A0] focus:ring-2 focus:ring-[#1261A0]/15'

export default function ContactPage() {
  const [searchParams] = useSearchParams()
  const productId = searchParams.get('product')
  const [notice, setNotice] = useState('')
  const [productError, setProductError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!productId) return undefined
    let active = true
    getStoreProduct(productId)
      .then(({ product }) => {
        if (active) {
          if (isStoreProduct(product)) {
            setMessage(`I would like to know more about ${product.name}.`)
            setProductError('')
          } else {
            setProductError('This product is not available in the automotive store.')
          }
        }
      })
      .catch((error) => {
        if (active) setProductError(getApiErrorMessage(error))
      })
    return () => { active = false }
  }, [productId])

  function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = formData.get('name')
    const email = formData.get('email')
    const phone = formData.get('phone') || 'Not provided'
    const vehicle = formData.get('vehicle') || 'Not provided'
    const message = formData.get('message')
    const subject = `Website enquiry from ${name}`
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Vehicle: ${vehicle}`,
      '',
      message,
    ].join('\n')

    window.location.href = `mailto:sales@motobond.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setNotice('Your email app should open with your enquiry. If it does not, email sales@motobond.com directly.')
  }

  return (
    <>
      <section className="bg-[#F4F6F8] py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
          <SectionHeading
            level="h1"
            eyebrow="Contact"
            title="Tell us what you’re looking for"
            description="Have a question about a car accessory or vehicle fit? Send us the details and our team will be happy to help."
          />
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 lg:grid-cols-[0.8fr_1.2fr] lg:px-10">
          <aside className="bg-[#003B70] p-7 text-white md:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#87C3E8]">Get in touch</p>
            <h2 className="mt-3 text-2xl font-semibold">We’re ready to help.</h2>
            <p className="mt-4 text-sm leading-7 text-[#DDE7F0]">
              Tell us your car make and model and the product you need. We can help you explore the available options.
            </p>
            <div className="mt-8 grid gap-6 border-t border-[#4776A0] pt-7 text-sm">
              <a href="mailto:sales@motobond.com" className="flex items-center gap-3 hover:text-[#B9DCF3]">
                <Mail className="shrink-0 text-[#87C3E8]" size={19} />
                sales@motobond.com
              </a>
              <a href="tel:+910000000000" className="flex items-center gap-3 hover:text-[#B9DCF3]">
                <Phone className="shrink-0 text-[#87C3E8]" size={19} />
                +91 00000 00000
              </a>
              <p className="flex items-center gap-3">
                <MapPin className="shrink-0 text-[#87C3E8]" size={19} />
                Motobond Industries, India
              </p>
            </div>
            <Link to="/help" className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-[#B9DCF3] hover:text-white">
              Visit the Help Centre <ArrowRight size={17} />
            </Link>
          </aside>

          <div className="border border-[#DDE6EE] p-6 md:p-9">
            <h2 className="text-2xl font-semibold text-[#101C2C]">Send an enquiry</h2>
            <p className="mt-2 text-sm leading-6 text-[#5B6878]">
              Submitting opens your email app with the message ready to send.
            </p>
            <form className="mt-7 grid gap-5 sm:grid-cols-2" onSubmit={handleSubmit}>
              <label className="text-sm font-bold text-[#263445]">
                Name *
                <input className={fieldClass} name="name" autoComplete="name" required />
              </label>
              <label className="text-sm font-bold text-[#263445]">
                Email *
                <input className={fieldClass} type="email" name="email" autoComplete="email" required />
              </label>
              <label className="text-sm font-bold text-[#263445]">
                Phone
                <input className={fieldClass} type="tel" name="phone" autoComplete="tel" />
              </label>
              <label className="text-sm font-bold text-[#263445]">
                Car make and model
                <input className={fieldClass} name="vehicle" placeholder="e.g. Honda City" />
              </label>
              <label className="text-sm font-bold text-[#263445] sm:col-span-2">
                What product or accessory are you looking for? *
                <textarea
                  className={`${fieldClass} min-h-36 resize-y`}
                  name="message"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  required
                />
              </label>
              <div className="sm:col-span-2">
                <button type="submit" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm bg-[#003B70] px-6 text-sm font-bold text-white transition-colors hover:bg-[#1261A0]">
                  Prepare enquiry <ArrowRight size={18} />
                </button>
                {productError && <p role="alert" className="mt-4 text-sm text-red-700">{productError}</p>}
                {notice && <p role="status" className="mt-4 text-sm leading-6 text-[#1261A0]">{notice}</p>}
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  )
}
