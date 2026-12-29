import { useState } from 'react';
import { baseOf, CRACK_PRICE, dayIndexOf, FISH_IDS, isInner, itemDef, itemName, NPCS, npcAt, mateOf, placeIn, PLACES, waresAt } from '@fl/shared';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { get, now, set, useStore } from '../store';
import { Btn, Icon, Window } from './bits';
import { Pets } from './Family';
import { Donations } from './Museum';

const HELLO: Partial<Record<string, string>> = { bakery: 'Es duftet nach Butter und frischem Brot.', inn: 'Auf der Tafel stehen die Gerichte von heute.', fisher_hut: 'Zwischen Netzen und Bojen köchelt etwas auf dem Herd.', smithy: 'Es riecht nach Kohle und heißem Eisen.', workshop: 'Überall liegen Späne.', nursery: 'Hier wächst es sogar aus den Schubladen.', lab: 'Etwas blubbert. Etwas anderes antwortet.', vet: 'Ein Pfleglings-Ohr zuckt unter einer Decke.', beach_hut: 'Man hört das Meer durch die Bretter.', museum: 'Es riecht nach Bohnerwachs und großen Entdeckungen.', post: 'Pakete bis unter die Decke.', townhall: 'Die Uhr tickt sehr ordentlich.' };
/** Was man an diesem Tresen außer Einkaufen noch tun kann */
const MORE: Partial<Record<string, [string, Partial<ReturnType<typeof useStore.getState>>][]>> = { smithy: [['Werkzeug und Sprenger', { panel: 'smithy' }]], nursery: [['Samen und Setzlinge', { panel: 'shop', shopTab: 'seeds' }]], townhall: [['Dorfkalender', { panel: null, phone: 'calendar' }]], post: [['Beim Talversand bestellen', { panel: null, phone: 'shop' }]], workshop: [['Haus und Land ausbauen', { panel: null, phone: 'estate' }]] };
/** Quirin knackt Knollensteine. Was drin ist, weiß vorher niemand. */
function Crack() {
  const n = useStore((s) => s.state!.inventory.geode ?? 0), coins = useStore((s) => s.state!.player.coins), [busy, setBusy] = useState(false), [got, setGot] = useState<string | null>(null);
  const go = async () => { setBusy(true); const before = { ...get().state!.inventory }; if (await act({ type: 'crack' })) { sfx('clang'); const now = get().state!.inventory, i = Object.keys(now).find((k) => k !== 'geode' && (now[k] ?? 0) > (before[k] ?? 0)) ?? null; setGot(i); setTimeout(() => sfx('coin'), 220); } setBusy(false); };
  return <div className="crack"><Icon n={got ?? 'geode'} s={72} /><div><b>{got ? `${itemName(got)}!` : 'Knollensteine knacken'}</b><p>{got ? itemDef(baseOf(got)).text : n ? 'Quirin setzt die Schutzbrille auf und hebt den kleinsten Hammer.' : 'Bring Knollensteine aus dem Alten Stollen mit. Drinnen steckt immer etwas.'}</p></div><Btn color="green" disabled={busy || !n || coins < CRACK_PRICE} onClick={() => void go()}>Knacken ({n} da) für {CRACK_PRICE}<Icon n="coin" /></Btn></div>;
}
/** Einkaufen am Tresen eines Dorfhauses */
export function Counter({ onClose }: { onClose: () => void }) {
  const area = useStore((s) => s.area), p = useStore((s) => s.state!.player), farm = useStore((s) => s.state!.objects), [busy, setBusy] = useState(false); if (!isInner(area)) return null;
  const place = placeIn(area), { name, npc } = PLACES[place], here = npcAt(npc, now(), farm, mateOf(p) === npc).area === area, wares = waresAt(place, dayIndexOf(now()));
  const buy = async (item: string, qty: number) => { setBusy(true); if (await act({ type: 'counter', place, item, qty })) sfx('coin'); setBusy(false); };
  return (
    <Window title={name} icon="home" onClose={onClose}>
      <p>{HELLO[place]} {here ? `${NPCS[npc].name} schaut auf und lächelt.` : `${NPCS[npc].name} ist gerade unterwegs. ${place === 'museum' ? 'Schau dich in Ruhe um.' : 'Leg das Geld einfach in die Kasse des Vertrauens.'}`}</p>
      {(MORE[place] ?? []).map(([l, to]) => <Btn key={l} color="green" onClick={() => set(to)}>{l}</Btn>)}
      {wares.length > 0 && <ul className="list">{wares.map(({ item, price }) => <li key={item}><Icon n={item} s={48} /><div><b>{itemName(item)}</b><p>{itemDef(item).text}</p></div><span className="buy">{[1, 5].map((q) => <Btn key={q} color="green" disabled={busy || p.coins < q * price} onClick={() => void buy(item, q)}>{q} für {q * price}<Icon n="coin" /></Btn>)}</span></li>)}</ul>}
      {place === 'lab' && <Crack />}
      {place === 'vet' && <Pets />}
      {place === 'museum' && <Donations />}
      {place === 'fisher_hut' && <p className="hint">Bens Tipp: Gefangen hast du schon {FISH_IDS.filter((f) => p.life.fish[f]).length} von {FISH_IDS.length} Fischarten.</p>}
    </Window>
  );
}
