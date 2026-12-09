import { Reveal } from "../components/Motion";
import Promo from "../components/Promo";
import Shop from "../components/Shop";
import "./catalog.css";

export default function CatalogPage({
  products,
  promo,
  onAdd,
  favorites,
  onToggleFavorite,
  onShowToast,
}) {
  return (
    <section className="catalog-page">
      <div className="catalog-page__mast">
        <Reveal>
          <p className="eyebrow">коллекция jumshak</p>
          <h1>
            Выбирайте <i>мягкое.</i>
          </h1>
        </Reveal>
        <Reveal delay={100}>
          <p>Небольшие поставки вещей, которые хочется носить часто и долго.</p>
        </Reveal>
      </div>
      <Shop
        products={products}
        onAdd={onAdd}
        favorites={favorites}
        onToggleFavorite={onToggleFavorite}
        standalone
      />
      <Promo promo={promo} onShowToast={onShowToast} />
    </section>
  );
}
