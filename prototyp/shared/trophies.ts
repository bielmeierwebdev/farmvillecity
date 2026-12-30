import { EXHIBIT_ITEMS } from './museum';
import { heartsOf } from './bonds';
import { LEGEND_IDS, FISH, FISH_IDS } from './fishing';
import { rateFarm } from './estate';
import { comfortOf } from './house';
import { CURIO_IDS } from './plays';
import { NPC_IDS } from './npcs';
import { GNOME_IDS } from './gnomes';
import type { FarmState, StatKey } from './state';

/** Erfolge mit je drei Stufen. Neue Erfolge brauchen nur einen Eintrag. */
export interface TrophyDef { id: string; name: string; text: string; icon: string; tiers: [number, number, number]; /** Titel ab der dritten Stufe */ title: string; value: (s: FarmState) => number }
const stat = (k: StatKey) => (s: FarmState) => s.player.stats[k] ?? 0;
export const TROPHIES: TrophyDef[] = [
  { id: 'harvest', name: 'Erntezeit', text: 'Pflanzen geerntet', icon: 'basket', tiers: [50, 500, 3000], title: 'Mit vollen Körben', value: stat('harvest') },
  { id: 'water', name: 'Nasse Füße', text: 'Felder gegossen', icon: 'can', tiers: [80, 600, 3000], title: 'Liebling der Wolken', value: stat('water') },
  { id: 'earned', name: 'Guter Handel', text: 'Münzen im Hofladen verdient', icon: 'coin', tiers: [1000, 12000, 80000], title: 'Goldhändchen', value: stat('earned') },
  { id: 'place', name: 'Schöner wohnen', text: 'Dekorationen aufgestellt', icon: 'deco', tiers: [15, 100, 300], title: 'Grüner Daumen', value: stat('place') },
  { id: 'collect', name: 'Stallgeruch', text: 'Bei Tieren eingesammelt', icon: 'egg', tiers: [15, 150, 800], title: 'Flüstert mit Tieren', value: stat('collect') },
  { id: 'craft', name: 'Handarbeit', text: 'Waren hergestellt', icon: 'bread', tiers: [10, 80, 400], title: 'Mit goldenen Händen', value: stat('craft') },
  { id: 'gather', name: 'Unterwegs', text: 'Gesammelt und abgebaut', icon: 'mushroom', tiers: [15, 150, 800], title: 'Kind des Waldes', value: stat('gather') },
  { id: 'clear', name: 'Freie Bahn', text: 'Verwilderte Stellen freigeräumt', icon: 'sickle', tiers: [10, 60, 250], title: 'Zähmt die Wildnis', value: stat('clear') },
  { id: 'chop', name: 'Holz und Stein', text: 'Bäume gefällt und Findlinge zerschlagen', icon: 'axe', tiers: [15, 80, 300], title: 'Schwingt die Axt', value: stat('chop') },
  { id: 'fish', name: 'Petri Heil', text: 'Fische gefangen', icon: 'perch', tiers: [8, 80, 400], title: 'Ruhe am Steg', value: stat('fish') },
  { id: 'species', name: 'Fischkunde', text: 'Verschiedene Fische entdeckt', icon: 'goldfish', tiers: [2, 4, 6], title: 'Kennt jede Flosse', value: (s) => Object.keys(s.player.life.fish).length },
  { id: 'sail', name: 'Leinen los', text: 'Mit dem Kutter hinausgefahren', icon: 'boat', tiers: [1, 10, 50], title: 'Käpt’n der Möwe', value: stat('sail') },
  { id: 'critters', name: 'Höhlenfreund', text: 'Höhlenwesen verscheucht', icon: 'goo', tiers: [5, 40, 150], title: 'Schreck der Tiefe', value: stat('shoo') },
  { id: 'museum', name: 'Hinter Glas', text: 'Dem Museum gestiftet', icon: 'museum', tiers: [6, 20, EXHIBIT_ITEMS.length], title: 'Gedächtnis des Tals', value: (s) => s.player.life.museum.length },
  { id: 'legends', name: 'Anglerlatein', text: 'Sagenhafte Fische gefangen', icon: 'old_wels', tiers: [1, 2, 4], title: 'Stoff für Geschichten', value: (s) => LEGEND_IDS.filter((f) => s.player.life.fish[f]).length },
  { id: 'seafish', name: 'Meereskunde', text: 'Verschiedene Meeresfische entdeckt', icon: 'tuna', tiers: [2, 4, 7], title: 'Seebär', value: (s) => FISH_IDS.filter((f) => s.player.life.fish[f] && FISH[f].where.includes('sea')).length },
  { id: 'hearts', name: 'Herzenssache', text: 'Herzen im Dorf gesammelt', icon: 'heart', tiers: [3, 12, 25], title: 'Seele des Dorfs', value: (s) => NPC_IDS.reduce((n, i) => n + heartsOf(s.bonds[i]?.points ?? 0), 0) },
  { id: 'help', name: 'Gute Nachbarschaft', text: 'Gesuche erfüllt oder bei Freunden gegossen', icon: 'friends', tiers: [5, 50, 250], title: 'Herz der Nachbarschaft', value: stat('help') },
  { id: 'trade', name: 'Handschlag', text: 'Am Marktplatz gehandelt', icon: 'trade', tiers: [3, 20, 80], title: 'Marktlegende', value: stat('trade') },
  { id: 'photo', name: 'Bilderbuch', text: 'Fotos gemacht', icon: 'camera', tiers: [3, 15, 40], title: 'Auge für Schönes', value: stat('photo') },
  { id: 'farm', name: 'Traumfarm', text: 'Punkte in der Farmbewertung', icon: 'home', tiers: [160, 700, 1500], title: 'Traumfarm', value: (s) => rateFarm(s).points },
  { id: 'home', name: 'Trautes Heim', text: 'Punkte für Gemütlichkeit', icon: 'room', tiers: [120, 300, 580], title: 'Herz des Hauses', value: (s) => comfortOf(s.furniture, s.player.life.home).points },
  { id: 'play', name: 'Neugierige Nase', text: 'Dinge ausprobiert', icon: 'curios', tiers: [20, 200, 1000], title: 'Steckt überall die Nase rein', value: stat('play') },
  { id: 'curios', name: 'Schatzkammer', text: 'Verschiedene Fundstücke entdeckt', icon: 'clover', tiers: [4, 11, CURIO_IDS.length], title: 'Hüterin und Hüter der Schätze', value: (s) => Object.keys(s.player.life.curios).length },
  { id: 'gnomes', name: 'Elfenfreundschaft', text: 'Elfen auf dem Hof', icon: 'gnome', tiers: [5, 30, GNOME_IDS.length], title: 'Vertraut mit den Elfen', value: (s) => Object.keys(s.player.life.gnomes).length },
  { id: 'level', name: 'Immer dabei', text: 'Stadtfeste mitgefeiert', icon: 'fest', tiers: [1, 6, 16], title: 'Legende des Tals', value: stat('feast') },
];
export const TIER_NAMES = ['Bronze', 'Silber', 'Gold'];
export const TIER_REWARD = [{ coins: 60, gems: 1 }, { coins: 300, gems: 3 }, { coins: 1200, gems: 8 }];
export interface TrophyView { def: TrophyDef; value: number; /** abgeholte Stufen */ got: number; /** nächstes Ziel */ goal: number | null; ready: boolean }
export const trophyTier = (list: string[], id: string) => list.filter((e) => e.startsWith(`${id}:`)).length;
/** Abgeholte Stufen stehen als `harvest:1` im Spielstand. */
export function trophies(s: FarmState): TrophyView[] {
  return TROPHIES.map((def) => { const got = trophyTier(s.player.life.trophies, def.id), value = def.value(s), goal = def.tiers[got] ?? null; return { def, value, got, goal, ready: goal !== null && value >= goal }; });
}
export const titlesOf = (list: string[]) => TROPHIES.filter((t) => trophyTier(list, t.id) === 3).map((t) => t.title);
