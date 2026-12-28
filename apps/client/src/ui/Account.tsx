import { useState, type FormEvent, type ReactNode } from 'react';
import { ChangePasswordSchema, LoginSchema, RecoverSchema, RegisterSchema, VISITS, type Visits } from '@fl/shared';
import { ask, done, farmKey, login, logout, openWithKey, recover, register, restartFarm } from '../net/session';
import { get, set, toast, useStore } from '../store';
import { Btn, Icon } from './bits';

interface Check { safeParse: (v: unknown) => { success: boolean; error?: { issues: { message: string }[] } } }
/** Formular im Spielstil. Prüft mit denselben Regeln wie der Server, bevor etwas abgeschickt wird. */
function Form({ check, values, submit, label, children }: { check: Check; values: unknown; submit: () => Promise<unknown>; label: string; children: ReactNode }) {
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const go = async (e: FormEvent) => { e.preventDefault(); const r = check.safeParse(values); setErr(r.success ? '' : r.error!.issues[0].message); if (!r.success) return; setBusy(true); await submit(); setBusy(false); };
  return <form className="fields" onSubmit={(e) => void go(e)}>{children}{err && <p className="err" role="alert">{err}</p>}<button type="submit" className={`btn ${busy ? 'off' : 'green'}`} disabled={busy}>{busy ? 'Einen Moment …' : label}</button></form>;
}
const Field = ({ label, type = 'text', value, set: put, auto }: { label: string; type?: string; value: string; set: (v: string) => void; auto: string }) => <label>{label}<input type={type} value={value} autoComplete={auto} maxLength={200} onChange={(e) => put(e.target.value)} /></label>;

