import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  initialBrandInfo,
  initialProducts,
  initialPromo,
} from "../data/catalog";

const PRODUCTS_KEY = "jumshak-products-v3";
const PROMO_KEY = "jumshak-promo-v2";
const BRAND_KEY = "jumshak-brand-v1";
const CART_KEY = "jumshak-cart-v1";
const FAVORITES_KEY = "jumshak-favorites-v1";

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
    if (
      !Array.isArray(fallback) &&
      typeof fallback === "object" &&
      (typeof parsed !== "object" || parsed === null || Array.isArray(parsed))
    ) {
      return fallback;
    }
    return parsed;
  } catch {
    return fallback;
  }
}

// Раньше фото товаров были временными ссылками Instagram CDN, а они истекают.
// В сохранённых данных (localStorage) такие ссылки заменяем локальными фото
// того же товара из каталога. Остальные поля и правки из админки не трогаем.
const isExpiringCdnUrl = (url) =>
  typeof url === "string" && url.includes(".fbcdn.net/");

const initialById = new Map(initialProducts.map((item) => [item.id, item]));

function migrateImages(item) {
  if (!item || typeof item !== "object") return item;
  const source = initialById.get(item.id);
  const hasExpiring =
    isExpiringCdnUrl(item.image) ||
    (Array.isArray(item.images) && item.images.some(isExpiringCdnUrl));
  if (!source || !hasExpiring) return item;
  const migrated = { ...item, image: source.image };
  if ("images" in item || source.images) migrated.images = source.images;
  return migrated;
}

function loadWithImageMigration(key, fallback) {
  const items = load(key, fallback);
  return items === fallback ? items : items.map(migrateImages);
}

export function buildWhatsAppUrl(number, message = "") {
  const digits = String(number || "").replace(/\D/g, "");
  if (!digits) return "";
  return message
    ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
    : `https://wa.me/${digits}`;
}

export function useStore() {
  const [products, setProducts] = useState(() =>
    loadWithImageMigration(PRODUCTS_KEY, initialProducts),
  );
  const [promo, setPromo] = useState(() => load(PROMO_KEY, initialPromo));
  const [brandInfo, setBrandInfo] = useState(() =>
    load(BRAND_KEY, initialBrandInfo),
  );
  const [cart, setCart] = useState(() =>
    loadWithImageMigration(CART_KEY, []),
  );
  const [favorites, setFavorites] = useState(() => load(FAVORITES_KEY, []));
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, actionLabel, actionTo) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({
      id: Date.now(),
      message,
      actionLabel,
      actionTo,
    });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  useEffect(
    () => localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products)),
    [products],
  );
  useEffect(
    () => localStorage.setItem(PROMO_KEY, JSON.stringify(promo)),
    [promo],
  );
  useEffect(
    () => localStorage.setItem(BRAND_KEY, JSON.stringify(brandInfo)),
    [brandInfo],
  );
  useEffect(() => localStorage.setItem(CART_KEY, JSON.stringify(cart)), [cart]);
  useEffect(
    () => localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)),
    [favorites],
  );
  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    },
    [],
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );

  const saveProduct = (draft) =>
    setProducts((items) => {
      const product = { ...draft, id: draft.id || crypto.randomUUID() };
      return items.some((item) => item.id === product.id)
        ? items.map((item) => (item.id === product.id ? product : item))
        : [product, ...items];
    });

  return {
    products,
    promo,
    brandInfo,
    cart,
    favorites,
    cartTotal,
    toast,
    showToast,
    dismissToast,
    setPromo,
    setBrandInfo,
    saveProduct,
    removeProduct: (id) =>
      setProducts((items) => items.filter((item) => item.id !== id)),
    addToCart: (product, size) => {
      const resolvedSize =
        size ||
        (Array.isArray(product.sizes) && product.sizes[0]) ||
        "Стандарт";
      setCart((items) => {
        const found = items.find(
          (item) => item.id === product.id && item.size === resolvedSize,
        );
        return found
          ? items.map((item) =>
              item === found ? { ...item, quantity: item.quantity + 1 } : item,
            )
          : [...items, { ...product, size: resolvedSize, quantity: 1 }];
      });
      showToast(
        `«${product.name}» (${resolvedSize}) в корзине`,
        "Корзина",
        "/cart",
      );
    },
    updateQuantity: (id, size, quantity) =>
      setCart((items) =>
        quantity < 1
          ? items.filter((item) => !(item.id === id && item.size === size))
          : items.map((item) =>
              item.id === id && item.size === size
                ? { ...item, quantity }
                : item,
            ),
      ),
    removeFromCart: (id, size) =>
      setCart((items) =>
        items.filter((item) => !(item.id === id && item.size === size)),
      ),
    toggleFavorite: (id) => {
      const product = products.find((item) => item.id === id);
      const exists = favorites.includes(id);
      setFavorites((items) =>
        exists ? items.filter((item) => item !== id) : [...items, id],
      );
      if (product) {
        showToast(
          exists
            ? `Убрали «${product.name}» из избранного`
            : `Сохранили «${product.name}» в избранное`,
          exists ? undefined : "Избранное",
          exists ? undefined : "/favorites",
        );
      }
    },
    clearCart: () => setCart([]),
  };
}
