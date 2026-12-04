import { Heart, Plus } from "lucide-react";
import { Link } from "react-router-dom";

export default function ProductCard({
  product,
  onAdd,
  isFavorite,
  onToggleFavorite,
}) {
  return (
    <article className="product-card">
      <div className="product-image">
        <Link to={`/catalog/${product.id}`}>
          <img src={product.image} alt={product.name} />
        </Link>
        {product.badge && (
          <span className="product-badge">{product.badge}</span>
        )}
        <button
          className={
            isFavorite ? "heart-button heart-button--active" : "heart-button"
          }
          onClick={() => onToggleFavorite(product.id)}
          aria-label={isFavorite ? "Убрать из избранного" : "В избранное"}
        >
          <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
        </button>
        <button
          className="quick-add"
          onClick={() => onAdd(product)}
          aria-label="Добавить"
        >
          <Plus size={20} />
        </button>
      </div>
      <div className="product-info">
        <p>
          {product.category} · {product.color}
        </p>
        <h3>
          <Link to={`/catalog/${product.id}`}>{product.name}</Link>
        </h3>
        <div>
          <b>{product.price.toLocaleString("ru-RU")} сом</b>
          {product.oldPrice && (
            <del>{product.oldPrice.toLocaleString("ru-RU")} сом</del>
          )}
        </div>
      </div>
    </article>
  );
}
