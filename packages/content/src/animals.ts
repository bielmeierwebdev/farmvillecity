import type { Cost } from './recipes';

export interface AnimalKind { id: string; name: string; home: 'huehnerhaus' | 'stall'; price: number; product: string; /** Tage zwischen zwei Produkten */ every: number; /** Tage bis erwachsen */ grow: number; /** erforderliche Gebäudestufe */ tier: number; color: string; names: string[]; desc: string }
const a = (id: string, name: string, home: AnimalKind['home'], tier: number, price: number, product: string, every: number, grow: number, color: string, names: string[], desc: string): AnimalKind => ({ id, name, home, tier, price, product, every, grow, color, names, desc });
/** Zehn Nutztiere. Dazu kommen Hund, Katze und Pferd als Begleiter. */
export const ANIMALS: readonly AnimalKind[] = [
  a('huhn', 'Huhn', 'huehnerhaus', 1, 800, 'ei', 1, 3, '#f4ece0', ['Berta', 'Hilde', 'Frieda', 'Trude', 'Pickel'], 'Legt fast jeden Tag und kommentiert es.'), a('wachtel', 'Wachtel', 'huehnerhaus', 1, 600, 'wachtelei', 1, 2, '#b08858', ['Pünktchen', 'Mimi', 'Krümel'], 'Winzig und immer in Eile.'), a('ente', 'Ente', 'huehnerhaus', 2, 1200, 'entenei', 2, 4, '#e8e4d8', ['Quintus', 'Plansch', 'Doris'], 'Verliert ab fünf Herzen auch Daunen.'), a('kaninchen', 'Kaninchen', 'huehnerhaus', 3, 4000, 'angorawolle', 4, 5, '#d8d0e4', ['Mütze', 'Flocke', 'Hopsi'], 'Gibt Wolle, wenn es sich geliebt fühlt.'), a('strauss', 'Strauß', 'huehnerhaus', 3, 6000, 'straussenei', 7, 7, '#5c5060', ['Baron', 'Zeppelin', 'Dorothea'], 'Sieht alles. Vergisst nichts.'),
  a('kuh', 'Kuh', 'stall', 1, 1500, 'milch', 1, 5, '#fcf8f0', ['Paula', 'Resi', 'Elsa', 'Wolke'], 'Freundlich, schwer, warm.'), a('ziege', 'Ziege', 'stall', 2, 2800, 'ziegenmilch', 2, 5, '#c8a888', ['Meckes', 'Zilla', 'Kletta'], 'Steht am liebsten, wo sie nicht soll.'), a('schaf', 'Schaf', 'stall', 2, 3600, 'wolle', 3, 4, '#f4f0e8', ['Wolli', 'Emma', 'Locke'], 'Wird im Frühling zum Flummi.'), a('alpaka', 'Alpaka', 'stall', 3, 6500, 'alpakawolle', 4, 6, '#d8a878', ['Pablo', 'Lola', 'Inka'], 'Schaut dich an wie eine enttäuschte Tante.'), a('schwein', 'Schwein', 'stall', 3, 8000, 'trueffel', 2, 8, '#f4b0a8', ['Rosa', 'Eberhard', 'Knolle'], 'Gräbt draußen nach Trüffeln, außer im Winter.'),
];
export const animalById = new Map(ANIMALS.map((x) => [x.id, x]));
export const PETS = [{ id: 'hund', name: 'Hund', price: 0 }, { id: 'katze', name: 'Katze', price: 0 }] as const;

export interface Building { id: string; name: string; desc: string; tiers: { name: string; coins: number; needs: Cost; days: number; cap: number }[] }
/** Bauten auf der Farm. Jaro baut sie, die Plätze stehen fest. */
export const BUILDINGS: readonly Building[] = [
  { id: 'haus', name: 'Wohnhaus', desc: 'Dein Zuhause.', tiers: [{ name: 'Altes Bauernhaus', coins: 0, needs: {}, days: 0, cap: 0 }, { name: 'Haus mit Küche', coins: 10000, needs: { holz: 250, bretter: 20 }, days: 3, cap: 0 }, { name: 'Großes Haus', coins: 75000, needs: { balken: 20, bretter: 40, stein: 200 }, days: 3, cap: 0 }] },
  { id: 'huehnerhaus', name: 'Hühnerhaus', desc: 'Für Hühner, Wachteln, Enten und mehr.', tiers: [{ name: 'Hühnerhaus', coins: 4000, needs: { holz: 200, stein: 80 }, days: 2, cap: 4 }, { name: 'Großes Hühnerhaus', coins: 15000, needs: { holz: 300, bretter: 20, stein: 150 }, days: 2, cap: 8 }, { name: 'Luxus-Hühnerhaus', coins: 45000, needs: { balken: 12, bretter: 30, eisenbarren: 5 }, days: 2, cap: 12 }] },
  { id: 'stall', name: 'Stall', desc: 'Für Kühe, Ziegen, Schafe und mehr.', tiers: [{ name: 'Stall', coins: 6000, needs: { holz: 280, stein: 120 }, days: 3, cap: 4 }, { name: 'Großer Stall', coins: 20000, needs: { holz: 350, bretter: 30, stein: 200 }, days: 2, cap: 8 }, { name: 'Luxus-Stall', coins: 60000, needs: { balken: 16, bretter: 40, goldbarren: 3 }, days: 2, cap: 12 }] },
  { id: 'silo', name: 'Silo', desc: 'Lagert Heu. Gemähtes Gras landet hier.', tiers: [{ name: 'Silo', coins: 500, needs: { stein: 80, ton: 5, kupferbarren: 2 }, days: 1, cap: 240 }] },
  { id: 'pferdestall', name: 'Pferdestall', desc: 'Mit Pferd. Du reitest 1,6-mal so schnell.', tiers: [{ name: 'Pferdestall', coins: 20000, needs: { hartholz: 40, eisenbarren: 4 }, days: 2, cap: 1 }] },
];
export const buildingById = new Map(BUILDINGS.map((b) => [b.id, b]));

/** Landkäufe: Teile der Farm, die erst später nutzbar sind */
export const LAND = [{ id: 'west', name: 'Westwiese', coins: 6000 }, { id: 'ost', name: 'Flusswiese', coins: 15000 }] as const;
