import { Link } from "react-router-dom";
import "./home.css";

// Полноэкранное фото главной страницы (вдохновлено референсом Meilinen).
const HERO_PHOTO = {
  src: "/products/high-collar-cardigan/2-1280.webp",
  srcSet:
    "/products/high-collar-cardigan/2-640.webp 640w, /products/high-collar-cardigan/2-1280.webp 1280w",
};

export default function HomePage() {
  return (
    <div className="home">
      <Link
        className="home-hero"
        to="/catalog"
        aria-label="Перейти в каталог jumshak.rooms"
      >
        <img
          className="home-hero__photo"
          src={HERO_PHOTO.src}
          srcSet={HERO_PHOTO.srcSet}
          sizes="100vw"
          alt="jumshak.rooms"
          fetchPriority="high"
        />
      </Link>
    </div>
  );
}
