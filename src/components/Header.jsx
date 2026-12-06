import { ArrowRight, ArrowUpRight, Heart, Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import logoImage from "../assets/logo.jpg";
import { buildWhatsAppUrl } from "../hooks/useStore";

export function Logo({ onClick }) {
  return (
    <Link className="brand" to="/" onClick={onClick}>
      <img src={logoImage} alt="Jumshak rooms" />
      <span>
        jumshak<em>.rooms</em>
      </span>
    </Link>
  );
}

export default function Header({ cartCount, favoriteCount, brandInfo }) {
  const [openKey, setOpenKey] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const routeKey = `${location.pathname}${location.hash}`;
  const open = openKey === routeKey;
  const close = () => setOpenKey(null);
  const waHref = buildWhatsAppUrl(brandInfo?.whatsappNumber);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpenKey(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <header
        className={scrolled ? "site-header site-header--scrolled" : "site-header"}
      >
        <div className="shell nav-wrap">
          <Logo onClick={close} />
          <nav className="nav" aria-label="Основная навигация">
            <NavLink to="/catalog">Каталог</NavLink>
            <NavLink to="/about">О нас</NavLink>
            <NavLink to="/delivery">Доставка</NavLink>
            <NavLink to="/contacts">Контакты</NavLink>
          </nav>
          <div className="header-actions">
            <a
              className="header-ig"
              href={
                brandInfo?.instagramUrl ||
                "https://www.instagram.com/jumshak.rooms/"
              }
              target="_blank"
              rel="noreferrer"
            >
              instagram
            </a>
            <Link
              to="/favorites"
              aria-label={`Избранное (${favoriteCount})`}
              className="icon-button cart-button"
            >
              <Heart size={19} />
              {favoriteCount > 0 && <b key={favoriteCount}>{favoriteCount}</b>}
            </Link>
            <Link
              to="/cart"
              aria-label={`Корзина (${cartCount})`}
              className="icon-button cart-button"
            >
              <ShoppingBag size={19} />
              {cartCount > 0 && <b key={cartCount}>{cartCount}</b>}
            </Link>
            <button
              type="button"
              className="menu-button"
              aria-label={open ? "Закрыть меню" : "Открыть меню"}
              aria-expanded={open}
              aria-controls="mobile-drawer"
              onClick={() => setOpenKey(open ? null : routeKey)}
            >
              {open ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </header>

      <div
        className={open ? "mobile-backdrop is-open" : "mobile-backdrop"}
        onClick={close}
        aria-hidden={!open}
      />
      <aside
        id="mobile-drawer"
        className={open ? "mobile-drawer is-open" : "mobile-drawer"}
        aria-hidden={!open}
      >
        <div className="mobile-drawer__head">
          <Logo onClick={close} />
          <button
            type="button"
            className="icon-button"
            onClick={close}
            aria-label="Закрыть меню"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="mobile-drawer__nav" aria-label="Мобильное меню">
          <NavLink to="/" end onClick={close} style={{ "--i": 0 }}>
            <span>Главная</span>
            <ArrowRight size={16} />
          </NavLink>
          <NavLink to="/catalog" onClick={close} style={{ "--i": 1 }}>
            <span>Каталог</span>
            <ArrowRight size={16} />
          </NavLink>
          <NavLink to="/about" onClick={close} style={{ "--i": 2 }}>
            <span>О нас</span>
            <ArrowRight size={16} />
          </NavLink>
          <NavLink to="/delivery" onClick={close} style={{ "--i": 3 }}>
            <span>Доставка</span>
            <ArrowRight size={16} />
          </NavLink>
          <NavLink to="/contacts" onClick={close} style={{ "--i": 4 }}>
            <span>Контакты</span>
            <ArrowRight size={16} />
          </NavLink>
        </nav>

        <div className="mobile-drawer__quick">
          <Link to="/favorites" onClick={close} className="mobile-pill">
            <Heart size={16} />
            <span>Избранное</span>
            {favoriteCount > 0 && <b>{favoriteCount}</b>}
          </Link>
          <Link to="/cart" onClick={close} className="mobile-pill">
            <ShoppingBag size={16} />
            <span>Корзина</span>
            {cartCount > 0 && <b>{cartCount}</b>}
          </Link>
        </div>

        <div className="mobile-drawer__footer">
          <a
            className="button button--dark"
            href={
              waHref ||
              brandInfo?.instagramUrl ||
              "https://www.instagram.com/jumshak.rooms/"
            }
            target="_blank"
            rel="noreferrer"
            onClick={close}
          >
            {waHref ? "Написать в WhatsApp" : "Написать в Instagram Direct"}{" "}
            <ArrowUpRight size={16} />
          </a>
          <a
            className="mobile-drawer__ig"
            href={
              brandInfo?.threadsUrl || "https://www.threads.com/@jumshak.rooms"
            }
            target="_blank"
            rel="noreferrer"
            onClick={close}
          >
            Threads · @jumshak.rooms
          </a>
        </div>
      </aside>
    </>
  );
}
