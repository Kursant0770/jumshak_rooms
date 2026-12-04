import { ArrowUpRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { SmartImage } from "./Motion";

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-orbit hero-orbit--one" aria-hidden="true" />
      <div className="hero-orbit hero-orbit--two" aria-hidden="true" />
      <div className="shell hero-grid">
        <div className="hero-copy">
          <p className="eyebrow hero-enter" style={{ "--d": "0ms" }}>
            <Sparkles size={14} /> одежда, в которой живёт уют
          </p>
          <h1 className="hero-enter" style={{ "--d": "80ms" }}>
            Нежные вещи
            <br />
            для <i>ваших</i>
            <br />
            тёплых дней.
          </h1>
          <p className="hero-description hero-enter" style={{ "--d": "170ms" }}>
            Собираем гардероб, в котором хочется остаться подольше: мягкий
            трикотаж, спокойные оттенки и забота в каждой посылке.
          </p>
          <div className="hero-buttons hero-enter" style={{ "--d": "250ms" }}>
            <Link className="button button--dark" to="/catalog">
              Смотреть каталог <ArrowUpRight size={17} />
            </Link>
            <Link className="text-link" to="/about">
              о jumshak <span>↗</span>
            </Link>
          </div>
          <div className="hero-notes hero-enter" style={{ "--d": "330ms" }}>
            <span>бишкек · кыргызстан</span>
            <span>доставка кр · кз · рф</span>
          </div>
        </div>
        <div className="hero-image-wrap hero-enter" style={{ "--d": "140ms" }}>
          <div className="arch">
            <SmartImage
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1100&q=88"
              alt="Коллекция Jumshak rooms"
              loading="eager"
              fallbackTitle="Коллекция jumshak"
            />
          </div>
          <div className="floating-note">
            <span>
              твоя вторая
              <br />
              нежность
            </span>
            <b>♡</b>
          </div>
          <div className="butterfly" aria-hidden="true">
            ♧
          </div>
        </div>
      </div>
    </section>
  );
}
