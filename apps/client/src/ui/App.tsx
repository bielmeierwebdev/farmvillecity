import { useEffect, useState } from 'react';
import { GAME_TITLE, NameSchema } from '@fl/shared';
import { GameView } from '../game/GameView';
import { act, createFarm, pauseTime } from '../net/session';
import { get, set, useStore } from '../store';
import { Recovery, SignIn } from './Account';
import { BoatWindow, LiftWindow } from './Boat';
import { AvatarEditor, randomAvatar } from './AvatarEditor';
import { Btn, Icon, Window } from './bits';
import { PlayerCard } from './Friends';
import { FestStall } from './Goals';
import { Glasshouse } from './Story';
import { ElfHouse, ElfWatch, GnomeWindow } from './Gnomes';
import { SpiritTalk } from './Spirits';
import { RoomsWindow } from './House';
import { Hud } from './Hud';
import { IntroFilm } from './Intro';
import { Barter } from './Market';
import { Phone } from './Phone';
import { FeastPot, ParcelNews } from './Feast';
import { SceneView } from './Scene';
import { Talk } from './Talk';
import { Bedtime, Night } from './Sleep';
import { Tower } from './Tower';
import { Smithy } from './Smithy';
import { Counter } from './Counter';
import { Trader } from './Trader';
import { Exhibit } from './Museum';
import { Cradle } from './Family';
import { Uproot } from './Uproot';
import { Kitchen, Television } from './Kitchen';
import { Settings, Shop } from './Windows';
import { Bag, Chest } from './Bag';
import { BuildingWindow } from './Yard';

