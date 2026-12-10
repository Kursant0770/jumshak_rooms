import { ArrowRight, ArrowUpRight, Heart, Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import logoImage from "../assets/logo.jpg";
import { buildWhatsAppUrl } from "../hooks/useStore";

const NAV_ITEMS = [
  { to: "/", label: "Главная", end: true },
  { to: "/catalog", label: "Каталог" },
  { to: "/catalog?new=1", label: "Новинки" },
  { to: "/about", label: "О бренде" },
  { to: "/delivery", label: "Доставка" },
  { to: "/contacts", label: "Контакты" },
];

function isNavItemActive(item, location) {
  const isNewQuery = new URLSearchParams(location.search).get("new") === "1";
  if (item.to === "/catalog?new=1") {
    return location.pathname === "/catalog" && isNewQuery;
  }
  if (item.to === "/catalog") {
    return (
      (location.pathname === "/catalog" && !isNewQuery) ||
      location.pathname.startsWith("/catalog/")
    );
  }
  if (item.end) return location.pathname === item.to;
  return (
    location.pathname === item.to ||
    location.pathname.startsWith(`${item.to}/`)
  );
}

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
  const [pastHero, setPastHero] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";
  const routeKey = `${location.pathname}${location.search}${location.hash}`;
  const open = openKey === routeKey;
  const menuBtnRef = useRef(null);
  const closeBtnRef = useRef(null);
  const drawerRef = useRef(null);
  const shouldReturnFocusRef = useRef(false);

  const close = (returnFocus = false) => {
    shouldReturnFocusRef.current = returnFocus;
    setOpenKey(null);
  };
  const waHref = buildWhatsAppUrl(brandInfo?.whatsappNumber);
  const igHref =
    brandInfo?.instagramUrl || "https://www.instagram.com/jumshak.rooms/";

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 14);
      const threshold = window.innerWidth <= 1200 ? 24 : 120;
      setPastHero(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const drawer = drawerRef.current;
    if (drawer) drawer.inert = !open;
  }, [open]);

  useEffect(() => {
    if (!open) {
      if (shouldReturnFocusRef.current) {
        shouldReturnFocusRef.current = false;
        menuBtnRef.current?.focus({ preventScroll: true });
      }
      return undefined;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;

      const focusable = Array.from(
        drawerRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const overlayHome = isHome && !pastHero;

  return (
    <>
      <aside
        className={overlayHome ? "sidebar sidebar--overlay" : "sidebar"}
        aria-label="Боковая навигация"
      >
        <div className="sidebar__brand">
          <Link className="brand brand--sidebar" to="/" onClick={() => close(false)}>
            <span className="brand__emblem">
              <span className="brand__emblem-name">JUMSHAK</span>
              <span className="brand__emblem-rooms">rooms</span>
            </span>
          </Link>
        </div>

        <nav className="sidebar__nav" aria-label="Основная навигация">
          {NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item, location);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={active ? "sidebar__link active" : "sidebar__link"}
                aria-current={active ? "page" : undefined}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar__quick">
          <Link
            to="/favorites"
            className={
              location.pathname === "/favorites"
                ? "sidebar__pill active"
                : "sidebar__pill"
            }
            aria-label={`Избранное (${favoriteCount})`}
          >
            <span className="sidebar__pill-label">
              <Heart size={16} aria-hidden="true" />
              <span>Избранное</span>
            </span>
            {favoriteCount > 0 && <b key={favoriteCount}>{favoriteCount}</b>}
          </Link>
          <Link
            to="/cart"
            className={
              location.pathname === "/cart"
                ? "sidebar__pill active"
                : "sidebar__pill"
            }
            aria-label={`Корзина (${cartCount})`}
          >
            <span className="sidebar__pill-label">
              <ShoppingBag size={16} aria-hidden="true" />
              <span>Корзина</span>
            </span>
            {cartCount > 0 && <b key={cartCount}>{cartCount}</b>}
          </Link>
        </div>

        <div className="sidebar__footer">
          <a
            className="sidebar__social"
            href={igHref}
            target="_blank"
            rel="noreferrer"
          >
            <span>Instagram</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          {waHref && (
            <a
              className="sidebar__social"
              href={waHref}
              target="_blank"
              rel="noreferrer"
            >
              <span>WhatsApp</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </aside>

      <header
        className={[
          "site-header",
          scrolled && "site-header--scrolled",
          overlayHome && "site-header--overlay",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div className="shell nav-wrap">
          <button
            ref={menuBtnRef}
            type="button"
            className="menu-button"
            aria-label={open ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={open}
            aria-controls="mobile-drawer"
            onClick={() => {
              if (open) close(true);
              else {
                shouldReturnFocusRef.current = false;
                setOpenKey(routeKey);
              }
            }}
          >
            {open ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
          </button>
          <Link
            className={overlayHome ? "brand brand--overlay" : "brand brand--topbar"}
            to="/"
            onClick={() => close(false)}
          >
            <span className="brand__emblem">
              <span className="brand__emblem-name">JUMSHAK</span>
              <span className="brand__emblem-rooms">rooms</span>
            </span>
          </Link>
          <div className="header-actions">
            <Link
              to="/favorites"
              aria-label={`Избранное (${favoriteCount})`}
              className="icon-button cart-button"
            >
              <Heart size={19} aria-hidden="true" />
              {favoriteCount > 0 && <b key={favoriteCount}>{favoriteCount}</b>}
            </Link>
            <Link
              to="/cart"
              aria-label={`Корзина (${cartCount})`}
              className="icon-button cart-button"
            >
              <ShoppingBag size={19} aria-hidden="true" />
              {cartCount > 0 && <b key={cartCount}>{cartCount}</b>}
            </Link>
          </div>
        </div>
      </header>

      <div
        className={open ? "mobile-backdrop is-open" : "mobile-backdrop"}
        onClick={() => close(true)}
        aria-hidden={!open}
      />
      <aside
        ref={drawerRef}
        id="mobile-drawer"
        className={open ? "mobile-drawer is-open" : "mobile-drawer"}
        role="dialog"
        aria-modal="true"
        aria-label="Меню навигации"
        aria-hidden={!open}
      >
        <div className="mobile-drawer__head">
          <Link
            className="brand brand--sidebar"
            to="/"
            onClick={() => close(false)}
          >
            <img src={logoImage} alt="Jumshak rooms" />
            <span className="brand__title">JUMSHAK ROOMS</span>
          </Link>
          <button
            ref={closeBtnRef}
            type="button"
            className="icon-button"
            onClick={() => close(true)}
            aria-label="Закрыть меню"
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        <nav className="mobile-drawer__nav" aria-label="Мобильное меню">
          {NAV_ITEMS.map((item, index) => {
            const active = isNavItemActive(item, location);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={active ? "active" : undefined}
                aria-current={active ? "page" : undefined}
                onClick={() => close(false)}
                style={{ "--i": index }}
              >
                <span>{item.label}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            );
          })}
        </nav>

        <div className="mobile-drawer__quick">
          <Link
            to="/favorites"
            onClick={() => close(false)}
            className={
              location.pathname === "/favorites"
                ? "mobile-pill active"
                : "mobile-pill"
            }
          >
            <Heart size={16} aria-hidden="true" />
            <span>Избранное</span>
            {favoriteCount > 0 && <b>{favoriteCount}</b>}
          </Link>
          <Link
            to="/cart"
            onClick={() => close(false)}
            className={
              location.pathname === "/cart"
                ? "mobile-pill active"
                : "mobile-pill"
            }
          >
            <ShoppingBag size={16} aria-hidden="true" />
            <span>Корзина</span>
            {cartCount > 0 && <b>{cartCount}</b>}
          </Link>
        </div>

        <div className="mobile-drawer__footer">
          <a
            className="sidebar__social"
            href={igHref}
            target="_blank"
            rel="noreferrer"
            onClick={() => close(false)}
          >
            <span>Instagram</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          {waHref && (
            <a
              className="button button--dark"
              href={waHref}
              target="_blank"
              rel="noreferrer"
              onClick={() => close(false)}
            >
              WhatsApp <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
      </aside>
    </>
  );
}
