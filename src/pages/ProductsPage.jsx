import { useMemo, useState } from 'react';
import ProductUniverse from '../components/ProductUniverse.jsx';
import CosmicCanvas from '../components/CosmicCanvas.jsx';
import { categories, products } from '../data/shopData.js';
import { api } from '../lib/api.js';

const vnd = (n) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

export default function ProductsPage({ onAddCart }) {
  const [selected, setSelected] = useState(products[0]);
  const [category, setCategory] = useState('all');
  const [apiNote, setApiNote] = useState('');
  const list = useMemo(() => category === 'all' ? products : products.filter((p) => p.category === category), [category]);

  const seedBackend = async () => {
    try {
      await api.seedProducts(products);
      setApiNote('Đã seed sản phẩm lên backend /api/products/bulk.');
    } catch (err) {
      setApiNote(`Backend chưa sẵn sàng: ${err.message}`);
    }
  };

  return <div className="page-wrap products-page">
    <CosmicCanvas variant="products" />
    <section className="product-hero page-hero">
      <div>
        <p className="eyebrow">3D PRODUCT UNIVERSE</p>
        <h1>Trang sản phẩm dạng vũ trụ 3D</h1>
        <p>Kéo chuột trong khung 3D để xoay quỹ đạo, lăn chuột để zoom, click hành tinh sản phẩm để chọn. Bên dưới vẫn có grid sản phẩm web dễ mua.</p>
        <div className="cta-row"><button className="primary-cta" onClick={seedBackend}>Đẩy sản phẩm vào backend</button><a className="ghost-cta" href="#product-grid">Xem grid sản phẩm</a></div>
        {apiNote ? <small className="status-note">{apiNote}</small> : null}
      </div>
      <div className="selected-product-card">
        <span>{selected.tag}</span>
        <h2>{selected.name}</h2>
        <p>{selected.description}</p>
        <strong>{vnd(selected.price)}</strong>
        <button onClick={() => onAddCart(selected)}>Thêm vào giỏ</button>
      </div>
    </section>

    <section className="universe-shell">
      <ProductUniverse selectedId={selected.id} onSelect={setSelected} />
      <div className="universe-tip">Click hành tinh/thẻ tên sản phẩm • Kéo để xoay • Lăn để zoom</div>
    </section>

    <section className="category-strip">
      <button className={category === 'all' ? 'active' : ''} onClick={() => setCategory('all')}>Tất cả</button>
      {categories.map((cat) => <button key={cat.id} className={category === cat.id ? 'active' : ''} onClick={() => setCategory(cat.id)}><img src={cat.image} alt="" />{cat.name}</button>)}
    </section>

    <section className="product-grid" id="product-grid">
      {list.map((product) => <article className={`product-card ${selected.id === product.id ? 'selected' : ''}`} key={product.id} onMouseEnter={() => setSelected(product)}>
        <div className="product-image-wrap"><img src={product.image} alt={product.name} loading="lazy" /><i style={{ background: product.color }} /></div>
        <div><span>{product.tag}</span><h3>{product.name}</h3><p>{product.story}</p><strong>{vnd(product.price)}</strong></div>
        <button onClick={() => onAddCart(product)}>Thêm vào giỏ</button>
      </article>)}
    </section>
  </div>;
}
