/** Farben der Landschaft, je von fast schwarz bis zum hellsten Licht. Umrisse sind sehr dunkel und gehen ins Blaugrüne oder Weinrote. */
export const GRAS = ['#14452a', '#2b8428', '#49a626', '#66be2a', '#98dc36', '#ccf252'];
export const SCHATTENGRAS = ['#0d3530', '#155431', '#1f6e30', '#2d8632', '#4aa038', '#74bc40'];
export const LICHTGRAS = ['#1f6428', '#469a28', '#6cbb28', '#8cd232', '#b8e848', '#e6f884'];
export const ERDE = ['#8a4a1c', '#c67c24', '#eaa336', '#f3b242', '#f9c55a', '#ffe08c'];
export const KRUME = ['#431d16', '#6f3a1f', '#94532a', '#b06c34', '#cb8946', '#e6ac64'];
export const NASS = ['#2a1424', '#45222a', '#5c3230', '#704038', '#8a564a', '#ac7e74'];
export const WASSER = ['#154a9a', '#1f70c8', '#2a8ae0', '#46a6f0', '#7ed0fa', '#c4f0ff', '#ffffff'];
export const UFER = ['#331620', '#6b3820', '#a3601f', '#d18e30', '#f0ba52'];
export const STEIN = ['#262238', '#54506c', '#86849c', '#b2b2c0', '#dcdce2', '#fafaf4'];
export const PLATTE = ['#7a4424', '#8c7c74', '#ab9d8e', '#c8baa2', '#e2d6ba', '#f8f0d8'];
export const HOLZ = ['#2b1018', '#5e2a1c', '#93501c', '#c67826', '#eca43e', '#ffd270'];
export const PFAHL = ['#24101c', '#4c2622', '#7a4428', '#a86a36', '#d0964e', '#f2c67e'];
export const BIRKE = ['#2b1e36', '#786a8e', '#b0a4bc', '#dcd6de', '#f6f2ec', '#ffffff'];
export const DACH = ['#3a0e20', '#7e1f28', '#ae3328', '#d2502e', '#f0793a', '#ffab5c'];
export const PUTZ = ['#8a4c34', '#d09a58', '#ecc47c', '#fbe0a0', '#fff2c8'];
export const TUER = ['#0c2c36', '#12544a', '#1c7c56', '#34a262', '#74cc7a'];
export const REET = ['#3a1c24', '#6b4230', '#9c6e36', '#cc9c46', '#ecc664', '#ffe694'];
export const ZIEGEL = ['#5a1822', '#96302a', '#bc482e', '#d8643a', '#f08a50'];
export const GLAS = ['#14305e', '#2c6cb4', '#58aee0', '#c0f0fa'], WEISS = ['#a08a90', '#e4d8cc', '#fffaf0'];
export const LAUB = {
  eiche: ['#08222a', '#0c4a2c', '#15742c', '#2ca02c', '#66c832', '#c4ee50'], birke: ['#143228', '#2a6a28', '#4f9828', '#88c42c', '#c2e640', '#f6fc90'],
  fichte: ['#081a2e', '#0a3a48', '#105a54', '#1a7e5a', '#46a864', '#9adc80'], apfel: ['#0c2c28', '#185a2c', '#328a2c', '#5eb830', '#9cda42', '#def470'],
  busch: ['#08222e', '#0a4642', '#126e50', '#22985e', '#56c26c', '#b0ec8c'],
};
export const BLUETE = ['#7a1c50', '#e4649c', '#ff9cc4', '#ffd6e6', '#ffffff'], SCHATTEN = '#0c2c40';
/** Zwischenton, für ruhige Flecken in großen Flächen */
export const misch = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
