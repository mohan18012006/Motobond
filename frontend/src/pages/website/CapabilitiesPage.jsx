import { ArrowRight, CarFront, CheckCircle2, PackageCheck, Search, ShoppingBag, Truck } from 'lucide-react'
import Button from '../../components/common/Button.jsx'
import SectionHeading from '../../components/common/SectionHeading.jsx'

const services = [
  {
    icon: Search,
    title: 'Easy product discovery',
    description: 'Search by product name or category to quickly find the parts and accessories you need.',
  },
  {
    icon: CarFront,
    title: 'Vehicle compatibility',
    description: 'Review compatible car brand, model and year on product details where information is available.',
  },
  {
    icon: CheckCircle2,
    title: 'Live stock status',
    description: 'See current product availability before placing your order.',
  },
  {
    icon: ShoppingBag,
    title: 'Simple online orders',
    description: 'Submit an order for available products directly from the product details page.',
  },
  {
    icon: PackageCheck,
    title: 'A growing product range',
    description: 'Browse brakes, tyres, mirrors, lighting, interior products and more.',
  },
  {
    icon: Truck,
    title: 'Customer support',
    description: 'Get in touch with questions about a product or your enquiry.',
  },
]

export default function CapabilitiesPage() {
  return (
    <>
      <section className="bg-[#F4F6F8] py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
          <SectionHeading
            level="h1"
            eyebrow="Shopping with Motobond"
            title="A better way to shop automotive"
            description="Find car accessories, check fit and availability, and order with help from the Motobond team."
          />
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map(({ icon: Icon, title, description }) => (
              <article key={title} className="border-t-2 border-[#1261A0] bg-[#F4F6F8] p-7">
                <Icon className="text-[#1261A0]" size={30} strokeWidth={1.8} />
                <h2 className="mt-5 text-lg font-bold text-[#101C2C]">{title}</h2>
                <p className="mt-3 text-sm leading-6 text-[#5B6878]">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#101C2C] py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-5 md:grid-cols-[1fr_auto] lg:px-10">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#87C3E8]">Need help choosing?</p>
            <h2 className="mt-3 text-3xl font-semibold text-white">Tell us what you drive.</h2>
            <p className="mt-4 max-w-2xl leading-7 text-[#DDE7F0]">
              Share your vehicle make and model and the accessory you are looking for. Our team will help you explore the available options.
            </p>
          </div>
          <Button to="/contact" variant="secondary">Ask our team <ArrowRight size={18} /></Button>
        </div>
      </section>
    </>
  )
}
