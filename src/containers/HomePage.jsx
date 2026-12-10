import { Link } from "react-router-dom";
import bgHero from "../assets/bg_hero.png";
import Promo from "../components/Promo";
import "./home.css";

export default function HomePage({ promo, onShowToast }) {
  return (
    <div className="home">
      <Link
        className="home-hero"
        to="/catalog"
        aria-label="Перейти в каталог jumshak.rooms"
      >
        <img
          className="home-hero__photo"
          src={bgHero}
          alt="jumshak.rooms"
          fetchPriority="high"
        />
      </Link>
      <Promo promo={promo} onShowToast={onShowToast} />
    </div>
  );
}