/** Anmelden, Passwort vergessen oder Farm-Schlüssel. */
export function SignIn({ back }: { back: () => void }) {
  const [mode, setMode] = useState<'login' | 'recover' | 'key'>('login'), [email, setEmail] = useState(''), [pw, setPw] = useState(''), [code, setCode] = useState(''), [key, setKey] = useState('');
  const tab = (m: typeof mode, l: string) => <button type="button" className={mode === m ? 'on' : ''} onClick={() => { setMode(m); setPw(''); }}>{l}</button>;
  return (
    <div className="panel signin">
      <header><Icon n="home" s={48} /><h1>Willkommen zurück</h1></header>
      <div className="tabs">{tab('login', 'Anmelden')}{tab('recover', 'Passwort vergessen')}{tab('key', 'Farm-Schlüssel')}</div>
      {mode === 'login' && <Form check={LoginSchema} values={{ email, password: pw }} submit={() => login(email, pw)} label="Anmelden"><Field label="E-Mail" type="email" value={email} set={setEmail} auto="username" /><Field label="Passwort" type="password" value={pw} set={setPw} auto="current-password" /></Form>}
      {mode === 'recover' && <Form check={RecoverSchema} values={{ email, code, password: pw }} submit={() => recover(email, code, pw)} label="Passwort neu setzen"><p>Du brauchst den Wiederherstellungscode, den du beim Anlegen des Kontos bekommen hast.</p><Field label="E-Mail" type="email" value={email} set={setEmail} auto="username" /><Field label="Code" value={code} set={setCode} auto="off" /><Field label="Neues Passwort" type="password" value={pw} set={setPw} auto="new-password" /></Form>}
      {mode === 'key' && <form className="fields" onSubmit={(e) => { e.preventDefault(); void openWithKey(key); }}><p>Für Farmen ohne Konto. Du findest den Schlüssel in den Einstellungen des anderen Geräts.</p><Field label="Schlüssel" type="password" value={key} set={setKey} auto="off" /><button type="submit" className="btn green">Farm öffnen</button></form>}
      <button type="button" className="link" onClick={back}>Neue Farm beginnen</button>
    </div>
  );
}
const copy = async (text: string, ok: string) => { try { await navigator.clipboard.writeText(text); toast(ok); } catch { toast('Der Browser erlaubt das Kopieren nicht.', { bad: true }); } };
/** Zeigt den Wiederherstellungscode. Der Server kennt danach nur noch den Hash. */
export function Recovery() {
  const code = useStore((s) => s.recovery), [sure, setSure] = useState(false);
  if (!code) return null;
  return <div className="backdrop top"><div className="panel notice" role="dialog" aria-label="Wiederherstellungscode"><Icon n="lock" s={72} /><h2>Schreib dir diesen Code auf</h2><p className="code">{code}</p><p>Falls du dein Passwort vergisst, kommst du nur damit wieder auf deine Farm. Er wird nicht noch einmal gezeigt.</p><Btn onClick={() => void copy(code, 'Code kopiert.')}>Code kopieren</Btn><label className="set">Ich habe ihn notiert<input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} /></label><Btn color="green" disabled={!sure} onClick={() => { setSure(false); set({ recovery: null }); }}>Weiter</Btn></div></div>;
}
/** Kontobereich in den Einstellungen. */
export function AccountBox() {
  const me = useStore((s) => s.social?.me), [open, setOpen] = useState(false), [email, setEmail] = useState(''), [pw, setPw] = useState(''), [old, setOld] = useState('');
  if (!me) return <p>Dein Konto wird geladen …</p>;
  if (!me.email) return (
    <>
      <h3>Farm sichern</h3>
      <p>Noch gehört deine Farm nur zu diesem Browser. Mit einem Konto kommst du von überall auf deinen Hof.</p>
      <Form check={RegisterSchema} values={{ email, password: pw }} submit={() => register(email, pw)} label="Konto anlegen"><Field label="E-Mail" type="email" value={email} set={setEmail} auto="username" /><Field label="Passwort" type="password" value={pw} set={setPw} auto="new-password" /></Form>
      <p><small>Die E-Mail ist dein Anmeldename. Das Spiel verschickt keine Post.</small></p>
      <div className="set">Ohne Konto umziehen<Btn onClick={() => void copy(farmKey() ?? '', 'Farm-Schlüssel kopiert. Gib ihn niemandem.')}>Schlüssel kopieren</Btn></div>
    </>
  );
  return (
    <>
      <h3>Konto</h3>
      <div className="set">{me.email}<span className="row"><Btn onClick={() => setOpen(!open)}>Passwort ändern</Btn><Btn onClick={() => void logout()}>Abmelden</Btn></span></div>
      {open && <Form check={ChangePasswordSchema} values={{ old, password: pw }} submit={async () => { if (await done('account:password', { old, password: pw })) { toast('Passwort geändert. Andere Geräte sind abgemeldet.'); setOpen(false); setOld(''); setPw(''); } }} label="Passwort speichern"><Field label="Bisher" type="password" value={old} set={setOld} auto="current-password" /><Field label="Neu" type="password" value={pw} set={setPw} auto="new-password" /></Form>}
    </>
  );
}
/** Ganz von vorn anfangen, mit Rückfrage. */
export function RestartBox() {
  const [open, setOpen] = useState(false), [sure, setSure] = useState(false), [busy, setBusy] = useState(false);
  return (
    <>
      <h3>Spielstand</h3>
      <div className="set">Wie alles begann<Btn onClick={() => set({ panel: null, intro: 'film' })}>Anfang ansehen</Btn></div>
      {!open ? <div className="set">Ganz von vorn anfangen<Btn onClick={() => { setSure(false); setOpen(true); }}>Neu anfangen</Btn></div> : <>
        <p><b>Wirklich alles auf Anfang?</b> Farm, Haus, Tiere, Münzen, Lager, Werkzeuge, Freundschaften im Dorf, Wichtel und Geschichte werden gelöscht. Das lässt sich nicht rückgängig machen.</p>
        <p>Du startest mit Haus, Verkaufsstand, Teich und 150 Münzen. Spielt gerade niemand sonst im Tal, beginnt es am 1. Frühling. Name, Aussehen, Konto, Freunde und Fotos bleiben.</p>
        <label className="set">Ja, alten Spielstand löschen<input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} /></label>
        <div className="row"><Btn onClick={() => setOpen(false)}>Doch nicht</Btn><Btn color="red" disabled={!sure || busy} onClick={() => { setBusy(true); void restartFarm().then((ok) => { if (!ok) setBusy(false); }); }}>{busy ? 'Einen Moment …' : 'Neu anfangen'}</Btn></div>
      </>}
    </>
  );
}
const WHO: Record<Visits, string> = { all: 'Alle', friends: 'Freunde', none: 'Niemand' };
export function PrivacyBox() {
  const s = useStore((e) => e.social);
  if (!s) return null;
  const save = async (p: Partial<{ visits: Visits; sharePos: boolean }>) => { const me = await ask('privacy:set', { visits: s.me.visits, sharePos: s.me.sharePos, ...p }), now = get().social; if (me && now) set({ social: { ...now, me } }); };
  return (
    <>
      <h3>Mitspieler</h3>
      <div className="set">Wer darf deine Farm besuchen?<span className="tabs">{VISITS.map((v) => <button key={v} type="button" className={s.me.visits === v ? 'on' : ''} aria-pressed={s.me.visits === v} onClick={() => void save({ visits: v })}>{WHO[v]}</button>)}</span></div>
      <label className="set">Freunde sehen mich auf der Karte<input type="checkbox" checked={s.me.sharePos} onChange={(e) => void save({ sharePos: e.target.checked })} /></label>
      {s.blocked.length > 0 && <><b>Blockiert</b><ul className="lines">{s.blocked.map((b) => <li key={b.id}><b>{b.name}</b><span><Btn onClick={() => void done('social:act', { type: 'unblock', id: b.id })}>Freigeben</Btn></span></li>)}</ul></>}
    </>
  );
}
