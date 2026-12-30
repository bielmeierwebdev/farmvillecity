import { useState } from 'react';
import { codeNoted } from '../state/store';
import { Button, Speech } from './parts';

export function CodeCard({ code, onDone }: { code: string; onDone: () => void }) {
  const [noted, setNoted] = useState(false), [copied, setCopied] = useState<'ja' | 'nein' | null>(null);
  const copy = () => navigator.clipboard.writeText(code).then(() => setCopied('ja'), () => setCopied('nein'));
  return (
    <>
      <p>Mit diesem Code kommst du wieder auf deine Farm, falls du dein Passwort vergisst. Er wird nur jetzt angezeigt.</p>
      <output className="code">{code}</output>
      <Button kind="quiet" onClick={copy}>{copied === 'ja' ? 'Kopiert' : 'Code kopieren'}</Button>
      {copied === 'nein' && <p role="alert">Das Kopieren hat nicht geklappt. Bitte schreib den Code ab.</p>}
      <label className="check"><input type="checkbox" checked={noted} onChange={(e) => setNoted(e.target.checked)} />Ich habe den Code sicher notiert.</label>
      <Button disabled={!noted} onClick={onDone}>Weiter</Button>
    </>
  );
}
export const RecoveryCode = ({ code }: { code: string }) => (
  <main className="stage">
    <div className="panel sheet"><h2>Dein Wiederherstellungscode</h2><CodeCard code={code} onDone={codeNoted} /></div>
    <Speech id="gundula" expression="verlegen">Den Zettel hier gut aufheben! Ich darf ihn dir kein zweites Mal zustellen. Vorschrift.</Speech>
  </main>
);
