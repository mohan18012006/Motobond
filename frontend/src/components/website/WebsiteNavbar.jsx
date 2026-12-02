import { useState } from 'react'
import { Menu, ShoppingCart, X } from 'lucide-react'
import { NavLink, Link } from 'react-router-dom'
import { useCart } from '../../context/useCart.js'

const links = [
  ['Home', '/'],
  ['About', '/about'],
  ['Products', '/products'],
  ['Track order', '/track-order'],
  ['Categories', '/industries'],
  ['Shopping with us', '/capabilities'],
  ['Contact', '/contact'],
  ['Help', '/help'],
]

export default function WebsiteNavbar() {
  const [open, setOpen] = useState(false)
  const { itemCount } = useCart()

  return (
    <header className="sticky top-0 z-50 border-b border-[#DDE6EE] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-5 lg:px-10">
        <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-3" aria-label="Motobond Industries home">
          <span className="grid h-11 w-11 place-items-center border-2 border-[#003B70] text-sm font-black tracking-tight text-[#003B70]">
            MI
          </span>
          <span>
            <span className="block text-base font-black leading-none text-[#003B70]">MOTOBOND</span>
            <span className="mt-1 block text-[10px] font-bold tracking-[0.24em] text-[#5B6878]">INDUSTRIES</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 xl:flex" aria-label="Primary navigation">
          {links.map(([label, path]) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className={({ isActive }) => `nav-link text-[13px] font-bold text-[#263445] ${isActive ? 'active text-[#003B70]' : ''}`}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <Link
          to="/cart"
          className="hidden min-h-11 items-center justify-center gap-2 rounded-sm bg-[#003B70] px-5 text-sm font-bold text-white transition-colors hover:bg-[#1261A0] xl:inline-flex"
        >
          <ShoppingCart size={17} /> Cart ({itemCount})
        </Link>

        <button
          type="button"
          className="grid h-11 w-11 place-items-center text-[#101C2C] xl:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-controls="mobile-primary-navigation"
          aria-expanded={open}
          aria-label={open ? 'Close navigation' : 'Open navigation'}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <nav id="mobile-primary-navigation" className="border-t border-[#E3EAF0] bg-white px-5 py-5 xl:hidden" aria-label="Mobile navigation">
          <div className="mx-auto flex max-w-[1440px] flex-col">
            {links.map(([label, path]) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) => `nav-link mobile-nav-link border-b border-[#EDF1F4] py-3 text-sm font-bold ${isActive ? 'active text-[#1261A0]' : 'text-[#263445]'}`}
              >
                {label}
              </NavLink>
            ))}
            <Link to="/cart" onClick={() => setOpen(false)} className="mt-4 grid min-h-12 place-items-center rounded-sm bg-[#003B70] text-sm font-bold text-white">
              Cart ({itemCount})
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}
