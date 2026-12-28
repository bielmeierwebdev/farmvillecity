import { hash } from './config';
import type { Counters, Player, StatKey } from './state';
import { festAt } from './fests';
import { realDay, realWeek } from './time';

export interface QuestDef { id: string; title: string; text: string; stat: StatKey; goal: number; coins?: number; gems?: number; marks?: number; xp: number }
/** Einstieg: wird der Reihe nach freigeschaltet, je drei gleichzeitig. */
export const STORY_QUESTS: QuestDef[] = [
  { id: 's_till', title: 'Dein erstes Feld', text: 'Such dir einen Platz aus und lege mit der Hacke 4 Felder an.', stat: 'till', goal: 4, coins: 40, xp: 10 },
  { id: 's_plant', title: 'Die erste Saat', text: 'Wähle das Saatgut und säe 4 Pflanzen.', stat: 'plant', goal: 4, coins: 20, xp: 5 },
  { id: 's_water', title: 'Durstige Keime', text: 'Gieße 4 Felder. Nasse Pflanzen wachsen doppelt so schnell.', stat: 'water', goal: 4, coins: 20, xp: 5 },
  { id: 's_harvest', title: 'Erntezeit', text: 'Ernte 6 reife Pflanzen.', stat: 'harvest', goal: 6, coins: 40, xp: 10 },
  { id: 's_sell', title: 'Ab in den Hofladen', text: 'Verkaufe 8 Waren im Hofladen.', stat: 'sell', goal: 8, coins: 30, xp: 10 },
  { id: 's_furnish', title: 'Vier Wände', text: 'Geh in dein Haus und stelle 3 neue Möbel auf.', stat: 'furnish', goal: 3, coins: 60, xp: 15 },
  { id: 's_meet', title: 'Gute Nachbarschaft', text: 'Folge dem Weg nach Süden ins Dorf und lerne 3 Leute kennen.', stat: 'meet', goal: 3, coins: 50, xp: 15 },
  { id: 's_play', title: 'Neugierige Nase', text: 'Klicke unterwegs auf Bäume, Brunnen und alles, was dir auffällt. Probiere 8 Dinge aus.', stat: 'play', goal: 8, coins: 50, xp: 15 },
  { id: 's_clear', title: 'Wilde Ecken', text: 'Im Dorf, im Wald und auf neuem Land liegen Äste, Steine und Unkraut. Räume 10 Stellen frei, das richtige Werkzeug hast du dabei.', stat: 'clear', goal: 10, coins: 60, xp: 15 },
  { id: 's_place', title: 'Ein Zuhause', text: 'In deinem Lager wartet eine ganze Ausstattung. Stelle beim Gestalten 5 Dinge auf.', stat: 'place', goal: 5, gems: 3, xp: 15 },
  { id: 's_photo', title: 'Bitte lächeln!', text: 'Mach mit dem Smartphone ein Foto deiner Farm.', stat: 'photo', goal: 1, gems: 2, xp: 10 },
  { id: 's_gift', title: 'Kleine Freude', text: 'Verschenke im Dorf 3 Dinge aus deiner Ernte.', stat: 'gift', goal: 3, coins: 60, xp: 15 },
  { id: 's_favor', title: 'Auf dich ist Verlass', text: 'Erledige 5 Aufträge für die Leute im Dorf.', stat: 'favor', goal: 5, gems: 4, xp: 40 },
  { id: 's_harvest2', title: 'Fleißige Hände', text: 'Ernte insgesamt 60 Pflanzen.', stat: 'harvest', goal: 60, coins: 200, gems: 3, xp: 40 },
  { id: 's_earned', title: 'Guter Ruf', text: 'Verdiene insgesamt 1000 Münzen im Hofladen.', stat: 'earned', goal: 1000, gems: 5, xp: 60 },
  { id: 's_animal', title: 'Tierisch gut', text: 'Stelle ab Stufe 2 einen Hühnerstall auf und kaufe 2 Tiere.', stat: 'animal', goal: 2, coins: 100, xp: 20 },
  { id: 's_collect', title: 'Frisch aus dem Nest', text: 'Sammle 10-mal ein, was deine Tiere dir geben.', stat: 'collect', goal: 10, coins: 120, xp: 25 },
  { id: 's_craft', title: 'Handarbeit', text: 'Stelle in deinen Betrieben 8 Waren her.', stat: 'craft', goal: 8, coins: 150, gems: 2, xp: 35 },
  { id: 's_trade', title: 'Handel und Wandel', text: 'Öffne im Smartphone den Marktplatz. Kaufe bei den Leuten im Dorf oder verkaufe ihnen etwas, insgesamt 3-mal.', stat: 'trade', goal: 3, gems: 4, xp: 40 },
  { id: 's_gather', title: 'In den Wald', text: 'Geh im Dorf nach Westen in den Flüsterwald und sammle 6-mal etwas.', stat: 'gather', goal: 6, coins: 80, xp: 20 },
  { id: 's_chop', title: 'Holz vor der Hütte', text: 'Nimm draußen die Axt aus der Leiste und fälle 5 Bäume. Nach drei Tagen sind sie nachgewachsen.', stat: 'chop', goal: 5, coins: 80, xp: 20 },
  { id: 's_spray', title: 'Von selbst gegossen', text: 'Lass bei Oskar in der Schmiede einen Sprenger bauen und stell ihn beim Gestalten zwischen deine Felder.', stat: 'spray', goal: 1, coins: 60, xp: 25 },
  { id: 's_tool', title: 'Heißes Eisen', text: 'Lass bei Oskar in der Schmiede ein Werkzeug verbessern.', stat: 'tool', goal: 1, gems: 2, xp: 25 },
  { id: 's_fish', title: 'Bens Angel', text: 'Ben im Dorf leiht dir eine Angel. Fange 3 Fische, im Spiegelsee, am Dorfsteg oder im Teich auf deiner Farm.', stat: 'fish', goal: 3, coins: 100, gems: 1, xp: 25 },
  { id: 's_fest', title: 'Mitten im Trubel', text: 'Schaffe 2 Festaufgaben. Die Festwiese liegt südlich vom Dorf.', stat: 'fest', goal: 2, gems: 3, xp: 30 },
];
const DAILY_POOL: QuestDef[] = [
  { id: 'd_harvest', title: 'Tagesernte', text: 'Ernte heute 12 Pflanzen.', stat: 'harvest', goal: 12, coins: 50, xp: 15 },
  { id: 'd_water', title: 'Gießdienst', text: 'Gieße heute 12 Felder.', stat: 'water', goal: 12, coins: 40, xp: 12 },
  { id: 'd_plant', title: 'Fleißig säen', text: 'Säe heute 12 Pflanzen.', stat: 'plant', goal: 12, coins: 40, xp: 12 },
  { id: 'd_sell', title: 'Markttag', text: 'Verkaufe heute 20 Waren.', stat: 'sell', goal: 20, coins: 60, xp: 15 },
  { id: 'd_place', title: 'Frischer Wind', text: 'Stelle heute 2 Dekorationen auf.', stat: 'place', goal: 2, coins: 30, xp: 10 },
  { id: 'd_photo', title: 'Schnappschuss', text: 'Mach heute ein Foto.', stat: 'photo', goal: 1, gems: 1, xp: 8 },
  { id: 'd_gather', title: 'Waldspaziergang', text: 'Sammle heute 5-mal etwas in den Gebieten rund ums Dorf.', stat: 'gather', goal: 5, coins: 50, xp: 14 },
  { id: 'd_play', title: 'Mal schauen', text: 'Probiere heute 8 Dinge aus, die du unterwegs findest.', stat: 'play', goal: 8, coins: 40, xp: 12 },
  { id: 'd_fish', title: 'Fisch auf den Tisch', text: 'Fange heute 3 Fische.', stat: 'fish', goal: 3, coins: 60, xp: 15 },
];
const WEEKLY_POOL: QuestDef[] = [
  { id: 'w_harvest', title: 'Große Ernte', text: 'Ernte diese Woche 80 Pflanzen.', stat: 'harvest', goal: 80, coins: 250, gems: 2, xp: 60 },
  { id: 'w_water', title: 'Regentage', text: 'Gieße diese Woche 60 Felder.', stat: 'water', goal: 60, coins: 200, gems: 2, xp: 50 },
  { id: 'w_gather', title: 'Unterwegs im Tal', text: 'Sammle diese Woche 25-mal etwas in Wald, Obstplantage, Steinbruch oder am Strand.', stat: 'gather', goal: 25, coins: 250, gems: 2, xp: 60 },
  { id: 'w_fish', title: 'Anglerwoche', text: 'Fange diese Woche 12 Fische.', stat: 'fish', goal: 12, coins: 250, gems: 2, xp: 60 },
  { id: 'w_earned', title: 'Volle Kasse', text: 'Verdiene diese Woche 1500 Münzen im Hofladen.', stat: 'earned', goal: 1500, coins: 200, gems: 3, xp: 60 },
  { id: 'w_place', title: 'Verschönerung', text: 'Stelle diese Woche 8 Dekorationen auf.', stat: 'place', goal: 8, coins: 200, gems: 2, xp: 45 },
  { id: 'w_gift', title: 'Dorfliebling', text: 'Verschenke diese Woche im Dorf 6 Dinge.', stat: 'gift', goal: 6, coins: 200, gems: 2, xp: 50 },
];
export const weeklyQuests = (week: number): QuestDef[] => WEEKLY_POOL.map((q, i) => ({ q, r: hash(week, i, 6) })).sort((a, b) => a.r - b.r).slice(0, 3).map((e) => e.q);
export function dailyQuests(day: number): QuestDef[] {
  return DAILY_POOL.map((q, i) => ({ q, r: hash(day, i, 5) })).sort((a, b) => a.r - b.r).slice(0, 3).map((e) => e.q);
}
export type QuestKind = 'story' | 'daily' | 'week' | 'fest';
export interface QuestView { def: QuestDef; count: number; done: boolean; claimed: boolean; kind: QuestKind }
export function activeQuests(p: Player, now: number): QuestView[] {
  const view = (kind: QuestKind, def: QuestDef, c: Counters, claimed: string[]): QuestView => {
    const count = Math.min(def.goal, c[def.stat] ?? 0);
    return { def, count, done: count >= def.goal, claimed: claimed.includes(def.id), kind };
  };
  const day = realDay(now), daily = p.daily.day === day ? p.daily : { counts: {}, claimed: [] }, week = realWeek(now), w = p.life.week.week === week ? p.life.week : { counts: {}, claimed: [] }, fest = festAt(now), f = p.life.fest.key === fest?.key ? p.life.fest : { counts: {}, claimed: [] };
  return [
    ...STORY_QUESTS.filter((q) => !p.claimed.includes(q.id)).slice(0, 3).map((q) => view('story', q, p.stats, p.claimed)),
    ...dailyQuests(day).map((q) => view('daily', q, daily.counts, daily.claimed)),
    ...weeklyQuests(week).map((q) => view('week', q, w.counts, w.claimed)),
    ...(fest?.def.tasks ?? []).map((q) => view('fest', q, f.counts, f.claimed)),
  ];
}
