import { Copy, Sparkles } from "lucide-react";
import { useState } from "react";

export default function Promo({ promo }) {
  const [copied, setCopied] = useState(false);
  if (!promo.active) return null;
  const copy = async () => {
    await navigator.clipboard?.writeText(promo.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <section className="promo">
      <div className="shell promo-inner">
        <div>
          <p className="eyebrow">
            <Sparkles size={14} />
            {promo.eyebrow}
          </p>
          <h2>{promo.title}</h2>
          <p>{promo.text}</p>
        </div>
        <button onClick={copy} className="promo-code">
          <span>{copied ? "скопировано" : promo.code}</span>
          <Copy size={16} />
        </button>
      </div>
    </section>
  );
}
