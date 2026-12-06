import { ArrowLeft, ArrowRight, Heart, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal } from "../components/Motion";
import ProductCard from "../components/ProductCard";
import { needsSelection, productStatus } from "../lib/product";

export default function FavoritesPage({
  products,
  favorites,
  onAdd,
  onToggleFavorite,
  onShowToast,
}) {
  const saved = products.filter((product) => favorites.includes(product.id));
  // Сразу добавить можно только вещи без выбора (один цвет и один размер)
  // и в наличии. Для остальных нужно выбрать вариант в карточке.
  const ready = saved.filter(
    (product) => !needsSelection(product) && productStatus(product, 0) !== "out",
  );
  const pending = saved.length - ready.length;
  const addAll = () => {
    const addedCount = ready.filter((product) =>
      onAdd(product, {}, { silent: true }),
    ).length;
    const parts = [];
    if (addedCount) parts.push(`Добавили в корзину: ${addedCount}`);
    if (pending) {
      parts.push(`ещё ${pending} — выберите размер или цвет в карточке`);
    }
    onShowToast?.(
      parts.join("; ") || "Эти вещи уже в корзине или закончились",
      addedCount ? "Корзина" : undefined,
      addedCount ? "/cart" : undefined,
    );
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
        {ready.length > 0 && saved.length > 1 && (
          <button
            type="button"
            className="button button--dark"
            onClick={addAll}
          >
            {pending ? "Добавить готовые к заказу" : "Всё в корзину"}{" "}
            <ShoppingBag size={16} />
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
          <Link to="/catalog">Перейти в каталог <ArrowRight size={14} aria-hidden="true" /></Link>
        </Reveal>
      )}
    </section>
  );
}
