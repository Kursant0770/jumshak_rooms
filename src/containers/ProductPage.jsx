import {
  ArrowLeft,
  ArrowUpRight,
  Camera,
  Check,
  Heart,
  Ruler,
  ShoppingBag,
} from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Reveal, SmartImage } from "../components/Motion";
import ProductCard from "../components/ProductCard";
import VariantSelector from "../components/VariantSelector";
import { buildWhatsAppUrl } from "../hooks/useStore";
import {
  STOCK_LABELS,
  getDefaultSelection,
  getGallery,
  getStock,
  productStatus,
  stockStatus,
} from "../lib/product";
import { useSettings } from "../hooks/settingsContext";
import "./product.css";

// Мерки ниже пока не подтверждены владелицей магазина, поэтому блок
// с ними скрыт. Когда мерки подтвердят — поставить true.
const SIZE_HINTS_CONFIRMED = false;

// Метка на фото — свободный текст из админки. Показываем только метки
// с однозначным смыслом. «В наличии», «2 цвета», «Зима» и т. п. скрыты:
// они могут расходиться с реальными остатками и цветами товара.
const CLEAR_BADGES = new Set(["новинка", "хит"]);

// Отступ закреплённой колонки от верха окна: шапка 72px + воздух.
const STICKY_TOP = 96;

const RELATED_LIMIT = 3;

/**
 * «Ещё из коллекции»: сначала товары той же категории, затем остальные,
 * в порядке каталога. Текущий товар и повторы исключены. Если товаров
 * меньше лимита — показываем сколько есть.
 */
