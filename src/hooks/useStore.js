import { useEffect, useMemo, useState } from "react";
import { initialProducts, initialPromo } from "../data/catalog";

const PRODUCTS_KEY = "jumshak-products-v2";
const PROMO_KEY = "jumshak-promo-v2";
const CART_KEY = "jumshak-cart-v1";
const FAVORITES_KEY = "jumshak-favorites-v1";

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

export function useStore() {
  const [products, setProducts] = useState(() =>
    load(PRODUCTS_KEY, initialProducts),
  );
  const [promo, setPromo] = useState(() => load(PROMO_KEY, initialPromo));
  const [cart, setCart] = useState(() => load(CART_KEY, []));
  const [favorites, setFavorites] = useState(() => load(FAVORITES_KEY, []));

  useEffect(
    () => localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products)),
    [products],
  );
  useEffect(
    () => localStorage.setItem(PROMO_KEY, JSON.stringify(promo)),
    [promo],
  );
  useEffect(() => localStorage.setItem(CART_KEY, JSON.stringify(cart)), [cart]);
  useEffect(
    () => localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)),
    [favorites],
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
    cart,
    favorites,
    cartTotal,
    setPromo,
    saveProduct,
    removeProduct: (id) =>
      setProducts((items) => items.filter((item) => item.id !== id)),
    addToCart: (product, size = "M") =>
      setCart((items) => {
        const found = items.find(
          (item) => item.id === product.id && item.size === size,
        );
        return found
          ? items.map((item) =>
              item === found ? { ...item, quantity: item.quantity + 1 } : item,
            )
          : [...items, { ...product, size, quantity: 1 }];
      }),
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
    toggleFavorite: (id) =>
      setFavorites((items) =>
        items.includes(id)
          ? items.filter((item) => item !== id)
          : [...items, id],
      ),
    clearCart: () => setCart([]),
  };
}
