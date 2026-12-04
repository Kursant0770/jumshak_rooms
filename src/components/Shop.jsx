import {
  ArrowUpRight,
  Check,
  MapPin,
  Package,
  SlidersHorizontal,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "./ProductCard";

const storyPhoto =
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=85";

export default function Shop({
  products,
  onAdd,
  favorites,
  onToggleFavorite,
  compact = false,
  standalone = false,
}) {
  const [filter, setFilter] = useState("Все");
  const [newestFirst, setNewestFirst] = useState(true);
  const categories = [
    "Все",
    ...new Set(products.map((product) => product.category)),
  ];
  const shown = useMemo(() => {
    const filtered =
      filter === "Все"
        ? products
        : products.filter((product) => product.category === filter);
    return newestFirst ? filtered : [...filtered].reverse();
  }, [filter, newestFirst, products]);
  return (
    <section
      className={
        standalone ? "catalog catalog--standalone section" : "catalog section"
      }
      id="catalog"
    >
      <div className="shell">
        {!standalone && (
          <div className="section-heading">
            <div>
              <p className="eyebrow">находите своё</p>
              <h2>
                Вещи для тихого
                <br />
                <i>«мне хорошо»</i>
              </h2>
            </div>
            <p className="section-summary">
              Небольшие поставки, честные фото и вещи, которые подружатся с
              вашим гардеробом.
            </p>
          </div>
        )}
        <div className="catalog-toolbar">
          <div className="filters">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  filter === category ? "filter filter--active" : "filter"
                }
                onClick={() => setFilter(category)}
              >
                {category}
              </button>
            ))}
          </div>
          <button
            className="sort-button"
            onClick={() => setNewestFirst((value) => !value)}
          >
            <SlidersHorizontal size={16} />
            {newestFirst ? "сначала новые" : "сначала ранние"}
          </button>
        </div>
        <div
          className={
            compact ? "product-grid product-grid--featured" : "product-grid"
          }
        >
          {shown.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={onAdd}
              isFavorite={favorites.includes(product.id)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
        {compact && (
          <Link className="all-products" to="/catalog">
            все вещи <ArrowUpRight size={18} />
          </Link>
        )}
      </div>
    </section>
  );
}

export function BrandStory() {
  return (
    <section className="story section" id="about">
      <div className="shell story-grid">
        <div className="story-image">
          <img src={storyPhoto} alt="Образ от Jumshak" />
          <span>
            с любовью
            <br />
            из Бишкека
          </span>
        </div>
        <div className="story-copy">
          <p className="eyebrow">немного о нас</p>
          <h2>
            Jumshak —<br />
            ваша вторая <i>нежность.</i>
          </h2>
          <p>
            Мы верим, что одежда может быть тихим местом силы. Поэтому отбираем
            вещи с мягкой посадкой, приятной фактурой и тем самым ощущением
            дома.
          </p>
          <div className="checks">
            <span>
              <Check size={16} /> ручной отбор вещей
            </span>
            <span>
              <Check size={16} /> упаковываем как подарок
            </span>
            <span>
              <Check size={16} /> подскажем в WhatsApp
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Delivery() {
  return (
    <section className="delivery section" id="delivery">
      <div className="shell">
        <p className="eyebrow">путь к вам</p>
        <div className="delivery-heading">
          <h2>
            От нас —<br />
            бережно <i>к вам.</i>
          </h2>
          <p>
            Доставляем по всему Кыргызстану, Казахстану и России. Перед
            отправкой всё аккуратно проверим, отпарим и упакуем.
          </p>
        </div>
        <div className="delivery-cards">
          <article>
            <MapPin />
            <b>Кыргызстан</b>
            <span>
              Бишкек — 1–2 дня
              <br />
              Регионы — 2–4 дня
            </span>
          </article>
          <article>
            <Package />
            <b>Казахстан и Россия</b>
            <span>
              Отправляем каждую неделю
              <br />
              Пришлём трек-номер
            </span>
          </article>
          <article className="delivery-message">
            <p>Нужна помощь с размером?</p>
            <a
              href="https://wa.me/996700000000"
              target="_blank"
              rel="noreferrer"
            >
              Написать нам <ArrowUpRight size={17} />
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
