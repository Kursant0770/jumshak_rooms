import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Minus,
  Plus,
  Tag,
  Trash2,
} from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Reveal, SmartImage } from "../components/Motion";
import { buildWhatsAppUrl } from "../hooks/useStore";
import "./cart.css";

// Отступ закреплённой панели заказа от верха окна из CSS-переменной --sticky-top.
function getStickyTop() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(
    "--sticky-top",
  );
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 28;
}

export default function CartPage({
  lines,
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
  const [copyFailed, setCopyFailed] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const clearTimerRef = useRef(null);
  const summaryRef = useRef(null);
  // Панель заказа закрепляем, только если она целиком помещается в окно:
  // иначе нижние кнопки были бы недоступны.
  const [stickySummary, setStickySummary] = useState(false);
  const hasLines = lines.length > 0;

  useEffect(
    () => () => {
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    },
    [],
  );

  useLayoutEffect(() => {
    const node = summaryRef.current;
    if (!node) return undefined;
    const update = () =>
      setStickySummary(
        node.offsetHeight + getStickyTop() + 24 <= window.innerHeight,
      );
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [hasLines]);

  // В заказ идут только доступные варианты и не больше остатка.
  const orderLines = lines.filter((line) => line.effectiveQuantity > 0);
  const count = orderLines.reduce(
    (sum, line) => sum + line.effectiveQuantity,
    0,
  );
  const hasProblems = lines.some((line) => line.status !== "ok");

  const promoCodes = useMemo(() => {
    if (Array.isArray(promo?.codes) && promo.codes.length) return promo.codes;
    if (promo?.code) {
      return [
        {
          id: "default",
          code: promo.code,
          discountPercent: 10,
          scope: "second",
          active: promo.active !== false,
        },
      ];
    }
    return [];
  }, [promo]);

  const hasAnyActivePromo = promoCodes.some((item) => item.active);

  const matchedPromo = useMemo(() => {
    if (!appliedCode) return null;
    const upper = appliedCode.toUpperCase();
    return (
      promoCodes.find(
        (item) => item.active && item.code.toUpperCase() === upper,
      ) || null
    );
  }, [appliedCode, promoCodes]);

  const discount = useMemo(() => {
    if (!matchedPromo) return 0;
    const rate = Math.min(90, Math.max(1, Number(matchedPromo.discountPercent) || 10)) / 100;
    if (matchedPromo.scope === "all") {
      return Math.round(total * rate);
    }
    if (count < 2) return 0;
    const expandedPrices = orderLines.flatMap((line) =>
      Array.from({ length: line.effectiveQuantity }, () => line.price),
    );
    const minPrice = Math.min(...expandedPrices);
    return Math.round(minPrice * rate);
  }, [matchedPromo, orderLines, count, total]);

  const finalTotal = Math.max(0, total - discount);

  const applyPromo = (event) => {
    event.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) return;
    const found = promoCodes.find(
      (item) => item.active && item.code.toUpperCase() === cleaned,
    );
    if (found) {
      setAppliedCode(found.code);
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
      ...orderLines.map(
        (line, index) =>
          `${index + 1}. ${line.name} (${line.showColor ? `цвет ${line.colorName}, ` : ""}размер ${line.size}) × ${line.effectiveQuantity} — ${(line.price * line.effectiveQuantity).toLocaleString("ru-RU")} сом`,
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
  }, [appliedCode, orderLines, customerNote, discount, finalTotal, total]);

  const whatsappHref = buildWhatsAppUrl(brandInfo?.whatsappNumber, orderText);

  const copyOrder = async () => {
    try {
      if (!navigator.clipboard) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(orderText);
    } catch {
      // Буфер обмена недоступен (HTTP, старый браузер) — честно говорим об
      // этом и показываем текст для ручного копирования.
      setCopyFailed(true);
      onShowToast?.("Не удалось скопировать — скопируйте текст заказа вручную");
      return;
    }
    setCopyFailed(false);
    setCopiedOrder(true);
    onShowToast?.("Текст заказа скопирован — отправьте его в Директ");
    setTimeout(() => setCopiedOrder(false), 2200);
  };

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      clearTimerRef.current = setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    setConfirmClear(false);
    onClear();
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
      {lines.length === 0 ? (
        <Reveal className="empty-cart">
          Пока здесь тихо.
          <br />
          <Link to="/catalog">Найти свою вещь <ArrowRight size={14} aria-hidden="true" /></Link>
        </Reveal>
      ) : (
        <div className="checkout-grid">
          <div className="checkout-items">
            {lines.map((line, index) => (
              <Reveal
                as="article"
                key={line.key}
                delay={index * 55}
                className={
                  line.status === "unavailable" ? "is-unavailable" : undefined
                }
              >
                <Link
                  to={`/catalog/${line.productId}`}
                  className="checkout-thumb-link"
                >
                  <SmartImage
                    src={line.image}
                    alt={line.name}
                    sizes="160px"
                    fallbackTitle={line.name}
                  />
                </Link>
                <div className="checkout-item-body">
                  <div className="checkout-item__info">
                    <p className="checkout-item__category">{line.category}</p>
                    <h2>
                      <Link to={`/catalog/${line.productId}`}>{line.name}</Link>
                    </h2>
                    <p className="checkout-item__meta">
                      {line.showColor && line.colorName && (
                        <span>Цвет: {line.colorName}</span>
                      )}
                      <span>Размер: {line.size}</span>
                    </p>
                  </div>
                  {line.status === "unavailable" ? (
                    <p className="checkout-item__price checkout-item__price--off">
                      <del>{line.price.toLocaleString("ru-RU")} сом</del>
                    </p>
                  ) : (
                    <p
                      className={
                        line.oldPrice
                          ? "checkout-item__price checkout-item__price--sale"
                          : "checkout-item__price"
                      }
                    >
                      <b>
                        {(line.price * line.effectiveQuantity).toLocaleString(
                          "ru-RU",
                        )}{" "}
                        сом
                      </b>
                      {line.oldPrice && (
                        <del>
                          {(
                            line.oldPrice * line.effectiveQuantity
                          ).toLocaleString("ru-RU")}{" "}
                          сом
                        </del>
                      )}
                      {line.effectiveQuantity > 1 && (
                        <small>
                          {line.price.toLocaleString("ru-RU")} сом ×{" "}
                          {line.effectiveQuantity}
                        </small>
                      )}
                    </p>
                  )}
                  {line.status === "unavailable" && (
                    <small className="line-warning line-warning--out">
                      Этого варианта больше нет в наличии — он не попадёт в
                      заказ
                    </small>
                  )}
                  {line.status === "limited" && (
                    <small className="line-warning line-warning--limited">
                      В наличии только {line.maxQuantity} шт. — в заказ попадёт{" "}
                      {line.maxQuantity}
                    </small>
                  )}
                  <div className="quantity-control">
                    <button
                      type="button"
                      aria-label={`Уменьшить количество: ${line.name}`}
                      onClick={() =>
                        onUpdateQuantity(line.key, line.quantity - 1)
                      }
                    >
                      <Minus size={14} />
                    </button>
                    <span aria-label="Количество">{line.quantity}</span>
                    <button
                      type="button"
                      aria-label={`Увеличить количество: ${line.name}`}
                      disabled={
                        line.maxQuantity !== null &&
                        line.quantity >= line.maxQuantity
                      }
                      onClick={() =>
                        onUpdateQuantity(line.key, line.quantity + 1)
                      }
                    >
                      <Plus size={14} />
                    </button>
                    <button
                      type="button"
                      className="remove-item"
                      aria-label={`Удалить из корзины: ${line.name}`}
                      onClick={() => onRemove(line.key)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <aside
            ref={summaryRef}
            className={
              stickySummary
                ? "checkout-summary checkout-summary--sticky"
                : "checkout-summary"
            }
          >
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

            <p className="checkout-delivery-note">
              Условия и стоимость доставки зависят от региона.{" "}
              <Link to="/delivery">Подробнее о доставке</Link>
              <br />
              Отправка заказов — только после полной оплаты.
            </p>

            {hasAnyActivePromo && (
              <form className="promo-apply" onSubmit={applyPromo}>
                <div className="promo-apply__row">
                  <Tag size={14} />
                  <input
                    type="text"
                    placeholder="Промокод"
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
                {matchedPromo && matchedPromo.scope !== "all" && count < 2 && (
                  <small className="promo-msg">
                    Добавьте ещё одну вещь для скидки −{matchedPromo.discountPercent}% на вторую.
                  </small>
                )}
                {matchedPromo && discount > 0 && (
                  <small className="promo-msg promo-msg--ok">
                    <Check size={12} /> Скидка −{matchedPromo.discountPercent}% по промокоду учтена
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

            {hasProblems && (
              <small className="promo-msg promo-msg--err">
                Часть вещей недоступна или ограничена остатком — проверьте
                список.
              </small>
            )}

            <a
              className="button button--dark"
              href={
                orderLines.length > 0
                  ? whatsappHref ||
                    brandInfo?.instagramUrl ||
                    "https://www.instagram.com/jumshak.rooms/"
                  : undefined
              }
              target="_blank"
              rel="noreferrer"
              aria-disabled={orderLines.length === 0 || undefined}
              onClick={(event) => {
                if (orderLines.length === 0) event.preventDefault();
              }}
            >
              {whatsappHref
                ? "Оформить в WhatsApp"
                : "Открыть Instagram Direct"}{" "}
              <ArrowUpRight size={16} />
            </a>

            <button
              type="button"
              className="button summary-secondary-btn"
              onClick={copyOrder}
              disabled={orderLines.length === 0}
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

            {copyFailed && (
              <textarea
                className="order-text-fallback"
                readOnly
                value={orderText}
                aria-label="Текст заказа"
                onFocus={(event) => event.target.select()}
              />
            )}

            <button
              type="button"
              className={confirmClear ? "clear-cart is-confirming" : "clear-cart"}
              onClick={handleClear}
            >
              <Trash2 size={14} />{" "}
              {confirmClear ? "Нажмите ещё раз, чтобы очистить" : "Очистить корзину"}
            </button>
          </aside>
        </div>
      )}
    </section>
  );
}
