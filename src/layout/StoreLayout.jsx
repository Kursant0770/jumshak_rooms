import { ArrowRight, ArrowUp, ArrowUpRight, Camera } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import Header from "../components/Header";
import { Reveal, ToastBanner } from "../components/Motion";
import { buildWhatsAppUrl } from "../hooks/useStore";

function Footer({ brandInfo }) {
  const waHref = buildWhatsAppUrl(brandInfo?.whatsappNumber);
  return (
    <footer id="contacts">
      <div className="shell footer-grid">
        <Reveal>
          <p className="eyebrow">давайте дружить</p>
          <h2>
            Напишите нам —<br />
            подберём <i>ваше.</i>
          </h2>
        </Reveal>
        <Reveal className="footer-links" delay={120}>
          <a
            href={
              brandInfo?.instagramUrl ||
              "https://www.instagram.com/jumshak.rooms/"
            }
            target="_blank"
            rel="noreferrer"
          >
            <Camera size={15} aria-hidden="true" />
            {brandInfo?.instagramHandle || "@jumshak.rooms"}
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          {waHref && (
            <a href={waHref} target="_blank" rel="noreferrer">
              WhatsApp <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
          <a
            href={
              brandInfo?.threadsUrl || "https://www.threads.com/@jumshak.rooms"
            }
            target="_blank"
            rel="noreferrer"
          >
            Threads <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <Link to="/contacts">Все контакты <ArrowRight size={14} aria-hidden="true" /></Link>
          <Link to="/admin">Для команды <ArrowRight size={14} aria-hidden="true" /></Link>
        </Reveal>
      </div>
      <div className="shell footer-bottom">
        <span>© {new Date().getFullYear()} jumshak.rooms</span>
        <span>{brandInfo?.city || "Бишкек"} · с теплом к вам</span>
      </div>
    </footer>
  );
}

function ScrollTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      className={visible ? "scroll-top-btn is-visible" : "scroll-top-btn"}
      aria-label="Наверх"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <ArrowUp size={17} />
    </button>
  );
}

export default function StoreLayout({
  cartCount,
  favoriteCount,
  brandInfo,
  toast,
  onDismissToast,
}) {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <>
      <div className={isHome ? "store-shell store-shell--home" : "store-shell"}>
        <Header
          cartCount={cartCount}
          favoriteCount={favoriteCount}
          brandInfo={brandInfo}
        />
        <div className="store-content">
          <main className="page-shell">
            <Outlet />
          </main>
          <Footer brandInfo={brandInfo} />
        </div>
      </div>
      <ScrollTopButton />
      <ToastBanner toast={toast} onDismiss={onDismissToast} />
    </>
  );
}
