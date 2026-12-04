import { ArrowLeft, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";

export default function FavoritesPage({
  products,
  favorites,
  onAdd,
  onToggleFavorite,
}) {
  const saved = products.filter((product) => favorites.includes(product.id));
  return (
    <section className="favorites-page shell">
      <Link className="back-link" to="/catalog">
        <ArrowLeft size={16} /> В каталог
      </Link>
      <div className="cart-page__head">
        <p className="eyebrow">ваши находки</p>
        <h1>
          Избранное <i>♡</i>
        </h1>
      </div>
      {saved.length ? (
        <div className="product-grid favorites-grid">
          {saved.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={onAdd}
              isFavorite
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="empty-cart">
          <Heart size={26} />
          <br />
          Здесь будут вещи, к которым хочется вернуться.
          <br />
          <Link to="/catalog">Перейти в каталог →</Link>
        </div>
      )}
    </section>
  );
}
