import {
  ArrowLeft,
  ArrowUpRight,
  Camera,
  Check,
  Heart,
  Ruler,
  ShoppingBag,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Reveal, SmartImage } from "../components/Motion";
import ProductCard from "../components/ProductCard";
import VariantSelector from "../components/VariantSelector";
import { buildWhatsAppUrl } from "../hooks/useStore";
import {
  getDefaultSelection,
  getGallery,
  getStock,
  productStatus,
} from "../lib/product";
import { useSettings } from "../hooks/settingsContext";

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
  const canBuy = Boolean(size);
  const [activeImage, setActiveImage] = useState(0);
  const [added, setAdded] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const timerRef = useRef(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const isFavorite = favorites.includes(product.id);
  const related = products
    .filter((item) => item.id !== product.id)
    .slice(0, 3);
  const currentSrc = gallery[activeImage] || gallery[0] || product.image;

  const changeColor = (nextColor) => {
    setActiveImage(0);
    setSelection((current) => ({
      colorId: nextColor,
      size:
        current.size && getStock(product, nextColor, current.size) !== 0
          ? current.size
          : product.sizes.length === 1 &&
              getStock(product, nextColor, product.sizes[0]) !== 0
            ? product.sizes[0]
            : null,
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
          <div className="product-view__photo">
            <SmartImage
              src={currentSrc}
              alt={product.name}
              loading="eager"
              sizes="(max-width: 900px) 100vw, 50vw"
              fallbackTitle={product.name}
            />
            <span>{product.badge || "jumshak rooms"}</span>
          </div>
          {gallery.length > 1 && (
            <div className="product-thumbs" aria-label="Фотографии товара">
              {gallery.map((src, index) => (
                <button
                  type="button"
                  key={src}
                  className={
                    index === activeImage
                      ? "product-thumb is-active"
                      : "product-thumb"
                  }
                  onClick={() => setActiveImage(index)}
                  aria-label={`Фото ${index + 1}`}
                >
                  <SmartImage
                    src={src}
                    alt={`${product.name} — фото ${index + 1}`}
                    sizes="120px"
                    fallbackTitle={`${index + 1}`}
                  />
                </button>
              ))}
            </div>
          )}
        </Reveal>

        <Reveal className="product-view__info" delay={90}>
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
          {product.description && <p>{product.description}</p>}
          {product.composition && (
            <p className="product-composition">
              Состав: <span>{product.composition}</span>
            </p>
          )}

          {product.specs.length > 0 && (
            <dl className="product-specs">
              {product.specs.map((spec) => (
                <div key={spec.label}>
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <VariantSelector
            product={product}
            colorId={colorId}
            size={size}
            onColorChange={changeColor}
            onSizeChange={(item) =>
              setSelection({ colorId, size: item })
            }
            idPrefix="product"
          />

          <div className="size-meta">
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

          {showGuide && (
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
              {soldOut ? (
                "Нет в наличии"
              ) : !canBuy ? (
                "Выберите размер"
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
          <div className="product-grid">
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
      favorites={favorites}
      onToggleFavorite={onToggleFavorite}
    />
  );
}
