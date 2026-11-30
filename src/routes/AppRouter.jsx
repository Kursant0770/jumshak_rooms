import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useStore } from '../hooks/useStore'
import AdminGate from '../components/AdminGate'
import Admin from '../components/Admin'
import StoreLayout from '../layout/StoreLayout'
import HomePage from '../containers/HomePage'
import CatalogPage from '../containers/CatalogPage'
import ProductPage from '../containers/ProductPage'
import CartPage from '../containers/CartPage'

export default function AppRouter() {
  const store = useStore()
  return <BrowserRouter>
    <Routes>
      <Route element={<StoreLayout cartCount={store.cart.length}/>}> 
        <Route path="/" element={<HomePage products={store.products} promo={store.promo} onAdd={store.addToCart}/>}/>
        <Route path="/catalog" element={<CatalogPage products={store.products} onAdd={store.addToCart}/>}/>
        <Route path="/catalog/:productId" element={<ProductPage products={store.products} onAdd={store.addToCart}/>}/>
        <Route path="/cart" element={<CartPage cart={store.cart} total={store.cartTotal} onClear={store.clearCart}/>}/>
      </Route>
      <Route path="/admin" element={<AdminGate><Admin {...store}/></AdminGate>}/>
      <Route path="/admin.html" element={<Navigate to="/admin" replace/>}/>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
  </BrowserRouter>
}
