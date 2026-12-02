// Sprout Hollow — configuration: crops, seasons, tools, orders, constants.
// All tuning lives here so world.js stays pure rules.

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const YEAR_DAYS = 28;
export const FESTIVAL_GOAL = 200; // coins to earn by day 28
export const START_COINS = 24;
export const CAN_MAX = 8;
export const FERTILIZER_PRICE = 6;
export const PLOTS_PER_BED = 6;
export const BED_COUNT = 3;
export const PLOT_COUNT = BED_COUNT * PLOTS_PER_BED;

export const CROPS = {
  carrot:     { name: 'Carrot',     days: 2, season: 'Autumn', seed: 3, sell: 8,  sprout: '#7ec850', leaf: '#3f9e4d', fruit: '#e8734a', shape: 'root' },
  lettuce:    { name: 'Lettuce',    days: 2, season: 'Spring', seed: 2, sell: 6,  sprout: '#8fd97a', leaf: '#58b368', fruit: '#a8e063', shape: 'leaf' },
  strawberry: { name: 'Strawberry', days: 3, season: 'Spring', seed: 5, sell: 14, sprout: '#7ec850', leaf: '#2f8f3a', fruit: '#e63946', shape: 'berry' },
  sunflower:  { name: 'Sunflower',  days: 3, season: 'Summer', seed: 4, sell: 12, sprout: '#7ec850', leaf: '#3f9e4d', fruit: '#f4b400', shape: 'flower' },
  tomato:     { name: 'Tomato',     days: 4, season: 'Summer', seed: 6, sell: 16, sprout: '#7ec850', leaf: '#2f8f3a', fruit: '#d62828', shape: 'berry' },
  pumpkin:    { name: 'Pumpkin',    days: 5, season: 'Autumn', seed: 8, sell: 22, sprout: '#7ec850', leaf: '#3f9e4d', fruit: '#f4842b', shape: 'round' },
};

export const CROP_ORDER = ['carrot', 'lettuce', 'strawberry', 'sunflower', 'tomato', 'pumpkin'];
export const SEED_KEYS = { '6': 'carrot', '7': 'lettuce', '8': 'strawberry', '9': 'sunflower', '0': 'tomato', '-': 'pumpkin' };

export const TOOLS = [
  { id: 'hoe',        name: 'Hoe',          key: '1', hint: 'Till soil · pull weeds' },
  { id: 'can',        name: 'Watering Can', key: '2', hint: 'Water a plot (8 per fill)' },
  { id: 'basket',     name: 'Harvest Basket', key: '3', hint: 'Pick ripe crops · pull weeds' },
  { id: 'shovel',     name: 'Shovel',       key: '4', hint: 'Clear a plot' },
  { id: 'fertilizer', name: 'Fertilizer',   key: '5', hint: 'Feed a crop +1 growth (6c)' },
];

export const START_SEEDS = { carrot: 3, lettuce: 3, strawberry: 2, sunflower: 2, tomato: 2, pumpkin: 1 };
export const START_FERTILIZER = 1;

// Overnight chances (per day) and rain chances by season.
export const WEED_CHANCE = 0.16;
export const APHID_CHANCE = 0.10;
export const APHID_DAMAGE = 0.5;
export const RAIN_CHANCE = { Spring: 0.30, Summer: 0.12, Autumn: 0.18, Winter: 0.18 };

// Market orders: 3 fresh each morning, qty 2–4, bonus 4–8 coins.
export const ORDER_COUNT = 3;
export const ORDER_QTY_MIN = 2;
export const ORDER_QTY_MAX = 4;
export const ORDER_BONUS_MIN = 4;
export const ORDER_BONUS_MAX = 8;

export const SEASON_COLORS = {
  Spring: '#8fd97a',
  Summer: '#f4b400',
  Autumn: '#e8734a',
  Winter: '#7fb3d5',
};
