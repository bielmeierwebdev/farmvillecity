import type { Face } from './avatar';
import { isRipe, isWet, ripeAt } from './growth';
import { o } from './lines';
import type { SharedArea } from './map';
import type { NpcId } from './npcs';
import type { AnimName } from './pixel';
import type { Beat, Scene, Stand } from './scenes';
import type { FarmState, Player } from './state';

/** Anfangsszene: erst drei Bilder (Stadt, Postkarte, Überfahrt), dann empfangen Clara und Finn einen auf dem Hof. */
export type IntroPic = 'city' | 'card' | 'sea';
export interface IntroBeat { pic: IntroPic; text: string; /** Blickrichtung und Gesicht der eigenen Figur */ dir?: number; face?: Face; /** Die Karte rutscht unter der Tür durch */ slip?: boolean; /** Das Tal kommt in Sicht */ land?: boolean; /** Ortsname einblenden */ title?: boolean }
export const INTRO_BEATS: IntroBeat[] = [
  { pic: 'city', dir: 5, text: 'Eine große Stadt, weit weg von hier. Es regnet. Eigentlich regnet es immer.' },
  { pic: 'city', dir: 5, text: 'Dein Zimmer hat vier Wände, ein Fenster und eine Zimmerpflanze aus Plastik. Selbst die lässt die Blätter hängen.' },
  { pic: 'city', dir: 1, face: 'surprised', slip: true, text: 'Da rutscht etwas unter der Tür hindurch. Eine Postkarte, völlig zerknittert, mit acht Stempeln darauf.' },
  { pic: 'card', text: 'Großtante Wilma! Der Hof in Sonnental. Die Sommer mit Apfelkuchen, Gummistiefeln und aufgeschürften Knien.' },
  { pic: 'card', text: 'Der erste Stempel ist drei Jahre alt. Du packst trotzdem noch am selben Abend.' },
  { pic: 'sea', dir: 1, face: 'neutral', text: 'Zwei Züge, ein Bus und ein Fischkutter. Der Mann am Steuer sagt in drei Stunden genau drei Wörter.' },
  { pic: 'sea', dir: 7, face: 'surprised', land: true, text: '„Da. Sonnental. Festhalten.“' },
  { pic: 'sea', dir: 7, face: 'smile', land: true, title: true, text: 'Es sieht aus wie früher. Nur ein bisschen verschlafener.' },
];
export const CARD = {
  hello: 'Hallo {name}!',
  text: ['Weißt du noch? Mit sechs hast du gesagt: „Wenn ich groß bin, wohne ich hier.“', 'Meine Knie wollen jetzt ans Meer, und der Hof braucht jemanden. Ich finde, du bist groß genug. Er gehört dir.', 'Der Schlüssel liegt unter dem dritten Blumentopf.'],
  bye: 'Deine Großtante Wilma', ps: 'PS: Fang einfach an. Der Rest kommt von selbst.',
};
const n = (who: NpcId, face: Face, text: string, anim?: AnimName): Beat => (who === 'clara' ? { face, text, anim } : { who, face, text }), t = (text: string): Beat => ({ who: 'note', face: 'neutral', text });
export const INTRO_OPTIONS = [
  o('Bei mir ist sogar die Plastikpflanze eingegangen.', 10, 'laugh', 'Dann kann es ja nur besser werden! Das schreibe ich mir auf.', ''),
  o('Nein. Aber ich habe es mit sechs versprochen.', 10, 'smile', 'Das reicht. Weißt du, das reicht völlig.', ''),
  o('Ich fange einfach an.', 10, 'surprised', 'Das hat Wilma auch immer gesagt. Mit genau diesem Gesicht.', ''),
];
/** Empfang auf dem Hof. Die Plätze sucht die Spielwelt passend zur Farm aus. */
export function introScene(clara: Stand, finn: Stand, me: { x: number; y: number }): Scene {
  return {
    id: 'intro', npc: 'clara', hearts: 0, title: 'Hausnummer eins', /* Spielt als einzige Szene auf der eigenen Farm */ area: 'farm' as SharedArea, from: 0, to: 24, at: clara, me, cast: { finn }, hint: '', memory: '',
    before: [
      n('clara', 'surprised', 'Da ist ja wirklich jemand! Finn, schau doch! Da ist wirklich jemand!', 'wave'),
      n('finn', 'laugh', 'Habe ich doch gesagt! Ich habe die Karte selbst abgeschickt! Also … nach drei Jahren. Sie lag hinter dem Regal.'),
      n('clara', 'smile', 'Ich bin Clara, die Bürgermeisterin. Und du bist {name}! Wilma hat ständig von dir erzählt.', 'idle'),
      n('finn', 'smile', 'Und ich bin Finn, die Post! Du bist jetzt Hausnummer eins! Es ist auch die einzige Nummer!'),
      n('clara', 'neutral', 'Wilma geht es prächtig, sie schwimmt jeden Morgen im Meer. Nur der Hof … nun ja. Drei Jahre sind eine lange Zeit. Vor allem für Unkraut.'),
      n('clara', 'smile', 'Hast du so etwas schon einmal gemacht? Einen Hof, meine ich?'),
    ],
    options: INTRO_OPTIONS,
    after: [
      n('clara', 'smile', 'Ich habe dir eine Liste gemacht. Erstens: Erde hacken, säen, gießen. Saatgut hast du schon in der Tasche.', 'use'),
      n('clara', 'smile', 'Zweitens: Was reif ist, verkaufst du dort am Stand. Davon gibt es neues Saatgut und irgendwann vielleicht Hühner.'),
      n('clara', 'neutral', 'Drittens: Das große Feld ist zugewachsen. Mit Axt, Spitzhacke und Sichel wird es wieder frei. Das Holz und die Steine kannst du gut gebrauchen.'),
      n('finn', 'laugh', 'Und viertens: Komm ins Dorf! Immer den Weg nach Süden! Da sind Martha, Oskar, Emma und Ben!'),
      n('clara', 'sad', 'Es ist still geworden bei uns, weißt du. Viele sind weggezogen.', 'idle'),
      n('clara', 'smile', 'Aber heute ist jemand angekommen. Willkommen zu Hause, {name}.', 'wave'),
      t('Der Schlüssel liegt wirklich unter dem dritten Blumentopf. Und er passt noch.'),
    ],
  };
}
/** Wartet die Anfangsszene noch? Farmen, auf denen schon gearbeitet wurde, haben ihren Anfang hinter sich. */
export const introOpen = (p: Player) => !p.life.intro && !(p.stats.till || p.stats.plant || p.stats.harvest || p.stats.clear || p.stats.meet);

