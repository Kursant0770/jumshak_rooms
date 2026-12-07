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
    a: "По Бишкеку — через Яндекс или курьерскую службу, отправка в течение 30 минут. По регионам Кыргызстана — курьерской службой Today, до 2 рабочих дней. В Казахстан (5–7 рабочих дней) и Россию (7–12 рабочих дней) — через СДЭК, от пункта до пункта.",
  },
  {
    q: "Когда отправляется заказ?",
    a: "Заказы отправляются только после полной оплаты.",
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
              Доставляем по всему Кыргызстану, Казахстану и России.
              <br />
              Отправка заказов — только после полной оплаты.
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
              Бишкек — Яндекс или курьерская служба. Отправка по Бишкеку — в
              течение 30 минут.
              <br />
              Регионы — курьерская служба Today, до 2 рабочих дней. Стоимость —
              350 сом (Баткен — 400 сом).
            </span>
          </Reveal>
          <Reveal as="article" delay={120}>
            <Package />
            <b>Казахстан и Россия</b>
            <span>
              Через СДЭК, от пункта до пункта.
              <br />
              Казахстан — от 3500 тенге за 1 кг (без учёта габаритов и
              дополнительных услуг), 5–7 рабочих дней.
              <br />
              Россия — 1500 рублей за 1 кг (без учёта габаритов и
              дополнительных услуг), 7–12 рабочих дней.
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
