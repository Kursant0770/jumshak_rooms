import {
  ArrowLeft,
  ArrowRight,
  Check,
  Edit3,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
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

const CUSTOM_CATEGORY = "__custom__";
const MAX_IMAGE_SIDE = 1200;

function readAndCompressImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas unavailable"));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const webp = canvas.toDataURL("image/webp", 0.82);
      resolve(
        webp.startsWith("data:image/webp")
          ? webp
          : canvas.toDataURL("image/jpeg", 0.84),
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Не удалось прочитать изображение"));
    };
    img.src = url;
  });
}

function PhotoField({
  label,
  value,
  onChange,
  placeholder,
  markCover = false,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const items = linesOf(value);

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;
    setBusy(true);
    setError("");
    try {
      const encoded = await Promise.all(files.map(readAndCompressImage));
      const next = [...items, ...encoded].join("\n");
      onChange(next);
    } catch {
      setError("Не удалось загрузить одно из фото. Попробуйте JPG, PNG или WebP.");
    } finally {
      setBusy(false);
    }
  };

  const removeAt = (idx) => {
    onChange(items.filter((_, i) => i !== idx).join("\n"));
  };

  return (
    <div className="photo-field">
      <div className="photo-field__head">
        <span>{label}</span>
        <label className="admin-upload-btn">
          <input
            type="file"
            accept="image/*"
            multiple
            hidden
            disabled={busy}
            onChange={handleFiles}
          />
          <Upload size={14} aria-hidden="true" />
          <span>{busy ? "Сжимаем..." : "Загрузить фото"}</span>
        </label>
      </div>
      {error && <p className="photo-field__error">{error}</p>}
      {items.length > 0 && (
        <div className="admin-photo-thumbs">
          {items.map((src, idx) => (
            <div className="admin-photo-thumb" key={`${idx}-${src.slice(0, 32)}`}>
              <img src={src} alt="" />
              {markCover && idx === 0 && <em>Обложка</em>}
              <button
                type="button"
                className="admin-photo-thumb__remove"
                onClick={() => removeAt(idx)}
                aria-label={`Удалить фото ${idx + 1}`}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
      <textarea
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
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
    category: String(form.category || "").trim() || "Кофточки",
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
  storageError,
}) {
  const [editing, setEditing] = useState(null);
  const [customCategoryMode, setCustomCategoryMode] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [activeTab, setActiveTab] = useState("products");
  const draft = editing || toForm(emptyProduct);
  const categoryOptions = [
    ...new Set([
      ...CATEGORIES,
      ...products.map((item) => item.category).filter(Boolean),
    ]),
  ];
  const isCustomCategory =
    customCategoryMode ||
    (Boolean(draft.category) && !categoryOptions.includes(draft.category));

  const openEditor = (product) => {
    setCustomCategoryMode(false);
    setSaveError("");
    setEditing(toForm(product));
  };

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
    const result = saveProduct(fromForm(draft));
    if (result && !result.ok) {
      setNotice("");
      setSaveError(result.message);
      return;
    }
    setSaveError("");
    setEditing(null);
    showNotice("Товар сохранён");
  };

  const handleDelete = (id) => {
    if (confirmId === id) {
      const result = removeProduct(id);
      setConfirmId(null);
      if (result && !result.ok) {
        setNotice("");
        return;
      }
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

  const fillAllStock = (value) => {
    const next = {};
    for (const color of draft.colors) {
      for (const size of draftSizes) {
        next[variantKey(color.id, size)] = value;
      }
    }
    updateDraft("stock", next);
  };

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

        {storageError && (
          <p className="admin-storage-error" role="alert">
            {storageError}
          </p>
        )}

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
              onClick={() => openEditor(emptyProduct)}
            >
              <Plus size={17} /> Добавить вещь
            </button>
          </div>
          <div className="admin-table">
            {products.map((product) => {
              const status = productStatus(product, settings.lowStockThreshold);
              return (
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
                  <span
                    className={`admin-product__stock admin-product__stock--${status}`}
                  >
                    {stockSummary(product, settings.lowStockThreshold)}
                  </span>
                </div>
                <strong>{product.price.toLocaleString("ru-RU")} сом</strong>
                <span className="admin-badge">{product.badge || "—"}</span>
                <div className="admin-actions">
                  <button
                    type="button"
                    onClick={() => openEditor(product)}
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
              );
            })}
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
              <div className="admin-category-field">
                <label>
                  <span>Категория</span>
                  <select
                    value={isCustomCategory ? CUSTOM_CATEGORY : draft.category}
                    onChange={(event) => {
                      const val = event.target.value;
                      if (val === CUSTOM_CATEGORY) {
                        setCustomCategoryMode(true);
                        updateDraft("category", "");
                      } else {
                        setCustomCategoryMode(false);
                        updateDraft("category", val);
                      }
                    }}
                  >
                    {categoryOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                    <option value={CUSTOM_CATEGORY}>+ Новая категория…</option>
                  </select>
                </label>
                {isCustomCategory && (
                  <label>
                    <span>Название новой категории</span>
                    <input
                      required
                      placeholder="Например: Платья"
                      value={draft.category}
                      onChange={(event) =>
                        updateDraft("category", event.target.value)
                      }
                    />
                  </label>
                )}
              </div>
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
              <div className="wide">
                <PhotoField
                  label="Фото товара — загрузите с устройства или вставьте ссылки (первое — обложка)"
                  placeholder="/products/my-item/1-1280.webp"
                  value={draft.imagesText}
                  onChange={(val) => updateDraft("imagesText", val)}
                  markCover
                />
              </div>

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
                    <div className="color-editor__images">
                      <PhotoField
                        label="Свои фото цвета (необязательно)"
                        placeholder="Ссылка или загрузка с устройства"
                        value={color.imagesText}
                        onChange={(val) =>
                          updateColor(color.id, "imagesText", val)
                        }
                      />
                    </div>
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
                  Пусто — остаток не ведётся (вещь считается в наличии). Если по
                  всем вариантам поставить <strong>0</strong>, покупатели увидят
                  на сайте метку «Нет в наличии» и не смогут добавить товар в
                  корзину.
                </p>
                <div className="stock-quick-actions">
                  <button
                    type="button"
                    className="stock-quick-btn stock-quick-btn--out"
                    onClick={() => fillAllStock("0")}
                  >
                    Нет в наличии (0)
                  </button>
                  <button
                    type="button"
                    className="stock-quick-btn"
                    onClick={() => fillAllStock("")}
                  >
                    Сбросить учёт (в наличии)
                  </button>
                </div>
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
            {saveError && (
              <p className="form-save-error" role="alert">
                {saveError}
              </p>
            )}
            <button type="submit" className="button button--dark save-product">
              <Save size={17} /> Сохранить
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
