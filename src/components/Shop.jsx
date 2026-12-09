import {
  ArrowRight,
  ArrowUpDown,
  ArrowUpRight,
  Check,
  MapPin,
  Package,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { buildWhatsAppUrl } from "../hooks/useStore";
import { isNewProduct } from "../lib/product";
import { Reveal, SmartImage } from "./Motion";
import ProductCard from "./ProductCard";

// Своё локальное фото вместо стокового. Когда появятся лайфстайл-фото
// бренда, заменить здесь.
const storyPhoto = "/products/tweed-jacket/2-1280.webp";

// Привычный порядок размеров; всё остальное («Стандарт» и т. п.) — после.
const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL"];

const sortSizes = (sizes) =>
  [...sizes].sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a);
    const ib = SIZE_ORDER.indexOf(b);
    if (ia === -1 && ib === -1) return 0;
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });

const toggleIn = (list, value) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

const parsePrice = (value) => {
  const number = Number(String(value).replace(/\s/g, ""));
  return value !== "" && Number.isFinite(number) ? number : null;
};

function pluralGoods(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "товар";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "товара";
  return "товаров";
}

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
  // Дополнительные фильтры есть только на странице каталога.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [priceFrom, setPriceFrom] = useState("");
  const [priceTo, setPriceTo] = useState("");
  const [colorFilter, setColorFilter] = useState([]);
  const [sizeFilter, setSizeFilter] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const onlyNew = standalone && searchParams.get("new") === "1";

  const clearNewFilter = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("new");
      return next;
    });
  };

  // Варианты фильтров берём из самих товаров: цвета и размеры,
  // которые заведены в админке, без выдуманных значений.
  const colorOptions = useMemo(() => {
    const byName = new Map();
    for (const product of products) {
      for (const color of product.colors || []) {
        if (color?.name && !byName.has(color.name)) {
          byName.set(color.name, color.hex || "");
        }
      }
    }
    return [...byName].map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const sizeOptions = useMemo(
    () =>
      sortSizes(new Set(products.flatMap((product) => product.sizes || []))),
    [products],
  );

  const priceBounds = useMemo(() => {
    const prices = products.map((product) => product.price).filter(Boolean);
    return prices.length
      ? { min: Math.min(...prices), max: Math.max(...prices) }
      : null;
  }, [products]);

  const extraFilterCount =
    (parsePrice(priceFrom) !== null || parsePrice(priceTo) !== null ? 1 : 0) +
    colorFilter.length +
    sizeFilter.length;
  const hasActiveFilters =
    onlyNew || filter !== "Все" || query.trim() !== "" || extraFilterCount > 0;

  const resetFilters = () => {
    setFilter("Все");
    setQuery("");
    setPriceFrom("");
    setPriceTo("");
    setColorFilter([]);
    setSizeFilter([]);
    if (onlyNew) clearNewFilter();
  };

  const categories = useMemo(
    () => ["Все", ...new Set(products.map((product) => product.category))],
    [products],
  );

  const shown = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const from = parsePrice(priceFrom);
    const to = parsePrice(priceTo);
    const filtered = products.filter((product) => {
      if (onlyNew && !isNewProduct(product)) return false;
      const matchesCategory =
        filter === "Все" || product.category === filter;
      if (!matchesCategory) return false;
      if (from !== null && product.price < from) return false;
      if (to !== null && product.price > to) return false;
      if (
        colorFilter.length &&
        !(product.colors || []).some((color) => colorFilter.includes(color.name))
      ) {
        return false;
      }
      if (
        sizeFilter.length &&
        !(product.sizes || []).some((size) => sizeFilter.includes(size))
      ) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = `${product.name} ${product.category} ${product.color} ${(product.colors || []).map((color) => color.name).join(" ")} ${product.description || ""}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
    const ordered = newestFirst ? filtered : [...filtered].reverse();
    return compact ? ordered.slice(0, 3) : ordered;
  }, [
    colorFilter,
    compact,
    filter,
    newestFirst,
    onlyNew,
    priceFrom,
    priceTo,
    products,
    query,
    sizeFilter,
  ]);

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
            {standalone && (
              <button
                type="button"
                className={
                  filtersOpen
                    ? "filter-toggle filter-toggle--open"
                    : "filter-toggle"
                }
                aria-expanded={filtersOpen}
                aria-controls="catalog-filter-panel"
                onClick={() => setFiltersOpen((open) => !open)}
              >
                <SlidersHorizontal size={16} />
                <span>Фильтры</span>
                {extraFilterCount > 0 && <b>{extraFilterCount}</b>}
              </button>
            )}
            <button
              type="button"
              className="sort-button"
              onClick={() => setNewestFirst((value) => !value)}
            >
              <ArrowUpDown size={16} />
              <span>{newestFirst ? "сначала новые" : "сначала ранние"}</span>
            </button>
          </div>
        </div>

        {standalone && filtersOpen && (
          <div
            className="filter-panel"
            id="catalog-filter-panel"
            role="region"
            aria-label="Фильтры каталога"
          >
            <fieldset className="filter-group">
              <legend>Цена, сом</legend>
              <div className="price-range">
                <label>
                  <span>от</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="100"
                    value={priceFrom}
                    placeholder={priceBounds ? String(priceBounds.min) : ""}
                    onChange={(event) => setPriceFrom(event.target.value)}
                    aria-label="Цена от"
                  />
                </label>
                <span className="price-range__dash" aria-hidden="true">
                  —
                </span>
                <label>
                  <span>до</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="100"
                    value={priceTo}
                    placeholder={priceBounds ? String(priceBounds.max) : ""}
                    onChange={(event) => setPriceTo(event.target.value)}
                    aria-label="Цена до"
                  />
                </label>
              </div>
            </fieldset>

            {colorOptions.length > 0 && (
              <fieldset className="filter-group">
                <legend>Цвет</legend>
                <div className="filter-chips">
                  {colorOptions.map((color) => {
                    const active = colorFilter.includes(color.name);
                    return (
                      <button
                        type="button"
                        key={color.name}
                        className={
                          active ? "filter-chip filter-chip--active" : "filter-chip"
                        }
                        aria-pressed={active}
                        onClick={() =>
                          setColorFilter((list) => toggleIn(list, color.name))
                        }
                      >
                        {color.hex && (
                          <span
                            className="filter-chip__swatch"
                            style={{ background: color.hex }}
                            aria-hidden="true"
                          />
                        )}
                        {color.name}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {sizeOptions.length > 0 && (
              <fieldset className="filter-group">
                <legend>Размер</legend>
                <div className="filter-chips">
                  {sizeOptions.map((size) => {
                    const active = sizeFilter.includes(size);
                    return (
                      <button
                        type="button"
                        key={size}
                        className={
                          active ? "filter-chip filter-chip--active" : "filter-chip"
                        }
                        aria-pressed={active}
                        onClick={() =>
                          setSizeFilter((list) => toggleIn(list, size))
                        }
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}
          </div>
        )}

        {standalone && (
          <div className="catalog-summary">
            <div className="catalog-summary__meta">
              <p aria-live="polite">
                Найдено: {shown.length} {pluralGoods(shown.length)}
              </p>
              {onlyNew && (
                <button
                  type="button"
                  className="filter-chip filter-chip--active"
                  onClick={clearNewFilter}
                  aria-label="Снять фильтр Новинки"
                >
                  Новинки <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                className="filter-reset"
                onClick={resetFilters}
              >
                <X size={14} /> Сбросить фильтры
              </button>
            )}
          </div>
        )}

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
                key={`${onlyNew}-${filter}-${newestFirst}-${product.id}`}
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
            <p>
              {onlyNew &&
              filter === "Все" &&
              query.trim() === "" &&
              extraFilterCount === 0
                ? "Товаров с меткой «Новинка» пока нет."
                : "По вашему запросу ничего не нашлось."}
            </p>
            <button
              type="button"
              className="button button--dark"
              onClick={resetFilters}
            >
              Показать все вещи
            </button>
          </div>
        )}

        {compact && (
          <Link className="all-products" to="/catalog">
            все вещи ({products.length}) <ArrowRight size={18} />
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
            alt="Твидовый жакет jumshak.rooms"
            fallbackTitle="jumshak.rooms · Бишкек"
          />
          <span>с любовью из Бишкека</span>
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
            подробнее о бренде <span aria-hidden="true"><ArrowRight size={14} className="text-link__arrow-right" /></span>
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
              Бишкек — отправка в течение 30 минут
              <br />
              Регионы — до 2 рабочих дней
            </span>
          </Reveal>
          <Reveal as="article" delay={120}>
            <Package />
            <b>Казахстан и Россия</b>
            <span>
              СДЭК, от пункта до пункта
              <br />
              Казахстан — 5–7, Россия — 7–12 рабочих дней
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
          условия и частые вопросы <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}