export function App() {
  const phase = useStore((s) => s.phase), online = useStore((s) => s.online);
  if (phase === 'connecting') return <div className="screen"><div className="panel notice"><Icon n="sunflower" s={72} /><h1>{GAME_TITLE}</h1><p>{online ? 'Deine Farm wird geladen …' : 'Verbindung zum Server wird aufgebaut …'}</p></div></div>;
  if (phase === 'replaced') return <div className="screen"><div className="panel notice"><Icon n="home" s={72} /><h2>Deine Farm ist woanders offen</h2><p>Du spielst gerade in einem anderen Fenster oder auf einem anderen Gerät.</p><Btn color="green" onClick={() => location.reload()}>Hier weiterspielen</Btn></div></div>;
  if (phase === 'create') return <Create />;
  return <Play />;
}
function Create() {
  const [avatar, setAvatar] = useState(randomAvatar), [name, setName] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [known, setKnown] = useState(false);
  const start = async () => {
    const r = NameSchema.safeParse(name);
    if (!r.success) { setErr(r.error.issues[0].message); return; }
    setBusy(true); await createFarm(r.data, avatar); setBusy(false);
  };
  if (known) return <div className="screen"><SignIn back={() => setKnown(false)} /><Toasts /></div>;
  return (
    <div className="screen">
      <form className="panel create" onSubmit={(e) => { e.preventDefault(); void start(); }}>
        <header><Icon n="sunflower" s={48} /><div><h1>{GAME_TITLE}</h1><p>Wer zieht auf den Hof?</p></div></header>
        <div className="body"><AvatarEditor value={avatar} onChange={setAvatar} /></div>
        <footer>
          <label>Dein Name <input value={name} maxLength={16} autoComplete="off" onChange={(e) => { setName(e.target.value); setErr(''); }} aria-invalid={!!err} /></label>
          <button type="submit" className={`btn ${busy ? 'off' : 'green'} big`} disabled={busy}>Farm beziehen</button>
          {err && <p className="err" role="alert">{err}</p>}
          <button type="button" className="link" onClick={() => setKnown(true)}>Ich habe schon eine Farm</button>
        </footer>
      </form>
      <Toasts />
    </div>
  );
}
function Play() {
  const panel = useStore((s) => s.panel), online = useStore((s) => s.online), phone = useStore((s) => s.phone), talk = useStore((s) => s.talk), scene = useStore((s) => s.scene), card = useStore((s) => s.card), barter = useStore((s) => s.barter), intro = useStore((s) => s.intro);
  const sleep = useStore((s) => !!s.sleep), dancing = useStore((s) => s.dancing), recovery = useStore((s) => !!s.recovery), [hidden, setHidden] = useState(document.hidden);
  useEffect(() => { const f = () => setHidden(document.hidden); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);
  // Wie im Vorbild: Wer liest, redet oder sortiert, verliert keine Zeit
  const still = hidden || !online || (!dancing && !!(panel || phone || talk || scene || intro || card || barter || sleep || recovery));
  useEffect(() => { pauseTime(still); }, [still, online]);
  const close = () => set({ panel: null });
  return (
    <>
      <GameView />
      <Tip />
      {phone !== 'camera' && !talk && !scene && !intro && <Hud />}
      {intro === 'film' && <IntroFilm />}
      {scene && <SceneView key={scene.id} />}
      {talk && <Talk key={talk} id={talk} />}
      {panel === 'shop' && <Shop onClose={close} />}
      {panel === 'storage' && <Bag onClose={close} />}
      {panel === 'chest' && <Chest onClose={() => set({ panel: null, building: null })} />}
      {panel === 'settings' && <Settings onClose={close} />}
      {panel === 'wardrobe' && <Wardrobe onClose={close} />}
      {(panel === 'stable' || panel === 'work') && <BuildingWindow />}
      {panel === 'fest' && <FestStall onClose={close} />}
      {panel === 'boat' && <BoatWindow onClose={close} />}
      {panel === 'story' && <Glasshouse onClose={close} />}
      {panel === 'spirit' && <SpiritTalk onClose={close} />}
      <ElfWatch />
      {panel === 'gnome' && <GnomeWindow onClose={close} />}
      {panel === 'lift' && <LiftWindow onClose={close} />}
      {panel === 'tower' && <Tower onClose={close} />}
      {panel === 'serve' && <Counter onClose={close} />}
      {panel === 'cradle' && <Cradle onClose={close} />}
      {panel === 'bedtime' && <Bedtime onClose={close} />}
      {panel === 'elves' && <ElfHouse onClose={close} />}
      {panel === 'uproot' && <Uproot onClose={close} />}
      {panel === 'exhibit' && <Exhibit onClose={close} />}
      {panel === 'trader' && <Trader onClose={close} />}
      {panel === 'cook' && <Kitchen onClose={close} />}
      {panel === 'tv' && <Television onClose={close} />}
      {panel === 'smithy' && <Smithy onClose={close} />}
      {panel === 'pot' && <FeastPot onClose={close} />}
      {panel === 'rooms' && <RoomsWindow onClose={close} />}
      <Phone />
      <ParcelNews />
      <Night />
      {card && <PlayerCard key={card} id={card} />}
      {barter && <Barter key={`${barter.id}${barter.kind}`} {...barter} />}
      <Recovery />
      <Toasts />
      {!online && <div className="offline panel">Verbindung unterbrochen. Ich verbinde neu …</div>}
    </>
  );
}
function Wardrobe({ onClose }: { onClose: () => void }) {
  const [a, setA] = useState(() => get().state!.player.avatar), [busy, setBusy] = useState(false);
  return <Window title="Kleiderschrank" icon="wardrobe" onClose={onClose} wide><AvatarEditor value={a} onChange={setA} /><div className="row end"><Btn onClick={onClose}>Abbrechen</Btn><Btn color="green" disabled={busy} onClick={async () => { setBusy(true); const ok = await act({ type: 'avatar', avatar: a }); setBusy(false); if (ok) onClose(); }}>Anziehen</Btn></div></Window>;
}
function Tip() { const h = useStore((s) => s.hover); return h ? <div className="tip" style={{ left: h.x, top: h.y }}><b>{h.title}</b>{h.text && <span>{h.text}</span>}</div> : null; }
function Toasts() { const t = useStore((s) => s.toasts); return <div className="toasts" aria-live="polite">{t.map((e) => <div key={e.id} className={`toast ${e.bad ? 'bad' : ''}`}>{e.icon && <Icon n={e.icon} />}{e.text}</div>)}</div>; }
