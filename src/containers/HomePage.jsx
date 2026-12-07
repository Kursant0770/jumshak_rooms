import Hero from "../components/Hero";
import Promo from "../components/Promo";
import Shop, { BrandStory, Delivery } from "../components/Shop";
import Splash from "../components/Splash";
import "./home.css";

export default function HomePage({
  products,
  promo,
  brandInfo,
  onAdd,
  favorites,
  onToggleFavorite,
  onShowToast,
}) {
  return (
    <div className="home">
      <Splash />
      <Hero products={products} />
      <Shop
        products={products}
        onAdd={onAdd}
        favorites={favorites}
        onToggleFavorite={onToggleFavorite}
        compact
      />
      <Promo promo={promo} onShowToast={onShowToast} />
      <BrandStory />
      <Delivery brandInfo={brandInfo} />
    </div>
  );
}
