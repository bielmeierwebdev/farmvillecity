import { guideOf, type Guide } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { atHome, set, setSettings, setTool, useStore } from '../store';
import { Btn, Icon, useNow } from './bits';
import { duration } from './format';

/** Nächster Schritt für den Anfang, nur auf der eigenen Farm. */
export function useGuide(): Guide | null {
  const s = useStore((e) => e.state!), home = useStore(atHome), off = useStore((e) => e.settings.guideOff === e.state!.player.createdAt), t = useNow(1000);
  return home && !off ? guideOf(s, t) : null;
}
/** Hinweisleiste: was als Nächstes zu tun ist, mit einem Knopf, der das richtige Werkzeug nimmt. */
export function GuideBar() {
  const g = useGuide(), t = useNow(1000), tool = useStore((s) => s.tool), born = useStore((s) => s.state!.player.createdAt); if (!g) return null;
  const icon = g.tool ?? (g.id === 'sell' ? 'shop' : 'sun');
  return (
    <div className="guide panel" role="status"><Icon n={icon} s={48} /><span><b>{g.title}</b><small>{g.text}{g.ready ? ` Noch ${duration(g.ready - t)}, dann ist Ernte.` : ''}</small></span>
      {g.tool && tool !== g.tool && <Btn color="green" onClick={() => setTool(g.tool!)}>Nehmen</Btn>}
      {g.id === 'grow' && <Btn color="green" onClick={() => emit('travel', { to: 'village' })}>Ins Dorf</Btn>}
      {g.id === 'sell' && <Btn color="green" onClick={() => set({ panel: 'shop', shopTab: 'sell' })}>Verkaufen</Btn>}
      <button type="button" className="x" aria-label="Hinweise ausblenden" title="Ich komme allein zurecht" onClick={() => { sfx('click'); setSettings({ guideOff: born }); }}><Icon n="close" /></button></div>
  );
}
