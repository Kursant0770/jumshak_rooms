import { ArrowLeft, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function CartPage({ cart, total, onClear }) {
  return <section className="cart-page shell"><Link className="back-link" to="/catalog"><ArrowLeft size={16}/> Продолжить покупки</Link><div className="cart-page__head"><p className="eyebrow">ваш выбор</p><h1>Корзина <i>♡</i></h1></div>{cart.length === 0 ? <div className="empty-cart">Пока здесь тихо.<br/><Link to="/catalog">Найти свою вещь →</Link></div> : <div className="checkout-grid"><div className="checkout-items">{cart.map((item, index) => <article key={`${item.id}-${index}`}><img src={item.image} alt=""/><div><p>{item.category}</p><h2>{item.name}</h2><b>{item.price.toLocaleString('ru-RU')} сом</b></div></article>)}</div><aside className="checkout-summary"><p>Ваш заказ</p><div><span>Товары · {cart.length}</span><b>{total.toLocaleString('ru-RU')} сом</b></div><a className="button button--dark" href="https://wa.me/996700000000" onClick={onClear}>Оформить в WhatsApp</a><button className="clear-cart" onClick={onClear}><Trash2 size={14}/> Очистить корзину</button></aside></div>}</section>
}
