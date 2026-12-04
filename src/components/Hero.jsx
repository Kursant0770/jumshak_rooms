import { ArrowDownRight, Sparkles } from "lucide-react";

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-orbit hero-orbit--one" />
      <div className="shell hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">
            <Sparkles size={14} /> одежда, в которой живёт уют
          </p>
          <h1>
            Нежные вещи
            <br />
            для <i>ваших</i>
            <br />
            тёплых дней.
          </h1>
          <p className="hero-description">
            Собираем гардероб, в котором хочется остаться подольше: мягкий
            трикотаж, спокойные оттенки и забота в каждой посылке.
          </p>
          <div className="hero-buttons">
            <a className="button button--dark" href="#catalog">
              Смотреть вещи <ArrowDownRight size={17} />
            </a>
            <a className="text-link" href="#about">
              о jumshak <span>↗</span>
            </a>
          </div>
          <div className="hero-notes">
            <span>бишкек · кыргызстан</span>
            <span>бережная упаковка</span>
          </div>
        </div>
        <div className="hero-image-wrap">
          <div className="arch">
            <img
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1100&q=88"
              alt="Коллекция Jumshak rooms"
            />
          </div>
          <div className="floating-note">
            <span>
              письмо
              <br />
              для вас
            </span>
            <b>♡</b>
          </div>
          <div className="butterfly">♧</div>
        </div>
      </div>
    </section>
  );
}

