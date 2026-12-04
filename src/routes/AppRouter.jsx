import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useStore } from "../hooks/useStore";
import AdminGate from "../components/AdminGate";
import Admin from "../components/Admin";
import StoreLayout from "../layout/StoreLayout";
import HomePage from "../containers/HomePage";
import CatalogPage from "../containers/CatalogPage";
import ProductPage from "../containers/ProductPage";
import CartPage from "../containers/CartPage";
import FavoritesPage from "../containers/FavoritesPage";

export default function AppRouter() {
  const store = useStore();
  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <StoreLayout
              cartCount={store.cart.reduce(
                (sum, item) => sum + item.quantity,
                0,
              )}
              favoriteCount={store.favorites.length}
            />
          }
        >
          <Route
            path="/"
            element={
              <HomePage
                products={store.products}
                promo={store.promo}
                onAdd={store.addToCart}
                favorites={store.favorites}
                onToggleFavorite={store.toggleFavorite}
              />
            }
          />
          <Route
            path="/catalog"
            element={
              <CatalogPage
                products={store.products}
                onAdd={store.addToCart}
                favorites={store.favorites}
                onToggleFavorite={store.toggleFavorite}
              />
            }
          />
          <Route
            path="/catalog/:productId"
            element={
              <ProductPage products={store.products} onAdd={store.addToCart} />
            }
          />
          <Route
            path="/favorites"
            element={
              <FavoritesPage
                products={store.products}
                favorites={store.favorites}
                onAdd={store.addToCart}
                onToggleFavorite={store.toggleFavorite}
              />
            }
          />
          <Route
            path="/cart"
            element={
              <CartPage
                cart={store.cart}
                total={store.cartTotal}
                onClear={store.clearCart}
                onUpdateQuantity={store.updateQuantity}
                onRemove={store.removeFromCart}
              />
            }
          />
        </Route>
        <Route
          path="/admin"
          element={
            <AdminGate>
              <Admin {...store} />
            </AdminGate>
          }
        />
        <Route path="/admin.html" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
