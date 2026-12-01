// mc01: звуковые подсказки (без React — читается и Remotion, и скриптом сведения).
// s — индекс предложения (timeline.ts), t — смещение в секундах, g — усиление дБ.
export type Cue = {s: number; t?: number; name: string; g?: number};
export type Amb = {from: number; to: number; name: string; g?: number}; // по индексам предложений (to — не включительно)
export const CUES: Cue[] = [
  {s: -1, t: 0.3, name: 'beep_ok', g: -4},
  {s: 0, t: 1.0, name: 'splash'}, {s: 3, t: 0.2, name: 'splash'}, {s: 3, t: 1.2, name: 'splash', g: -3}, {s: 4, t: 0, name: 'splash'}, {s: 5, t: 0, name: 'splash', g: 2},
  {s: 6, t: 0, name: 'hit_low', g: -2}, {s: 7, t: 0, name: 'clock_tick'}, {s: 7, t: 0.5, name: 'clock_tick'}, {s: 7, t: 1.0, name: 'clock_tick'},
  {s: 8, t: 0, name: 'alarm', g: -3}, {s: 10, t: 1.6, name: 'hit_low'},
  {s: 13, t: 0.9, name: 'whoosh'}, {s: 14, t: -0.4, name: 'whoosh_down'}, {s: 15, t: 1.0, name: 'sparkle', g: -4},
  {s: 16, t: -0.3, name: 'whoosh'}, {s: 17, t: 0.4, name: 'sparkle'}, {s: 20, t: -0.4, name: 'whoosh_down'},
  {s: 23, t: -0.3, name: 'whoosh'}, {s: 25, t: 1.0, name: 'snip'}, {s: 25, t: 2.6, name: 'snip', g: -3},
  {s: 27, t: -0.4, name: 'stomach_churn'}, {s: 29, t: -0.4, name: 'whoosh_down'},
  {s: 31, t: 0.8, name: 'snip'}, {s: 33, t: 0, name: 'snip'}, {s: 33, t: 0.5, name: 'pop'},
  {s: 34, t: -0.3, name: 'whoosh'}, {s: 35, t: 2.0, name: 'pop'}, {s: 35, t: 4.3, name: 'pop'}, {s: 36, t: -0.3, name: 'whoosh'}, {s: 37, t: 0.2, name: 'pop_high'},
  {s: 38, t: -0.3, name: 'whoosh'}, {s: 39, t: -0.3, name: 'whoosh'},
  {s: 41, t: -0.3, name: 'whoosh_down'}, {s: 41, t: 1.5, name: 'beep', g: -2}, {s: 42, t: 0.5, name: 'beep', g: -2},
  {s: 44, t: -0.2, name: 'hit_low', g: -4}, {s: 47, t: -0.3, name: 'whoosh'}, {s: 48, t: -0.2, name: 'whoosh'}, {s: 49, t: 0.6, name: 'hit_low'},
  {s: 50, t: -0.3, name: 'whoosh_down'}, {s: 53, t: -0.3, name: 'whoosh'}, {s: 54, t: 0, name: 'keys_jingle', g: -4},
  {s: 55, t: -0.3, name: 'whoosh'}, {s: 56, t: 0.5, name: 'pop'}, {s: 57, t: 0.3, name: 'rise_up'}, {s: 58, t: 1.2, name: 'door_slam'}, {s: 59, t: 1.4, name: 'bell_calcium'},
  {s: 60, t: 0, name: 'hit_low'}, {s: 60, t: 0.3, name: 'keys_jingle'}, {s: 62, t: 0.5, name: 'keys_jingle', g: -4},
  {s: 63, t: -0.3, name: 'whoosh'}, {s: 66, t: -0.3, name: 'whoosh'}, {s: 66, t: 1.9, name: 'door_slam'},
  {s: 67, t: -0.3, name: 'whoosh_down'}, {s: 70, t: 0.2, name: 'keys_jingle'}, {s: 71, t: 2.0, name: 'rise_up'}, {s: 72, t: 0.2, name: 'pop'}, {s: 72, t: 0.6, name: 'pop_high'},
  {s: 74, t: -0.3, name: 'whoosh'}, {s: 75, t: 1.2, name: 'heartbeat', g: -3}, {s: 75, t: 2.2, name: 'rise_up'},
  {s: 76, t: -0.3, name: 'whoosh_down'}, {s: 76, t: 1.5, name: 'stack'}, {s: 76, t: 3.0, name: 'stack'},
  {s: 78, t: -0.3, name: 'whoosh'}, {s: 79, t: 1.0, name: 'door_slam', g: -4},
  {s: 80, t: -0.3, name: 'whoosh'}, {s: 84, t: 0, name: 'sparkle'}, {s: 85, t: -0.3, name: 'whoosh'},
  {s: 86, t: -0.3, name: 'whoosh_down'}, {s: 89, t: -0.3, name: 'whoosh'}, {s: 91, t: -0.3, name: 'whoosh'},
  {s: 94, t: -0.3, name: 'whoosh'}, {s: 94, t: 0.2, name: 'beep_ok'},
  {s: 98, t: -0.3, name: 'whoosh_down'}, {s: 99, t: 1.0, name: 'pop'}, {s: 99, t: 3.0, name: 'pop'},
  {s: 101, t: -0.3, name: 'whoosh'}, {s: 102, t: 1.3, name: 'hit_low', g: -3},
  {s: 104, t: -0.3, name: 'whoosh'}, {s: 106, t: -0.3, name: 'alarm', g: -2}, {s: 108, t: 0.5, name: 'hit_low'},
];
export const AMBS: Amb[] = [
  {from: -1, to: 0, name: 'amb_control_room'}, {from: 0, to: 8, name: 'amb_blood_flow'}, {from: 8, to: 14, name: 'amb_control_room'},
  {from: 14, to: 16, name: 'amb_gut', g: -4}, {from: 16, to: 20, name: 'amb_control_room'}, {from: 20, to: 23, name: 'amb_blood_flow', g: -4},
  {from: 23, to: 38, name: 'amb_gut'}, {from: 38, to: 41, name: 'amb_blood_flow'}, {from: 41, to: 47, name: 'amb_gut'},
  {from: 47, to: 48, name: 'amb_control_room'}, {from: 48, to: 50, name: 'amb_gut'}, {from: 50, to: 80, name: 'amb_blood_flow', g: -2},
  {from: 80, to: 85, name: 'amb_control_room'}, {from: 85, to: 86, name: 'amb_blood_flow'}, {from: 86, to: 91, name: 'amb_gut'},
  {from: 91, to: 94, name: 'amb_blood_flow', g: -2}, {from: 94, to: 98, name: 'amb_control_room'}, {from: 98, to: 101, name: 'amb_blood_flow'},
  {from: 101, to: 106, name: 'amb_control_room'}, {from: 106, to: 109, name: 'amb_blood_flow'}, {from: 109, to: 111, name: 'amb_control_room'},
];
