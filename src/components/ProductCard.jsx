import { Check, Heart, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SmartImage } from "./Motion";

export default function ProductCard({
  product,
  onAdd,
  isFavorite,
  onToggleFavorite,
  index = 0,
}) {
  const [added, setAdded] = useState(false);
  const timerRef = useRef(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const handleQuickAdd = () => {
    onAdd(product);
    setAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article
      className="product-card"
      style={{ "--stagger": `${Math.min(index, 7) * 65}ms` }}
    >
      <div className="product-image">
        <Link to={`/catalog/${product.id}`} aria-label={product.name}>
          <SmartImage
            src={product.image}
            alt={product.name}
            fallbackTitle={product.name}
          />
        </Link>
        {product.badge && (
          <span className="product-badge">{product.badge}</span>
        )}
        <button
          type="button"
          className={
            isFavorite ? "heart-button heart-button--active" : "heart-button"
          }
          onClick={() => onToggleFavorite(product.id)}
          aria-label={isFavorite ? "Убрать из избранного" : "В избранное"}
          aria-pressed={isFavorite}
        >
          <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          className={added ? "quick-add quick-add--done" : "quick-add"}
          onClick={handleQuickAdd}
          aria-label={`Добавить ${product.name} в корзину`}
        >
          {added ? <Check size={18} /> : <Plus size={20} />}
        </button>
      </div>
      <div className="product-info">
        <p>
          {product.category} · {product.color}
        </p>
        <h3>
          <Link to={`/catalog/${product.id}`}>{product.name}</Link>
        </h3>
        <div className="product-price-line">
          <b>{product.price.toLocaleString("ru-RU")} сом</b>
          {product.oldPrice && (
            <del>{product.oldPrice.toLocaleString("ru-RU")} сом</del>
          )}
        </div>
      </div>
    </article>
  );
}
