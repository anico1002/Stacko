export interface IngredientDef {
  key: string;
  label: string;
  width: number;
  height: number;
  friction: number;
  density: number;
  restitution: number;
  color: number;
  asset?: string;
}

export interface FoodType {
  id: string;
  label: string;
  icon: string;
  ingredients: IngredientDef[];
  baseSpeed: number;
  speedRamp: number;
  timer: number;
  unlockAfter: { type: string; count: number } | null;
}

const PH = {
  friction: 0.95,
  density: 0.003,
  restitution: 0.02,
};

// ── CAKE ──

const CAKE_BASE: IngredientDef = {
  key: 'cake-hojaldre', label: 'Base', width: 220, height: 50, ...PH, color: 0xd4a574,
  asset: 'assets/ingredients/cakes/hojaldre.png',
};

const CAKE_TOP: IngredientDef = {
  key: 'cake-nata-rosa', label: 'Top', width: 130, height: 42, ...PH, color: 0xffb6c1,
  asset: 'assets/ingredients/cakes/nata-rosa.png',
};

const CAKE_FILLERS: IngredientDef[] = [
  { key: 'cake-bizcocho',        label: 'Bizcocho',       width: 220, height: 48, ...PH, color: 0xe8b878, asset: 'assets/ingredients/cakes/bizcocho.png' },
  { key: 'cake-bizcocho-bicolor', label: 'Bicolor',       width: 230, height: 45, ...PH, color: 0xd4956a, asset: 'assets/ingredients/cakes/bizcocho-bicolor.png' },
  { key: 'cake-bizcocho-bicolor-1', label: 'Bicolor 2',   width: 220, height: 45, ...PH, color: 0xc48860, asset: 'assets/ingredients/cakes/bizcocho-bicolor-1.png' },
  { key: 'cake-bizcocho-choco',  label: 'Choco Layer',    width: 230, height: 48, ...PH, color: 0x6b3a2a, asset: 'assets/ingredients/cakes/bizcocho-choco.png' },
  { key: 'cake-bizcocho-rojo',   label: 'Red Velvet',     width: 225, height: 44, ...PH, color: 0xc62828, asset: 'assets/ingredients/cakes/bizcocho-rojo.png' },
  { key: 'cake-bizcocho-rosa',   label: 'Pink Layer',     width: 230, height: 44, ...PH, color: 0xf48fb1, asset: 'assets/ingredients/cakes/bizcocho-rosa.png' },
  { key: 'cake-choco-blanco',    label: 'White Choco',    width: 240, height: 50, ...PH, color: 0xfff5e6, asset: 'assets/ingredients/cakes/choco-blanco.png' },
  { key: 'cake-choco',           label: 'Chocolate',      width: 240, height: 48, ...PH, color: 0x5d4037, asset: 'assets/ingredients/cakes/choco.png' },
  { key: 'cake-choco-toppings',  label: 'Choco Toppings', width: 170, height: 35, ...PH, color: 0x795548, asset: 'assets/ingredients/cakes/choco-toppings.png' },
  { key: 'cake-gelatina',        label: 'Jelly',          width: 120, height: 35, ...PH, color: 0xef5350, asset: 'assets/ingredients/cakes/gelatina.png' },
  { key: 'cake-arandanos',       label: 'Blueberries',    width: 110, height: 30, ...PH, color: 0x5c6bc0, asset: 'assets/ingredients/cakes/arandanos.png' },
  { key: 'cake-nabius',          label: 'Berries',        width: 100, height: 32, ...PH, color: 0x7b1fa2, asset: 'assets/ingredients/cakes/nabius.png' },
  { key: 'cake-perlas',          label: 'Pearls',         width: 120, height: 24, ...PH, color: 0xfce4ec, asset: 'assets/ingredients/cakes/perlas.png' },
  { key: 'cake-pistacho',        label: 'Pistachio',      width: 120, height: 38, ...PH, color: 0x81c784, asset: 'assets/ingredients/cakes/pistacho.png' },
];

export function generateCakeRecipe(layerCount: number): IngredientDef[] {
  const fillerCount = layerCount - 2;
  const fillers: IngredientDef[] = [];
  const shuffled = [...CAKE_FILLERS].sort(() => Math.random() - 0.5);
  for (let i = 0; i < fillerCount; i++) {
    fillers.push(shuffled[i % shuffled.length]);
  }
  return [CAKE_BASE, ...fillers, CAKE_TOP];
}

// ── BURGER ──

const BURGER_BUN_BOTTOM: IngredientDef = {
  key: 'bread-dw', label: 'Bun Bottom', width: 210, height: 55, ...PH, color: 0xd4944a,
  asset: 'assets/ingredients/burger/bread-dw.png',
};

const BURGER_BUN_TOP: IngredientDef = {
  key: 'bread-up', label: 'Bun Top', width: 210, height: 65, ...PH, color: 0xd4944a,
  asset: 'assets/ingredients/burger/bread-up.png',
};

