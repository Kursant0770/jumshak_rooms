import Hero from "../components/Hero";
import Promo from "../components/Promo";
import Shop, { BrandStory, Delivery } from "../components/Shop";

export default function HomePage({
  products,
  promo,
  onAdd,
  favorites,
  onToggleFavorite,
}) {
  return (
    <>
      <Hero />
      <Shop
        products={products.slice(0, 3)}
        onAdd={onAdd}
        favorites={favorites}
        onToggleFavorite={onToggleFavorite}
        compact
      />
      <Promo promo={promo} />
      <BrandStory />
      <Delivery />
    </>
  );
}
