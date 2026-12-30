import type { SaveState } from '@fc/rules';
import { useUi } from '../state/ui';
import { Bag, Chest, Shipping } from './panels/Bag';
import { Morning, Options, Sleep } from './panels/Day';
import { ElfList, ElfPanel } from './panels/Elves';
import { KidPanel, Naming } from './panels/Family';
import { FeastPanel } from './panels/Feast';
import { Fishing } from './panels/Fish';
import { Friends } from './panels/Friends';
import { HelpPanel, Welcome } from './panels/Guide';
import { FeastTable, FriendCard, FriendTree, GuestPanel } from './panels/Guests';
import { Wardrobe } from './panels/Look';
import { Kitchen, Workbook, WorkshopPanel } from './panels/Make';
import { AnimalPanel, People, TalkPanel, TextPanel } from './panels/Talk';
import { CalendarPanel, Ferry, Lift, Mail, MapPanel, Museum, Progress, Projects } from './panels/Town';
import { Carpenter, ShopPanel, Smith, Vet } from './panels/Trade';

export function Panels({ s }: { s: SaveState }) {
  const p = useUi((u) => u.panel); if (!p) return null;
  switch (p.id) {
    case 'rucksack': return <Bag s={s} />; case 'versand': return <Shipping s={s} />; case 'truhe': return <Chest s={s} x={p.x} y={p.y} />;
    case 'werkbuch': return <Workbook s={s} />; case 'werkstatt': return <WorkshopPanel s={s} x={p.x} y={p.y} />; case 'kueche': return <Kitchen s={s} />;
    case 'laden': return <ShopPanel key={p.shop} s={s} id={p.shop} />; case 'schmiede': return <Smith s={s} />; case 'bauen': return <Carpenter s={s} />; case 'tiere': return <Vet s={s} />;
    case 'gespraech': return <TalkPanel key={p.npc} s={s} npc={p.npc} />; case 'text': return <TextPanel text={p.text} title={p.title} name={s.profile.playerName} />; case 'tier': return <AnimalPanel s={s} id={p.animal} />; case 'leute': return <People s={s} />;
    case 'projekte': return <Projects s={s} />; case 'museum': return <Museum s={s} />; case 'post': return <Mail s={s} />; case 'erfolge': return <Progress s={s} />; case 'kalender': return <CalendarPanel s={s} />; case 'karte': return <MapPanel s={s} />; case 'faehre': return <Ferry s={s} />; case 'aufzug': return <Lift s={s} />;
    case 'angeln': return <Fishing hard={p.hard} />; case 'fest': return <FeastPanel s={s} />; case 'freunde': return <Friends s={s} />; case 'aussehen': return <Wardrobe s={s} home={!!p.home} />;
    case 'gast': return <GuestPanel s={s} id={p.guest} />; case 'festtafel': return <FeastTable s={s} />; case 'freundesbaum': return <FriendTree />; case 'freund': return <FriendCard friend={p.friend} />; case 'kind': return <KidPanel s={s} id={p.kid} />; case 'taufe': return <Naming s={s} />;
    case 'elfen': return <ElfList s={s} />; case 'elfe': return <ElfPanel key={p.elf} s={s} id={p.elf} here={!!p.here} first={!!p.first} />;
    case 'willkommen': return <Welcome s={s} />; case 'hilfe': return <HelpPanel s={s} />; case 'schlafen': return <Sleep />; case 'morgen': return <Morning s={s} day={p.day} />; case 'einstellungen': return <Options s={s} />;
    default: return null;
  }
}
