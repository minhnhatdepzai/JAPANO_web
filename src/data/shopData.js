const remote = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=80`;

export const menuItems = [
  'Trang chủ cinematic',
  'Sản phẩm 3D vũ trụ',
  'AI Stylist',
  'Game giải trí',
  'Giỏ hàng',
  'Backend/API'
];

export const featureHotspots = [
  {
    id: 'shop',
    label: 'Shop 3D',
    eyebrow: 'PRODUCT UNIVERSE',
    title: 'Sản phẩm bay trong vũ trụ tương tác',
    desc: 'Mỗi sản phẩm là một hành tinh nhỏ. Kéo chuột để xoay quỹ đạo, click để chọn sản phẩm và xem thông tin.',
    color: '#44d7ff',
    page: 'products'
  },
  {
    id: 'tryon',
    label: 'AI Try-On',
    eyebrow: 'FASHION AI',
    title: 'API thử đồ, lịch sử ảnh và gợi ý phối đồ',
    desc: 'Frontend web đã có client gọi lại các API từ backend mobile: try-on, generated images, stylist profile, body profile, outfit collections.',
    color: '#ff7ac8',
    page: 'stylist'
  },
  {
    id: 'games',
    label: 'Games',
    eyebrow: 'ENTERTAINMENT',
    title: 'Đem game qua web và lưu lịch sử chơi',
    desc: 'Caro AI, Sudoku và Runner chạy trực tiếp trên web. Khi backend bật, điểm chơi có thể lưu qua /api/game-history.',
    color: '#7c5cff',
    page: 'games'
  },
  {
    id: 'api',
    label: 'Backend',
    eyebrow: 'MOBILE API PORT',
    title: 'Backend Express/MongoDB từ app mobile',
    desc: 'Auth, cart, wishlist, orders, chat, Stripe, Cloudinary, stylist profile, games và game-history đã được chuyển sang project web.',
    color: '#ffd166',
    page: 'api'
  }
];

export const categories = [
  { id: 'clothing', name: 'Quần áo', image: '/assets/clothing.png', desc: 'Streetwear, kimono, áo khoác, set casual.' },
  { id: 'cards', name: 'Thẻ bài', image: '/assets/cards.png', desc: 'Pokémon, Yu-Gi-Oh, sleeve và đồ sưu tầm.' },
  { id: 'tools', name: 'Dụng cụ', image: '/assets/tools.png', desc: 'Đồ thủ công, học tập, decor góc làm việc.' },
  { id: 'home-items', name: 'Đồ dùng', image: '/assets/utensils.png', desc: 'Bát đũa, ly cốc, decor và đồ dùng cá nhân.' }
];

export const products = [
  {
    id: 'p01', name: 'Yukata Sakura Night', category: 'clothing', tag: 'Kimono style', price: 890000,
    image: remote('photo-1528360983277-13d401cdc186'),
    description: 'Yukata tone tối, viền hoa sakura, hợp đi lễ hội hoặc chụp ảnh concept Nhật.',
    story: 'Một bộ trang phục mở đầu cho vibe cinematic Nhật Bản hiện đại.', orbit: 1.8, color: '#ff7ac8'
  },
  {
    id: 'p02', name: 'Hoodie Tokyo Neon', category: 'clothing', tag: 'Streetwear', price: 420000,
    image: remote('photo-1523398002811-999ca8dec234'),
    description: 'Hoodie oversized, phối được với quần cargo hoặc chân váy ngắn.',
    story: 'Dành cho người thích phong cách thành phố đêm neon.', orbit: 2.2, color: '#44d7ff'
  },
  {
    id: 'p03', name: 'Haori Midnight Layer', category: 'clothing', tag: 'Outerwear', price: 650000,
    image: remote('photo-1548883354-7622d03aca27'),
    description: 'Áo khoác layering nhẹ, có thể phối cosplay hoặc daily outfit.',
    story: 'Một lớp áo cho cảm giác nhân vật chính trong trailer.', orbit: 2.55, color: '#7c5cff'
  },
  {
    id: 'p04', name: 'Sneaker Hikari White', category: 'clothing', tag: 'Footwear', price: 780000,
    image: remote('photo-1542291026-7eec264c27ff'),
    description: 'Sneaker trắng đơn giản, dễ phối nhiều set trong AI stylist.',
    story: 'Điểm neo an toàn cho mọi outfit.', orbit: 2.85, color: '#caffbf'
  },
  {
    id: 'p05', name: 'Pokémon Eevee Gift Card', category: 'cards', tag: 'Gift', price: 320000,
    image: remote('photo-1613771404784-3a5686aa2be3'),
    description: 'Thẻ Eevee phong cách quà tặng, hợp sinh nhật và 1/6.',
    story: 'Eevee tượng trưng cho nhiều lựa chọn phong cách.', orbit: 3.1, color: '#ffd166'
  },
  {
    id: 'p06', name: 'Yu-Gi-Oh Blue Eyes Display', category: 'cards', tag: 'Display', price: 540000,
    image: remote('photo-1606167668584-78701c57f13d'),
    description: 'Thẻ trưng bày chủ đề rồng xanh, hợp decor góc gaming.',
    story: 'Một biểu tượng sức mạnh cổ điển.', orbit: 3.35, color: '#a0c4ff'
  },
  {
    id: 'p07', name: 'Kumo Chopstick Pair', category: 'home-items', tag: 'Tableware', price: 145000,
    image: remote('photo-1610701596007-11502861dcfa'),
    description: 'Bộ đũa gỗ đôi, hộp vải nhỏ, hợp làm quà gia đình.',
    story: 'Một món nhỏ nhưng xuất hiện trong nhiều bữa cơm.', orbit: 2.0, color: '#f1fa8c'
  },
  {
    id: 'p08', name: 'Kiri Craft Knife', category: 'tools', tag: 'Craft', price: 120000,
    image: remote('photo-1581235720704-06d3acfcb36f'),
    description: 'Dao rọc giấy mini cho handmade, scrapbook và mô hình giấy.',
    story: 'Giúp ý tưởng thủ công chính xác hơn.', orbit: 2.38, color: '#ffadad'
  },
  {
    id: 'p09', name: 'Neko Canvas Tote', category: 'clothing', tag: 'Accessory', price: 260000,
    image: remote('photo-1548036328-c9fa89d128fa'),
    description: 'Túi canvas họa tiết mèo, hợp đi học, cafe và du lịch ngắn.',
    story: 'Phụ kiện nhỏ làm set đồ bớt trống.', orbit: 2.7, color: '#bdb2ff'
  },
  {
    id: 'p10', name: 'Matcha Ceramic Cup', category: 'home-items', tag: 'Decor', price: 210000,
    image: remote('photo-1544787219-7f47ccb76574'),
    description: 'Ly gốm màu matcha, hợp decor bàn học hoặc bàn làm việc.',
    story: 'Một điểm nghỉ nhẹ trong vũ trụ mua sắm.', orbit: 3.0, color: '#95d5b2'
  },
  {
    id: 'p11', name: 'Holo Clear Sleeve 100', category: 'cards', tag: 'Sleeve', price: 135000,
    image: remote('photo-1602524814575-f9c1d06aa0b9'),
    description: 'Sleeve trong bảo vệ card sưu tầm khỏi xước cạnh.',
    story: 'Lá bài đẹp cần lớp áo trong.', orbit: 3.28, color: '#9bf6ff'
  },
  {
    id: 'p12', name: 'Anime Festival Set', category: 'clothing', tag: 'Cosplay', price: 990000,
    image: remote('photo-1511512578047-dfb367046420'),
    description: 'Set cosplay lễ hội, có thể dùng cho sự kiện anime/game.',
    story: 'Dành cho màn xuất hiện nổi bật nhất.', orbit: 3.55, color: '#ffc6ff'
  }
];

export const apiGroups = [
  { title: 'Auth / User', endpoints: ['POST /api/auth/register', 'POST /api/auth/login', 'POST /api/auth/forgot-password', 'GET /api/customers/:userId', 'POST /api/users/:userId/settings'] },
  { title: 'Shop', endpoints: ['GET /api/products', 'POST /api/products/bulk', 'GET /api/cart/:userId', 'POST /api/cart/:userId', 'GET /api/wishlist/:userId', 'POST /api/orders'] },
  { title: 'AI / Media', endpoints: ['POST /api/chat', 'POST /api/chat/upload', 'POST /api/chat/create-image', 'POST /api/try-on/generate', 'GET /api/generated-images/:userId'] },
  { title: 'Stylist', endpoints: ['GET /api/stylist-profile/:userId', 'POST /api/body-profile/:userId', 'POST /api/ai-stylist/suggest', 'GET /api/outfit-collections/:userId'] },
  { title: 'Payment / Game', endpoints: ['GET /api/stripe/config', 'POST /api/stripe/payment-sheet', 'POST /api/checkout/quote', 'GET /api/games', 'POST /api/game-history'] }
];
