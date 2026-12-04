import { ArrowLeft, Heart, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal } from "../components/Motion";
import ProductCard from "../components/ProductCard";

export default function FavoritesPage({
  products,
  favorites,
  onAdd,
  onToggleFavorite,
}) {
  const saved = products.filter((product) => favorites.includes(product.id));
  const addAll = () => {
    saved.forEach((product) => onAdd(product));
  };

  return (
    <section className="favorites-page shell">
      <Link className="back-link" to="/catalog">
        <ArrowLeft size={16} /> В каталог
      </Link>
      <div className="cart-page__head favorites-head">
        <div>
          <p className="eyebrow">ваши находки</p>
          <h1>
            Избранное <i>♡</i>
          </h1>
        </div>
        {saved.length > 1 && (
          <button
            type="button"
            className="button button--dark"
            onClick={addAll}
          >
            Всё в корзину <ShoppingBag size={16} />
          </button>
        )}
      </div>
      {saved.length ? (
        <div className="product-grid favorites-grid">
          {saved.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              index={index}
              onAdd={onAdd}
              isFavorite
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      ) : (
        <Reveal className="empty-cart">
          <Heart size={26} />
          <br />
          Здесь будут вещи, к которым хочется вернуться.
          <br />
          <Link to="/catalog">Перейти в каталог →</Link>
        </Reveal>
      )}
    </section>
  );
}
