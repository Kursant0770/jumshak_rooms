import { ArrowRight, Check, Heart, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal, SmartImage } from "../components/Motion";

const storyPhoto =
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=85";

export default function AboutPage({ brandInfo }) {
  return (
    <section className="subpage">
      <div className="subpage-mast">
        <div className="shell subpage-mast__grid">
          <Reveal>
            <p className="eyebrow">
              <Sparkles size={14} /> о бренде jumshak.rooms
            </p>
            <h1>
              Твоя вторая
              <br />
              <i>нежность.</i>
            </h1>
          </Reveal>
          <Reveal delay={100}>
            <p className="subpage-mast__lead">
              Онлайн-пространство уютной одежды из Бишкека. Мы собираем мягкий
              трикотаж, базовые силуэты и тёплые детали, к которым хочется
              возвращаться каждый день.
            </p>
          </Reveal>
        </div>
      </div>

      <div className="shell subpage-body">
        <div className="story-grid">
          <Reveal className="story-image">
            <SmartImage
              src={storyPhoto}
              alt="Образ от Jumshak"
              loading="eager"
              fallbackTitle="jumshak.rooms · Бишкек"
            />
            <span>
              с любовью
              <br />
              из Бишкека
            </span>
          </Reveal>
          <Reveal className="story-copy" delay={110}>
            <p className="eyebrow">наша философия</p>
            <h2>
              Одежда, в которой
              <br />
              живёт <i>уют.</i>
            </h2>
            <p>
              Каждая вещь в Jumshak — про спокойствие и тактильное
              удовольствие: нежный кашемир, мягкий трикотаж, аккуратные твидовые
              фактуры и спокойные оттенки, которые легко сочетать между собой.
            </p>
            <div className="checks">
              <span>
                <Check size={16} /> ручной отбор моделей и составов
              </span>
              <span>
                <Check size={16} /> проверяем и отпариваем перед отправкой
              </span>
              <span>
                <Check size={16} /> заботливая упаковка в каждой посылке
              </span>
              <span>
                <Check size={16} /> личная помощь с подбором размера в Директе
              </span>
            </div>
            <div className="subpage-actions">
              <Link className="button button--dark" to="/catalog">
                Перейти в каталог <ArrowRight size={17} />
              </Link>
              <Link className="text-link" to="/contacts">
                связаться с нами <span aria-hidden="true"><ArrowRight size={14} className="text-link__arrow-right" /></span>
              </Link>
            </div>
          </Reveal>
        </div>

        <div className="stats-strip">
          <Reveal className="stat-card" delay={40}>
            <b>24,9 тыс.</b>
            <span>подписчиков в Instagram</span>
          </Reveal>
          <Reveal className="stat-card" delay={110}>
            <b>329+</b>
            <span>публикаций и образов</span>
          </Reveal>
          <Reveal className="stat-card" delay={180}>
            <b>3 страны</b>
            <span>Кыргызстан, Казахстан и Россия</span>
          </Reveal>
          <Reveal className="stat-card" delay={250}>
            <b>
              <Heart size={20} />
            </b>
            <span>{brandInfo.city} · онлайн-бутик</span>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
