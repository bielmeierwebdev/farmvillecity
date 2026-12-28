import { useEffect, useRef, useState } from 'react';
import { farmYear, activeFavors, activeQuests, CROPS, arrived, feastHours, feastsOf, nextFeast, met, nextBirthday, NPC_IDS, NPCS, AREAS, areaName, nextFest, PUBLIC_AREAS, rateFarm, weekEnd, type Area, type FriendSpot, DAY_MS, DAYS_PER_SEASON, dayIndexOf, dayStart, gameTime, isRipe, ANIMALS, itemName, moodOf, recipe, MAX_PHOTOS, ripeAt, SEASON_NAMES, SEASONS, seasonOf, type Season, STORY_QUESTS, WEATHER_NAMES, weatherOf, type StatKey } from '@fl/shared';
import { emit } from '../bus';
import { loadAtlas } from '../game/assets';
import { sfx } from '../game/sfx';
import { deletePhoto, loadPhotos, peek, savePhoto, sharePhoto } from '../net/session';
import { get, set, toast, useStore, type AppId } from '../store';
import { AvatarView, Btn, Icon, useNow } from './bits';
import { duration, num, two } from './format';
import { Contacts } from './Contacts';
import { CuriosApp } from './House';
import { GnomeBook } from './Gnomes';
import { SpiritBook } from './Spirits';
import { EstateApp, FestApp, readyTrophies, Stars, TitlePick, TrophyApp } from './Goals';
import { FavorRow, MoodButtons, QuestRow } from './Hud';
import { Messages, showMessages, useAsks, useUnread } from './Friends';
import { StoryBook } from './Story';
import { FeastList } from './Feast';
import { VersandApp } from './Versand';
import { useGroupAsks } from './Group';
import { MarketApp, useOffers } from './Market';
import { FRIEND, MiniMap, npcColor, PEER } from './MiniMap';

const APPS: [Exclude<AppId, 'home'>, string, string, string][] = [['map', 'map', 'Karte', '#bfe3a0'], ['tasks', 'tasks', 'Aufgaben', '#ffd9a0'], ['calendar', 'calendar', 'Kalender', '#ffc4bd'], ['fest', 'feast', 'Feste', '#f9c6da'], ['market', 'market', 'Marktplatz', '#ffe0a6'], ['trophies', 'trophy', 'Erfolge', '#ffeeb0'], ['estate', 'build', 'Ausbau', '#e6cfae'], ['curios', 'curios', 'Fundstücke', '#d6ecd9'], ['gnomes', 'gnome', 'Wichtel', '#f7d3cf'], ['spirits', 'spirit', 'Wesen', '#d9ccf5'], ['album', 'album', 'Album', '#d9cdf2'], ['profile', 'profile', 'Profil', '#fbe6a0'], ['contacts', 'contacts', 'Kontakte', '#cdeac0'], ['messages', 'messages', 'Nachrichten', '#c9ecf5'], ['shop', 'parcel', 'Talversand', '#ffcf9a'], ['camera', 'camera', 'Kamera', '#cfe6f7']];
/** Immer unten griffbereit */
const DOCK: AppId[] = ['contacts', 'messages', 'shop', 'camera'];

