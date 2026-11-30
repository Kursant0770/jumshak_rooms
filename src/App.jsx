import Header from './components/Header'
import Hero from './components/Hero'
import Promo from './components/Promo'
import Shop, { Cart } from './components/Shop'
import Admin from './components/Admin'
import { useStore } from './hooks/useStore'
import { useState } from 'react'
import { Instagram } from 'lucide-react'

function Footer() { return <footer id="contacts"><div className="shell footer-grid"><div><p className="eyebrow">давайте дружить</p><h2>Напишите нам —<br/>подберём <i>ваше.</i></h2></div><div className="footer-links"><a href="https://wa.me/996700000000" target="_blank" rel="noreferrer">WhatsApp <span>↗</span></a><a href="https://www.instagram.com/jumshak.rooms/" target="_blank" rel="noreferrer"><Instagram size={16}/> @jumshak.rooms</a><a href="/admin.html">Для команды →</a></div></div><div className="shell footer-bottom"><span>© {new Date().getFullYear()} jumshak.rooms</span><span>Бишкек · с теплом к вам</span></div></footer> }

export default function App({ admin = false }) { const store = useStore(); const [cartOpen, setCartOpen] = useState(false); if (admin) return <Admin {...store}/>; return <><Header cartCount={store.cart.length} onCart={() => setCartOpen(true)}/><Hero/><Shop products={store.products} onAdd={store.addToCart}/><Promo promo={store.promo}/><Footer/>{cartOpen && <><button className="cart-scrim" onClick={() => setCartOpen(false)} aria-label="Закрыть корзину"/><Cart cart={store.cart} total={store.cartTotal} onClose={() => setCartOpen(false)} onClear={store.clearCart}/></>}</> }
