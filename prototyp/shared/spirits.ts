import type { Face } from './avatar';
import { OCCS } from './areas';
import { caveCode, caveOf } from './cave';
import { hash } from './config';
import { baseOf, type ItemId } from './goods';
import { isBlocked, type Area } from './map';
import type { MineLife } from './mine';
import type { ObjectKind } from './objects';
import type { Pt } from './path';
import { gameTime, weatherOf, type Weather } from './time';

/** Geheimnisvolle Wesen des Tals. Sie zeigen sich nur an ihrem Ort und zu ihrer Zeit. Wer ihr Vertrauen gewinnt, bekommt jeden Spieltag einen Segen und irgendwann ein Andenken. */
export interface SpiritDef {
  name: string; title: string; area: Extract<Area, 'forest' | 'lake' | 'beach' | 'mine'>; where: string;
  /** Uhrzeit von, bis (auch über Mitternacht). Fehlt sie, ist das Wesen immer da. */ from?: number; to?: number; also?: Weather[]; never?: Weather[]; /** Plätze, jeden Spieltag ein anderer */ spots: [number, number][];
  hint: string; omen: string; love: ItemId[]; like: ItemId[];
  /** Erste Begegnung */ intro: Say[]; /** Gespräche je Stufe */ talk: string[][]; gift: { love: string; like: string; other: string }; /** Worte zur neuen Stufe 1 bis 4 */ rise: string[];
  power: string; powerText: string; bless: string; bye: string; keepsake: ObjectKind;
}
export interface Say { face: Extract<Face, 'smile' | 'laugh' | 'neutral' | 'surprised' | 'sad'>; text: string }
export const SPIRITS = {
  mirabel: {
    name: 'Mirabel', title: 'Mondmotte des Flüsterwalds', area: 'forest', where: 'Flüsterwald', from: 19, to: 5, never: ['rain'], spots: [[21, 9], [9, 19], [16, 20], [12, 24]],
    hint: 'Wenn der Abend kommt und es trocken bleibt, schimmern im Flüsterwald Flügel zwischen den Stämmen.', omen: 'Zwischen den Bäumen schimmert etwas Silbernes …', love: ['amethyst', 'honey', 'cloth'], like: ['berry', 'glowcap', 'cherry', 'sunflower', 'wool', 'plum'],
    intro: [{ face: 'surprised', text: 'Oh! Du kannst mich sehen? Die meisten halten mich für Mondschein.' }, { face: 'smile', text: 'Ich bin Mirabel. Jede Nacht staube ich den Wald mit Mondlicht ab, damit er morgens glänzt.' }, { face: 'laugh', text: 'Komm wieder, wenn es dunkel wird. Lampen darfst du ruhig mitbringen. Ich liebe Lampen.' }],
    talk: [['Nicht so schnell bewegen, sonst flattere ich aus Versehen davon.', 'Der Mond hat heute gute Laune. Siehst du? Er zwinkert.', 'Weißt du, warum Bäume nachts knarren? Sie strecken sich.'], ['Ich habe deine Felder von oben gesehen. Aus der Luft sehen sie aus wie eine Flickendecke.', 'Ein Glühwürmchen hat mich gestern um Rat gefragt. In Liebesdingen!'], ['Früher war ich eine Raupe. Schrecklich hungrig und ziemlich schlecht gelaunt.', 'Mondstaub kitzelt die Wurzeln. Deshalb wachsen Pflanzen davon so schnell.'], ['Wenn du traurig bist, schau nach oben. Einer von den Lichtpunkten bin meistens ich.', 'Ich habe dem Mond von dir erzählt. Er fand dich sofort nett.'], ['Du bist das einzige Licht, um das ich freiwillig nicht kreise. Bei dir setze ich mich einfach hin.', 'Der Wald nennt dich inzwischen beim Namen. Hör mal genau hin.']],
    gift: { love: 'Das leuchtet ja von innen! Oh, das hänge ich zu den Sternen.', like: 'Wie lieb! Das duftet nach Sommernacht.', other: 'Für mich? Danke. Ich finde bestimmt einen schönen Ast dafür.' },
    rise: ['Meine Flügel zittern gar nicht mehr, wenn du kommst. Hier, das habe ich im Moos gefunden.', 'Ich möchte dir etwas zeigen: So streut man Mondstaub. Frag mich, wann immer du ihn brauchst.', 'Ich habe Mondlicht eingefangen und dir eine Laterne daraus gebaut. Sie geht nie aus.', 'Ich kenne den Mond seit tausend Jahren. Aber eine Freundschaft wie diese hatte ich noch nie.'],
    power: 'Mondstaub', powerText: 'lässt wachsende Pflanzen sofort ein großes Stück wachsen', bless: 'Augen zu … und pusten! Schau morgen nicht zu genau hin, sie wachsen lieber heimlich.', bye: 'Gute Nacht. Oder guten Morgen. Ich verwechsle das immer.', keepsake: 'moon_lamp',
  },
  quilla: {
    name: 'Quilla', title: 'Nebelhüterin vom Spiegelsee', area: 'lake', where: 'Spiegelsee', from: 4, to: 10, also: ['rain'], spots: [[9, 12], [9, 15], [27, 13], [23, 22]],
    hint: 'Am Spiegelsee steigt frühmorgens und bei Regen Nebel auf. Manchmal hat er ein Gesicht.', omen: 'Der Nebel über dem See bewegt sich gegen den Wind …', love: ['silver', 'moonfish', 'goat_cheese'], like: ['trout', 'perch', 'shell', 'milk', 'flour', 'carp'],
    intro: [{ face: 'neutral', text: 'Still. Der See träumt noch.' }, { face: 'smile', text: 'Gut. Du kannst leise sein. Ich bin Quilla und webe den Nebel, jeden Morgen einen neuen.' }, { face: 'smile', text: 'Wenn die Sonne hoch steht, löse ich mich auf. Es tut nicht weh. Es kitzelt nur.' }],
    talk: [['Hör zu. Nein, nicht mir. Dem Wasser.', 'Ein Reiher hat mir diese Federn geschenkt. Er wollte dafür nur ein Geheimnis.', 'Nebel ist eine Wolke, die Heimweh hat.'], ['Du trittst leiser auf als früher. Der See hat es auch bemerkt.', 'Der große Karpfen dort unten heißt Balduin. Er mag keine Hektik.'], ['Ich habe gestern einen Schal aus Nebel gewebt. Leider war er mittags weg.', 'Tau ist Nebel, der sich hingesetzt hat, um dich kennenzulernen.'], ['Mit dir schweige ich am liebsten. Das ist ein großes Lob.', 'Manchmal bleibe ich eine Stunde länger, falls du noch kommst.'], ['Wenn ich mich auflöse, denke ich an dich. Dann finde ich am Morgen leichter zurück.', 'Der See hat ein Bild von dir behalten. Er zeigt es mir, wenn es still ist.']],
    gift: { love: 'Das ist kühl und klar wie der erste Morgen. Ich werde es hüten.', like: 'Danke. Der See und ich teilen es uns.', other: 'Du hast an mich gedacht. Das genügt.' },
    rise: ['Die meisten gehen vorbei. Du bleibst stehen. Nimm das, der See hat es dir ans Ufer gelegt.', 'Mein Nebel darf ab heute über deine Felder ziehen. Bitte mich darum, dann bleiben sie lange nass.', 'In dieser Schale wohnt ein Stück von meinem Nebel. So bin ich auch mittags bei dir.', 'Ich habe viele Morgen gesehen. Die mit dir behalte ich alle.'],
    power: 'Nebeldecke', powerText: 'hält alle bepflanzten Felder einen ganzen Tag lang nass', bless: 'Ich schicke ihn los. Er kennt den Weg zu dir schon.', bye: 'Geh leise. Dann bleibt der Morgen länger.', keepsake: 'mist_bowl',
  },
  glimma: {
    name: 'Glimma', title: 'Kristallhüterin im Alten Stollen', area: 'mine', where: 'Alter Stollen, Ebene 10', spots: [],
    hint: 'Tief im Alten Stollen, auf Ebene 10, summt der Fels. Da unten wohnt jemand.', omen: 'Die Kristalle summen eine Melodie …', love: ['starstone', 'jam', 'mushroom_pie'], like: ['glowcap', 'amethyst', 'silver', 'cheese', 'bread', 'cherry', 'berry_jam'],
    intro: [{ face: 'surprised', text: 'Besuch! Echter Besuch! Warte, ich poliere mich schnell.' }, { face: 'laugh', text: 'Glimma, sehr erfreut! Ich singe den Steinen vor, dann werden Kristalle daraus. Je schiefer, desto bunter.' }, { face: 'smile', text: 'Klopf ruhig weiter, das ist nur mein Dach. Und mein Boden. Und mein Schrank.' }],
    talk: [['Pst, der Granit da drüben schläft. Der braucht seine zehntausend Jahre.', 'Ist oben eigentlich noch Himmel? Ich frage für einen Stein.', 'Deine Spitzhacke klingt in Fis. Sehr schick!'], ['Ich habe einen Amethyst nach dir benannt. Er ist ein bisschen krumm, aber sehr lieb.', 'Die Leuchtpilze flüstern, wenn sie glauben, dass ich schlafe.'], ['Früher war ich nur ein Splitter. Dann hat jemand gelacht, und ich bin aufgewacht.', 'Sag mal, wie schmeckt Sonne? Ich stelle sie mir vor wie Marmelade.'], ['Wenn du gehst, zähle ich deine Schritte. Bis zur Leiter sind es immer zu wenige.', 'Ich übe ein neues Lied. Es heißt „Der Mensch mit der Hacke“. Der Refrain ist sehr laut.'], ['Ich wollte immer wissen, wie es oben ist. Jetzt kommst du und bringst es mit.', 'Mein Herz ist aus Kristall. Seit du da bist, hat es einen Sprung. Einen guten!']],
    gift: { love: 'Iiiih, wie schön! Also iiih wie in: Ich quietsche vor Glück!', like: 'Oh, das passt genau zu meinen Haaren!', other: 'Ein Ding von oben! Das kommt ins Regal für Dinge von oben.' },
    rise: ['Du hast gar keine Angst vor dem Dunkeln! Hier, die lagen bei mir unterm Kissen.', 'Pass auf, ich singe dir die Steine weich. Danach geben sie doppelt so viel her!', 'Tadaa! Ein Herzkristall! Ich habe drei Wochen gesungen, damit er so leuchtet.', 'Weißt du was? Du bist mein Lieblingsstein. Und ich kenne wirklich viele Steine.'],
    power: 'Steinlied', powerText: 'lässt dich einen Tag lang im Stollen doppelt so viel abbauen', bless: 'Laaa lala LAAA! So, jetzt sind sie ganz weich. Schnell, bevor es aufhört zu klingen!', bye: 'Tschüss! Tschüss! Tschüss! … Das war das Echo. Nein, das war ich.', keepsake: 'heart_crystal',
  },
  nox: {
    name: 'Nox', title: 'Sternenfischer der Muschelbucht', area: 'beach', where: 'Muschelbucht', from: 20, to: 5, never: ['rain'], spots: [[9, 17], [20, 17], [14, 17]],
    hint: 'In klaren Nächten steht jemand am Strand der Muschelbucht und angelt. Aber nicht im Wasser.', omen: 'Am Strand hängt ein Stern an einer Angelschnur …', love: ['starstone', 'lanternfish', 'fish_soup'], like: ['shell', 'mackerel', 'bread', 'smoked_fish', 'silver', 'goldfish'],
    intro: [{ face: 'neutral', text: 'Pass auf, wo du hintrittst. Da liegt noch ein kleiner Stern.' }, { face: 'smile', text: 'Nox. Ich fische die heruntergefallenen aus dem Meer und werfe sie wieder hoch.' }, { face: 'laugh', text: 'Manchmal treffe ich den Mond. Er nimmt es mir nur ein bisschen übel.' }],
    talk: [['Geduld. Sterne beißen selten vor Mitternacht.', 'Der da oben links wackelt. Den habe ich gestern nicht fest genug geworfen.', 'Das Meer ist auch nur ein Himmel, der sich hingelegt hat.'], ['Ich bin seit neunhundert Jahren hier. Der Imbiss war früher besser.', 'Ben hat mich einmal gesehen. Er hat genickt, ich habe genickt. Ein gutes Gespräch.'], ['Eine Sternschnuppe ist eigentlich nur eine, die sich verlaufen hat.', 'Wenn du nachts den Fisch zuerst grüßt, beißt er lieber. Hat mir ein Fisch gesagt.'], ['Ich habe überlegt, dir einen Stern zu schenken. Aber wo soll der schlafen?', 'Mit dir ist die Nacht kürzer. Ich weiß noch nicht, ob ich das gut finde. Doch. Finde ich.'], ['Siehst du die zwei da oben, ganz nah beieinander? Die habe ich mit Absicht so geworfen.', 'Neunhundert Jahre habe ich allein geangelt. Ich habe nicht gemerkt, dass etwas fehlt. Bis du kamst.']],
    gift: { love: 'Das … das kenne ich von ganz oben. Danke. Wirklich.', like: 'Gut. Das hält die Nacht über warm.', other: 'Hm. Damit kann man bestimmt werfen. Ich mag es.' },
    rise: ['Du verscheuchst sie nicht. Das können wenige. Nimm das, es hing an meinem Haken.', 'Ich lege dir einen Funken an die Schnur. Damit beißen sie doppelt. Sag mir einfach Bescheid.', 'Eine kleine Sternenangel, für deine Farm. Falls mal einer bei dir landet.', 'Wenn du nach oben schaust: Der hellste ist ab heute deiner. Ich habe ihn extra poliert.'],
    power: 'Sternenköder', powerText: 'bringt dir einen Tag lang bei jedem Fang doppelt so viele Fische', bless: 'Halt still. So. Jetzt glitzert deine Schnur, das können sie nicht lassen.', bye: 'Bis zur nächsten klaren Nacht.', keepsake: 'star_rod',
  },
} as const satisfies Record<string, SpiritDef>;
export type SpiritId = keyof typeof SPIRITS;
export const SPIRIT_IDS = Object.keys(SPIRITS) as [SpiritId, ...SpiritId[]];
export const spiritDef = (id: SpiritId): SpiritDef => SPIRITS[id];
/** Stand mit einem Wesen. `until`: so lange wirkt der Segen. */
export interface SpiritBond { points: number; talk: number; gift: number; bless: number; until: number }
export type SpiritBonds = Partial<Record<SpiritId, SpiritBond>>;
export const SPIRIT_STAGES = [40, 110, 220, 360], SPIRIT_NAMES = ['Flüchtig gesehen', 'Neugierig', 'Vertraut', 'Verbunden', 'Seelenverwandt'];
export const SPIRIT_TALK = 10, SPIRIT_GIFT = { love: 26, like: 14, other: 5 } as const;
export const spiritStage = (b?: SpiritBond) => (b ? SPIRIT_STAGES.filter((p) => b.points >= p).length : 0);
export const spiritTaste = (id: SpiritId, ware: string): keyof typeof SPIRIT_GIFT => { const d = spiritDef(id), i = baseOf(ware) as ItemId; return d.love.includes(i) ? 'love' : d.like.includes(i) ? 'like' : 'other'; };
export const SPIRIT_REWARD: { coins?: number; gems?: number }[] = [{}, { coins: 150, gems: 1 }, { coins: 300, gems: 2 }, { gems: 3 }, { coins: 1500, gems: 8 }];
export const SPIRIT_FLOOR = 10, /** So viele Felder erreicht der Mondstaub */ DUST_FIELDS = 24, DUST_SHARE = 0.4;
/** Wie oft es Beute gibt: 1 ohne Segen, sonst 2, bei Seelenverwandten 3 */
export const spiritLuck = (bonds: SpiritBonds, id: SpiritId, now: number) => { const b = bonds[id]; return b && b.until > now ? (spiritStage(b) > 3 ? 3 : 2) : 1; };