export function Phone() {
  const app = useStore((s) => s.phone), t = useNow(1000), g = gameTime(t);
  useEffect(() => { if (!app) return; const f = (e: KeyboardEvent) => { if (e.key === 'Escape' && !get().card && !get().recovery && !get().barter) set({ phone: app === 'home' ? null : 'home' }); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [app]);
  if (!app) return null;
  if (app === 'camera') return <Camera />;
  const meta = APPS.find((a) => a[0] === app);
  return (
    <div className="phonewrap" onPointerDown={(e) => { if (e.target === e.currentTarget) set({ phone: null }); }}>
      <section className="phone" role="dialog" aria-label="Smartphone">
        <div className={`display ${app === 'home' ? 'wall' : ''}`}>
          <div className="status"><span>{two(g.hour)}:{two(g.minute)}</span><i className="cam" /><span className="signal"><i /><i /><i /><i /></span></div>
          {app === 'home' && <Wallpaper season={g.season} night={g.hour >= 20 || g.hour < 6} />}
          {app === 'home' ? <Home /> : <><header className="apptitle" style={{ background: meta![3] }}><button type="button" aria-label="Zum Startbildschirm" onClick={() => { sfx('phone'); set({ phone: 'home' }); }}><Icon n="back" /></button><h2>{meta![2]}</h2><Icon n={meta![1]} /></header><div className="app" key={app}>{app === 'shop' ? <VersandApp /> : app === 'spirits' ? <SpiritBook /> : app === 'map' ? <MapApp /> : app === 'tasks' ? <Tasks /> : app === 'calendar' ? <Calendar /> : app === 'album' ? <Album /> : app === 'contacts' ? <Contacts /> : app === 'messages' ? <Messages /> : app === 'market' ? <MarketApp /> : app === 'trophies' ? <TrophyApp /> : app === 'fest' ? <FestApp /> : app === 'estate' ? <EstateApp /> : app === 'curios' ? <CuriosApp /> : app === 'gnomes' ? <GnomeBook /> : <Profile />}</div></>}
          <button type="button" className="homebtn" aria-label={app === 'home' ? 'Smartphone einstecken' : 'Zum Startbildschirm'} onClick={() => { sfx('phone'); set({ phone: app === 'home' ? null : 'home' }); }}><i /></button>
        </div>
      </section>
    </div>
  );
}
/** Hintergrundbild aus den Spielgrafiken, passend zu Jahreszeit und Tageszeit. */
function Wallpaper({ season, night }: { season: Season; night: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true; const ground = new Image(); ground.src = `/assets/grass_${season}.png`;
    void Promise.all([loadAtlas(), ground.decode()]).then(([{ json, img }]) => {
      const c = ref.current; if (!live || !c) return;
      const g = c.getContext('2d')!, sky = night ? ['#2b3566', '#3d4a80', '#5b659c'] : { spring: ['#8fd0ee', '#b5e2f3', '#f7d7e4'], summer: ['#6cc0ec', '#98d6f2', '#c9ecf5'], autumn: ['#e9b98c', '#f2cfa2', '#f8e2bd'], winter: ['#a9c4e2', '#c5d9ee', '#e4eef8'] }[season];
      sky.forEach((s, i) => { g.fillStyle = s; g.fillRect(0, i * 50, 170, 60); });
      g.fillStyle = night ? '#fff6d8' : '#fff3b8'; g.fillRect(20, 26, 14, 20); g.fillRect(17, 29, 20, 14);
      if (night) for (let i = 0; i < 26; i++) g.fillRect((i * 67) % 170, (i * 41) % 110, 1, 1);
      g.drawImage(ground, 0, 0, 170, 170, 0, 150, 170, 170);
      const put = (n: string, x: number, y: number) => { const f = json.frames[n]; if (f) g.drawImage(img, f[0], f[1], f[2], f[3], x - f[4], y - f[5], f[2], f[3]); };
      put(`pine.${season === 'winter' ? 'winter' : 'spring'}.0`, 14, 158); put(`oak.${season}.0`, 150, 160); put(`birch.${season}.0`, 44, 156); put(`pine.${season === 'winter' ? 'winter' : 'spring'}.0`, 118, 154); put('scarecrow', 86, 172);
      if (night) { g.fillStyle = '#1f275066'; g.fillRect(0, 0, 170, 320); }
    });
    return () => { live = false; };
  }, [season, night]);
  return <canvas ref={ref} className="icon wallpaper" width={170} height={320} />;
}
function Home() {
  const t = useNow(1000), g = gameTime(t), w = weatherOf(g.dayIndex), st = useStore((s) => s.state!), open = activeQuests(st.player, t).filter((q) => q.done && !q.claimed), feast = open.filter((q) => q.kind === 'fest').length, ready = open.length - feast, cups = readyTrophies(st), unread = useUnread(), asks = useAsks(), calls = useGroupAsks(), offers = useOffers(), badge = (id: AppId) => (id === 'tasks' ? ready : id === 'fest' ? feast : id === 'trophies' ? cups : id === 'messages' ? unread : id === 'contacts' ? asks + calls : id === 'market' ? offers : 0);
  const e = nextFeast(t), days = e.day - g.dayIndex, parcels = st.player.life.orders, here = arrived(parcels, t).length, count = (id: AppId) => (id === 'shop' ? here : badge(id));
  const tile = ([id, icon, name, bg]: (typeof APPS)[number]) => <button key={id} type="button" onClick={() => { sfx('phone'); if (id === 'messages') showMessages(); else set({ phone: id }); }}><i style={{ background: bg }}><Icon n={icon} s={48} />{count(id) > 0 && <u className="badge">{count(id)}</u>}</i><span>{name}</span></button>;
  return (
    <div className="home">
      <div className="widgets">
        <button type="button" className="widget time" onClick={() => { sfx('phone'); set({ phone: 'calendar' }); }}><span><b>{two(g.hour)}:{two(g.minute)}</b><small>{g.day}. {SEASON_NAMES[g.season]}</small></span><span className="wx"><Icon n={w} s={48} /><small>{WEATHER_NAMES[w]}</small></span></button>
        <button type="button" className="widget" onClick={() => { sfx('phone'); set({ phone: 'fest' }); }}><Icon n="feast" s={48} /><span><b>{e.def.name}</b><small>{t >= e.start ? `Jetzt, ${AREAS[e.def.area].name}` : `${days === 0 ? 'Heute' : days === 1 ? 'Morgen' : `In ${days} Tagen`}, ${feastHours(e.def)}`}</small></span></button>
        {parcels.length > 0 && <button type="button" className="widget" onClick={() => { sfx('phone'); set({ phone: 'shop' }); }}><Icon n="parcel" s={48} /><span><b>{here ? 'Dein Paket ist da' : 'Paket unterwegs'}</b><small>{here ? 'Es steht vor deiner Haustür' : `Noch ${duration(Math.min(...parcels.map((o) => o.at)) - t)}`}</small></span></button>}
      </div>
      <div className="apps">{APPS.filter(([id]) => !DOCK.includes(id)).map(tile)}</div>
      <div className="apps dock">{APPS.filter(([id]) => DOCK.includes(id)).map(tile)}</div>
    </div>
  );
}
function MapApp() {
  const visit = useStore((s) => s.visit), host = visit && !visit.house ? visit : null, my = useStore((s) => s.state!.player.id), [pals, setPals] = useState<FriendSpot[]>([]);
  useEffect(() => { const load = () => void peek('social:where').then((r) => { if (r) setPals(r); }); load(); const i = setInterval(load, 3000); return () => clearInterval(i); }, []);
  const here = useStore((s) => s.area), [area, setArea] = useState<Exclude<Area, 'house' | 'mine'>>(here === 'house' ? 'farm' : here === 'mine' ? 'quarry' : here), bonds = useStore((s) => s.state!.bonds), tab = (a: Exclude<Area, 'house' | 'mine'>, l: string) => <button key={a} type="button" className={area === a ? 'on' : ''} onClick={() => { sfx('click'); setArea(a); }}>{l}</button>;
  const farm: [string, string][] = [['#ff7a6a', 'Du'], ['#d4694a', 'Haus'], ['#a63f35', 'Scheune'], ['#f29a8a', 'Hofladen'], ['#a06e48', 'Acker'], ['#f6c945', 'Reif'], ['#c96f9a', 'Hofgebäude'], ['#5fb4d6', 'Teich'], ['#4f8a45', 'Wald']];
  const village: [string, string][] = [['#4f8f86', 'Rathaus'], ['#e08a4a', 'Bäckerei'], ['#5d6478', 'Schmiede'], ['#4f7fb5', 'Poststelle'], ['#a583c8', 'Claras Haus'], ['#8a7a66', 'Fischerhütte'], ['#6fbfa0', 'Tierarztpraxis']], folk = NPC_IDS.filter((n) => met(bonds[n])).map((n): [string, string] => [npcColor(n), NPCS[n].name]);
  const lands: Partial<Record<Area, [string, string][]>> = { forest: [['#ffd76a', 'Hier gibt es etwas'], ['#f0743a', 'Lagerfeuer'], ['#6fa58c', 'Zelt']], lake: [['#ffd76a', 'Hier gibt es etwas'], ['#b98a5c', 'Steg'], ['#c9604a', 'Ruderboot']], orchard: [['#e8485c', 'Kirschen'], ['#ff9a4a', 'Äpfel'], ['#7a58c4', 'Pflaumen'], ['#ffd76a', 'Honig und mehr'], ['#8a5f42', 'Alte Obstpresse']], quarry: [['#ffd76a', 'Stein und Erz'], ['#5a5060', 'Alter Stollen'], ['#8f8a90', 'Felswand']], fair: [['#e8708a', 'Feststand'], ['#f6c945', 'Festplatz'], ['#a8404e', 'Bühne']], beach: [['#ffd76a', 'Muscheln und Treibholz'], ['#3f7f94', 'Kutter „Möwe“'], ['#b98a5c', 'Steg'], ['#5b8bc9', 'Strandkorb']], sea: [['#c9965f', 'Deck'], ['#d9544a', 'Steuerhaus']] };
  const spots = pals.filter((f) => (area !== 'farm' ? f.area === area : f.area === 'farm' && f.farm === (host?.id ?? my))), away = pals.filter((f) => !spots.includes(f));
  return <><div className="tabs">{tab('farm', host ? `Farm von ${host.name}` : 'Farm')}{PUBLIC_AREAS.map((a) => tab(a, AREAS[a].name))}{here === 'sea' && tab('sea', AREAS.sea.name)}</div><div className="mapbox"><MiniMap scale={2} area={area} spots={spots} walk={area === here ? () => set({ phone: null }) : undefined} /></div>
    {area !== 'farm' && <p>{AREAS[area].text}</p>}
    {area === here ? <p>Tippe auf die Karte und du läufst hin.</p> : <Btn color="green" onClick={() => { set({ phone: null }); emit('travel', { to: area === 'farm' ? 'home' : area }); }}><Icon n={area === 'farm' ? 'home' : AREAS[area].icon} />{area === 'farm' ? 'Zur Farm reisen' : 'Dorthin reisen'}</Btn>}
    <ul className="legend">{[...(area === 'farm' ? farm : lands[area] ?? village), ...folk, ...spots.map((f): [string, string] => [FRIEND, f.name]), [PEER, 'Mitspieler'] as [string, string]].map(([c, l]) => <li key={l}><i style={{ background: c }} />{l}</li>)}</ul>
    {away.length > 0 && <><h3>Freunde unterwegs</h3><ul className="lines">{away.map((f) => <li key={f.id}><b>{f.name}</b><span>{f.area === 'house' ? (f.farm === f.id ? 'Im eigenen Haus' : f.farm === my ? 'In deinem Haus' : 'Zu Besuch in einem Haus') : f.area !== 'farm' ? areaName(f.area) : f.farm === f.id ? 'Auf der eigenen Farm' : f.farm === my ? 'Auf deiner Farm' : 'Zu Besuch auf einer Farm'}</span></li>)}</ul></>}</>;
}
function Tasks() {
  const p = useStore((s) => s.state!.player), t = useNow(1000), q = activeQuests(p, t), left = 86_400_000 - (t % 86_400_000);
  const favors = activeFavors(useStore((s) => s.state!.bonds));
  return <><StoryBook />{favors.length > 0 && <><h3>Für das Dorf</h3><ul>{favors.map((f) => <FavorRow key={f.id} f={f} />)}</ul></>}<h3>Dein Start auf dem Hof</h3><small>{p.claimed.length} von {STORY_QUESTS.length} geschafft</small><ul>{q.filter((e) => e.kind === 'story').map((e) => <QuestRow key={e.def.id} q={e} />)}</ul><h3>Heute</h3><small>Neue Aufgaben in {duration(left)}</small><ul>{q.filter((e) => e.kind === 'daily').map((e) => <QuestRow key={e.def.id} q={e} />)}</ul><h3>Diese Woche</h3><small>Neue Aufgaben in {duration(weekEnd(t) - t)}</small><ul>{q.filter((e) => e.kind === 'week').map((e) => <QuestRow key={e.def.id} q={e} />)}</ul>{q.some((e) => e.kind === 'fest') && <Btn onClick={() => set({ phone: 'fest' })}><Icon n="fest" />Zu den Festaufgaben</Btn>}</>;
}
function Calendar() {
  const t = useNow(1000), since = useStore((s) => s.state!.player.createdAt), g = gameTime(t), plots = useStore((s) => s.state!.plots), first = g.dayIndex - g.day + 1, next = SEASONS[(SEASONS.indexOf(g.season) + 1) % 4];
  const ripe = Object.values(plots).filter((p) => p.crop && !isRipe(p, t)).map((p) => ({ c: p.crop!, at: ripeAt(p) })).sort((a, b) => a.at - b.at), ready = Object.values(plots).filter((p) => isRipe(p, t)).length;
  const groups = ripe.reduce<{ c: typeof ripe[0]['c']; at: number; n: number }[]>((l, r) => { const e = l.find((x) => x.c === r.c && Math.abs(x.at - r.at) < 60_000); if (e) e.n++; else l.push({ ...r, n: 1 }); return l; }, []);
  const animals = useStore((s) => s.state!.animals), jobs = useStore((s) => s.state!.jobs), farmyard = [...Object.values(animals).map((a) => { const m = moodOf(a, t); return { id: a.id, icon: ANIMALS[a.kind].product as string, text: a.name, at: m.ready ? t : m.readyAt }; }), ...Object.values(jobs).map((j) => ({ id: j.id, icon: recipe(j.recipe).makes as string, text: itemName(recipe(j.recipe).makes), at: j.end as number | null }))].sort((a, b) => (a.at ?? 1e15) - (b.at ?? 1e15));
  const bonds = useStore((s) => s.state!.bonds), known = NPC_IDS.filter((n) => met(bonds[n])), day = (d: number) => { const e = gameTime(dayStart(d)); return `${e.day}. ${SEASON_NAMES[e.season]}`; };
  const season = nextFest(t), feastDay = (d: number) => d >= gameTime(season.start).dayIndex && d <= gameTime(season.end - 1).dayIndex;
  const dates = [...feastsOf(t).filter((e) => e.end > t).map((e) => ({ d: e.day, icon: 'feast', text: `${e.def.name}, ${feastHours(e.def)}` })), { d: Math.max(g.dayIndex, gameTime(season.start).dayIndex), icon: 'fest', text: `${season.def.name}, bis zum ${gameTime(season.end - 1).day}. ${SEASON_NAMES[season.season]}` }, ...known.map((n) => ({ d: nextBirthday(n, t), icon: 'gift', text: `Geburtstag von ${NPCS[n].name}` }))].sort((a, b) => a.d - b.d);
  return (
    <>
      <h3>{SEASON_NAMES[g.season]}, Jahr {farmYear(t, since)}</h3>
      <div className="days">{Array.from({ length: DAYS_PER_SEASON }, (_, i) => { const d = first + i, near = d >= g.dayIndex && d < g.dayIndex + 4, date = dates.find((e) => e.d === d); return <div key={i} className={`${d === g.dayIndex ? 'today' : d < g.dayIndex ? 'past' : ''} ${feastDay(d) ? 'feast' : ''}`} title={date?.text ?? (near ? WEATHER_NAMES[weatherOf(d)] : undefined)}>{date ? <Icon n={date.icon} alt={date.text} /> : near ? <Icon n={weatherOf(d)} alt={WEATHER_NAMES[weatherOf(d)]} /> : null}<span>{i + 1}</span></div>; })}</div>
      <p>Ein Tag dauert {DAY_MS / 60_000} Minuten. {SEASON_NAMES[next]} beginnt in {duration(dayStart(first + DAYS_PER_SEASON) - t).replace(/\.$/, '')}.</p>
      <h3>Stadtfeste</h3>
      <FeastList />
      <h3>Termine</h3>
      <ul className="lines">{dates.filter((e) => e.icon !== 'feast').map((e) => <li key={e.text}><Icon n={e.icon} /><b>{e.text}</b><span>{e.d === g.dayIndex ? 'Heute' : day(e.d)}</span></li>)}</ul>
      <h3>Wetter</h3>
      <ul className="lines">{[0, 1, 2, 3].map((i) => { const d = g.dayIndex + i, w = weatherOf(d); return <li key={i}><Icon n={w} /><b>{i ? `${gameTime(dayStart(d)).day}. ${SEASON_NAMES[seasonOf(d)]}` : 'Heute'}</b><span>{WEATHER_NAMES[w]}{w === 'rain' ? ', gießt alle Felder' : ''}</span></li>; })}</ul>
      <h3>Erntezeiten</h3>
      {ready > 0 && <p><b>{ready} {ready === 1 ? 'Pflanze ist' : 'Pflanzen sind'} reif.</b></p>}
      {groups.length ? <ul className="lines">{groups.map((r, i) => <li key={i}><Icon n={r.c} /><b>{r.n}x {CROPS[r.c].name}</b><span>in {duration(r.at - t)}</span></li>)}</ul> : !ready && <p className="empty">Auf deinen Feldern wächst gerade nichts.</p>}
      {farmyard.length > 0 && <><h3>Tiere und Betriebe</h3><ul className="lines">{farmyard.map((e) => <li key={e.id}><Icon n={e.icon} /><b>{e.text}</b><span>{e.at === null ? 'braucht Futter' : e.at <= t ? 'fertig' : `in ${duration(e.at - t)}`}</span></li>)}</ul></>}
    </>
  );
}
const STATS: [StatKey, string][] = [['plant', 'Pflanzen gesät'], ['water', 'Felder gegossen'], ['harvest', 'Pflanzen geerntet'], ['sell', 'Waren verkauft'], ['earned', 'Münzen verdient'], ['till', 'Felder angelegt'], ['place', 'Dekorationen aufgestellt'], ['photo', 'Fotos gemacht'], ['meet', 'Leute kennengelernt'], ['gift', 'Geschenke gemacht'], ['favor', 'Aufträge erledigt'], ['help', 'Bei Freunden gegossen'], ['animal', 'Tiere aufgenommen'], ['collect', 'Bei Tieren eingesammelt'], ['craft', 'Waren hergestellt'], ['trade', 'Handel abgeschlossen'], ['gather', 'Gesammelt und abgebaut'], ['fish', 'Fische gefangen'], ['fest', 'Festaufgaben geschafft'], ['play', 'Dinge ausprobiert'], ['furnish', 'Möbel aufgestellt']];
function Profile() {
  const p = useStore((s) => s.state!.player), photos = useStore((s) => s.photos), start = useRef(Date.now()), t = useNow(10_000);
  useEffect(() => { if (!get().photos) void loadPhotos(); }, []);
  const rating = rateFarm(useStore((s) => s.state!)), min = Math.floor((p.playSeconds * 1000 + Date.now() - start.current) / 60_000);
  return (
    <>
      <div className="me"><div className="platform"><AvatarView avatar={p.avatar} scale={3} /></div><div><h3>{p.name}</h3>{p.life.title && <em className="title">{p.life.title}</em>}<small>Seit {Math.max(1, dayIndexOf(t) - dayIndexOf(p.createdAt) + 1)} Tagen in Sonnental</small><Btn onClick={() => set({ phone: null, panel: 'wardrobe' })}>Umziehen</Btn></div></div>
      <button type="button" className="rating tap" onClick={() => { sfx('click'); set({ phone: 'estate' }); }}><Stars n={rating.stars} /><b>Farmbewertung: {num(rating.points)} Punkte</b></button>
      <TitlePick />
      <ul className="lines stats">{STATS.map(([k, n]) => <li key={k}><b>{n}</b><span>{num(p.stats[k] ?? 0)}</span></li>)}<li><b>Spielzeit</b><span>{min < 60 ? `${min} Min.` : `${Math.floor(min / 60)} Std. ${min % 60} Min.`}</span></li></ul>
      {!!photos?.length && <><h3>Letzte Fotos</h3><div className="thumbs">{photos.slice(-3).reverse().map((f) => <button key={f.id} type="button" onClick={() => set({ phone: 'album' })}><img src={f.data} alt="Farmfoto" /></button>)}</div></>}
    </>
  );
}
function Album() {
  const since = useStore((s) => s.state!.player.createdAt), photos = useStore((s) => s.photos), [open, setOpen] = useState<string | null>(null), [sure, setSure] = useState(false), p = photos?.find((f) => f.id === open);
  useEffect(() => { if (!get().photos) void loadPhotos(); }, []);
  if (!photos) return <p>Fotos werden geladen …</p>;
  if (p) { const g = gameTime(p.at); return <><figure className="polaroid"><img src={p.data} alt="Farmfoto" /><figcaption>{g.day}. {SEASON_NAMES[g.season]}, Jahr {farmYear(p.at, since)}</figcaption></figure><label className="set">Freunden im Profil zeigen<input type="checkbox" checked={p.shared} onChange={(e) => void sharePhoto(p.id, e.target.checked)} /></label><div className="row"><Btn onClick={() => { setOpen(null); setSure(false); }}>Zurück</Btn><a className="btn wood" href={p.data} download="farmfoto.jpg">Speichern</a><Btn color="red" onClick={() => { if (!sure) { setSure(true); return; } void deletePhoto(p.id); setOpen(null); setSure(false); }}>{sure ? 'Wirklich löschen?' : 'Löschen'}</Btn></div></>; }
  return <><small>{photos.length} von {MAX_PHOTOS} Fotos</small>{photos.length ? <div className="thumbs">{[...photos].reverse().map((f) => <button key={f.id} type="button" onClick={() => setOpen(f.id)}><img src={f.data} alt="Farmfoto öffnen" /></button>)}</div> : <p className="empty">Noch keine Fotos. Öffne die Kamera und mach dein erstes Bild.</p>}<Btn color="green" onClick={() => set({ phone: 'camera' })}><Icon n="camera" />Foto machen</Btn></>;
}
function Camera() {
  const view = useRef<HTMLDivElement>(null), [flash, setFlash] = useState(false), [busy, setBusy] = useState(false);
  const shoot = () => {
    const r = view.current!.getBoundingClientRect();
    setBusy(true); sfx('shutter');
    emit('shoot', { x: r.left, y: r.top, w: r.width, h: r.height, done: async (d) => { setFlash(true); setTimeout(() => setFlash(false), 240); const ok = await savePhoto(d); setBusy(false); if (ok) toast('Foto im Album gespeichert.', { icon: 'album' }); } });
  };
  return <div className="cameraview"><div ref={view} className={`finder ${flash ? 'flash' : ''}`}><i /><i /><i /><i /></div><div className="shutterbar moodbar"><MoodButtons ms={30_000} /></div><div className="shutterbar"><Btn onClick={() => set({ phone: 'home' })}>Zurück</Btn><button type="button" className="shutter" aria-label="Foto aufnehmen" disabled={busy} onClick={shoot} /><Btn onClick={() => set({ phone: 'album' })}>Album</Btn></div></div>;
}
