import {Look} from './toon';
// «ЕГЕР?» — kz01 кейіпкерлері. Тері реңктері — шынайы қазақ реңктері.
export const SKIN = {light: '#EBC3A0', mid: '#DDAA82', warm: '#CF9970', tan: '#BD8460'};
export const CAST: Record<string, {L: Look; name: string; role: string}> = {
  egerbek: {name: 'Егербек', role: 'маскот · жүргізуші', L: {sex: 'm', skin: SKIN.mid, hair: 'messy', hairC: '#1C1A1F', curl: '#FF7A1A', glasses: true,
    top: '#14B8A6', topKind: 'hoodie', print: '#FF7A1A', bottom: '#27324A', bottomKind: 'jeans', shoes: '#F4F1EA'}},
  erlan: {name: 'Ерлан, 34', role: 'такси жүргізуші', L: {sex: 'm', skin: SKIN.warm, hair: 'short', hairC: '#1A1716', stubble: true,
    top: '#4E5A3A', top2: '#E9E4D8', topKind: 'jacket', bottom: '#2E3F63', bottomKind: 'jeans', shoes: '#3A2A22'}},
  dina: {name: 'Дина, 31', role: 'мұғалім, әйелі', L: {sex: 'f', skin: SKIN.light, hair: 'bun', hairC: '#2A1C16', earrings: true,
    top: '#F1E6D2', topKind: 'blouse', bottom: '#2C3E66', bottomKind: 'skirt', shoes: '#5A2E2A'}},
  kulan: {name: 'Күлән апа, 68', role: 'анасы · «өлімдік» депозитте', L: {sex: 'f', skin: SKIN.mid, hair: 'scarf', hairC: '#BDB8B2', scarfC: '#F4F0E6', old: true, build: 1.08, tall: 0.94,
    top: '#2F5A4A', topKind: 'dress', bottom: '#2F5A4A', bottomKind: 'dressLong', vest: '#22202A', shoes: '#2A2626'}},
  bauyrzhan: {name: 'Бауыржан аға, 55', role: 'көрші, дүкен иесі', L: {sex: 'm', skin: SKIN.tan, hair: 'bald', hairC: '#8E8A86', mustache: true, old: true, build: 1.15, belly: 1,
    top: '#9DB4D6', topKind: 'shirt', check: true, apron: '#7A4E2E', bottom: '#4A4A52', bottomKind: 'trousers', shoes: '#26222A'}},
  asel: {name: 'Әсел, 29', role: 'банк қызметкері', L: {sex: 'f', skin: SKIN.light, hair: 'pony', hairC: '#231915', earrings: true, badge: true,
    top: '#1F3358', top2: '#FFFFFF', topKind: 'blazer', bottom: '#1F3358', bottomKind: 'skirt', shoes: '#15161C'}},
  nurlan: {name: 'Нұрлан, 26', role: 'жас жұп', L: {sex: 'm', skin: SKIN.mid, hair: 'side', hairC: '#201A18',
    top: '#8A8F98', topKind: 'hoodie', bottom: '#33363F', bottomKind: 'jeans', shoes: '#F0EEE8'}},
  aigerim: {name: 'Айгерім, 25', role: 'жас жұп', L: {sex: 'f', skin: SKIN.light, hair: 'long', hairC: '#2B1D18', earrings: true,
    top: '#C9705A', topKind: 'tee', bottom: '#4A6FA5', bottomKind: 'jeans', shoes: '#F0EEE8'}},
};
