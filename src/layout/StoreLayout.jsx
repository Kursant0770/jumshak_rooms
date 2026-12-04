import { Outlet } from "react-router-dom";
import Header from "../components/Header";

function Footer() {
  return (
    <footer id="contacts">
      <div className="shell footer-grid">
        <div>
          <p className="eyebrow">давайте дружить</p>
          <h2>
            Напишите нам —<br />
            подберём <i>ваше.</i>
          </h2>
        </div>
        <div className="footer-links">
          <a href="https://wa.me/996700000000" target="_blank" rel="noreferrer">
            WhatsApp <span>↗</span>
          </a>
          <a
            href="https://www.instagram.com/jumshak.rooms/"
            target="_blank"
            rel="noreferrer"
          >
            ◎ @jumshak.rooms
          </a>
          <a href="/admin">Для команды →</a>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>© {new Date().getFullYear()} jumshak.rooms</span>
        <span>Бишкек · с теплом к вам</span>
      </div>
    </footer>
  );
}

export default function StoreLayout({ cartCount, favoriteCount }) {
  return (
    <>
      <Header cartCount={cartCount} favoriteCount={favoriteCount} />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
