import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Edit3,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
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

const BRAND_SWATCHES = [
  { name: "Молочный", hex: "#f5f0e8" },
  { name: "Слоновая кость", hex: "#ebe2d3" },
  { name: "Бежевый", hex: "#d9c8b4" },
  { name: "Песочный", hex: "#c8b094" },
  { name: "Кэмел", hex: "#b48a64" },
  { name: "Тауп", hex: "#8f7e70" },
  { name: "Какао", hex: "#6e5646" },
  { name: "Шоколад", hex: "#4a3529" },
  { name: "Серый", hex: "#9e9a95" },
  { name: "Графит", hex: "#4b4a48" },
  { name: "Чёрный", hex: "#24211f" },
  { name: "Пудра", hex: "#e3c5c0" },
  { name: "Бордо", hex: "#6e2c32" },
  { name: "Олива", hex: "#6d7355" },
  { name: "Деним", hex: "#5c7185" },
  { name: "Небесный", hex: "#b6c7d6" },
];

const normalizeHex = (value) => {
  const clean = String(value || "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) return clean.toLowerCase();
  return "#d9cfc2";
};

const hexToHsv = (hex) => {
  const clean = normalizeHex(hex).slice(1);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : Math.round((d / max) * 100);
  const v = Math.round(max * 100);
  return { h, s, v };
};

const hsvToHex = ({ h, s, v }) => {
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const val = Math.max(0, Math.min(100, v)) / 100;
  const c = val * sat;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = val - c;
  let r;
  let g;
  let b;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (n) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

function AdminColorPicker({ value, onChange, ariaLabelledBy }) {
  const currentHex = normalizeHex(value);
  const [open, setOpen] = useState(false);
  const [hsv, setHsv] = useState(() => hexToHsv(currentHex));
  const [hexInput, setHexInput] = useState(null);
  const rootRef = useRef(null);
  const svRef = useRef(null);
  const hueRef = useRef(null);
  const displayedHex = hexInput !== null ? hexInput : currentHex;

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  const applyHsv = (next) => {
    setHsv(next);
    setHexInput(null);
    onChange(hsvToHex(next));
  };

  const updateSvFromPointer = (clientX, clientY) => {
    const rect = svRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    const s = Math.round(
      Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)) * 100,
    );
    const v = Math.round(
      (1 - Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))) * 100,
    );
    applyHsv({ ...hsv, s, v });
  };

  const updateHueFromPointer = (clientX) => {
    const rect = hueRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return;
    const h = Math.round(
      Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)) * 359,
    );
    applyHsv({ ...hsv, h });
  };

  const handleHexInput = (raw) => {
    const formatted = raw.startsWith("#") ? raw : `#${raw}`;
    setHexInput(formatted);
    if (/^#[0-9a-fA-F]{6}$/.test(formatted)) {
      const nextHex = formatted.toLowerCase();
      setHsv(hexToHsv(nextHex));
      onChange(nextHex);
    }
  };

  return (
    <div ref={rootRef} className="color-picker">
      <button
        type="button"
        className="color-picker__trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={ariaLabelledBy}
        onClick={() => {
          if (!open) setHsv(hexToHsv(currentHex));
          setOpen((prev) => !prev);
        }}
      >
        <span
          className="color-picker__swatch"
          style={{ backgroundColor: currentHex }}
        />
      </button>
      {open && (
        <div
          className="color-picker__popover"
          role="dialog"
          aria-label="Выбор оттенка"
        >
          <div
            ref={svRef}
            className="color-picker__sv"
            style={{ backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              updateSvFromPointer(event.clientX, event.clientY);
            }}
            onPointerMove={(event) => {
              if (event.buttons === 0 && event.pointerType === "mouse") return;
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                updateSvFromPointer(event.clientX, event.clientY);
              }
            }}
          >
            <span
              className="color-picker__thumb"
              style={{ left: `${hsv.s}%`, top: `${100 - hsv.v}%` }}
            />
          </div>
          <div
            ref={hueRef}
            className="color-picker__hue"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              updateHueFromPointer(event.clientX);
            }}
            onPointerMove={(event) => {
              if (event.buttons === 0 && event.pointerType === "mouse") return;
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                updateHueFromPointer(event.clientX);
              }
            }}
          >
            <span
              className="color-picker__hue-thumb"
              style={{ left: `${(hsv.h / 359) * 100}%` }}
            />
          </div>
          <span className="color-picker__title">Оттенки палитры</span>
          <div className="color-picker__grid">
            {BRAND_SWATCHES.map((swatch) => {
              const active = currentHex === swatch.hex;
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  title={`${swatch.name} (${swatch.hex})`}
                  aria-label={swatch.name}
                  className={
                    active
                      ? "color-picker__dot color-picker__dot--active"
                      : "color-picker__dot"
                  }
                  style={{ backgroundColor: swatch.hex }}
                  onClick={() => {
                    setHsv(hexToHsv(swatch.hex));
                    setHexInput(null);
                    onChange(swatch.hex);
                    setOpen(false);
                  }}
                />
              );
            })}
          </div>
          <div className="color-picker__footer">
            <span
              className="color-picker__preview"
              style={{ backgroundColor: currentHex }}
            />
            <input
              type="text"
              className="color-picker__hex-input"
              value={displayedHex}
              maxLength={7}
              aria-label="HEX-код цвета"
              onChange={(event) => handleHexInput(event.target.value)}
              onBlur={() => setHexInput(null)}
            />
            <button
              type="button"
              className="color-picker__apply-btn"
              onClick={() => {
                if (hexInput && /^#[0-9a-fA-F]{6}$/.test(hexInput)) {
                  onChange(hexInput.toLowerCase());
                }
                setHexInput(null);
                setOpen(false);
              }}
            >
              Применить
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminSelect({
  value,
  options,
  onChange,
  ariaLabel,
  ariaLabelledBy,
  placeholder = "Выберите…",
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={open ? "admin-select admin-select--open" : "admin-select"}
    >
      <button
        type="button"
        className="admin-select__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="admin-select__value">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          size={15}
          className="admin-select__chevron"
          aria-hidden="true"
        />
      </button>
      {open && (
        <div
          className="admin-select__menu"
          role="listbox"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={[
                  "admin-select__option",
                  isSelected ? "admin-select__option--active" : "",
                  opt.accent ? "admin-select__option--accent" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                <span>{opt.label}</span>
                {isSelected && <Check size={14} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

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
  resetCatalog,
  importBackup,
  storageError,
}) {
  const [editing, setEditing] = useState(null);
  const [customCategoryMode, setCustomCategoryMode] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [activeTab, setActiveTab] = useState("products");
  const [productQuery, setProductQuery] = useState("");
  const [productCategory, setProductCategory] = useState("Все");
  const [productStockFilter, setProductStockFilter] = useState("all");
  const [newPromoCode, setNewPromoCode] = useState("");
  const [newPromoPercent, setNewPromoPercent] = useState("10");
  const [newPromoScope, setNewPromoScope] = useState("all");
  const [promoCodeError, setPromoCodeError] = useState("");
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

  const isModalOpen = Boolean(editing);

  useEffect(() => {
    if (!isModalOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape") setEditing(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isModalOpen]);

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

  const duplicateProduct = (product) => {
    setCustomCategoryMode(false);
    setSaveError("");
    const form = toForm(product);
    setEditing({
      ...form,
      id: "",
      name: `${form.name} (копия)`,
    });
  };

  const promoCodes = Array.isArray(promo?.codes) ? promo.codes : [];

  const updatePromoCodes = (nextCodes) => {
    setPromo({
      ...promo,
      codes: nextCodes,
    });
  };

  const addPromoCode = (event) => {
    event.preventDefault();
    const cleaned = newPromoCode.trim().toUpperCase();
    if (!cleaned) {
      setPromoCodeError("Введите код промокода.");
      return;
    }
    if (promoCodes.some((item) => item.code.toUpperCase() === cleaned)) {
      setPromoCodeError("Такой промокод уже есть.");
      return;
    }
    const percent = Math.min(90, Math.max(1, Math.round(Number(newPromoPercent) || 10)));
    updatePromoCodes([
      ...promoCodes,
      {
        id: `promo-${Date.now().toString(36)}`,
        code: cleaned,
        discountPercent: percent,
        scope: newPromoScope === "second" ? "second" : "all",
        active: true,
      },
    ]);
    setNewPromoCode("");
    setNewPromoPercent("10");
    setPromoCodeError("");
    showNotice(`Промокод ${cleaned} добавлен`);
  };

  const togglePromoCode = (id) =>
    updatePromoCodes(
      promoCodes.map((item) =>
        item.id === id ? { ...item, active: !item.active } : item,
      ),
    );

  const updatePromoCodeField = (id, field, value) =>
    updatePromoCodes(
      promoCodes.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );

  const removePromoCode = (id) =>
    updatePromoCodes(promoCodes.filter((item) => item.id !== id));

  const filteredProducts = products.filter((product) => {
    if (productCategory !== "Все" && product.category !== productCategory) {
      return false;
    }
    const status = productStatus(product, settings.lowStockThreshold);
    if (productStockFilter !== "all" && status !== productStockFilter) {
      return false;
    }
    const q = productQuery.trim().toLowerCase();
    if (!q) return true;
    return `${product.name} ${product.category} ${product.color} ${product.badge || ""}`
      .toLowerCase()
      .includes(q);
  });

  const stockStats = products.reduce(
    (acc, product) => {
      const tracked = product.variants.some((v) => v.stock !== null);
      const status = productStatus(product, settings.lowStockThreshold);
      acc.total += 1;
      if (!tracked) acc.untracked += 1;
      acc[status] += 1;
      return acc;
    },
    { total: 0, in: 0, low: 0, out: 0, untracked: 0 },
  );

  const exportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      products,
      promo,
      brandInfo,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `jumshak-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showNotice("Резервная копия скачана");
  };

  const handleImportFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = importBackup(parsed);
      if (res?.ok) showNotice("Данные импортированы");
    } catch {
      showNotice("Не удалось прочитать JSON-файл");
    }
  };

  const handleResetCatalog = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    const res = resetCatalog();
    setConfirmReset(false);
    if (res?.ok) showNotice("Каталог сброшен к исходному");
  };

  let storageKb;
  try {
    let chars = 0;
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key?.startsWith("jumshak-")) {
        chars += (localStorage.getItem(key) || "").length;
      }
    }
    storageKb = Math.round((chars * 2) / 1024);
  } catch {
    storageKb = 0;
  }

  const tabs = [
    { id: "products", label: "Товары", count: products.length },
    { id: "promo", label: "Промокоды и акция", count: promoCodes.filter((c) => c.active).length },
    { id: "stock", label: "Наличие", count: stockStats.out + stockStats.low },
    { id: "contacts", label: "Контакты" },
    { id: "tools", label: "Инструменты" },
  ];

  return (
    <main className="admin-page">
      <aside className="admin-sidebar">
        <Logo />
        <p>управление магазином</p>
        <nav aria-label="Разделы админки">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={activeTab === tab.id ? "active" : undefined}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.label}</span>
              {tab.count > 0 && <b>{tab.count}</b>}
            </button>
          ))}
          <Link to="/">
            Открыть витрину <ArrowRight size={14} aria-hidden="true" />
          </Link>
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

        {activeTab === "products" && (
        <section className="admin-section" id="products">
          <div className="admin-title">
            <div>
              <p className="eyebrow">каталог</p>
              <h2>
                Товары <span>{filteredProducts.length} / {products.length}</span>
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
          <div className="admin-filters">
            <input
              type="search"
              placeholder="Поиск по названию, цвету, бейджу..."
              value={productQuery}
              onChange={(event) => setProductQuery(event.target.value)}
              aria-label="Поиск товаров"
            />
            <AdminSelect
              value={productCategory}
              onChange={setProductCategory}
              ariaLabel="Фильтр по категории"
              options={[
                { value: "Все", label: "Все категории" },
                ...categoryOptions.map((cat) => ({ value: cat, label: cat })),
              ]}
            />
            <AdminSelect
              value={productStockFilter}
              onChange={setProductStockFilter}
              ariaLabel="Фильтр по наличию"
              options={[
                { value: "all", label: "Любое наличие" },
                { value: "in", label: "В наличии" },
                { value: "low", label: "Заканчивается" },
                { value: "out", label: "Нет в наличии" },
              ]}
            />
          </div>
          <div className="admin-table">
            {filteredProducts.map((product) => {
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
                    title="Изменить"
                  >
                    <Edit3 size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateProduct(product)}
                    aria-label={`Дублировать ${product.name}`}
                    title="Дублировать"
                  >
                    <Copy size={16} />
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
            {filteredProducts.length === 0 && (
              <p className="admin-empty">По выбранным фильтрам товаров нет.</p>
            )}
          </div>
        </section>
        )}

        {activeTab === "promo" && (
        <div className="admin-stack">
        <section className="admin-section promo-editor" id="promo">
          <div>
            <p className="eyebrow">витрина</p>
            <h2>Акция недели</h2>
            <p>
              Баннер показывается на главной (под фото) и внизу страницы
              «Каталог».
            </p>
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
                <span>Промокод на баннере</span>
                <input
                  value={promo.code}
                  onChange={(event) =>
                    setPromo({ ...promo, code: event.target.value.toUpperCase() })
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
                <span>Показывать баннер на сайте</span>
              </label>
            </div>
          </div>
        </section>

        <section className="admin-section promo-editor" id="promo-codes">
          <div>
            <p className="eyebrow">скидки в корзине</p>
            <h2>Промокоды</h2>
            <p>
              Создавайте любые промокоды, задавайте процент скидки и условие
              применения в корзине.
            </p>
          </div>
          <div className="promo-form">
            <div className="promo-codes-list">
              {promoCodes.map((item) => (
                <div className="promo-code-row" key={item.id}>
                  <input
                    className="promo-code-row__code"
                    value={item.code}
                    aria-label="Код промокода"
                    onChange={(event) =>
                      updatePromoCodeField(
                        item.id,
                        "code",
                        event.target.value.toUpperCase(),
                      )
                    }
                  />
                  <label className="promo-code-row__pct">
                    <span>%</span>
                    <input
                      type="number"
                      min="1"
                      max="90"
                      value={item.discountPercent}
                      aria-label={`Скидка для ${item.code}`}
                      onChange={(event) =>
                        updatePromoCodeField(
                          item.id,
                          "discountPercent",
                          Math.min(90, Math.max(1, Number(event.target.value) || 1)),
                        )
                      }
                    />
                  </label>
                  <AdminSelect
                    value={item.scope}
                    ariaLabel={`Условие для ${item.code}`}
                    onChange={(val) =>
                      updatePromoCodeField(item.id, "scope", val)
                    }
                    options={[
                      { value: "all", label: "На весь заказ" },
                      { value: "second", label: "На 2-ю вещь (от 2 шт.)" },
                    ]}
                  />
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={item.active}
                      onChange={() => togglePromoCode(item.id)}
                    />
                    <span>Активен</span>
                  </label>
                  <button
                    type="button"
                    className="color-editor__remove"
                    onClick={() => removePromoCode(item.id)}
                    aria-label={`Удалить промокод ${item.code}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <form className="promo-add-form" onSubmit={addPromoCode}>
              <input
                placeholder="Новый код, напр. SPRING15"
                value={newPromoCode}
                onChange={(event) => {
                  setNewPromoCode(event.target.value.toUpperCase());
                  setPromoCodeError("");
                }}
              />
              <input
                type="number"
                min="1"
                max="90"
                value={newPromoPercent}
                onChange={(event) => setNewPromoPercent(event.target.value)}
                aria-label="Процент скидки"
              />
              <AdminSelect
                value={newPromoScope}
                onChange={setNewPromoScope}
                ariaLabel="Условие скидки"
                options={[
                  { value: "all", label: "На весь заказ" },
                  { value: "second", label: "На 2-ю вещь (от 2 шт.)" },
                ]}
              />
              <button type="submit" className="button button--dark">
                <Plus size={15} /> Добавить
              </button>
            </form>
            {promoCodeError && (
              <p className="photo-field__error">{promoCodeError}</p>
            )}
          </div>
        </section>
        </div>
        )}

        {activeTab === "stock" && (
        <div className="admin-stack">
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
            <div className="admin-stats-grid">
              <button
                type="button"
                className="admin-stat-box"
                onClick={() => {
                  setProductStockFilter("all");
                  setActiveTab("products");
                }}
              >
                <b>{stockStats.total}</b>
                <span>Всего товаров</span>
              </button>
              <button
                type="button"
                className="admin-stat-box"
                onClick={() => {
                  setProductStockFilter("in");
                  setActiveTab("products");
                }}
              >
                <b>{stockStats.in}</b>
                <span>В наличии</span>
              </button>
              <button
                type="button"
                className="admin-stat-box admin-stat-box--low"
                onClick={() => {
                  setProductStockFilter("low");
                  setActiveTab("products");
                }}
              >
                <b>{stockStats.low}</b>
                <span>Заканчивается</span>
              </button>
              <button
                type="button"
                className="admin-stat-box admin-stat-box--out"
                onClick={() => {
                  setProductStockFilter("out");
                  setActiveTab("products");
                }}
              >
                <b>{stockStats.out}</b>
                <span>Нет в наличии</span>
              </button>
            </div>
          </div>
        </section>
        </div>
        )}

        {activeTab === "contacts" && (
        <section
          className="admin-section promo-editor"
          id="contacts-settings"
        >
          <div>
            <p className="eyebrow">связь и заказы</p>
            <h2>Контакты магазина</h2>
            <p>
              Номер WhatsApp используется в корзине, на странице контактов и в
              меню сайта.
            </p>
          </div>
          <div className="promo-form">
            <label>
              <span>Номер WhatsApp</span>
              <input
                placeholder="Например: +996 506 525 506"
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
              <span>Threads</span>
              <input
                value={brandInfo?.threadsUrl || ""}
                onChange={(event) =>
                  setBrandInfo({
                    ...brandInfo,
                    threadsUrl: event.target.value,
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
            <label>
              <span>Примечание (в блоке контактов)</span>
              <textarea
                value={brandInfo?.note || ""}
                onChange={(event) =>
                  setBrandInfo({ ...brandInfo, note: event.target.value })
                }
              />
            </label>
          </div>
        </section>
        )}

        {activeTab === "tools" && (
        <section className="admin-section promo-editor" id="admin-tools">
          <div>
            <p className="eyebrow">инструменты</p>
            <h2>Данные и резервная копия</h2>
            <p>
              Пока сайт работает без сервера, товары и фото хранятся в памяти
              браузера ({storageKb} КБ). Рекомендуется периодически скачивать
              резервную копию.
            </p>
          </div>
          <div className="promo-form">
            <div className="admin-tools-actions">
              <button
                type="button"
                className="button button--dark"
                onClick={exportBackup}
              >
                <Download size={16} /> Скачать резервную копию (JSON)
              </button>
              <label className="admin-upload-btn admin-upload-btn--lg">
                <input
                  type="file"
                  accept="application/json,.json"
                  hidden
                  onChange={handleImportFile}
                />
                <Upload size={16} />
                <span>Загрузить из JSON</span>
              </label>
              <button
                type="button"
                className={
                  confirmReset
                    ? "stock-quick-btn stock-quick-btn--out"
                    : "stock-quick-btn"
                }
                onClick={handleResetCatalog}
              >
                <RotateCcw size={14} />{" "}
                {confirmReset
                  ? "Нажмите ещё раз для сброса каталога"
                  : "Сбросить каталог к исходному"}
              </button>
            </div>
          </div>
        </section>
        )}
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
                <div className="admin-field">
                  <span id="admin-category-label">Категория</span>
                  <AdminSelect
                    ariaLabelledBy="admin-category-label"
                    value={isCustomCategory ? CUSTOM_CATEGORY : draft.category}
                    onChange={(val) => {
                      if (val === CUSTOM_CATEGORY) {
                        setCustomCategoryMode(true);
                        updateDraft("category", "");
                      } else {
                        setCustomCategoryMode(false);
                        updateDraft("category", val);
                      }
                    }}
                    options={[
                      {
                        value: CUSTOM_CATEGORY,
                        label: "+ Новая категория…",
                        accent: true,
                      },
                      ...categoryOptions.map((item) => ({
                        value: item,
                        label: item,
                      })),
                    ]}
                  />
                </div>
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
                    <div className="color-editor__hex admin-field">
                      <span id={`color-hex-label-${color.id}`}>Оттенок</span>
                      <AdminColorPicker
                        ariaLabelledBy={`color-hex-label-${color.id}`}
                        value={color.hex || "#d9cfc2"}
                        onChange={(hex) => updateColor(color.id, "hex", hex)}
                      />
                    </div>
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
