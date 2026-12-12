import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  initialBrandInfo,
  initialProducts,
  initialPromo,
  initialSettings,
} from "../data/catalog";
import {
  buildCartLines,
  getColor,
  getStock,
  lineKey,
  migrateCart,
  normalizeProduct,
} from "../lib/product";

const PRODUCTS_KEY = "jumshak-products-v3";
const PROMO_KEY = "jumshak-promo-v2";
const BRAND_KEY = "jumshak-brand-v1";
const CART_KEY = "jumshak-cart-v1";
const FAVORITES_KEY = "jumshak-favorites-v1";
const SETTINGS_KEY = "jumshak-settings-v1";

function isQuotaError(error) {
  return (
    error?.name === "QuotaExceededError" ||
    error?.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
    error?.code === 22 ||
    error?.code === 1014
  );
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (error) {
    return { ok: false, quota: isQuotaError(error), error };
  }
}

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

// Товары старого формата (без colors/variants) переводим в модель вариантов
// без потери полей: один цвет из product.color, остатки «не ведутся».
function loadProducts() {
  const items = load(PRODUCTS_KEY, initialProducts);
  return items
    .filter((item) => item && typeof item === "object" && item.id)
    .map((item) => normalizeProduct(migrateImages(item)));
}

function loadPromo() {
  const saved = load(PROMO_KEY, initialPromo);
  return {
    eyebrow: saved.eyebrow ?? initialPromo.eyebrow,
    title: saved.title ?? initialPromo.title,
    text: saved.text ?? initialPromo.text,
    active:
      saved.active !== undefined ? Boolean(saved.active) : initialPromo.active,
  };
}

function loadSettings() {
  return { ...initialSettings, ...load(SETTINGS_KEY, initialSettings) };
}

export function buildWhatsAppUrl(number, message = "") {
  const digits = String(number || "").replace(/\D/g, "");
  if (!digits) return "";
  return message
    ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
    : `https://wa.me/${digits}`;
}

function selectionText(product, colorId, size) {
  const color = getColor(product, colorId);
  return product.colors.length > 1 && color ? `${color.name}, ${size}` : size;
}

