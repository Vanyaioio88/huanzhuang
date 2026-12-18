export type HairStyle =
  | 'pigtails'
  | 'buns'
  | 'long'
  | 'bob'
  | 'princess'
  | 'ponytail'
  | 'braids'
  | 'curly';
export type DressStyle = 'ballgown' | 'cake' | 'pinafore' | 'tutu' | 'sailor';
export type PatternStyle = 'solid' | 'dots' | 'stripes' | 'stars' | 'hearts';
export type HeadwearStyle = 'none' | 'tiara' | 'bow' | 'bunny' | 'cat' | 'witch';
export type BackStyle = 'none' | 'butterfly' | 'angel' | 'backpack' | 'cape';
export type ShoeStyle = 'maryjane' | 'ballet' | 'boots' | 'sneakers';
export type ThemeStyle = 'sakura' | 'frozen' | 'starry' | 'meadow';
export type MakeupStyle = 'natural' | 'peach' | 'berry' | 'ice' | 'fairy';
export type NecklaceStyle = 'none' | 'pearl' | 'heart' | 'star' | 'moon';
export type BraceletStyle = 'none' | 'pearl' | 'ribbon' | 'gold';
export type RingStyle = 'none' | 'gem' | 'flower' | 'star';
export type MagicItemStyle = 'none' | 'heartwand' | 'starwand' | 'moonstaff' | 'butterflywand';
export type GlassesStyle = 'none' | 'round' | 'heart' | 'star' | 'shades';

export type CategoryTab =
  | 'dress'
  | 'hair'
  | 'makeup'
  | 'glasses'
  | 'headwear'
  | 'jewelry'
  | 'magic'
  | 'back'
  | 'shoes'
  | 'theme';

export interface OutfitState {
  hairStyle: HairStyle;
  hairColor: string;
  dressStyle: DressStyle;
  dressColor: string;
  accentColor: string;
  pattern: PatternStyle;
  headwear: HeadwearStyle;
  headwearColor: string;
  backItem: BackStyle;
  backColor: string;
  shoeStyle: ShoeStyle;
  shoeColor: string;
  theme: ThemeStyle;
  makeup: MakeupStyle;
  lipColor: string;
  eyeColor: string;
  necklace: NecklaceStyle;
  bracelet: BraceletStyle;
  ring: RingStyle;
  jewelryColor: string;
  magicItem: MagicItemStyle;
  glasses: GlassesStyle;
  glassesColor: string;
}

export const HAIR_COLORS = [
  { id: 'chestnut', name: '栗棕色', hex: '#5c3a21' },
  { id: 'black', name: '墨黑色', hex: '#2a2433' },
  { id: 'sakura', name: '樱花粉', hex: '#ff9ec4' },
  { id: 'blonde', name: '蜂蜜金', hex: '#f7d372' },
  { id: 'lavender', name: '薰衣草', hex: '#b892ff' },
  { id: 'mint', name: '薄荷绿', hex: '#7ee0c6' },
  { id: 'sky', name: '天空蓝', hex: '#7cc6fe' },
  { id: 'peach', name: '蜜桃橙', hex: '#ff9e7d' }
];

export const DRESS_COLORS = [
  { id: 'pink', name: '草莓粉', hex: '#ff7eb6', accent: '#fff0f6' },
  { id: 'rose', name: '玫瑰红', hex: '#ff5c8a', accent: '#ffd6e5' },
  { id: 'lavender', name: '香芋紫', hex: '#b388ff', accent: '#f3e8ff' },
  { id: 'ice', name: '冰川蓝', hex: '#6ecbff', accent: '#e6f7ff' },
  { id: 'mint', name: '薄荷绿', hex: '#5ce1b8', accent: '#e3fff6' },
  { id: 'lemon', name: '柠檬黄', hex: '#ffd859', accent: '#fff8d6' },
  { id: 'peach', name: '蜜桃橙', hex: '#ff9b71', accent: '#ffece3' },
  { id: 'berry', name: '莓果紫', hex: '#c850c0', accent: '#fce4ff' },
  { id: 'navy', name: '海军蓝', hex: '#4a6fa5', accent: '#ffffff' },
  { id: 'cream', name: '奶油白', hex: '#fff5e4', accent: '#ff8fb1' }
];

