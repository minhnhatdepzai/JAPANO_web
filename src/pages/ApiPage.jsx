import { useState } from 'react';
import CosmicCanvas from '../components/CosmicCanvas.jsx';
import { apiGroups } from '../data/shopData.js';
import { api } from '../lib/api.js';

export default function ApiPage() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState('');
  const check = async () => {
    setError('');
    try { setHealth(await api.health()); }
    catch (err) { setHealth(null); setError(err.message); }
  };
  return <div className="page-wrap api-page">
    <CosmicCanvas variant="api" />
    <section className="page-hero compact"><p className="eyebrow">BACKEND FROM MOBILE</p><h1>API backend đã chuyển sang web project</h1><p>Server Express/MongoDB từ bản mobile được đặt trong thư mục <b>server/</b>. Frontend có <b>src/lib/api.js</b> để gọi lại toàn bộ endpoint chính.</p><div className="cta-row"><button className="primary-cta" onClick={check}>Test /api/health</button><a className="ghost-cta" href="#api-list">Xem danh sách API</a></div>{error ? <small className="status-note error">Backend chưa chạy hoặc thiếu cấu hình: {error}</small> : null}</section>
    {health ? <section className="glass-panel terminal-panel"><h3>Health response</h3><pre>{JSON.stringify(health, null, 2)}</pre></section> : null}
    <section className="api-grid" id="api-list">{apiGroups.map((group) => <article className="api-card" key={group.title}><h3>{group.title}</h3>{group.endpoints.map((endpoint) => <code key={endpoint}>{endpoint}</code>)}</article>)}</section>
    <section className="run-box"><h2>Lệnh chạy</h2><pre>{`copy .env.example .env\ncopy .env.server.example .env.server\nnpm install --legacy-peer-deps --no-audit --no-fund\nnpm run dev:full`}</pre></section>
  </div>;
}
