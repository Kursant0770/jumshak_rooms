import { Heart, Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import logoImage from "../assets/logo.jpg";

export function Logo() {
  return (
    <Link className="brand" to="/">
      <img src={logoImage} alt="Jumshak rooms" />
      <span>
        jumshak<em>.rooms</em>
      </span>
    </Link>
  );
}

export default function Header({ cartCount, favoriteCount }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="site-header">
      <div className="shell nav-wrap">
        <Logo />
        <nav className={open ? "nav nav--open" : "nav"}>
          <NavLink onClick={close} to="/catalog">
            Каталог
          </NavLink>
          <NavLink onClick={close} to="/#about">
            О нас
          </NavLink>
          <NavLink onClick={close} to="/#delivery">
            Доставка
          </NavLink>
          <a onClick={close} href="/#contacts">
            Контакты
          </a>
        </nav>
        <div className="header-actions">
          <a
            className="header-ig"
            href="https://www.instagram.com/jumshak.rooms/"
            target="_blank"
            rel="noreferrer"
          >
            instagram
          </a>
          <Link
            to="/favorites"
            aria-label="Избранное"
            className="icon-button cart-button"
          >
            <Heart size={19} />
            {favoriteCount > 0 && <b>{favoriteCount}</b>}
          </Link>
          <Link
            to="/cart"
            aria-label="Корзина"
            className="icon-button cart-button"
          >
            <ShoppingBag size={19} />
            {cartCount > 0 && <b>{cartCount}</b>}
          </Link>
          <button className="menu-button" onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
