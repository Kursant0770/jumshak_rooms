import { useEffect, useMemo, useState } from "react";
import { initialProducts, initialPromo } from "../data/catalog";

const PRODUCTS_KEY = "jumshak-products-v2";
const PROMO_KEY = "jumshak-promo-v2";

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
  const [cart, setCart] = useState([]);

  useEffect(
    () => localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products)),
    [products],
  );
  useEffect(
    () => localStorage.setItem(PROMO_KEY, JSON.stringify(promo)),
    [promo],
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price, 0),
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
    cartTotal,
    setPromo,
    saveProduct,
    removeProduct: (id) =>
      setProducts((items) => items.filter((item) => item.id !== id)),
    addToCart: (product) => setCart((items) => [...items, product]),
    clearCart: () => setCart([]),
  };
}
