import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Minus,
  Plus,
  Tag,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Reveal, SmartImage } from "../components/Motion";
import { buildWhatsAppUrl } from "../hooks/useStore";

export default function CartPage({
  cart,
  total,
  promo,
  brandInfo,
  onClear,
  onUpdateQuantity,
  onRemove,
  onShowToast,
}) {
  const [promoInput, setPromoInput] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const [promoError, setPromoError] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [copiedOrder, setCopiedOrder] = useState(false);

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  const discount = useMemo(() => {
    if (!appliedCode || !promo?.active) return 0;
    if (appliedCode.toUpperCase() !== promo.code.toUpperCase()) return 0;
    if (count < 2) return 0;
    const expandedPrices = cart.flatMap((item) =>
      Array.from({ length: item.quantity }, () => item.price),
    );
    const minPrice = Math.min(...expandedPrices);
    return Math.round(minPrice * 0.1);
  }, [appliedCode, cart, count, promo]);

  const finalTotal = Math.max(0, total - discount);

  const applyPromo = (event) => {
    event.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) return;
    if (promo?.active && cleaned === promo.code.toUpperCase()) {
      setAppliedCode(promo.code);
      setPromoError("");
    } else {
      setAppliedCode("");
      setPromoError("Такой промокод сейчас не активен.");
    }
  };

  const orderText = useMemo(() => {
    const lines = [
      "Здравствуйте, jumshak.rooms! Хочу оформить заказ:",
      "",
      ...cart.map(
        (item, index) =>
          `${index + 1}. ${item.name} (размер ${item.size}) × ${item.quantity} — ${(item.price * item.quantity).toLocaleString("ru-RU")} сом`,
      ),
      "",
      `Сумма: ${total.toLocaleString("ru-RU")} сом`,
    ];
    if (discount > 0) {
      lines.push(
        `Промокод ${appliedCode}: −${discount.toLocaleString("ru-RU")} сом`,
      );
      lines.push(`Итого со скидкой: ${finalTotal.toLocaleString("ru-RU")} сом`);
    }
    if (customerNote.trim()) {
      lines.push("", `Комментарий: ${customerNote.trim()}`);
    }
    return lines.join("\n");
  }, [appliedCode, cart, customerNote, discount, finalTotal, total]);

  const whatsappHref = buildWhatsAppUrl(brandInfo?.whatsappNumber, orderText);

  const copyOrder = async () => {
    try {
      await navigator.clipboard?.writeText(orderText);
    } catch {
      // Игнорируем ограничения буфера обмена.
    }
    setCopiedOrder(true);
    onShowToast?.("Текст заказа скопирован — отправьте его в Директ");
    setTimeout(() => setCopiedOrder(false), 2200);
  };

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
        <Reveal className="empty-cart">
          Пока здесь тихо.
          <br />
          <Link to="/catalog">Найти свою вещь →</Link>
        </Reveal>
      ) : (
        <div className="checkout-grid">
          <div className="checkout-items">
            {cart.map((item, index) => (
              <Reveal
                as="article"
                key={`${item.id}-${item.size}`}
                delay={index * 55}
              >
                <Link
                  to={`/catalog/${item.id}`}
                  className="checkout-thumb-link"
                >
                  <SmartImage
                    src={item.image}
                    alt={item.name}
                    sizes="160px"
                    fallbackTitle={item.name}
                  />
                </Link>
                <div className="checkout-item-body">
                  <p>
                    {item.category} · размер {item.size}
                  </p>
                  <h2>
                    <Link to={`/catalog/${item.id}`}>{item.name}</Link>
                  </h2>
                  <b>
                    {(item.price * item.quantity).toLocaleString("ru-RU")} сом
                  </b>
                  <div className="quantity-control">
                    <button
                      type="button"
                      aria-label="Уменьшить"
                      onClick={() =>
                        onUpdateQuantity(item.id, item.size, item.quantity - 1)
                      }
                    >
                      <Minus size={13} />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="Увеличить"
                      onClick={() =>
                        onUpdateQuantity(item.id, item.size, item.quantity + 1)
                      }
                    >
                      <Plus size={13} />
                    </button>
                    <button
                      type="button"
                      className="remove-item"
                      aria-label="Удалить"
                      onClick={() => onRemove(item.id, item.size)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <aside className="checkout-summary">
            <p>Ваш заказ</p>
            <div className="summary-row">
              <span>Товары · {count}</span>
              <b>{total.toLocaleString("ru-RU")} сом</b>
            </div>

            {discount > 0 && (
              <div className="summary-row summary-row--discount">
                <span>Промокод {appliedCode}</span>
                <b>−{discount.toLocaleString("ru-RU")} сом</b>
              </div>
            )}

            <div className="summary-row summary-row--total">
              <span>Итого</span>
              <b>{finalTotal.toLocaleString("ru-RU")} сом</b>
            </div>

            {promo?.active && (
              <form className="promo-apply" onSubmit={applyPromo}>
                <div className="promo-apply__row">
                  <Tag size={14} />
                  <input
                    type="text"
                    placeholder={`Промокод (${promo.code})`}
                    value={promoInput}
                    onChange={(event) => {
                      setPromoInput(event.target.value);
                      setPromoError("");
                    }}
                    aria-label="Промокод"
                  />
                  <button type="submit">Применить</button>
                </div>
                {promoError && (
                  <small className="promo-msg promo-msg--err">
                    {promoError}
                  </small>
                )}
                {appliedCode && count < 2 && (
                  <small className="promo-msg">
                    Добавьте ещё одну вещь для скидки −10% на вторую.
                  </small>
                )}
                {appliedCode && discount > 0 && (
                  <small className="promo-msg promo-msg--ok">
                    <Check size={12} /> Скидка по промокоду учтена
                  </small>
                )}
              </form>
            )}

            <label className="checkout-note">
              <span>Имя, город или пожелание</span>
              <input
                type="text"
                placeholder="Например: Айжан, Бишкек"
                value={customerNote}
                onChange={(event) => setCustomerNote(event.target.value)}
              />
            </label>

            <button
              type="button"
              className="button button--dark"
              onClick={copyOrder}
            >
              {copiedOrder ? (
                <>
                  Заказ скопирован <Check size={16} />
                </>
              ) : (
                <>
                  Скопировать текст заказа <Copy size={16} />
                </>
              )}
            </button>

            <a
              className="button summary-secondary-btn"
              href={
                whatsappHref ||
                brandInfo?.instagramUrl ||
                "https://www.instagram.com/jumshak.rooms/"
              }
              target="_blank"
              rel="noreferrer"
            >
              {whatsappHref
                ? "Отправить в WhatsApp"
                : "Открыть Instagram Direct"}{" "}
              <ArrowUpRight size={16} />
            </a>

            <button type="button" className="clear-cart" onClick={onClear}>
              <Trash2 size={14} /> Очистить корзину
            </button>
          </aside>
        </div>
      )}
    </section>
  );
}
