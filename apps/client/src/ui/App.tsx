import { useState } from 'react';
import { AREAS, GAME_TITLE, NameSchema } from '@fl/shared';
import { GameView } from '../game/GameView';
import { act, createFarm } from '../net/session';
import { get, set, useStore } from '../store';
import { Recovery, SignIn } from './Account';
import { BoatWindow } from './Boat';
import { AvatarEditor, randomAvatar } from './AvatarEditor';
import { Btn, Icon, Window } from './bits';
import { PlayerCard } from './Friends';
import { FestStall } from './Goals';
import { Glasshouse } from './Story';
import { GnomeWindow } from './Gnomes';
import { RoomsWindow } from './House';
import { Hud } from './Hud';
import { Barter } from './Market';
import { Phone } from './Phone';
import { SceneView } from './Scene';
import { Talk } from './Talk';
import { Night } from './Sleep';
import { Smithy } from './Smithy';
import { Settings, Shop, Storage } from './Windows';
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
  const panel = useStore((s) => s.panel), online = useStore((s) => s.online), level = useStore((s) => s.levelUp), phone = useStore((s) => s.phone), talk = useStore((s) => s.talk), scene = useStore((s) => s.scene), card = useStore((s) => s.card), barter = useStore((s) => s.barter);
  const close = () => set({ panel: null });
  return (
    <>
      <GameView />
      <Tip />
      {phone !== 'camera' && !talk && !scene && <Hud />}
      {scene && <SceneView key={scene.id} />}
      {talk && <Talk key={talk} id={talk} />}
      {panel === 'shop' && <Shop onClose={close} />}
      {panel === 'storage' && <Storage onClose={close} />}
      {panel === 'settings' && <Settings onClose={close} />}
      {panel === 'wardrobe' && <Wardrobe onClose={close} />}
      {(panel === 'stable' || panel === 'work') && <BuildingWindow />}
      {panel === 'fest' && <FestStall onClose={close} />}
      {panel === 'boat' && <BoatWindow onClose={close} />}
      {panel === 'story' && <Glasshouse onClose={close} />}
      {panel === 'gnome' && <GnomeWindow onClose={close} />}
      {panel === 'smithy' && <Smithy onClose={close} />}
      {panel === 'rooms' && <RoomsWindow onClose={close} />}
      <Phone />
      <Night />
      {card && <PlayerCard key={card} id={card} />}
      {barter && <Barter key={`${barter.id}${barter.kind}`} {...barter} />}
      {level && !scene && <LevelUp level={level} />}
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
function LevelUp({ level }: { level: number }) {
  return <div className="backdrop" onClick={() => set({ levelUp: null })}><div className="panel notice levelup" role="dialog" aria-label="Neue Stufe"><Icon n="xp" s={72} /><h2>Stufe {level}!</h2><p>Du bekommst einen Sonnentaler und darfst vier Felder mehr anlegen.</p>{Object.values(AREAS).filter((a) => a.level === level && level > 1).map((a) => <p key={a.name}><b>Neues Gebiet: {a.name}.</b> {a.text}</p>)}<p className="reward"><Icon n="gem" /> +1</p><Btn color="green" onClick={() => set({ levelUp: null })}>Weiter</Btn></div></div>;
}
function Tip() { const h = useStore((s) => s.hover); return h ? <div className="tip" style={{ left: h.x, top: h.y }}><b>{h.title}</b>{h.text && <span>{h.text}</span>}</div> : null; }
function Toasts() { const t = useStore((s) => s.toasts); return <div className="toasts" aria-live="polite">{t.map((e) => <div key={e.id} className={`toast ${e.bad ? 'bad' : ''}`}>{e.icon && <Icon n={e.icon} />}{e.text}</div>)}</div>; }
