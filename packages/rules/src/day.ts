import { ACHIEVEMENTS, ELVES, FEASTS } from '@fc/content';
import { animalsNight } from './animals';
import { dateOf, feastOn } from './calendar';
import { atLeast, count, earn, emit, mail, maxEnergy, maxHealth, note, type Ctx } from './core';
import { elvesMorning } from './elves';
import { growNight, waterMorning } from './farm';
import { familyNight } from './family';
import { feastNow } from './feast';
import { forageOf } from './land';
import { hearts, socialNight } from './social';
import { townNight } from './town';
import { rollWeather } from './weather';
import { buildNight, sellNight } from './work';

/** Schlafen: erst rechnet der alte Tag ab, dann beginnt der neue. */
export function sleep(c: Ctx, collapsed: boolean) {
  const { s } = c, notes: string[] = [], late = s.clock.minute; if (s.player.hook) s.player.hook = null; s.mine.level = 0;
  const { earned, sold } = sellNight(c); growNight(c, notes); animalsNight(c, notes); buildNight(c, notes); townNight(c, notes);
  const left = new Set(forageOf({ ...s, clock: { ...s.clock, dayIndex: s.clock.dayIndex + 1 }, world: { ...s.world, taken: [] } }).map((f) => `${f.x},${f.y}`)); s.world.taken = s.world.taken.filter((k) => left.has(k));
  s.clock = { dayIndex: s.clock.dayIndex + 1, weather: s.clock.tomorrow, tomorrow: rollWeather(s.clock.dayIndex + 2, c.random), minute: 0, rolls: 0 }; waterMorning(s); elvesMorning(c, notes);
  const rest = collapsed ? 0.5 : late > 1080 ? 0.75 + ((1200 - late) / 120) * 0.25 : 1; s.player.energy = Math.round(maxEnergy(s) * rest); s.player.health = maxHealth(s); if (s.farm.buildings.haus === 1 && s.player.water < 1) s.player.water = 0;
  if (collapsed) { const lost = Math.min(500, Math.floor(s.wallet.coins * 0.08)); s.wallet.coins -= lost; notes.push(lost ? `Du bist umgekippt. Jemand hat dich heimgebracht, ${lost} Münzen fehlen.` : 'Du bist umgekippt. Jemand hat dich heimgebracht.'); }
  s.player.luck = Math.floor(c.random() * 4) - 1; s.mine.seed = Math.floor(c.random() * 2 ** 31); s.mine.gone = []; s.mine.hurt = {}; for (const k of Object.keys(s.stats.counts)) if (k.startsWith('kauf:') || k.startsWith('kost:')) delete s.stats.counts[k];
  socialNight(c, notes); familyNight(c, notes); letters(c); atLeast(c, 'tage', s.clock.dayIndex); const f = feastNow(s); if (f) notes.push(`Heute: ${FEASTS.find((x) => x.id === f.id)!.name}! ${f.text}`); emit(c, { type: 'dayStarted', dayIndex: s.clock.dayIndex, weather: s.clock.weather, earned, sold, notes });
}
/** Briefe, die an bestimmten Tagen oder nach Ereignissen kommen */
function letters(c: Ctx) {
  const { s } = c, day = s.clock.dayIndex, d = dateOf(day), post = (id: string, when: boolean, from: string, title: string, text: string, items: [string, number][] = [], coins = 0) => { if (when && !s.world.flags.includes(`brief:${id}`)) { s.world.flags.push(`brief:${id}`); mail(s, { id, from, title, text, items: items.map(([i, n]) => ({ id: i, q: 0, n })), coins }); } };
  post('henk', day >= 1, 'Henk Harmsen', 'Deine Angel', 'Im Schuppen hängt noch eine Angel. Gehört jetzt dir. Komm an den Steg, wenn du wissen willst, wie man lügt. Und angelt. Hier sind Köder.', [['angelkoeder', 10]]); post('tarek', day >= 2, 'Tarek Aydın', 'Jemand sucht ein Zuhause', 'Bei mir warten ein Hund und eine Katze auf einen Hof. Ich habe beide dreimal untersucht. Komm in der Praxis vorbei, wenn du Platz hast. Es kostet nichts.');
  post('egon', day >= 4, 'Egon Grube', 'Es rumst', 'Das Sprengpulver ist da. Ines hat die Ladung gelegt. Komm zum Felssturz nördlich von deinem Hof und bring Kraft mit. Danach ist die Mine offen. Ein Holzschwert hast du ja.'); post('adele', day >= 6, 'Adele Winterstein, Bürgermeisterin', 'Tage seit dem letzten Fortschritt: 7.306', 'Die Haselbrücke muss wieder stehen. 150 Holz, 80 Stein, 10 Kupferbarren und 6.000 Münzen. Bring das Material ins Rathaus, auch in kleinen Portionen. Jaro baut.');
  post('elfenliste', day >= 3, 'mit Buntstift geschrieben', 'Pssst! Eine Liste', `Wir sind ${ELVES.length}, und wir wohnen hier länger als die Häuser. Weil du nett zum Unkraut bist, darfst du uns suchen. Damit es gerecht zugeht, liegt eine Liste bei, mit einem Hinweis für jeden von uns.\n\nManche sitzen einfach da. Manche kommen erst abends, bei Regen oder wenn du etwas mitbringst. Und wenn du nur ein Glitzern siehst: hinfassen!\n\nWen du findest, den darfst du um Hilfe auf dem Hof bitten. Zum Üben: ${ELVES[0]!.hint}\n\nUnterschrieben: Niemand`); post('ofen', day >= 5, 'Ines Falk', 'Ofen', 'Zum Schmelzen brauchst du einen Ofen. 25 Stein, 10 Kupfererz. Bau ihn über dein Werkbuch. Hält.', [['kupfererz', 10]]); post('lior', day >= 9, 'Egon Grube', 'Frage', 'Bist du nachts am Marktplatz gewesen? Meine Schachfiguren stehen morgens anders. Und der Sockel … ach, vergiss es. Falls du hingehst: Nimm Lampenöl mit, da ist es finster.');
  post('junalos', s.world.flags.includes('moorpfad'), 'Jaro Lindner', 'Danke', 'Der Moorpfad fängt hinter dem Bergsee an. Bleib auf den Brettern. Und sag ihr … nein. Steht ja im Brief.'); post('valentin', s.world.done.includes('hafen'), 'Valentin Roth', 'Ein Auftritt!', 'Die Fähre, die Möwen, der Applaus! Gut, es war nur Henk, der gehustet hat. Ich wohne hinter der Bühne. Komm vorbei, wir kleiden dich neu ein.'); post('stadt', s.world.done.includes('stadtrecht'), 'Adele Winterstein, Bürgermeisterin der STADT', 'Tage seit dem letzten Fortschritt: 0', 'Auf dem Schild steht wieder der ganze Name. Ich habe die Tafel abgehängt. Dann habe ich sie wieder aufgehängt, falls uns noch etwas einfällt. Danke. Das sage ich nicht oft, also heb es auf.', [['mondbarren', 3]], 10000);
  for (const [n, item, name] of [['rosalie', 'erdbeermarmelade', 'Rosalie Brandt'], ['gustav', 'brot', 'Gustav Brandt'], ['traudl', 'linsensuppe', 'Traudl Roth'], ['henk', 'raeucherfisch', 'Henk Harmsen'], ['adele', 'kaffee', 'Adele Winterstein'], ['egon', 'eisenbarren', 'Egon Grube']] as const) if (hearts(s, n) >= 6) post(`gruss-${n}`, true, name, 'Für dich', { rosalie: 'Ich hab ein Glas versteckt und es wiedergefunden. Du sollst es haben.', gustav: 'War übrig.', traudl: 'Du siehst dünn aus. Iss!', henk: 'Der war so groß, der passte in keinen Brief. Das hier ist die Flosse.', adele: 'Zur Stärkung. Es gibt zu tun.', egon: 'Lag im Weg.' }[n], [[item, 1]]);
  if (d.season !== 'fruehling' && d.day === 1) post(`jahreszeit-${d.year}-${d.season}`, true, 'Rosalie Brandt', 'Neue Jahreszeit', { sommer: 'Der Sommer ist da! Tomaten, Gurken und Weizen liegen im Regal. Und denk ans Gießen, bitte, auch an dich selbst.', herbst: 'Es wird bunt! Rote Bete, Auberginen und bald Kürbisse. Das Saatgut habe ich nach Farben sortiert. Gustav sagt: nach Geschmack.', winter: 'Der Boden schläft fast. Mit etwas Erfahrung wachsen Winterrettich und Grünkohl. Sonst: Mine, Fische, Freunde. In der Reihenfolge, die dir passt.' }[d.season]);
}
/** Belohnt erreichte Erfolge. Läuft nach jedem Befehl. */
export function achievements(c: Ctx) { const { stats } = c.s; for (const a of ACHIEVEMENTS) if (!stats.done.includes(a.id) && (stats.counts[a.stat] ?? 0) >= a.goal) { stats.done.push(a.id); earn(c, a.coins); emit(c, { type: 'achievement', id: a.id }); } }
export { count, feastOn, note };
