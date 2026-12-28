import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DANCES, feastAt, feastPart, HEARTS, LOVE, loveOf, mateOf, nextScene, sceneNow, weddingOpen, whyNotCourt, whyNotPropose, chapterDone, storyOf, storyReady, checkPrice, moodOf, dayIndexOf, ITEM_IDS, AREAS, itemName, favorDef, favorOf, fill, greeting, heartsOf, isBirthday, NO_BOND, NPCS, openTopic, smallTalk, tasteOf, VOICES, type ItemId, type Line, type NpcId, type Patch, type Topic } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { send } from '../net/session';
import { get, now, set, useStore } from '../store';
import { AvatarView, Btn, Icon } from './bits';
import { heartNews } from './Scene';
import { DanceGame } from './Feast';

export const Hearts = ({ n }: { n: number }) => <span className="hearts many" role="img" aria-label={`${n} von ${HEARTS.length} Herzen`}>{HEARTS.map((_, i) => i + 1).map((i) => <Icon key={i} n={i <= n ? 'heart' : 'heart_empty'} />)}</span>;
type Say = Line & { note?: boolean };
type Mode = 'menu' | 'gift' | 'offer' | 'story' | 'bye' | 'court' | 'propose' | Topic;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let chatCount = 0;

/** Gespräch mit einer Person aus dem Dorf. Alle Folgen entscheidet der Server. */
export function Talk({ id }: { id: NpcId }) {
  const def = NPCS[id], voice = VOICES[id], state = useStore((s) => s.state!), bond = state.bonds[id] ?? NO_BOND, me = state.player.name;
  const [queue, setQueue] = useState<Say[]>([]), [shown, setShown] = useState(0), [mode, setMode] = useState<Mode>('menu'), [busy, setBusy] = useState(true), begun = useRef(false), [dancing, setDancing] = useState(false);
  const line = queue[0], typing = !!line && shown < line.text.length, last = queue.length === 1, choosing = !!line && !typing && last && !busy;
  const close = useCallback(() => set({ talk: null }), []);
  const say = useCallback((lines: Say[], next: Mode = 'menu') => { setQueue(lines); setShown(calm ? 999 : 0); setMode(next); if (lines[0] && !lines[0].note) emit('npcMood', { npc: id, face: lines[0].face, ms: 5000 }); }, [id]);
  /** Wartet irgendwo eine Szene mit dieser Person? */
  const invite = (): Say[] => { const s = get().state!, sc = nextScene(s, id); return sc ? [{ face: 'smile', note: true, text: `${sc.hint} (${AREAS[sc.area].name}, ${sc.from} bis ${sc.to} Uhr${sceneNow(sc, now()) ? ', also genau jetzt' : ''})` }] : []; };
  /** Neues Herz: Name der Freundschaft und Dankeschön als eigene Zeile. */
  const news = (p: Patch): Say[] => {
    const text = heartNews(p); if (!text) return [];
    sfx('heart'); return [{ face: 'laugh', note: true, text }, ...invite()];
  };
  useEffect(() => {
    if (begun.current) return;
    begun.current = true;
    const hello = greeting({ id, bond: get().state!.bonds[id], name: me, now: now(), player: get().state!.player }, (f) => favorDef(f)?.title ?? '');
    const first = get().state!.bonds[id]?.talkDay !== dayIndexOf(now());
    void send({ type: 'talk', npc: id }).then((p) => {
      if (!p) { close(); return; }
      const told = (p.arrived ?? []).flatMap((f): Say[] => { const d = favorDef(f)!; return [{ face: 'laugh', text: d.answer! }, { face: 'laugh', note: true, text: `Auftrag „${d.title}“ erledigt.` }]; });
      if (told.length) sfx('coin');
      const gift: Say[] = p.brought ? [{ face: 'smile', text: `Mit leeren Händen wollte ich nicht kommen: ${p.brought.qty} ${itemName(p.brought.item)}, für dich!` }] : [];
      setBusy(false); const help: Say[] = p.helped ? [LOVE[p.helped].help] : [], fresh = news(p); if (p.helped) sfx('coin');
      say([...hello, ...help, ...gift, ...told, ...fresh, ...(fresh.length || !first ? [] : invite())]);
    });
  });
  // Buchstabe für Buchstabe
  useEffect(() => { if (!typing) return; const t = setTimeout(() => setShown((n) => n + 1), /[.!?…]/.test(line.text[shown - 1] ?? '') ? 170 : 24); return () => clearTimeout(t); }, [typing, shown, line]);
  const next = useCallback(() => {
    if (!line || busy) return;
    if (typing) { setShown(line.text.length); return; }
    if (mode === 'bye' && last) { close(); return; }
    if (last) return;
    const rest = queue.slice(1); setQueue(rest); setShown(calm ? 999 : 0); sfx('click');
    if (!rest[0].note) emit('npcMood', { npc: id, face: rest[0].face, ms: 5000 });
  }, [line, busy, typing, mode, last, queue, id, close]);

  const today = dayIndexOf(now()), favor = favorOf(id, bond, state.inventory), goods = ITEM_IDS.filter((c) => state.inventory[c] > 0);
  const herd = Object.values(state.animals), due = herd.filter((a) => a.well <= now()), price = checkPrice(due.length, heartsOf(bond.points));
  /** Emmas Befund, gelesen aus dem echten Zustand der Tiere. */
  const health = (): Say[] => {
    const l = herd.map((a) => ({ a, m: moodOf(a, now()) })), names = (x: typeof l) => { const n = x.slice(0, 3).map((e) => e.a.name), more = x.length - n.length; return more > 0 ? `${n.join(', ')} und ${more} weitere` : n.length > 1 ? `${n.slice(0, -1).join(', ')} und ${n[n.length - 1]}` : n[0]; };
    const hungry = l.filter((e) => e.m.food < 0.25), rough = l.filter((e) => e.m.care < 0.25), well = l.filter((e) => e.a.well > now()), out: Say[] = [];
    if (hungry.length) out.push({ face: 'sad', text: `${names(hungry)} ${hungry.length > 1 ? 'haben' : 'hat'} Hunger. Das ist nicht schlimm, aber eine Portion Futter wäre schön.` });
    if (rough.length) out.push({ face: 'neutral', text: `${names(rough)} ${rough.length > 1 ? 'sehen' : 'sieht'} etwas zerzaust aus. Einmal striegeln, oder ich untersuche alle.` });
    if (!out.length) out.push({ face: 'laugh', text: `${names(l)}: ${l.length > 1 ? 'alle' : ''} satt, sauber und zufrieden. So sehe ich das gern!`.replace(':  ', ': ') });
    if (well.length && well.length === l.length) out.push({ face: 'smile', text: 'Meine Untersuchung wirkt noch. Ums Striegeln musst du dich gerade nicht kümmern.' });
    return out;
  };
  const v = storyOf(state.player), tale = v?.step.npc === id ? v : null, able = !!tale && storyReady(tale.step, state);
  /** Ein Schritt der Geschichte ist geschafft. Danach erzählt die Person weiter. */
  const tell = () => run(async () => {
    if (!tale) return; const p = await send({ type: 'story', step: tale.step.id, npc: id }); if (!p) { setMode('menu'); return; }
    const end = !!p.player && chapterDone(p.player, tale.chapter), r = tale.chapter.reward; happy(); sfx(end ? 'level' : 'heart');
    say([...tale.step.done.map((l) => fill(l, me)), ...(end ? [{ face: 'laugh' as const, note: true, text: `Kapitel ${tale.chapter.no} geschafft: ${tale.chapter.title}! Du bekommst ${r.coins} Münzen und ${r.gems} Sonnentaler, und das ganze Dorf hat dich ein Stück lieber.` }] : []), ...news(p)]);
  });
  const fair = feastAt(now()), ball = fair?.def.kind === 'dance' && fair.def.area === get().area, step = feastPart(state.player, fair?.key ?? '');
  /** Nach dem Tanz: Sterne, Lob und Freundschaft */
  const bow = (stars: number) => { setDancing(false); void run(async () => { const p = await send({ type: 'feastDance', npc: id, stars }); if (!p) { setMode('menu'); return; } happy(); sfx(stars > 2 ? 'level' : 'heart'); say([{ face: 'laugh', text: [`Puh! Meine Zehen leben noch. Das üben wir, ${me}.`, `Das hat Spaß gemacht, ${me}!`, `Wie auf Wolken! Alle haben uns zugeschaut, ${me}.`][stars - 1] }, { face: 'laugh', note: true, text: `${stars} von 3 Sternen für euren Tanz.` }, ...news(p)]); }); };
  const run = async (f: () => Promise<void>) => { setBusy(true); await f(); setBusy(false); };
  const happy = () => emit('mood', { face: 'laugh', ms: 2500 });
  const give = (item: ItemId) => run(async () => {
    const taste = tasteOf(id, item), party = isBirthday(id, now()), p = await send({ type: 'gift', npc: id, item });
    if (!p) { setMode('menu'); return; }
    happy(); sfx('coin'); say([fill(voice.gift[taste], me, itemName(item)), ...(party ? [fill(voice.gift.birthday, me)] : []), ...news(p)]);
  });
  const choices = useMemo((): [string, () => void, string?][] => {
    const later: [string, () => void] = ['Zurück', () => setMode('menu')];
    if (typeof mode === 'object') return mode.options.map((o, i) => [o.text, () => void run(async () => { const p = await send({ type: 'answer', npc: id, topic: mode.id, option: i }); if (p) { happy(); say([fill(o.reply, me), ...news(p)]); } else setMode('menu'); })]);
    if (mode === 'offer' && favor) return [['Mache ich gern!', () => void run(async () => { if (await send({ type: 'favor', npc: id, favor: favor.def.id, step: 'accept' })) { happy(); say([{ face: 'smile', text: favor.def.remind }]); } else setMode('menu'); }), 'favor'], ['Ein anderes Mal.', () => say([{ face: 'neutral', text: 'Kein Problem. Das Angebot steht.' }])]];
    if (mode === 'gift') return [later];
    if (mode === 'court' || mode === 'propose') return [[mode === 'court' ? `Ich hab dich lieb, ${def.name}.` : `Willst du mich heiraten, ${def.name}?`, () => void run(async () => { const p = await send({ type: mode, npc: id }); if (!p) { setMode('menu'); return; } happy(); sfx('level'); say([...(mode === 'court' ? LOVE[id].yes : LOVE[id].promise).map((l) => fill(l, me)), { face: 'laugh', note: true, text: mode === 'court' ? `${def.name} und du seid jetzt ein Paar! Gemeinsam könnt ihr 10 Herzen erreichen.` : 'Ihr seid verlobt! In zwei Tagen ist der Dorfplatz für eure Hochzeit geschmückt. Du bekommst Post.' }, ...news(p)]); }), 'heart'], ['Ach, nichts …', () => setMode('menu')]];
    if (mode === 'story' && tale) { const { items, coins } = tale.step, pay = [...(coins ? [`${coins} Münzen`] : []), ...Object.entries(items ?? {}).map(([i, n]) => `${n} ${itemName(i)}`)].join(' und '); return [...(able ? [[`Hier: ${pay}`, () => void tell(), 'story'] as [string, () => void, string]] : []), [able ? 'Später.' : `Ich besorge es: ${pay}`, () => setMode('menu')]]; }
    const out: [string, () => void, string?][] = [];
    if (tale) out.push([tale.step.open!, () => { if (tale.step.ask) say(tale.step.ask.map((l) => fill(l, me)), 'story'); else void tell(); }, 'story']);
    if (favor?.state === 'ready') out.push([`Hier: ${Object.entries(favor.def.items!).map(([i, n]) => `${n} ${itemName(i)}`).join(' und ')}`, () => void run(async () => { const p = await send({ type: 'favor', npc: id, favor: favor.def.id, step: 'deliver' }); if (p) { happy(); sfx('coin'); say([{ face: 'laugh', text: favor.def.thanks }, ...news(p)]); } }), 'favor_ready']);
    if (favor?.state === 'offer') out.push([voice.offer, () => say([{ face: 'smile', text: favor.def.ask }], 'offer'), 'favor']);
    if (favor?.state === 'active') out.push(['Worum ging es noch mal?', () => say([{ face: 'smile', text: favor.def.remind }]), 'tasks']);
    if (id === 'emma' && herd.length) {
      out.push(['Wie geht es meinen Tieren?', () => say(health()), 'heart']);
      if (due.length) out.push([`Untersuche sie bitte (${price} Münzen)`, () => void run(async () => { const p = await send({ type: 'checkup', npc: 'emma' }); if (p) { happy(); sfx('heart'); say([{ face: 'smile', text: due.length > 1 ? 'Einmal alle der Reihe nach! Ohren, Hufe, Schnäbel ... wunderbar.' : `Dann schauen wir mal, ${due[0].name}. Ohren gut, Augen gut, Laune hervorragend.` }, { face: 'laugh', note: true, text: 'Rundum gesund! 48 Stunden lang bleiben die untersuchten Tiere gepflegt, ganz ohne Striegeln.' }]); } }), 'vet']);
    }
    if (ball && !step.danced.includes(id) && step.danced.length < DANCES) out.push([`Tanzt du mit mir, ${def.name}?`, () => void run(async () => { if (await send({ type: 'feastDance', npc: id })) { happy(); setDancing(true); } }), 'feast']);
    if (id === 'oskar') out.push(['Werkzeuge verbessern', () => { close(); set({ panel: 'smithy' }); }, 'anvil']);
    if (!whyNotCourt(state, id)) out.push(['Den Blumenstrauß überreichen', () => say([{ face: 'surprised', note: true, text: `Du hältst ${def.name} den Strauß hin. Dein Herz klopft bis zum Hals.` }], 'court'), 'bouquet']);
    if (!whyNotPropose(state, id)) out.push(['Um die Hand anhalten', () => say([{ face: 'surprised', note: true, text: `Du gehst auf die Knie und öffnest das kleine Kästchen. ${def.name} hält den Atem an.` }], 'propose'), 'ring']);
    if (weddingOpen(state, now())) out.push(['Auf zur Hochzeit!', () => { close(); emit('visit', id); }, 'ring']);
    out.push(['Plaudern', () => { const t = openTopic(id, bond); if (t) say(t.lines.map((l) => fill(l, me)), t); else say([smallTalk({ id, bond, name: me, now: now() }, chatCount++, state.player)]); }, 'talk']);
    out.push(['Etwas schenken', () => { if (bond.giftDay === today) say([fill(voice.gift.full, me)]); else setMode('gift'); }, 'gift'], ['Auf Wiedersehen', () => say([fill(voice.bye, me)], 'bye')]);
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, tale?.step.id, able, favor?.def.id, favor?.state, bond, state.inventory, state.animals, state.player.life.love, state.player.life.feast, ball, today]);

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { close(); return; }
      if (dancing || e.repeat) return;
      const n = Number(e.key);
      if (choosing && mode !== 'bye' && n >= 1 && n <= choices.length) { choices[n - 1][1](); return; }
      if ((e.key === ' ' || e.key === 'Enter' || e.key === 'e') && !(document.activeElement instanceof HTMLButtonElement)) { e.preventDefault(); next(); }
    };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  });
  const small = innerWidth < 820;
  if (dancing) return <DanceGame npc={id} onDone={bow} />;
  return (
    <div className="talk" onPointerDown={(e) => { if (e.target === e.currentTarget) next(); }}>
      <section className="panel talkbox" role="dialog" aria-label={`Gespräch mit ${def.name}`}>
        <div className="portrait"><div className="frame"><AvatarView avatar={def.look} face={line?.face ?? def.look.face} crop="head" scale={small ? 2 : 3} /></div></div>
        <div className="speech">
          <header><h2>{def.name}</h2><small>{mateOf(state.player) === id ? 'Mit dir verheiratet' : loveOf(state.player)?.npc === id ? (loveOf(state.player)!.stage === 'engaged' ? 'Mit dir verlobt' : 'Dein Lieblingsmensch') : def.job}</small><Hearts n={heartsOf(bond.points)} /></header>
          <p className={`said ${line?.note ? 'note' : ''}`} onClick={next}>{line?.note && <Icon n="heart" s={48} />}<span aria-live="polite" aria-label={line?.text}>{line?.text.slice(0, shown)}<span className="rest">{line?.text.slice(shown)}</span></span></p>
          {choosing && mode === 'gift' && <div className="grid">{goods.length ? goods.map((c) => <button key={c} type="button" className="slot" title={`${itemName(c)} schenken`} aria-label={`${itemName(c)} schenken`} onClick={() => void give(c)}><Icon n={c} s={48} /><i className="qty">{state.inventory[c]}</i></button>) : <p className="empty">Du hast gerade nichts zum Verschenken dabei.</p>}</div>}
          {choosing && mode !== 'bye' ? <div className="choices">{choices.map(([label, go, icon], i) => <Btn key={label} onClick={go} color={icon?.startsWith('favor') || icon === 'story' ? 'green' : 'wood'}>{icon && <Icon n={icon} />}{i + 1}. {label}</Btn>)}</div>
            : line && !typing && !busy && <Btn className="more" onClick={next}>{mode === 'bye' && last ? 'Weitergehen' : 'Weiter'}</Btn>}
        </div>
        <button type="button" className="x" aria-label="Gespräch beenden" onClick={() => { sfx('click'); close(); }}><Icon n="close" /></button>
      </section>
    </div>
  );
}
