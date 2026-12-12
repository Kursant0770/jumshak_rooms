import Promo from "../components/Promo";
import Shop from "../components/Shop";
import "./catalog.css";

export default function CatalogPage({
  products,
  promo,
  onAdd,
  favorites,
  onToggleFavorite,
}) {
  return (
    <section className="catalog-page">
      <h1 className="catalog-page__title">Каталог</h1>
      <Shop
        products={products}
        onAdd={onAdd}
        favorites={favorites}
        onToggleFavorite={onToggleFavorite}
        standalone
      />
      <Promo promo={promo} />
    </section>
  );
}
