export interface Zone { id: string; name: string; from: number; to: number; ores: [item: string, weight: number][]; gems: string[]; monsters: string[]; floor: string; wall: string; dark?: boolean }
export const MINE_LEVELS = 60, LIFT_EVERY = 5;
export const ZONES: readonly Zone[] = [
  { id: 'stollen', name: 'Alter Stollen', from: 1, to: 15, ores: [['stein', 60], ['kupfererz', 22], ['kohle', 10]], gems: ['quarz', 'fossil'], monsters: ['schleim', 'fledermaus'], floor: '#8c6c4c', wall: '#4c3830' },
  { id: 'tropfstein', name: 'Tropfsteinhöhlen', from: 16, to: 30, ores: [['stein', 55], ['eisenerz', 22], ['silbererz', 8], ['kohle', 9]], gems: ['quarz', 'amethyst', 'fossil'], monsters: ['schleim', 'tropfgeist', 'fledermaus'], floor: '#5c7484', wall: '#2c3c50' },
  { id: 'kristall', name: 'Leuchtkristalle', from: 31, to: 45, ores: [['stein', 48], ['golderz', 22], ['silbererz', 12], ['kohle', 8]], gems: ['amethyst', 'smaragd', 'rubin'], monsters: ['kristallkrabbe', 'schatten', 'tropfgeist'], floor: '#5c4c84', wall: '#281c48', dark: true },
  { id: 'wurzel', name: 'Wurzelhallen', from: 46, to: 60, ores: [['stein', 42], ['mondstein', 20], ['golderz', 14], ['hartholz', 10]], gems: ['opal', 'rubin', 'diamant'], monsters: ['wurzelwicht', 'schatten', 'kristallkrabbe'], floor: '#4c6c4c', wall: '#1c3428' },
];
export interface Monster { id: string; name: string; hp: number; damage: number; speed: number; /** huepft, flattert, schleicht, panzer, taucht */ move: 'huepft' | 'flattert' | 'schleicht' | 'panzer' | 'taucht'; color: string; loot: [item: string, chance: number][]; xp: number }
export const MONSTERS: readonly Monster[] = [
  { id: 'schleim', name: 'Schleimling', hp: 18, damage: 6, speed: 1.6, move: 'huepft', color: '#7ce07c', loot: [['schleim', 0.8], ['faser', 0.2]], xp: 4 }, { id: 'fledermaus', name: 'Flatterling', hp: 12, damage: 5, speed: 3.2, move: 'flattert', color: '#6c4c7c', loot: [['kohle', 0.35], ['feder', 0.04]], xp: 4 }, { id: 'tropfgeist', name: 'Tropfgeist', hp: 40, damage: 11, speed: 1.8, move: 'schleicht', color: '#8cd0ec', loot: [['quarz', 0.18], ['eisenerz', 0.4]], xp: 8 },
  { id: 'kristallkrabbe', name: 'Kristallkrabbe', hp: 72, damage: 16, speed: 1.4, move: 'panzer', color: '#e47cd8', loot: [['amethyst', 0.15], ['golderz', 0.35]], xp: 12 }, { id: 'schatten', name: 'Schattenwisch', hp: 60, damage: 18, speed: 2.6, move: 'taucht', color: '#3c3464', loot: [['lampenoel', 0.08], ['silbererz', 0.4]], xp: 13 }, { id: 'wurzelwicht', name: 'Wurzelwicht', hp: 110, damage: 22, speed: 2, move: 'huepft', color: '#7c8c3c', loot: [['hartholz', 0.4], ['mondstein', 0.25], ['elfenstaub', 0.03]], xp: 18 },
];
export const monsterById = new Map(MONSTERS.map((m) => [m.id, m]));
export const zoneOf = (level: number): Zone => ZONES.find((z) => level >= z.from && level <= z.to) ?? ZONES[0]!;
