import { Boxes, ClipboardList, LayoutDashboard, LogOut, PackageCheck, UserRound } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEmployeeAuth } from '../context/useEmployeeAuth.js'

const navigation = [
  { label: 'Dashboard', path: '/employee/dashboard', Icon: LayoutDashboard, end: true },
  { label: 'Products', path: '/employee/products', Icon: Boxes },
  { label: 'Inventory', path: '/employee/inventory', Icon: PackageCheck },
  { label: 'Customer orders', path: '/employee/orders', Icon: ClipboardList },
  { label: 'Stock management', path: '/employee/stock', Icon: Boxes },
  { label: 'Profile', path: '/employee/profile', Icon: UserRound },
]

export default function EmployeeLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { logout } = useEmployeeAuth()
  const title = pathname.endsWith('/products')
    ? 'Product management'
    : pathname.endsWith('/orders')
      ? 'Customer orders'
      : pathname.endsWith('/inventory')
        ? 'Inventory'
        : pathname.endsWith('/stock')
          ? 'Stock management'
          : pathname.endsWith('/profile')
            ? 'Employee profile'
            : 'Overview'

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-[#263445]">
      <header className="flex min-h-16 items-center justify-between gap-4 border-b border-[#DDE6EE] bg-white px-5 lg:px-8">
        <Link to="/employee/dashboard" className="font-black tracking-wide text-[#003B70]">MOTOBOND <span className="font-medium text-[#5B6878]">/ EMPLOYEE</span></Link>
        <Link to="/" className="text-sm font-bold text-[#1261A0] hover:underline">View customer website</Link>
      </header>
      <div className="mx-auto grid min-h-[calc(100vh-64px)] max-w-[1600px] lg:grid-cols-[240px_1fr]">
        <aside className="border-b border-[#DDE6EE] bg-white p-3 lg:border-b-0 lg:border-r lg:p-5">
          <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Employee navigation">
            {navigation.map(({ label, path, Icon, end }) => (
              <NavLink
                key={path}
                to={path}
                end={end}
                className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-md px-4 py-3 text-sm font-bold transition-colors ${isActive ? 'bg-[#EAF3FA] text-[#003B70]' : 'text-[#5B6878] hover:bg-[#F4F6F8]'}`}
              >
                <Icon size={19} /> {label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => {
                logout()
                navigate('/employee/login', { replace: true })
              }}
              className="flex shrink-0 items-center gap-3 rounded-md px-4 py-3 text-left text-sm font-bold text-[#5B6878] transition-colors hover:bg-[#F4F6F8]"
            >
              <LogOut size={19} /> Logout
            </button>
          </nav>
        </aside>
        <main className="min-w-0 p-5 md:p-8">
          <div className="mb-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#1261A0]">Motobond Industries</p>
            <h1 className="mt-2 text-3xl font-semibold text-[#101C2C]">{title}</h1>
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
