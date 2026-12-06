import {
  ArrowUpRight,
  Check,
  MapPin,
  Package,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { buildWhatsAppUrl } from "../hooks/useStore";
import { Reveal, SmartImage } from "./Motion";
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
  const [query, setQuery] = useState("");

  const categories = useMemo(
    () => ["Все", ...new Set(products.map((product) => product.category))],
    [products],
  );

  const shown = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesCategory =
        filter === "Все" || product.category === filter;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      const haystack = `${product.name} ${product.category} ${product.color} ${(product.colors || []).map((color) => color.name).join(" ")} ${product.description || ""}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
    const ordered = newestFirst ? filtered : [...filtered].reverse();
    return compact ? ordered.slice(0, 3) : ordered;
  }, [compact, filter, newestFirst, products, query]);

  const isFeaturedThree = compact && shown.length === 3;

  return (
    <section
      className={
        standalone ? "catalog catalog--standalone section" : "catalog section"
      }
      id="catalog"
    >
      <div className="shell">
        {!standalone && (
          <Reveal className="section-heading">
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
          </Reveal>
        )}

        <div className="catalog-toolbar">
          <div className="filters" role="tablist" aria-label="Категории">
            {categories.map((category) => (
              <button
                type="button"
                role="tab"
                aria-selected={filter === category}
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
          <div className="catalog-controls">
            {standalone && (
              <div className="search-box">
                <Search size={15} />
                <input
                  type="search"
                  placeholder="Поиск по вещам..."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label="Поиск по каталогу"
                />
                {query && (
                  <button
                    type="button"
                    className="search-clear"
                    onClick={() => setQuery("")}
                    aria-label="Очистить поиск"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            )}
            <button
              type="button"
              className="sort-button"
              onClick={() => setNewestFirst((value) => !value)}
            >
              <SlidersHorizontal size={16} />
              <span>{newestFirst ? "сначала новые" : "сначала ранние"}</span>
            </button>
          </div>
        </div>

        {shown.length > 0 ? (
          <div
            className={
              isFeaturedThree
                ? "product-grid product-grid--featured"
                : "product-grid"
            }
          >
            {shown.map((product, index) => (
              <ProductCard
                key={`${filter}-${newestFirst}-${product.id}`}
                product={product}
                index={index}
                onAdd={onAdd}
                isFavorite={favorites.includes(product.id)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        ) : (
          <div className="empty-filter">
            <p>По вашему запросу ничего не нашлось.</p>
            <button
              type="button"
              className="button button--dark"
              onClick={() => {
                setFilter("Все");
                setQuery("");
              }}
            >
              Показать все вещи
            </button>
          </div>
        )}

        {compact && (
          <Link className="all-products" to="/catalog">
            все вещи ({products.length}) <ArrowUpRight size={18} />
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
        <Reveal className="story-image">
          <SmartImage
            src={storyPhoto}
            alt="Образ от Jumshak"
            fallbackTitle="jumshak.rooms · Бишкек"
          />
          <span>
            с любовью
            <br />
            из Бишкека
          </span>
        </Reveal>
        <Reveal className="story-copy" delay={120}>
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
              <Check size={16} /> подскажем в Директе
            </span>
          </div>
          <Link className="text-link story-more" to="/about">
            подробнее о бренде <span>↗</span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export function Delivery({ brandInfo }) {
  const waHref = buildWhatsAppUrl(brandInfo?.whatsappNumber);
  return (
    <section className="delivery section" id="delivery">
      <div className="shell">
        <Reveal>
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
        </Reveal>
        <div className="delivery-cards">
          <Reveal as="article" delay={40}>
            <MapPin />
            <b>Кыргызстан</b>
            <span>
              Бишкек — 1–2 дня
              <br />
              Регионы — 2–4 дня
            </span>
          </Reveal>
          <Reveal as="article" delay={120}>
            <Package />
            <b>Казахстан и Россия</b>
            <span>
              Отправляем каждую неделю
              <br />
              Пришлём трек-номер
            </span>
          </Reveal>
          <Reveal as="article" className="delivery-message" delay={200}>
            <p>Нужна помощь с размером?</p>
            <a
              href={
                waHref ||
                brandInfo?.instagramUrl ||
                "https://www.instagram.com/jumshak.rooms/"
              }
              target="_blank"
              rel="noreferrer"
            >
              {waHref ? "Написать в WhatsApp" : "Написать в Директ"}{" "}
              <ArrowUpRight size={17} />
            </a>
          </Reveal>
        </div>
        <Link className="all-products" to="/delivery">
          условия и частые вопросы <ArrowUpRight size={18} />
        </Link>
      </div>
    </section>
  );
}
