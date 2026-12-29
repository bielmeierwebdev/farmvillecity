import { useEffect, useRef } from 'react';
import { placeIn, INNER, isInner, caveCode, mineObjects, type FarmObject, mateOf, homeMask, layerOf, footprint, isPath, met, type FriendSpot, NPC_IDS, npcAt, NPCS, CLOTH_COLORS, isHouse, isNode, landSize, landOf, MAPS, SIZE, groundAt, type Area, type Plot, isRipe, key, objectDef, occupancy, terrainAt } from '@fl/shared';
import { avatarPos, emit, peers } from '../bus';
import { get, now, useStore } from '../store';

const NO_PLOTS: Record<string, Plot> = {};
/** Punktfarbe einer Person auf der Karte: ihre Oberteilfarbe. */
export const npcColor = (id: (typeof NPC_IDS)[number]) => CLOTH_COLORS[NPCS[id].look.topColor];
/** Farmkarte in Isometrie, 4 x 2 Pixel je Kachel. Mit `walk` läuft die Figur zum angetippten Ort. */
const NO_THINGS: Record<string, FarmObject> = {};
export const PEER = '#7cd0ff', FRIEND = '#ff9ad0';
export function MiniMap({ scale, walk, area: show, spots }: { scale: number; walk?: () => void; area?: Area; /** Freunde außerhalb der eigenen Umgebung */ spots?: FriendSpot[] }) {
  const ref = useRef<HTMLCanvasElement>(null), here = useStore((s) => s.area), area = show ?? here, objects = useStore((s) => (area === 'farm' ? (s.visit && !s.visit.house ? s.visit.objects : s.state!.objects) : area === 'house' ? (s.visit?.house?.furniture ?? s.state!.furniture) : area === 'mine' ? NO_THINGS : MAPS[area])), plots = useStore((s) => (area === 'farm' ? (s.visit && !s.visit.house ? s.visit.plots : s.state!.plots) : NO_PLOTS));
  const rooms = useStore((s) => homeMask(s.visit?.house?.home ?? s.state!.player.life.home)), mine = useStore((s) => s.state!.player.life.mine), pit = area === 'mine' ? caveCode(mine.day, mine.floor) : 0, land = pit || area === 'farm' ? pit || landOf(objects) : area === 'house' ? rooms : isInner(area) ? INNER[placeIn(area)].mask : 0, { w: wide, h: N } = area === 'farm' ? landSize(land) : { w: SIZE, h: SIZE }, inside = area === 'house' || isInner(area), /** Im Haus nur den Ausschnitt mit den Zimmern zeigen */ X0 = inside ? 36 : 0, Y0 = inside ? 10 : 0, W = inside ? 70 : (wide + N) * 2, H = inside ? 36 : wide + N, zoom = (scale * 4 * SIZE) / W;
  useEffect(() => {
    const base = document.createElement('canvas'); base.width = W; base.height = H;
    const g = base.getContext('2d')!; g.translate(-X0, -Y0); const things = area === 'mine' ? mineObjects(mine) : objects, occ = occupancy(things), t = now();
    for (let x = 0; x < wide; x++) for (let y = 0; y < N; y++) {
      const T = area === 'farm' ? groundAt(occ, x, y) : terrainAt(x, y, area, land), soil = occ.ground.get(key(x, y))?.kind; if (inside) { const f = occ.get(key(x, y)); if (T !== 'forest') { g.fillStyle = f && layerOf(f.kind) === 'floor' ? '#a5764f' : T === 'road' ? '#f6c945' : (x + y) % 2 ? '#e6c08c' : '#dcb47f'; g.fillRect((x - y + N - 1) * 2, x + y, 4, 2); } continue; }
      if (area === 'mine') { const f = occ.get(key(x, y)); if (T !== 'forest') { g.fillStyle = !f ? '#b89a80' : ({ mine_rock: '#7a6658', mine_ore: '#e08a3c', mine_crystal: '#b06af0', mine_silver: '#e8f0fa', mine_star: '#ffe58a', glowcap: '#6ff0a0', mine_up: '#fff3b8', mine_down: '#2a2036', mine_lift: '#d9544a', mine_chest: '#f6c945' } as Partial<Record<string, string>>)[f.kind] ?? '#b89a80'; g.fillRect((x - y + N - 1) * 2, x + y, 4, 2); } continue; }
      const o = occ.get(key(x, y)), p = plots[key(x, y)];
      let c = T === 'water' ? (area === 'sea' || area === 'beach' ? '#4fa9cf' : '#5fb4d6') : T === 'sand' ? '#ecd5a3' : T === 'deck' ? '#c9965f' : T === 'forest' ? '#4f8a45' : T === 'road' ? '#d8b384' : (x + y) % 2 ? '#93cb5e' : '#8bc457';
      if (soil && soil !== 'water') c = ({ soil_earth: '#d9b878', soil_sand: '#ecd5a3', soil_gravel: '#bdb6b0', soil_slab: '#cfc8be', soil_deck: '#c9965f' } as Partial<Record<string, string>>)[soil] ?? c;
      if (p) c = p.crop ? (isRipe(p, t) ? '#f6c945' : '#5f9a3c') : '#a06e48';
      if (o) c = isPath(o.kind) ? '#d8b384' : { building: '#d4694a', fence: '#c49566', plant: '#3f7d3c', decor: '#9a8f9c', path: '#d8b384', yard: '#c96f9a', home: '#a5764f', wild: ({ tallgrass: '#a6cf4e', wild_oak: '#3f7d3c', wild_pine: '#2f6a3c', wild_birch: '#5f9a3c', wild_rock: '#8f8a90', rubble: '#8f8a90', crag: '#8f8a90', weeds: '#76a646', bramble: '#6f7a44' } as Partial<Record<string, string>>)[o.kind] ?? '#8a6244', ground: '#93cb5e', wet: o.kind === 'bridge' ? '#b98a5c' : '#6fae5a' }[objectDef(o.kind).category];
      if (o?.kind === 'jetty') c = '#b98a5c'; if (o) c = ({ townhall: '#4f8f86', bakery: '#e08a4a', smithy: '#5d6478', post: '#4f7fb5', cottage: '#a583c8', fisher_hut: '#8a7a66', vet: '#6fbfa0', inn: '#c9524a', workshop: '#b9854f', lab: '#7f6bb8', nursery: '#6fae5c', beach_hut: '#4fa3b5', observatory: '#5a5f9a', glasshouse: '#a9e0de' } as Partial<Record<string, string>>)[o.kind] ?? c;
      if (o && isNode(o.kind)) c = '#ffd76a'; if (o) c = ({ cherry_tree: '#e8485c', apple_tree: '#ff9a4a', plum_tree: '#7a58c4', press: '#8a5f42', crate: '#c08a56', cliff: '#8f8a90', mine: '#5a5060', cart: '#7d7889', boat: '#c9604a', campfire: '#f0743a', tent: '#6fa58c', stage: '#a8404e', fest_stall: '#e8708a', fest_center: '#f6c945', garland: '#e0a02e', fest_table: '#b07c4f', palm: '#4f8a45', beach_chair: '#5b8bc9', parasol: '#ef8a4e', sandcastle: '#d9bd86', buoy: '#d9544a', cutter: '#3f7f94', ship: '#c9965f', wheelhouse: '#d9544a', signpost: '#fdf3df', marker: '#fdf3df' } as Partial<Record<string, string>>)[o.kind] ?? c;
      if (o?.kind === 'barn') c = '#a63f35'; if (o?.kind === 'stall') c = '#f29a8a';
      g.fillStyle = c; g.fillRect((x - y + N - 1) * 2, x + y, 4, 2);
    }
    for (const o of Object.values(objects)) if (isHouse(o.kind)) { const [w, h] = footprint(o.kind, o.rot); g.fillStyle = '#fff'; g.fillRect((o.x + w / 2 - o.y - h / 2 + N) * 2 - 1, o.x + o.y + (w + h) / 2 - 1, 3, 3); }
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw); const c = ref.current?.getContext('2d'); if (!c) return;
      c.clearRect(0, 0, W, H); c.drawImage(base, 0, 0);
      const st = get().state, dot = (px: number, py: number, col: string) => { const x = Math.round((px - py + N) * 2) - X0, y = Math.round(px + py) - Y0; c.fillStyle = '#4a2c2a'; c.fillRect(x - 2, y - 2, 4, 4); c.fillStyle = col; c.fillRect(x - 1, y - 1, 2, 2); };
      if (st) for (const id of NPC_IDS) if (met(st.bonds[id])) { const mate = mateOf(st.player) === id, p = npcAt(id, now(), get().visit?.house ? st.objects : get().visit?.objects ?? st.objects, mate); if (p.area === area && !p.inside && !(mate && p.area === 'farm' && get().visit)) dot(p.x, p.y, npcColor(id)); }
      const near = area === get().area; for (const f of spots ?? []) if (!near || !peers.has(f.id)) dot(f.x, f.y, FRIEND);
      if (!near) return;
      const pals = get().social?.friends; for (const p of peers.values()) dot(p.x, p.y, pals?.some((f) => f.id === p.id) ? FRIEND : PEER);
      const x = Math.round((avatarPos.x - avatarPos.y + N) * 2) - X0, y = Math.round(avatarPos.x + avatarPos.y) - Y0;
      c.fillStyle = '#4a2c2a'; c.fillRect(x - 2, y - 2, 5, 5); c.fillStyle = Math.floor(performance.now() / 400) % 2 ? '#fff3b8' : '#ff7a6a'; c.fillRect(x - 1, y - 1, 3, 3);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [objects, plots, mine, area, spots, land, wide, N, W, H]);
  return <canvas ref={ref} className="icon" width={W} height={H} style={{ width: W * zoom, height: H * zoom, cursor: walk ? 'pointer' : undefined }} onClick={walk && ((e) => {
    const r = e.currentTarget.getBoundingClientRect(), a = ((e.clientX - r.left) / r.width) * W / 2 + X0 / 2 - N, b = ((e.clientY - r.top) / r.height) * H + Y0, x = Math.floor((a + b) / 2), y = Math.floor((b - a) / 2);
    if (x >= 0 && y >= 0 && x < wide && y < N) { emit('walkTo', { x, y }); walk(); }
  })} />;
}
