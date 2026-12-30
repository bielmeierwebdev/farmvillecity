import { GAME_TITLE } from '@fc/content';
import { PASSWORD_MIN } from '@fc/protocol';
import { useState } from 'react';
import { login, recover, register } from '../state/store';
import { Button, Field, Problem, Speech, useTask } from './parts';

type Mode = 'login' | 'register' | 'recover';
const LINES: Record<Mode, string> = {
  login: 'Da bist du ja! Ich hab nichts gelesen, aber deine Farm vermisst dich.',
  register: 'Neu hier? Dann brauche ich eine Anschrift. Ordnung muss sein, sonst landet deine Post bei Henk.',
  recover: 'Schlüssel verlegt? Passiert mir mit dem Fahrradschloss jede Woche. Du hast dir doch den Code notiert?',
};
const SUBMIT: Record<Mode, string> = { login: 'Anmelden', register: 'Konto anlegen', recover: 'Neues Passwort setzen' };

export function AuthScreen() {
  const [mode, setMode] = useState<Mode>('login'), [email, setEmail] = useState(''), [password, setPassword] = useState(''), [code, setCode] = useState('');
  const task = useTask(), fresh = mode !== 'login';
  return (
    <main className="stage">
      <h1 className="logo">{GAME_TITLE}</h1>
      <div className="panel sheet" key={mode}>
        {mode === 'recover' ? <h2>Passwort vergessen</h2> : (
          <div className="tabs" role="group" aria-label="Anmelden oder neues Konto">
            <button type="button" aria-pressed={mode === 'login'} onClick={() => setMode('login')}>Anmelden</button>
            <button type="button" aria-pressed={mode === 'register'} onClick={() => setMode('register')}>Neues Konto</button>
          </div>
        )}
        <form onSubmit={task.submit(() => (mode === 'login' ? login(email, password) : mode === 'register' ? register(email, password) : recover(email, code, password)))}>
          <Field label="E-Mail" type="email" name="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          {mode === 'recover' && <Field label="Wiederherstellungscode" name="code" autoComplete="off" required placeholder="XXXX-XXXX-XXXX-XXXX" value={code} onChange={(e) => setCode(e.target.value)} />}
          <Field label={mode === 'recover' ? 'Neues Passwort' : 'Passwort'} type="password" name="password" autoComplete={fresh ? 'new-password' : 'current-password'} required minLength={fresh ? PASSWORD_MIN : undefined} hint={fresh ? `Mindestens ${PASSWORD_MIN} Zeichen` : undefined} value={password} onChange={(e) => setPassword(e.target.value)} />
          <Problem text={task.error} />
          <Button type="submit" disabled={task.busy}>{task.busy ? 'Einen Moment …' : SUBMIT[mode]}</Button>
        </form>
        <button type="button" className="link" onClick={() => setMode(mode === 'recover' ? 'login' : 'recover')}>{mode === 'recover' ? 'Zurück zur Anmeldung' : 'Passwort vergessen?'}</button>
      </div>
      <Speech id="gundula" expression={mode === 'recover' ? 'ueberrascht' : mode === 'login' ? 'freude' : 'ruhig'}>{LINES[mode]}</Speech>
    </main>
  );
}
