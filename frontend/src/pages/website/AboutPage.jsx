import { ArrowRight, ShieldCheck, Target, Truck } from 'lucide-react'
import Button from '../../components/common/Button.jsx'
import SectionHeading from '../../components/common/SectionHeading.jsx'
import { automotivePhotos } from '../../data/automotivePhotos.js'

const principles = [
  {
    icon: Target,
    title: 'Made for your vehicle',
    description: 'Browse product details and car compatibility information before you order.',
  },
  {
    icon: ShieldCheck,
    title: 'Clear product information',
    description: 'Compare categories, prices and current availability in one place.',
  },
  {
    icon: Truck,
    title: 'Customer-first support',
    description: 'Our team can help you with product questions and order enquiries.',
  },
]

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-[#101C2C]">
        <img src={automotivePhotos.hero} alt="Customized car" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#101C2C] via-[#101C2C]/85 to-[#101C2C]/25" />
        <div className="relative mx-auto max-w-[1440px] px-5 py-20 lg:px-10 lg:py-28">
          <div className="max-w-3xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#87C3E8]">About Motobond</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight text-white sm:text-5xl">Your car, your style, your road.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#DDE7F0]">
              Motobond Industries brings together automotive parts, car care products and accessories to help you make more of every drive.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 lg:grid-cols-[0.9fr_1.1fr] lg:px-10">
          <SectionHeading
            eyebrow="Our approach"
            title="A simpler way to shop for your car"
            description="Explore products by category, check current stock and see vehicle compatibility details. Our catalogue is connected to live inventory so the information stays up to date."
          />
          <div className="grid gap-4">
            {principles.map(({ icon: Icon, title, description }) => (
              <article key={title} className="flex gap-5 border border-[#DDE6EE] p-6">
                <span className="grid h-12 w-12 shrink-0 place-items-center bg-[#EAF3FA] text-[#1261A0]">
                  <Icon size={24} strokeWidth={1.8} />
                </span>
                <div>
                  <h2 className="font-bold text-[#101C2C]">{title}</h2>
                  <p className="mt-2 text-sm leading-6 text-[#5B6878]">{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F4F6F8] py-16 lg:py-20">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-7 px-5 md:flex-row md:items-center lg:px-10">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#1261A0]">Find your next upgrade</p>
            <h2 className="mt-2 text-2xl font-semibold text-[#101C2C] md:text-3xl">Explore accessories for your vehicle.</h2>
          </div>
          <Button to="/products">Browse products <ArrowRight size={18} /></Button>
        </div>
      </section>
    </>
  )
}
