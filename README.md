# JAPANO Web Three.js + Backend + Games

Bản này chuyển app JAPANO sang hướng web-only:

- Frontend: Vite + React + Three.js.
- Backend: Express/MongoDB được chuyển từ bản mobile sang thư mục `server/`.
- 3D: intro cinematic, nền 3D cho từng trang, trang sản phẩm dạng vũ trụ tương tác.
- Game: Caro AI, Sudoku AI, Runner né quái vật chạy trực tiếp trên web.
- API client: `src/lib/api.js` gọi lại các API mobile cũ.

## Chạy nhanh trên Windows

```bat
cd /d C:\duong_dan\japano_web_three_v2
copy .env.example .env
copy .env.server.example .env.server
npm install --legacy-peer-deps --no-audit --no-fund
npm run dev:full
```

Hoặc mở file:

```bat
RUN_FULL_WINDOWS.bat
```

Frontend:

```txt
http://127.0.0.1:5173
```

Backend:

```txt
http://127.0.0.1:4000/api/health
```

## Cấu hình backend

Sửa `.env.server`:

```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/japano
GEMINI_API_KEY=
FOTOR_API_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
```

Không nên hardcode API key trực tiếp trong code. Hãy để trong `.env.server`.

## Các trang mới

- Cinematic: màn mở đầu Three.js dạng trailer.
- Sản phẩm 3D: vũ trụ sản phẩm, kéo/xoay/zoom/click được.
- AI Stylist: gọi API chat, stylist, vision, try-on.
- Game: Caro AI, Sudoku AI, Runner.
- Giỏ hàng: local cart + lưu backend.
- Backend/API: test health và xem danh sách endpoint.

## Backend đã đem qua

Các nhóm API chính đã giữ lại:

- Auth/user/customer/settings.
- Products/cart/wishlist/orders/checkout.
- Stripe payment sheet.
- Chat/upload/create-image.
- Try-on/generate/generated-images.
- Stylist profile/body profile/daily quiz/outfit collections.
- Games/game-history.

## Lưu ý

- Tôi không đưa model `.h5/.tflite` nặng vào zip này để tránh làm web nặng. Nếu muốn chạy lại vision model local, đặt model vào `server/models/` và cấu hình `EMOTION_MODEL_PATH` trong `.env.server`.
- Nếu chưa bật MongoDB hoặc chưa set MongoDB Atlas, các API cần database sẽ báo lỗi/chưa lưu được; phần giao diện web vẫn chạy.
