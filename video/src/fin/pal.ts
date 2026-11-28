// Палитра канала «Схема» (см. docs/style-bible.md). Каждая сцена берёт свою атмосферу.
export const P = {
  ink: '#14161F', night: '#0E1726', navy: '#16233B', navy2: '#1E3050', graph: '#232A36', char: '#2E3440', slate: '#4A5568', mist: '#A9B4C7',
  cream: '#F3EBDD', beige: '#E6D5B8', paper: '#FBF6EC', white: '#FFFFFF',
  gold: '#F2B84B', amber: '#FFB020', amberDark: '#C98410', emerald: '#1FA37A', money: '#5DBB63', moneyDark: '#2F7D4A', moneyLight: '#BFE3B5',
  coral: '#FF5A4E', red: '#D7263D', redDark: '#8C1C2A',
  blue: '#2F80ED', teal: '#22C3C9', sky: '#8FD3FF', ice: '#DDF3FF',
  violet: '#7B5CFF', lav: '#B9A7FF', magenta: '#D6409F',
  sepia: '#C9A27A', sepiaDark: '#8A6A4A', sepiaLight: '#EBD9BC', brick: '#A8553A', brickDark: '#7A3A28', olive: '#8A8F4A', terracotta: '#C8643C',
  skin1: '#F2C9A8', skin2: '#E0A882', skin3: '#C68863', skin4: '#9C6644', skin5: '#6E4630',
};
export const OUT = '#232633'; // контур реквизита: тёмно-графитовый, не чёрный
export const SW = 2.8; // тонкий контур (премиум-стиль, не мультяшный)
export const FONT = '"Rubik", "Arial Black", sans-serif';
// атмосферы сцен: [верх неба, низ неба, акцент]
export const MOOD = {
  warm: ['#F6D8A8', '#F3EBDD', P.amber], cold: ['#2A3F5F', '#6B7F99', P.sky], night: ['#0B1222', '#1E3050', P.teal],
  sepia: ['#E9D2A8', '#F5E8CF', P.brick], money: ['#123B2E', '#1F5E45', P.gold], danger: ['#2A0E16', '#5A1A26', P.coral],
  tech: ['#0D1B33', '#123A5A', P.teal], neon: ['#140B2E', '#2C1460', P.magenta], nineties: ['#1F4E5A', '#3C8A8F', '#E8E05A'],
  med: ['#E8C79A', '#F1DDBB', P.terracotta], studio: ['#101C30', '#18294A', P.amber],
} as const;
export type Mood = keyof typeof MOOD;
