import { useEffect, useRef, useState } from 'react';
import { areaName, MAX_TEXT } from '@fl/shared';
import { sfx } from '../game/sfx';
import { ask } from '../net/session';
import { get, set, setSettings, useStore } from '../store';
import { Icon } from './bits';

type Tab = 'here' | 'group' | 'all';
/** Chatleiste unten links: Umgebung, eigene Gruppe und ganze Welt. */
export function Chat() {
  const open = useStore((s) => s.settings.chat), chat = useStore((s) => s.chat), me = useStore((s) => s.state!.player.id), area = useStore((s) => s.area), group = useStore((s) => s.group?.mine);
  const want = useStore((s) => s.chatTab), setTab = (chatTab: Tab) => set({ chatTab }), tab: Tab = want === 'group' && !group ? 'here' : want;
  const [text, setText] = useState(''), [seen, setSeen] = useState<Record<Tab, number>>(() => { const n = chat[chat.length - 1]?.id ?? 0; return { here: n, group: n, all: n }; }), input = useRef<HTMLInputElement>(null), list = useRef<HTMLUListElement>(null);
  const lines = chat.filter((l) => l.channel === tab), last = lines[lines.length - 1]?.id ?? 0, fresh = (c: Tab) => (c !== 'group' || !!group) && chat.some((l) => l.channel === c && l.id > seen[c] && l.from.id !== me);
  useEffect(() => { if (open) list.current?.scrollTo(0, 1e6); }, [last, open, tab]);
  useEffect(() => { if (open && last) setSeen((s) => (s[tab] >= last ? s : { ...s, [tab]: last })); }, [last, open, tab]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => { const s = get(); if (e.key !== 'Enter' || s.panel || s.phone || s.talk || s.card || s.recovery || document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLButtonElement) return; e.preventDefault(); if (!s.settings.chat) setSettings({ chat: true }); setTimeout(() => input.current?.focus()); };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, []);
  const send = async () => { const t = text.trim(); if (!t) { input.current?.blur(); return; } setText(''); if ((await ask('chat:say', { channel: tab, text: t })) === undefined) setText((x) => x || t); };
  if (!open) return <button type="button" className="slot chatbtn" title="Chat öffnen (Enter)" aria-label="Chat öffnen" onClick={() => { sfx('click'); setSettings({ chat: true }); }}><Icon n="talk" s={48} />{(fresh('here') || fresh('group') || fresh('all')) && <i className="badge dot" />}</button>;
  const button = (c: Tab, l: string) => <button type="button" className={tab === c ? 'on' : ''} onClick={() => { sfx('click'); setTab(c); }}>{l}{tab !== c && fresh(c) && <i className="badge dot" />}</button>;
  return (
    <section className="chat panel" aria-label="Chat">
      <div className="tabs">{button('here', area === 'farm' ? 'Farm' : areaName(area))}{group && button('group', 'Gruppe')}{button('all', 'Alle')}<button type="button" className="fold" aria-label="Chat einklappen" onClick={() => { sfx('click'); setSettings({ chat: false }); }}><Icon n="close" /></button></div>
      <ul ref={list} aria-live="polite">{lines.length ? lines.map((l) => <li key={l.id}><button type="button" disabled={l.from.id === me} onClick={() => set({ card: l.from.id })}>{l.from.name}</button> {l.text}</li>) : <li className="empty">{tab === 'here' ? 'Hier ist es noch still. Sag Hallo!' : tab === 'group' ? `Hier liest nur „${group?.name}“ mit.` : 'Was du hier schreibst, lesen alle, die gerade spielen.'}</li>}</ul>
      <form onSubmit={(e) => { e.preventDefault(); void send(); }}><input ref={input} value={text} maxLength={MAX_TEXT} placeholder="Schreib etwas" aria-label="Nachricht" autoComplete="off" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && e.currentTarget.blur()} /><button type="submit" className="btn green">Sagen</button></form>
    </section>
  );
}
