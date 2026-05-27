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

export const FOOD_TYPES: FoodType[] = [
  {
    id: 'cake',
    label: 'Cake',
    icon: 'icon-cake',
    ingredients: [
      { key: 'cake-base',    label: 'Base',     width: 130, height: 30, ...PH, color: 0xd4a574 },
      { key: 'cake-cream',   label: 'Cream',    width: 120, height: 25, ...PH, color: 0xfff5e6 },
      { key: 'cake-layer',   label: 'Layer',    width: 115, height: 28, ...PH, color: 0xc4956a },
      { key: 'cake-frosting',label: 'Frosting', width: 110, height: 22, ...PH, color: 0xffb6c1 },
      { key: 'cake-top',     label: 'Top',      width: 100, height: 20, ...PH, color: 0xff6b8a },
    ],
    baseSpeed: 120,
    speedRamp: 1.1,
    timer: 60,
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
    ingredients: [
      { key: 'icecream-cone',     label: 'Cone',      width: 70, height: 35, ...PH, color: 0xd4a574 },
      { key: 'icecream-scoop1',   label: 'Vanilla',   width: 65, height: 28, ...PH, color: 0xfff8dc },
      { key: 'icecream-scoop2',   label: 'Chocolate', width: 60, height: 28, ...PH, color: 0x6b3a2a },
      { key: 'icecream-scoop3',   label: 'Strawberry',width: 55, height: 28, ...PH, color: 0xff6b8a },
      { key: 'icecream-wafer',    label: 'Wafer',     width: 45, height: 12, ...PH, color: 0xd4a574 },
      { key: 'icecream-scoop4',   label: 'Mint',      width: 50, height: 26, ...PH, color: 0xa8e6cf },
      { key: 'icecream-scoop5',   label: 'Blueberry', width: 48, height: 26, ...PH, color: 0x7b68ee },
      { key: 'icecream-sauce',    label: 'Sauce',     width: 55, height: 10, ...PH, color: 0xd84315 },
      { key: 'icecream-sprinkles',label: 'Sprinkles', width: 50, height: 8,  ...PH, color: 0xff69b4 },
      { key: 'icecream-cherry',   label: 'Cherry',    width: 30, height: 20, ...PH, color: 0xc62828 },
    ],
    baseSpeed: 240,
    speedRamp: 1.1,
    timer: 35,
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

  const all = [BURGER_BUN_BOTTOM, BURGER_BUN_TOP, ...BURGER_FILLERS];
  for (const ing of all) {
    if (ing.asset && !seen.has(ing.key)) {
      seen.add(ing.key);
      assets.push({ key: ing.key, path: ing.asset });
    }
  }

  for (const food of FOOD_TYPES) {
    for (const ing of food.ingredients) {
      if (ing.asset && !seen.has(ing.key)) {
        seen.add(ing.key);
        assets.push({ key: ing.key, path: ing.asset });
      }
    }
  }

  return assets;
}
