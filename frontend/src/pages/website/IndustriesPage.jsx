import { ArrowRight, CarFront, CircleDot, Lightbulb, Paintbrush, ShieldCheck, Sparkles, Waves, Wrench } from 'lucide-react'
import Button from '../../components/common/Button.jsx'
import SectionHeading from '../../components/common/SectionHeading.jsx'
import { productCategories } from '../../data/productCategories.js'

const categoryDetails = {
  Brakes: ['Brake components and essentials for confident stopping.', CircleDot],
  Mirrors: ['Replacement mirrors and visibility accessories.', CarFront],
  Tyres: ['Tyres to suit your car and the way you drive.', CircleDot],
  'Car Painting': ['Paint and finishing products for vehicle refreshes.', Paintbrush],
  'Paint Protection': ['Products to help protect and care for your car finish.', ShieldCheck],
  'Seat Covers': ['Interior comfort and protection for your seats.', Waves],
  'Car Accessories': ['Useful upgrades and everyday driving essentials.', Sparkles],
  Lighting: ['Lighting products for improved visibility and style.', Lightbulb],
  'Other Automotive Products': ['Explore more parts and accessories for your vehicle.', Wrench],
}

export default function IndustriesPage() {
  return (
    <>
      <section className="bg-[#F4F6F8] py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
          <SectionHeading
            level="h1"
            eyebrow="Automotive categories"
            title="Everything your car needs"
            description="Explore parts, accessories and care products across our automotive range. Product availability and vehicle compatibility are shown in the catalogue."
          />
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {productCategories.map((category) => {
              const [description, Icon] = categoryDetails[category]
              return (
                <article key={category} className="flex flex-col border border-[#DDE6EE] bg-white p-7">
                  <span className="grid h-12 w-12 place-items-center bg-[#EAF3FA] text-[#1261A0]">
                    <Icon size={25} strokeWidth={1.8} />
                  </span>
                  <h2 className="mt-5 text-lg font-bold text-[#101C2C]">{category}</h2>
                  <p className="mt-3 flex-1 text-sm leading-6 text-[#5B6878]">{description}</p>
                  <Button to={`/products?category=${encodeURIComponent(category)}`} variant="outline" className="mt-5 self-start">
                    Shop this category <ArrowRight size={17} />
                  </Button>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#003B70] py-14">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-5 md:flex-row md:items-center lg:px-10">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#B9DCF3]">Looking for something specific?</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Tell us about your car and what you need.</h2>
          </div>
          <Button to="/contact" variant="secondary">Send an enquiry <ArrowRight size={18} /></Button>
        </div>
      </section>
    </>
  )
}