function pickRelated(products, product, limit = RELATED_LIMIT) {
  const seen = new Set([product.id]);
  const others = products.filter((item) => {
    if (!item?.id || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
  const sameCategory = others.filter(
    (item) => item.category === product.category,
  );
  const rest = others.filter((item) => item.category !== product.category);
  return [...sameCategory, ...rest].slice(0, limit);
}

const sizeHints = {
  Стандарт: "Единый размер · комфортно садится на 42–46 (S–M)",
  S: "S · 42–44 (ОГ 84–88 см)",
  M: "M · 44–46 (ОГ 88–94 см)",
  L: "L · 46–48 (ОГ 94–100 см)",
};

function ProductView({
  product,
  products,
  brandInfo,
  onAdd,
  cart,
  favorites,
  onToggleFavorite,
}) {
  const { lowStockThreshold } = useSettings();
  const availableSizes = product.sizes;
  // Размер выбираем заранее, только если он единственный: при нескольких
  // размерах покупатель выбирает сам.
  const [selection, setSelection] = useState(() => {
    const initial = getDefaultSelection(product);
    return {
      colorId: initial.colorId,
      size: product.sizes.length === 1 ? initial.size : null,
    };
  });
  // Цвет или размер могли пропасть после правки в админке.
  const colorId = product.colors.some((color) => color.id === selection.colorId)
    ? selection.colorId
    : getDefaultSelection(product).colorId;
  const size =
    selection.size &&
    availableSizes.includes(selection.size) &&
    getStock(product, colorId, selection.size) !== 0
      ? selection.size
      : null;
  const gallery = getGallery(product, colorId);
  const soldOut = productStatus(product, lowStockThreshold) === "out";
  // У выбранного цвета есть хотя бы один доступный размер.
  const colorAvailable = product.sizes.some(
    (item) => getStock(product, colorId, item) !== 0,
  );
  const stock = size ? getStock(product, colorId, size) : null;
  const inCart = size
    ? cart.find(
        (item) =>
          item.productId === product.id &&
          item.colorId === colorId &&
          item.size === size,
      )?.quantity || 0
    : 0;
  // Весь остаток варианта уже в корзине — больше добавить нельзя.
  const allInCart = Boolean(size) && stock !== null && inCart >= stock;
  const canBuy = Boolean(size) && !allInCart;

  // Одно состояние для статуса и кнопки, чтобы они не противоречили
  // друг другу.
  let availability;
  if (soldOut || !colorAvailable) {
    availability = {
      tone: "out",
      text: soldOut ? STOCK_LABELS.out : "Этого цвета нет в наличии",
      button: STOCK_LABELS.out,
    };
  } else if (!size) {
    availability = {
      tone: "none",
      text:
        product.colors.length > 1
          ? "Выберите размер для этого цвета"
          : "Выберите размер",
      button: "Выберите размер",
    };
  } else {
    const tone = stockStatus(stock, lowStockThreshold);
    availability = {
      tone,
      text:
        tone === "low"
          ? `${STOCK_LABELS.low} — осталось ${stock} шт.`
          : STOCK_LABELS[tone],
      button: allInCart ? "Все в корзине" : null,
    };
  }
  const [activeImage, setActiveImage] = useState(0);
  const [added, setAdded] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const timerRef = useRef(null);
  const infoRef = useRef(null);
  // Колонку с информацией закрепляем, только если она целиком помещается
  // в окно: иначе низ колонки (кнопка «В корзину») был бы недоступен.
  const [stickyInfo, setStickyInfo] = useState(false);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  useLayoutEffect(() => {
    const node = infoRef.current;
    if (!node) return undefined;
    const update = () =>
      setStickyInfo(node.offsetHeight + STICKY_TOP + 24 <= window.innerHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const photos = gallery.length ? gallery : [product.image];
  const showBadge = CLEAR_BADGES.has(
    String(product.badge || "").trim().toLowerCase(),
  );
  // Состав и характеристики — одним списком; пустые строки не выводим.
  const details = [
    ...(product.composition
      ? [{ label: "Состав", value: product.composition }]
      : []),
    ...product.specs,
  ];
  const handleGalleryScroll = (event) => {
    const track = event.currentTarget;
    const first = track.firstElementChild;
    if (!first) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = first.offsetWidth + gap;
    if (!step) return;
    // Когда лента докручена до конца, показываем последнее фото, даже если
    // на экране помещается больше одного кадра (планшет).
    const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    const index = atEnd
      ? photos.length - 1
      : Math.min(
          photos.length - 1,
          Math.max(0, Math.round(track.scrollLeft / step)),
        );
    if (index !== activeImage) setActiveImage(index);
  };

  const isFavorite = favorites.includes(product.id);
  const related = pickRelated(products, product);

  const changeColor = (nextColor) => {
    setActiveImage(0);
    // Выбранный размер запоминаем, даже если в новом цвете его нет:
    // при возврате к прежнему цвету он снова будет выбран. Доступность
    // проверяется при расчёте size выше.
    setSelection((current) => ({
      colorId: nextColor,
      size:
        current.size ||
        (product.sizes.length === 1 ? product.sizes[0] : null),
    }));
  };
  const waHref = buildWhatsAppUrl(
    brandInfo?.whatsappNumber,
    size
      ? `Здравствуйте! Подскажите, пожалуйста, по замерам для «${product.name}» (размер ${size}).`
      : `Здравствуйте! Подскажите, пожалуйста, по размерам для «${product.name}».`,
  );

  const handleAdd = () => {
    if (!onAdd(product, { colorId, size })) return;
    setAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 1400);
  };

  return (
    <section className="product-page shell">
      <Link className="back-link" to="/catalog">
        <ArrowLeft size={16} /> В каталог
      </Link>
      <div className="product-view">
        <Reveal className="product-view__media">
          {/* Десктоп: фото друг под другом. Планшет и телефон: лента со
              свайпом. key={colorId} — при смене цвета лента начинается
              с первого фото. */}
          <div
            key={colorId}
            className="product-gallery"
            role="region"
            aria-label="Фотографии товара"
            tabIndex={photos.length > 1 ? 0 : undefined}
            onScroll={photos.length > 1 ? handleGalleryScroll : undefined}
          >
            {photos.map((src, index) => (
              <figure className="product-gallery__item" key={`${src}-${index}`}>
                <SmartImage
                  src={src}
                  alt={
                    photos.length > 1
                      ? `${product.name} — фото ${index + 1}`
                      : product.name
                  }
                  loading={index === 0 ? "eager" : "lazy"}
                  sizes="(max-width: 560px) 100vw, (max-width: 900px) 70vw, 58vw"
                  fallbackTitle={product.name}
                />
              </figure>
            ))}
          </div>
          {showBadge && (
            <span className="product-gallery__badge">{product.badge}</span>
          )}
          {photos.length > 1 && (
            <p className="product-gallery__count" aria-hidden="true">
              {activeImage + 1} / {photos.length}
            </p>
          )}
        </Reveal>

        <Reveal className="product-view__info" delay={90}>
          <div
            ref={infoRef}
            className={
              stickyInfo
                ? "product-view__panel product-view__panel--sticky"
                : "product-view__panel"
            }
          >
            <p className="eyebrow">
              {[product.category, product.color].filter(Boolean).join(" · ")}
            </p>
            <h1>{product.name}</h1>
            <p
              className={
                product.oldPrice
                  ? "product-price product-price--sale"
                  : "product-price"
              }
            >
              <b>{product.price.toLocaleString("ru-RU")} сом</b>
              {product.oldPrice && (
                <del>{product.oldPrice.toLocaleString("ru-RU")} сом</del>
              )}
            </p>
            {product.description && (
              <p className="product-description">{product.description}</p>
            )}

            <div className="product-variants">
              {/* Свой статус у VariantSelector выключен: здесь он учитывает
                  ещё и цвет без размеров, и количество в корзине. */}
              <VariantSelector
                product={product}
                colorId={colorId}
                size={size}
                onColorChange={changeColor}
                onSizeChange={(item) =>
                  setSelection({ colorId, size: item })
                }
                idPrefix="product"
                showStatus={false}
              />
              <p
                className={`stock-status stock-status--${availability.tone}`}
                aria-live="polite"
              >
                {availability.text}
                {allInCart && (
                  <span className="product-in-cart">
                    {" "}
                    · в корзине {inCart} шт.
                  </span>
                )}
              </p>
            </div>

            <div className="size-meta">
              {SIZE_HINTS_CONFIRMED && (
                <button
                  type="button"
                  className="size-guide-toggle"
                  onClick={() => setShowGuide((value) => !value)}
                >
                  <Ruler size={14} />
                  <span>
                    {showGuide
                      ? "Скрыть ориентир"
                      : size
                        ? sizeHints[size] || `Размер: ${size}`
                        : "Ориентир по размерам"}
                  </span>
                </button>
              )}
              <a
                className="size-wa-link"
                href={
                  waHref ||
                  product.instagramUrl ||
                  brandInfo?.instagramUrl ||
                  "https://www.instagram.com/jumshak.rooms/"
                }
                target="_blank"
                rel="noreferrer"
              >
                {waHref ? "Замеры в WhatsApp" : "Уточнить в Директе"}{" "}
                <ArrowUpRight size={13} />
              </a>
            </div>

            {SIZE_HINTS_CONFIRMED && showGuide && (
              <div className="size-guide-box">
                {availableSizes.map((key) => (
                  <div
                    key={key}
                    className={key === size ? "is-selected" : undefined}
                  >
                    {sizeHints[key] || key}
                  </div>
                ))}
              </div>
            )}

            <div className="product-actions-row">
              <button
                type="button"
                className="button button--dark product-buy"
                onClick={handleAdd}
                disabled={!canBuy}
              >
                {availability.button ? (
                  availability.button
                ) : added ? (
                  <>
                    Добавлено <Check size={17} />
                  </>
                ) : (
                  <>
                    В корзину <ShoppingBag size={17} />
                  </>
                )}
              </button>
              {onToggleFavorite && (
                <button
                  type="button"
                  className={
                    isFavorite
                      ? "product-fav-btn product-fav-btn--active"
                      : "product-fav-btn"
                  }
                  onClick={() => onToggleFavorite(product.id)}
                  aria-label={
                    isFavorite ? "Убрать из избранного" : "Добавить в избранное"
                  }
                  aria-pressed={isFavorite}
                >
                  <Heart
                    size={19}
                    fill={isFavorite ? "currentColor" : "none"}
                  />
                </button>
              )}
            </div>

            <div className="product-care">
              <span>
                <Check size={16} /> бережно упакуем
              </span>
              <span>
                <Check size={16} /> подскажем с размером
              </span>
              {product.instagramUrl && (
                <a
                  href={product.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="product-ig-post"
                >
                  <Camera size={14} /> пост в Instagram
                </a>
              )}
            </div>

            {details.length > 0 && (
              <dl className="product-details">
                {details.map((item) => (
                  <div key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </Reveal>
      </div>

      {related.length > 0 && (
        <div className="related-section">
          <div className="related-head">
            <p className="eyebrow">смотрите также</p>
            <h2>
              Ещё из <i>коллекции</i>
            </h2>
          </div>
          <div className="product-grid related-grid">
            {related.map((item, index) => (
              <ProductCard
                key={item.id}
                product={item}
                index={index}
                onAdd={onAdd}
                isFavorite={favorites.includes(item.id)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default function ProductPage({
  products,
  brandInfo,
  onAdd,
  cart = [],
  favorites = [],
  onToggleFavorite,
}) {
  const { productId } = useParams();
  const product = products.find((item) => item.id === productId);

  if (!product) {
    return (
      <section className="empty-page shell">
        <h1>Эта вещь уже нашла свой дом.</h1>
        <Link className="text-link" to="/catalog">
          Вернуться в каталог
        </Link>
      </section>
    );
  }

  return (
    <ProductView
      key={product.id}
      product={product}
      products={products}
      brandInfo={brandInfo}
      onAdd={onAdd}
      cart={cart}
      favorites={favorites}
      onToggleFavorite={onToggleFavorite}
    />
  );
}
