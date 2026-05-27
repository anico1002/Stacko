export interface IngredientDef {
  key: string;
  label: string;
  width: number;
  height: number;
  friction: number;
  density: number;
  restitution: number;
  color: number;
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
  friction: 0.8,
  density: 0.005,
  restitution: 0.05,
};

export const FOOD_TYPES: FoodType[] = [
  {
    id: 'cake',
    label: 'Cake',
    icon: 'icon-cake',
    ingredients: [
      { key: 'cake-base',    label: 'Base',     width: 120, height: 30, ...PH, color: 0xd4a574 },
      { key: 'cake-cream',   label: 'Cream',    width: 110, height: 25, ...PH, color: 0xfff5e6 },
      { key: 'cake-layer',   label: 'Layer',    width: 105, height: 28, ...PH, color: 0xc4956a },
      { key: 'cake-frosting',label: 'Frosting', width: 100, height: 22, ...PH, color: 0xffb6c1 },
      { key: 'cake-top',     label: 'Top',      width: 90,  height: 20, ...PH, color: 0xff6b8a },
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
    ingredients: [
      { key: 'burger-bun-bottom', label: 'Bun Bottom', width: 120, height: 28, ...PH, color: 0xd4944a },
      { key: 'burger-patty',      label: 'Patty',      width: 110, height: 22, ...PH, color: 0x6b3a2a },
      { key: 'burger-cheese',     label: 'Cheese',     width: 115, height: 16, ...PH, color: 0xffc107 },
      { key: 'burger-lettuce',    label: 'Lettuce',    width: 105, height: 18, ...PH, color: 0x4caf50 },
      { key: 'burger-tomato',     label: 'Tomato',     width: 95,  height: 16, ...PH, color: 0xf44336 },
      { key: 'burger-onion',      label: 'Onion',      width: 85,  height: 14, ...PH, color: 0xce93d8 },
      { key: 'burger-bacon',      label: 'Bacon',      width: 100, height: 12, ...PH, color: 0xd84315 },
      { key: 'burger-bun-top',    label: 'Bun Top',    width: 115, height: 30, ...PH, color: 0xd4944a },
    ],
    baseSpeed: 180,
    speedRamp: 1.1,
    timer: 45,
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