export function useStore() {
  const [products, setProducts] = useState(loadProducts);
  const [promo, setPromo] = useState(loadPromo);
  const [brandInfo, setBrandInfo] = useState(() => {
    const saved = load(BRAND_KEY, initialBrandInfo);
    return {
      ...initialBrandInfo,
      ...saved,
      whatsappNumber:
        String(saved?.whatsappNumber || "").trim() ||
        initialBrandInfo.whatsappNumber,
    };
  });
  const [settings, setSettingsState] = useState(loadSettings);
  // Корзина хранит только ссылки { productId, colorId, size, quantity }.
  // Название, цена и фото берутся из каталога при показе (см. cartLines).
  const [cart, setCart] = useState(() =>
    migrateCart(load(CART_KEY, []), products),
  );
  const [favorites, setFavorites] = useState(() => load(FAVORITES_KEY, []));
  const [storageError, setStorageError] = useState("");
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

  // При первом запуске пробуем сохранить стартовый каталог; при ошибке не падаем.
  useEffect(() => {
    try {
      if (!localStorage.getItem(PRODUCTS_KEY)) {
        writeStorage(PRODUCTS_KEY, products);
      }
    } catch {
      // Доступ к localStorage может быть запрещён настройками браузера.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    writeStorage(PROMO_KEY, promo);
  }, [promo]);
  useEffect(() => {
    writeStorage(BRAND_KEY, brandInfo);
  }, [brandInfo]);
  useEffect(() => {
    writeStorage(SETTINGS_KEY, settings);
  }, [settings]);
  useEffect(() => {
    writeStorage(CART_KEY, cart);
  }, [cart]);
  useEffect(() => {
    writeStorage(FAVORITES_KEY, favorites);
  }, [favorites]);
  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    },
    [],
  );

  const cartLines = useMemo(
    () => buildCartLines(cart, products),
    [cart, products],
  );
  const cartTotal = useMemo(
    () =>
      cartLines.reduce(
        (sum, line) => sum + line.price * line.effectiveQuantity,
        0,
      ),
    [cartLines],
  );
  const cartCount = useMemo(
    () => cartLines.reduce((sum, line) => sum + line.quantity, 0),
    [cartLines],
  );

  // Избранное считаем только по существующим товарам: удалённый в админке
  // товар не должен оставаться в счётчике.
  const favoriteCount = useMemo(
    () => favorites.filter((id) => products.some((item) => item.id === id)).length,
    [favorites, products],
  );

  const persistProducts = (next) => {
    const result = writeStorage(PRODUCTS_KEY, next);
    setProducts(next);
    if (!result.ok) {
      const message = result.quota
        ? "Память браузера (localStorage) переполнена. Изменения отображаются сейчас, но не сохранятся после перезагрузки страницы — уменьшите число или размер фото."
        : "Не удалось сохранить изменения в память браузера (localStorage). Изменения отображаются только до перезагрузки страницы.";
      setStorageError(message);
      return { ok: false, quota: result.quota, message };
    }
    setStorageError("");
    return { ok: true };
  };

  const saveProduct = (draft) => {
    const product = normalizeProduct({
      ...draft,
      id: draft.id || crypto.randomUUID(),
    });
    const next = products.some((item) => item.id === product.id)
      ? products.map((item) => (item.id === product.id ? product : item))
      : [product, ...products];
    return persistProducts(next);
  };

  const setSettings = (next) =>
    setSettingsState((current) => {
      const merged = { ...current, ...next };
      const threshold = Math.floor(Number(merged.lowStockThreshold));
      return {
        ...merged,
        lowStockThreshold:
          Number.isFinite(threshold) && threshold >= 0
            ? threshold
            : initialSettings.lowStockThreshold,
      };
    });

  /**
   * Добавляет вариант товара в корзину. Возвращает true, если добавлено.
   * Без выбранного цвета/размера (когда выбирать есть из чего) и для
   * недоступного варианта ничего не добавляет.
   */
  const addToCart = (product, selection = {}, options = {}) => {
    const current = products.find((item) => item.id === product.id) || product;
    let { colorId, size } = selection;
    if (!colorId && current.colors.length === 1) colorId = current.colors[0].id;
    if (!size && current.sizes.length === 1) size = current.sizes[0];
    if (!colorId || !size) {
      if (!options.silent) {
        showToast(
          `Выберите ${!colorId ? "цвет" : "размер"} для «${current.name}»`,
        );
      }
      return false;
    }
    const stock = getStock(current, colorId, size);
    if (stock === 0) {
      if (!options.silent) showToast("Этого варианта сейчас нет в наличии");
      return false;
    }
    const key = lineKey(current.id, colorId, size);
    const existing = cart.find(
      (item) => lineKey(item.productId, item.colorId, item.size) === key,
    );
    const nextQuantity = (existing?.quantity || 0) + 1;
    if (stock !== null && nextQuantity > stock) {
      if (!options.silent) {
        showToast(`В наличии только ${stock} шт. — все уже в корзине`);
      }
      return false;
    }
    setCart((items) =>
      items.some(
        (item) => lineKey(item.productId, item.colorId, item.size) === key,
      )
        ? items.map((item) =>
            lineKey(item.productId, item.colorId, item.size) === key
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          )
        : [...items, { productId: current.id, colorId, size, quantity: 1 }],
    );
    if (!options.silent) {
      showToast(
        `«${current.name}» (${selectionText(current, colorId, size)}) в корзине`,
        "Корзина",
        "/cart",
      );
    }
    return true;
  };

  const updateQuantity = (key, quantity) => {
    const line = cartLines.find((item) => item.key === key);
    let next = quantity;
    if (line && line.maxQuantity !== null && next > line.maxQuantity) {
      next = line.maxQuantity;
      showToast(`В наличии только ${line.maxQuantity} шт.`);
    }
    setCart((items) =>
      next < 1
        ? items.filter(
            (item) => lineKey(item.productId, item.colorId, item.size) !== key,
          )
        : items.map((item) =>
            lineKey(item.productId, item.colorId, item.size) === key
              ? { ...item, quantity: next }
              : item,
          ),
    );
  };

  const resetCatalog = () =>
    persistProducts(initialProducts.map(normalizeProduct));

  const importBackup = (data) => {
    const fail = (error) => ({ ok: false, error, message: error });
    const isPlainObject = (val) =>
      Boolean(val) && typeof val === "object" && !Array.isArray(val);

    if (!isPlainObject(data)) {
      return fail("Неверный формат файла резервной копии.");
    }

    const hasProducts = "products" in data;
    const hasPromo = "promo" in data;
    const hasBrandInfo = "brandInfo" in data;
    const hasSettings = "settings" in data;

    if (!hasProducts && !hasPromo && !hasBrandInfo && !hasSettings) {
      return fail("Файл не содержит данных магазина (products, promo, brandInfo, settings).");
    }

    if (hasProducts) {
      if (!Array.isArray(data.products)) {
        return fail("Поле products должно быть списком товаров.");
      }
      const validProducts = data.products.every(
        (item) =>
          isPlainObject(item) &&
          typeof item.name === "string" &&
          item.name.trim().length > 0 &&
          Number.isFinite(Number(item.price)) &&
          Number(item.price) > 0,
      );
      if (!validProducts) {
        return fail("Некорректная структура товаров в резервной копии.");
      }
    }

    if (hasPromo && !isPlainObject(data.promo)) {
      return fail("Поле promo имеет неверный формат.");
    }
    if (hasBrandInfo && !isPlainObject(data.brandInfo)) {
      return fail("Поле brandInfo имеет неверный формат.");
    }
    if (hasSettings) {
      if (!isPlainObject(data.settings)) {
        return fail("Поле settings имеет неверный формат.");
      }
      if (
        data.settings.lowStockThreshold !== undefined &&
        (!Number.isFinite(Number(data.settings.lowStockThreshold)) ||
          Number(data.settings.lowStockThreshold) < 0)
      ) {
        return fail("Некорректное значение lowStockThreshold в настройках.");
      }
    }

    if (hasProducts) {
      const normalized = data.products.map((item) =>
        normalizeProduct({
          ...item,
          id: item.id || crypto.randomUUID(),
        }),
      );
      const res = persistProducts(normalized);
      if (!res.ok) return fail(res.message);
    }

    if (hasPromo) {
      setPromo({
        eyebrow:
          typeof data.promo.eyebrow === "string"
            ? data.promo.eyebrow
            : initialPromo.eyebrow,
        title:
          typeof data.promo.title === "string"
            ? data.promo.title
            : initialPromo.title,
        text:
          typeof data.promo.text === "string"
            ? data.promo.text
            : initialPromo.text,
        active:
          data.promo.active !== undefined
            ? Boolean(data.promo.active)
            : initialPromo.active,
      });
    }

    if (hasBrandInfo) {
      setBrandInfo({
        ...initialBrandInfo,
        ...data.brandInfo,
        whatsappNumber:
          String(data.brandInfo.whatsappNumber || "").trim() ||
          initialBrandInfo.whatsappNumber,
      });
    }

    if (hasSettings) {
      setSettings(data.settings);
    }

    return { ok: true };
  };

  return {
    products,
    promo,
    brandInfo,
    settings,
    cart,
    cartLines,
    cartCount,
    favorites,
    favoriteCount,
    cartTotal,
    toast,
    storageError,
    showToast,
    dismissToast,
    setPromo,
    setBrandInfo,
    setSettings,
    saveProduct,
    removeProduct: (id) =>
      persistProducts(products.filter((item) => item.id !== id)),
    resetCatalog,
    importBackup,
    addToCart,
    updateQuantity,
    removeFromCart: (key) =>
      setCart((items) =>
        items.filter(
          (item) => lineKey(item.productId, item.colorId, item.size) !== key,
        ),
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
