import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  MapPin,
  Package,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Reveal } from "../components/Motion";
import { buildWhatsAppUrl } from "../hooks/useStore";

const faqs = [
  {
    q: "Как оформить заказ?",
    a: "Добавьте понравившиеся вещи в корзину, выберите размер и нажмите «Оформить заказ» — вы сможете в один клик скопировать готовый список и отправить его нам в Instagram Direct (или WhatsApp, если он подключён).",
  },
  {
    q: "Сколько времени занимает доставка?",
    a: "По Бишкеку доставляем за 1–2 дня, по регионам Кыргызстана — за 2–4 дня. В Казахстан и Россию отправки идут еженедельно с предоставлением трек-номера.",
  },
  {
    q: "Что означает размер «Стандарт»?",
    a: "Многие модели в мягком трикотаже идут в универсальном размере (обычно комфортно садятся на S–M / 42–46). Перед заказом мы всегда можем прислать точные замеры по груди, длине и рукаву.",
  },
  {
    q: "Проверяете ли вы вещи перед отправкой?",
    a: "Да, каждую посылку мы собираем вручную: проверяем вещь, отпариваем и бережно упаковываем, чтобы она приехала к вам как подарок.",
  },
];

export default function DeliveryPage({ brandInfo }) {
  const [openIndex, setOpenIndex] = useState(0);
  const waHref = buildWhatsAppUrl(
    brandInfo.whatsappNumber,
    "Здравствуйте! Подскажите, пожалуйста, по доставке заказа.",
  );

  return (
    <section className="subpage">
      <div className="subpage-mast">
        <div className="shell subpage-mast__grid">
          <Reveal>
            <p className="eyebrow">
              <Sparkles size={14} /> доставка и забота
            </p>
            <h1>
              От нас —
              <br />
              бережно <i>к вам.</i>
            </h1>
          </Reveal>
          <Reveal delay={100}>
            <p className="subpage-mast__lead">
              Доставляем по всему Кыргызстану, Казахстану и России — быстро,
              аккуратно и с трек-номером для отслеживания.
            </p>
          </Reveal>
        </div>
      </div>

      <div className="shell subpage-body">
        <div className="delivery-cards delivery-cards--page">
          <Reveal as="article" delay={40}>
            <MapPin />
            <b>Кыргызстан</b>
            <span>
              Бишкек — 1–2 дня
              <br />
              Регионы — 2–4 дня
              <br />
              Удобная передача курьером или до пункта выдачи.
            </span>
          </Reveal>
          <Reveal as="article" delay={120}>
            <Package />
            <b>Казахстан и Россия</b>
            <span>
              Отправляем посылки каждую неделю.
              <br />
              Сразу после отправки пришлём трек-номер для отслеживания.
            </span>
          </Reveal>
          <Reveal as="article" delay={200}>
            <ShieldCheck />
            <b>Бережная сборка</b>
            <span>
              Перед отправкой проверяем каждую деталь, отпариваем и красиво
              упаковываем заказ.
            </span>
          </Reveal>
          <Reveal as="article" className="delivery-message" delay={260}>
            <p>Нужна помощь с размером или доставкой?</p>
            <a
              href={waHref || brandInfo.instagramUrl}
              target="_blank"
              rel="noreferrer"
            >
              {waHref ? "Написать в WhatsApp" : "Написать в Instagram Direct"}{" "}
              <ArrowUpRight size={17} />
            </a>
          </Reveal>
        </div>

        <div className="faq-section">
          <Reveal className="faq-head">
            <p className="eyebrow">частые вопросы</p>
            <h2>
              Важные <i>детали</i>
            </h2>
          </Reveal>
          <div className="faq-list">
            {faqs.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={item.q}
                  className={isOpen ? "faq-item is-open" : "faq-item"}
                >
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown size={18} />
                  </button>
                  <div className="faq-panel">
                    <p>{item.a}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="subpage-actions subpage-actions--center">
          <Link className="button button--dark" to="/catalog">
            Выбрать вещи в каталоге <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
