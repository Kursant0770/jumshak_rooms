import { ArrowLeft, Edit3, Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { Logo } from "./Header";

const emptyProduct = {
  name: "",
  category: "Кофточки",
  price: "",
  oldPrice: "",
  image:
    "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=85",
  color: "Молочный",
  badge: "",
  description: "",
};

export default function Admin({
  products,
  promo,
  setPromo,
  saveProduct,
  removeProduct,
}) {
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const draft = editing || emptyProduct;
  const persistProduct = (event) => {
    event.preventDefault();
    saveProduct({
      ...draft,
      price: Number(draft.price),
      oldPrice: draft.oldPrice ? Number(draft.oldPrice) : undefined,
    });
    setEditing(null);
    setNotice("Товар сохранён");
    setTimeout(() => setNotice(""), 2500);
  };
  const updateDraft = (key, value) => setEditing({ ...draft, [key]: value });
  return (
    <main className="admin-page">
      <aside className="admin-sidebar">
        <Logo />
        <p>управление магазином</p>
        <nav>
          <a className="active" href="#products">
            Товары
          </a>
          <a href="#promo">Акция недели</a>
          <a href="/">Открыть витрину ↗</a>
        </nav>
        <small>
          jumshak.rooms
          <br />
          локальная админка
        </small>
      </aside>
      <section className="admin-content">
        <header>
          <div>
            <a className="back-link" href="/">
              <ArrowLeft size={16} /> К витрине
            </a>
            <h1>Добрый день ♡</h1>
            <p>Здесь можно менять ассортимент и предложения магазина.</p>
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
              className="button button--dark"
              onClick={() => setEditing(emptyProduct)}
            >
              <Plus size={17} /> Добавить вещь
            </button>
          </div>
          <div className="admin-table">
            {products.map((product) => (
              <div className="admin-product" key={product.id}>
                <img src={product.image} alt="" />
                <div>
                  <b>{product.name}</b>
                  <span>
                    {product.category} · {product.color}
                  </span>
                </div>
                <strong>{product.price.toLocaleString("ru-RU")} сом</strong>
                <span className="admin-badge">{product.badge || "—"}</span>
                <div className="admin-actions">
                  <button
                    onClick={() => setEditing(product)}
                    aria-label="Изменить"
                  >
                    <Edit3 size={17} />
                  </button>
                  <button
                    onClick={() => removeProduct(product.id)}
                    aria-label="Удалить"
                  >
                    <Trash2 size={17} />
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
      </section>
      {editing && (
        <div className="modal-layer">
          <form className="product-form" onSubmit={persistProduct}>
            <div className="form-head">
              <h2>{draft.id ? "Изменить товар" : "Новая вещь"}</h2>
              <button type="button" onClick={() => setEditing(null)}>
                ×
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
                  {["Кофточки", "Кардиганы", "Рубашки", "Лонгсливы"].map(
                    (item) => (
                      <option key={item}>{item}</option>
                    ),
                  )}
                </select>
              </label>
              <label>
                <span>Цена, сом</span>
                <input
                  required
                  type="number"
                  value={draft.price}
                  onChange={(event) => updateDraft("price", event.target.value)}
                />
              </label>
              <label>
                <span>Цена до скидки</span>
                <input
                  type="number"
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
                <span>Бейдж</span>
                <input
                  placeholder="Новинка, −10%"
                  value={draft.badge || ""}
                  onChange={(event) => updateDraft("badge", event.target.value)}
                />
              </label>
              <label className="wide">
                <span>Ссылка на фото</span>
                <input
                  value={draft.image}
                  onChange={(event) => updateDraft("image", event.target.value)}
                />
              </label>
            </div>
            <button className="button button--dark save-product">
              <Save size={17} /> Сохранить
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
