import { lazy, Suspense, useEffect } from 'react';
import { dismissNotice, loadSession, useGame } from '../state/store';
import { AuthScreen } from './AuthScreen';
import { CreateFarm } from './CreateFarm';
import { Dorf } from './Dorf';
import { Button } from './parts';
import { RecoveryCode } from './RecoveryCode';

/** Das Spiel selbst wird erst nach der Anmeldung geladen */
const Game = lazy(() => import('./Game').then((m) => ({ default: m.Game })));
const Wait = () => <main className="stage"><p className="panel sheet">Einen Moment …</p></main>;
function Screen() {
  const { phase, account, state, recoveryCode } = useGame();
  if (phase === 'loading') return <Wait />;
  if (phase === 'offline') return <main className="stage"><div className="panel sheet"><h2>Keine Verbindung</h2><p>Der Server ist gerade nicht erreichbar.</p><Button onClick={() => void loadSession()}>Noch einmal versuchen</Button></div></main>;
  if (recoveryCode) return <RecoveryCode code={recoveryCode} />;
  if (!account) return <AuthScreen />;
  return state ? <Suspense fallback={<Wait />}><Game s={state} /></Suspense> : <CreateFarm />;
}
export function App() {
  const notice = useGame((s) => s.notice), imSpiel = useGame((s) => !!s.account && !!s.state && !s.recoveryCode);
  useEffect(() => { void loadSession(); }, []);
  return <>{!imSpiel && <Dorf />}{notice && <div className="panel notice" role="status"><p>{notice}</p><Button kind="quiet" onClick={dismissNotice}>Verstanden</Button></div>}<Screen /></>;
}
