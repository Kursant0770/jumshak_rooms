import {
  ArrowLeft,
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

const CATEGORIES = [
  "Кофточки",
  "Кардиганы",
  "Жакеты",
  "Свитера",
  "Юбки",
  "Брюки",
  "Аксессуары",
];

const emptyProduct = {
  name: "",
  category: "Кофточки",
  price: "",
  oldPrice: "",
  image:
    "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=85",
  color: "Молочный",
  sizes: ["Стандарт"],
  composition: "",
  badge: "",
  description: "",
};

export default function Admin({
  products,
  promo,
  brandInfo,
  setPromo,
  setBrandInfo,
  saveProduct,
  removeProduct,
}) {
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [activeTab, setActiveTab] = useState("products");
  const draft = editing || emptyProduct;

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
    const parsedSizes = Array.isArray(draft.sizes)
      ? draft.sizes
      : String(draft.sizes || "Стандарт")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
    saveProduct({
      ...draft,
      sizes: parsedSizes.length ? parsedSizes : ["Стандарт"],
      price: Number(draft.price),
      oldPrice: draft.oldPrice ? Number(draft.oldPrice) : undefined,
    });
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
            className={activeTab === "contacts" ? "active" : ""}
            href="#contacts-settings"
            onClick={() => setActiveTab("contacts")}
          >
            Контакты
          </a>
          <Link to="/">Открыть витрину ↗</Link>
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
              onClick={() => setEditing(emptyProduct)}
            >
              <Plus size={17} /> Добавить вещь
            </button>
          </div>
          <div className="admin-table">
            {products.map((product) => (
              <div className="admin-product" key={product.id}>
                <img src={product.image} alt={product.name} />
                <div className="admin-product__meta">
                  <b>{product.name}</b>
                  <span>
                    {product.category} · {product.color}
                  </span>
                </div>
                <strong>{product.price.toLocaleString("ru-RU")} сом</strong>
                <span className="admin-badge">{product.badge || "—"}</span>
                <div className="admin-actions">
                  <button
                    type="button"
                    onClick={() => setEditing(product)}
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
                <span>Цвет</span>
                <input
                  value={draft.color}
                  onChange={(event) => updateDraft("color", event.target.value)}
                />
              </label>
              <label>
                <span>Размеры (через запятую)</span>
                <input
                  placeholder="S, M, L или Стандарт"
                  value={
                    Array.isArray(draft.sizes)
                      ? draft.sizes.join(", ")
                      : draft.sizes || ""
                  }
                  onChange={(event) => updateDraft("sizes", event.target.value)}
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
                <span>Ссылка на фото</span>
                <input
                  value={draft.image}
                  onChange={(event) => updateDraft("image", event.target.value)}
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
