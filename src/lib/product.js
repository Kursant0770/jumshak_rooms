// Модель товара с вариантами (цвет × размер) и общие функции для витрины,
// корзины и админки. Компоненты не должны сами разбирать product.variants —
// только через функции этого модуля.
//
// Product {
//   id, name, category, price, oldPrice?, description?, composition?, badge?,
//   image,            // обложка = images[0] (держим для совместимости)
//   images: string[], // общая галерея товара
//   sizes: string[],  // порядок размеров, например ["S", "M", "L"]
//   colors: [{ id, name, hex?, images: string[] }], // images — свои фото цвета
//   variants: [{ colorId, size, stock }],           // остаток на комбинацию
//   specs: [{ label, value }],                      // характеристики
//   color,            // подпись цветов для карточки (выводится из colors)
// }
//
// stock: число ≥ 0 — остаток учитывается; null — остаток не ведётся
// (вещь считается доступной, как было до появления остатков).

export const DEFAULT_SIZE = "Стандарт";
export const DEFAULT_COLOR_ID = "main";

export const STOCK_LABELS = {
  in: "В наличии",
  low: "Заканчивается",
  out: "Нет в наличии",
};

// Метка на фото — свободный текст из админки. Показываем только метки
// с однозначным смыслом. «В наличии», «3 цвета», «Зима» и т. п. скрыты:
// они могут расходиться с реальными остатками и вариантами товара.
const CLEAR_BADGES = new Set(["новинка", "хит"]);

export function hasClearBadge(product) {
  return CLEAR_BADGES.has(String(product?.badge || "").trim().toLowerCase());
}

export function isNewProduct(product) {
  return String(product?.badge || "").trim().toLowerCase() === "новинка";
}

function toList(value) {
  if (Array.isArray(value)) return value;
  if (value === null || value === undefined) return [];
  return String(value).split(/[\n,]/);
}

export function cleanList(value) {
  return [
    ...new Set(
      toList(value)
        .map((item) => String(item ?? "").trim())
        .filter(Boolean),
    ),
  ];
}

export function normalizeStock(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Math.floor(Number(value));
  return Number.isFinite(number) && number >= 0 ? number : null;
}

export const variantKey = (colorId, size) => `${colorId}::${size}`;

export function pluralColors(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} цвет`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} цвета`;
  }
  return `${count} цветов`;
}

export function colorLabel(colors) {
  if (!colors.length) return "";
  return colors.length === 1 ? colors[0].name : pluralColors(colors.length);
}

/**
 * Приводит товар (в т.ч. старого формата без colors/variants) к модели выше.
 * Функция идемпотентна: повторный вызов ничего не меняет.
 */
export function normalizeProduct(raw) {
  if (!raw || typeof raw !== "object") return raw;

  const sizes = cleanList(raw.sizes);
  if (!sizes.length) sizes.push(DEFAULT_SIZE);

  const rawColors =
    Array.isArray(raw.colors) && raw.colors.length
      ? raw.colors
      : [{ id: DEFAULT_COLOR_ID, name: raw.color }];
  const usedIds = new Set();
  const colors = rawColors
    .filter((color) => color && typeof color === "object")
    .map((color, index) => {
      let id = String(color.id || `c${index + 1}`);
      while (usedIds.has(id)) id = `${id}-${index + 1}`;
      usedIds.add(id);
      return {
        id,
        name: String(color.name ?? "").trim() || `Цвет ${index + 1}`,
        hex: typeof color.hex === "string" ? color.hex : "",
        images: cleanList(color.images),
      };
    });

  let images = cleanList(raw.images);
  const cover = typeof raw.image === "string" ? raw.image.trim() : "";
  // Раньше админка меняла только image, а страница товара брала images.
  // Если обложка не входит в галерею, ставим её первой — так правка из
  // админки становится видна везде, а старые фото не теряются.
  if (cover && !images.includes(cover)) images = [cover, ...images];
  const image =
    images[0] || colors.find((color) => color.images.length)?.images[0] || "";

  const known = new Map(
    (Array.isArray(raw.variants) ? raw.variants : [])
      .filter((variant) => variant && typeof variant === "object")
      .map((variant) => [
        variantKey(variant.colorId, variant.size),
        normalizeStock(variant.stock),
      ]),
  );
  const variants = colors.flatMap((color) =>
    sizes.map((size) => {
      const key = variantKey(color.id, size);
      return {
        colorId: color.id,
        size,
        stock: known.has(key) ? known.get(key) : null,
      };
    }),
  );

  const specs = (Array.isArray(raw.specs) ? raw.specs : [])
    .map((spec) => ({
      label: String(spec?.label ?? "").trim(),
      value: String(spec?.value ?? "").trim(),
    }))
    .filter((spec) => spec.label && spec.value);

  const price = Number(raw.price) || 0;
  const oldPrice = Number(raw.oldPrice) > price ? Number(raw.oldPrice) : undefined;

  return {
    ...raw,
    price,
    oldPrice,
    sizes,
    colors,
    variants,
    specs,
    images,
    image,
    color: colorLabel(colors),
  };
}

