import { Reveal } from "./Motion";

export default function Promo({ promo }) {
  if (!promo.active) return null;

  return (
    <section className="promo">
      <Reveal className="shell promo-inner">
        <div>
          <p className="eyebrow">{promo.eyebrow}</p>
          <h2>{promo.title}</h2>
          <p>{promo.text}</p>
        </div>
      </Reveal>
    </section>
  );
}