export function spiritAwake(id: SpiritId, now: number): boolean {
  const d = spiritDef(id), { clock, dayIndex } = gameTime(now), w = weatherOf(dayIndex);
  if (d.never?.includes(w)) return false; if (d.also?.includes(w) || d.from === undefined) return true;
  return d.from < d.to! ? clock >= d.from && clock < d.to! : clock >= d.from || clock < d.to!;
}
/** Kachel, über der das Wesen gerade schwebt, oder null. In der Mine zählt die eigene Höhle. */
export function spiritSpot(id: SpiritId, now: number, mine: Pick<MineLife, 'day' | 'floor'> | null): Pt | null {
  if (!spiritAwake(id, now)) return null;
  const d = spiritDef(id), n = SPIRIT_IDS.indexOf(id), { clock, dayIndex } = gameTime(now);
  if (d.area === 'mine') {
    if (!mine || mine.floor !== SPIRIT_FLOOR) return null;
    const c = caveOf(caveCode(mine.day, mine.floor)), used = new Set(c.objects.map((o) => `${o.x},${o.y}`)), free = (x: number, y: number) => c.floor.has(`${x},${y}`) && !used.has(`${x},${y}`);
    // Nahe am Förderkorb, rundum frei, aber nicht direkt vor der Leiter
    const l = [...c.floor].map((k) => { const [x, y] = k.split(',').map(Number); return { x, y, d: Math.abs(x - c.start.x) + Math.abs(y - c.start.y) }; }).filter((p) => p.d >= 3 && free(p.x, p.y) && (free(p.x + 1, p.y) || free(p.x, p.y + 1))).sort((a, b) => a.d - b.d || a.x - b.x || a.y - b.y);
    return l.length ? { x: l[0].x, y: l[0].y } : null;
  }
  const area = d.area, night = d.from !== undefined && d.from > d.to! && clock < d.to! ? dayIndex - 1 : dayIndex, l = d.spots.filter(([x, y]) => !isBlocked(OCCS[area], x, y, area));
  if (!l.length) return null; const [x, y] = l[Math.floor(hash(night, n, 73) * l.length)]; return { x, y };
}
/** Was das Wesen heute erzählt. Mit jeder Stufe kommen neue Geschichten dazu. */
export function spiritTalk(id: SpiritId, stage: number, now: number, n: number): string { const l = spiritDef(id).talk.slice(0, stage + 1), own = l[l.length - 1], all = l.flat(); return n % 2 === 0 ? own[(gameTime(now).dayIndex + n / 2) % own.length] : all[Math.floor(hash(gameTime(now).dayIndex, n, id.length) * all.length)]; }
