import { Camera, Globe, Mail, MapPin, Phone, Share2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { productCategories } from '../../data/productCategories.js'

const currentYear = new Date().getFullYear()

export default function WebsiteFooter() {
  return (
    <footer className="bg-[#101C2C] text-white">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 md:grid-cols-2 lg:grid-cols-4 lg:px-10">
        <div>
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center border-2 border-white text-sm font-black">MI</span>
            <div>
              <p className="font-black">MOTOBOND</p>
              <p className="mt-1 text-[10px] font-bold tracking-[0.24em] text-[#AFC6D8]">INDUSTRIES</p>
            </div>
          </div>
          <p className="max-w-xs text-sm leading-7 text-[#C7D2DE]">
            Car accessories, automotive parts and care products for every journey.
          </p>
          <a href="https://www.pexels.com/" target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-[#AFC0CF] hover:text-white">
            Automotive photography via Pexels
          </a>
        </div>

        <div>
          <h3 className="mb-5 text-sm font-bold">Quick Navigation</h3>
          <div className="grid gap-3 text-sm text-[#C7D2DE]">
            <Link className="hover:text-white" to="/about">About Us</Link>
            <Link className="hover:text-white" to="/products">Products</Link>
            <Link className="hover:text-white" to="/cart">Cart</Link>
            <Link className="hover:text-white" to="/track-order">Track Order</Link>
            <Link className="hover:text-white" to="/industries">Categories</Link>
            <Link className="hover:text-white" to="/capabilities">Shopping with us</Link>
            <Link className="hover:text-white" to="/help">Help Centre</Link>
          </div>
        </div>

        <div>
          <h3 className="mb-5 text-sm font-bold">Product Categories</h3>
          <div className="grid gap-3 text-sm text-[#C7D2DE]">
            {productCategories.slice(0, 5).map((category) => (
              <Link key={category} className="hover:text-white" to={`/products?category=${encodeURIComponent(category)}`}>
                {category}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-5 text-sm font-bold">Contact</h3>
          <div className="grid gap-4 text-sm text-[#C7D2DE]">
            <p className="flex gap-3"><MapPin className="shrink-0" size={18} /> Motobond Industries, India</p>
            <p className="flex gap-3"><Phone className="shrink-0" size={18} /> +91 00000 00000</p>
            <p className="flex gap-3"><Mail className="shrink-0" size={18} /> sales@motobond.com</p>
            <div className="flex gap-3 pt-2">
              {[Globe, Share2, Camera].map((Icon, index) => (
                <span key={index} className="grid h-9 w-9 place-items-center border border-[#405066] text-[#C7D2DE]">
                  <Icon size={16} />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-[#29384B]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-5 py-5 text-xs text-[#AFC0CF] sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <p>© {currentYear} Motobond Industries. All rights reserved.</p>
          <p>Automotive Parts and Accessories</p>
        </div>
      </div>
    </footer>
  )
}
