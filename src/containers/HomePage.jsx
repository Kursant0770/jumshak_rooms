import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import Splash from "../components/Splash";
import "./home.css";

export default function HomePage({
  products,
  onAdd,
  favorites,
  onToggleFavorite,
}) {
  return (
    <div className="home">
      <Splash />
      <section className="home-catalog" aria-label="Коллекция">
        <div className="shell">
          <div className="home-grid">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                onAdd={onAdd}
                isFavorite={favorites.includes(product.id)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
          <div className="home-more">
            <Link className="home-all" to="/catalog">
              Смотреть всё
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