export const ACCESSORY_COLORS = [
  { id: 'gold', name: '闪耀金', hex: '#ffd24c' },
  { id: 'pink', name: '樱花粉', hex: '#ff7eb6' },
  { id: 'purple', name: '葡萄紫', hex: '#b388ff' },
  { id: 'sky', name: '天空蓝', hex: '#72d2ff' },
  { id: 'mint', name: '薄荷绿', hex: '#63e6be' },
  { id: 'white', name: '奶霜白', hex: '#ffffff' },
  { id: 'coral', name: '珊瑚红', hex: '#ff7b7b' }
];

export const LIP_COLORS = [
  { id: 'rose', name: '玫瑰粉', hex: '#e86f88' },
  { id: 'cherry', name: '樱桃红', hex: '#d6425e' },
  { id: 'peach', name: '蜜桃橘', hex: '#ff9177' },
  { id: 'berry', name: '莓果紫', hex: '#b3477f' },
  { id: 'nude', name: '裸杏色', hex: '#c98d7d' },
  { id: 'coral', name: '珊瑚粉', hex: '#f28d86' }
];

export const EYE_COLORS = [
  { id: 'cocoa', name: '可可棕', hex: '#2b1d31' },
  { id: 'violet', name: '紫罗兰', hex: '#663b8c' },
  { id: 'ocean', name: '海洋蓝', hex: '#2d5c99' },
  { id: 'forest', name: '森林绿', hex: '#2f6e59' },
  { id: 'amber', name: '琥珀棕', hex: '#8b5a2b' },
  { id: 'sakura', name: '樱花棕', hex: '#8a4565' }
];

export interface MakeupLook {
  id: MakeupStyle;
  name: string;
  emoji: string;
  blush: string;
  blushOpacity: number;
  eyeshadow: string;
  eyeshadowOpacity: number;
  glitter?: string;
}

export const MAKEUP_LOOKS: Record<MakeupStyle, MakeupLook> = {
  natural: {
    id: 'natural',
    name: '清透日常',
    emoji: '🌷',
    blush: '#ff8fa8',
    blushOpacity: 0.82,
    eyeshadow: '#e8b2a5',
    eyeshadowOpacity: 0.2
  },
  peach: {
    id: 'peach',
    name: '蜜桃甜心',
    emoji: '🍑',
    blush: '#ff927e',
    blushOpacity: 0.92,
    eyeshadow: '#f5ae78',
    eyeshadowOpacity: 0.34,
    glitter: '#ffe0a3'
  },
  berry: {
    id: 'berry',
    name: '莓果星光',
    emoji: '🫐',
    blush: '#ed88ad',
    blushOpacity: 0.88,
    eyeshadow: '#a46cc4',
    eyeshadowOpacity: 0.4,
    glitter: '#e8c6ff'
  },
  ice: {
    id: 'ice',
    name: '冰雪精灵',
    emoji: '❄️',
    blush: '#ffa1bd',
    blushOpacity: 0.76,
    eyeshadow: '#79c8ff',
    eyeshadowOpacity: 0.36,
    glitter: '#effaff'
  },
  fairy: {
    id: 'fairy',
    name: '精灵金粉',
    emoji: '✨',
    blush: '#ffa48d',
    blushOpacity: 0.9,
    eyeshadow: '#dbb655',
    eyeshadowOpacity: 0.38,
    glitter: '#ffe681'
  }
};

export const THEME_CONFIGS: Record<
  ThemeStyle,
  {
    name: string;
    emoji: string;
    bgTop: string;
    bgBottom: string;
    floorColor: string;
    podiumMain: string;
    podiumTrim: string;
    sparkleColor: string;
    lightColor: string;
  }
