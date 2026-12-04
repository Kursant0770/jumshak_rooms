import { ArrowLeft, Minus, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

export default function CartPage({
  cart,
  total,
  onClear,
  onUpdateQuantity,
  onRemove,
}) {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <section className="cart-page shell">
      <Link className="back-link" to="/catalog">
        <ArrowLeft size={16} /> Продолжить покупки
      </Link>
      <div className="cart-page__head">
        <p className="eyebrow">ваш выбор</p>
        <h1>
          Корзина <i>♡</i>
        </h1>
      </div>
      {cart.length === 0 ? (
        <div className="empty-cart">
          Пока здесь тихо.
          <br />
          <Link to="/catalog">Найти свою вещь →</Link>
        </div>
      ) : (
        <div className="checkout-grid">
          <div className="checkout-items">
            {cart.map((item) => (
              <article key={`${item.id}-${item.size}`}>
                <img src={item.image} alt="" />
                <div>
                  <p>
                    {item.category} · размер {item.size}
                  </p>
                  <h2>{item.name}</h2>
                  <b>
                    {(item.price * item.quantity).toLocaleString("ru-RU")} сом
                  </b>
                  <div className="quantity-control">
                    <button
                      aria-label="Уменьшить"
                      onClick={() =>
                        onUpdateQuantity(item.id, item.size, item.quantity - 1)
                      }
                    >
                      <Minus size={13} />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      aria-label="Увеличить"
                      onClick={() =>
                        onUpdateQuantity(item.id, item.size, item.quantity + 1)
                      }
                    >
                      <Plus size={13} />
                    </button>
                    <button
                      className="remove-item"
                      aria-label="Удалить"
                      onClick={() => onRemove(item.id, item.size)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <aside className="checkout-summary">
            <p>Ваш заказ</p>
            <div>
              <span>Товары · {count}</span>
              <b>{total.toLocaleString("ru-RU")} сом</b>
            </div>
            <a
              className="button button--dark"
              href="https://wa.me/996700000000"
              onClick={onClear}
            >
              Оформить в WhatsApp
            </a>
            <button className="clear-cart" onClick={onClear}>
              <Trash2 size={14} /> Очистить корзину
            </button>
          </aside>
        </div>
      )}
    </section>
  );
}