export function getColor(product, colorId) {
  return product.colors.find((color) => color.id === colorId);
}

/** Остаток комбинации: число, null (не ведётся) или 0, если комбинации нет. */
export function getStock(product, colorId, size) {
  const variant = product.variants.find(
    (item) => item.colorId === colorId && item.size === size,
  );
  return variant ? variant.stock : 0;
}

export function stockStatus(stock, threshold) {
  if (stock === null) return "in";
  if (stock <= 0) return "out";
  if (stock <= threshold) return "low";
  return "in";
}

export function variantStatus(product, colorId, size, threshold) {
  return stockStatus(getStock(product, colorId, size), threshold);
}

function sumStatus(variants, threshold) {
  if (!variants.length) return "out";
  if (variants.some((variant) => variant.stock === null)) return "in";
  const total = variants.reduce((sum, variant) => sum + variant.stock, 0);
  return stockStatus(total, threshold);
}

export function colorStatus(product, colorId, threshold) {
  return sumStatus(
    product.variants.filter((variant) => variant.colorId === colorId),
    threshold,
  );
}

export function productStatus(product, threshold) {
  return sumStatus(product.variants, threshold);
}

export function isAvailable(product, colorId, size) {
  return getStock(product, colorId, size) !== 0;
}

/** Галерея для выбранного цвета: свои фото цвета или общие фото товара. */
export function getGallery(product, colorId) {
  const color = colorId ? getColor(product, colorId) : null;
  if (color?.images.length) return color.images;
  return product.images.length ? product.images : product.image ? [product.image] : [];
}

/** Нужно ли покупателю что-то выбирать перед добавлением в корзину. */
export function needsSelection(product) {
  return product.colors.length > 1 || product.sizes.length > 1;
}

/** Первый доступный вариант — для начального выбора на странице товара. */
export function getDefaultSelection(product) {
  const available = product.variants.find((variant) => variant.stock !== 0);
  const fallback = product.variants[0];
  const chosen = available || fallback;
  return {
    colorId: chosen?.colorId ?? product.colors[0]?.id,
    size: available ? available.size : null,
  };
}

export const lineKey = (productId, colorId, size) =>
  `${productId}::${colorId}::${size}`;

/**
 * Собирает строки корзины из ссылок { productId, colorId, size, quantity }
 * и актуального каталога. Цена, название и фото всегда берутся из каталога,
 * поэтому правки в админке сразу видны в корзине.
 */
export function buildCartLines(cart, products) {
  const byId = new Map(products.map((product) => [product.id, product]));
  return cart.flatMap((item) => {
    const product = byId.get(item.productId);
    if (!product) return [];
    const color = getColor(product, item.colorId);
    const offered = Boolean(color) && product.sizes.includes(item.size);
    const stock = offered ? getStock(product, item.colorId, item.size) : 0;
    const unavailable = stock === 0;
    const limited = !unavailable && stock !== null && item.quantity > stock;
    const effectiveQuantity = unavailable
      ? 0
      : limited
        ? stock
        : item.quantity;
    return [
      {
        key: lineKey(item.productId, item.colorId, item.size),
        productId: product.id,
        colorId: item.colorId,
        size: item.size,
        quantity: item.quantity,
        effectiveQuantity,
        maxQuantity: stock,
        status: unavailable ? "unavailable" : limited ? "limited" : "ok",
        name: product.name,
        category: product.category,
        price: product.price,
        oldPrice: product.oldPrice,
        image: getGallery(product, item.colorId)[0] || product.image,
        colorName: color?.name || "",
        showColor: product.colors.length > 1,
      },
    ];
  });
}

/** Переводит корзину старого формата (копия товара + size) в ссылки. */
export function migrateCart(items, products) {
  if (!Array.isArray(items)) return [];
  const byId = new Map(products.map((product) => [product.id, product]));
  const merged = new Map();
  items.forEach((item) => {
    if (!item || typeof item !== "object") return;
    const productId = item.productId || item.id;
    if (!productId) return;
    const product = byId.get(productId);
    const colorId =
      item.colorId || product?.colors[0]?.id || DEFAULT_COLOR_ID;
    const size = item.size || product?.sizes[0] || DEFAULT_SIZE;
    const quantity = Math.max(1, Math.floor(Number(item.quantity)) || 1);
    const key = lineKey(productId, colorId, size);
    const existing = merged.get(key);
    merged.set(key, {
      productId,
      colorId,
      size,
      quantity: (existing?.quantity || 0) + quantity,
    });
  });
  return [...merged.values()];
}
