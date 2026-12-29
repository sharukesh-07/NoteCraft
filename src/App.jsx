import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import NotebookCustomizer from './pages/NotebookCustomizer'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'
import OrderTracking from './pages/OrderTracking'
import MyOrders from './pages/MyOrders'
import Categories from './pages/Categories'
import Account from './pages/Account'
import Wishlist from './pages/Wishlist'
import { AppProvider, useApp } from './context/AppContext'
import { AuthProvider } from './context/AuthContext'

// Admin Panel Components
import AdminRoute from './pages/admin/AdminRoute'
import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminProducts from './pages/admin/AdminProducts'
import AdminOrders from './pages/admin/AdminOrders'
import AdminPricing from './pages/admin/AdminPricing'
import AdminStock from './pages/admin/AdminStock'

function StoreLayout() {
  const { wishlistCount, cartCount } = useApp()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar cartCount={cartCount} wishlistCount={wishlistCount} />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/"                element={<Home />} />
          <Route path="/shop"            element={<Shop />} />
          <Route path="/categories"      element={<Categories />} />
          <Route path="/product/:id"           element={<ProductDetail />} />
          <Route path="/product/:id/customize" element={<NotebookCustomizer />} />
          <Route path="/cart"            element={<Cart />} />
          <Route path="/checkout"        element={<Checkout />} />
          <Route path="/order-success"   element={<OrderSuccess />} />
          <Route path="/my-orders"       element={<MyOrders />} />
          <Route path="/account/orders"  element={<MyOrders />} />
          <Route path="/account/orders/:orderId" element={<OrderTracking />} />
          <Route path="/orders/:orderId" element={<OrderTracking />} />
          <Route path="/order/:orderId"  element={<OrderTracking />} />
          <Route path="/account"         element={<Account />} />
          <Route path="/wishlist"        element={<Wishlist />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* ── Protected Admin Routes ── */}
            <Route element={<AdminRoute />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/products" element={<AdminProducts />} />
                <Route path="/admin/orders" element={<AdminOrders />} />
                <Route path="/admin/pricing" element={<AdminPricing />} />
                <Route path="/admin/stock" element={<AdminStock />} />
              </Route>
            </Route>

            {/* ── Customer Storefront Routes ── */}
            <Route path="/*" element={<StoreLayout />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </AppProvider>
  )
}

export default App

