import { ArrowLeft, Check, ShoppingBag } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useState } from "react";

export default function ProductPage({ products, onAdd }) {
  const [size, setSize] = useState("M");
  const { productId } = useParams();
  const product = products.find((item) => item.id === productId);
  if (!product)
    return (
      <section className="empty-page">
        <h1>Эта вещь уже нашла свой дом.</h1>
        <Link className="text-link" to="/catalog">
          Вернуться в каталог
        </Link>
      </section>
    );
  return (
    <section className="product-page shell">
      <Link className="back-link" to="/catalog">
        <ArrowLeft size={16} /> В каталог
      </Link>
      <div className="product-view">
        <div className="product-view__photo">
          <img src={product.image} alt={product.name} />
          <span>{product.badge || "jumshak rooms"}</span>
        </div>
        <article className="product-view__info">
          <p className="eyebrow">
            {product.category} · {product.color}
          </p>
          <h1>{product.name}</h1>
          <div className="product-price">
            <b>{product.price.toLocaleString("ru-RU")} сом</b>
            {product.oldPrice && (
              <del>{product.oldPrice.toLocaleString("ru-RU")} сом</del>
            )}
          </div>
          <p>{product.description}</p>
          <div className="size-row">
            <span>Выберите размер</span>
            <div>
              {["S", "M", "L"].map((item) => (
                <button
                  key={item}
                  className={
                    size === item
                      ? "size-button size-button--active"
                      : "size-button"
                  }
                  onClick={() => setSize(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <button
            className="button button--dark product-buy"
            onClick={() => onAdd(product, size)}
          >
            В корзину <ShoppingBag size={17} />
          </button>
          <div className="product-care">
            <span>
              <Check size={16} /> бережно упакуем
            </span>
            <span>
              <Check size={16} /> подскажем с размером
            </span>
          </div>
        </article>
      </div>
    </section>
  );
}
