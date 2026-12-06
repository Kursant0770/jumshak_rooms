import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SmartImage } from "./Motion";

// Для первого экрана берём реальные товары с фото на светлом фоне.
// Если их удалили в админке — подставляем первые товары с фото,
// а без товаров показываем аккуратную заглушку.
const HERO_PICKS = ["soft-knit-set", "v-neck-sweater"];

function pickHeroProducts(products = []) {
  const withImage = products.filter((item) => item.image);
  const picked = HERO_PICKS.map((id) =>
    withImage.find((item) => item.id === id),
  ).filter(Boolean);
  for (const item of withImage) {
    if (picked.length >= 2) break;
    if (!picked.includes(item)) picked.push(item);
  }
  return picked;
}

export default function Hero({ products }) {
  const [main, second] = pickHeroProducts(products);

  return (
    <section className="hero" id="top">
      <div className="shell hero-grid">
        <div className="hero-copy">
          <p className="eyebrow hero-enter" style={{ "--d": "0ms" }}>
            одежда, в которой живёт уют
          </p>
          <h1 className="hero-enter" style={{ "--d": "80ms" }}>
            Нежные вещи для <i>ваших</i> тёплых дней.
          </h1>
          <p className="hero-description hero-enter" style={{ "--d": "170ms" }}>
            Собираем гардероб, в котором хочется остаться подольше: мягкий
            трикотаж, спокойные оттенки и забота в каждой посылке.
          </p>
          <div className="hero-buttons hero-enter" style={{ "--d": "250ms" }}>
            <Link className="button button--dark" to="/catalog">
              Смотреть каталог <ArrowRight size={16} />
            </Link>
            <Link className="text-link" to="/about">
              о jumshak <span aria-hidden="true"><ArrowRight size={14} className="text-link__arrow-right" /></span>
            </Link>
          </div>
          <div className="hero-notes hero-enter" style={{ "--d": "330ms" }}>
            <span>бишкек · кыргызстан</span>
            <span>доставка кр · кз · рф</span>
          </div>
        </div>

        <div
          className={second ? "hero-media" : "hero-media hero-media--single"}
        >
          <figure className="hero-photo hero-photo--main hero-enter" style={{ "--d": "120ms" }}>
            {main ? (
              <Link to={`/catalog/${main.id}`} aria-label={main.name}>
                <SmartImage
                  src={main.image}
                  alt={main.name}
                  loading="eager"
                  sizes="(max-width: 760px) 70vw, 34vw"
                  fallbackTitle={main.name}
                />
              </Link>
            ) : (
              <div className="hero-placeholder" aria-hidden="true">
                <span>jumshak.rooms</span>
              </div>
            )}
            {main && <figcaption>{main.name}</figcaption>}
          </figure>
          {second && (
            <figure className="hero-photo hero-photo--second hero-enter" style={{ "--d": "220ms" }}>
              <Link to={`/catalog/${second.id}`} aria-label={second.name}>
                <SmartImage
                  src={second.image}
                  alt={second.name}
                  loading="eager"
                  sizes="(max-width: 760px) 40vw, 18vw"
                  fallbackTitle={second.name}
                />
              </Link>
              <figcaption>{second.name}</figcaption>
            </figure>
          )}
        </div>
      </div>
    </section>
  );
}
