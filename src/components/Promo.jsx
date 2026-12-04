import { Check, Copy, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Reveal } from "./Motion";

export default function Promo({ promo, onShowToast }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  if (!promo.active) return null;

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(promo.code);
    } catch {
      // Игнорируем ограничения буфера обмена, если они есть.
    }
    setCopied(true);
    onShowToast?.(
      `Промокод ${promo.code} скопирован`,
      "В корзину",
      "/cart",
    );
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="promo">
      <Reveal className="shell promo-inner">
        <div>
          <p className="eyebrow">
            <Sparkles size={14} />
            {promo.eyebrow}
          </p>
          <h2>{promo.title}</h2>
          <p>{promo.text}</p>
        </div>
        <button
          type="button"
          onClick={copy}
          className={copied ? "promo-code promo-code--copied" : "promo-code"}
          aria-label={`Скопировать промокод ${promo.code}`}
        >
          <span>{copied ? "скопировано" : promo.code}</span>
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </Reveal>
    </section>
  );
}
