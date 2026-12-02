import { ArrowRight, CircleHelp, Mail, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import SectionHeading from '../../components/common/SectionHeading.jsx'

const questions = [
  {
    question: 'How do I find products for my car?',
    answer: 'Browse by category or search by product name. Where available, product details include compatible car brand, model and year.',
  },
  {
    question: 'How do I place an order?',
    answer: 'Open an available product, enter your name and phone number, choose a quantity within the current stock, and submit the order.',
  },
  {
    question: 'Can I order an out-of-stock item?',
    answer: 'Unavailable products cannot be ordered. The stock status is shown on the catalogue and product details pages.',
  },
  {
    question: 'How current is the stock information?',
    answer: 'Product availability is connected to Motobond inventory and refreshes automatically while you browse.',
  },
  {
    question: 'How do I ask about a product?',
    answer: 'Send an enquiry with the product name and your vehicle make and model. The Motobond team can help you with the next steps.',
  },
]

export default function HelpPage() {
  return (
    <>
      <section className="bg-[#F4F6F8] py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
          <SectionHeading
            level="h1"
            eyebrow="Help Centre"
            title="Answers for your automotive shopping"
            description="Find help with product fit, availability, orders and enquiries."
          />
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 lg:grid-cols-[1.2fr_0.8fr] lg:px-10">
          <div>
            <div className="mb-6 flex items-center gap-3">
              <CircleHelp className="text-[#1261A0]" size={25} />
              <h2 className="text-2xl font-semibold text-[#101C2C]">Frequently asked questions</h2>
            </div>
            <div className="divide-y divide-[#DDE6EE] border-y border-[#DDE6EE]">
              {questions.map(({ question, answer }) => (
                <details key={question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 font-bold text-[#263445] marker:content-none">
                    {question}
                    <span className="text-xl font-normal text-[#1261A0] transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-3xl pt-4 text-sm leading-7 text-[#5B6878]">{answer}</p>
                </details>
              ))}
            </div>
          </div>

          <aside className="h-fit bg-[#101C2C] p-7 text-white md:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#87C3E8]">Need more help?</p>
            <h2 className="mt-3 text-2xl font-semibold">Talk to our team.</h2>
            <p className="mt-4 text-sm leading-7 text-[#DDE7F0]">
              Send us your vehicle details and product question. We’ll help you explore the available options.
            </p>
            <div className="mt-6 grid gap-4 border-t border-[#405066] pt-6 text-sm">
              <a href="mailto:sales@motobond.com" className="flex items-center gap-3 text-[#DDE7F0] hover:text-white">
                <Mail size={18} className="text-[#87C3E8]" /> sales@motobond.com
              </a>
              <a href="tel:+910000000000" className="flex items-center gap-3 text-[#DDE7F0] hover:text-white">
                <Phone size={18} className="text-[#87C3E8]" /> +91 00000 00000
              </a>
            </div>
            <Link to="/contact" className="mt-7 inline-flex min-h-11 items-center gap-2 bg-white px-5 text-sm font-bold text-[#003B70] transition-colors hover:bg-[#EAF3FA]">
              Contact support <ArrowRight size={17} />
            </Link>
          </aside>
        </div>
      </section>
    </>
  )
}
