import Shop from "../components/Shop";

export default function CatalogPage({
  products,
  onAdd,
  favorites,
  onToggleFavorite,
}) {
  return (
    <section className="catalog-page">
      <div className="catalog-page__mast">
        <p className="eyebrow">коллекция jumshak</p>
        <h1>
          Выбирайте <i>мягкое.</i>
        </h1>
        <p>Небольшие поставки вещей, которые хочется носить часто и долго.</p>
      </div>
      <Shop
        products={products}
        onAdd={onAdd}
        favorites={favorites}
        onToggleFavorite={onToggleFavorite}
        standalone
      />
    </section>
  );
}
