import { useState } from 'react';
import CosmicCanvas from '../components/CosmicCanvas.jsx';
import { products } from '../data/shopData.js';
import { api, analyzeOutfitMedia, generateTryOnImage } from '../lib/api.js';

export default function StylistPage() {
  const [prompt, setPrompt] = useState('Tôi muốn phối đồ đi chơi tối, phong cách Nhật hiện đại, không quá lòe loẹt.');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState(null);

  const askStylist = async () => {
    setBusy(true); setResult('Đang gọi API stylist/chat...');
    try {
      const data = await api.getAiStylistSuggestions({ userId: 'guest-web', prompt, products: products.slice(0, 8) });
      setResult(JSON.stringify(data, null, 2));
    } catch (err) {
      try {
        const fallback = await api.sendChatMessage({ userId: 'guest-web', message: prompt, context: 'JAPANO web stylist' });
        setResult(JSON.stringify(fallback, null, 2));
      } catch (inner) {
        setResult(`Backend/API chưa sẵn sàng hoặc thiếu key AI: ${inner.message}`);
      }
    } finally { setBusy(false); }
  };

  const analyze = async () => {
    if (!file) return setResult('Chọn ảnh/video trước.');
    setBusy(true); setResult('Đang gửi media qua /api/vision/style-from-media...');
    try { setResult(JSON.stringify(await analyzeOutfitMedia(file, 'guest-web'), null, 2)); }
    catch (err) { setResult(`Vision API chưa sẵn sàng: ${err.message}`); }
    finally { setBusy(false); }
  };

  const tryOn = async () => {
    if (!file) return setResult('Chọn ảnh người dùng trước.');
    setBusy(true); setResult('Đang gọi /api/try-on/generate...');
    try { setResult(JSON.stringify(await generateTryOnImage(file, { userId: 'guest-web', prompt, productId: products[0].id }), null, 2)); }
    catch (err) { setResult(`Try-on API chưa sẵn sàng hoặc thiếu Fotor/Gemini/Cloudinary key: ${err.message}`); }
    finally { setBusy(false); }
  };

  return <div className="page-wrap stylist-page">
    <CosmicCanvas variant="stylist" />
    <section className="page-hero compact"><p className="eyebrow">AI STYLIST WEB</p><h1>Trang AI Stylist có animation 3D</h1><p>Trang này dùng lại API từ backend mobile: chat, gợi ý stylist, phân tích media, try-on, lịch sử ảnh và profile số đo.</p></section>
    <section className="stylist-grid">
      <div className="glass-panel stylist-form">
        <label>Prompt / yêu cầu phối đồ</label>
        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} />
        <label>Ảnh/video người dùng hoặc outfit</label>
        <input type="file" accept="image/*,video/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <div className="cta-row wrap"><button disabled={busy} className="primary-cta" onClick={askStylist}>Gọi AI Stylist</button><button disabled={busy} className="ghost-cta" onClick={analyze}>Phân tích media</button><button disabled={busy} className="ghost-cta" onClick={tryOn}>Thử đồ AI</button></div>
      </div>
      <div className="glass-panel terminal-panel"><h3>Kết quả API</h3><pre>{result || 'Chưa gọi API. Backend chạy ở http://127.0.0.1:4000, frontend lấy VITE_API_URL từ .env.'}</pre></div>
    </section>
  </div>;
}
