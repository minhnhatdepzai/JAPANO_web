import { useState } from 'react';
import CosmicCanvas from '../components/CosmicCanvas.jsx';
import { api } from '../lib/api.js';

const vnd = (n) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

export default function CartPage({ cart, setCart }) {
  const [note, setNote] = useState('');
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const updateQty = (id, delta) => setCart((items) => items.map((item) => item.id === id ? { ...item, qty: Math.max(1, item.qty + delta) } : item));
  const remove = (id) => setCart((items) => items.filter((item) => item.id !== id));
  const saveCart = async () => {
    try { await api.saveCart('guest-web', cart); setNote('Đã lưu giỏ hàng lên backend /api/cart/guest-web.'); }
    catch (err) { setNote(`Backend chưa sẵn sàng: ${err.message}`); }
  };
  const quote = async () => {
    try { setNote(JSON.stringify(await api.checkoutQuote({ userId: 'guest-web', items: cart }), null, 2)); }
    catch (err) { setNote(`Checkout API chưa sẵn sàng: ${err.message}`); }
  };
  return <div className="page-wrap cart-page">
    <CosmicCanvas variant="cart" />
    <section className="page-hero compact"><p className="eyebrow">CART WEB FLOW</p><h1>Giỏ hàng web + API mobile</h1><p>Giỏ hàng lưu local trên frontend, có nút đẩy qua backend /api/cart và lấy báo giá qua /api/checkout/quote.</p></section>
    <section className="cart-layout">
      <div className="cart-list glass-panel">
        {cart.length === 0 ? <p>Giỏ hàng đang trống. Qua trang sản phẩm để thêm sản phẩm.</p> : cart.map((item) => <article className="cart-item" key={item.id}><img src={item.image} alt={item.name} /><div><h3>{item.name}</h3><span>{vnd(item.price)}</span></div><div className="qty"><button onClick={() => updateQty(item.id, -1)}>-</button><b>{item.qty}</b><button onClick={() => updateQty(item.id, 1)}>+</button></div><button onClick={() => remove(item.id)}>Xóa</button></article>)}
      </div>
      <aside className="cart-summary glass-panel"><h2>Tổng đơn</h2><strong>{vnd(total)}</strong><button className="primary-cta" onClick={saveCart}>Lưu giỏ lên backend</button><button className="ghost-cta" onClick={quote}>Tính checkout quote</button>{note ? <pre>{note}</pre> : null}</aside>
    </section>
  </div>;
}
