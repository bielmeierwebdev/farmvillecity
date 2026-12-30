import { PASSWORD_MIN, type BackupView } from '@fc/protocol';
import { formatDate } from '@fc/rules';
import { useEffect, useRef, useState } from 'react';
import { api } from '../net/api';
import { restore } from '../state/act';
import { deleteAccount, logout, useGame } from '../state/store';
import { Button, Field, Problem, useTask } from './parts';
import { CodeCard } from './RecoveryCode';

type Page = 'menu' | 'backups' | 'password' | 'code' | 'delete';
const TITLES: Record<Page, string> = { menu: 'Einstellungen', backups: 'Frühere Tage', password: 'Passwort ändern', code: 'Neuer Wiederherstellungscode', delete: 'Konto löschen' };

export function Settings({ revisionDay, onClose }: { revisionDay: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null), [page, setPage] = useState<Page>('menu'), email = useGame((s) => s.account?.email), task = useTask();
  useEffect(() => { dialog.current?.showModal(); }, []);
  return (
    <dialog ref={dialog} className="panel sheet" aria-labelledby="settings-title" onClose={onClose}>
      <h2 id="settings-title">{TITLES[page]}</h2>
      {page === 'menu' && (
        <div className="menu">
          <p>Angemeldet als <b>{email}</b></p>
          <Button kind="quiet" onClick={() => setPage('backups')}>Frühere Tage</Button>
          <Button kind="quiet" onClick={() => setPage('password')}>Passwort ändern</Button>
          <Button kind="quiet" onClick={() => setPage('code')}>Neuer Wiederherstellungscode</Button>
          <Button kind="quiet" onClick={() => setPage('delete')}>Konto löschen</Button>
          <Problem text={task.error} />
          <Button kind="quiet" disabled={task.busy} onClick={() => void task.start(logout)}>Abmelden</Button>
        </div>
      )}
      {page === 'backups' && <Backups today={revisionDay} onDone={() => dialog.current?.close()} />}
      {page === 'password' && <Password />}
      {page === 'code' && <NewCode onDone={() => setPage('menu')} />}
      {page === 'delete' && <Delete />}
      <div className="row">{page !== 'menu' && <Button kind="quiet" onClick={() => setPage('menu')}>Zurück</Button>}<Button kind="quiet" onClick={() => dialog.current?.close()}>Schließen</Button></div>
    </dialog>
  );
}
function Backups({ today, onDone }: { today: number; onDone: () => void }) {
  const [list, setList] = useState<BackupView[] | null>(null), [picked, setPicked] = useState<number | null>(null), loading = useTask(), task = useTask();
  const { start } = loading;
  // Nur beim Öffnen laden
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void start(async () => setList(await api.backups())); }, []);
  if (picked !== null) return (
    <>
      <p>Zurück zum Morgen von <b>{formatDate(picked)}</b>? {picked === today ? 'Alles, was du heute getan hast, geht verloren.' : 'Alles, was danach geschah, geht verloren.'}</p>
      <Problem text={task.error} />
      <div className="row"><Button kind="danger" disabled={task.busy} onClick={() => void task.start(async () => { await restore(picked); onDone(); })}>Zurückkehren</Button><Button kind="quiet" onClick={() => setPicked(null)}>Abbrechen</Button></div>
    </>
  );
  return (
    <>
      <p>Jeden Morgen wird deine Farm gesichert. Die letzten sieben Tage bleiben erhalten.</p>
      <Problem text={loading.error} />
      <ul className="backups">{list?.map((b) => <li key={b.dayIndex}><button type="button" onClick={() => setPicked(b.dayIndex)}><span>{formatDate(b.dayIndex)}</span><span>{b.coins.toLocaleString('de-DE')} Münzen</span></button></li>)}</ul>
    </>
  );
}
function Password() {
  const [current, setCurrent] = useState(''), [password, setPassword] = useState(''), [done, setDone] = useState(false), task = useTask();
  if (done) return <p role="status">Dein Passwort ist geändert. Alle anderen Geräte sind abgemeldet.</p>;
  return (
    <form onSubmit={task.submit(async () => { await api.changePassword({ current, password }); setDone(true); })}>
      <Field label="Bisheriges Passwort" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
      <Field label="Neues Passwort" type="password" autoComplete="new-password" required minLength={PASSWORD_MIN} hint={`Mindestens ${PASSWORD_MIN} Zeichen`} value={password} onChange={(e) => setPassword(e.target.value)} />
      <Problem text={task.error} />
      <Button type="submit" disabled={task.busy}>Passwort ändern</Button>
    </form>
  );
}
function NewCode({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState(''), [code, setCode] = useState<string | null>(null), task = useTask();
  if (code) return <CodeCard code={code} onDone={onDone} />;
  return (
    <form onSubmit={task.submit(async () => setCode((await api.renewCode({ password })).recoveryCode))}>
      <p>Du bekommst einen neuen Code. Der bisherige gilt dann nicht mehr.</p>
      <Field label="Passwort" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      <Problem text={task.error} />
      <Button type="submit" disabled={task.busy}>Neuen Code anfordern</Button>
    </form>
  );
}
function Delete() {
  const [password, setPassword] = useState(''), task = useTask();
  return (
    <form onSubmit={task.submit(() => deleteAccount(password))}>
      <p>Dein Konto, deine Farm und alle Sicherungen werden gelöscht. Das lässt sich nicht rückgängig machen.</p>
      <Field label="Passwort zur Bestätigung" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      <Problem text={task.error} />
      <Button type="submit" kind="danger" disabled={task.busy}>Endgültig löschen</Button>
    </form>
  );
}