> = {
  sakura: {
    name: '樱花粉',
    emoji: '🌸',
    bgTop: '#ffd6ec',
    bgBottom: '#fff5fa',
    floorColor: '#ffe4f2',
    podiumMain: '#ffb3d9',
    podiumTrim: '#fff0f7',
    sparkleColor: '#ff85c0',
    lightColor: '#fff0f5'
  },
  frozen: {
    name: '冰雪梦',
    emoji: '❄️',
    bgTop: '#bce6ff',
    bgBottom: '#f0f9ff',
    floorColor: '#dcf2ff',
    podiumMain: '#8cd3ff',
    podiumTrim: '#ffffff',
    sparkleColor: '#66ccff',
    lightColor: '#f0faff'
  },
  starry: {
    name: '魔法夜',
    emoji: '🌙',
    bgTop: '#3d2c6d',
    bgBottom: '#7e5ea8',
    floorColor: '#4c3a82',
    podiumMain: '#6a4fb5',
    podiumTrim: '#ffd86b',
    sparkleColor: '#ffe066',
    lightColor: '#f5e6ff'
  },
  meadow: {
    name: '彩虹园',
    emoji: '🌈',
    bgTop: '#b8f2e6',
    bgBottom: '#fffbe6',
    floorColor: '#d8f8dc',
    podiumMain: '#8ce99a',
    podiumTrim: '#fff3bf',
    sparkleColor: '#ffd43b',
    lightColor: '#fffdf0'
  }
};

export const DEFAULT_OUTFIT: OutfitState = {
  hairStyle: 'pigtails',
  hairColor: '#5c3a21',
  dressStyle: 'ballgown',
  dressColor: '#ff7eb6',
  accentColor: '#fff0f6',
  pattern: 'stars',
  headwear: 'tiara',
  headwearColor: '#ffd24c',
  backItem: 'butterfly',
  backColor: '#ffb3e6',
  shoeStyle: 'maryjane',
  shoeColor: '#ff7eb6',
  theme: 'sakura',
  makeup: 'natural',
  lipColor: '#e86f88',
  eyeColor: '#2b1d31',
  necklace: 'pearl',
  bracelet: 'none',
  ring: 'none',
  jewelryColor: '#ffd24c',
  magicItem: 'starwand',
  glasses: 'none',
  glassesColor: '#ffd24c'
};

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateRandomOutfit(currentTheme: ThemeStyle): OutfitState {
  const dressColorObj = pick(DRESS_COLORS);
  const hairColorObj = pick(HAIR_COLORS);
  const accColorObj = pick(ACCESSORY_COLORS);

  return {
    hairStyle: pick([
      'pigtails',
      'buns',
      'long',
      'bob',
      'princess',
      'ponytail',
      'braids',
      'curly'
    ] as const),
    hairColor: hairColorObj.hex,
    dressStyle: pick(['ballgown', 'cake', 'pinafore', 'tutu', 'sailor'] as const),
    dressColor: dressColorObj.hex,
    accentColor: dressColorObj.accent,
    pattern: pick(['solid', 'dots', 'stripes', 'stars', 'hearts'] as const),
    headwear: pick(['tiara', 'bow', 'bunny', 'cat', 'witch'] as const),
    headwearColor: accColorObj.hex,
    backItem: pick(['butterfly', 'angel', 'backpack', 'cape', 'none'] as const),
    backColor: dressColorObj.hex,
    shoeStyle: pick(['maryjane', 'ballet', 'boots', 'sneakers'] as const),
    shoeColor: dressColorObj.hex,
    theme: currentTheme,
    makeup: pick(['natural', 'peach', 'berry', 'ice', 'fairy'] as const),
    lipColor: pick(LIP_COLORS).hex,
    eyeColor: pick(EYE_COLORS).hex,
    necklace: pick(['pearl', 'heart', 'star', 'moon', 'none'] as const),
    bracelet: pick(['pearl', 'ribbon', 'gold', 'none'] as const),
    ring: pick(['gem', 'flower', 'star', 'none'] as const),
    jewelryColor: accColorObj.hex,
    magicItem: pick(['heartwand', 'starwand', 'moonstaff', 'butterflywand', 'none'] as const),
    glasses: pick(['none', 'round', 'heart', 'star', 'shades'] as const),
    glassesColor: accColorObj.hex
  };
}
