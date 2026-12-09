import { useEffect } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { useStore } from "../hooks/useStore";
import { SettingsContext } from "../hooks/settingsContext";
import AdminGate from "../components/AdminGate";
import Admin from "../components/Admin";
import StoreLayout from "../layout/StoreLayout";
import HomePage from "../containers/HomePage";
import CatalogPage from "../containers/CatalogPage";
import ProductPage from "../containers/ProductPage";
import CartPage from "../containers/CartPage";
import FavoritesPage from "../containers/FavoritesPage";
import AboutPage from "../containers/AboutPage";
import DeliveryPage from "../containers/DeliveryPage";
import ContactsPage from "../containers/ContactsPage";

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      const scrollToTarget = () => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };
      const frame = requestAnimationFrame(() => setTimeout(scrollToTarget, 60));
      return () => cancelAnimationFrame(frame);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    return undefined;
  }, [pathname, hash]);

  return null;
}

export default function AppRouter() {
  const store = useStore();
  return (
    <SettingsContext.Provider value={store.settings}>
    <BrowserRouter>
      <ScrollManager />
      <Routes>
        <Route
          element={
            <StoreLayout
              cartCount={store.cartCount}
              favoriteCount={store.favoriteCount}
              brandInfo={store.brandInfo}
              toast={store.toast}
              onDismissToast={store.dismissToast}
            />
          }
        >
          <Route
            path="/"
            element={
              <HomePage
                products={store.products}
                promo={store.promo}
                brandInfo={store.brandInfo}
                onAdd={store.addToCart}
                favorites={store.favorites}
                onToggleFavorite={store.toggleFavorite}
                onShowToast={store.showToast}
              />
            }
          />
          <Route
            path="/catalog"
            element={
              <CatalogPage
                products={store.products}
                promo={store.promo}
                onAdd={store.addToCart}
                favorites={store.favorites}
                onToggleFavorite={store.toggleFavorite}
                onShowToast={store.showToast}
              />
            }
          />
          <Route
            path="/catalog/:productId"
            element={
              <ProductPage
                products={store.products}
                brandInfo={store.brandInfo}
                onAdd={store.addToCart}
                cart={store.cart}
                favorites={store.favorites}
                onToggleFavorite={store.toggleFavorite}
              />
            }
          />
          <Route
            path="/about"
            element={<AboutPage brandInfo={store.brandInfo} />}
          />
          <Route
            path="/delivery"
            element={<DeliveryPage brandInfo={store.brandInfo} />}
          />
          <Route
            path="/contacts"
            element={
              <ContactsPage
                brandInfo={store.brandInfo}
                onShowToast={store.showToast}
              />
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
                onShowToast={store.showToast}
              />
            }
          />
          <Route
            path="/cart"
            element={
              <CartPage
                lines={store.cartLines}
                total={store.cartTotal}
                promo={store.promo}
                brandInfo={store.brandInfo}
                onClear={store.clearCart}
                onUpdateQuantity={store.updateQuantity}
                onRemove={store.removeFromCart}
                onShowToast={store.showToast}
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
    </SettingsContext.Provider>
  );
}
