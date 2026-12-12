import { Check, Heart, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useSettings } from "../hooks/settingsContext";
import {
  STOCK_LABELS,
  getBadgeText,
  getDefaultSelection,
  needsSelection,
  productStatus,
} from "../lib/product";
import { SmartImage } from "./Motion";
import VariantSelector from "./VariantSelector";
import "./product-card.css";

// «2 цвета», «5 цветов» — по числу реальных цветов товара.
function colorsLabel(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} цвет`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} цвета`;
  }
  return `${count} цветов`;
}

export default function ProductCard({
  product,
  onAdd,
  isFavorite,
  onToggleFavorite,
  index = 0,
}) {
  const { lowStockThreshold } = useSettings();
  const [added, setAdded] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerColor, setPickerColor] = useState(
    () => getDefaultSelection(product).colorId,
  );
  const timerRef = useRef(null);
  const quickAddRef = useRef(null);
  const shouldReturnFocusRef = useRef(false);
  // Цвет мог исчезнуть после правки в админке — тогда берём первый доступный.
  const activeColor = product.colors.some((color) => color.id === pickerColor)
    ? pickerColor
    : getDefaultSelection(product).colorId;
  const status = productStatus(product, lowStockThreshold);
  const soldOut = status === "out";
  const badgeText = getBadgeText(product);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!pickerOpen) {
      if (shouldReturnFocusRef.current) {
        shouldReturnFocusRef.current = false;
        quickAddRef.current?.focus({ preventScroll: true });
      }
      return undefined;
    }
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        shouldReturnFocusRef.current = true;
        setPickerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pickerOpen]);

  const flashAdded = () => {
    setAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 1200);
  };

  // Если выбирать нечего (один цвет и один размер) — добавляем сразу.
  // Иначе открываем выбор варианта, а не подставляем размер молча.
  const handleQuickAdd = () => {
    if (needsSelection(product)) {
      setPickerOpen((open) => !open);
      return;
    }
    if (onAdd(product)) flashAdded();
  };

  const handlePick = (size) => {
    if (onAdd(product, { colorId: activeColor, size })) {
      setPickerOpen(false);
      flashAdded();
    }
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
        {soldOut || status === "low" ? (
          <span
            className={`product-badge product-badge--${soldOut ? "out" : "low"}`}
          >
            {STOCK_LABELS[status]}
          </span>
        ) : (
          badgeText && <span className="product-badge">{badgeText}</span>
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
        {!soldOut && (
          <button
            ref={quickAddRef}
            type="button"
            className={added ? "quick-add quick-add--done" : "quick-add"}
            onClick={handleQuickAdd}
            aria-label={
              needsSelection(product)
                ? `Выбрать размер: ${product.name}`
                : `Добавить ${product.name} в корзину`
            }
            aria-expanded={needsSelection(product) ? pickerOpen : undefined}
          >
            {added ? <Check size={18} /> : <Plus size={20} />}
          </button>
        )}
        {pickerOpen && (
          <div
            className="quick-picker"
            role="dialog"
            aria-label={`Выбор варианта: ${product.name}`}
          >
            <button
              type="button"
              className="quick-picker__close"
              onClick={() => {
                shouldReturnFocusRef.current = true;
                setPickerOpen(false);
              }}
              aria-label="Закрыть выбор"
            >
              <X size={16} />
            </button>
            <VariantSelector
              product={product}
              colorId={activeColor}
              size={null}
              onColorChange={setPickerColor}
              onSizeChange={handlePick}
              idPrefix={`quick-${product.id}`}
              showStatus={false}
            />
          </div>
        )}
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
        {product.colors.length > 1 && (
          <span className="product-card__colors">
            {colorsLabel(product.colors.length)}
          </span>
        )}
      </div>
    </article>
  );
}
