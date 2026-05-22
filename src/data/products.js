import { featureHotspots as baseHotspots, products, menuItems } from './shopData.js';

const positions = {
  shop: [-3.6, 1.15, -1.2],
  tryon: [0, 1.4, -2.1],
  games: [3.6, 1.15, -1.2],
  api: [0, 0.85, 1.85],
};

export const featureHotspots = baseHotspots.map((item) => ({
  ...item,
  position: positions[item.id] || [0, 1, 0],
}));

export { products, menuItems };