const BURGER_FILLERS: IngredientDef[] = [
  { key: 'meat',        label: 'Patty',       width: 195, height: 45, ...PH, color: 0x6b3a2a, asset: 'assets/ingredients/burger/meat.png' },
  { key: 'cheese',      label: 'Cheese',      width: 200, height: 38, ...PH, color: 0xffc107, asset: 'assets/ingredients/burger/cheese.png' },
  { key: 'cheese1',     label: 'Cheddar',     width: 195, height: 36, ...PH, color: 0xffa000, asset: 'assets/ingredients/burger/cheese1.png' },
  { key: 'lattuce',     label: 'Lettuce',     width: 210, height: 42, ...PH, color: 0x4caf50, asset: 'assets/ingredients/burger/lattuce.png' },
  { key: 'tomatoe',     label: 'Tomato',      width: 165, height: 40, ...PH, color: 0xf44336, asset: 'assets/ingredients/burger/tomatoe.png' },
  { key: 'onion',       label: 'Onion',       width: 180, height: 34, ...PH, color: 0xce93d8, asset: 'assets/ingredients/burger/onion.png' },
  { key: 'onion2',      label: 'Red Onion',   width: 185, height: 36, ...PH, color: 0x9c27b0, asset: 'assets/ingredients/burger/onion2.png' },
  { key: 'bacon',       label: 'Bacon',       width: 190, height: 30, ...PH, color: 0xd84315, asset: 'assets/ingredients/burger/bacon.png' },
  { key: 'pickles',     label: 'Pickles',     width: 195, height: 28, ...PH, color: 0x7cb342, asset: 'assets/ingredients/burger/pickles.png' },
  { key: 'rucula',      label: 'Arugula',     width: 200, height: 36, ...PH, color: 0x2e7d32, asset: 'assets/ingredients/burger/rucula.png' },
  { key: 'canonigos',   label: 'Lamb\'s lettuce', width: 200, height: 34, ...PH, color: 0x388e3c, asset: 'assets/ingredients/burger/canonigos.png' },
  { key: 'fried-onion', label: 'Fried Onion', width: 210, height: 30, ...PH, color: 0xbf360c, asset: 'assets/ingredients/burger/fried-onion.png' },
  { key: 'egg',         label: 'Egg',         width: 180, height: 34, ...PH, color: 0xfff9c4, asset: 'assets/ingredients/burger/egg.png' },
  { key: 'mushroom',    label: 'Mushroom',    width: 185, height: 36, ...PH, color: 0x8d6e63, asset: 'assets/ingredients/burger/mushroom.png' },
  { key: 'pepper',      label: 'Pepper',      width: 165, height: 40, ...PH, color: 0xc62828, asset: 'assets/ingredients/burger/pepper.png' },
  { key: 'beet',        label: 'Beet',        width: 180, height: 42, ...PH, color: 0x880e4f, asset: 'assets/ingredients/burger/beet.png' },
  { key: 'goat-cheese', label: 'Goat Cheese', width: 170, height: 34, ...PH, color: 0xefebe9, asset: 'assets/ingredients/burger/goat-cheese.png' },
];

const BURGER_MEAT = BURGER_FILLERS.find(f => f.key === 'meat')!;
const BURGER_OPTIONAL = BURGER_FILLERS.filter(f => f.key !== 'meat');

export function generateBurgerRecipe(layerCount: number): IngredientDef[] {
  const fillerCount = layerCount - 2;
  const fillers: IngredientDef[] = [BURGER_MEAT];

  const shuffled = [...BURGER_OPTIONAL].sort(() => Math.random() - 0.5);
  for (let i = 0; i < fillerCount - 1; i++) {
    fillers.push(shuffled[i % shuffled.length]);
  }

  for (let i = fillers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [fillers[i], fillers[j]] = [fillers[j], fillers[i]];
  }

  const midIndex = Math.floor(fillers.length / 2);
  fillers.splice(midIndex, 0, { ...BURGER_BUN_BOTTOM, key: 'bread-dw-mid', label: 'Mid Bun' });

  return [BURGER_BUN_BOTTOM, ...fillers, BURGER_BUN_TOP];
}

// ── ICE CREAM ──

const ICECREAM_BASE: IngredientDef = {
  key: 'icecream-barquillo', label: 'Waffle Bowl', width: 200, height: 60, ...PH, color: 0xd4a574,
  asset: 'assets/ingredients/icecream/barquillo.png',
};

