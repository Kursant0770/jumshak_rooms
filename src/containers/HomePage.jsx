import Hero from "../components/Hero";
import Promo from "../components/Promo";
import Shop, { BrandStory, Delivery } from "../components/Shop";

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
    <>
      <Hero />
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
    </>
  );
}
