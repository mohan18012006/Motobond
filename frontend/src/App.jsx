import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import './App.css'
import WebsiteLayout from './layouts/WebsiteLayout.jsx'
import HomePage from './pages/website/HomePage.jsx'
import AboutPage from './pages/website/AboutPage.jsx'
import CapabilitiesPage from './pages/website/CapabilitiesPage.jsx'
import ContactPage from './pages/website/ContactPage.jsx'
import HelpPage from './pages/website/HelpPage.jsx'
import IndustriesPage from './pages/website/IndustriesPage.jsx'
import ProductDetailsPage from './pages/website/ProductDetailsPage.jsx'
import ProductsPage from './pages/website/ProductsPage.jsx'
import EmployeeLayout from './layouts/EmployeeLayout.jsx'
import EmployeeDashboard from './pages/employee/EmployeeDashboard.jsx'
import EmployeeProductsPage from './pages/employee/EmployeeProductsPage.jsx'
import EmployeeOrdersPage from './pages/employee/EmployeeOrdersPage.jsx'
import EmployeeRegisterPage from './pages/employee/EmployeeRegisterPage.jsx'
import EmployeeInventoryPage from './pages/employee/EmployeeInventoryPage.jsx'
import EmployeeStockManagementPage from './pages/employee/EmployeeStockManagementPage.jsx'
import EmployeeProfilePage from './pages/employee/EmployeeProfilePage.jsx'
import CartPage from './pages/website/CartPage.jsx'
import TrackOrderPage from './pages/website/TrackOrderPage.jsx'
import OrderDetailsPage from './pages/website/OrderDetailsPage.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { EmployeeAuthProvider } from './context/EmployeeAuthProvider.jsx'
import { useEmployeeAuth } from './context/useEmployeeAuth.js'
import EmployeeLoginPage from './pages/employee/EmployeeLoginPage.jsx'

function EmployeeAuthGuard() {
  const { employee, loading } = useEmployeeAuth()
  if (loading) return <p className="py-20 text-center text-[#5B6878]">Checking employee session…</p>
  return employee ? <Outlet /> : <Navigate to="/employee/login" replace />
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <EmployeeAuthProvider>
        <CartProvider>
          <Routes>
            <Route path="/employee/login" element={<EmployeeLoginPage />} />
            <Route path="/employee/register" element={<EmployeeRegisterPage />} />
            <Route element={<EmployeeAuthGuard />}>
              <Route path="/employee" element={<EmployeeLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<EmployeeDashboard />} />
                <Route path="products" element={<EmployeeProductsPage />} />
                <Route path="inventory" element={<EmployeeInventoryPage />} />
                <Route path="orders" element={<EmployeeOrdersPage />} />
                <Route path="stock" element={<EmployeeStockManagementPage />} />
                <Route path="profile" element={<EmployeeProfilePage />} />
              </Route>
            </Route>
            <Route element={<WebsiteLayout />}>
              <Route index element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:id" element={<ProductDetailsPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/track-order" element={<TrackOrderPage />} />
              <Route path="/orders/:id" element={<OrderDetailsPage />} />
              <Route path="/industries" element={<IndustriesPage />} />
              <Route path="/capabilities" element={<CapabilitiesPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/help" element={<HelpPage />} />
              <Route path="/order" element={<Navigate to="/products" replace />} />
              <Route path="/customer/orders" element={<Navigate to="/track-order" replace />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </EmployeeAuthProvider>
    </BrowserRouter>
  )
}

export default App
