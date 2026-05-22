import { useMemo, useState } from 'react';
import CinematicScene from './components/CinematicScene.jsx';
import CosmicCanvas from './components/CosmicCanvas.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import StylistPage from './pages/StylistPage.jsx';
import GamesPage from './pages/GamesPage.jsx';
import ApiPage from './pages/ApiPage.jsx';
import CartPage from './pages/CartPage.jsx';
import { categories, featureHotspots, menuItems, products } from './data/shopData.js';

const NAV = [
  { id: 'home', label: 'Cinematic' },
  { id: 'products', label: 'Sản phẩm 3D' },
  { id: 'stylist', label: 'AI Stylist' },
  { id: 'games', label: 'Game' },
  { id: 'cart', label: 'Giỏ hàng' },
  { id: 'api', label: 'Backend/API' },
];
const vnd = (n) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

function Topbar({ page, setPage, menuOpen, setMenuOpen, cartCount }) {
  return <header className="topbar">
    <button className="brand" onClick={() => setPage('home')}>
      <span className="brand-mark">J</span><span><strong>JAPANO</strong><small>Web 3D + Backend</small></span>
    </button>
    <nav className="desktop-nav" aria-label="Điều hướng chính">{NAV.map((item) => <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => setPage(item.id)}>{item.label}{item.id === 'cart' && cartCount ? <em>{cartCount}</em> : null}</button>)}</nav>
    <button className="menu-btn" onClick={() => setMenuOpen((value) => !value)} aria-label="Mở menu"><span /><span /><span /></button>
    {menuOpen ? <div className="mobile-menu">{NAV.map((item) => <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => { setPage(item.id); setMenuOpen(false); }}>{item.label}{item.id === 'cart' && cartCount ? ` (${cartCount})` : ''}</button>)}<hr />{menuItems.map((item) => <small key={item}>{item}</small>)}</div> : null}
  </header>;
}

function HomePage({ setPage, onAddCart }) {
  const [active, setActive] = useState(featureHotspots[1]);
  const [autoPilot, setAutoPilot] = useState(true);
  const activeIndex = useMemo(() => featureHotspots.findIndex((item) => item.id === active.id) + 1, [active.id]);
  return <div className="home-page page-enter">
    <CosmicCanvas variant="home" intensity={0.8} />
    <section className="hero-grid" id="cinematic">
      <div className="hero-copy">
        <p className="eyebrow">CINEMATIC WEB EXPERIENCE</p>
        <h1>Web JAPANO dạng trailer 3D <span>có backend và game.</span></h1>
        <p className="hero-desc">Bản này chuyển hướng sang web: dùng Vite + React + Three.js, giữ backend Express/MongoDB từ mobile, thêm trang sản phẩm vũ trụ 3D, AI Stylist, giỏ hàng, API dashboard và game web.</p>
        <div className="cta-row"><button className="primary-cta" onClick={() => setPage(active.page)}>Mở {active.label}</button><button className="ghost-cta" onClick={() => setAutoPilot((value) => !value)}>{autoPilot ? 'Tắt tự quay' : 'Bật tự quay'}</button></div>
        <div className="control-card"><b>Điều khiển 3D</b><span>Kéo/vuốt để xoay • Lăn để zoom • WASD/mũi tên xoay sân khấu • Click thẻ 3D để chọn tính năng</span></div>
      </div>
      <div className="scene-card">
        <CinematicScene activeId={active.id} onSelect={setActive} autoPilot={autoPilot} />
        <button className="scene-overlay top-left" onClick={() => setPage(active.page)}><span>SCENE 0{activeIndex}</span><strong>{active.label}</strong></button>
        <button className="scene-overlay bottom-right" onClick={() => setPage(active.page)}><span>{active.eyebrow}</span><strong>{active.title}</strong></button>
      </div>
    </section>

    <section className="feature-panel" aria-label="Tính năng được chọn">
      <div className="feature-text"><p className="eyebrow" style={{ color: active.color }}>{active.eyebrow}</p><h2>{active.title}</h2><p>{active.desc}</p></div>
      <div className="feature-buttons">{featureHotspots.map((item) => <button key={item.id} className={item.id === active.id ? 'active' : ''} onClick={() => setActive(item)} style={{ '--accent': item.color }}>{item.label}</button>)}</div>
    </section>

    <section className="category-overview">
      {categories.map((cat) => <article key={cat.id} className="category-card" onClick={() => setPage('products')}><img src={cat.image} alt="" /><div><h3>{cat.name}</h3><p>{cat.desc}</p></div></article>)}
    </section>

    <section className="products-section" id="products">
      <div className="section-heading"><p className="eyebrow">SHOP PREVIEW</p><h2>Sản phẩm nổi bật</h2><p>Các card vẫn có animation, còn trang sản phẩm riêng có vũ trụ 3D tương tác đầy đủ.</p></div>
      <div className="product-grid">{products.slice(0, 6).map((product) => <article className="product-card" key={product.id}><div className="product-image-wrap"><img src={product.image} alt={product.name} loading="lazy" /><i style={{ background: product.color }} /></div><div><span>{product.tag}</span><h3>{product.name}</h3><p>{product.story}</p><strong>{vnd(product.price)}</strong></div><button onClick={() => onAddCart(product)}>Thêm vào giỏ</button></article>)}</div>
    </section>

    <section className="web-flow" id="web-flow"><div><p className="eyebrow">WEB-ONLY REBUILD</p><h2>Không kéo mobile nặng vào frontend</h2><p>Frontend web chỉ dùng React + Three.js. Backend mobile được đưa sang thư mục server/ để chạy riêng, không làm nặng giao diện.</p></div><div className="flow-list"><div><b>01</b><span>Intro cinematic 3D</span></div><div><b>02</b><span>Sản phẩm vũ trụ 3D</span></div><div><b>03</b><span>Game web + history API</span></div><div><b>04</b><span>Backend API từ mobile</span></div></div></section>
  </div>;
}

export default function App() {
  const [page, setPage] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const addCart = (product) => setCart((items) => {
    const found = items.find((item) => item.id === product.id);
    if (found) return items.map((item) => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
    return [...items, { ...product, qty: 1 }];
  });
  return <main className="app-shell"><div className="aurora aurora-a" /><div className="aurora aurora-b" /><div className="noise" />
    <Topbar page={page} setPage={setPage} menuOpen={menuOpen} setMenuOpen={setMenuOpen} cartCount={cartCount} />
    {page === 'home' ? <HomePage setPage={setPage} onAddCart={addCart} /> : null}
    {page === 'products' ? <ProductsPage onAddCart={addCart} /> : null}
    {page === 'stylist' ? <StylistPage /> : null}
    {page === 'games' ? <GamesPage /> : null}
    {page === 'cart' ? <CartPage cart={cart} setCart={setCart} /> : null}
    {page === 'api' ? <ApiPage /> : null}
  </main>;
}
