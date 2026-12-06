import {
  ArrowLeft,
  ArrowRight,
  Check,
  Edit3,
  LogOut,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "./Header";
import {
  DEFAULT_COLOR_ID,
  STOCK_LABELS,
  cleanList,
  normalizeProduct,
  normalizeStock,
  productStatus,
  variantKey,
} from "../lib/product";

const CATEGORIES = [
  "Кофточки",
  "Кардиганы",
  "Жакеты",
  "Свитера",
  "Юбки",
  "Брюки",
  "Аксессуары",
];

// Новый товар без фото: пока ссылки не добавлены, витрина покажет
// аккуратную заглушку, а не случайную картинку.
const emptyProduct = normalizeProduct({
  name: "",
  category: "Кофточки",
  price: "",
  oldPrice: "",
  images: [],
  colors: [{ id: DEFAULT_COLOR_ID, name: "Основной" }],
  sizes: ["Стандарт"],
  composition: "",
  badge: "",
  description: "",
});

const linesOf = (text) =>
  String(text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

// Товар → состояние формы (списки редактируются как текст).
function toForm(product) {
  const normalized = normalizeProduct(product);
  return {
    ...normalized,
    price: normalized.price || "",
    oldPrice: normalized.oldPrice || "",
    imagesText: normalized.images.join("\n"),
    sizesText: normalized.sizes.join(", "),
    colors: normalized.colors.map((color) => ({
      ...color,
      imagesText: color.images.join("\n"),
    })),
    stock: Object.fromEntries(
      normalized.variants.map((variant) => [
        variantKey(variant.colorId, variant.size),
        variant.stock === null ? "" : String(variant.stock),
      ]),
    ),
    specsText: normalized.specs
      .map((spec) => `${spec.label}: ${spec.value}`)
      .join("\n"),
  };
}

// Состояние формы → товар.
function fromForm(form) {
  const {
    imagesText,
    sizesText,
    stock,
    specsText,
    colors: formColors,
    ...rest
  } = form;
  const sizes = cleanList(sizesText);
  const colors = formColors.map((color) => ({
    id: color.id,
    name: color.name,
    hex: color.hex,
    images: linesOf(color.imagesText),
  }));
  const finalSizes = sizes.length ? sizes : ["Стандарт"];
  return {
    ...rest,
    price: Number(form.price),
    oldPrice: form.oldPrice ? Number(form.oldPrice) : undefined,
    images: linesOf(imagesText),
    image: linesOf(imagesText)[0] || "",
    sizes: finalSizes,
    colors,
    variants: colors.flatMap((color) =>
      finalSizes.map((size) => ({
        colorId: color.id,
        size,
        stock: normalizeStock(stock[variantKey(color.id, size)]),
      })),
    ),
    specs: linesOf(specsText).map((line) => {
      const index = line.indexOf(":");
      return index > 0
        ? { label: line.slice(0, index).trim(), value: line.slice(index + 1).trim() }
        : { label: line, value: "" };
    }),
  };
}

function stockSummary(product, threshold) {
  const tracked = product.variants.filter((variant) => variant.stock !== null);
  if (!tracked.length) return "остаток не ведётся";
  const total = tracked.reduce((sum, variant) => sum + variant.stock, 0);
  return `${STOCK_LABELS[productStatus(product, threshold)]} · ${total} шт.`;
}

export default function Admin({
  products,
  promo,
  brandInfo,
  setPromo,
  setBrandInfo,
  settings,
  setSettings,
  saveProduct,
  removeProduct,
}) {
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [activeTab, setActiveTab] = useState("products");
  const draft = editing || toForm(emptyProduct);

  useEffect(() => {
    if (!editing) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setEditing(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editing]);

  const showNotice = (text) => {
    setNotice(text);
    setTimeout(() => setNotice(""), 2600);
  };

  const persistProduct = (event) => {
    event.preventDefault();
    saveProduct(fromForm(draft));
    setEditing(null);
    showNotice("Товар сохранён");
  };

  const handleDelete = (id) => {
    if (confirmId === id) {
      removeProduct(id);
      setConfirmId(null);
      showNotice("Товар удалён");
    } else {
      setConfirmId(id);
      setTimeout(() => {
        setConfirmId((curr) => (curr === id ? null : curr));
      }, 3000);
    }
  };

  const updateDraft = (key, value) => setEditing({ ...draft, [key]: value });
  const draftSizes = cleanList(draft.sizesText).length
    ? cleanList(draft.sizesText)
    : ["Стандарт"];
  const updateColor = (colorId, key, value) =>
    updateDraft(
      "colors",
      draft.colors.map((color) =>
        color.id === colorId ? { ...color, [key]: value } : color,
      ),
    );
  const addColor = () =>
    updateDraft("colors", [
      ...draft.colors,
      {
        id: `c-${Date.now().toString(36)}`,
        name: "",
        hex: "",
        imagesText: "",
      },
    ]);
  const removeColor = (colorId) =>
    updateDraft(
      "colors",
      draft.colors.filter((color) => color.id !== colorId),
    );
  const updateStock = (colorId, size, value) =>
    updateDraft("stock", {
      ...draft.stock,
      [variantKey(colorId, size)]: value,
    });

  const logout = () => {
    sessionStorage.removeItem("jumshak-admin-authorized");
    window.location.reload();
  };

  return (
    <main className="admin-page">
      <aside className="admin-sidebar">
        <Logo />
        <p>управление магазином</p>
        <nav>
          <a
            className={activeTab === "products" ? "active" : ""}
            href="#products"
            onClick={() => setActiveTab("products")}
          >
            Товары
          </a>
          <a
            className={activeTab === "promo" ? "active" : ""}
            href="#promo"
            onClick={() => setActiveTab("promo")}
          >
            Акция недели
          </a>
          <a
            className={activeTab === "stock" ? "active" : ""}
            href="#stock-settings"
            onClick={() => setActiveTab("stock")}
          >
            Наличие
          </a>
          <a
            className={activeTab === "contacts" ? "active" : ""}
            href="#contacts-settings"
            onClick={() => setActiveTab("contacts")}
          >
            Контакты
          </a>
          <Link to="/">Открыть витрину <ArrowRight size={14} aria-hidden="true" /></Link>
        </nav>
        <div className="admin-sidebar__foot">
          <small>
            jumshak.rooms
            <br />
            локальная админка
          </small>
          <button
            type="button"
            className="admin-logout"
            onClick={logout}
            title="Выйти из админки"
          >
            <LogOut size={14} /> Выйти
          </button>
        </div>
      </aside>
      <section className="admin-content">
        <header>
          <div>
            <Link className="back-link" to="/">
              <ArrowLeft size={16} /> К витрине
            </Link>
            <h1>Добрый день ♡</h1>
            <p>Здесь можно менять ассортимент, акции и контакты магазина.</p>
          </div>
          {notice && <span className="notice">{notice}</span>}
        </header>

        <section className="admin-section" id="products">
          <div className="admin-title">
            <div>
              <p className="eyebrow">каталог</p>
              <h2>
                Товары <span>{products.length}</span>
              </h2>
            </div>
            <button
              type="button"
              className="button button--dark"
              onClick={() => setEditing(toForm(emptyProduct))}
            >
              <Plus size={17} /> Добавить вещь
            </button>
          </div>
          <div className="admin-table">
            {products.map((product) => (
              <div className="admin-product" key={product.id}>
                {product.image ? (
                  <img src={product.image} alt={product.name} />
                ) : (
                  <span className="admin-product__noimg">нет фото</span>
                )}
                <div className="admin-product__meta">
                  <b>{product.name}</b>
                  <span>
                    {product.category} · {product.color}
                  </span>
                  <span className="admin-product__stock">
                    {stockSummary(product, settings.lowStockThreshold)}
                  </span>
                </div>
                <strong>{product.price.toLocaleString("ru-RU")} сом</strong>
                <span className="admin-badge">{product.badge || "—"}</span>
                <div className="admin-actions">
                  <button
                    type="button"
                    onClick={() => setEditing(toForm(product))}
                    aria-label={`Изменить ${product.name}`}
                  >
                    <Edit3 size={17} />
                  </button>
                  <button
                    type="button"
                    className={
                      confirmId === product.id ? "is-confirming" : undefined
                    }
                    onClick={() => handleDelete(product.id)}
                    aria-label={
                      confirmId === product.id
                        ? `Подтвердить удаление ${product.name}`
                        : `Удалить ${product.name}`
                    }
                    title={
                      confirmId === product.id
                        ? "Нажмите ещё раз для удаления"
                        : "Удалить"
                    }
                  >
                    {confirmId === product.id ? (
                      <Check size={17} />
                    ) : (
                      <Trash2 size={17} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-section promo-editor" id="promo">
          <div>
            <p className="eyebrow">витрина</p>
            <h2>Акция недели</h2>
            <p>Этот блок показывается между каталогом и историей бренда.</p>
          </div>
          <div className="promo-form">
            <label>
              <span>Подзаголовок (eyebrow)</span>
              <input
                value={promo.eyebrow || ""}
                onChange={(event) =>
                  setPromo({ ...promo, eyebrow: event.target.value })
                }
              />
            </label>
            <label>
              <span>Заголовок</span>
              <input
                value={promo.title}
                onChange={(event) =>
                  setPromo({ ...promo, title: event.target.value })
                }
              />
            </label>
            <label>
              <span>Текст</span>
              <textarea
                value={promo.text}
                onChange={(event) =>
                  setPromo({ ...promo, text: event.target.value })
                }
              />
            </label>
            <div className="two-fields">
              <label>
                <span>Промокод</span>
                <input
                  value={promo.code}
                  onChange={(event) =>
                    setPromo({ ...promo, code: event.target.value })
                  }
                />
              </label>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={promo.active}
                  onChange={(event) =>
                    setPromo({ ...promo, active: event.target.checked })
                  }
                />
                <span>Показывать на сайте</span>
              </label>
            </div>
          </div>
        </section>

        <section className="admin-section promo-editor" id="stock-settings">
          <div>
            <p className="eyebrow">остатки</p>
            <h2>Наличие</h2>
            <p>
              Если остаток варианта (цвет + размер) не больше этого числа,
              на сайте показывается «Заканчивается».
            </p>
          </div>
          <div className="promo-form">
            <label>
              <span>Порог «Заканчивается», шт.</span>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={settings.lowStockThreshold}
                onChange={(event) =>
                  setSettings({ lowStockThreshold: event.target.value })
                }
              />
            </label>
          </div>
        </section>

        <section
          className="admin-section promo-editor"
          id="contacts-settings"
        >
          <div>
            <p className="eyebrow">связь и заказы</p>
            <h2>Контакты магазина</h2>
            <p>
              Укажите реальный номер WhatsApp (например, 996700123456), чтобы
              кнопки заказов в корзине и контактах вели напрямую в чат.
            </p>
          </div>
          <div className="promo-form">
            <label>
              <span>Номер WhatsApp (необязательно)</span>
              <input
                placeholder="Например: 996700123456"
                value={brandInfo?.whatsappNumber || ""}
                onChange={(event) =>
                  setBrandInfo({
                    ...brandInfo,
                    whatsappNumber: event.target.value,
                  })
                }
              />
            </label>
            <label>
              <span>Instagram</span>
              <input
                value={brandInfo?.instagramUrl || ""}
                onChange={(event) =>
                  setBrandInfo({
                    ...brandInfo,
                    instagramUrl: event.target.value,
                  })
                }
              />
            </label>
            <label>
              <span>Город</span>
              <input
                value={brandInfo?.city || ""}
                onChange={(event) =>
                  setBrandInfo({ ...brandInfo, city: event.target.value })
                }
              />
            </label>
          </div>
        </section>
      </section>

      {editing && (
        <div
          className="modal-layer"
          role="dialog"
          aria-modal="true"
          onClick={(event) => {
            if (event.target === event.currentTarget) setEditing(null);
          }}
        >
          <form className="product-form" onSubmit={persistProduct}>
            <div className="form-head">
              <h2>{draft.id ? "Изменить товар" : "Новая вещь"}</h2>
              <button
                type="button"
                aria-label="Закрыть окно"
                onClick={() => setEditing(null)}
              >
                <X size={20} />
              </button>
            </div>
            <div className="form-grid">
              <label>
                <span>Название</span>
                <input
                  required
                  value={draft.name}
                  onChange={(event) => updateDraft("name", event.target.value)}
                />
              </label>
              <label>
                <span>Категория</span>
                <select
                  value={draft.category}
                  onChange={(event) =>
                    updateDraft("category", event.target.value)
                  }
                >
                  {CATEGORIES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Цена, сом</span>
                <input
                  required
                  type="number"
                  min="1"
                  value={draft.price}
                  onChange={(event) => updateDraft("price", event.target.value)}
                />
              </label>
              <label>
                <span>Цена до скидки</span>
                <input
                  type="number"
                  min="0"
                  value={draft.oldPrice || ""}
                  onChange={(event) =>
                    updateDraft("oldPrice", event.target.value)
                  }
                />
              </label>
              <label>
                <span>Размеры (через запятую)</span>
                <input
                  placeholder="S, M, L или Стандарт"
                  value={draft.sizesText}
                  onChange={(event) =>
                    updateDraft("sizesText", event.target.value)
                  }
                />
              </label>
              <label>
                <span>Бейдж</span>
                <input
                  placeholder="Новинка, Хит, 3 цвета"
                  value={draft.badge || ""}
                  onChange={(event) => updateDraft("badge", event.target.value)}
                />
              </label>
              <label>
                <span>Состав</span>
                <input
                  placeholder="Например: кашемир / хлопок"
                  value={draft.composition || ""}
                  onChange={(event) =>
                    updateDraft("composition", event.target.value)
                  }
                />
              </label>
              <label className="wide">
                <span>Фото товара — по одной ссылке в строке, первое — обложка</span>
                <textarea
                  placeholder="/products/my-item/1-1280.webp"
                  value={draft.imagesText}
                  onChange={(event) =>
                    updateDraft("imagesText", event.target.value)
                  }
                />
              </label>

              <fieldset className="wide variant-editor">
                <legend>Цвета</legend>
                {draft.colors.map((color, index) => (
                  <div className="color-editor" key={color.id}>
                    <label>
                      <span>Название цвета</span>
                      <input
                        required
                        placeholder="Молочный"
                        value={color.name}
                        onChange={(event) =>
                          updateColor(color.id, "name", event.target.value)
                        }
                      />
                    </label>
                    <label className="color-editor__hex">
                      <span>Оттенок</span>
                      <input
                        type="color"
                        value={color.hex || "#d9cfc2"}
                        onChange={(event) =>
                          updateColor(color.id, "hex", event.target.value)
                        }
                      />
                    </label>
                    <label className="color-editor__images">
                      <span>Свои фото цвета (необязательно, по строке)</span>
                      <textarea
                        value={color.imagesText}
                        onChange={(event) =>
                          updateColor(color.id, "imagesText", event.target.value)
                        }
                      />
                    </label>
                    <button
                      type="button"
                      className="color-editor__remove"
                      onClick={() => removeColor(color.id)}
                      disabled={draft.colors.length === 1}
                      aria-label={`Удалить цвет ${color.name || index + 1}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                <button type="button" className="add-color" onClick={addColor}>
                  <Plus size={16} /> Добавить цвет
                </button>
              </fieldset>

              <fieldset className="wide variant-editor">
                <legend>Остатки по цвету и размеру, шт.</legend>
                <p className="variant-hint">
                  Пусто — остаток не ведётся (вещь считается в наличии). 0 —
                  нет в наличии, такой вариант нельзя добавить в корзину.
                </p>
                <div className="stock-matrix-wrap">
                  <table className="stock-matrix">
                    <thead>
                      <tr>
                        <th scope="col">Цвет</th>
                        {draftSizes.map((size) => (
                          <th scope="col" key={size}>
                            {size}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {draft.colors.map((color, index) => (
                        <tr key={color.id}>
                          <th scope="row">{color.name || `Цвет ${index + 1}`}</th>
                          {draftSizes.map((size) => (
                            <td key={size}>
                              <input
                                type="number"
                                min="0"
                                inputMode="numeric"
                                placeholder="—"
                                aria-label={`Остаток: ${color.name || `цвет ${index + 1}`}, ${size}`}
                                value={draft.stock[variantKey(color.id, size)] ?? ""}
                                onChange={(event) =>
                                  updateStock(color.id, size, event.target.value)
                                }
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </fieldset>

              <label className="wide">
                <span>Характеристики — «Название: значение», по строке</span>
                <textarea
                  placeholder={"Длина: 62 см\nПосадка: свободная"}
                  value={draft.specsText}
                  onChange={(event) =>
                    updateDraft("specsText", event.target.value)
                  }
                />
              </label>
              <label className="wide">
                <span>Описание вещи</span>
                <textarea
                  placeholder="Мягкая посадка, приятная к телу ткань..."
                  value={draft.description || ""}
                  onChange={(event) =>
                    updateDraft("description", event.target.value)
                  }
                />
              </label>
            </div>
            <button type="submit" className="button button--dark save-product">
              <Save size={17} /> Сохранить
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