/** Kleine Hinweise vom ersten Beet bis zum ersten Verkauf. */
export interface Guide { id: 'till' | 'plant' | 'water' | 'grow' | 'harvest' | 'sell'; title: string; text: string; tool?: 'hoe' | 'seeds' | 'can' | 'basket'; /** Dann ist die Ernte reif */ ready?: number }
export function guideOf(s: FarmState, now: number): Guide | null {
  const { stats, life } = s.player, at = (k: 'till' | 'plant' | 'harvest' | 'sell') => stats[k] ?? 0; if (!life.intro || at('sell') > 0) return null;
  const beds = Object.values(s.plots), sown = beds.filter((p) => p.crop), ripe = sown.filter((p) => isRipe(p, now)), dry = sown.filter((p) => !isRipe(p, now) && !isWet(p, now));
  if (ripe.length) return { id: 'harvest', tool: 'basket', title: 'Es ist reif!', text: 'Nimm den Erntekorb und tippe auf die reifen Pflanzen.' };
  if (at('harvest') > 0) return { id: 'sell', title: 'Deine erste Ernte!', text: 'Leg sie in die Verkaufsbude. Finn holt nachts alles ab, am Morgen hast du die Münzen.' };
  if (!sown.length && beds.length < 4) return { id: 'till', tool: 'hoe', title: `Hacke vier Beete (${beds.length}/4)`, text: 'Nimm die Hacke und tippe auf freien Boden, zum Beispiel auf die Wiese vor dem Haus.' };
  if (sown.length < Math.min(4, beds.length)) return { id: 'plant', tool: 'seeds', title: `Säe etwas aus (${sown.length}/${Math.min(4, beds.length)})`, text: 'Wähle das Saatgut und tippe auf deine Beete.' };
  if (dry.length) return { id: 'water', tool: 'can', title: 'Die Saat hat Durst', text: 'Nimm die Gießkanne und tippe auf die trockenen Beete. Nur gegossene Pflanzen wachsen über Nacht.' };
  return { id: 'grow', title: 'Jetzt wächst es', text: 'Pflanzen wachsen über Nacht. Gieß sie jeden Morgen und schau dich tagsüber um.', ready: Math.min(...sown.map((p) => ripeAt(p, now))) };
}
