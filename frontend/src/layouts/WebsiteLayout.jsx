import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import WebsiteNavbar from '../components/website/WebsiteNavbar.jsx'
import WebsiteFooter from '../components/website/WebsiteFooter.jsx'

export default function WebsiteLayout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-screen bg-white">
      <WebsiteNavbar />
      <main key={pathname} className="website-page-enter">
        <Outlet />
      </main>
      <WebsiteFooter />
    </div>
  )
}
// jfkgjguyguoygokhg