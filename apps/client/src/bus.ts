/** Ereignisse zwischen Oberfläche und Spielwelt. Dauerhafter Zustand gehört in den Store. */
import type { AnimName } from '@fl/shared/pixel';
import type { Avatar, Face, Gain, Goto, NpcId, Peer, Played } from '@fl/shared';

export interface Events {
  gains: Gain[];
  /** Kamera zurück zur Spielfigur */ center: void;
  wave: void;
  /** Mimik für eine Weile zeigen */ mood: { face: Face; ms: number };
  walkTo: { x: number; y: number };
  /** Mit dem Förderkorb zu einer Ebene der Mine */ delve: number;
  /** In ein anderes Gebiet wechseln */ travel: Goto;
  /** Zu jemandem hingehen und ein Gespräch beginnen */ visit: NpcId;
  /** Zum Bauplatz der Geschichte laufen */ site: void;
  /** Bewegung in einer Herzszene, null lässt alles, wie es ist */ act: { npc: AnimName | null; me: AnimName | null };
  /** Herzen steigen auf */ hearts: void;
  /** Tanz beim Fest, null beendet ihn */ dance: NpcId | null;
  /** Haustier oder Kind freut sich */ kinHearts: 'buddy' | 'kid';
  /** Was man in den Händen hat, vor sich ablegen */ putDown: void; /** Ein Tier wurde versorgt */ tend: { id: string; how: 'pet' | 'brush' | 'collect' | 'feed' | 'carry' };
  /** Zum eigenen Paket laufen und auspacken */ parcel: void;
  npcMood: { npc: NpcId; face: Face; ms: number };
  /** Eigene Position sofort melden */ flush: void;
  /** Pflanze nach der Rückfrage aushacken */ uproot: { x: number; y: number };
  /** Verbindung steht wieder: Gebiet neu betreten */ rejoin: void;
  join: Peer; leave: string; moves: [id: string, x: number, y: number, dir: number, anim: AnimName][];
  look: { id: string; avatar: Avatar }; peerMood: { id: string; face: Face; ms: number };
  /** Server hat einen Schritt abgelehnt */ fix: { x: number; y: number };
  /** Sprechblase */ say: { id: string; text: string };
  /** Jemand anderes probiert etwas aus */ play: Played & { by: string };
  /** Angel einholen */ reel: void;
  /** Kampf an der Angel vorbei */ land: { won: boolean; perfect: boolean; why: 'won' | 'snap' | 'away' };
  /** Der Server meldet einen Biss */ bite: { ms: number };
  zoom: number;
  /** Foto aufnehmen: Ausschnitt in CSS-Pixeln */ shoot: { x: number; y: number; w: number; h: number; done: (dataUrl: string) => void };
}
type Fn<K extends keyof Events> = (e: Events[K]) => void;
const subs = new Map<keyof Events, Set<Fn<never>>>();
export function on<K extends keyof Events>(k: K, f: Fn<K>): () => void {
  if (!subs.has(k)) subs.set(k, new Set());
  subs.get(k)!.add(f as Fn<never>);
  return () => { subs.get(k)!.delete(f as Fn<never>); };
}
export function emit<K extends keyof Events>(k: K, ...e: Events[K] extends void ? [] : [Events[K]]) {
  subs.get(k)?.forEach((f) => (f as (x: unknown) => void)(e[0]));
}
/** Aktuelle Position der Spielfigur, für die Karten. Ändert sich jedes Bild und liegt deshalb nicht im Store. */
export const avatarPos = { x: 0, y: 0 };
/** Mitspieler im selben Gebiet, laufend aktualisiert. */
export const peers = new Map<string, Peer>();
