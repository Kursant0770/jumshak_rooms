import {
  ArrowUpRight,
  Camera,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { Reveal } from "../components/Motion";
import { buildWhatsAppUrl } from "../hooks/useStore";

export default function ContactsPage({ brandInfo, onShowToast }) {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const composed = [
    "Здравствуйте, jumshak.rooms!",
    name.trim() ? `Меня зовут ${name.trim()}.` : "",
    city.trim() ? `Город: ${city.trim()}.` : "",
    message.trim() || "Хочу уточнить наличие и размер.",
  ]
    .filter(Boolean)
    .join("\n");

  const waHref = buildWhatsAppUrl(brandInfo.whatsappNumber, composed);

  const copyMessage = async (event) => {
    event.preventDefault();
    try {
      await navigator.clipboard?.writeText(composed);
    } catch {
      // Игнорируем ограничения буфера обмена, если они есть.
    }
    setCopied(true);
    onShowToast?.("Текст сообщения скопирован для Директа");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="subpage">
      <div className="subpage-mast">
        <div className="shell subpage-mast__grid">
          <Reveal>
            <p className="eyebrow">
              <Sparkles size={14} /> давайте дружить
            </p>
            <h1>
              Напишите нам —
              <br />
              подберём <i>ваше.</i>
            </h1>
          </Reveal>
          <Reveal delay={100}>
            <p className="subpage-mast__lead">
              Мы на связи в Instagram Direct и Threads. Поможем с замерами,
              подскажем по оттенкам и оформим доставку.
            </p>
          </Reveal>
        </div>
      </div>

      <div className="shell subpage-body">
        <div className="contacts-grid">
          <div className="contacts-cards">
            <Reveal className="contact-card" delay={40}>
              <div className="contact-card__inner">
                <span className="contact-card__icon">
                  <Camera size={20} />
                </span>
                <div>
                  <p className="eyebrow">основной канал для заказов</p>
                  <h2>Instagram Direct</h2>
                  <p>{brandInfo.instagramHandle}</p>
                </div>
                <a
                  className="button button--dark"
                  href={brandInfo.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Открыть Instagram <ArrowUpRight size={16} />
                </a>
              </div>
            </Reveal>

            <Reveal className="contact-card" delay={110}>
              <div className="contact-card__inner">
                <span className="contact-card__icon">
                  <MessageCircle size={20} />
                </span>
                <div>
                  <p className="eyebrow">
                    {waHref ? "прямой чат" : "запасной канал и новости"}
                  </p>
                  <h2>{waHref ? "WhatsApp" : "Threads"}</h2>
                  <p>
                    {waHref
                      ? `+${brandInfo.whatsappNumber.replace(/\D/g, "")}`
                      : `@jumshak.rooms в Threads`}
                  </p>
                </div>
                <a
                  className="text-link"
                  href={waHref || brandInfo.threadsUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {waHref ? "Написать в WhatsApp" : "Перейти в Threads"}{" "}
                  <span aria-hidden="true"><ArrowUpRight size={14} className="text-link__arrow-up-right" /></span>
                </a>
              </div>
            </Reveal>

            <Reveal className="contact-card contact-card--muted" delay={180}>
              <div className="contact-card__inner">
                <span className="contact-card__icon">
                  <MapPin size={20} />
                </span>
                <div>
                  <p className="eyebrow">отправка и локация</p>
                  <h2>{brandInfo.city}</h2>
                  <p>{brandInfo.note}</p>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal className="contact-composer" delay={140}>
            <p className="eyebrow">быстрое обращение</p>
            <h2>Соберём сообщение за вас</h2>
            <p className="contact-composer__hint">
              Напишите вопрос ниже — можно сразу скопировать готовый текст и
              вставить в Instagram Direct.
            </p>
            <form onSubmit={copyMessage} className="contact-form">
              <label>
                <span>Ваше имя</span>
                <input
                  type="text"
                  placeholder="Например, Алина"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </label>
              <label>
                <span>Город доставки</span>
                <input
                  type="text"
                  placeholder="Бишкек, Алматы, Москва..."
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                />
              </label>
              <label>
                <span>Что подсказать?</span>
                <textarea
                  placeholder="Интересует наличие, замеры или подбор образа..."
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                />
              </label>
              <div className="contact-form__actions">
                <button type="submit" className="button button--dark">
                  {copied ? (
                    <>
                      Скопировано <Check size={16} />
                    </>
                  ) : (
                    <>
                      Скопировать текст <Copy size={16} />
                    </>
                  )}
                </button>
                <a
                  className="text-link"
                  href={waHref || brandInfo.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {waHref ? "Открыть WhatsApp" : "Открыть Директ"} <span aria-hidden="true"><ArrowUpRight size={14} className="text-link__arrow-up-right" /></span>
                </a>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
