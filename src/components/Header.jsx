import { Heart, Menu, ShoppingBag, X } from 'lucide-react'
import { useState } from 'react'

export function Logo() { return <a className="brand" href="#top"><span className="brand-mark">♢</span><span>jumshak<em>.rooms</em></span></a> }

export default function Header({ cartCount, onCart }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return <header className="site-header">
    <div className="shell nav-wrap">
      <Logo />
      <nav className={open ? 'nav nav--open' : 'nav'}>
        <a onClick={close} href="#catalog">Каталог</a><a onClick={close} href="#about">О нас</a><a onClick={close} href="#delivery">Доставка</a><a onClick={close} href="#contacts">Контакты</a>
      </nav>
      <div className="header-actions"><a className="header-ig" href="https://www.instagram.com/jumshak.rooms/" target="_blank" rel="noreferrer">instagram</a><button aria-label="Избранное" className="icon-button"><Heart size={19} /></button><button onClick={onCart} aria-label="Корзина" className="icon-button cart-button"><ShoppingBag size={19}/>{cartCount > 0 && <b>{cartCount}</b>}</button><button className="menu-button" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button></div>
    </div>
  </header>
}