const ICECREAM_FILLERS: IngredientDef[] = [
  { key: 'icecream-vainilla',      label: 'Vanilla',        width: 150, height: 55, ...PH, color: 0xfff8dc, asset: 'assets/ingredients/icecream/vainilla.png' },
  { key: 'icecream-chocolate',     label: 'Chocolate',      width: 150, height: 55, ...PH, color: 0x5d4037, asset: 'assets/ingredients/icecream/chocolate.png' },
  { key: 'icecream-fresa',         label: 'Strawberry',     width: 150, height: 55, ...PH, color: 0xe53935, asset: 'assets/ingredients/icecream/fresa.png' },
  { key: 'icecream-fresa-1',       label: 'Strawberry 2',   width: 155, height: 55, ...PH, color: 0xef5350, asset: 'assets/ingredients/icecream/fresa-1.png' },
  { key: 'icecream-pistacho',      label: 'Pistachio',      width: 150, height: 55, ...PH, color: 0x81c784, asset: 'assets/ingredients/icecream/pistacho.png' },
  { key: 'icecream-pistacho-top',  label: 'Pistachio Top',  width: 150, height: 55, ...PH, color: 0x66bb6a, asset: 'assets/ingredients/icecream/pistacho-toppings.png' },
  { key: 'icecream-nata-pistacho', label: 'Cream Pistachio',width: 140, height: 55, ...PH, color: 0xc8e6c9, asset: 'assets/ingredients/icecream/nata-pistachio.png' },
  { key: 'icecream-blue',          label: 'Bubblegum',      width: 150, height: 55, ...PH, color: 0x42a5f5, asset: 'assets/ingredients/icecream/blue.png' },
  { key: 'icecream-burdeos',       label: 'Burgundy',       width: 148, height: 55, ...PH, color: 0x880e4f, asset: 'assets/ingredients/icecream/burdeos.png' },
  { key: 'icecream-frambuesa',     label: 'Raspberry',      width: 148, height: 50, ...PH, color: 0xd81b60, asset: 'assets/ingredients/icecream/frambuesa.png' },
  { key: 'icecream-mora',          label: 'Blackberry',     width: 150, height: 55, ...PH, color: 0x6a1b9a, asset: 'assets/ingredients/icecream/mora.png' },
  { key: 'icecream-maracuya',      label: 'Passion Fruit',  width: 148, height: 55, ...PH, color: 0xffb300, asset: 'assets/ingredients/icecream/maracuya.png' },
  { key: 'icecream-choco-blanco',  label: 'White Choco',    width: 165, height: 48, ...PH, color: 0xfff8e1, asset: 'assets/ingredients/icecream/choco-blanco.png' },
  { key: 'icecream-tuttifrutti',   label: 'Tutti Frutti',   width: 150, height: 55, ...PH, color: 0xf48fb1, asset: 'assets/ingredients/icecream/tuttifrutti.png' },
  { key: 'icecream-galleta',       label: 'Cookie',         width: 190, height: 50, ...PH, color: 0xd4a574, asset: 'assets/ingredients/icecream/galleta.png' },
];

export function generateIcecreamRecipe(layerCount: number): IngredientDef[] {
  const fillerCount = layerCount - 1;
  const fillers: IngredientDef[] = [];
  const shuffled = [...ICECREAM_FILLERS].sort(() => Math.random() - 0.5);
  for (let i = 0; i < fillerCount; i++) {
    fillers.push(shuffled[i % shuffled.length]);
  }
  return [ICECREAM_BASE, ...fillers];
}

// ── FOOD TYPES ──

export const FOOD_TYPES: FoodType[] = [
  {
    id: 'cake',
    label: 'Cake',
    icon: 'icon-cake',
    ingredients: generateCakeRecipe(12),
    baseSpeed: 140,
    speedRamp: 1.08,
    timer: 75,
    unlockAfter: null,
  },
  {
    id: 'burger',
    label: 'Hamburger',
    icon: 'icon-burger',
    ingredients: generateBurgerRecipe(15),
    baseSpeed: 180,
    speedRamp: 1.05,
    timer: 90,
    unlockAfter: { type: 'cake', count: 3 },
  },
  {
    id: 'icecream',
    label: 'Ice Cream',
    icon: 'icon-icecream',
    ingredients: generateIcecreamRecipe(12),
    baseSpeed: 220,
    speedRamp: 1.1,
    timer: 60,
    unlockAfter: { type: 'burger', count: 3 },
  },
];

export function getFoodType(id: string): FoodType {
  const food = FOOD_TYPES.find(f => f.id === id);
  if (!food) throw new Error(`Unknown food type: ${id}`);
  return food;
}

export function getAllAssetKeys(): { key: string; path: string }[] {
  const assets: { key: string; path: string }[] = [];
  const seen = new Set<string>();

  const all = [
    CAKE_BASE, CAKE_TOP, ...CAKE_FILLERS,
    BURGER_BUN_BOTTOM, BURGER_BUN_TOP, ...BURGER_FILLERS,
    ICECREAM_BASE, ...ICECREAM_FILLERS,
  ];
  for (const ing of all) {
    if (ing.asset && !seen.has(ing.key)) {
      seen.add(ing.key);
      assets.push({ key: ing.key, path: ing.asset });
    }
  }

  return assets;
}
