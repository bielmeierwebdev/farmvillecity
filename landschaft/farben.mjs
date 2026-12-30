/**
 * Farben der Landschaft, je von fast schwarz bis zum hellsten Licht. Umrisse sind sehr dunkel und gehen ins Blaugrüne oder Weinrote.
 * Die Umgebungsvariable JAHR wählt die Jahreszeit. Alles, was wächst, wechselt dann die Palette, Gebäude und Fels bleiben.
 */
export const JAHR = process.env.JAHR ?? 'fruehling', JAHRE = ['fruehling', 'sommer', 'herbst', 'winter'];
if (!JAHRE.includes(JAHR)) throw new Error(`Unbekannte Jahreszeit: ${JAHR}`);
const wahl = (...F) => F[JAHRE.indexOf(JAHR)] ?? F[0];
export const GRAS = wahl(['#14452a', '#2b8428', '#49a626', '#66be2a', '#98dc36', '#ccf252'], ['#0f4430', '#1c7830', '#32962a', '#4eb02a', '#80cc30', '#bce84c'], ['#3c3418', '#7c6a1e', '#a88c26', '#c4a632', '#dec44a', '#f6e684'], ['#6a84b2', '#a6bede', '#d2e0f0', '#e2edf8', '#f4faff', '#ffffff']);
export const SCHATTENGRAS = wahl(['#0d3530', '#155431', '#1f6e30', '#2d8632', '#4aa038', '#74bc40'], ['#0b3432', '#114e34', '#186632', '#247c30', '#3e9634', '#66b03c'], ['#2c2418', '#5a461a', '#7c6220', '#967a28', '#b49638', '#d2b858'], ['#4c6698', '#7f9cc6', '#a8c0de', '#bcd0e8', '#d4e4f4', '#ecf6ff']);
export const LICHTGRAS = wahl(['#1f6428', '#469a28', '#6cbb28', '#8cd232', '#b8e848', '#e6f884'], ['#1a6030', '#3a922c', '#58ae2a', '#78c630', '#a8e040', '#daf474'], ['#54441a', '#94801e', '#c0a22a', '#d8bc3c', '#eed85c', '#fcf09c'], ['#88a2cc', '#c0d2ea', '#e2edf8', '#eef6fc', '#fafdff', '#ffffff']);
export const ERDE = wahl(['#8a4a18', '#bc7420', '#e29c26', '#f0ae2e', '#f8c044', '#ffdc80'], ['#8a4a18', '#c07a24', '#e4a430', '#f2b83a', '#fac850', '#ffe290'], ['#7a3e18', '#a8641e', '#cc8a28', '#dc9c32', '#eab048', '#f8d080'], ['#5c5478', '#8c86a4', '#b8b8cc', '#ccd0de', '#dfe4ee', '#f4f8ff']);
export const SAND = wahl(['#a87c4c', '#cfa86c', '#ecd098', '#f6e0b0', '#fdeec8', '#fffae4'], undefined, undefined, ['#7c84a4', '#b0b8cc', '#dadfe8', '#e8ecf2', '#f6f8fc', '#ffffff']) ?? ['#a87c4c', '#cfa86c', '#ecd098', '#f6e0b0', '#fdeec8', '#fffae4'];
export const BERG = wahl(['#4c3c40', '#6e5a54', '#94806c', '#a6927c', '#bca88e', '#d8c8ac'], undefined, undefined, ['#5a6488', '#8c98b4', '#bcc8d8', '#d0dae6', '#e4ecf4', '#fafcff']) ?? ['#4c3c40', '#6e5a54', '#94806c', '#a6927c', '#bca88e', '#d8c8ac'];
export const MOOR = wahl(['#1c3030', '#38543a', '#56703c', '#6c8644', '#8ea054', '#b8c47c'], ['#1c3030', '#38543a', '#56703c', '#6c8644', '#8ea054', '#b8c47c'], ['#302a2a', '#5a4a34', '#7c6a3c', '#928048', '#ae9c5c', '#d0c088'], ['#5a708e', '#8ca4bc', '#b4c8d4', '#c8d8e0', '#dce8ee', '#f4fafc']);
/** Im Zauberhain ist immer schon die nächste Jahreszeit */
export const HAIN = wahl(['#0c4048', '#18786a', '#2a9c7c', '#46b88c', '#7cdca4', '#c4f8cc'], ['#40304c', '#7c5088', '#a87498', '#c894a4', '#e8bcb4', '#fce4d0'], ['#3c5088', '#6c8cc0', '#98b8dc', '#b4d0ea', '#d4e8f8', '#f4fcff'], ['#104838', '#208458', '#34aa64', '#58c874', '#94e890', '#d4fcbc']);
export const DICKICHT = wahl(['#0a2630', '#0e3436', '#12423a', '#17503e', '#226248', '#347a50'], ['#092630', '#0c3436', '#0f4238', '#144e3a', '#1e6042', '#2e764a'], ['#24181c', '#34231e', '#483020', '#583c22', '#6e4e28', '#8a6834'], ['#283c60', '#3a5480', '#54709c', '#6884ae', '#88a4c8', '#b4cce4']);
export const KRUME = ['#431d16', '#6f3a1f', '#94532a', '#b06c34', '#cb8946', '#e6ac64'];
export const NASS = ['#2a1424', '#45222a', '#5c3230', '#704038', '#8a564a', '#ac7e74'];
export const WASSER = wahl(['#17406e', '#2c70ae', '#3a88c6', '#4c9ed6', '#74c0ea', '#b8e8fc', '#ffffff'], ['#124878', '#2678b4', '#3494cc', '#48aadc', '#70caee', '#b8f0fc', '#ffffff'], ['#1c3c62', '#30649a', '#407ab0', '#5490c0', '#7cb4d8', '#bce0f0', '#ffffff'], ['#3c6a98', '#7cb0d4', '#a4d0e8', '#b8def0', '#d4eef8', '#ecfaff', '#ffffff']);
export const UFER = ['#4a1c14', '#84401a', '#b8641c', '#dc8c28', '#f6b848'];
export const STEIN = ['#28202c', '#565060', '#858090', '#aca8b0', '#d0ccd0', '#f2efe8'];
export const PLATTE = ['#7a4424', '#8c7c74', '#ab9d8e', '#c8baa2', '#e2d6ba', '#f8f0d8'];
export const HOLZ = ['#2b1018', '#5e2a1c', '#93501c', '#c67826', '#eca43e', '#ffd270'];
export const PFAHL = ['#24101c', '#4c2622', '#7a4428', '#a86a36', '#d0964e', '#f2c67e'];
export const BIRKE = ['#2b1e36', '#786a8e', '#b0a4bc', '#dcd6de', '#f6f2ec', '#ffffff'];
export const DACH = ['#3a0e20', '#7e1f28', '#ae3328', '#d2502e', '#f0793a', '#ffab5c'];
export const DAECHER = { rot: DACH, blau: ['#141a38', '#28406c', '#3c6090', '#5480ac', '#78a4c8', '#a8d0e4'], gruen: ['#0c2c30', '#1c5444', '#2c7850', '#46985a', '#74bc6c', '#b0e08c'], braun: ['#2c1420', '#5c3028', '#844830', '#a8643c', '#cc8a50', '#ecb878'], violett: ['#28143c', '#50306c', '#744890', '#9468ac', '#b88cc8', '#dcb8e4'], grau: ['#201c30', '#444058', '#686480', '#8c88a0', '#b0acc0', '#d8d4e0'], schnee: ['#6a84b2', '#a6bede', '#cfdff0', '#e4eef8', '#f6fbff', '#ffffff'] };
export const PUTZ = ['#8a4c34', '#d09a58', '#ecc47c', '#fbe0a0', '#fff2c8'];
export const TUER = ['#0c2c36', '#12544a', '#1c7c56', '#34a262', '#74cc7a'];
export const REET = ['#3a1c24', '#6b4230', '#9c6e36', '#cc9c46', '#ecc664', '#ffe694'];
export const ZIEGEL = ['#5a1822', '#96302a', '#bc482e', '#d8643a', '#f08a50'];
export const GLAS = ['#14305e', '#2c6cb4', '#58aee0', '#c0f0fa'], WEISS = ['#a08a90', '#e4d8cc', '#fffaf0'];
const schneebusch = ['#10263c', '#1c4a58', '#3c7484', '#88b4c4', '#dcecf4', '#ffffff'];
export const LAUB = {
  eiche: wahl(['#08222a', '#0c4a2c', '#15742c', '#2ca02c', '#66c832', '#c4ee50'], ['#07222c', '#0a4630', '#106a2e', '#208e2c', '#50b42c', '#a4dc44'], ['#30101c', '#74241a', '#b0441c', '#dc7620', '#f8ac38', '#ffe070'], schneebusch),
  birke: wahl(['#143228', '#2a6a28', '#4f9828', '#88c42c', '#c2e640', '#f6fc90'], ['#123028', '#22602a', '#3e8a2a', '#6cb02a', '#a4d438', '#e4f480'], ['#3a2010', '#865412', '#c0861a', '#eab42a', '#fcd850', '#fff4a0'], schneebusch),
  fichte: wahl(['#081a2e', '#0a3a48', '#105a54', '#1a7e5a', '#46a864', '#9adc80'], ['#081a2e', '#0a3a48', '#0f5650', '#177456', '#3a9a5c', '#88cc74'], ['#0c1a28', '#12363c', '#1c5244', '#2c6c48', '#5a8e54', '#a4bc74'], ['#081a2e', '#0f3a4c', '#1f6068', '#6ca4b0', '#d0e6f0', '#ffffff']),
  apfel: wahl(['#0c2c28', '#185a2c', '#328a2c', '#5eb830', '#9cda42', '#def470'], ['#0b2a28', '#14522c', '#287e2c', '#4aa62e', '#84cc3c', '#cbee64'], ['#341420', '#7c301c', '#b45a20', '#dc8c2c', '#f4bc48', '#ffe88c'], schneebusch),
  busch: wahl(['#08222e', '#0a4642', '#126e50', '#22985e', '#56c26c', '#b0ec8c'], ['#08222e', '#0a4440', '#10664a', '#1c8a54', '#48b060', '#9cdc7c'], ['#24161c', '#5c2e1e', '#8c5024', '#b87830', '#dca44a', '#f8d888'], schneebusch),
};
export const SCHATTEN = '#2c1c14';
/** Felskanten: rundliche Brocken, oben golden im Licht */
export const FELS = JAHR === 'winter' ? ['#1c1424', '#38303c', '#584e58', '#7c7278', '#a8a4b0', '#dce8f4', '#ffffff'] : ['#1c0e14', '#38221c', '#5a3c20', '#7e5a26', '#a87e30', '#d8ac3c', '#f8e060'];
export const KIRSCHE = JAHR === 'sommer' ? LAUB.apfel : wahl(['#5c2444', '#a44c78', '#dc84ac', '#f6b2cc', '#ffdce6', '#ffffff'], [], ['#381028', '#841c34', '#bc3438', '#e06040', '#f8985c', '#ffd49c'], schneebusch);
export const BLUETE = ['#7a1c50', '#e4649c', '#ff9cc4', '#ffd6e6', '#ffffff'];
/** Aus einem Grundton fünf Stufen: Umriss, Schatten, Ton, Licht, Glanz */
export const rampe = (c) => [misch(c, '#1c0c24', 0.78), misch(c, '#2c1038', 0.36), c, misch(c, '#fff2b0', 0.36), misch(c, '#fffbe8', 0.72)];
/** Zwischenton, für ruhige Flecken in großen Flächen */
export const misch = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
