import { useSettings } from "../hooks/settingsContext";
import {
  STOCK_LABELS,
  colorStatus,
  getStock,
  stockStatus,
} from "../lib/product";

/**
 * Выбор цвета и размера с учётом остатков.
 * Недоступный размер (остаток 0) нельзя выбрать.
 */
export default function VariantSelector({
  product,
  colorId,
  size,
  onColorChange,
  onSizeChange,
  idPrefix = "variant",
  showStatus = true,
}) {
  const { lowStockThreshold } = useSettings();
  const hasColors = product.colors.length > 1;
  const activeColor =
    product.colors.find((color) => color.id === colorId) || product.colors[0];
  const stock = size ? getStock(product, activeColor.id, size) : null;
  const status = size ? stockStatus(stock, lowStockThreshold) : null;

  return (
    <div className="variant-selector">
      {hasColors && (
        <div className="variant-row">
          <span id={`${idPrefix}-color-label`}>
            Цвет: <b>{activeColor.name}</b>
          </span>
          <div
            className="color-options"
            role="group"
            aria-labelledby={`${idPrefix}-color-label`}
          >
            {product.colors.map((color) => {
              const out =
                colorStatus(product, color.id, lowStockThreshold) === "out";
              const active = color.id === activeColor.id;
              return (
                <button
                  type="button"
                  key={color.id}
                  className={[
                    "color-option",
                    active && "color-option--active",
                    out && "color-option--out",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-pressed={active}
                  aria-label={`${color.name}${out ? " — нет в наличии" : ""}`}
                  title={color.name}
                  onClick={() => onColorChange(color.id)}
                >
                  <span
                    className="color-swatch"
                    style={color.hex ? { background: color.hex } : undefined}
                  >
                    {!color.hex && color.name.slice(0, 1)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="variant-row">
        <span id={`${idPrefix}-size-label`}>Размер</span>
        <div
          className="size-options"
          role="group"
          aria-labelledby={`${idPrefix}-size-label`}
        >
          {product.sizes.map((item) => {
            const out = getStock(product, activeColor.id, item) === 0;
            const active = item === size;
            return (
              <button
                type="button"
                key={item}
                className={[
                  "size-button",
                  active && "size-button--active",
                  out && "size-button--out",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-pressed={active}
                disabled={out}
                aria-label={out ? `${item} — нет в наличии` : item}
                onClick={() => onSizeChange(item)}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {showStatus && (
        <p
          className={`stock-status stock-status--${status || "none"}`}
          aria-live="polite"
        >
          {!size
            ? product.variants.every((variant) => variant.stock === 0)
              ? STOCK_LABELS.out
              : "Выберите размер"
            : status === "low"
              ? `${STOCK_LABELS.low} — осталось ${stock} шт.`
              : STOCK_LABELS[status]}
        </p>
      )}
    </div>
  );
}
