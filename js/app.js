{
const $ = id => document.getElementById(id);
const KEY = 'panelpress-v1';
let downloads = null;
try { window.claude?.use?.('downloads').then(d => { downloads = d; }).catch(() => {}); } catch (e) {}
const ACC = '#1d4e89';

// Journal presets (mm), checked against each journal's figure guidelines in December 2026.
const JOURNALS = {
  nature: { name: 'Nature', widths: [['1 column', 89], ['1.5 columns', 120], ['2 columns', 183]], maxH: 170, src: 'https://research-figure-guide.nature.com/figures/building-and-exporting-figure-panels/', note: 'Maximum height 170 mm, leaving room for the legend below.', checked: 'Dec 2026' },
  cell: { name: 'Cell Press, 2-column journals', widths: [['1 column', 85], ['1.5 columns', 114], ['Full width', 174]], maxH: 200, src: 'https://www.cell.com/information-for-authors/figure-guidelines', note: 'Recommended maximum size 16.5 × 20 cm.', checked: 'Dec 2026' },
  science: { name: 'Science', widths: [['1 column', 57], ['2 columns', 121], ['3 columns', 184]], maxH: null, src: 'https://www.science.org/content/page/instructions-preparing-revised-manuscript', note: 'Science states no maximum height.', checked: 'Dec 2026' },
  plos: { name: 'PLOS', widths: [['Minimum', 66.8], ['Text column', 132], ['Maximum', 190.5]], maxH: 222.3, src: 'https://journals.plos.org/plosone/s/figures', note: 'Width 66.8 to 190.5 mm; maximum height 222.3 mm without the legend.', checked: 'Dec 2026' },
  elsevier: { name: 'Elsevier', widths: [['1 column', 90], ['1.5 columns', 140], ['2 columns', 190]], maxH: null, src: 'https://www.elsevier.com/about/policies-and-standards/author/artwork-and-media-instructions/artwork-sizing', note: 'Elsevier states no maximum height; some journals have their own rules.', checked: 'Dec 2026' },
  custom: { name: 'Custom', widths: [], maxH: null, src: '', note: '' }
};
// Colour palettes. Nature: swatches sampled from the Nature Reviews artwork guide (raster, so values are close, not official codes).
const PALETTES = {
  nature: { name: 'Nature Reviews palette', note: 'Sampled from the Nature Reviews artwork guide for commissioned figures; hex values are close approximations. Nature uses neutral tone/grey backgrounds for context and the main accents for the key elements.', groups: [
    ['Main background', [['Tone', ['#f7f5ee', '#e4dfcd', '#c6c2a6', '#a7a386', '#878365', '#605d48']], ['Grey', ['#e6e6ed', '#c8cdda', '#98a3b4', '#6e7a90', '#47556c', '#202f45']]]],
    ['Main accents', [['Red', ['#facfcd', '#eda4a7', '#de6765', '#c93c3d', '#9b2422', '#73130e']], ['Blue', ['#c8e7fb', '#9ccbec', '#5699d1', '#0072b2', '#004d90', '#00285b']], ['Yellow', ['#fff1c2', '#f6dc89', '#ebc74f', '#cc9f28', '#9c7710', '#6a540b']]]],
    ['Extended', [['Olive', ['#f4f1b3', '#dfdc66', '#c9c600', '#9aa40c', '#657719', '#334414']], ['Green', ['#d9e7c6', '#a0ca78', '#60b345', '#439431', '#1d702c', '#103a17']], ['Teal', ['#cce6ee', '#96d2d4', '#4abcbd', '#0099a3', '#006779', '#00364d']], ['Purple', ['#ebd6e9', '#d3a9d1', '#ba7bb4', '#a84d93', '#792873', '#46124f']], ['Orange', ['#fde0bd', '#fbc07e', '#f59943', '#ec6e00', '#b64e01', '#842f00']], ['Skin tones', ['#f8e6d6', '#ddbda3', '#bf987c', '#926956', '#744e3e', '#422a1c']]]]
  ] },
  okabe: { name: 'Okabe-Ito (colour-blind safe)', note: 'Okabe & Ito palette, readable with the common forms of colour blindness; recommended by Nature Methods "Points of view".', groups: [
    ['', [['Okabe-Ito', ['#000000', '#e69f00', '#56b4e9', '#009e73', '#f0e442', '#0072b2', '#d55e00', '#cc79a7']]]]
  ] }
};
// Layouts: columns, rows and areas [row, col, rowSpan, colSpan]
const LAYOUTS = {
  '1': { c: 1, r: 1, a: [[0, 0, 1, 1]] },
  '1x2': { c: 2, r: 1, a: [[0, 0, 1, 1], [0, 1, 1, 1]] },
  '1x3': { c: 3, r: 1, a: [[0, 0, 1, 1], [0, 1, 1, 1], [0, 2, 1, 1]] },
  '2x1': { c: 1, r: 2, a: [[0, 0, 1, 1], [1, 0, 1, 1]] },
  '2x2': { c: 2, r: 2, a: [[0, 0, 1, 1], [0, 1, 1, 1], [1, 0, 1, 1], [1, 1, 1, 1]] },
  '2x3': { c: 3, r: 2, a: [[0, 0, 1, 1], [0, 1, 1, 1], [0, 2, 1, 1], [1, 0, 1, 1], [1, 1, 1, 1], [1, 2, 1, 1]] },
  '3x2': { c: 2, r: 3, a: [[0, 0, 1, 1], [0, 1, 1, 1], [1, 0, 1, 1], [1, 1, 1, 1], [2, 0, 1, 1], [2, 1, 1, 1]] },
  'top': { c: 2, r: 2, a: [[0, 0, 1, 2], [1, 0, 1, 1], [1, 1, 1, 1]] },
  'left': { c: 2, r: 2, a: [[0, 0, 2, 1], [0, 1, 1, 1], [1, 1, 1, 1]] },
  'bot': { c: 2, r: 2, a: [[0, 0, 1, 1], [0, 1, 1, 1], [1, 0, 1, 2]] },
  'custom': { get c() { return st.gc; }, get r() { return st.gr; }, get a() { return st.cells; } }, // a layout edited by hand: panels added below or expanded
  'grid': { grid: true, get c() { return Math.max(1, Math.min(st.gcols, st.gridN)); }, get r() { return Math.ceil(st.gridN / Math.max(1, Math.min(st.gcols, st.gridN))); }, get a() { const c2 = this.c; return Array.from({ length: st.gridN }, (_, i) => [Math.floor(i / c2), i % c2, 1, 1]); } }, // equal panels, any count
  'free': { c: 1, r: 1, free: true, get a() { return st.free.map(() => [0, 0, 1, 1]); } } // panels placed by hand
};
const isFree = () => st.layout === 'free';

// ---- Sample panels (vector drawings, so the tool opens in use) ----
const svgUri = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
const SVGHEAD = '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="280" viewBox="0 0 560 280" font-family="Arial" font-size="15" fill="#333"><rect width="560" height="280" fill="#fff"/>';
function sampleLine() { // two smooth series over time
  const path = (f, col) => { let d = ''; for (let t = 0; t <= 40; t++) { const x = 70 + t * 11.5, y = 230 - f(t / 40) * 190; d += (t ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return `<path d="${d}" fill="none" stroke="${col}" stroke-width="3"/>`; };
  return svgUri(SVGHEAD + `<path d="M70 25V230H535" stroke="#333" fill="none"/>${path(t => 0.15 + 0.7 * (1 - Math.exp(-3 * t)), '#0072b2')}${path(t => 0.1 + 0.45 * t + 0.05 * Math.sin(9 * t), '#e69f00')}<text x="300" y="262" text-anchor="middle">Time</text><text x="60" y="34" text-anchor="end">1.0</text><text x="60" y="234" text-anchor="end">0</text><text x="430" y="72" fill="#0072b2">Group 1</text><text x="430" y="150" fill="#b07800">Group 2</text></svg>`);
}
function sampleBars() { // four categories with error bars
  const v = [0.42, 0.68, 0.55, 0.81], e = [0.06, 0.08, 0.05, 0.07], cols = ['#0072b2', '#e69f00', '#009e73', '#cc79a7'];
  const y = a => 230 - a * 200;
  return svgUri(SVGHEAD + `<path d="M70 20V230H535" stroke="#333" fill="none"/>${v.map((a, i) => { const x = 110 + i * 105; return `<rect x="${x}" y="${y(a)}" width="60" height="${230 - y(a)}" fill="${cols[i]}"/><path d="M${x + 30} ${y(a + e[i])}V${y(a - e[i])}M${x + 20} ${y(a + e[i])}h20M${x + 20} ${y(a - e[i])}h20" stroke="#333" stroke-width="2"/><text x="${x + 30}" y="252" text-anchor="middle">${'ABCD'[i]}</text>`; }).join('')}<text x="60" y="34" text-anchor="end">1.0</text><text x="60" y="234" text-anchor="end">0</text></svg>`);
}
function sampleScatter() { // points with a fitted line
  let sd = 11, pts = ''; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 120; i++) { const t = r(), noise = (r() + r() + r() - 1.5) * 0.18; const x = 80 + t * 440, yv = Math.min(1, Math.max(0, 0.15 + 0.7 * t + noise)); pts += `<circle cx="${x.toFixed(1)}" cy="${(230 - yv * 200).toFixed(1)}" r="4" fill="#009e73" fill-opacity=".75"/>`; }
  return svgUri(SVGHEAD + `<path d="M70 20V230H535" stroke="#333" fill="none"/>${pts}<path d="M80 ${230 - 0.15 * 200}L520 ${230 - 0.85 * 200}" stroke="#333" stroke-width="2.5" stroke-dasharray="8 5"/><text x="300" y="262" text-anchor="middle">Predictor</text><text x="60" y="34" text-anchor="end">1.0</text><text x="60" y="234" text-anchor="end">0</text></svg>`);
}

// ---- State ----
const GSTEP = 5; // on-screen grid spacing in mm
const DEF = { journal: 'nature', w: 183, h: 120, dpi: 300, layout: 'top', lstyle: 'A', lsize: 8, lpos: 'out', gap: 3, fit: 'contain', custom: [],
  capmode: 'none', capsize: 7, leadB: true, leadI: false, capB: false, capI: false, leadCol: '#000000', capCol: '#000000', capfont: 'arial', lfont: 'arial', labB: true, labI: false, caps: ['Response over time in two groups.', 'Mean outcome by category; bars show ±1 SE.', 'Outcome against predictor with a linear fit.'],
  fnWord: 'Figure', fnCustom: '', fnNum: '1', fnPunct: '.', fnFont: 'arial', fnSize: 7, rulers: false,
  figcap: 'Example figure assembled with PanelPress. (A) Line chart. (B) Bar chart with error bars. (C) Scatter plot with a fitted line.',
  shape: 'rect', radius: 3, outm: 2, ipad: 0, pad: 2, bg: '#ffffff', pbg: [], pmode: 'same', pall: null, psel: [], tab: 'size', more: false, fname: '', ann: [], bgok: [], imeta: {}, lib: [], gc: 2, gr: 2, cells: [], gridN: 3, gcols: 3, gaspect: 'auto', pal: 'none', userpals: [], free: [], gfront: [], orig: [], zoom: [], grid: false, gstep: 5, snap: true, guides: true, ptarget: 'fig', page: 'none', pcols: 2, fplace: null, open: ['journal', 'size'], border: 'none', bscope: 'all', bw: 0.5, bcol: '#000000',
  imgs: [sampleLine(), sampleBars(), sampleScatter()] };
let st = { ...DEF };
const FNWORDS = ['Figure', 'Fig.', 'Table', 'Graph', 'Supplementary Figure', 'Extended Data Fig.'];
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.layout && LAYOUTS[s.layout]) st = migrate({ ...DEF, ...s }, s); if (!['rect', 'round'].includes(st.shape)) st.shape = 'rect'; } catch (e) {}
const say = t => { $('msg').textContent = t; };
// Autosave: IndexedDB has room for many large images (localStorage stops at about 5 MB)
const IDB = (() => { let dbp = null; const open = () => dbp || (dbp = new Promise((res, rej) => { try { const rq = indexedDB.open('panelpress', 1); rq.onupgradeneeded = () => rq.result.createObjectStore('kv'); rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); } catch (e) { rej(e); } }));
  const tx = (mode, fn) => open().then(db => new Promise((res, rej) => { const t = db.transaction('kv', mode), s = t.objectStore('kv'), r = fn(s); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }));
  return { get: k2 => tx('readonly', s => s.get(k2)), put: (k2, v) => tx('readwrite', s => s.put(v, k2)) }; })();
let saveT = null, saveWarned = false, loadedFromDb = false;
function persistNow() { clearTimeout(saveT); const data = JSON.stringify(st); return IDB.put(KEY, data).then(() => { try { localStorage.removeItem(KEY); } catch (e) {} }).catch(() => { try { localStorage.setItem(KEY, data); } catch (e) { if (!saveWarned) { saveWarned = true; say('This browser could not keep a copy of your work: use Save project before closing.'); } } }); }
const save = () => { commitSoon(); clearTimeout(saveT); saveT = setTimeout(persistNow, 400); };
addEventListener('pagehide', () => persistNow());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') persistNow(); });
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
// Undo history: snapshots share the (immutable) image strings, so they stay light
const UNTRACKED = ['open', 'ptarget', 'tab', 'more'];
const clone = v => Array.isArray(v) ? v.map(clone) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, clone(b)])) : v;
const stateKey = o => JSON.stringify(o, (key, v) => UNTRACKED.includes(key) ? undefined : typeof v === 'string' && v.length > 200 ? v.length + ':' + v.slice(-40) : v);
let hist = [], hi = -1, commitT = null;
function commit() { const key = stateKey(st); if (hi >= 0 && hist[hi].key === key) return; hist = hist.slice(0, hi + 1); hist.push({ key, st: clone(st) }); if (hist.length > 150) hist.shift(); hi = hist.length - 1; undoState(); }
function commitSoon() { clearTimeout(commitT); commitT = setTimeout(commit, 400); }
function undoState() { const u = document.getElementById('undo'), r = document.getElementById('redo'); if (u) u.disabled = hi <= 0; if (r) r.disabled = hi >= hist.length - 1; }
function travel(d) {
  clearTimeout(commitT); commit(); const j = hi + d; if (j < 0 || j >= hist.length) return;
  hi = j; const keepOpen = st.open; st = { ...DEF, ...clone(hist[hi].st), open: keepOpen }; selected = -1; update(); undoState();
  say(d < 0 ? 'Undone.' : 'Redone.');
}
const undoBtn = fn => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Undo'; b.style.marginLeft = '8px'; b.onclick = fn; $('msg').appendChild(b); };
let selected = -1;

// Image cache: data URL -> loaded HTMLImageElement
const cache = new Map();
function img(src) {
  if (!src) return null;
  if (cache.has(src)) return cache.get(src);
  const im = new Image(); im.onload = () => { fitPending(); draw(); }; im.src = src; cache.set(src, im); return im;
}
const ready = im => im && im.complete && im.naturalWidth > 0;
const ipadH = () => st.border !== 'none' && st.bscope !== 'all' && st.ipad ? 2 * (st.ipad + st.bw * PT) : 0;
function extraH(i, w) { // label above + caption below + border padding, in mm, for a panel of width w
  const lab = st.lpos === 'out' && hasLab() ? labH() + 0.6 : 0, pc = panelCapLines(i, w).length;
  return lab + (pc ? LH(panelCapLines(i, w)) + 1.2 : 0) + ipadH();
}
function fitFreeH(i) { const f = st.free[i], im = img(st.imgs[i]); if (!f || !ready(im)) return false; f.h = Math.round(((f.w - ipadH()) * im.naturalHeight / im.naturalWidth + extraH(i, f.w)) * 4) / 4; return true; }
function fitPending() { if (!isFree()) return; let ch = false; st.free.forEach((f, i) => { if (f.pending && fitFreeH(i)) { delete f.pending; ch = true; } }); if (ch) save(); }

// ---- Text: wrapping captions (all sizes in mm) ----
// Caption fonts: CSS stack for the canvas, name for PowerPoint, family for LaTeX
const FONTS = { // [name, CSS stack, PowerPoint name, LaTeX family, Google Fonts family (loaded on demand) or null, group]
  arial: ['Arial', 'Arial, Arimo, Helvetica, "Liberation Sans", sans-serif', 'Arial', 'sf', 'Arimo', 'Sans serif'],
  helvetica: ['Helvetica', 'Helvetica, "Helvetica Neue", Arial, Arimo, sans-serif', 'Helvetica', 'sf', 'Arimo', 'Sans serif'],
  calibri: ['Calibri', 'Calibri, Carlito, "Segoe UI", sans-serif', 'Calibri', 'sf', 'Carlito', 'Sans serif'],
  segoe: ['Segoe UI', '"Segoe UI", "Noto Sans", sans-serif', 'Segoe UI', 'sf', 'Noto Sans', 'Sans serif'],
  verdana: ['Verdana', 'Verdana, "DejaVu Sans", sans-serif', 'Verdana', 'sf', null, 'Sans serif'],
  tahoma: ['Tahoma', 'Tahoma, Verdana, sans-serif', 'Tahoma', 'sf', null, 'Sans serif'],
  trebuchet: ['Trebuchet MS', '"Trebuchet MS", sans-serif', 'Trebuchet MS', 'sf', null, 'Sans serif'],
  gill: ['Gill Sans', '"Gill Sans", "Gill Sans MT", sans-serif', 'Gill Sans MT', 'sf', null, 'Sans serif'],
  century: ['Century Gothic', '"Century Gothic", "URW Gothic", sans-serif', 'Century Gothic', 'sf', null, 'Sans serif'],
  futura: ['Futura', 'Futura, "Century Gothic", sans-serif', 'Futura', 'sf', null, 'Sans serif'],
  myriad: ['Myriad Pro', '"Myriad Pro", Myriad, sans-serif', 'Myriad Pro', 'sf', null, 'Sans serif'],
  aptos: ['Aptos', 'Aptos, "Segoe UI", sans-serif', 'Aptos', 'sf', null, 'Sans serif'],
  candara: ['Candara', 'Candara, sans-serif', 'Candara', 'sf', null, 'Sans serif'],
  corbel: ['Corbel', 'Corbel, sans-serif', 'Corbel', 'sf', null, 'Sans serif'],
  franklin: ['Franklin Gothic', '"Franklin Gothic Book", "Franklin Gothic", "Libre Franklin", sans-serif', 'Franklin Gothic Book', 'sf', 'Libre Franklin', 'Sans serif'],
  lucida: ['Lucida Sans', '"Lucida Sans", "Lucida Grande", "Lucida Sans Unicode", sans-serif', 'Lucida Sans', 'sf', null, 'Sans serif'],
  optima: ['Optima', 'Optima, Candara, sans-serif', 'Optima', 'sf', null, 'Sans serif'],
  avenir: ['Avenir Next', '"Avenir Next", Avenir, sans-serif', 'Avenir Next', 'sf', null, 'Sans serif'],
  frutiger: ['Frutiger', 'Frutiger, "Frutiger LT Std", sans-serif', 'Frutiger', 'sf', null, 'Sans serif'],
  univers: ['Univers', 'Univers, "Univers LT Std", sans-serif', 'Univers', 'sf', null, 'Sans serif'],
  dejavusans: ['DejaVu Sans', '"DejaVu Sans", Verdana, sans-serif', 'DejaVu Sans', 'sf', null, 'Sans serif'],
  liberationsans: ['Liberation Sans', '"Liberation Sans", Arimo, Arial, sans-serif', 'Liberation Sans', 'sf', 'Arimo', 'Sans serif'],
  roboto: ['Roboto', 'Roboto, sans-serif', 'Roboto', 'sf', 'Roboto', 'Sans serif'],
  opensans: ['Open Sans', '"Open Sans", sans-serif', 'Open Sans', 'sf', 'Open Sans', 'Sans serif'],
  lato: ['Lato', 'Lato, sans-serif', 'Lato', 'sf', 'Lato', 'Sans serif'],
  inter: ['Inter', 'Inter, sans-serif', 'Inter', 'sf', 'Inter', 'Sans serif'],
  sourcesans: ['Source Sans 3', '"Source Sans 3", sans-serif', 'Source Sans 3', 'sf', 'Source Sans 3', 'Sans serif'],
  notosans: ['Noto Sans', '"Noto Sans", sans-serif', 'Noto Sans', 'sf', 'Noto Sans', 'Sans serif'],
  firasans: ['Fira Sans', '"Fira Sans", sans-serif', 'Fira Sans', 'sf', 'Fira Sans', 'Sans serif'],
  plexsans: ['IBM Plex Sans', '"IBM Plex Sans", sans-serif', 'IBM Plex Sans', 'sf', 'IBM Plex Sans', 'Sans serif'],
  montserrat: ['Montserrat', 'Montserrat, sans-serif', 'Montserrat', 'sf', 'Montserrat', 'Sans serif'],
  ptsans: ['PT Sans', '"PT Sans", sans-serif', 'PT Sans', 'sf', 'PT Sans', 'Sans serif'],
  worksans: ['Work Sans', '"Work Sans", sans-serif', 'Work Sans', 'sf', 'Work Sans', 'Sans serif'],
  nunitosans: ['Nunito Sans', '"Nunito Sans", sans-serif', 'Nunito Sans', 'sf', 'Nunito Sans', 'Sans serif'],
  atkinson: ['Atkinson Hyperlegible', '"Atkinson Hyperlegible", sans-serif', 'Atkinson Hyperlegible', 'sf', 'Atkinson Hyperlegible', 'Sans serif'],
  publicsans: ['Public Sans', '"Public Sans", sans-serif', 'Public Sans', 'sf', 'Public Sans', 'Sans serif'],
  barlow: ['Barlow', 'Barlow, sans-serif', 'Barlow', 'sf', 'Barlow', 'Sans serif'],
  raleway: ['Raleway', 'Raleway, sans-serif', 'Raleway', 'sf', 'Raleway', 'Sans serif'],
  poppins: ['Poppins', 'Poppins, sans-serif', 'Poppins', 'sf', 'Poppins', 'Sans serif'],
  ubuntu: ['Ubuntu', 'Ubuntu, sans-serif', 'Ubuntu', 'sf', 'Ubuntu', 'Sans serif'],
  dmsans: ['DM Sans', '"DM Sans", sans-serif', 'DM Sans', 'sf', 'DM Sans', 'Sans serif'],
  manrope: ['Manrope', 'Manrope, sans-serif', 'Manrope', 'sf', 'Manrope', 'Sans serif'],
  figtree: ['Figtree', 'Figtree, sans-serif', 'Figtree', 'sf', 'Figtree', 'Sans serif'],
  librefranklin: ['Libre Franklin', '"Libre Franklin", sans-serif', 'Libre Franklin', 'sf', 'Libre Franklin', 'Sans serif'],
  times: ['Times New Roman', '"Times New Roman", Times, Tinos, "Liberation Serif", serif', 'Times New Roman', 'rm', 'Tinos', 'Serif'],
  georgia: ['Georgia', 'Georgia, "Gelasio", serif', 'Georgia', 'rm', 'Gelasio', 'Serif'],
  cambria: ['Cambria', 'Cambria, Caladea, serif', 'Cambria', 'rm', 'Caladea', 'Serif'],
  garamond: ['Garamond', 'Garamond, "EB Garamond", "Adobe Garamond Pro", serif', 'Garamond', 'rm', 'EB Garamond', 'Serif'],
  palatino: ['Palatino', '"Palatino Linotype", Palatino, "TeX Gyre Pagella", serif', 'Palatino Linotype', 'rm', null, 'Serif'],
  bookantiqua: ['Book Antiqua', '"Book Antiqua", "Palatino Linotype", Palatino, serif', 'Book Antiqua', 'rm', null, 'Serif'],
  baskerville: ['Baskerville', 'Baskerville, "Libre Baskerville", serif', 'Baskerville Old Face', 'rm', 'Libre Baskerville', 'Serif'],
  constantia: ['Constantia', 'Constantia, Georgia, serif', 'Constantia', 'rm', null, 'Serif'],
  hoefler: ['Hoefler Text', '"Hoefler Text", Garamond, serif', 'Hoefler Text', 'rm', null, 'Serif'],
  didot: ['Didot', 'Didot, "Bodoni 72", "Playfair Display", serif', 'Didot', 'rm', 'Playfair Display', 'Serif'],
  bodoni: ['Bodoni', '"Bodoni 72", "Bodoni MT", Bodoni, serif', 'Bodoni MT', 'rm', null, 'Serif'],
  charter: ['Charter', 'Charter, "Bitstream Charter", "Charis SIL", serif', 'Charter', 'rm', 'Charis SIL', 'Serif'],
  iowan: ['Iowan Old Style', '"Iowan Old Style", Palatino, serif', 'Iowan Old Style', 'rm', null, 'Serif'],
  minion: ['Minion Pro', '"Minion Pro", Minion, "Crimson Pro", serif', 'Minion Pro', 'rm', 'Crimson Pro', 'Serif'],
  dejavuserif: ['DejaVu Serif', '"DejaVu Serif", serif', 'DejaVu Serif', 'rm', null, 'Serif'],
  liberationserif: ['Liberation Serif', '"Liberation Serif", Tinos, "Times New Roman", serif', 'Liberation Serif', 'rm', 'Tinos', 'Serif'],
  sourceserif: ['Source Serif 4', '"Source Serif 4", serif', 'Source Serif 4', 'rm', 'Source Serif 4', 'Serif'],
  merriweather: ['Merriweather', 'Merriweather, serif', 'Merriweather', 'rm', 'Merriweather', 'Serif'],
  lora: ['Lora', 'Lora, serif', 'Lora', 'rm', 'Lora', 'Serif'],
  ptserif: ['PT Serif', '"PT Serif", serif', 'PT Serif', 'rm', 'PT Serif', 'Serif'],
  notoserif: ['Noto Serif', '"Noto Serif", serif', 'Noto Serif', 'rm', 'Noto Serif', 'Serif'],
  plexserif: ['IBM Plex Serif', '"IBM Plex Serif", serif', 'IBM Plex Serif', 'rm', 'IBM Plex Serif', 'Serif'],
  crimson: ['Crimson Pro', '"Crimson Pro", serif', 'Crimson Pro', 'rm', 'Crimson Pro', 'Serif'],
  stix: ['STIX Two Text', '"STIX Two Text", serif', 'STIX Two Text', 'rm', 'STIX Two Text', 'Serif'],
  charis: ['Charis SIL', '"Charis SIL", serif', 'Charis SIL', 'rm', 'Charis SIL', 'Serif'],
  gentium: ['Gentium Book Plus', '"Gentium Book Plus", serif', 'Gentium Book Plus', 'rm', 'Gentium Book Plus', 'Serif'],
  literata: ['Literata', 'Literata, serif', 'Literata', 'rm', 'Literata', 'Serif'],
  spectral: ['Spectral', 'Spectral, serif', 'Spectral', 'rm', 'Spectral', 'Serif'],
  newsreader: ['Newsreader', 'Newsreader, serif', 'Newsreader', 'rm', 'Newsreader', 'Serif'],
  alegreya: ['Alegreya', 'Alegreya, serif', 'Alegreya', 'rm', 'Alegreya', 'Serif'],
  cormorant: ['Cormorant Garamond', '"Cormorant Garamond", serif', 'Cormorant Garamond', 'rm', 'Cormorant Garamond', 'Serif'],
  crimsontext: ['Crimson Text', '"Crimson Text", serif', 'Crimson Text', 'rm', 'Crimson Text', 'Serif'],
  playfair: ['Playfair Display', '"Playfair Display", serif', 'Playfair Display', 'rm', 'Playfair Display', 'Serif'],
  caslon: ['Libre Caslon Text', '"Libre Caslon Text", serif', 'Libre Caslon Text', 'rm', 'Libre Caslon Text', 'Serif'],
  oldstandard: ['Old Standard TT', '"Old Standard TT", serif', 'Old Standard TT', 'rm', 'Old Standard TT', 'Serif'],
  robotoslab: ['Roboto Slab', '"Roboto Slab", serif', 'Roboto Slab', 'rm', 'Roboto Slab', 'Slab serif'],
  zillaslab: ['Zilla Slab', '"Zilla Slab", serif', 'Zilla Slab', 'rm', 'Zilla Slab', 'Slab serif'],
  bitter: ['Bitter', 'Bitter, serif', 'Bitter', 'rm', 'Bitter', 'Slab serif'],
  rockwell: ['Rockwell', 'Rockwell, "Roboto Slab", serif', 'Rockwell', 'rm', 'Roboto Slab', 'Slab serif'],
  courier: ['Courier New', '"Courier New", Courier, Cousine, monospace', 'Courier New', 'tt', 'Cousine', 'Monospace'],
  consolas: ['Consolas', 'Consolas, Inconsolata, monospace', 'Consolas', 'tt', 'Inconsolata', 'Monospace'],
  robotomono: ['Roboto Mono', '"Roboto Mono", monospace', 'Roboto Mono', 'tt', 'Roboto Mono', 'Monospace'],
  plexmono: ['IBM Plex Mono', '"IBM Plex Mono", monospace', 'IBM Plex Mono', 'tt', 'IBM Plex Mono', 'Monospace'],
  sourcecode: ['Source Code Pro', '"Source Code Pro", monospace', 'Source Code Pro', 'tt', 'Source Code Pro', 'Monospace'],
  menlo: ['Menlo', 'Menlo, Monaco, "DejaVu Sans Mono", monospace', 'Menlo', 'tt', null, 'Monospace'],
  dejavumono: ['DejaVu Sans Mono', '"DejaVu Sans Mono", monospace', 'DejaVu Sans Mono', 'tt', null, 'Monospace'],
  jetbrains: ['JetBrains Mono', '"JetBrains Mono", monospace', 'JetBrains Mono', 'tt', 'JetBrains Mono', 'Monospace'],
  firacode: ['Fira Code', '"Fira Code", monospace', 'Fira Code', 'tt', 'Fira Code', 'Monospace'],
  inconsolata: ['Inconsolata', 'Inconsolata, monospace', 'Inconsolata', 'tt', 'Inconsolata', 'Monospace']
};
// Is a font installed on this computer? (compare text widths with the generic fallbacks)
const fontInstalled = (() => { const memo = {}; return name => { if (name in memo) return memo[name]; const c = MC0, t = 'mmmmmmmmmmlli1WQ@#'; let ok = false; for (const g of ['monospace', 'serif', 'sans-serif']) { c.font = `72px ${g}`; const a = c.measureText(t).width; c.font = `72px "${name}", ${g}`; if (c.measureText(t).width !== a) { ok = true; break; } } return (memo[name] = ok); }; })();
const webLoaded = new Set();
function loadFont(id) { // fetch the Google Fonts stand-in, unless the computer has the font itself
  const f = FONTS[id]; if (!f || !f[4] || webLoaded.has(f[4])) return Promise.resolve();
  if (f[4] === f[0] || !fontInstalled(f[0])) { // a web font, or a stand-in for a system font this computer lacks
    webLoaded.add(f[4]);
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f[4])}:ital,wght@0,400;0,700;1,400;1,700&display=swap`; document.head.appendChild(l);
    return new Promise(res => { l.onload = () => Promise.all(['', 'bold ', 'italic ', 'italic bold '].map(v => document.fonts.load(`${v}20px "${f[4]}"`).catch(() => {}))).then(res); l.onerror = res; });
  }
  webLoaded.add(f[4]); return Promise.resolve();
}
function useFonts() { Promise.all([st.capfont, st.lfont, st.fnFont].map(loadFont)).then(() => { draw(); }); }
function fontOptions(cur) {
  const groups = {}; Object.entries(FONTS).forEach(([id, f]) => { (groups[f[5]] = groups[f[5]] || []).push([id, f]); });
  return Object.entries(groups).map(([g, list]) => `<optgroup label="${g}">${list.map(([id, f]) => { const sys = !f[4] || f[4] !== f[0]; const miss = sys && !fontInstalled(f[0]); return `<option value="${id}"${id === cur ? ' selected' : ''}>${f[0]}${miss ? (f[4] ? ` · not installed, shown as ${f[4]}` : ' · not installed here') : ''}</option>`; }).join('')}</optgroup>`).join('');
}
const fnText = () => { const w = st.fnWord === 'none' ? '' : st.fnWord === 'custom' ? st.fnCustom.trim() : st.fnWord, n = String(st.fnNum || '').trim(); const core = [w, n].filter(Boolean).join(' '); return core ? core + (st.fnPunct || '') : ''; };
const MC0 = document.createElement('canvas').getContext('2d');
const capFont = () => (FONTS[st.capfont] || FONTS.arial)[1];
function migrate(o, raw) { // older saves kept "Figure 1." inside the legend text: split it out once
  if (raw && raw.fnWord === undefined && typeof o.figcap === 'string') {
    const m = /^\s*((?:Supplementary\s+Figure|Extended\s+Data\s+Fig\.?|Figure|Fig\.?|Table|Graph))\s*(S?\d+[A-Za-z]?)\s*([.:|)])?\s*/i.exec(o.figcap);
    if (m) { const w = m[1].replace(/\s+/g, ' '), known = FNWORDS.find(x => x.toLowerCase() === w.toLowerCase()); o.fnWord = known || 'custom'; if (!known) o.fnCustom = w; o.fnNum = m[2]; o.fnPunct = m[3] || ''; o.figcap = o.figcap.slice(m[0].length); }
    else o.fnWord = 'none';
    o.fnFont = o.capfont || 'arial'; o.fnSize = o.capsize || 7;
  }
  return o;
}
const PT = 25.4 / 72, MC = document.createElement('canvas').getContext('2d');
const capLH = () => st.capsize * PT * 1.25;
function wrap(text, wMm, lead) { // lines of words {t, b, i, c, f, sz}; each line knows its height h (mm). lead = figure number, styled on its own
  const body = { b: st.capB, i: st.capI, c: st.capCol, f: st.capfont, sz: st.capsize }, head = { b: st.leadB, i: st.leadI, c: st.leadCol, f: st.fnFont, sz: st.fnSize };
  const words = [...(lead ? lead.split(/\s+/).filter(Boolean).map(t => ({ t, ...head })) : []), ...String(text || '').trim().split(/\s+/).filter(Boolean).map(t => ({ t, ...body }))];
  if (!words.length) return [];
  const width = w => { MC.font = wfont(w, 10); return MC.measureText(w.t).width / 10 / PT * 25.4 / 25.4; }; // in pt-units, converted below
  const mmW = w => { MC.font = wfont(w, 100); return MC.measureText(w.t).width / 100; }, spaceW = w => { MC.font = wfont(w, 100); return MC.measureText(' ').width / 100; };
  const lines = []; let line = [], lw = 0;
  words.forEach(w => { const ww = mmW(w), sp = line.length ? spaceW(w) : 0; if (line.length && lw + sp + ww > wMm) { lines.push(line); line = []; lw = 0; } lw += (line.length ? spaceW(w) : 0) + ww; line.push(w); });
  if (line.length) lines.push(line);
  lines.forEach(l => { l.sz = Math.max(...l.map(w => w.sz)); l.h = l.sz * PT * 1.25; });
  return lines;
}
const wfont = (w, pxPerMm) => `${w.i ? 'italic ' : ''}${w.b ? 'bold ' : ''}${w.sz * PT * pxPerMm}px ${(FONTS[w.f] || FONTS.arial)[1]}`;
const LH = lines => lines.reduce((a, l) => a + l.h, 0);
function drawLines(ctx, lines, x, y, k) { // x, y in mm (top of the first line); words share an alphabetic baseline per line
  ctx.textBaseline = 'alphabetic'; let top = y;
  lines.forEach(ln => { const base = (top + ln.sz * PT * 0.95) * k; let cx = x * k;
    ln.forEach((w, j) => { ctx.font = wfont(w, k); ctx.fillStyle = w.c || '#000'; if (j) cx += ctx.measureText(' ').width; ctx.fillText(w.t, cx, base); cx += ctx.measureText(w.t).width; });
    top += ln.h; });
}
const panelCaps = () => st.capmode === 'panel' || st.capmode === 'both';
const figCap = () => (st.capmode === 'figure' || st.capmode === 'both') && (st.figcap.trim() !== '' || fnText() !== '');

// ---- Geometry (all in mm) ----
function labelText(i) {
  const L = String.fromCharCode(65 + i), l = L.toLowerCase();
  if (st.lstyle === 'custom') return (st.custom[i] ?? L);
  return { A: L, a: l, '(A)': `(${L})`, '(a)': `(${l})`, '1': String(i + 1), '(1)': `(${i + 1})`, none: '' }[st.lstyle] ?? L;
}
const outer = () => st.border !== 'none' && st.bscope !== 'each'; // frame around the whole figure
const margin = () => st.pad + (outer() ? st.outm + st.bw * PT + 1.5 : 0);  // white space outside the frame + inner space so panels do not touch it
const figCapLines = () => figCap() ? wrap(st.figcap, st.w - 2 * margin(), fnText()) : [];
const figCapH = () => { const l = figCapLines(); return l.length ? LH(l) + 2 : 0; };
function areas() {
  if (isFree()) return st.free.map(f => ({ x: f.x, y: f.y, w: f.w, h: f.h, r: 0, rs: 1 }));
  const L = LAYOUTS[st.layout], g = st.gap, m = margin();
  const cw = (st.w - 2 * m - g * (L.c - 1)) / L.c, ch = (st.h - 2 * m - figCapH() - g * (L.r - 1)) / L.r;
  return L.a.map(([r, c, rs, cs]) => ({ x: m + c * (cw + g), y: m + r * (ch + g), w: cs * cw + (cs - 1) * g, h: rs * ch + (rs - 1) * g, r, rs }));
}
const hasLab = () => st.lstyle !== 'none' && !(st.lstyle === 'custom' && !st.custom.some((t, i) => i < LAYOUTS[st.layout].a.length && t !== ''));
const labH = () => hasLab() ? st.lsize * PT * 1.15 : 0;
const panelCapLines = (i, w) => panelCaps() ? wrap(st.caps[i] || '', w) : [];
const annFont = (pt, b) => `${b ? 'bold ' : ''}${pt * PT * 100}px ${(FONTS[st.lfont] || FONTS.arial)[1]}`;
const textMm = (t, pt, b) => { MC.font = annFont(pt, b); return MC.measureText(t).width / 100; };
const laneLabels = L => { const l = L.labels.split(',').map(s2 => s2.trim()); while (l.length < L.n) l.push(''); return l.slice(0, L.n); };
function laneSpace(i) { const L = st.ann[i] && st.ann[i].lanes; if (!L || !L.on) return 0; const lh = L.size * PT, mx = Math.max(0, ...laneLabels(L).map(t => textMm(t, L.size))); return (L.rot === 0 ? lh * 1.3 : L.rot === 90 ? mx + 1 : mx * 0.72 + lh) + 1.2; }
function mwSpace(i) { const M = st.ann[i] && st.ann[i].mw; if (!M || !M.on || !M.items.length) return 0; return Math.max(...M.items.map(m => textMm(m.label || '000', M.size)), textMm(M.unit, M.size)) + 3.2; }
function drawOuterAnn(ctx, i, r, k) { // labels outside the image: lanes above, ladder to the left
  const A = st.ann[i]; if (!A) return; ctx.save(); ctx.fillStyle = '#000'; ctx.strokeStyle = '#000';
  const L = A.lanes;
  if (L && L.on) { const labs = laneLabels(L), n = labs.length, pt = L.size * PT;
    ctx.font = `${pt * k}px ${(FONTS[st.lfont] || FONTS.arial)[1]}`;
    labs.forEach((t, q) => { if (!t) return; const cx = (r.x + (L.l + (q + 0.5) * (L.r - L.l) / n) * r.w) * k, by = (r.y - 1) * k;
      ctx.save(); ctx.translate(cx, by);
      if (L.rot === 0) { ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(t, 0, 0); }
      else { ctx.rotate(-L.rot * Math.PI / 180); ctx.textAlign = 'left'; ctx.textBaseline = L.rot === 90 ? 'middle' : 'alphabetic'; ctx.fillText(t, 0, 0); }
      ctx.restore(); }); }
  const M = A.mw;
  if (M && M.on && M.items.length) { const pt = M.size * PT; ctx.font = `${pt * k}px ${(FONTS[st.lfont] || FONTS.arial)[1]}`; ctx.lineWidth = Math.max(0.25 * k, 1);
    M.items.forEach(m => { const y = (r.y + m.y * r.h) * k; ctx.beginPath(); ctx.moveTo((r.x - 1.6) * k, y); ctx.lineTo(r.x * k, y); ctx.stroke(); ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(m.label, (r.x - 2.1) * k, y); });
    ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.fillText(M.unit, (r.x - 2.1) * k, (r.y - 1) * k); }
  ctx.restore();
}
function imgBox(a, i) { // where the picture goes inside an area, after the label above and the caption below
  let { x, y, w, h } = a;
  { const ls = laneSpace(i), ms = mwSpace(i); if (ls) { y += ls; h -= ls; } if (ms) { x += ms; w -= ms; } }
  if (st.lpos === 'out' && hasLab()) { const o = labH() + 0.6; y += o; h -= o; }
  const pl = panelCapLines(i, w); if (pl.length) h -= LH(pl) + 1.2;
  if (st.border !== 'none' && st.bscope !== 'all' && st.ipad) { const p = st.ipad + st.bw * PT; x += p; y += p; w -= 2 * p; h -= 2 * p; }
  return { x, y, w: Math.max(w, 1), h: Math.max(h, 1) };
}

function fitRect(b, im, i) { // where an image is drawn inside its box, and which part of it (zoomed in when the panel has a crop)
  const ir = im.naturalWidth / im.naturalHeight, br = b.w / b.h;
  let dw, dh, sx = 0, sy = 0, sw = im.naturalWidth, sh = im.naturalHeight;
  if (st.fit === 'contain') { if (ir > br) { dw = b.w; dh = b.w / ir; } else { dh = b.h; dw = b.h * ir; } }
  else { dw = b.w; dh = b.h; if (ir > br) { sw = sh * br; sx = (im.naturalWidth - sw) / 2; } else { sh = sw / br; sy = (im.naturalHeight - sh) / 2; } }
  const z = i != null && st.zoom[i];
  if (z && z.s > 1) { const nw = sw / z.s, nh = sh / z.s; sx = Math.min(sx + sw - nw, Math.max(sx, z.x * im.naturalWidth - nw / 2)); sy = Math.min(sy + sh - nh, Math.max(sy, z.y * im.naturalHeight - nh / 2)); sw = nw; sh = nh; }
  return { x: b.x + (b.w - dw) / 2, y: b.y + (st.fit === 'contain' ? (b.h - dh) / 2 : 0), w: dw, h: dh, sx, sy, sw, sh };
}
const imgFrame = r => ({ x: r.x - st.ipad, y: r.y - st.ipad, w: r.w + 2 * st.ipad, h: r.h + 2 * st.ipad });
// ---- Drawing (shared by preview and export) ----
function shapePath(ctx, x, y, w, h, shape, r) { // r in px
  ctx.beginPath();
  r = shape === 'round' ? Math.max(0, Math.min(r, w / 2, h / 2)) : 0;
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
}
// Border drawn inside the given box. Width is in points; the preview never draws it thinner than 1 screen pixel.
function frame(ctx, x, y, w, h, k, preview) {
  const real = st.bw * PT * k, lw = preview ? Math.max(real, 1) : real, rad = st.radius * k;
  const unit = Math.max(real, 0.18 * k); // dash rhythm follows the true line width, same look in preview and export
  ctx.save(); ctx.strokeStyle = st.bcol; ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  if (st.border === 'dashed') ctx.setLineDash([unit * 4, unit * 2.5]);
  if (st.border === 'dotted') { ctx.lineCap = 'round'; ctx.setLineDash([0.001, unit * 2.4]); }
  if (st.border === 'double') {
    const t = Math.max(lw / 3, preview ? 1 : 0); ctx.lineWidth = t;
    shapePath(ctx, x + t / 2, y + t / 2, w - t, h - t, st.shape, rad); ctx.stroke();
    const g = Math.max(lw, t * 3);
    shapePath(ctx, x + g - t / 2, y + g - t / 2, w - 2 * g + t, h - 2 * g + t, st.shape, Math.max(rad - g, 0)); ctx.stroke();
  } else { ctx.lineWidth = lw; shapePath(ctx, x + lw / 2, y + lw / 2, w - lw, h - lw, st.shape, rad); ctx.stroke(); }
  ctx.restore();
}
// ---- Annotations on a panel: scale bar, arrows, text, insets (positions are fractions of the shown image) ----
function annOf(i) { if (!st.ann[i]) st.ann[i] = { scale: null, items: [] }; return st.ann[i]; }
function umPerPx(sb, im) { return sb.mode === 'px' ? sb.val : sb.val / im.naturalWidth; } // µm per image pixel
function drawAnn(ctx, i, r, k, im, preview) {
  const A = st.ann[i]; if (!A || !im) return; const P = (fx, fy) => [(r.x + fx * r.w) * k, (r.y + fy * r.h) * k];
  ctx.save(); ctx.beginPath(); ctx.rect(r.x * k, r.y * k, r.w * k, r.h * k); ctx.clip();
  const font = (pt, b) => `${b ? 'bold ' : ''}${pt * PT * k}px ${(FONTS[st.lfont] || FONTS.arial)[1]}`;
  for (const it of A.items) {
    if (it.t === 'inset') {
      const sx = r.sx + it.sx * r.sw, sy = r.sy + it.sy * r.sh, sw = it.sw * r.sw, sh = it.sh * r.sh;
      const w = it.size * r.w, hgt = w * (it.sh * r.h) / (it.sw * r.w), pad = 1;
      const x = it.corner.includes('r') ? r.x + r.w - w - pad : r.x + pad, y = it.corner.includes('b') ? r.y + r.h - hgt - pad : r.y + pad;
      ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, sx, sy, sw, sh, x * k, y * k, w * k, hgt * k);
      ctx.strokeStyle = it.col; ctx.lineWidth = Math.max(0.35 * k, preview ? 1 : 0);
      ctx.strokeRect(x * k, y * k, w * k, hgt * k); const [ox, oy] = P(it.sx, it.sy); ctx.strokeRect(ox, oy, it.sw * r.w * k, it.sh * r.h * k);
    }
  }
  for (const it of A.items) {
    if (it.t === 'arrow') {
      const [tx, ty] = P(it.x, it.y), a = it.ang * Math.PI / 180, L = it.len * k, hw = 1.1 * k, hl = 1.8 * k;
      const bx = tx - Math.cos(a) * L, by = ty - Math.sin(a) * L, nx = tx - Math.cos(a) * hl, ny = ty - Math.sin(a) * hl;
      ctx.strokeStyle = ctx.fillStyle = it.col; ctx.lineWidth = 0.45 * k; ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(nx, ny); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(nx + Math.sin(a) * hw, ny - Math.cos(a) * hw); ctx.lineTo(nx - Math.sin(a) * hw, ny + Math.cos(a) * hw); ctx.closePath(); ctx.fill();
    }
    if (it.t === 'text') { const [x, y] = P(it.x, it.y); ctx.fillStyle = it.col; ctx.font = font(it.size, it.bold); ctx.textBaseline = 'top'; ctx.textAlign = 'left'; ctx.fillText(it.text, x, y); }
  }
  const sb = A.scale;
  if (sb && sb.on && sb.val > 0 && sb.len > 0) {
    const barMm = sb.len / umPerPx(sb, im) * (r.w / r.sw), th = 0.8, pad = 1.6, lab = sb.label ? `${sb.len} µm` : '';
    const x = sb.pos.includes('r') ? r.x + r.w - pad - barMm : r.x + pad, y = sb.pos.includes('b') ? r.y + r.h - pad - th : r.y + pad + (lab ? sb.size * PT * 1.15 : 0);
    ctx.fillStyle = sb.col; ctx.fillRect(x * k, y * k, barMm * k, th * k);
    if (lab) { ctx.font = font(sb.size, true); ctx.textAlign = 'center'; ctx.textBaseline = sb.pos.includes('b') ? 'bottom' : 'top'; ctx.fillText(lab, (x + barMm / 2) * k, sb.pos.includes('b') ? (y - 0.5) * k : (y - sb.size * PT * 1.15) * k); ctx.textAlign = 'left'; }
  }
  if (preview && annE && annE.i === i && annE.sel != null) { const it = A.items[annE.sel]; if (it && it.t !== 'inset') { const [x, y] = P(it.x, it.y); ctx.strokeStyle = '#d6336c'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.strokeRect(x - 7, y - 7, 14, 14); ctx.setLineDash([]); } }
  ctx.restore();
}
function paint(ctx, k, preview) { // k = pixels per mm
  const W = st.w * k, H = st.h * k;
  ctx.fillStyle = st.bg; ctx.fillRect(0, 0, W, H);
  const gridLines = clip => { // on-screen grid; clip = area in mm to limit it to one panel
    ctx.save(); if (clip) { ctx.beginPath(); ctx.rect(clip.x * k, clip.y * k, clip.w * k, clip.h * k); ctx.clip(); }
    ctx.strokeStyle = 'rgba(29,78,137,.22)'; ctx.lineWidth = 1;
    for (let x = GSTEP; x < st.w; x += GSTEP) { ctx.beginPath(); ctx.moveTo(Math.round(x * k) + .5, 0); ctx.lineTo(Math.round(x * k) + .5, H); ctx.stroke(); }
    for (let y = GSTEP; y < st.h; y += GSTEP) { ctx.beginPath(); ctx.moveTo(0, Math.round(y * k) + .5); ctx.lineTo(W, Math.round(y * k) + .5); ctx.stroke(); }
    ctx.restore();
  };
  if (preview && st.grid) gridLines(); // behind the panels
  areas().forEach((a, i) => {
    const b = imgBox(a, i), im = img(st.imgs[i]);
    const pb = st.pmode === 'same' ? st.pall : st.pbg[i];
    if (pb) { ctx.fillStyle = pb; ctx.fillRect(a.x * k, a.y * k, a.w * k, a.h * k); }
    if (ready(im)) {
      const r = fitRect(b, im, i), f0 = imgFrame(r);
      const clip = st.border !== 'none' && st.bscope !== 'all' && st.shape === 'round'; // keep the picture's corners inside a rounded border
      ctx.save(); if (clip) { shapePath(ctx, f0.x * k, f0.y * k, f0.w * k, f0.h * k, 'round', st.radius * k); ctx.clip(); }
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(im, r.sx, r.sy, r.sw, r.sh, r.x * k, r.y * k, r.w * k, r.h * k);
      ctx.restore();
      drawAnn(ctx, i, r, k, im, preview); drawOuterAnn(ctx, i, r, k);
      if (st.border !== 'none' && st.bscope !== 'all') { const f = imgFrame(r); frame(ctx, f.x * k, f.y * k, f.w * k, f.h * k, k, preview); }
    } else if (preview) {
      ctx.fillStyle = '#f3f5f7'; ctx.fillRect(b.x * k, b.y * k, b.w * k, b.h * k);
      ctx.setLineDash([6, 5]); ctx.strokeStyle = '#9fb3c8'; ctx.lineWidth = 1.5;
      ctx.strokeRect(b.x * k + 1, b.y * k + 1, b.w * k - 2, b.h * k - 2); ctx.setLineDash([]);
      ctx.fillStyle = ACC; ctx.font = `600 ${Math.max(12, 3.2 * k)}px "Source Sans 3", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Click or drop an image', (b.x + b.w / 2) * k, (b.y + b.h / 2) * k); ctx.textAlign = 'left';
    }
    const pl = panelCapLines(i, a.w);
    if (pl.length) drawLines(ctx, pl, a.x, b.y + b.h + 1.2, k);
    const t = labelText(i);
    if (t) {
      ctx.fillStyle = '#000'; ctx.textBaseline = 'top';
      ctx.font = `${st.labI ? 'italic ' : ''}${st.labB ? 'bold ' : ''}${st.lsize * PT * k}px ${(FONTS[st.lfont] || FONTS.arial)[1]}`;
      const pad = st.lpos === 'in' ? 1 : 0;
      ctx.fillText(t, (a.x + pad) * k, (a.y + pad) * k);
    }
    if (preview && st.grid && st.gfront[i]) gridLines(a); // this panel asked for the grid in front
    if (preview && i === selected && !isFree()) { ctx.strokeStyle = '#2a7f62'; ctx.lineWidth = 3; ctx.strokeRect(a.x * k + 1.5, a.y * k + 1.5, a.w * k - 3, a.h * k - 3); }
  });
  const fl = figCapLines();
  if (fl.length) { const m = margin(); drawLines(ctx, fl, m, st.h - m - LH(fl), k); }
  if (outer()) { const o = st.outm * k; frame(ctx, o, o, W - 2 * o, H - 2 * o, k, preview); }
}
const cv = $('cv'); let k = 1;
let qcT = null; const qcSoon = () => { clearTimeout(qcT); qcT = setTimeout(renderQC, 120); };
// Paper sizes (mm) for the page preview
const PAGES = { none: ['Figure only'], a4: ['A4 · 210 × 297 mm', 210, 297], letter: ['US Letter · 216 × 279 mm', 215.9, 279.4], oficio: ['Oficio · 216 × 330 mm', 216, 330], legal: ['US Legal · 216 × 356 mm', 215.9, 355.6], a5: ['A5 · 148 × 210 mm', 148, 210] };
const PM = 12.7, LINE = 4.2, CGAP = 5; // page margin (0.5 in, as in journal layouts), text line pitch (~10 pt) and column gap, in mm
let org = { x: 0, y: 0, s: 1 }; // where the figure sits on the canvas, in mm, and its preview scale
function textLines(ctx, x, y, w, n, k, seed) { // grey bars standing in for body text
  let s = seed;
  ctx.fillStyle = '#d8dce1';
  for (let i = 0; i < n; i++) {
    s = s * 16807 % 2147483647;
    const lw = i === n - 1 ? w * (0.35 + (s % 40) / 100) : w * (0.9 + (s % 10) / 100);
    ctx.fillRect(x * k, (y + i * LINE) * k, Math.min(lw, w) * k, 1.5 * k);
  }
}
let rulerAt = null; // pointer position in figure mm, marked on the rulers
function drawRulers() {
  placeSel(); if (!$('hovui').hidden && hovI >= 0) { const i = hovI; hovI = -1; showHover(i); }
  if (!st.rulers) return;
  const dpr = window.devicePixelRatio || 1, W = parseFloat(cv.style.width), H = parseFloat(cv.style.height), T = 20, css = getComputedStyle(document.documentElement);
  const ink = getComputedStyle($('pxs')).color || '#5b6772', bgc = getComputedStyle(document.querySelector('.proof')).backgroundColor || '#fff';
  const pm = k * org.s; // screen px per figure mm
  const step = pm >= 4 ? 1 : pm >= 1.6 ? 2 : 5, labEvery = pm >= 3 ? 10 : pm >= 1.2 ? 20 : 50;
  [['rtop', W, T, true], ['rleft', T, H, false]].forEach(([id, w, h, horiz]) => {
    const c = $(id); c.style.width = w + 'px'; c.style.height = h + 'px'; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = bgc; x.fillRect(0, 0, w, h);
    x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = 1; x.font = '10px "Source Sans 3", sans-serif'; x.textBaseline = 'top';
    const len = horiz ? w : h, o = (horiz ? org.x : org.y) * k, from = Math.ceil(-o / pm / step) * step, to = Math.floor((len - o) / pm);
    for (let v = from; v <= to; v += step) {
      const pos = Math.round(o + v * pm) + .5, big = v % labEvery === 0, mid = v % 5 === 0, tl = big ? T * .55 : mid ? T * .35 : T * .2;
      x.beginPath(); if (horiz) { x.moveTo(pos, T); x.lineTo(pos, T - tl); } else { x.moveTo(T, pos); x.lineTo(T - tl, pos); } x.stroke();
      if (big) { if (horiz) x.fillText(String(v), pos + 2, 1); else { x.save(); x.translate(1, pos + 2); x.rotate(Math.PI / 2); x.textBaseline = 'bottom'; x.fillText(String(v), 0, 0); x.restore(); } }
    }
    x.fillRect(horiz ? 0 : T - 1, horiz ? T - 1 : 0, horiz ? w : 1, horiz ? 1 : h);
    if (rulerAt) { const v = horiz ? rulerAt.x : rulerAt.y, pos = o + v * pm; x.fillStyle = '#d6336c'; if (horiz) x.fillRect(pos - .75, 0, 1.5, T); else x.fillRect(0, pos - .75, T, 1.5); }
  });
}
function draw() {
  qcSoon();
  const stage = $('stage'), cs = getComputedStyle(stage);
  const RS = st.rulers ? 20 : 0, availW = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - RS;
  const narrow = window.innerWidth <= 900; // settings stack below: keep the sticky preview short
  const availH = (narrow ? Math.max(150, window.innerHeight * 0.3) : Math.max(220, window.innerHeight - 300)) - RS;
  const P = PAGES[st.page] || PAGES.none, onPage = P.length > 1;
  const CW = onPage ? P[1] : st.w, CH = onPage ? P[2] : st.h;
  k = Math.min(availW / CW, availH / CH);
  const dpr = window.devicePixelRatio || 1;
  cv.style.width = CW * k + 'px'; cv.style.height = CH * k + 'px';
  cv.width = Math.round(CW * k * dpr); cv.height = Math.round(CH * k * dpr);
  const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!onPage) { org = { x: 0, y: 0, s: 1 }; $('fitcol').hidden = true; paint(ctx, k, true); overlay(ctx, k); $('pagenote').textContent = ''; drawRulers(); return; }
  // Page with text block in one or two columns
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, CW * k, CH * k);
  const tw = CW - 2 * PM, colW = (tw - CGAP) / 2, rx = PM + colW + CGAP;
  const two = st.pcols === 2, place = st.fplace || (st.w <= colW + 0.5 ? 'col' : 'span');
  const inCol = two && place === 'col', sc = inCol && st.w > colW ? colW / st.w : 1; // a wide figure is shown reduced, as the journal would print it
  const fw = st.w * sc, fh = st.h * sc, fy = PM + 3 * LINE;
  if (two) { textLines(ctx, PM, PM, colW, 3, k, 11); textLines(ctx, rx, PM, colW, 3, k, 17); } else textLines(ctx, PM, PM, tw, 3, k, 11);
  const fx = inCol ? PM : PM + Math.max(0, (tw - fw) / 2);
  org = { x: fx, y: fy, s: sc };
  ctx.save(); ctx.translate(fx * k, fy * k); paint(ctx, k * sc, true); overlay(ctx, k * sc); ctx.restore();
  if (fw > tw) { ctx.strokeStyle = '#b5461a'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.strokeRect(PM * k, PM * k, tw * k, (CH - 2 * PM) * k); ctx.setLineDash([]); }
  let capY = fy + fh + 3; const capW = inCol ? colW : Math.min(fw, tw);
  if (!figCap()) { // grey stand-in for the legend set in the text
    ctx.fillStyle = '#9aa3ad'; ctx.fillRect(fx * k, capY * k, Math.min(18, capW) * k, 1.6 * k);
    textLines(ctx, fx + 20, capY, Math.max(capW - 20, 10), 1, k, 3); textLines(ctx, fx, capY + LINE, capW, 2, k, 5);
    capY += 3 * LINE;
  }
  const after = capY + 2, rows = y0 => Math.max(0, Math.floor((CH - PM - y0) / LINE));
  if (inCol) { textLines(ctx, rx, fy, colW, rows(fy), k, 7); textLines(ctx, PM, after, colW, rows(after), k, 9); }
  else if (two) { textLines(ctx, PM, after, colW, rows(after), k, 9); textLines(ctx, rx, after, colW, rows(after), k, 7); }
  else textLines(ctx, PM, after, tw, rows(after), k, 13);
  const fill = Math.round(100 * fh / (CH - 2 * PM));
  drawRulers();
  $('fitcol').hidden = sc === 1; $('fitcol').dataset.w = Math.floor(colW * 10) / 10;
  $('pagenote').textContent = sc < 1 ? `Reduced to ${Math.round(sc * 100)}% to fit one ${Math.floor(colW * 10) / 10} mm column: this is how the journal would print it, with smaller text and thinner lines.`
    : fw > tw ? `The figure (${st.w} mm) is wider than this page's text block (${tw.toFixed(1)} mm with ${PM} mm margins).`
    : fh + 3 * LINE > CH - 2 * PM ? 'The figure and its legend do not fit the height of this page.'
    : `${inCol ? 'Sits in one of two columns' : two ? 'Spans both columns' : st.w < tw - 0.5 ? 'Centred in the text column' : 'Fills the text column'} and uses ${fill}% of the usable page height. ${PM} mm margins; grey bars stand for body text at about 10 pt.`;
}

// ---- Controls ----
const esc = v => String(v).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const segBtns = (el, opts, cur, key) => { $(el).innerHTML = opts.map(([v, l, t]) => `<button data-v="${v}" aria-pressed="${String(cur) === String(v)}"${t ? ` title="${t}" aria-label="${t}"` : ''}>${l}</button>`).join(''); $(el).dataset.key = key; };
const ico = d => `<svg class="ico" viewBox="0 0 32 20" aria-hidden="true">${d}</svg>`;
const ICON = {
  none: ico('<path d="M6 4l20 12M26 4L6 16" stroke-width="1.6"/>'),
  solid: ico('<path d="M3 10h26" stroke-width="2.4"/>'),
  dashed: ico('<path d="M3 10h26" stroke-width="2.4" stroke-dasharray="6 4"/>'),
  dotted: ico('<path d="M4 10h25" stroke-width="3" stroke-linecap="round" stroke-dasharray="0.1 5"/>'),
  double: ico('<path d="M3 7h26M3 13h26" stroke-width="1.6"/>'),
  rect: ico('<rect x="7" y="3" width="18" height="14" stroke-width="2"/>'),
  round: ico('<rect x="7" y="3" width="18" height="14" rx="5" stroke-width="2"/>'),
  col1: ico('<rect x="8" y="3" width="16" height="14" stroke-width="1.6"/><path d="M11 7h10M11 10h10M11 13h7" stroke-width="1.4"/>'),
  col2: ico('<rect x="6" y="3" width="20" height="14" stroke-width="1.6"/><path d="M9 7h6M9 10h6M9 13h5M17 7h6M17 10h6M17 13h4" stroke-width="1.4"/>'),
  incol: ico('<rect x="6" y="3" width="20" height="14" stroke-width="1.4"/><rect x="8" y="5" width="7" height="5" fill="currentColor" stroke="none"/><path d="M17 6h7M17 9h7M17 12h7M8 13h7" stroke-width="1.2"/>'),
  span: ico('<rect x="6" y="3" width="20" height="14" stroke-width="1.4"/><rect x="8" y="5" width="16" height="5" fill="currentColor" stroke="none"/><path d="M8 13h7M17 13h7" stroke-width="1.2"/>')
};
const GRIDBACK = '<svg class="ico" viewBox="0 0 32 20" aria-hidden="true"><path d="M3 5h12M3 10h12M3 15h12M6 2v16M11 2v16" stroke-width="1" opacity=".55"/><rect x="9" y="4" width="20" height="13" rx="1.5" fill="currentColor" fill-opacity=".9" stroke="none"/></svg><span>Grid behind</span>';
const GRIDFRONT = '<svg class="ico" viewBox="0 0 32 20" aria-hidden="true"><rect x="9" y="4" width="20" height="13" rx="1.5" fill="currentColor" fill-opacity=".35" stroke="none"/><path d="M3 5h26M3 10h26M3 15h26M6 2v16M12 2v16M18 2v16M24 2v16" stroke-width="1"/></svg><span>Grid in front</span>';
const GRIDICON = '<svg viewBox="-1 -1 42 28">' + [0, 1, 2].map(c2 => [0, 1].map(r2 => `<rect x="${c2 * 14}" y="${r2 * 13.5}" width="12" height="11.5" rx="1" fill="currentColor" fill-opacity=".18" stroke="currentColor"/>`).join('')).join('') + '<text x="20" y="16.5" font-size="9" text-anchor="middle" fill="currentColor" font-family="sans-serif" font-weight="700">=</text></svg>';
const FREEICON = '<svg viewBox="-1 -1 42 28"><rect x="1" y="2" width="17" height="11" rx="1" fill="currentColor" fill-opacity=".18" stroke="currentColor"/><rect x="21" y="6" width="17" height="18" rx="1" fill="currentColor" fill-opacity=".18" stroke="currentColor"/><rect x="4" y="16" width="12" height="8" rx="1" fill="currentColor" fill-opacity=".18" stroke="currentColor"/><path d="M19.5 0v26" stroke="#d6336c" stroke-dasharray="2 1.5"/></svg>';
const layIcon = L => { const g = 2, cw = (40 - g * (L.c - 1)) / L.c, ch = (26 - g * (L.r - 1)) / L.r; return `<svg viewBox="-1 -1 42 28">${L.a.map(([r, c, rs, cs]) => `<rect x="${c * (cw + g)}" y="${r * (ch + g)}" width="${cs * cw + (cs - 1) * g}" height="${rs * ch + (rs - 1) * g}" rx="1" fill="currentColor" fill-opacity=".18" stroke="currentColor"/>`).join('')}</svg>`; };
const STEPS_OLD = { export: 'size' };
const STEPS = ['size', 'layout', 'text', 'style'], STEPNAMES = { size: 'Size', layout: 'Layout', text: 'Text', style: 'Style' };
function applyTabs() {
  if (!STEPS.includes(st.tab)) st.tab = 'size';
  $('aside').dataset.tab = st.tab; $('aside').classList.toggle('simple', !st.more);
  document.querySelectorAll('details.grp').forEach(d => { d.open = true; });
  $('moreopts').textContent = st.more ? 'Fewer options ▾' : 'More options ▸'; $('moreopts').setAttribute('aria-expanded', String(!!st.more));
  const nx = STEPS[STEPS.indexOf(st.tab) + 1]; $('nextstep').textContent = nx ? `Next: ${STEPNAMES[nx]} →` : 'Back to step 1'; $('nextstep').dataset.to = nx || 'size';
  document.querySelectorAll('[data-tabbtn]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tabbtn === st.tab)));
}
const autoName = () => `figure_${String(st.w).replace('.', '_')}x${String(st.h).replace('.', '_')}mm_${st.dpi}dpi`;
const cleanName = t => String(t || '').trim().replace(/\.(png|pdf|tiff?|pptx|zip|json)$/i, '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').replace(/\s+/g, '_').replace(/_+/g, '_').slice(0, 120);
const exportName = () => cleanName(st.fname) || autoName();
function renderControls() {
  applyTabs();
  document.querySelectorAll('.fnin').forEach(i => { i.placeholder = autoName(); if (document.activeElement !== i) i.value = st.fname || ''; });
  const J = JOURNALS[st.journal], n = LAYOUTS[st.layout].a.length;
  $('journal').innerHTML = Object.entries(JOURNALS).map(([id, j]) => `<option value="${id}"${id === st.journal ? ' selected' : ''}>${j.name}${j.widths.length ? ` (${j.widths.map(w => w[1]).join(' / ')} mm${j.maxH ? ` · max height ${j.maxH}` : ''})` : ''}</option>`).join('');
  $('widths').style.display = J.widths.length ? '' : 'none';
  segBtns('widths', J.widths.map(([l, mm]) => [mm, `${l} · ${mm}`]), st.w, 'w');
  $('page').innerHTML = Object.entries(PAGES).map(([id, p]) => `<option value="${id}"${id === st.page ? ' selected' : ''}>${id === 'none' ? p[0] : 'On page: ' + p[0]}</option>`).join('');
  $('pv').style.display = st.page === 'none' ? 'none' : '';
  { const P = PAGES[st.page]; const colW = P.length > 1 ? (P[1] - 2 * PM - CGAP) / 2 : 0; const eff = st.fplace || (st.w <= colW + 0.5 ? 'col' : 'span');
    $('fplace').style.display = st.pcols === 2 ? '' : 'none';
    segBtns('fplace', [['col', ICON.incol, 'Figure in one column'], ['span', ICON.span, 'Figure across both columns']], eff, 'fplace'); }
  segBtns('pcols', [[1, ICON.col1, 'Single-column page'], [2, ICON.col2, 'Two-column page']], st.pcols, 'pcols');
  $('w').value = st.w; $('h').value = st.h;
  const over = J.maxH && st.h > J.maxH;
  $('hmax').className = 'hint' + (over ? ' warn' : '');
  $('hmax').textContent = over ? `Exceeds this journal's maximum height of ${J.maxH} mm.` : (J.note || 'No maximum height set.');
  $('src').innerHTML = J.src ? `Sizes from the <a href="${J.src}" target="_blank" rel="noopener">${J.name.split(',')[0]} figure guidelines</a>, checked ${J.checked}.` : '';
  const kb = d => Math.round((Math.round(st.w / 25.4 * d) * Math.round(st.h / 25.4 * d) * 3 + 180) / 1024).toLocaleString('en');
  $('dpi').innerHTML = [[300, 'photos'], [600, 'combination'], [1200, 'line art']].map(([d, use]) => `<option value="${d}"${d === st.dpi ? ' selected' : ''}>${d} dpi · ${use} (TIFF ${kb(d)} KB)</option>`).join('');
  sizeCheck();
  $('lays').innerHTML = Object.entries(LAYOUTS).filter(([id]) => id !== 'custom' || st.layout === 'custom').map(([id, L]) => id === 'custom' ? `<button data-lay="custom" aria-pressed="true" aria-label="Your edited layout" title="Your edited layout">${layIcon(L)}</button>` : id === 'grid' ? `<button data-lay="grid" aria-pressed="${st.layout === 'grid'}" aria-label="Grid of equal panels" title="Grid of equal panels: any number, same size (e.g. microscopy conditions)">${GRIDICON}</button>` : id === 'free' ? `<button data-lay="free" aria-pressed="${isFree()}" aria-label="Free layout" title="Free layout: place panels by hand">${FREEICON}</button>` : `<button data-lay="${id}" aria-pressed="${id === st.layout}" aria-label="Layout with ${L.a.length} panels">${layIcon(L)}</button>`).join('');
  $('freehint').style.display = isFree() ? '' : 'none';
  $('gridopts').style.display = st.layout === 'grid' ? '' : 'none'; $('gridn').value = st.gridN; $('gcols').value = st.gcols;
  segBtns('gaspect', [['auto', 'Like the images'], ['1', '1:1'], ['1.333', '4:3'], ['0.75', '3:4'], ['1.778', '16:9']], st.gaspect, 'gaspect');
  segBtns('gfit', [['contain', 'Whole image'], ['cover', 'Crop to fill']], st.fit, 'fit');
  $('tgrid').setAttribute('aria-pressed', String(!!st.grid)); $('trulers').setAttribute('aria-pressed', String(!!st.rulers)); $('rw').classList.toggle('on', !!st.rulers);
  segBtns('snap', [[true, 'Snap to grid'], [false, 'No snap']], st.snap, 'snap');
  segBtns('guides', [[true, 'Smart guides'], [false, 'No guides']], st.guides, 'guides');
  $('snaprow').style.display = isFree() ? '' : 'none';
  segBtns('lstyle', [['A', 'A'], ['a', 'a'], ['(A)', '(A)'], ['(a)', '(a)'], ['1', '1'], ['(1)', '(1)'], ['custom', 'Custom'], ['none', 'None']], st.lstyle, 'lstyle');
  $('custom').style.display = st.lstyle === 'custom' ? '' : 'none';
  if (st.lstyle === 'custom' && !$('custom').contains(document.activeElement)) $('custom').innerHTML = Array.from({ length: n }, (_, i) => `<label>${i + 1}<input type="text" data-ci="${i}" maxlength="12" value="${esc(st.custom[i] ?? String.fromCharCode(65 + i))}" aria-label="Label for panel ${i + 1}"></label>`).join('');
  segBtns('lpos', [['out', 'Above'], ['in', 'Inside']], st.lpos, 'lpos');
  $('lsize').value = st.lsize; $('gap').value = st.gap; $('pad').value = st.pad;
  segBtns('capmode', [['none', 'None'], ['panel', 'Per panel'], ['figure', 'Figure legend'], ['both', 'Both']], st.capmode, 'capmode');
  $('capsz').style.display = st.capmode === 'none' ? 'none' : '';
  const showFig = st.capmode === 'figure' || st.capmode === 'both';
  $('ctblock').style.display = st.capmode === 'none' ? 'none' : ''; $('fnblock').style.display = showFig ? '' : 'none';
  $('cthead').textContent = showFig ? (panelCaps() ? 'Caption text (legend and panel captions)' : 'Caption text') : 'Panel caption text';
  $('fnword').innerHTML = [...FNWORDS.map(w => [w, w]), ['custom', 'Custom…'], ['none', 'No word, number only']].map(([v, l]) => `<option value="${esc(v)}"${v === st.fnWord ? ' selected' : ''}>${esc(l)}</option>`).join('');
  $('fncustom').style.display = st.fnWord === 'custom' ? '' : 'none'; if (document.activeElement !== $('fncustom')) $('fncustom').value = st.fnCustom;
  if (document.activeElement !== $('fnnum')) $('fnnum').value = st.fnNum;
  $('fnpunct').innerHTML = [['.', '.  period'], [':', ':  colon'], [')', ')  parenthesis'], [' |', '|  bar'], [' —', '—  dash'], ['', 'none']].map(([v, l]) => `<option value="${esc(v)}"${v === st.fnPunct ? ' selected' : ''}>${esc(l)}</option>`).join('');
  $('fnfont').innerHTML = fontOptions(st.fnFont); $('fnsize').value = st.fnSize;
  $('fnprev').textContent = fnText() ? `Shows as "${fnText()}" followed by the legend text.` : 'No figure number: the legend starts with its text.';
  $('lfont').innerHTML = fontOptions(st.lfont);
  $('capfont').innerHTML = fontOptions(st.capfont);
  $('capcol').value = st.capCol; $('leadcol').value = st.leadCol;
  document.querySelectorAll('[data-cs]').forEach(b => b.setAttribute('aria-pressed', String(!!st[b.dataset.cs]))); $('capsize').value = st.capsize;
  $('pcaps').style.display = panelCaps() ? '' : 'none';
  if (panelCaps() && !$('pcaps').contains(document.activeElement)) $('pcaps').innerHTML = Array.from({ length: n }, (_, i) => `<label><b>${esc(labelText(i) || i + 1)}</b><textarea data-pc="${i}" rows="2" aria-label="Caption for panel ${i + 1}">${esc(st.caps[i] || '')}</textarea></label>`).join('');
  $('fcapw').style.display = st.capmode === 'figure' || st.capmode === 'both' ? '' : 'none';
  if (document.activeElement !== $('figcap')) $('figcap').value = st.figcap;
  segBtns('fit', [['contain', 'Whole image'], ['cover', 'Fill and crop']], st.fit, 'fit');
  segBtns('border', ['none', 'solid', 'dashed', 'dotted', 'double'].map((v, i) => [v, ICON[v], ['No border', 'Solid line', 'Dashed line', 'Dotted line', 'Double line'][i]]), st.border, 'border');
  segBtns('shape', [['rect', ICON.rect, 'Square corners'], ['round', ICON.round, 'Rounded corners']], st.shape, 'shape');
  segBtns('bscope', [['all', 'Whole figure'], ['each', 'Each image'], ['both', 'Both']], st.bscope, 'bscope');
  const nob = st.border === 'none';
  ['shape', 'bscope', 'bopts'].forEach(id => { $(id).style.display = nob ? 'none' : ''; });
  $('oopts').style.display = outer() ? '' : 'none'; $('outm').value = st.outm;
  $('ropts').style.display = !nob && st.shape === 'round' ? '' : 'none'; $('radius').value = st.radius;
  $('iopts').style.display = !nob && st.bscope !== 'all' ? '' : 'none'; $('ipad').value = st.ipad;
  $('btip').style.display = nob ? 'none' : '';
  $('bgpick').value = st.bg; if (document.activeElement !== $('bghex')) { $('bghex').value = st.bg; $('bghex').classList.remove('bad'); }
  segBtns('pmode', [['same', 'Same for all panels'], ['each', 'Each panel']], st.pmode, 'pmode');
  const PAL = allPals();
  if (st.pal !== 'none' && !PAL[st.pal]) st.pal = 'none';
  $('pal').innerHTML = `<option value="none"${st.pal === 'none' ? ' selected' : ''}>None</option>` + Object.entries(PAL).map(([id, P]) => `<option value="${id}"${id === st.pal ? ' selected' : ''}>${esc(P.name)}</option>`).join('') + '<option value="__add">+ Add your own palette…</option>';
  const pOn = st.pal !== 'none';
  $('ptarget').style.display = pOn ? '' : 'none';
  const tg = [['fig', 'Figure background'], ['all', 'All panels'], ...(st.pmode === 'each' && st.psel.length ? [['sel', `Selected panels (${st.psel.map(i => labelText(i) || i + 1).join(', ')})`]] : []), ...Array.from({ length: n }, (_, i) => [String(i), `Panel ${labelText(i) || i + 1}`]), ['bcol', 'Border colour']];
  if (!tg.some(t => t[0] === st.ptarget)) st.ptarget = 'fig';
  $('ptarget').innerHTML = tg.map(([v, l]) => `<option value="${v}"${v === st.ptarget ? ' selected' : ''}>Apply to: ${l}</option>`).join('');
  const curCol = targetColor();
  $('swatches').innerHTML = !pOn ? '' : PAL[st.pal].groups.map(([g, rows]) => (g ? `<h4>${g}</h4>` : '') + rows.map(([rn, cols]) => `<div class="sr${cols.length > 6 ? ' c8' : ''}"><span>${rn}</span>${cols.map(c => `<button data-sw="${c}" style="background:${c}" title="${rn} ${c}" aria-label="${rn} ${c}" aria-pressed="${c === curCol}"></button>`).join('')}</div>`).join('')).join('');
  $('palnote').innerHTML = !pOn ? '' : esc(PAL[st.pal].note) + (st.pal.startsWith('u') ? ' <a href="#" id="delpal">Delete this palette</a>' : '');
  $('pbgs').innerHTML = st.pmode === 'same'
    ? `<label style="grid-column:1/-1"><b style="min-width:4.5em;font-weight:400;color:var(--soft)">All panels</b><input type="color" data-pall="1" value="${st.pall || st.bg}" aria-label="Background of all panels">${st.pall ? '<button data-pallx="1" title="Use the figure background" aria-label="Reset panel background">×</button>' : '<span class="unit">same as figure</span>'}</label>`
    : (() => { st.psel = st.psel.filter(x => x < n); const ns = st.psel.length;
      return Array.from({ length: n }, (_, i) => `<label><button class="chip" data-ps="${i}" aria-pressed="${st.psel.includes(i)}" title="Select panel ${i + 1} to colour it together with others">${esc(labelText(i) || i + 1)}</button><input type="color" data-pb="${i}" value="${st.pbg[i] || st.bg}" aria-label="Background of panel ${i + 1}">${st.pbg[i] ? `<button data-pbx="${i}" title="Use the figure background" aria-label="Reset panel ${i + 1} background">×</button>` : '<span class="unit">same</span>'}</label>`).join('')
        + `<div class="selrow"><span class="unit">${ns ? `${ns} selected` : 'Click letters to select panels that share a colour'}</span>${ns ? `<input type="color" data-psc="1" value="${st.pbg[st.psel[0]] || st.bg}" aria-label="Background of the selected panels"><button data-psx="1">Clear colour</button>` : ''}<button data-psa="1">${ns === n ? 'Select none' : 'Select all'}</button></div>`; })();
  $('bw').value = st.bw; $('bpick').value = st.bcol; if (document.activeElement !== $('bhex')) { $('bhex').value = st.bcol; $('bhex').classList.remove('bad'); }
  const px = v => Math.round(v / 25.4 * st.dpi);
  $('size').textContent = `${st.w} × ${st.h} mm`;
  $('pxs').textContent = `${px(st.w).toLocaleString('en')} × ${px(st.h).toLocaleString('en')} px at ${st.dpi} dpi`;
  const lsNames = { A: 'A, B, C', a: 'a, b, c', '(A)': '(A), (B)', '(a)': '(a), (b)', '1': '1, 2, 3', '(1)': '(1), (2)', custom: 'Custom', none: 'None' };
  const bNames = { none: 'None', solid: 'Solid', dashed: 'Dashed', dotted: 'Dotted', double: 'Double' };
  const cur = { journal: J.name, size: `${st.w} × ${st.h} mm`, dpi: `${st.dpi} dpi`, layout: isFree() ? `Free · ${n} panels` : `${n} panels`,
    labels: st.lstyle === 'none' ? 'None' : `${lsNames[st.lstyle]} · ${(FONTS[st.lfont] || FONTS.arial)[0]} ${st.lsize} pt`,
    caps: st.capmode === 'none' ? 'None' : `${{ panel: 'Per panel', figure: fnText() || 'Legend', both: (fnText() || 'Legend') + ' + panels' }[st.capmode]} · ${(FONTS[st.capfont] || FONTS.arial)[0]} ${st.capsize} pt`,
    bg: st.bg + ((st.pmode === 'same' ? st.pall : st.pbg.slice(0, n).some(Boolean)) ? ' · panels' : ''), gap: `${st.gap} mm · edge ${st.pad} mm`, fit: st.fit === 'contain' ? 'Whole' : 'Cropped',
    border: nob ? 'None' : `${bNames[st.border]} · ${{ all: 'figure', each: 'each image', both: 'both' }[st.bscope]}` };
  document.querySelectorAll('details.grp').forEach(d => { $('cur-' + d.dataset.g).textContent = cur[d.dataset.g] || ''; });
  renderSel();
}
const PI = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const PICON = {
  rep: PI('<path d="M4 7h11l-3-3M20 17H9l3 3"/>'), add: PI('<path d="M12 5v14M5 12h14"/>'),
  crop: PI('<path d="M7 3v14h14M3 7h14v14"/>'), bg: PI('<path d="m15 4 5 5-9 9H6v-5z"/><path d="M4 20h16"/>'),
  del: PI('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'), ann: PI('<path d="M4 20h6M4 17h2"/><path d="M20 4 11 13M20 4h-5M20 4v5"/>'), more: PI('<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>')
};
let selMore = false;
function renderSel() {
  const n = LAYOUTS[st.layout].a.length;
  if (selected < 0 || selected >= n) { $('sel').innerHTML = ''; selMore = false; return; }
  const t = labelText(selected) || `${selected + 1}`, f = isFree() && st.free[selected], has = !!st.imgs[selected];
  const pos = f ? `<span class="px">x ${f.x.toFixed(1)} · y ${f.y.toFixed(1)} · ${f.w.toFixed(1)} × ${f.h.toFixed(1)} mm</span>` : '';
  const B = (id, ic, label) => `<button class="ibtn" id="${id}" title="${label}" aria-label="${label}">${PICON[ic]}</button>`;
  $('sel').innerHTML = `<div class="main">${has ? B('rep', 'rep', 'Replace image') : B('rep', 'add', 'Add image')}${has ? B('annb', 'ann', 'Annotate: scale bar, arrows, text, inset') + B('zoomb', 'crop', 'Crop / zoom') + B('bgr', 'bg', 'Remove background') : ''}${isFree() ? B('delp', 'del', 'Delete panel') : has ? B('rem', 'del', 'Remove image') : ''}<button class="ibtn" id="selmore" aria-expanded="${selMore}" title="More" aria-label="More">${PICON.more}</button></div>`
    + (selMore ? `<div class="more"><b>Panel ${esc(t)}</b>${pos}<button class="btn" id="mvl" title="Move earlier" aria-label="Move earlier"${selected === 0 ? ' disabled' : ''}>◀</button><button class="btn" id="mvr" title="Move later" aria-label="Move later"${selected === n - 1 ? ' disabled' : ''}>▶</button><button class="btn" id="gfr" aria-pressed="${!!st.gfront[selected]}">${st.gfront[selected] ? 'Grid in front' : 'Grid behind'}</button>${gridLike() && (LAYOUTS[st.layout].a[selected][2] > 1 || LAYOUTS[st.layout].a[selected][3] > 1) ? '<button class="btn" id="splitc">Split</button>' : ''}${isFree() ? alignBar() : ''}<button class="btn" id="desel">Done</button></div>` : '');
  placeSel();
}
function placeSel() { // keep the floating bar just above the selected panel
  const el = $('sel'); if (!el.innerHTML || selected < 0) return; const a = areas()[selected]; if (!a) return;
  const sr = $('stage').getBoundingClientRect(), cr = cv.getBoundingClientRect(), w = el.offsetWidth, h2 = el.offsetHeight;
  let left = cr.left - sr.left + (org.x + (a.x + a.w / 2) * org.s) * k - w / 2, top = cr.top - sr.top + (org.y + a.y * org.s) * k - h2 - 8;
  if (top < 4) top = cr.top - sr.top + (org.y + a.y * org.s) * k + 8;
  left = Math.max(4, Math.min(sr.width - w - 4, left));
  el.style.left = left + 'px'; el.style.top = top + 'px';
}
function update() { renderControls(); renderTray(); draw(); save(); }
// ---- Annotation editor ----
let annE = null; // {i, mode: null|'arrow'|'text'|'inset', sel, drag}
const ANNCOLS = [['#ffffff', 'White'], ['#000000', 'Black'], ['#ffd400', 'Yellow'], ['#e4002b', 'Red'], ['#00c3ff', 'Cyan']];
function openAnn(i) {
  if (bgE) closeBgEdit(true); if (zoomE) closeZoom(true);
  const A = annOf(i), M = metaOf(i); if (!A.scale) A.scale = { on: false, mode: 'width', val: 0, len: 50, pos: 'br', col: '#ffffff', label: true, size: 7 };
  if (M && M.um && !A.scale.val) { A.scale.mode = 'px'; A.scale.val = M.um; A.scale.fromFile = true; }
  if (!A.lanes) A.lanes = { on: false, n: 4, labels: '', rot: 45, l: 0.06, r: 0.94, size: 7 };
  if (!A.mw) A.mw = { on: false, unit: 'kDa', items: [], size: 7 };
  annE = { i, mode: null, sel: null }; $('annedit').hidden = false; renderAnn(); draw();
}
function closeAnn() { if (!annE) return; annE = null; $('annedit').hidden = true; $('annedit').innerHTML = ''; cv.style.cursor = ''; update(); }
function renderAnn() {
  const E = annE; if (!E) return; const A = annOf(E.i), sb = A.scale, it = E.sel != null ? A.items[E.sel] : null;
  const cols = (cur, attr) => ANNCOLS.map(([v, n]) => `<button class="sw2" ${attr}="${v}" style="background:${v}" title="${n}" aria-label="${n}" aria-pressed="${cur === v}"></button>`).join('');
  $('annedit').innerHTML = `<div class="row"><b>Annotate · panel ${esc(labelText(E.i) || E.i + 1)}</b><span class="hint" style="flex:1 1 220px">${E.mode === 'inset' ? 'Drag a box over the region to magnify.' : E.mode ? `Click on the image to place the ${E.mode}.` : 'Drag an arrow or text on the figure to move it.'}</span><button class="btn main" id="annok">Done</button></div>
  <div class="annsec"><h4 class="sub"><label><input type="checkbox" id="sbon"${sb.on ? ' checked' : ''}> Scale bar</label></h4>
    <div class="row"><select id="sbmode" style="width:auto"><option value="width"${sb.mode === 'width' ? ' selected' : ''}>Image width is</option><option value="px"${sb.mode === 'px' ? ' selected' : ''}>Pixel size is</option></select><input type="number" id="sbval" min="0" step="any" value="${sb.val || ''}" placeholder="${sb.mode === 'px' ? '0.32' : '400'}" style="width:90px"><span class="unit">${sb.mode === 'px' ? 'µm / px' : 'µm'}</span></div>
    <div class="row"><span class="unit">Bar</span><input type="number" id="sblen" min="0" step="any" value="${sb.len}" style="width:80px"><span class="unit">µm</span><select id="sbpos" style="width:auto">${[['br', 'Bottom right'], ['bl', 'Bottom left'], ['tr', 'Top right'], ['tl', 'Top left']].map(([v, l]) => `<option value="${v}"${sb.pos === v ? ' selected' : ''}>${l}</option>`).join('')}</select><label class="unit"><input type="checkbox" id="sblab"${sb.label ? ' checked' : ''}> label</label></div>
    <div class="row">${cols(sb.col, 'data-sbcol')}</div>
    <p class="hint" id="calcheck">${calLine(E.i)}</p></div>
  <div class="annsec"><h4 class="sub"><label><input type="checkbox" id="lnon"${A.lanes.on ? ' checked' : ''}> Lane labels (blots, gels)</label></h4>
    ${A.lanes.on ? `<div class="row"><input type="text" id="lnlab" value="${esc(A.lanes.labels)}" placeholder="Ctrl, siRNA 1, siRNA 2, Rescue" style="flex:1 1 220px"></div>
    <div class="row"><span class="unit">Lanes</span><input type="number" id="lnn" min="1" max="30" step="1" value="${A.lanes.n}" style="width:64px"><select id="lnrot" style="width:auto">${[[0, 'Horizontal'], [45, 'Tilted 45°'], [90, 'Vertical']].map(([v, l]) => `<option value="${v}"${A.lanes.rot === v ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
    <div class="row"><span class="unit" style="min-width:5em">First lane</span><input type="range" id="lnl" min="0" max="50" value="${Math.round(A.lanes.l * 100)}" style="flex:1"><span class="unit" style="min-width:5em">Last lane</span><input type="range" id="lnr" min="50" max="100" value="${Math.round(A.lanes.r * 100)}" style="flex:1"></div>
    <p class="hint">Labels are separated by commas; their number sets the lanes. Move the sliders until each label sits over its lane.</p>` : ''}</div>
  <div class="annsec"><h4 class="sub"><label><input type="checkbox" id="mwon"${A.mw.on ? ' checked' : ''}> Molecular-weight markers</label></h4>
    ${A.mw.on ? `<div class="row"><button class="btn${E.mode === 'mw' ? ' on' : ''}" data-addann="mw">+ Marker: click at the band</button><input type="text" id="mwunit" value="${esc(A.mw.unit)}" style="width:70px" aria-label="Unit"></div>
    ${A.mw.items.length ? `<div class="mwlist">${A.mw.items.map((m, q) => `<span class="mwi"><input type="text" data-mwlab="${q}" value="${esc(m.label)}" placeholder="kDa" style="width:64px"><button class="linkbtn" data-mwdel="${q}" aria-label="Delete marker">×</button></span>`).join('')}</div>` : '<p class="hint">Click "+ Marker", then click on the image at the height of each ladder band.</p>'}` : ''}</div>
  <div class="annsec"><h4 class="sub">Add</h4><div class="row"><button class="btn${E.mode === 'arrow' ? ' on' : ''}" data-addann="arrow">→ Arrow</button><button class="btn${E.mode === 'text' ? ' on' : ''}" data-addann="text">T Text</button><button class="btn${E.mode === 'inset' ? ' on' : ''}" data-addann="inset">⧉ Inset</button></div>
    ${A.items.length ? `<div class="annlist">${A.items.map((x, q) => `<button class="chip2${E.sel === q ? ' on' : ''}" data-annsel="${q}">${x.t === 'arrow' ? '→ arrow' : x.t === 'text' ? 'T ' + esc(x.text.slice(0, 12)) : '⧉ inset'}</button>`).join('')}</div>` : ''}
    ${it ? `<div class="row annprops">${it.t === 'arrow' ? `<span class="unit">Points</span>${[['↖', 225], ['↑', 270], ['↗', 315], ['←', 180], ['→', 0], ['↙', 135], ['↓', 90], ['↘', 45]].map(([s2, a]) => `<button class="btn dirb${it.ang === a ? ' on' : ''}" data-ang="${a}">${s2}</button>`).join('')}<span class="unit">length</span><input type="number" id="alen" min="2" max="30" step="0.5" value="${it.len}" style="width:70px"><span class="unit">mm</span>` : ''}${it.t === 'text' ? `<input type="text" id="atext" value="${esc(it.text)}" maxlength="40" style="flex:1 1 140px"><input type="number" id="asize" min="5" max="24" step="0.5" value="${it.size}" style="width:70px"><span class="unit">pt</span><button class="btn${it.bold ? ' on' : ''}" id="abold"><b>B</b></button>` : ''}${it.t === 'inset' ? `<select id="icorner" style="width:auto">${[['tr', 'Top right'], ['tl', 'Top left'], ['br', 'Bottom right'], ['bl', 'Bottom left']].map(([v, l]) => `<option value="${v}"${it.corner === v ? ' selected' : ''}>${l}</option>`).join('')}</select><span class="unit">size</span><input type="range" id="isize" min="20" max="60" step="1" value="${Math.round(it.size * 100)}" style="width:120px">` : ''}<span class="row" style="gap:4px">${cols(it.col, 'data-itcol')}</span><button class="btn" id="adel">Delete</button></div>` : ''}</div>`;
  cv.style.cursor = E.mode ? 'crosshair' : '';
}
function calLine(i) {
  const A = st.ann[i], sb = A && A.scale, im = img(st.imgs[i]), M = metaOf(i); if (!sb) return '';
  if (!sb.val || !ready(im)) return M && M.um ? `From the file: ${M.um} µm per pixel (${M.calSrc}).` : 'No calibration in the file: enter it from the microscope metadata (Fiji: Image › Properties).';
  const u = umPerPx(sb, im), wid = u * im.naturalWidth;
  return `${sb.fromFile && M && M.um === sb.val ? 'From the file (' + M.calSrc + '): ' : 'Entered by hand: '}1 px = ${+u.toPrecision(4)} µm · the image is ${+wid.toPrecision(4)} × ${+(u * im.naturalHeight).toPrecision(4)} µm. Check that this matches your acquisition.`;
}
function annPoint(e) { // pointer → fractions of panel annE.i's shown image, or null
  const a = areas()[annE.i], im = img(st.imgs[annE.i]); if (!a || !ready(im)) return null;
  const r = fitRect(imgBox(a, annE.i), im, annE.i), p = mm(e), fx = (p.x - r.x) / r.w, fy = (p.y - r.y) / r.h;
  return fx >= -0.02 && fx <= 1.02 && fy >= -0.02 && fy <= 1.02 ? { fx: Math.min(1, Math.max(0, fx)), fy: Math.min(1, Math.max(0, fy)), r } : null;
}
function annHit(pt) { const A = annOf(annE.i); for (let q = A.items.length - 1; q >= 0; q--) { const it = A.items[q]; if (it.t === 'inset') continue; if (Math.hypot((it.x - pt.fx) * pt.r.w, (it.y - pt.fy) * pt.r.h) < 4) return q; } return -1; }
let annDrag = null;
function annDown(e) {
  const pt = annPoint(e); if (!pt) return false; const A = annOf(annE.i), dark = '#ffffff';
  if (annE.mode === 'arrow') { A.items.push({ t: 'arrow', x: pt.fx, y: pt.fy, ang: 45, len: 6, col: dark }); annE.sel = A.items.length - 1; annE.mode = null; }
  else if (annE.mode === 'text') { A.items.push({ t: 'text', x: pt.fx, y: pt.fy, text: 'Label', size: 7, bold: true, col: dark }); annE.sel = A.items.length - 1; annE.mode = null; }
  else if (annE.mode === 'mw') { A.mw.items.push({ y: pt.fy, label: '' }); A.mw.items.sort((a, b) => a.y - b.y); annE.mode = null; renderAnn(); draw(); save(); const q = A.mw.items.findIndex(m => m.y === pt.fy), inp = document.querySelector(`[data-mwlab="${q}"]`); if (inp) inp.focus(); return true; }
  else if (annE.mode === 'inset') { annDrag = { inset: true, x0: pt.fx, y0: pt.fy }; A.items.push({ t: 'inset', sx: pt.fx, sy: pt.fy, sw: 0.01, sh: 0.01, corner: 'tr', size: 0.38, col: '#ffffff' }); annE.sel = A.items.length - 1; }
  else { const q = annHit(pt); if (q < 0) return true; annE.sel = q; annDrag = { q, dx: A.items[q].x - pt.fx, dy: A.items[q].y - pt.fy }; }
  renderAnn(); draw(); save(); return true;
}
function annMove(e) {
  if (!annDrag) return; const pt = annPoint(e); if (!pt) return; const A = annOf(annE.i);
  if (annDrag.inset) { const it = A.items[annE.sel]; it.sx = Math.min(annDrag.x0, pt.fx); it.sy = Math.min(annDrag.y0, pt.fy); it.sw = Math.max(0.02, Math.abs(pt.fx - annDrag.x0)); it.sh = Math.max(0.02, Math.abs(pt.fy - annDrag.y0)); }
  else { const it = A.items[annDrag.q]; it.x = Math.min(1, Math.max(0, pt.fx + annDrag.dx)); it.y = Math.min(1, Math.max(0, pt.fy + annDrag.dy)); }
  draw();
}
function annUp() { if (!annDrag) return; if (annDrag.inset) annE.mode = null; annDrag = null; renderAnn(); save(); }
$('annedit').addEventListener('click', e => {
  const E = annE; if (!E) return; const A = annOf(E.i), b = e.target.closest('button'); if (!b) return; const it = E.sel != null ? A.items[E.sel] : null;
  if (b.id === 'annok') { closeAnn(); return; }
  if (b.dataset.addann) { E.mode = E.mode === b.dataset.addann ? null : b.dataset.addann; E.sel = null; }
  if (b.dataset.annsel != null) { E.sel = +b.dataset.annsel; E.mode = null; }
  if (b.dataset.sbcol) A.scale.col = b.dataset.sbcol;
  if (b.dataset.itcol && it) it.col = b.dataset.itcol;
  if (b.dataset.ang && it) it.ang = +b.dataset.ang;
  if (b.id === 'abold' && it) it.bold = !it.bold;
  if (b.id === 'adel' && it) { A.items.splice(E.sel, 1); E.sel = null; }
  if (b.dataset.mwdel != null) A.mw.items.splice(+b.dataset.mwdel, 1);
  renderAnn(); draw(); save();
});
$('annedit').addEventListener('input', e => {
  const E = annE; if (!E) return; const A = annOf(E.i), sb = A.scale, it = E.sel != null ? A.items[E.sel] : null, v = e.target.value, id = e.target.id;
  if (id === 'sbval') { sb.val = parseFloat(v) || 0; sb.fromFile = false; } if (id === 'sblen') sb.len = parseFloat(v) || 0;
  if (id === 'sbval' || id === 'sbmode') { const cl = $('calcheck'); if (cl) cl.textContent = calLine(E.i); }
  if (id === 'lnlab') { A.lanes.labels = v; const n2 = v.split(',').filter(s2 => s2.trim() !== '').length; if (n2) { A.lanes.n = n2; const ni = $('lnn'); if (ni) ni.value = n2; } }
  if (id === 'lnn') A.lanes.n = Math.max(1, parseInt(v) || 1); if (id === 'lnl') A.lanes.l = +v / 100; if (id === 'lnr') A.lanes.r = +v / 100;
  if (id === 'mwunit') A.mw.unit = v; if (e.target.dataset.mwlab != null) A.mw.items[+e.target.dataset.mwlab].label = v;
  if (id === 'atext' && it) it.text = v; if (id === 'asize' && it) it.size = parseFloat(v) || 7; if (id === 'alen' && it) it.len = parseFloat(v) || 6;
  if (id === 'isize' && it) it.size = +v / 100;
  draw(); save();
});
$('annedit').addEventListener('change', e => {
  const E = annE; if (!E) return; const A = annOf(E.i), sb = A.scale, it = E.sel != null ? A.items[E.sel] : null, id = e.target.id;
  if (id === 'sbon') { sb.on = e.target.checked; if (sb.on && !sb.val) say('Enter the image width (or pixel size) in µm so the bar has the right length.'); }
  if (id === 'sbmode') { sb.mode = e.target.value; sb.val = 0; sb.fromFile = false; }
  if (id === 'lnon') A.lanes.on = e.target.checked; if (id === 'mwon') A.mw.on = e.target.checked; if (id === 'lnrot') A.lanes.rot = +e.target.value; if (id === 'sbpos') sb.pos = e.target.value; if (id === 'sblab') sb.label = e.target.checked;
  if (id === 'icorner' && it) it.corner = e.target.value;
  if (['sbon', 'sbmode', 'sbpos', 'sblab', 'icorner', 'lnon', 'mwon', 'lnrot'].includes(id)) renderAnn();
  draw(); save(); qcSoon();
});
// ---- Crop / zoom inside a panel ----
let zoomE = null; // {i}
function openZoom(i) {
  if (bgE) closeBgEdit(true);
  zoomE = { i, start: st.zoom[i] ? { ...st.zoom[i] } : null }; if (!st.zoom[i]) st.zoom[i] = { s: 1, x: 0.5, y: 0.5 };
  const el = $('zoomedit'); el.hidden = false;
  el.innerHTML = `<div class="row"><b>Crop / zoom · panel ${esc(labelText(i) || i + 1)}</b><span class="hint" style="flex:1 1 200px">Drag the image on the figure to choose the part to show.</span></div>
    <p class="hint">For experimental images, keep the uncropped originals: many journals ask for them, and crops must not change what the image shows.</p>
    <div class="row"><span class="unit" style="min-width:6em">Zoom</span><input type="range" id="zs" min="100" max="500" step="5" value="${Math.round(st.zoom[i].s * 100)}" aria-label="Zoom"><span class="unit" id="zsv">${Math.round(st.zoom[i].s * 100)}%</span></div>
    <div class="row"><button class="btn main" id="zok">Done</button><button class="btn" id="zreset">Reset</button><button class="btn" id="zcancel">Cancel</button></div>`;
  cv.style.cursor = 'grab'; draw();
}
function closeZoom(keep) {
  if (!zoomE) return; const E = zoomE; zoomE = null; $('zoomedit').hidden = true; $('zoomedit').innerHTML = ''; cv.style.cursor = '';
  if (!keep) st.zoom[E.i] = E.start; else if (st.zoom[E.i] && st.zoom[E.i].s <= 1) st.zoom[E.i] = null;
  update(); if (keep) say('Crop saved. The quality check shows the resolution that is left after zooming.');
}
$('zoomedit').addEventListener('input', e => { if (e.target.id === 'zs' && zoomE) { st.zoom[zoomE.i].s = +e.target.value / 100; $('zsv').textContent = e.target.value + '%'; draw(); } });
$('zoomedit').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !zoomE) return;
  if (b.id === 'zok') closeZoom(true);
  if (b.id === 'zcancel') closeZoom(false);
  if (b.id === 'zreset') { st.zoom[zoomE.i] = { s: 1, x: 0.5, y: 0.5 }; $('zs').value = 100; $('zsv').textContent = '100%'; draw(); }
});
// ---- Align and distribute (free layout) ----
const multi = new Set(); // extra panels selected with Shift+click
function alignBar() {
  const n = new Set([selected, ...multi]).size;
  const I = (d, t) => `<svg class="ico" viewBox="0 0 32 20" aria-hidden="true">${d}</svg>`;
  const B = (v, t, d) => `<button class="btn ab" data-al="${v}" title="${t}" aria-label="${t}">${I(d)}</button>`;
  return `<span class="abar">${B('l', n > 1 ? 'Align left edges' : 'Align to the left margin', '<path d="M5 2v16" stroke-width="1.6"/><rect x="7" y="4" width="16" height="4" fill="currentColor" stroke="none"/><rect x="7" y="11" width="10" height="4" fill="currentColor" stroke="none"/>')}${B('c', n > 1 ? 'Align centres' : 'Centre horizontally', '<path d="M16 2v16" stroke-width="1.6"/><rect x="8" y="4" width="16" height="4" fill="currentColor" stroke="none"/><rect x="11" y="11" width="10" height="4" fill="currentColor" stroke="none"/>')}${B('r', n > 1 ? 'Align right edges' : 'Align to the right margin', '<path d="M27 2v16" stroke-width="1.6"/><rect x="9" y="4" width="16" height="4" fill="currentColor" stroke="none"/><rect x="15" y="11" width="10" height="4" fill="currentColor" stroke="none"/>')}${B('t', n > 1 ? 'Align top edges' : 'Align to the top margin', '<path d="M6 3h20" stroke-width="1.6"/><rect x="8" y="5" width="5" height="12" fill="currentColor" stroke="none"/><rect x="17" y="5" width="5" height="7" fill="currentColor" stroke="none"/>')}${B('m', n > 1 ? 'Align middles' : 'Centre vertically', '<path d="M6 10h20" stroke-width="1.6"/><rect x="8" y="3" width="5" height="14" fill="currentColor" stroke="none"/><rect x="17" y="6" width="5" height="8" fill="currentColor" stroke="none"/>')}${B('b', n > 1 ? 'Align bottom edges' : 'Align to the bottom margin', '<path d="M6 17h20" stroke-width="1.6"/><rect x="8" y="3" width="5" height="12" fill="currentColor" stroke="none"/><rect x="17" y="8" width="5" height="7" fill="currentColor" stroke="none"/>')}${B('dh', 'Distribute horizontally: equal gaps', '<rect x="3" y="5" width="5" height="10" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="5" height="10" fill="currentColor" stroke="none"/><rect x="24" y="5" width="5" height="10" fill="currentColor" stroke="none"/>')}${B('dv', 'Distribute vertically: equal gaps', '<rect x="10" y="1" width="12" height="4" fill="currentColor" stroke="none"/><rect x="10" y="8" width="12" height="4" fill="currentColor" stroke="none"/><rect x="10" y="15" width="12" height="4" fill="currentColor" stroke="none"/>')}${B('ss', 'Same size (width and height) as the first selected panel', '<rect x="3" y="5" width="11" height="10" fill="currentColor" stroke="none"/><rect x="18" y="5" width="11" height="10" fill="currentColor" stroke="none"/>')}${B('sw', 'Same width as the first selected panel', '<rect x="4" y="3" width="24" height="5" fill="currentColor" stroke="none"/><rect x="4" y="12" width="24" height="5" fill="none"/>')}</span><span class="hint">${n > 1 ? `${n} panels selected` : 'Shift+click to select more panels'}</span>`;
}
function alignPanels(how) {
  const ids = [...new Set([selected, ...multi])].filter(i => st.free[i]); if (!ids.length) return;
  const F = st.free, m = margin(), H = st.h - figCapH();
  const sel = ids.length > 1, minX = Math.min(...ids.map(i => F[i].x)), maxX = Math.max(...ids.map(i => F[i].x + F[i].w)), minY = Math.min(...ids.map(i => F[i].y)), maxY = Math.max(...ids.map(i => F[i].y + F[i].h));
  const L = sel ? minX : m, R2 = sel ? maxX : st.w - m, T = sel ? minY : m, Bt = sel ? maxY : H - m;
  const grp = ids;
  if (how === 'l') ids.forEach(i => F[i].x = L); if (how === 'r') ids.forEach(i => F[i].x = R2 - F[i].w); if (how === 'c') ids.forEach(i => F[i].x = (L + R2) / 2 - F[i].w / 2);
  if (how === 't') ids.forEach(i => F[i].y = T); if (how === 'b') ids.forEach(i => F[i].y = Bt - F[i].h); if (how === 'm') ids.forEach(i => F[i].y = (T + Bt) / 2 - F[i].h / 2);
  if (how === 'ss') { const w = F[ids[0]].w, hh = F[ids[0]].h; ids.slice(1).forEach(i => { F[i].w = w; F[i].h = hh; }); }
  if (how === 'sw') { const w = F[ids[0]].w; ids.slice(1).forEach(i => { F[i].w = w; fitFreeH(i); }); }
  if (how === 'dh' || how === 'dv') {
    if (grp.length < 3) { say('Distributing needs three or more panels (Shift+click to select them).'); return; }
    const x = how === 'dh' ? 'x' : 'y', w = how === 'dh' ? 'w' : 'h', o = [...grp].sort((a, b) => F[a][x] - F[b][x]);
    const first = F[o[0]][x], last = F[o[o.length - 1]][x] + F[o[o.length - 1]][w], total = o.reduce((s2, i) => s2 + F[i][w], 0), gap = (last - first - total) / (o.length - 1);
    let pos = first; o.forEach(i => { F[i][x] = pos; pos += F[i][w] + gap; });
  }
  ids.concat(grp).forEach(i => { ['x', 'y', 'w', 'h'].forEach(q => F[i][q] = +F[i][q].toFixed(2)); });
  update(); say({ l: 'Aligned left.', c: 'Centred.', r: 'Aligned right.', t: 'Aligned top.', m: 'Aligned middle.', b: 'Aligned bottom.', dh: 'Equal horizontal gaps.', dv: 'Equal vertical gaps.', sw: 'Same width.', ss: 'Same size.' }[how]);
}
// ---- Background removal: makes the plot's background colour transparent ----
function loadImg(src) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; }); }
async function cutBackground(src, tol, mode, i, pick) { // pick: {color: '#rrggbb' or null, seed: {fx, fy} or null}
  const im = await loadImg(src); let W = im.naturalWidth, H = im.naturalHeight;
  if (isVector(src)) { const a = areas()[i], need = Math.ceil((a ? a.w : 90) / 25.4 * Math.max(st.dpi, 300)); const sc = Math.max(1, need / W); W = Math.round(W * sc); H = Math.round(H * sc); }
  const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d'); ctx.drawImage(im, 0, 0, W, H);
  const D = ctx.getImageData(0, 0, W, H), d = D.data, N = W * H;
  // background = most common colour along the border
  const votes = new Map(); const vote = q => { const o = q * 4; if (d[o + 3] < 128) return; const key = (d[o] >> 3) + ',' + (d[o + 1] >> 3) + ',' + (d[o + 2] >> 3); const v = votes.get(key) || { n: 0, o }; v.n++; votes.set(key, v); };
  for (let x = 0; x < W; x += Math.max(1, W >> 7)) { vote(x); vote((H - 1) * W + x); } for (let y = 0; y < H; y += Math.max(1, H >> 7)) { vote(y * W); vote(y * W + W - 1); }
  let bg;
  if (pick && pick.color) bg = [1, 3, 5].map(j => parseInt(pick.color.slice(j, j + 2), 16));
  else { if (!votes.size) return { src, note: 'The background is already transparent.' }; const top = [...votes.values()].sort((a, b) => b.n - a.n)[0].o; bg = [d[top], d[top + 1], d[top + 2]]; }
  const dist = q => { const o = q * 4; return Math.max(Math.abs(d[o] - bg[0]), Math.abs(d[o + 1] - bg[1]), Math.abs(d[o + 2] - bg[2])); };
  const gone = new Uint8Array(N);
  if (mode === 'all') { for (let q = 0; q < N; q++) if (dist(q) <= tol) gone[q] = 1; }
  else { // flood from the edges (or from the clicked point), so the same colour elsewhere stays
    const stack = new Int32Array(N); let sp = 0; const push = q => { if (!gone[q] && dist(q) <= tol) { gone[q] = 1; stack[sp++] = q; } };
    if (mode === 'area' && pick && pick.seed) { const sx = Math.min(W - 1, Math.max(0, Math.floor(pick.seed.fx * W))), sy = Math.min(H - 1, Math.max(0, Math.floor(pick.seed.fy * H))); const q0 = sy * W + sx; gone[q0] = 1; stack[sp++] = q0; }
    else { for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); } for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); } }
    while (sp) { const q = stack[--sp], x = q % W; if (x > 0) push(q - 1); if (x < W - 1) push(q + 1); if (q >= W) push(q - W); if (q < N - W) push(q + W); }
  }
  let removed = 0;
  for (let q = 0; q < N; q++) {
    const o = q * 4;
    if (gone[q]) { d[o + 3] = 0; removed++; continue; }
    const x = q % W, edge = (x > 0 && gone[q - 1]) || (x < W - 1 && gone[q + 1]) || (q >= W && gone[q - W]) || (q < N - W && gone[q + W]);
    if (!edge) continue; // soften the outline: separate the background colour from anti-aliased edge pixels
    let a = 0; for (let ch = 0; ch < 3; ch++) { const v = d[o + ch], b = bg[ch]; a = Math.max(a, v > b ? (v - b) / (255 - b || 1) : (b - v) / (b || 1)); }
    a = Math.min(1, Math.max(a, 0.02));
    for (let ch = 0; ch < 3; ch++) d[o + ch] = Math.max(0, Math.min(255, Math.round((d[o + ch] - (1 - a) * bg[ch]) / a)));
    d[o + 3] = Math.round(d[o + 3] * a);
  }
  ctx.putImageData(D, 0, 0);
  const hex = '#' + bg.map(v => v.toString(16).padStart(2, '0')).join('');
  return { src: c.toDataURL('image/png'), bg: hex, pct: Math.round(100 * removed / N), vector: isVector(src) };
}
let bgE = null; // background editor: {i, base, tol, mode}
function openBgEdit(i) {
  bgE = { i, base: st.orig[i] || st.imgs[i], tol: 24, mode: 'edges', startImg: st.imgs[i], startOrig: st.orig[i] || null };
  bgE.ack = isVector(bgE.base) || !!st.bgok[i];
  const el = $('bgedit'); el.hidden = false;
  el.innerHTML = (bgE.ack ? '' : `<div class="integrity" id="bgwarn"><b>Only for plots and diagrams.</b> Journals do not allow removing or changing parts of experimental images: micrographs, blots, gels, photos of samples (image-integrity rules of Nature, Cell Press, JBC and others). Doing so can lead to rejection or retraction.<label><input type="checkbox" id="bgack"> This image is a plot, chart or diagram, not experimental data</label></div>`) + `<div class="row"><b>Remove background · panel ${esc(labelText(i) || i + 1)}</b><span class="hint" id="bginfo" style="flex:1 1 200px"></span></div>
    <div class="row"><span class="unit" style="min-width:6em">Colour</span><input type="color" id="bgcol" value="#ffffff" aria-label="Colour to make transparent"><button class="btn" id="bgpickbtn" aria-pressed="false" title="Click a colour on the figure">🎯 Pick from image</button><button class="btn" id="bgauto" aria-pressed="true" title="Use the colour around the edges">Auto</button></div>
    <div class="row"><span class="unit" style="min-width:6em">Tolerance</span><input type="range" id="bgtol" min="0" max="120" step="1" value="${bgE.tol}" aria-label="Tolerance"><span class="unit" id="bgtolv">${bgE.tol}</span></div>
    <div class="row"><div class="seg" id="bgmode" style="flex:1 1 auto"></div></div>
    <p class="hint">Outside only: the colour around the plot. Clicked area: only the region you picked. Everywhere: that colour wherever it appears, like PowerPoint's "Set transparent colour".</p>
    <div class="row"><button class="btn main" id="bgok">Done</button><button class="btn" id="bgcancel">Cancel</button>${st.orig[i] ? '<button class="btn" id="bgrestore">Restore original</button>' : ''}</div>`;
  bgModes(); runBg();
}
let bgT = null;
function runBg() {
  clearTimeout(bgT); const E = bgE; if (E && !E.ack) { $('bginfo').textContent = 'Confirm above that this is not an experimental image.'; return; }
  bgT = setTimeout(async () => {
    if (!E || E !== bgE) return; $('bginfo').textContent = 'Working…';
    try {
      const r = await cutBackground(E.base, E.tol, E.mode, E.i, { color: E.color, seed: E.seed }); if (E !== bgE) return;
      if (r.note) { $('bginfo').textContent = r.note; return; }
      st.imgs[E.i] = r.src; if (!st.orig[E.i]) st.orig[E.i] = E.base; draw();
      $('bginfo').innerHTML = `Removing <span class="sw" style="background:${r.bg}"></span> ${r.bg} · ${r.pct}% of the image made transparent.${r.vector ? ' The SVG became a PNG at print resolution.' : ''}`;
    } catch (err) { $('bginfo').textContent = 'This image could not be processed.'; }
  }, 120);
}
function closeBgEdit(keep) {
  if (!bgE) return; const E = bgE; bgE = null; $('bgedit').hidden = true; $('bgedit').innerHTML = '';
  if (!keep) { st.imgs[E.i] = E.startImg; st.orig[E.i] = E.startOrig; }
  update(); say(keep ? 'Background removed. Use "Restore original" (or Ctrl+Z) to bring it back.' : 'Background kept.');
}
function bgModes() { segBtns('bgmode', [['edges', 'Outside only'], ...(bgE.seed ? [['area', 'Clicked area']] : []), ['all', 'Everywhere']], bgE.mode, 'bgmode'); }
function syncBgPick() { if (!bgE) return; $('bgauto').setAttribute('aria-pressed', String(!bgE.color)); if (bgE.color) $('bgcol').value = bgE.color; }
async function pickBg(e) { // sample the original image under the pointer
  const E = bgE, p = mm(e), A = areas(), a = A[E.i]; if (!a) return;
  const shown = img(st.imgs[E.i]); if (!ready(shown)) return;
  const r = fitRect(imgBox(a, E.i), shown, E.i);
  if (p.x < r.x || p.x > r.x + r.w || p.y < r.y || p.y > r.y + r.h) { say(`Click inside panel ${labelText(E.i) || E.i + 1}'s image.`); return; }
  const fx = (r.sx + (p.x - r.x) / r.w * r.sw) / shown.naturalWidth, fy = (r.sy + (p.y - r.y) / r.h * r.sh) / shown.naturalHeight;
  const base = await loadImg(E.base), c = document.createElement('canvas'), W = isVector(E.base) ? Math.max(base.naturalWidth, 1200) : base.naturalWidth, H = Math.round(W * base.naturalHeight / base.naturalWidth);
  c.width = W; c.height = H; const ctx = c.getContext('2d'); ctx.drawImage(base, 0, 0, W, H);
  const px = ctx.getImageData(Math.min(W - 1, Math.floor(fx * W)), Math.min(H - 1, Math.floor(fy * H)), 1, 1).data;
  if (px[3] < 10) { say('That spot is already transparent.'); return; }
  E.color = '#' + [px[0], px[1], px[2]].map(v => v.toString(16).padStart(2, '0')).join(''); E.seed = { fx, fy };
  E.picking = false; $('bgpickbtn').setAttribute('aria-pressed', 'false'); cv.style.cursor = '';
  if (E.mode === 'edges') E.mode = 'all'; syncBgPick(); bgModes(); runBg(); say(`Picked ${E.color}. Choose "Clicked area" to remove only that region.`);
}
$('bgedit').addEventListener('change', e => {
  if (e.target.id === 'bgack' && bgE) { if (e.target.checked) { bgE.ack = true; st.bgok[bgE.i] = true; $('bgwarn').classList.add('ok'); runBg(); } return; } if (e.target.id === 'bgcol' && bgE) { bgE.color = e.target.value; bgE.seed = null; if (bgE.mode === 'area') bgE.mode = 'all'; syncBgPick(); bgModes(); runBg(); } });
$('bgedit').addEventListener('input', e => { if (e.target.id === 'bgtol' && bgE) { bgE.tol = +e.target.value; $('bgtolv').textContent = bgE.tol; runBg(); } });
$('bgedit').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !bgE) return;
  if (b.parentElement.id === 'bgmode') { bgE.mode = b.dataset.v; bgModes(); runBg(); return; }
  if (b.id === 'bgpickbtn') { bgE.picking = !bgE.picking; b.setAttribute('aria-pressed', String(bgE.picking)); cv.style.cursor = bgE.picking ? 'crosshair' : ''; say(bgE.picking ? `Click the colour to remove on panel ${labelText(bgE.i) || bgE.i + 1}.` : ''); return; }
  if (b.id === 'bgauto') { bgE.color = null; bgE.seed = null; if (bgE.mode === 'area') bgE.mode = 'edges'; syncBgPick(); bgModes(); runBg(); return; }
  if (b.id === 'bgok') closeBgEdit(true);
  if (b.id === 'bgcancel') closeBgEdit(false);
  if (b.id === 'bgrestore') { const i = bgE.i, o = st.orig[i]; bgE = null; $('bgedit').hidden = true; st.imgs[i] = o; st.orig[i] = null; update(); say('Original image restored.'); }
});
const isVector = src => /^data:image\/svg/i.test(src || '');
const isJpeg = src => /^data:image\/jpe?g/i.test(src || '');
function quality() { // findings about sharpness and legibility: [{lv: 'ok'|'warn'|'bad', t, d}]
  const out = [], A = areas(), names = i => labelText(i) || `${i + 1}`, target = st.dpi, minPpi = Math.min(300, target);
  const shrink = org.s < 1 ? org.s : 1;
  A.forEach((a, i) => {
    const im = img(st.imgs[i]); if (!st.imgs[i] || !ready(im)) return;
    const r = fitRect(imgBox(a, i), im, i);
    if (isVector(st.imgs[i])) { out.push({ lv: 'ok', t: `Panel ${names(i)}: vector (SVG), sharp at any size.` }); return; }
    const ppi = Math.min(r.sw / (r.w / 25.4), r.sh / (r.h / 25.4)), need = Math.ceil(r.w / 25.4 * target);
    const src = `${Math.round(r.sw)} × ${Math.round(r.sh)} px used`;
    if (ppi >= target * 0.97) out.push({ lv: 'ok', t: `Panel ${names(i)}: ${Math.round(ppi)} ppi at print size.`, d: src });
    else if (ppi >= minPpi * 0.97) out.push({ lv: 'warn', t: `Panel ${names(i)}: ${Math.round(ppi)} ppi, below the ${target} dpi you export at.`, d: `${src}. Fine for photos; line art and text inside the plot look best at ${target} ppi: export it at least ${need.toLocaleString('en')} px wide.` });
    else out.push({ lv: 'bad', t: `Panel ${names(i)}: only ${Math.round(ppi)} ppi. It will look blurry in print.`, d: `${src}. Export the plot again at least ${need.toLocaleString('en')} px wide (e.g. ggsave(..., width = ${(r.w / 25.4).toFixed(2)}, units = "in", dpi = ${target})), or make the panel smaller.` });
    if (isJpeg(st.imgs[i])) out.push({ lv: 'warn', t: `Panel ${names(i)} is a JPEG.`, d: 'JPEG compression blurs lines and text around the edges; use PNG, TIFF or SVG for plots.' });
  });
  const txt = [];
  if (hasLab()) txt.push(['Panel labels', st.lsize]);
  if (st.capmode !== 'none') txt.push(['Captions', st.capsize]);
  txt.forEach(([nm, pt]) => { const eff = pt * shrink; if (eff < 5) out.push({ lv: 'bad', t: `${nm}: ${eff.toFixed(1)} pt in print, below the 5 pt minimum most journals accept.`, d: shrink < 1 ? `The page preview reduces the figure to ${Math.round(shrink * 100)}%.` : '' }); else if (eff < 6) out.push({ lv: 'warn', t: `${nm}: ${eff.toFixed(1)} pt in print, readable but small (Nature asks 5–7 pt).` }); else out.push({ lv: 'ok', t: `${nm}: ${eff.toFixed(1)} pt in print.` }); });
  if (shrink < 1) out.push({ lv: 'warn', t: `In this page view the figure is printed at ${Math.round(shrink * 100)}%: text and lines inside your plots shrink too.`, d: 'Make the plots for the final column width, or use "Fit width to one column".' });
  if (st.border !== 'none' && st.bw * shrink < 0.25) out.push({ lv: 'warn', t: `Border ${(st.bw * shrink).toFixed(2)} pt: thinner than 0.25 pt may vanish in print.` });
  A.forEach((_, i) => { if (!st.imgs[i]) return;
    if (st.orig[i]) out.push({ lv: 'warn', t: `Panel ${names(i)}: background removed.`, d: 'Fine for plots and diagrams. Never for micrographs, blots, gels or photos of samples: journals treat it as image manipulation.' });
    if (st.zoom[i] && st.zoom[i].s > 1 && !isVector(st.imgs[i])) out.push({ lv: 'info', t: `Panel ${names(i)}: cropped to ${Math.round(100 / st.zoom[i].s)}% of the original width.`, d: 'Keep the uncropped original; journals may ask for it.' });
    const sb = st.ann[i] && st.ann[i].scale, M = metaOf(i);
    if (sb && sb.on) out.push(sb.fromFile && M && M.um === sb.val ? { lv: 'ok', t: `Panel ${names(i)}: scale bar ${sb.len} µm, calibrated from the file.`, d: M.calSrc } : { lv: 'warn', t: `Panel ${names(i)}: scale bar ${sb.len} µm, calibration entered by hand.`, d: 'Double-check it against the acquisition metadata; a wrong value gives a wrong scale bar.' });
    if (M && M.bits === 16) out.push({ lv: 'info', t: `Panel ${names(i)}: 16-bit TIFF shown with a linear contrast stretch (${M.min} → black, ${M.max} → white), applied to the whole image.`, d: 'Mention it in the figure legend or methods if your journal asks for image-processing details.' });
    if (M && M.pages > 1) out.push({ lv: 'warn', t: `Panel ${names(i)}: the TIFF has ${M.pages} images (channels or slices); only the first is shown.`, d: 'To show a merge or another channel, export it from Fiji first.' }); });
  if (!A.some((_, i) => st.imgs[i])) out.push({ lv: 'warn', t: 'No images yet.' });
  out.push({ lv: 'info', t: 'PDF export: text, borders, backgrounds and SVG plots stay vector (sharp at any zoom); PNG, JPG and TIFF images are embedded at the export resolution.', d: 'Fonts are embedded as Liberation Sans, Serif or Mono, which have the same metrics as Arial, Times New Roman and Courier New.' });
  return out;
}
function renderQC() {
  const q = quality(), bad = q.filter(x => x.lv === 'bad').length, warn = q.filter(x => x.lv === 'warn').length;
  $('qcbadge').className = 'badge qcbtn' + (bad ? ' bad' : warn ? ' warn' : '');
  $('qcbadge').textContent = bad ? `${bad} problem${bad > 1 ? 's' : ''}${warn ? ` · ${warn} warning${warn > 1 ? 's' : ''}` : ''}` : warn ? `${warn} warning${warn > 1 ? 's' : ''}` : 'All sharp';
  $('qclist').innerHTML = q.map(x => `<li class="${x.lv}"><i>${{ ok: '✓', warn: '!', bad: '✕', info: 'i' }[x.lv]}</i><span>${esc(x.t)}${x.d ? `<small>${esc(x.d)}</small>` : ''}</span></li>`).join('');
}
// Colour-vision preview (on screen only)
let vision = 'normal';
function renderVision() { segBtns('vision', [['normal', 'Normal'], ['deut', 'Deuteranopia'], ['prot', 'Protanopia'], ['trit', 'Tritanopia'], ['grey', 'Greyscale']], vision, 'vision'); cv.style.filter = vision === 'normal' ? '' : vision === 'grey' ? 'grayscale(1)' : `url(#cb-${vision})`; }

document.querySelector('.set').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tabbtn) { st.tab = b.dataset.tabbtn; applyTabs(); save(); return; }
  if (b.id === 'moreopts') { st.more = !st.more; applyTabs(); save(); return; }
  if (b.id === 'nextstep') { st.tab = b.dataset.to; applyTabs(); save(); $('aside').scrollIntoView({ block: 'nearest' }); return; }
  if (b.dataset.cs) { st[b.dataset.cs] = !st[b.dataset.cs]; return update(); }
  if (b.dataset.lay) {
    if (b.dataset.lay === 'grid' && st.layout !== 'grid') { const filled = st.imgs.filter(Boolean).length; st.gridN = Math.max(filled, 3); st.gcols = Math.min(st.gridN, st.gridN <= 4 ? st.gridN : Math.ceil(Math.sqrt(st.gridN))); }
    const toFree = b.dataset.lay === 'free' && !isFree();
    if (toFree) st.free = areas().map(a => ({ x: +a.x.toFixed(2), y: +a.y.toFixed(2), w: +a.w.toFixed(2), h: +a.h.toFixed(2) }));
    st.layout = b.dataset.lay; selected = -1; update();
    if (toFree) say('Free layout: panels start where they were. Drag to move them, drag the corner handle to resize.');
    return;
  }
  const key = b.parentElement.dataset.key; if (!key || b.dataset.v == null) return;
  if (key === 'pmode' && b.dataset.v === 'each' && st.pall) { const n = LAYOUTS[st.layout].a.length; for (let i = 0; i < n; i++) if (!st.pbg[i]) st.pbg[i] = st.pall; }
  st[key] = ['w', 'dpi'].includes(key) ? +b.dataset.v : ['grid', 'snap', 'guides'].includes(key) ? b.dataset.v === 'true' : b.dataset.v; update();
});
$('fplace').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.fplace = b.dataset.v; update(); });
$('fitcol').addEventListener('click', () => { const cw = +$('fitcol').dataset.w, J = JOURNALS[st.journal]; st.w = J.widths.length && J.widths[0][1] <= cw ? J.widths[0][1] : cw; update(); say(`Width set to ${st.w} mm; use "Fit to images" to adjust the height.`); });
$('pcols').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.pcols = +b.dataset.v; update(); });
$('page').addEventListener('change', e => { st.page = e.target.value; selected = -1; update(); });
$('dpi').addEventListener('change', e => { st.dpi = +e.target.value; update(); });
$('journal').addEventListener('change', e => { st.journal = e.target.value; const J = JOURNALS[st.journal]; if (J.widths.length) st.w = J.widths[J.widths.length - 1][1]; if (J.maxH && st.h > J.maxH) st.h = Math.floor(J.maxH); update(); });
const num = (id, key, lo, hi) => $(id).addEventListener('change', e => { const v = parseFloat(e.target.value); if (isFinite(v)) st[key] = Math.min(hi, Math.max(lo, v)); update(); });
num('w', 'w', 20, 300); num('h', 'h', 20, 400); num('lsize', 'lsize', 5, 24); num('gap', 'gap', 0, 20); num('capsize', 'capsize', 5, 14); num('pad', 'pad', 0, 20); num('gridn', 'gridN', 1, 48); num('gcols', 'gcols', 1, 12); num('fnsize', 'fnSize', 5, 24);
num('bw', 'bw', 0.25, 6); num('ipad', 'ipad', 0, 10); num('radius', 'radius', 0.5, 30); num('outm', 'outm', 0, 20);
$('auto').addEventListener('click', () => {
  if (isFree()) {
    if (!st.free.length) { say('Add images first.'); return; }
    st.free.forEach((f, i) => fitFreeH(i));
    st.h = Math.round(Math.max(...st.free.map(f => f.y + f.h)) + margin() + figCapH());
    update(); say(`Each panel fitted to its image; height set to ${st.h} mm.`); return;
  }
  const L = LAYOUTS[st.layout], g = st.gap, m = margin(), cw = (st.w - 2 * m - g * (L.c - 1)) / L.c, lab = st.lpos === 'out' && hasLab() ? labH() + 0.6 : 0;
  const rows = Array(L.r).fill(0);
  L.a.forEach(([r, c, rs, cs], i) => {
    if (rs !== 1) return;
    const im = img(st.imgs[i]), w = cs * cw + (cs - 1) * g, ar = st.layout === 'grid' && st.gaspect !== 'auto' ? +st.gaspect : ready(im) ? im.naturalWidth / im.naturalHeight : 4 / 3;
    const pcl = panelCapLines(i, w), cap = pcl.length ? LH(pcl) + 1.2 : 0;
    rows[r] = Math.max(rows[r], w / ar + lab + cap);
  });
  if (st.layout === 'grid') { const mx = Math.max(...rows); rows.fill(mx || cw * 0.75 + lab); } // equal rows: all panels the same size
  rows.forEach((v, r) => { if (!v) rows[r] = cw * 0.75 + lab; });
  st.h = Math.round(rows.reduce((s, v) => s + v, 0) + g * (L.r - 1) + 2 * m + figCapH());
  const mx = JOURNALS[st.journal].maxH; update();
  say(mx && st.h > mx ? `The fitted height (${st.h} mm) exceeds the ${mx} mm maximum: try another layout or a narrower width.` : `Height set to ${st.h} mm so each image fills its panel without white bands.`);
});
$('custom').addEventListener('input', e => { const i = e.target.dataset.ci; if (i == null) return; st.custom[+i] = e.target.value; draw(); save(); });
$('pcaps').addEventListener('input', e => { const i = e.target.dataset.pc; if (i == null) return; st.caps[+i] = e.target.value; draw(); save(); });
$('lfont').addEventListener('change', e => { st.lfont = e.target.value; update(); useFonts(); });
$('fnword').addEventListener('change', e => { st.fnWord = e.target.value; update(); if (st.fnWord === 'custom') $('fncustom').focus(); });
$('fncustom').addEventListener('input', e => { st.fnCustom = e.target.value; $('fnprev').textContent = `Shows as "${fnText()}" followed by the legend text.`; draw(); save(); });
$('fnnum').addEventListener('input', e => { st.fnNum = e.target.value; $('fnprev').textContent = fnText() ? `Shows as "${fnText()}" followed by the legend text.` : ''; draw(); save(); });
$('fnpunct').addEventListener('change', e => { st.fnPunct = e.target.value; update(); });
$('fnfont').addEventListener('change', e => { st.fnFont = e.target.value; update(); useFonts(); });
$('capfont').addEventListener('change', e => { st.capfont = e.target.value; update(); useFonts(); });
$('capcol').addEventListener('input', e => { st.capCol = e.target.value; draw(); save(); });
$('leadcol').addEventListener('input', e => { st.leadCol = e.target.value; draw(); save(); });
$('figcap').addEventListener('input', e => { st.figcap = e.target.value; draw(); save(); });
['pcaps', 'figcap', 'custom', 'fncustom', 'fnnum'].forEach(id => $(id).addEventListener('focusout', () => setTimeout(renderControls, 0)));
function colorPair(pick, hex, key) { // colour picker and hex box kept in step
  $(pick).addEventListener('input', e => { st[key] = e.target.value; $(hex).value = st[key]; $(hex).classList.remove('bad'); draw(); save(); });
  $(hex).addEventListener('input', e => {
    let v = e.target.value.trim(); if (v && v[0] !== '#') v = '#' + v;
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v);
    e.target.classList.toggle('bad', !m);
    if (m) { st[key] = (m[1].length === 3 ? '#' + [...m[1]].map(c => c + c).join('') : v).toLowerCase(); $(pick).value = st[key]; draw(); save(); }
  });
  $(hex).addEventListener('change', () => renderControls());
}
colorPair('bpick', 'bhex', 'bcol'); colorPair('bgpick', 'bghex', 'bg');
function targetColor() { const t = st.ptarget; return t === 'fig' ? st.bg : t === 'all' ? st.pall : t === 'bcol' ? st.bcol : t === 'sel' ? st.pbg[st.psel[0]] : (st.pmode === 'same' ? st.pall : st.pbg[+t]); }
function allPals() {
  const P = { ...PALETTES };
  (st.userpals || []).forEach((u, i) => { const rows = []; for (let j = 0; j < u.cols.length; j += 8) rows.push([j ? '' : 'Colours', u.cols.slice(j, j + 8)]); P['u' + i] = { name: u.name, note: `Your palette · ${u.cols.length} colours.`, groups: [['', rows]] }; });
  return P;
}
const hexes = t => [...new Set((String(t).match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi) || []).map(h => (h.length === 4 ? '#' + [...h.slice(1)].map(c => c + c).join('') : h).toLowerCase()))];
$('pal').addEventListener('change', e => {
  if (e.target.value === '__add') { $('addpal').hidden = false; e.target.value = st.pal; $('upname').focus(); return; }
  st.pal = e.target.value; update();
});
$('upcancel').addEventListener('click', () => { $('addpal').hidden = true; });
$('upfile').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(t => { const h = hexes(t); $('upcols').value = h.join(' '); if (!$('upname').value) $('upname').value = f.name.replace(/\.[^.]+$/, ''); say(h.length ? `${h.length} colours found in ${f.name}.` : `No hex codes found in ${f.name}.`); });
  e.target.value = '';
});
$('upsave').addEventListener('click', () => {
  const cols = hexes($('upcols').value).slice(0, 64);
  if (!cols.length) { say('No hex codes found: write them like #1b9e77.'); return; }
  st.userpals = [...(st.userpals || []), { name: $('upname').value.trim() || `My palette ${(st.userpals || []).length + 1}`, cols }];
  st.pal = 'u' + (st.userpals.length - 1); $('upname').value = ''; $('upcols').value = ''; $('addpal').hidden = true;
  update(); say(`Palette added with ${cols.length} colours.`);
});
$('palnote').addEventListener('click', e => {
  if (e.target.id !== 'delpal') return; e.preventDefault();
  const i = +st.pal.slice(1), gone = st.userpals[i];
  st.userpals = st.userpals.filter((_, j) => j !== i); st.pal = 'none'; update(); say(`Palette "${gone.name}" deleted.`);
  undoBtn(() => { st.userpals.splice(i, 0, gone); st.pal = 'u' + i; update(); say('Palette restored.'); });
});
$('ptarget').addEventListener('change', e => { st.ptarget = e.target.value; renderControls(); save(); });
$('swatches').addEventListener('click', e => {
  const c = e.target.closest('button')?.dataset.sw; if (!c) return; const t = st.ptarget;
  if (t === 'fig') st.bg = c; else if (t === 'all') { st.pmode = 'same'; st.pall = c; } else if (t === 'sel') st.psel.forEach(i => { st.pbg[i] = c; }); else if (t === 'bcol') { st.bcol = c; if (st.border === 'none') st.border = 'solid'; } else { st.pmode = 'each'; st.pbg[+t] = c; }
  update(); say(`${c} applied to ${$('ptarget').selectedOptions[0].textContent.replace('Apply to: ', '')}.`);
});
$('pbgs').addEventListener('input', e => { if (e.target.dataset.psc) { st.psel.forEach(i => { st.pbg[i] = e.target.value; }); draw(); save(); return; } if (e.target.dataset.pall) { st.pall = e.target.value; draw(); save(); return; } const i = e.target.dataset.pb; if (i == null) return; st.pbg[+i] = e.target.value; draw(); save(); });
$('pbgs').addEventListener('change', e => { if (e.target.dataset.pb != null || e.target.dataset.pall || e.target.dataset.psc) renderControls(); });
$('pbgs').addEventListener('click', e => {
  const bt = e.target.closest('button'); if (!bt) return; const n = LAYOUTS[st.layout].a.length;
  if (bt.dataset.ps != null) { e.preventDefault(); const i = +bt.dataset.ps; st.psel = st.psel.includes(i) ? st.psel.filter(x => x !== i) : [...st.psel, i].sort((a, b) => a - b); st.ptarget = st.psel.length ? 'sel' : 'fig'; return update(); }
  if (bt.dataset.psa) { st.psel = st.psel.length === n ? [] : Array.from({ length: n }, (_, i) => i); st.ptarget = st.psel.length ? 'sel' : 'fig'; return update(); }
  if (bt.dataset.psx) { st.psel.forEach(i => { st.pbg[i] = null; }); return update(); }
});
$('pbgs').addEventListener('click', e => { if (e.target.closest('button')?.dataset.pallx) { st.pall = null; return update(); } const i = e.target.closest('button')?.dataset.pbx; if (i == null) return; st.pbg[+i] = null; update(); });
// Real PNG size at the chosen resolution, computed after the settings stop changing
let sizeT = null, sizeKey = '';
function sizeCheck() {
  const key = JSON.stringify([st.w, st.h, st.dpi, st.layout, st.lstyle, st.lsize, st.lpos, st.gap, st.fit, st.shape, st.radius, st.outm, st.border, st.bscope, st.bw, st.bcol, st.ipad, st.pad, st.bg, st.pbg, st.pmode, st.pall, st.custom, st.capmode, st.capsize, st.leadB, st.leadI, st.capB, st.capI, st.leadCol, st.capCol, st.capfont, st.fnWord, st.fnCustom, st.fnNum, st.fnPunct, st.fnFont, st.fnSize, st.lfont, st.labB, st.labI, st.caps, st.figcap, st.imgs.map(x => x ? x.length : 0)]);
  if (key === sizeKey) return; sizeKey = key;
  $('fsize').textContent = `PNG at ${st.dpi} dpi: calculating…`;
  clearTimeout(sizeT);
  sizeT = setTimeout(() => {
    try {
      const c = renderFull();
      c.toBlob(b => { if (key !== sizeKey) return; $('fsize').textContent = b ? `PNG at ${st.dpi} dpi: ${Math.round((b.size + 21) / 1024).toLocaleString('en')} KB · PDF slightly larger · TIFF is uncompressed, size shown above.` : ''; }, 'image/png');
    } catch (e) { $('fsize').textContent = 'Too large to measure the PNG here.'; }
  }, 700);
}

// ---- Panels: click to select, drag to swap, drop files ----
let target = -1;
const hit = e => { const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) / k - org.x) / org.s, y = ((e.clientY - r.top) / k - org.y) / org.s; const A = areas(); for (let i = A.length - 1; i >= 0; i--) { const a = A[i]; if (x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h) return i; } return -1; };
const mm = e => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / k - org.x) / org.s, y: ((e.clientY - r.top) / k - org.y) / org.s }; };
function edgeAt(p) { // a border line under the pointer: the figure frame or an image frame, and which side
  if (st.border === 'none') return null;
  const tol = 7 / (k * org.s), near = (r) => {
    const inX = p.x > r.x - tol && p.x < r.x + r.w + tol, inY = p.y > r.y - tol && p.y < r.y + r.h + tol;
    if (inY && Math.abs(p.x - r.x) < tol) return 'l'; if (inY && Math.abs(p.x - (r.x + r.w)) < tol) return 'r';
    if (inX && Math.abs(p.y - r.y) < tol) return 't'; if (inX && Math.abs(p.y - (r.y + r.h)) < tol) return 'b'; return null; };
  if (st.bscope !== 'all') for (const [i, a] of areas().entries()) { const im = img(st.imgs[i]); if (!ready(im)) continue; const r = fitRect(imgBox(a, i), im, i), f = imgFrame(r), side = near(f); if (side) return { kind: 'img', side, r }; }
  if (outer()) { const o = st.outm, side = near({ x: o, y: o, w: st.w - 2 * o, h: st.h - 2 * o }); if (side) return { kind: 'fig', side }; }
  return null;
}
function snapAxis(vals, targets, tol) { // best shift that brings one of vals onto a target
  let best = null;
  vals.forEach(v => targets.forEach(t => { const d = t.at - v; if (Math.abs(d) <= tol && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, t }; }));
  return best;
}
function snapBox(i, box, mode) { // mode 'move' or 'resize'; adjusts box in place and sets the guides to draw
  guides = []; const tol = 6 / (k * org.s), m = margin(), A = areas(), others = A.filter((_, j) => j !== i), tx = [], ty = [];
  if (st.guides) {
    [m, st.w / 2, st.w - m].forEach(at => tx.push({ at })); [m, (st.h - figCapH()) / 2, st.h - m - figCapH()].forEach(at => ty.push({ at }));
    others.forEach(o => { [o.x, o.x + o.w / 2, o.x + o.w].forEach(at => tx.push({ at, o })); [o.y, o.y + o.h / 2, o.y + o.h].forEach(at => ty.push({ at, o })); });
  }
  const vx = mode === 'move' ? [box.x, box.x + box.w / 2, box.x + box.w] : [box.x + box.w];
  const vy = mode === 'move' ? [box.y, box.y + box.h / 2, box.y + box.h] : [box.y + box.h];
  let sx = snapAxis(vx, tx, tol), sy = snapAxis(vy, ty, tol);
  if (st.snap && st.grid) { // the grid catches what the guides did not
    if (!sx) { const v = vx[0], g = Math.round(v / GSTEP) * GSTEP; if (Math.abs(g - v) <= tol * 1.5) sx = { d: g - v }; }
    if (!sy) { const v = vy[0], g = Math.round(v / GSTEP) * GSTEP; if (Math.abs(g - v) <= tol * 1.5) sy = { d: g - v }; }
  }
  if (sx) { if (mode === 'move') box.x += sx.d; else box.w += sx.d; }
  if (sy) { if (mode === 'move') box.y += sy.d; else box.h += sy.d; }
  if (sx?.t) { const o = sx.t.o; guides.push({ v: true, at: sx.t.at, from: o ? Math.min(o.y, box.y) - 2 : 0, to: o ? Math.max(o.y + o.h, box.y + box.h) + 2 : st.h }); }
  if (sy?.t) { const o = sy.t.o; guides.push({ v: false, at: sy.t.at, from: o ? Math.min(o.x, box.x) - 2 : 0, to: o ? Math.max(o.x + o.w, box.x + box.w) + 2 : st.w }); }
}
let loupeOn = false, full = null; // full: {key, c, dpi}, the figure rendered at print resolution for the loupe
function fullRender() {
  const key = stateKey(st); if (full && full.key === key) return full;
  const dpi = Math.min(st.dpi, 600), kk = dpi / 25.4, c = document.createElement('canvas');
  c.width = Math.round(st.w * kk); c.height = Math.round(st.h * kk); paint(c.getContext('2d'), kk, false);
  return (full = { key, c, dpi });
}
function showLoupe(e) {
  const L = $('loupe'), p = mm(e);
  if (p.x < 0 || p.y < 0 || p.x > st.w || p.y > st.h) { L.style.display = 'none'; return; }
  const F = fullRender(), kk = F.dpi / 25.4, lc = $('lc'), dpr = window.devicePixelRatio || 1, size = 240 * dpr;
  lc.width = size; lc.height = size; const ctx = lc.getContext('2d'); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size);
  ctx.drawImage(F.c, p.x * kk - size / 2, p.y * kk - size / 2, size, size, 0, 0, size, size);
  L.style.filter = cv.style.filter; L.style.display = 'block';
  L.style.left = Math.min(window.innerWidth - 250, e.clientX + 24) + 'px'; L.style.top = Math.max(8, e.clientY - 260) + 'px';
  $('lcap').textContent = `1 : 1 at ${F.dpi} dpi`;
}
let fdrag = null, zdrag = null; // free layout: {i, mode: 'move'|'resize', start, box0}
let drag = null, ghost = null; // ghost: {from, over, x, y, swap} while a panel is being dragged
let down = -1, moved = false, sx = 0, sy = 0;
function reorder(from, to, swap) { // move a panel's image, caption and background together; others shift (or swap)
  const n = LAYOUTS[st.layout].a.length;
  [st.imgs, st.caps, st.pbg, st.gfront, st.orig, st.zoom, st.ann, st.bgok, ...(isFree() ? [st.free] : [])].forEach(a => {
    while (a.length < n) a.push(null);
    if (swap) [a[from], a[to]] = [a[to], a[from]]; else a.splice(to, 0, a.splice(from, 1)[0]);
  });
}
let guides = []; // alignment lines shown while moving a free panel: {v, at, from, to}
function overlay(ctx, kk) { // preview-only helpers: grid, smart guides, free-layout handles
  ctx.save();
  if (isFree()) {
    areas().forEach((a, i) => {
      const on = i === selected || multi.has(i); ctx.strokeStyle = on ? '#2a7f62' : 'rgba(29,78,137,.35)'; ctx.lineWidth = on ? 2 : 1; ctx.setLineDash(on ? [] : [3, 3]);
      ctx.strokeRect(a.x * kk + .5, a.y * kk + .5, a.w * kk - 1, a.h * kk - 1); ctx.setLineDash([]);
      const hs = 9; ctx.fillStyle = '#fff'; ctx.strokeStyle = on ? '#2a7f62' : '#1d4e89'; ctx.lineWidth = 1.5;
      ctx.fillRect((a.x + a.w) * kk - hs, (a.y + a.h) * kk - hs, hs, hs); ctx.strokeRect((a.x + a.w) * kk - hs + .5, (a.y + a.h) * kk - hs + .5, hs - 1, hs - 1);
    });
  }
  ctx.strokeStyle = '#d6336c'; ctx.lineWidth = 1.2; ctx.setLineDash([5, 3]);
  guides.forEach(g => { ctx.beginPath(); if (g.v) { ctx.moveTo(g.at * kk, g.from * kk); ctx.lineTo(g.at * kk, g.to * kk); } else { ctx.moveTo(g.from * kk, g.at * kk); ctx.lineTo(g.to * kk, g.at * kk); } ctx.stroke(); });
  ctx.restore();
  dragOverlay(ctx, kk);
  dropOverlay(ctx, kk);
}
function dragOverlay(ctx, kk) { // drawn on the preview only, never exported
  if (!ghost) return; const A = areas(), f = A[ghost.from];
  ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.fillRect(f.x * kk, f.y * kk, f.w * kk, f.h * kk);
  if (ghost.over >= 0 && ghost.over !== ghost.from) { const o = A[ghost.over]; ctx.strokeStyle = '#2a7f62'; ctx.lineWidth = 3; ctx.setLineDash([8, 5]); ctx.strokeRect(o.x * kk + 1.5, o.y * kk + 1.5, o.w * kk - 3, o.h * kk - 3); ctx.setLineDash([]); }
  const im = img(st.imgs[ghost.from]);
  if (ready(im)) { const w = Math.min(f.w * 0.45, 60), h = w * im.naturalHeight / im.naturalWidth; ctx.globalAlpha = 0.8; ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 12; ctx.drawImage(im, (ghost.x - w / 2) * kk, (ghost.y - h / 2) * kk, w * kk, h * kk); }
  ctx.restore();
}
cv.addEventListener('pointerdown', e => {
  $('hovui').hidden = true; hovI = -1;
  if (annE && annDown(e)) { e.stopImmediatePropagation(); cv.setPointerCapture(e.pointerId); down = -1; return; }
  if (bgE && bgE.picking) { e.stopImmediatePropagation(); pickBg(e); down = -1; return; }
  const ed = edgeAt(mm(e));
  if (ed) { drag = ed; cv.setPointerCapture(e.pointerId); down = -1; return; }
  down = hit(e); moved = false; sx = e.clientX; sy = e.clientY;
  if (down >= 0) cv.setPointerCapture(e.pointerId);
  if (zoomE && down === zoomE.i) { const a = areas()[down], im = img(st.imgs[down]); if (ready(im)) { zdrag = { p: mm(e), z: { ...st.zoom[down] }, r: fitRect(imgBox(a, down), im, down), nat: [im.naturalWidth, im.naturalHeight] }; cv.style.cursor = 'grabbing'; } down = -1; return; }
  if (isFree() && down >= 0 && e.shiftKey && selected >= 0) { if (down !== selected) { multi.has(down) ? multi.delete(down) : multi.add(down); } renderSel(); draw(); down = -1; return; }
  if (isFree() && down >= 0 && !multi.has(down) && down !== selected) multi.clear();
  if (isFree() && down >= 0) {
    const p = mm(e), a = areas()[down], hs = 12 / (k * org.s);
    fdrag = { i: down, mode: p.x > a.x + a.w - hs && p.y > a.y + a.h - hs ? 'resize' : 'move', start: p, box0: { ...st.free[down] } };
    if (selected !== down) { selected = down; renderSel(); draw(); }
  }
});
cv.addEventListener('pointerleave', () => { hideHoverSoon(); $('loupe').style.display = 'none'; if (rulerAt) { rulerAt = null; drawRulers(); } });
cv.addEventListener('pointermove', e => {
  const p = mm(e);
  if (annE && annDrag) { annMove(e); return; }
  if (zdrag) { const z = st.zoom[zoomE.i], r = zdrag.r; z.x = Math.min(1, Math.max(0, zdrag.z.x - (p.x - zdrag.p.x) / r.w * r.sw / zdrag.nat[0])); z.y = Math.min(1, Math.max(0, zdrag.z.y - (p.y - zdrag.p.y) / r.h * r.sh / zdrag.nat[1])); draw(); return; }
  if (loupeOn && !fdrag && down < 0 && !drag) { showLoupe(e); }
  if (st.rulers) { rulerAt = p; drawRulers(); }
  if (drag) {
    if (drag.kind === 'fig') { const d = { l: p.x, r: st.w - p.x, t: p.y, b: st.h - p.y }[drag.side]; st.outm = Math.round(Math.min(Math.max(d, 0), Math.min(st.w, st.h) / 4) * 4) / 4; }
    else { const r = drag.r, d = { l: r.x - p.x, r: p.x - (r.x + r.w), t: r.y - p.y, b: p.y - (r.y + r.h) }[drag.side]; st.ipad = Math.round(Math.min(Math.max(d, 0), 10) * 4) / 4; }
    $('outm').value = st.outm; $('ipad').value = st.ipad; draw(); return;
  }
  if (fdrag) {
    if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) < 3) return; moved = true;
    const b0 = fdrag.box0, box = { x: b0.x, y: b0.y, w: b0.w, h: b0.h }, dx = p.x - fdrag.start.x, dy = p.y - fdrag.start.y;
    if (fdrag.mode === 'move') { box.x = b0.x + dx; box.y = b0.y + dy; snapBox(fdrag.i, box, 'move'); }
    else {
      box.w = Math.max(8, b0.w + dx); box.h = Math.max(8, b0.h + dy);
      const im = img(st.imgs[fdrag.i]), keep = ready(im) && !e.shiftKey; // keep the picture's shape unless Shift is held
      if (keep) box.h = (box.w - ipadH()) * im.naturalHeight / im.naturalWidth + extraH(fdrag.i, box.w);
      snapBox(fdrag.i, box, 'resize');
      if (keep) box.h = (box.w - ipadH()) * im.naturalHeight / im.naturalWidth + extraH(fdrag.i, box.w);
    }
    Object.assign(st.free[fdrag.i], { x: +box.x.toFixed(2), y: +box.y.toFixed(2), w: +box.w.toFixed(2), h: +box.h.toFixed(2) });
    cv.style.cursor = fdrag.mode === 'move' ? 'move' : 'nwse-resize'; renderSel(); draw(); return;
  }
  if (down >= 0 && (moved || Math.hypot(e.clientX - sx, e.clientY - sy) > 8)) {
    if (!st.imgs[down]) return; moved = true; cv.style.cursor = 'grabbing';
    ghost = { from: down, over: hit(e), x: p.x, y: p.y }; draw(); return;
  }
  if (down < 0) { // keep the bubbles while the pointer travels from the panel to them
    let hv = hit(e);
    if (hv < 0 && hovI >= 0) { const a = areas()[hovI], pad = 30 / (k * org.s); if (a && p.x > a.x - pad && p.x < a.x + a.w + pad && p.y > a.y - pad && p.y < a.y + a.h + pad) hv = hovI; }
    if (hv < 0) hideHoverSoon(); else { clearTimeout(hovT); showHover(hv); }
  }
  if (down < 0) {
    const ed = edgeAt(p); let c = ed ? (ed.side === 'l' || ed.side === 'r' ? 'ew-resize' : 'ns-resize') : '';
    if (!c && isFree()) { const i = hit(e); if (i >= 0) { const a = areas()[i], hs = 12 / (k * org.s); c = p.x > a.x + a.w - hs && p.y > a.y + a.h - hs ? 'nwse-resize' : 'move'; } }
    cv.style.cursor = c;
  }
});
cv.addEventListener('pointercancel', () => { ghost = null; fdrag = null; guides = []; down = -1; draw(); });
cv.addEventListener('pointerup', e => {
  if (annE && annDrag) { annUp(); return; }
  if (zdrag) { zdrag = null; cv.style.cursor = 'grab'; save(); return; }
  if (drag) { drag = null; update(); say(`Border spacing: ${st.outm} mm around the figure frame, ${st.ipad} mm around each image.`); return; }
  if (fdrag) {
    const wasMoved = moved; fdrag = null; guides = []; cv.style.cursor = ''; down = -1;
    if (wasMoved) update(); else { if (!st.imgs[selected]) { target = selected; $('file').click(); } draw(); }
    return;
  }
  cv.style.cursor = ''; const up = hit(e);
  const wasGhost = !!ghost; ghost = null;
  if (down >= 0 && moved && up >= 0 && up !== down) {
    const swap = e.altKey; reorder(down, up, swap);
    selected = up; update(); say(swap ? `Panels ${labelText(down) || down + 1} and ${labelText(up) || up + 1} swapped.` : `Image moved to panel ${labelText(up) || up + 1}; the others shifted along. Hold Alt while dropping to swap two panels instead.`);
  } else if (wasGhost) draw(); else if (down >= 0 && !moved) { if (!st.imgs[down]) { target = down; $('file').click(); } selected = down; renderSel(); draw(); }
  down = -1;
});
$('sel').addEventListener('click', e => {
  const id = e.target.closest('button')?.id || '';
  if (e.target.closest('#annb')) { openAnn(selected); return; }
  if (e.target.closest('#zoomb')) { openZoom(selected); return; }
  const al = e.target.closest('[data-al]'); if (al) { alignPanels(al.dataset.al); return; }
  if (e.target.closest('#bgr')) { if (bgE) closeBgEdit(false); openBgEdit(selected); return; }
  if (id === 'mvl' || id === 'mvr') { const to = selected + (id === 'mvl' ? -1 : 1); reorder(selected, to, false); selected = to; update(); say(`Moved to panel ${labelText(to) || to + 1}.`); }
  if (id === 'rep') { target = selected; $('file').click(); }
  if (id === 'rem') { const gone = st.imgs[selected], i = selected; st.imgs[selected] = null; update(); say('Image removed.'); undoBtn(() => { st.imgs[i] = gone; update(); say('Image restored.'); }); }
  if (id === 'delp') { const i = selected, keep = [st.imgs[i], st.caps[i], st.pbg[i], st.free[i]]; [st.imgs, st.caps, st.pbg, st.free].forEach(a => a.splice(i, 1)); selected = -1; update(); say('Panel deleted.'); undoBtn(() => { [st.imgs, st.caps, st.pbg, st.free].forEach((a, j) => a.splice(i, 0, keep[j])); update(); say('Panel restored.'); }); }
  if (e.target.closest('#gfr')) { st.gfront[selected] = !st.gfront[selected]; if (!st.grid) st.grid = true; update(); say(st.gfront[selected] ? 'Grid drawn over this panel.' : 'Grid behind this panel.'); }
  if (id === 'splitc') { splitCell(selected); return; }
  if (e.target.closest('#selmore')) { selMore = !selMore; renderSel(); return; }
  if (id === 'desel') { selected = -1; renderSel(); draw(); }
});
const isTiffFile = f => /\.tiff?$/i.test(f.name) || f.type === 'image/tiff';
function loadUTIF() {
  if (window.UTIF) return Promise.resolve(window.UTIF);
  const add = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  return add('vendor/pako_inflate.min.js').then(() => add('vendor/UTIF.js')).then(() => window.UTIF);
}
const srcKey = s => { let hsh = 5381; const step = Math.max(1, Math.floor(s.length / 4000)); for (let q = 0; q < s.length; q += step) hsh = (hsh * 33 + s.charCodeAt(q)) >>> 0; return s.length.toString(36) + '-' + hsh.toString(36); };
const metaOf = i => { const s2 = st.orig[i] || st.imgs[i]; return s2 ? st.imeta[srcKey(s2)] : null; };
async function decodeTiff(file) { // TIFF (8 or 16 bit, grey or RGB) → PNG data URL + what was done to show it
  const U = await loadUTIF(), buf = await file.arrayBuffer(), ifds = U.decode(buf); if (!ifds.length) throw new Error('empty');
  const f0 = ifds[0]; U.decodeImage(buf, f0, ifds);
  const W = f0.width, H = f0.height, bits = (f0.t258 || [8])[0], spp = (f0.t277 || [1])[0], le = new Uint8Array(buf, 0, 2)[0] === 0x49;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d'), out = ctx.createImageData(W, H), o = out.data;
  const info = { bits, pages: ifds.length, w: W, h: H };
  if (bits === 16) {
    const dv = new DataView(f0.data.buffer, f0.data.byteOffset, f0.data.byteLength), n = W * H * spp; let mn = 65535, mx = 0;
    const v = new Uint16Array(n); for (let q = 0; q < n; q++) { const x = dv.getUint16(q * 2, le); v[q] = x; if (x < mn) mn = x; if (x > mx) mx = x; }
    const sc = mx > mn ? 255 / (mx - mn) : 0; // linear, whole image, no clipping: the only adjustment, reported in the quality check
    for (let p2 = 0; p2 < W * H; p2++) { for (let ch = 0; ch < 3; ch++) o[p2 * 4 + ch] = Math.round((v[p2 * spp + (spp >= 3 ? ch : 0)] - mn) * sc); o[p2 * 4 + 3] = 255; }
    info.min = mn; info.max = mx;
  } else { const rgba = U.toRGBA8(f0); o.set(rgba.subarray(0, o.length)); }
  ctx.putImageData(out, 0, 0);
  const desc = String((f0.t270 || [''])[0] || ''), xres = (f0.t282 || [0])[0], unitTag = (f0.t296 || [2])[0];
  let um = null, src2 = null;
  const ome = /PhysicalSizeX="([\d.eE+-]+)"(?:[^>]*?PhysicalSizeXUnit="([^"]+)")?/.exec(desc);
  if (ome) { um = parseFloat(ome[1]) * ({ nm: 1e-3, mm: 1e3 }[ome[2]] || 1); src2 = 'OME-TIFF metadata'; }
  else if (/ImageJ=/.test(desc) && xres > 0) { const u = (/unit=([^\n]+)/.exec(desc) || [])[1] || ''; const f = /^(micron|µm|um|\\u00B5m)$/i.test(u.trim()) ? 1 : /^nm$/i.test(u.trim()) ? 1e-3 : /^mm$/i.test(u.trim()) ? 1e3 : null; if (f != null) { um = f / xres; src2 = 'ImageJ metadata'; } }
  else if (unitTag === 3 && xres > 0) { um = 1e4 / xres; src2 = 'TIFF resolution tags (cm)'; }
  if (um && isFinite(um) && um > 0) { info.um = +um.toPrecision(6); info.calSrc = src2; }
  return { src: c.toDataURL('image/png'), info };
}
function readNamed(files) { // [{src, name}]
  const list = [...files].filter(f => f.type.startsWith('image/') || isTiffFile(f));
  return Promise.all(list.map(f => isTiffFile(f)
    ? decodeTiff(f).then(r => { st.imeta[srcKey(r.src)] = r.info; return { src: r.src, name: f.name }; }).catch(() => { say(`${f.name} could not be read: open it in Fiji and save it as TIFF or PNG.`); return null; })
    : new Promise(res => { const r = new FileReader(); r.onload = () => res({ src: r.result, name: f.name }); r.onerror = () => res(null); r.readAsDataURL(f); }))).then(l => l.filter(Boolean).sort((x, y) => x.name.localeCompare(y.name, undefined, { numeric: true })));
}
function readFiles(files) {
  return Promise.all([...files].filter(f => f.type.startsWith('image/')).map(f => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(null); r.readAsDataURL(f); }))).then(l => l.filter(Boolean));
}
// ---- Image tray (library) ----
let libSeq = 0;
function addLib(items) { // items: [{src, name}]; returns the srcs, duplicates skipped
  items.forEach(it => { if (!st.lib.some(l => l.src === it.src)) st.lib.push({ id: 'i' + Date.now().toString(36) + (libSeq++), name: it.name || 'image', src: it.src }); });
  return items.map(it => it.src);
}
const usedAt = src => { for (let i = 0; i < st.imgs.length; i++) if (st.imgs[i] === src || st.orig[i] === src) return i; return -1; };
function renderTray() {
  const T = $('thumbs'); if (!T) return;
  T.innerHTML = st.lib.map(l => { const i = usedAt(l.src); return `<div class="th" draggable="true" tabindex="0" role="button" data-lib="${l.id}" aria-pressed="${i >= 0}" title="${esc(l.name)}${i >= 0 ? ' · in panel ' + esc(labelText(i) || i + 1) : ' · not in the figure'}"><img src="${l.src}" alt="">${i >= 0 ? `<b class="tag">${esc(labelText(i) || i + 1)}</b>` : ''}<span>${esc(l.name)}</span><button class="x" data-libdel="${l.id}" aria-label="Remove ${esc(l.name)} from the tray">×</button></div>`; }).join('');
  $('trayhint').textContent = st.lib.length ? `${st.lib.length} image${st.lib.length > 1 ? 's' : ''} · green = in the figure. Click to add or take out; drag onto a panel.` : 'Drop images here to keep them at hand, or straight onto the figure.';
}
$('thumbs').addEventListener('click', e => {
  const del = e.target.closest('[data-libdel]');
  if (del) { const id = del.dataset.libdel, k2 = st.lib.findIndex(l => l.id === id), item = st.lib[k2]; st.lib.splice(k2, 1); update(); say(`"${item.name}" removed from the tray (the figure keeps it).`); undoBtn(() => { st.lib.splice(k2, 0, item); update(); }); return; }
  const th = e.target.closest('[data-lib]'); if (!th) return; toggleLib(th.dataset.lib);
});
$('thumbs').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.lib) { e.preventDefault(); toggleLib(e.target.dataset.lib); } });
function toggleLib(id) {
  const l = st.lib.find(x => x.id === id); if (!l) return; const i = usedAt(l.src);
  if (i >= 0) { st.imgs[i] = null; st.orig[i] = null; if (st.zoom) st.zoom[i] = null; update(); say(`"${l.name}" taken out of panel ${labelText(i) || i + 1}; it stays in the tray.`); }
  else place([l.src], -1);
}
$('thumbs').addEventListener('dragstart', e => { const th = e.target.closest('[data-lib]'); if (!th) return; e.dataTransfer.setData('application/x-panelpress', th.dataset.lib); e.dataTransfer.effectAllowed = 'copyMove'; $('drop').classList.add('on'); });
$('thumbs').addEventListener('dragend', () => { $('drop').classList.remove('on'); dropHint = null; draw(); });
// ---- Dropping on the figure: edges make room, centre replaces ----
let dropHint = null; // {i, zone: 'fill'|'replace'|'l'|'r'|'t'|'b'|'new', p}
function dropZone(e) {
  const p = mm(e), i = hit(e);
  if (i < 0) return isFree() && p.x >= 0 && p.y >= 0 && p.x <= st.w && p.y <= st.h ? { i: -1, zone: 'new', p } : null;
  if (!st.imgs[i]) return { i, zone: 'fill' };
  const a = areas()[i], fx = (p.x - a.x) / a.w, fy = (p.y - a.y) / a.h, d = { l: fx, r: 1 - fx, t: fy, b: 1 - fy };
  const side = Object.keys(d).reduce((m2, s2) => d[s2] < d[m2] ? s2 : m2, 'l');
  return { i, zone: d[side] < 0.3 ? side : 'replace' };
}
const ARRS = () => [st.imgs, st.caps, st.pbg, st.gfront, st.orig, st.zoom, st.ann, st.bgok];
// ---- Editing a grid layout by hand: add a panel below, expand into a neighbour, split back ----
const gridLike = () => !isFree() && LAYOUTS[st.layout] && LAYOUTS[st.layout].a.length > 0;
function toCustom() {
  if (st.layout === 'custom') return; const L = LAYOUTS[st.layout];
  st.gc = L.c; st.gr = L.r; st.cells = L.a.map(x => [...x]); st.layout = 'custom';
}
function normalizeCells() { // reading order, empty rows dropped, panel data follows its cell
  const n = st.cells.length; ARRS().forEach(a => { while (a.length < n) a.push(null); });
  const used = new Set(); st.cells.forEach(([r, , rs]) => { for (let q = r; q < r + rs; q++) used.add(q); });
  const keep = [...Array(st.gr).keys()].filter(q => used.has(q)), map = new Map(keep.map((q, i) => [q, i]));
  st.cells = st.cells.map(([r, c2, rs, cs]) => { const r0 = map.get(r); let rs2 = 0; for (let q = r; q < r + rs; q++) if (map.has(q)) rs2++; return [r0, c2, rs2, cs]; });
  st.gr = keep.length;
  const perm = st.cells.map((_, i) => i).sort((a, b) => st.cells[a][0] - st.cells[b][0] || st.cells[a][1] - st.cells[b][1]);
  st.cells = perm.map(i => st.cells[i]);
  ARRS().forEach(a => { const copy = a.slice(); perm.forEach((from, to) => { a[to] = copy[from] ?? null; }); a.length = Math.max(a.length, perm.length); });
  return perm;
}
function cellRowH() { const m = margin(); return (st.h - 2 * m - figCapH() - st.gap * (st.gr - 1)) / st.gr; }
function addBelow(i, full) {
  toCustom(); const rowH = cellRowH(), [r, c2, rs, cs] = st.cells[i], at = r + rs;
  st.cells = st.cells.map(([R, C, RS, CS]) => R >= at ? [R + 1, C, RS, CS] : [R, C, RS, CS]);
  st.gr += 1; st.cells.push([at, full ? 0 : c2, 1, full ? st.gc : cs]);
  ARRS().forEach(a => { while (a.length < st.cells.length - 1) a.push(null); a.splice(st.cells.length - 1, 0, null); });
  const newIdx = st.cells.length - 1; const perm = normalizeCells();
  st.h = Math.round(st.h + rowH + st.gap); selected = perm.indexOf(newIdx);
  update(); say(`New ${full ? 'full-width ' : ''}panel ${labelText(selected) || selected + 1} added below; the figure grew to ${st.h} mm. Drop an image on it.`);
}
function expandTarget(i, dir) { // the rectangle panel i would cover, or why it cannot
  const [r, c2, rs, cs] = LAYOUTS[st.layout].a[i], L = LAYOUTS[st.layout];
  const u = { up: [r - 1, c2, rs + 1, cs], down: [r, c2, rs + 1, cs], left: [r, c2 - 1, rs, cs + 1], right: [r, c2, rs, cs + 1] }[dir];
  if (u[0] < 0 || u[1] < 0 || u[0] + u[2] > L.r || u[1] + u[3] > L.c) return null;
  const inside = [], A = L.a;
  for (let q = 0; q < A.length; q++) { if (q === i) continue; const [R, C, RS, CS] = A[q];
    const overlap = R < u[0] + u[2] && R + RS > u[0] && C < u[1] + u[3] && C + CS > u[1]; if (!overlap) continue;
    const within = R >= u[0] && R + RS <= u[0] + u[2] && C >= u[1] && C + CS <= u[1] + u[3]; if (!within) return null; inside.push(q); }
  return { u, inside };
}
function expandPanel(i, dir) {
  const T = expandTarget(i, dir); if (!T) return; toCustom();
  const gone = T.inside.map(q => ({ q, src: st.imgs[q], name: `panel ${labelText(q) || q + 1}` }));
  gone.forEach(g => { if (g.src) addLib([{ src: g.src, name: g.name }]); });
  st.cells[i] = T.u; const drop = new Set(T.inside);
  const keepIdx = st.cells.map((_, q) => q).filter(q => !drop.has(q));
  const nBefore = st.cells.length; st.cells = keepIdx.map(q => st.cells[q]); ARRS().forEach(a => { const copy = a.slice(); a.length = 0; keepIdx.forEach(q => a.push(copy[q] ?? null)); copy.slice(nBefore).forEach(v => a.push(v)); });
  const perm = normalizeCells(); selected = perm.indexOf(keepIdx.indexOf(i));
  update(); say(`Panel expanded${gone.some(g => g.src) ? '; the image it covered is in the tray' : ''}. Use ⋯ › Split to undo, or Ctrl+Z.`);
}
function deletePanel(i) {
  if (LAYOUTS[st.layout].a.length <= 1) { say('A figure needs at least one panel.'); return; }
  toCustom(); const src = st.imgs[i], name = `panel ${labelText(i) || i + 1}`;
  if (src) addLib([{ src, name }]);
  const nBefore = st.cells.length; st.cells.splice(i, 1);
  ARRS().forEach(a => { while (a.length < nBefore) a.push(null); a.splice(i, 1); });
  normalizeCells(); selected = -1; update();
  say(`Panel deleted${src ? '; its image is in the tray' : ''}.`); undoBtn(() => travel(-1));
}
function shrinkPanel(i, side) { // give back one row or column on that side; the freed strip becomes an empty panel
  toCustom(); const [r, c2, rs, cs] = st.cells[i];
  if ((side === 'up' || side === 'down') && rs < 2) return; if ((side === 'left' || side === 'right') && cs < 2) return;
  let keep, free;
  if (side === 'up') { keep = [r + 1, c2, rs - 1, cs]; free = [r, c2, 1, cs]; }
  if (side === 'down') { keep = [r, c2, rs - 1, cs]; free = [r + rs - 1, c2, 1, cs]; }
  if (side === 'left') { keep = [r, c2 + 1, rs, cs - 1]; free = [r, c2, rs, 1]; }
  if (side === 'right') { keep = [r, c2, rs, cs - 1]; free = [r, c2 + cs - 1, rs, 1]; }
  st.cells[i] = keep; st.cells.push(free);
  ARRS().forEach(a => { while (a.length < st.cells.length - 1) a.push(null); a.splice(st.cells.length - 1, 0, null); });
  const perm = normalizeCells(); selected = perm.indexOf(i); update(); say('Panel made smaller; the freed space is a new empty panel.');
}
function splitCell(i) {
  toCustom(); const [r, c2, rs, cs] = st.cells[i]; if (rs === 1 && cs === 1) return;
  st.cells[i] = [r, c2, 1, 1];
  for (let R = r; R < r + rs; R++) for (let C = c2; C < c2 + cs; C++) if (!(R === r && C === c2)) { st.cells.push([R, C, 1, 1]); ARRS().forEach(a => { while (a.length < st.cells.length - 1) a.push(null); a.splice(st.cells.length - 1, 0, null); }); }
  const perm = normalizeCells(); selected = perm.indexOf(i); update(); say('Panel split back into single cells.');
}
// hover bubbles
let hovI = -1, hovT = null;
function showHover(i) {
  const el = $('hovui');
  if (i < 0 || !gridLike() || fdrag || ghost || zoomE || annE || (bgE && bgE.picking) || loupeOn || dropHint) { el.hidden = true; hovI = -1; return; }
  if (i === hovI && !el.hidden) return; hovI = i;
  const a = areas()[i], sr = $('stage').getBoundingClientRect(), cr = cv.getBoundingClientRect();
  const X = v => cr.left - sr.left + (org.x + v * org.s) * k, Y = v => cr.top - sr.top + (org.y + v * org.s) * k;
  const cx = X(a.x + a.w / 2), cy = Y(a.y + a.h / 2);
  const arrows = { up: [cx, Y(a.y) + 14, '↑'], down: [cx, Y(a.y + a.h) - 44, '↓'], left: [X(a.x) + 16, cy, '←'], right: [X(a.x + a.w) - 16, cy, '→'] };
  let html = `<button class="hb del" style="left:${X(a.x + a.w) - 18}px;top:${Y(a.y) + 18}px" data-hv="del" title="Delete this panel" aria-label="Delete this panel"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg></button><button class="hb plus" style="left:${cx}px;top:${Y(a.y + a.h) + 2}px" data-hv="plus" title="Add a panel below" aria-label="Add a panel below">+</button>`;
  const [, , RS, CS] = LAYOUTS[st.layout].a[i], inward = { up: '↓', down: '↑', left: '→', right: '←' };
  Object.entries(arrows).forEach(([d, [x, y]]) => { if ((d === 'up' || d === 'down') ? RS > 1 : CS > 1) { const hz = d === 'up' || d === 'down'; html += `<button class="hb arr shr" style="left:${hz ? x + 38 : x}px;top:${hz ? y : y + 38}px" data-hv="s-${d}" title="Shrink: give back one ${hz ? 'row' : 'column'} on this side" aria-label="Shrink from the ${d}">${inward[d]}</button>`; } });
  Object.entries(arrows).forEach(([d, [x, y, ch]]) => { if (expandTarget(i, d)) html += `<button class="hb arr" style="left:${x}px;top:${y}px" data-hv="${d}" title="Expand ${d === 'up' ? 'upwards' : d === 'down' ? 'downwards' : d === 'left' ? 'to the left' : 'to the right'} into the next cell" aria-label="Expand ${d}">${ch}</button>`; });
  el.innerHTML = html; el.hidden = false;
}
function hideHoverSoon() { clearTimeout(hovT); hovT = setTimeout(() => { if (!$('hovui').matches(':hover') && !$('hovmenu').matches(':hover')) { $('hovui').hidden = true; $('hovmenu').hidden = true; hovI = -1; } }, 700); }
['hovui', 'hovmenu'].forEach(id => { $(id).addEventListener('pointerover', () => clearTimeout(hovT)); $(id).addEventListener('pointerleave', e => { if (!e.relatedTarget || (e.relatedTarget !== cv && !e.relatedTarget.closest?.('#hovui, #hovmenu'))) hideHoverSoon(); }); });
$('hovui').addEventListener('click', e => {
  const b = e.target.closest('[data-hv]'); if (!b || hovI < 0) return; const i = hovI, v = b.dataset.hv;
  if (v === 'plus') {
    const cs = LAYOUTS[st.layout].a[i][3], L = LAYOUTS[st.layout];
    if (cs >= L.c) { addBelow(i, true); $('hovui').hidden = true; hovI = -1; return; }
    const m = $('hovmenu'); m.innerHTML = `<button data-add="one">Below, same width as ${esc(labelText(i) || i + 1)}</button><button data-add="full">Below, full width</button>`;
    m.style.left = b.style.left; m.style.top = (parseFloat(b.style.top) + 34) + 'px'; m.hidden = false; m.dataset.i = i; return;
  }
  $('hovui').hidden = true; hovI = -1; if (v === 'del') { deletePanel(i); return; } if (v.startsWith('s-')) { shrinkPanel(i, v.slice(2)); return; } expandPanel(i, v);
});
$('hovmenu').addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (!b) return; const i = +$('hovmenu').dataset.i; $('hovmenu').hidden = true; $('hovui').hidden = true; hovI = -1; addBelow(i, b.dataset.add === 'full'); });
document.addEventListener('pointerdown', e => { if (!e.target.closest('#hovmenu') && !e.target.closest('#hovui')) $('hovmenu').hidden = true; });
function toFree() { if (isFree()) return false; st.free = areas().map(a => ({ x: +a.x.toFixed(2), y: +a.y.toFixed(2), w: +a.w.toFixed(2), h: +a.h.toFixed(2) })); st.layout = 'free'; selected = -1; return true; }
function splitPanel(i, side, src) { // shrink panel i to half and put the new image in the freed half
  const converted = toFree(), n = st.free.length; ARRS().forEach(a => { while (a.length < n) a.push(null); });
  const a = st.free[i], g = st.gap, hz = side === 'l' || side === 'r';
  const half = hz ? (a.w - g) / 2 : (a.h - g) / 2;
  const first = hz ? { x: a.x, y: a.y, w: half, h: a.h } : { x: a.x, y: a.y, w: a.w, h: half };
  const second = hz ? { x: a.x + half + g, y: a.y, w: half, h: a.h } : { x: a.x, y: a.y + half + g, w: a.w, h: half };
  const newFirst = side === 'l' || side === 't', at = newFirst ? i : i + 1;
  st.free[i] = newFirst ? second : first;
  [st.free, ...ARRS()].forEach((arr, q) => arr.splice(at, 0, q === 0 ? (newFirst ? first : second) : q === 1 ? src : q === 2 ? '' : null));
  return converted;
}
function dropOnFigure(srcs, e) {
  const z = dropZone(e); dropHint = null; if (!srcs.length) return;
  if (!z || (srcs.length > 1 && !['l', 'r', 't', 'b'].includes(z.zone))) { place(srcs, -1); return; } // several at once: keep their order, from the first empty panel
  const first = srcs[0], rest = srcs.slice(1);
  if (z.zone === 'fill' || z.zone === 'replace') { const old = st.imgs[z.i]; st.imgs[z.i] = first; st.orig[z.i] = null; if (st.zoom) st.zoom[z.i] = null; if (isFree() && st.free[z.i]) st.free[z.i].pending = true; fitPending(); selected = z.i; update(); say(z.zone === 'replace' ? `Image in panel ${labelText(z.i) || z.i + 1} replaced${old && usedAt(old) < 0 && st.lib.some(l => l.src === old) ? '; the old one is still in the tray' : ''}.` : `Image placed in panel ${labelText(z.i) || z.i + 1}.`); }
  else if (z.zone === 'new') { const w = Math.min(60, (st.w - 2 * margin()) / 2); st.free.push({ x: Math.max(0, z.p.x - w / 2), y: Math.max(0, z.p.y - w * 0.375), w, h: w * 0.75, pending: true }); const n = st.free.length; ARRS().forEach(a => { while (a.length < n) a.push(null); }); st.imgs[n - 1] = first; fitPending(); selected = n - 1; update(); say('New panel added where you dropped it.'); }
  else { const conv = splitPanel(z.i, z.zone, first); selected = z.zone === 'l' || z.zone === 't' ? z.i : z.i + 1; update(); say(`Panel split to make room${conv ? '; the layout switched to Free so you can resize both panels' : ''}. Drag the corner handles to adjust.`); }
  if (rest.length) place(rest, -1);
}
cv.addEventListener('dragover', e => {
  const types = [...(e.dataTransfer?.types || [])]; if (!types.includes('Files') && !types.includes('application/x-panelpress')) return;
  e.preventDefault(); const z = dropZone(e); const key = JSON.stringify(z && { i: z.i, zone: z.zone, x: z.p && Math.round(z.p.x), y: z.p && Math.round(z.p.y) });
  if (key !== dropHint?.key) { dropHint = z ? { ...z, key } : null; draw(); }
});
cv.addEventListener('dragleave', () => { if (dropHint) { dropHint = null; draw(); } });
function dropOverlay(ctx, kk) {
  if (!dropHint) return; const z = dropHint; ctx.save();
  const A = areas(), lab = t => { ctx.fillStyle = '#1d4e89'; ctx.font = `600 ${Math.max(12, 3 * kk)}px "Source Sans 3", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; return t; };
  const box = (x, y, w, h, text) => { ctx.fillStyle = 'rgba(29,78,137,.22)'; ctx.fillRect(x * kk, y * kk, w * kk, h * kk); ctx.strokeStyle = '#1d4e89'; ctx.lineWidth = 2; ctx.setLineDash([7, 4]); ctx.strokeRect(x * kk + 1, y * kk + 1, w * kk - 2, h * kk - 2); ctx.setLineDash([]); lab(); const tw = ctx.measureText(text).width + 16; ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fillRect((x + w / 2) * kk - tw / 2, (y + h / 2) * kk - 12, tw, 24); ctx.fillStyle = '#1d4e89'; ctx.fillText(text, (x + w / 2) * kk, (y + h / 2) * kk); };
  if (z.zone === 'new') { const w = Math.min(60, (st.w - 2 * margin()) / 2); box(z.p.x - w / 2, z.p.y - w * 0.375, w, w * 0.75, 'New panel'); }
  else { const a = A[z.i]; if (!a) { ctx.restore(); return; } const g = st.gap;
    if (z.zone === 'fill') box(a.x, a.y, a.w, a.h, 'Place here');
    else if (z.zone === 'replace') box(a.x, a.y, a.w, a.h, 'Replace');
    else { const hz = z.zone === 'l' || z.zone === 'r', half = hz ? (a.w - g) / 2 : (a.h - g) / 2;
      const x = z.zone === 'r' ? a.x + half + g : a.x, y = z.zone === 'b' ? a.y + half + g : a.y;
      box(x, y, hz ? half : a.w, hz ? a.h : half, 'New panel · makes room'); } }
  ctx.restore();
}
function place(list, start) {
  if (isFree()) {
    let placed = 0; const m = margin();
    if (start >= 0) { st.imgs[start] = list.shift(); st.free[start].pending = true; placed++; }
    for (let i = 0; i < st.free.length && list.length; i++) if (!st.imgs[i]) { st.imgs[i] = list.shift(); st.free[i].pending = true; placed++; }
    while (list.length) {
      const i = st.free.length, w = Math.min(70, (st.w - 2 * m) / 2), off = (i % 6) * 6;
      st.free.push({ x: m + off, y: m + off, w, h: w * 0.75, pending: true }); st.imgs[i] = list.shift(); placed++;
    }
    fitPending(); update(); say(`${placed} ${placed === 1 ? 'image' : 'images'} placed. Drag them into position; red guides show alignment.`); return;
  }
  if (st.layout === 'grid') { const empty = st.imgs.slice(0, st.gridN).filter(x => !x).length + Math.max(0, st.gridN - st.imgs.length) - (start >= 0 ? 0 : 0); const need = list.length - (start >= 0 ? 1 : 0) - empty; if (need > 0) { st.gridN = Math.min(48, st.gridN + need); if (st.gcols < st.gridN && st.gridN <= 4) st.gcols = st.gridN; } }
  const n = LAYOUTS[st.layout].a.length; let placed = 0;
  if (start >= 0) { st.imgs[start] = list.shift(); placed++; }
  for (let i = 0; i < n && list.length; i++) if (!st.imgs[i]) { st.imgs[i] = list.shift(); placed++; }
  update();
  say(list.length ? `${placed} placed; ${list.length} did not fit. Drop an image on a panel's edge to make room, or choose a layout with more panels.` : `${placed} ${placed === 1 ? 'image' : 'images'} placed. Use "Fit to images" to adjust the height.`);
}
$('file').addEventListener('change', e => { const t = target, toTray = fileToTray; target = -1; fileToTray = false; readNamed(e.target.files).then(l => { if (!l.length) { say('Only images can be used (PNG, JPG, SVG…).'); return; } const before = st.lib.length, srcs = addLib(l); if (toTray) { update(); say(st.lib.length > before ? `${st.lib.length - before} added to the tray.` : 'Already in the tray.'); } else place(srcs, t); }); e.target.value = ''; });
let depth = 0, fileToTray = false;
const isFiles = e => [...(e.dataTransfer?.types || [])].includes('Files');
window.addEventListener('dragenter', e => { if (isFiles(e)) { depth++; $('drop').classList.add('on'); } if (e.target.closest && e.target.closest('#tray')) $('tray').classList.add('over'); });
window.addEventListener('dragleave', e => { if (isFiles(e) && --depth <= 0) { depth = 0; $('drop').classList.remove('on'); } if (e.target.closest && e.target.closest('#tray') && !e.relatedTarget?.closest?.('#tray')) $('tray').classList.remove('over'); });
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('drop', e => {
  e.preventDefault(); depth = 0; $('drop').classList.remove('on'); $('tray').classList.remove('over');
  const onTray = !!(e.target.closest && e.target.closest('#tray')), libId = e.dataTransfer.getData('application/x-panelpress');
  if (libId) { const l = st.lib.find(x => x.id === libId); if (l && e.target === cv) dropOnFigure([l.src], e); dropHint = null; draw(); return; }
  if (!isFiles(e)) return;
  const pj = [...e.dataTransfer.files].find(f => /\.json$/i.test(f.name)); if (pj) { pj.text().then(openProject); return; }
  const ev = { clientX: e.clientX, clientY: e.clientY }, onCv = e.target === cv;
  readNamed(e.dataTransfer.files).then(l => {
    if (!l.length) { say('Only images can be used (PNG, JPG, SVG…).'); return; }
    const before = st.lib.length, srcs = addLib(l), added = st.lib.length - before;
    if (onTray) { update(); say(added ? `${added} image${added > 1 ? 's' : ''} added to the tray. Click or drag them onto the figure when you need them.` : 'Already in the tray.'); }
    else if (onCv) dropOnFigure(srcs, ev); else place(srcs, -1);
  });
});
$('addimg').addEventListener('click', () => { fileToTray = true; $('file').click(); });
$('clear').addEventListener('click', () => { const prev = st.imgs.slice(); st.imgs = []; selected = -1; update(); say('Panels cleared.'); undoBtn(() => { st.imgs = prev; update(); say('Panels restored.'); }); });

// ---- Export at true size ----
function renderFull() {
  const kk = st.dpi / 25.4, c = document.createElement('canvas');
  c.width = Math.round(st.w * kk); c.height = Math.round(st.h * kk);
  paint(c.getContext('2d'), kk, false); return c;
}
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return b => { let c = 0xffffffff; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }; })();
async function pngWithDpi(c) { // adds a pHYs chunk so the file states its resolution
  const buf = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/png'))).arrayBuffer());
  const ppm = Math.round(st.dpi / 0.0254), ch = new Uint8Array(21), dv = new DataView(ch.buffer);
  dv.setUint32(0, 9); ch.set([112, 72, 89, 115], 4); dv.setUint32(8, ppm); dv.setUint32(12, ppm); ch[16] = 1; dv.setUint32(17, CRC(ch.subarray(4, 17)));
  const out = new Uint8Array(buf.length + 21); out.set(buf.subarray(0, 33)); out.set(ch, 33); out.set(buf.subarray(33), 54); return out;
}
function tiff(c) { // uncompressed RGB TIFF with resolution tags
  const W = c.width, H = c.height, px = c.getContext('2d').getImageData(0, 0, W, H).data;
  const off = 180, out = new Uint8Array(off + W * H * 3), dv = new DataView(out.buffer);
  out.set([73, 73]); dv.setUint16(2, 42, true); dv.setUint32(4, 8, true); dv.setUint16(8, 12, true);
  const tags = [[256, 4, 1, W], [257, 4, 1, H], [258, 3, 3, 158], [259, 3, 1, 1], [262, 3, 1, 2], [273, 4, 1, off], [277, 3, 1, 3], [278, 4, 1, H], [279, 4, 1, W * H * 3], [282, 5, 1, 164], [283, 5, 1, 172], [296, 3, 1, 2]];
  tags.forEach(([tag, type, count, val], i) => { const p = 10 + i * 12; dv.setUint16(p, tag, true); dv.setUint16(p + 2, type, true); dv.setUint32(p + 4, count, true); if (type === 3 && count === 1) dv.setUint16(p + 8, val, true); else dv.setUint32(p + 8, val, true); });
  dv.setUint32(154, 0, true); [158, 160, 162].forEach(p => dv.setUint16(p, 8, true));
  dv.setUint32(164, st.dpi, true); dv.setUint32(168, 1, true); dv.setUint32(172, st.dpi, true); dv.setUint32(176, 1, true);
  for (let i = 0, j = off; i < px.length; i += 4, j += 3) { out[j] = px[i]; out[j + 1] = px[i + 1]; out[j + 2] = px[i + 2]; }
  return out;
}
function loadSvg2Pdf() { // vector SVG panels in the PDF
  if (window.svg2pdf) return Promise.resolve(window.svg2pdf);
  return new Promise(res => { const s = document.createElement('script'); s.src = 'vendor/svg2pdf.umd.min.js'; s.onload = () => res(window.svg2pdf); s.onerror = () => res(null); document.head.appendChild(s); });
}
function svgElement(src) { // parse a data: URL into an off-screen <svg> element (returns its wrapper)
  const head = src.slice(0, src.indexOf(',')), body = src.slice(src.indexOf(',') + 1);
  const text = /;base64/i.test(head) ? new TextDecoder().decode(Uint8Array.from(atob(body), ch => ch.charCodeAt(0))) : decodeURIComponent(body);
  const el = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement; if (!el || el.nodeName.toLowerCase() !== 'svg') return null;
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden'; box.appendChild(document.importNode(el, true)); document.body.appendChild(box);
  inlineUses(box.firstChild); return box;
}
function inlineUses(svg) { // replace <use> (markers, ticks in matplotlib and others) by copies, which svg2pdf draws reliably
  const NS = 'http://www.w3.org/2000/svg', XL = 'http://www.w3.org/1999/xlink';
  for (let pass = 0; pass < 4; pass++) {
    const uses = [...svg.querySelectorAll('use')]; if (!uses.length) break;
    uses.forEach(u => {
      const ref = (u.getAttribute('href') || u.getAttributeNS(XL, 'href') || '').replace(/^#/, ''); const t = ref && svg.querySelector(`[id="${CSS.escape(ref)}"]`);
      const g = document.createElementNS(NS, 'g');
      [...u.attributes].forEach(at => { if (!['x', 'y', 'href', 'xlink:href', 'width', 'height'].includes(at.name)) g.setAttribute(at.name, at.value); });
      const x = parseFloat(u.getAttribute('x') || 0), y = parseFloat(u.getAttribute('y') || 0);
      g.setAttribute('transform', `${u.getAttribute('transform') || ''} translate(${x} ${y})`.trim());
      if (t) { const cl = t.cloneNode(true); cl.removeAttribute('id'); if (cl.nodeName.toLowerCase() === 'symbol') { const g2 = document.createElementNS(NS, 'g'); [...cl.childNodes].forEach(ch => g2.appendChild(ch)); g.appendChild(g2); } else g.appendChild(cl); }
      u.replaceWith(g);
    });
  }
}
function loadJsPDF() {
  if (window.jspdf) return Promise.resolve(window.jspdf);
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'vendor/jspdf.umd.min.js'; s.onload = () => res(window.jspdf); s.onerror = rej; document.head.appendChild(s); });
}
// ---- Editable exports: the figure as separate objects ----
const hex6 = c => c.replace('#', '').toUpperCase();
function scene() { // everything paint() draws, as positioned objects in mm
  const A = areas(), items = A.map((a, i) => {
    const b = imgBox(a, i), im = img(st.imgs[i]), r = ready(im) ? fitRect(b, im, i) : null;
    const pb = st.pmode === 'same' ? st.pall : st.pbg[i];
    const t = labelText(i), pad = st.lpos === 'in' ? 1 : 0, pl = panelCapLines(i, a.w);
    return { i, a, pb, im: r && im, r, frame: r && st.border !== 'none' && st.bscope !== 'all' ? imgFrame(r) : null,
      label: t ? { t, x: a.x + pad, y: a.y + pad } : null, cap: pl.length ? { lines: pl, x: a.x, y: b.y + b.h + 1.2, w: a.w } : null };
  });
  const fl = figCapLines(), m = margin();
  return { items, fig: fl.length ? { lines: fl, x: m, y: st.h - m - LH(fl), w: st.w - 2 * m } : null, outer: outer() ? { x: st.outm, y: st.outm, w: st.w - 2 * st.outm, h: st.h - 2 * st.outm } : null };
}
function runs(lines) { // wrapped words -> runs of equal style, lines joined by spaces (the target app re-wraps)
  const out = []; lines.flat().forEach((w, j) => { const last = out[out.length - 1], txt = (j ? ' ' : '') + w.t; if (last && last.b === w.b && last.i === w.i && last.c === w.c && last.f === w.f && last.sz === w.sz) last.t += txt; else out.push({ t: txt, b: w.b, i: w.i, c: w.c, f: w.f, sz: w.sz }); }); return out;
}
async function outerPNG(it) { // lane labels and ladder for a panel, over its whole area, transparent
  const A = st.ann[it.i]; if (!it.r || !A || !((A.lanes && A.lanes.on) || (A.mw && A.mw.on && A.mw.items.length))) return null;
  const kk = st.dpi / 25.4, a = it.a, c = document.createElement('canvas'); c.width = Math.max(1, Math.round(a.w * kk)); c.height = Math.max(1, Math.round(a.h * kk));
  const ctx = c.getContext('2d'); ctx.translate(-a.x * kk, -a.y * kk); drawOuterAnn(ctx, it.i, it.r, kk);
  return new Uint8Array(await (await new Promise(res => c.toBlob(res, 'image/png'))).arrayBuffer());
}
async function annPNG(it) { // annotations alone, transparent, to lay over a vector image in the PDF
  const A = st.ann[it.i]; if (!A || (!A.items.length && !(A.scale && A.scale.on))) return null;
  const kk = st.dpi / 25.4, c = document.createElement('canvas'), r = it.r; c.width = Math.max(1, Math.round(r.w * kk)); c.height = Math.max(1, Math.round(r.h * kk));
  const ctx = c.getContext('2d'); ctx.translate(-r.x * kk, -r.y * kk); drawAnn(ctx, it.i, r, kk, it.im, false);
  return new Uint8Array(await (await new Promise(res => c.toBlob(res, 'image/png'))).arrayBuffer());
}
async function panelPNG(it) { // the visible part of one image at the export resolution, corners clipped like the preview
  const kk = st.dpi / 25.4, c = document.createElement('canvas'), r = it.r;
  c.width = Math.max(1, Math.round(r.w * kk)); c.height = Math.max(1, Math.round(r.h * kk));
  const ctx = c.getContext('2d');
  if (it.frame && st.shape === 'round') { const f = it.frame; shapePath(ctx, (f.x - r.x) * kk, (f.y - r.y) * kk, f.w * kk, f.h * kk, 'round', st.radius * kk); ctx.clip(); }
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(it.im, r.sx, r.sy, r.sw, r.sh, 0, 0, c.width, c.height);
  ctx.translate(-r.x * kk, -r.y * kk); drawAnn(ctx, it.i, r, kk, it.im, false);
  return new Uint8Array(await (await new Promise(res => c.toBlob(res, 'image/png'))).arrayBuffer());
}
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
function zip(files) { // stored (uncompressed) zip: [{name, data: Uint8Array|string}]
  const enc = new TextEncoder(), parts = [], cent = []; let off = 0;
  files.forEach(f => {
    const name = enc.encode(f.name), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = CRC(data);
    const h = new Uint8Array(30 + name.length), dv = new DataView(h.buffer);
    dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(6, 0x0800, true); dv.setUint32(14, crc, true); dv.setUint32(18, data.length, true); dv.setUint32(22, data.length, true); dv.setUint16(26, name.length, true); h.set(name, 30);
    const c = new Uint8Array(46 + name.length), cv2 = new DataView(c.buffer);
    cv2.setUint32(0, 0x02014b50, true); cv2.setUint16(4, 20, true); cv2.setUint16(6, 20, true); cv2.setUint16(8, 0x0800, true); cv2.setUint32(16, crc, true); cv2.setUint32(20, data.length, true); cv2.setUint32(24, data.length, true); cv2.setUint16(28, name.length, true); cv2.setUint32(42, off, true); c.set(name, 46);
    parts.push(h, data); cent.push(c); off += h.length + data.length;
  });
  const csize = cent.reduce((s, c) => s + c.length, 0), end = new Uint8Array(22), ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true); ev.setUint32(12, csize, true); ev.setUint32(16, off, true);
  const out = new Uint8Array(off + csize + 22); let p = 0; [...parts, ...cent, end].forEach(x => { out.set(x, p); p += x.length; }); return out;
}
function loadPptx() {
  if (window.PptxGenJS) return Promise.resolve(window.PptxGenJS);
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'vendor/pptxgen.bundle.js'; s.onload = () => res(window.PptxGenJS); s.onerror = rej; document.head.appendChild(s); });
}
async function buildPptx() {
  const P = await loadPptx(), pres = new P(), I = v => v / 25.4;
  pres.defineLayout({ name: 'FIGURE', width: I(st.w), height: I(st.h) }); pres.layout = 'FIGURE';
  const sl = pres.addSlide(); sl.background = { color: hex6(st.bg) };
  const S = scene(), dash = { solid: 'solid', dashed: 'dash', dotted: 'sysDot', double: 'solid' }[st.border];
  const box = (f, extra) => sl.addShape(st.shape === 'round' ? pres.ShapeType.roundRect : pres.ShapeType.rect, { x: I(f.x), y: I(f.y), w: I(f.w), h: I(f.h), fill: { color: 'FFFFFF', transparency: 100 }, line: { color: hex6(st.bcol), width: st.bw, dashType: dash }, ...(st.shape === 'round' ? { rectRadius: I(st.radius) } : {}), ...extra });
  const text = (lines, x, y, w) => sl.addText(runs(lines).map(r => ({ text: r.t, options: { bold: r.b, italic: r.i, color: hex6(r.c || '#000000'), fontFace: (FONTS[r.f] || FONTS.arial)[2], fontSize: r.sz } })),
    { x: I(x), y: I(y), w: I(w), h: I(LH(lines) + 1), margin: 0, valign: 'top', align: 'left', lineSpacingMultiple: 1.05 });
  for (const it of S.items) {
    if (it.pb) sl.addShape(pres.ShapeType.rect, { x: I(it.a.x), y: I(it.a.y), w: I(it.a.w), h: I(it.a.h), fill: { color: hex6(it.pb) }, line: { color: hex6(it.pb), width: 0 } });
    if (it.im) sl.addImage({ data: 'image/png;base64,' + b64(await panelPNG(it)), x: I(it.r.x), y: I(it.r.y), w: I(it.r.w), h: I(it.r.h) });
    if (it.frame) box(it.frame);
    { const op = await outerPNG(it); if (op) sl.addImage({ data: 'image/png;base64,' + b64(op), x: I(it.a.x), y: I(it.a.y), w: I(it.a.w), h: I(it.a.h) }); }
    if (it.cap) text(it.cap.lines, it.cap.x, it.cap.y, it.cap.w, st.capsize);
    if (it.label) sl.addText(it.label.t, { x: I(it.label.x), y: I(it.label.y), w: I(Math.max(6, it.label.t.length * st.lsize * PT * 0.75)), h: I(labH() + 0.5), fontFace: (FONTS[st.lfont] || FONTS.arial)[2], fontSize: st.lsize, bold: st.labB, italic: st.labI, color: '000000', margin: 0, valign: 'top' });
  }
  if (S.fig) text(S.fig.lines, S.fig.x, S.fig.y, S.fig.w, st.capsize);
  if (S.outer) box(S.outer);
  return pres.write({ outputType: 'arraybuffer' });
}
const tex = t => String(t).replace(/[\\{}$&#^_%~|<>]/g, c => ({ '\\': '\\textbackslash{}', '^': '\\textasciicircum{}', '~': '\\textasciitilde{}', '|': '\\textbar{}', '<': '\\textless{}', '>': '\\textgreater{}' }[c] || '\\' + c));
async function buildTikz() { // returns {body, files}: the tikzpicture source and the panel images
  const S = scene(), files = [], cols = new Map(), col = c => { c = hex6(c); if (!cols.has(c)) cols.set(c, 'fc' + cols.size); return cols.get(c); };
  const n = v => +v.toFixed(3), rect = f => `(${n(f.x)},${n(f.y)}) rectangle (${n(f.x + f.w)},${n(f.y + f.h)})`;
  const style = `line width=${st.bw}pt, draw=${col(st.bcol)}${st.border === 'dashed' ? ', dashed' : st.border === 'dotted' ? ', dotted' : st.border === 'double' ? `, double, double distance=${st.bw}pt` : ''}${st.shape === 'round' ? `, rounded corners=${st.radius}mm` : ''}`;
  const fs = (pt, b, fam = 'sf') => `\\fontsize{${pt}}{${n(pt * 1.25)}}\\selectfont\\${fam}family${b ? '\\bfseries' : ''}`, cfam = (FONTS[st.capfont] || FONTS.arial)[3];
  const para = lines => runs(lines).map(r => { let t = tex(r.t); if (r.f !== st.capfont || r.sz !== st.capsize) t = `{${fs(r.sz, false, (FONTS[r.f] || FONTS.arial)[3])} ${t}}`; if (r.b) t = `\\textbf{${t}}`; if (r.i) t = `\\textit{${t}}`; if (r.c && hex6(r.c) !== '000000') t = `\\textcolor{${col(r.c)}}{${t}}`; return t; }).join('');
  const L = [`\\begin{tikzpicture}[x=1mm, y=-1mm, inner sep=0pt]`, `  % Figure ${st.w} x ${st.h} mm, made with PanelPress. y grows downwards, units are mm.`, `  \\useasboundingbox (0,0) rectangle (${st.w},${st.h});`, `  \\fill[${col(st.bg)}] (0,0) rectangle (${st.w},${st.h});`];
  for (const it of S.items) {
    const tag = (it.label?.t || String(it.i + 1)).replace(/[^A-Za-z0-9]/g, '') || it.i + 1;
    L.push(`  % Panel ${tag}`);
    if (it.pb) L.push(`  \\fill[${col(it.pb)}] ${rect(it.a)};`);
    if (it.im) { const fn = `panels/panel_${String(it.i + 1).padStart(2, '0')}_${tag}.png`; files.push({ name: fn, data: await panelPNG(it) }); L.push(`  \\node[anchor=north west] at (${n(it.r.x)},${n(it.r.y)}) {\\includegraphics[width=${n(it.r.w)}mm, height=${n(it.r.h)}mm]{${fn}}};`); }
    if (it.frame) L.push(`  \\draw[${style}] ${rect(it.frame)};`);
    { const op = await outerPNG(it); if (op) { const fn2 = `panels/labels_${String(it.i + 1).padStart(2, '0')}.png`; files.push({ name: fn2, data: op }); L.push(`  \\node[anchor=north west] at (${n(it.a.x)},${n(it.a.y)}) {\\includegraphics[width=${n(it.a.w)}mm, height=${n(it.a.h)}mm]{${fn2}}};`); } }
    if (it.cap) L.push(`  \\node[anchor=north west, text width=${n(it.cap.w)}mm, align=left, font=${fs(st.capsize, false, cfam)}] at (${n(it.cap.x)},${n(it.cap.y)}) {${para(it.cap.lines)}};`);
    if (it.label) L.push(`  \\node[anchor=north west, font=${fs(st.lsize, st.labB, (FONTS[st.lfont] || FONTS.arial)[3])}${st.labI ? '\\itshape' : ''}] at (${n(it.label.x)},${n(it.label.y)}) {${tex(it.label.t)}};`);
  }
  if (S.fig) L.push(`  % Figure legend`, `  \\node[anchor=north west, text width=${n(S.fig.w)}mm, align=left, font=${fs(st.capsize, false, cfam)}] at (${n(S.fig.x)},${n(S.fig.y)}) {${para(S.fig.lines)}};`);
  if (S.outer) L.push(`  \\draw[${style}] ${rect(S.outer)};`);
  L.push('\\end{tikzpicture}');
  const defs = [...cols].map(([h, name]) => `\\definecolor{${name}}{HTML}{${h}}`).join('\n');
  return { body: defs + '\n' + L.join('\n') + '\n', files };
}
const PREAMBLE = '\\usepackage{tikz}\n\\usepackage{graphicx}\n\\usepackage{xcolor}\n\\usepackage{mathptmx} % Times-like serif\n\\usepackage[scaled=0.92]{helvet} % Arial-like sans serif, as in the preview\n\\usepackage{courier}\n';
async function buildPdf() { // text, borders and backgrounds as vectors; images embedded at the export resolution
  const { jsPDF } = await loadJsPDF(), S = scene();
  const doc = new jsPDF({ unit: 'mm', format: [st.w, st.h], orientation: st.w > st.h ? 'landscape' : 'portrait', compress: true, putOnlyUsedFonts: true });
  // Embed open fonts metrically compatible with Arial, Times and Courier (Liberation, SIL OFL), so submission checks find embedded fonts
  const LIB = { sf: 'LiberationSans', rm: 'LiberationSerif', tt: 'LiberationMono' }, need = new Set([st.lfont, st.capfont, st.fnFont].map(f => (FONTS[f] || FONTS.arial)[3]));
  let embedded = true;
  for (const famKey of need) for (const [styleName, file] of [['normal', 'Regular'], ['bold', 'Bold'], ['italic', 'Italic'], ['bolditalic', 'BoldItalic']]) {
    try { const fn = `${LIB[famKey]}-${file}.ttf`, res = await fetch('fonts/' + fn); if (!res.ok) throw 0; doc.addFileToVFS(fn, b64(new Uint8Array(await res.arrayBuffer()))); doc.addFont(fn, LIB[famKey], styleName); }
    catch (err) { embedded = false; }
  }
  const fam = f => { const k2 = (FONTS[f] || FONTS.arial)[3]; return embedded ? LIB[k2] : { sf: 'helvetica', rm: 'times', tt: 'courier' }[k2]; };
  const hasSvg = S.items.some(it => it.im && isVector(st.imgs[it.i]));
  const S2P = hasSvg ? await loadSvg2Pdf() : null;
  if (S2P) { // text inside SVG plots also gets embedded fonts: register Liberation under the usual family names
    const alias = { sf: ['Arial', 'Helvetica', 'sans-serif', 'Liberation Sans', 'Arimo', 'DejaVu Sans', 'Verdana', 'Source Sans 3'], rm: ['Times New Roman', 'Times', 'serif', 'Liberation Serif', 'Georgia'], tt: ['Courier New', 'Courier', 'monospace', 'Liberation Mono'] };
    for (const [fk, names] of Object.entries(alias)) for (const [styleName, file] of [['normal', 'Regular'], ['bold', 'Bold'], ['italic', 'Italic'], ['bolditalic', 'BoldItalic']]) {
      try { const fn = `${LIB[fk]}-${file}.ttf`; if (!doc.existsFileInVFS(fn)) { const res = await fetch('fonts/' + fn); if (!res.ok) throw 0; doc.addFileToVFS(fn, b64(new Uint8Array(await res.arrayBuffer()))); } names.forEach(nm => doc.addFont(fn, nm, styleName)); } catch (err) {}
    }
  }
  const sty = (b, i) => b && i ? 'bolditalic' : b ? 'bold' : i ? 'italic' : 'normal';
  const fillR = (c, f) => { doc.setFillColor(c); doc.rect(f.x, f.y, f.w, f.h, 'F'); };
  const pdfFrame = f => {
    const lw = st.bw * PT, unit = Math.max(lw, 0.18); doc.setDrawColor(st.bcol); doc.setLineCap(st.border === 'dotted' ? 'round' : 'butt');
    doc.setLineDashPattern(st.border === 'dashed' ? [unit * 4, unit * 2.5] : st.border === 'dotted' ? [0.001, unit * 2.4] : [], 0);
    const rr = (x, y, w, h, r) => st.shape === 'round' ? doc.roundedRect(x, y, w, h, Math.min(r, w / 2, h / 2), Math.min(r, w / 2, h / 2), 'S') : doc.rect(x, y, w, h, 'S');
    if (st.border === 'double') { const t = lw / 3, g = lw; doc.setLineWidth(t); rr(f.x + t / 2, f.y + t / 2, f.w - t, f.h - t, st.radius); rr(f.x + g - t / 2, f.y + g - t / 2, f.w - 2 * g + t, f.h - 2 * g + t, Math.max(st.radius - g, 0)); }
    else { doc.setLineWidth(lw); rr(f.x + lw / 2, f.y + lw / 2, f.w - lw, f.h - lw, st.radius); }
    doc.setLineDashPattern([], 0);
  };
  const lines = (L, x, y) => { let top = y; L.forEach(ln => { const base = top + ln.sz * PT * 0.95; let cx = x; ln.forEach((w, q) => { doc.setFont(fam(w.f), sty(w.b, w.i)); doc.setFontSize(w.sz); doc.setTextColor(w.c || '#000000'); if (q) cx += doc.getTextWidth(' '); doc.text(w.t, cx, base, { baseline: 'alphabetic' }); cx += doc.getTextWidth(w.t); }); top += ln.h; }); };
  fillR(st.bg, { x: 0, y: 0, w: st.w, h: st.h });
  for (const it of S.items) {
    if (it.pb) fillR(it.pb, it.a);
    let drawn = false;
    if (it.im && S2P && isVector(st.imgs[it.i])) { // keep SVG plots as vectors: whole drawing placed and clipped to the visible part
      const box = svgElement(st.imgs[it.i]);
      if (box) { try {
        const r = it.r, sc = r.w / r.sw, nw = it.im.naturalWidth, nh = it.im.naturalHeight, el = box.firstChild;
        el.setAttribute('width', nw); el.setAttribute('height', nh);
        doc.saveGraphicsState();
        if (it.frame && st.shape === 'round') { const f = it.frame, rr = Math.min(st.radius, f.w / 2, f.h / 2); doc.roundedRect(f.x, f.y, f.w, f.h, rr, rr, null); } else doc.rect(r.x, r.y, r.w, r.h, null);
        doc.clip(); doc.discardPath();
        await S2P.svg2pdf(el, doc, { x: r.x - r.sx * sc, y: r.y - r.sy * sc, width: nw * sc, height: nh * sc });
        doc.restoreGraphicsState(); drawn = true;
        const ov = await annPNG(it); if (ov) doc.addImage('data:image/png;base64,' + b64(ov), 'PNG', r.x, r.y, r.w, r.h, undefined, 'FAST');
      } catch (err) { console.warn('SVG kept as image:', err); } finally { box.remove(); } }
    }
    if (it.im && !drawn) doc.addImage('data:image/png;base64,' + b64(await panelPNG(it)), 'PNG', it.r.x, it.r.y, it.r.w, it.r.h, undefined, 'FAST');
    { const op = await outerPNG(it); if (op) doc.addImage('data:image/png;base64,' + b64(op), 'PNG', it.a.x, it.a.y, it.a.w, it.a.h, undefined, 'FAST'); }
    if (it.frame) pdfFrame(it.frame);
    if (it.cap) lines(it.cap.lines, it.cap.x, it.cap.y);
    if (it.label) { doc.setFont(fam(st.lfont), sty(st.labB, st.labI)); doc.setFontSize(st.lsize); doc.setTextColor('#000000'); doc.text(it.label.t, it.label.x, it.label.y, { baseline: 'top' }); }
  }
  if (S.fig) lines(S.fig.lines, S.fig.x, S.fig.y);
  if (S.outer) pdfFrame(S.outer);
  return doc.output('arraybuffer');
}
async function deliver(name, data, mime) {
  if (downloads) {
    try { await downloads.save({ filename: name, data: new Blob([data], { type: mime }) }); say(`Saved: ${name}.`); }
    catch (e) { say(e?.code === 'declined' ? 'Download cancelled.' : e?.code === 'rejected_extension' ? 'This format cannot be downloaded here; use PNG or PDF, or open the tool from your website.' : 'The file could not be saved.'); }
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: mime })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  say(`Saved: ${name}.`);
}
document.querySelectorAll('.exp').forEach(el => el.addEventListener('click', async e => {
  const b = e.target.closest('[data-ex]'); if (!b) return; $('expmenu').hidden = true; $('expbtn').setAttribute('aria-expanded', 'false');
  const n = LAYOUTS[st.layout].a.length;
  if (!st.imgs.slice(0, n).some(Boolean)) { say('Add at least one image before exporting.'); return; }
  const fmt = b.dataset.ex, base = exportName();
  say('Rendering at full size…'); b.disabled = true;
  try {
    await new Promise(r => setTimeout(r, 30));
    const c = renderFull();
    if (fmt === 'png') await deliver(base + '.png', await pngWithDpi(c), 'image/png');
    if (fmt === 'tif') await deliver(base + '.tif', tiff(c), 'image/tiff');
    if (fmt === 'pptx') await deliver(base + '.pptx', await buildPptx(), 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
    if (fmt === 'latex') {
      const T = await buildTikz();
      const doc = `% Standalone figure: compile with pdflatex. Panel images are in panels/.\n\\documentclass[tikz,border=0pt]{standalone}\n${PREAMBLE}\\begin{document}\n\\input{figure_tikz.tex}\n\\end{document}\n`;
      const slides = `% Beamer slide with the figure: compile with pdflatex. figure_tikz.tex holds the figure; edit it like any TikZ picture.\n\\documentclass[aspectratio=169]{beamer}\n${PREAMBLE}\\usepackage{adjustbox}\n\\begin{document}\n\\begin{frame}{Figure}\n  \\centering\n  \\adjustbox{max width=\\linewidth, max height=0.8\\textheight}{\\input{figure_tikz.tex}}\n\\end{frame}\n\\end{document}\n`;
      await deliver(base + '_latex.zip', zip([{ name: 'figure.tex', data: doc }, { name: 'slides.tex', data: slides }, { name: 'figure_tikz.tex', data: T.body }, ...T.files]), 'application/zip');
    }
    if (fmt === 'pdf') await deliver(base + '.pdf', await buildPdf(), 'application/pdf');
  } catch (err) { console.error(err); say(fmt === 'pptx' && !window.PptxGenJS ? 'The PowerPoint library could not be loaded; check your connection and try again.' : 'The file could not be generated: try a lower resolution.'); }
  b.disabled = false;
}));

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) {
    const z = e.key.toLowerCase();
    if (z === 'z' && !e.shiftKey) { e.preventDefault(); travel(-1); return; }
    if ((z === 'z' && e.shiftKey) || z === 'y') { e.preventDefault(); travel(1); return; }
  }
});
$('tgrid').addEventListener('click', () => { st.grid = !st.grid; update(); });
$('trulers').addEventListener('click', () => { st.rulers = !st.rulers; update(); });
document.querySelectorAll('.fnin').forEach(i => i.addEventListener('input', e => { st.fname = e.target.value; document.querySelectorAll('.fnin').forEach(o => { if (o !== e.target) o.value = st.fname; }); save(); }));
$('qcbadge').addEventListener('click', () => { const q = $('qc'); q.hidden = !q.hidden; $('qcbadge').setAttribute('aria-expanded', String(!q.hidden)); });
$('expbtn').addEventListener('click', e => { e.stopPropagation(); const m = $('expmenu'); m.hidden = !m.hidden; $('expbtn').setAttribute('aria-expanded', String(!m.hidden));
  if (!m.hidden) { const r = $('expbtn').getBoundingClientRect(); m.style.position = 'fixed'; m.style.top = Math.min(r.bottom + 6, innerHeight - m.offsetHeight - 8) + 'px'; m.style.right = Math.max(8, innerWidth - r.right) + 'px'; } });
addEventListener('scroll', () => { const m = $('expmenu'); if (!m.hidden) { m.hidden = true; $('expbtn').setAttribute('aria-expanded', 'false'); } }, true);
document.addEventListener('click', e => { if (!$('expmenu').hidden && !e.target.closest('.expwrap')) { $('expmenu').hidden = true; $('expbtn').setAttribute('aria-expanded', 'false'); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('expmenu').hidden) { $('expmenu').hidden = true; $('expbtn').setAttribute('aria-expanded', 'false'); $('expbtn').focus(); } });
$('undo').addEventListener('click', () => travel(-1));
$('redo').addEventListener('click', () => travel(1));
$('loupebtn').addEventListener('click', () => { loupeOn = !loupeOn; $('loupebtn').setAttribute('aria-pressed', String(loupeOn)); cv.style.cursor = loupeOn ? 'crosshair' : ''; $('loupenote').textContent = loupeOn ? 'Move over the figure: one exported pixel per screen pixel. Blurry or blocky here means blurry in print.' : ''; if (!loupeOn) $('loupe').style.display = 'none'; });
$('vision').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; vision = b.dataset.v; renderVision(); });
$('saveproj').addEventListener('click', async () => {
  const data = JSON.stringify({ app: 'panelpress', version: 1, saved: new Date().toISOString(), state: { ...st, open: undefined } });
  await deliver(`panelpress_project_${new Date().toISOString().slice(0, 10)}.json`, data, 'application/json');
});
$('openproj').addEventListener('click', () => $('projfile').click());
function openProject(text) {
  try {
    const o = JSON.parse(text), s2 = o && (o.app === 'panelpress' || o.app === 'figure-composer') ? o.state : null;
    if (!s2 || !LAYOUTS[s2.layout]) throw 0;
    commit(); const keepOpen = st.open; st = migrate({ ...DEF, ...s2, open: keepOpen }, s2); selected = -1; update(); say('Project opened. Undo (Ctrl+Z) goes back to what you had.');
  } catch (err) { say('This file is not a PanelPress project.'); }
}
$('projfile').addEventListener('change', e => { const f = e.target.files[0]; if (f) f.text().then(openProject); e.target.value = ''; });
document.addEventListener('keydown', e => {
  if (!isFree() || selected < 0 || !st.free[selected] || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return;
  e.preventDefault(); const step = e.shiftKey ? 1 : 0.25; st.free[selected].x += d[0] * step; st.free[selected].y += d[1] * step; update();
});
document.querySelectorAll('details.grp').forEach(d => {
  d.open = (st.open || []).includes(d.dataset.g);
  d.addEventListener('toggle', () => { st.open = [...document.querySelectorAll('details.grp[open]')].map(x => x.dataset.g); save(); });
});
const ro = new ResizeObserver(() => draw()); ro.observe($('stage'));
window.addEventListener('resize', draw);
renderControls(); renderVision(); renderTray(); draw(); commit(); useFonts();
IDB.get(KEY).then(raw => { // the saved figure loads a moment after the page
  if (!raw) return; const s = JSON.parse(raw); if (!s || !s.layout || !LAYOUTS[s.layout]) return;
  st = migrate({ ...DEF, ...s }, s); if (!['rect', 'round'].includes(st.shape)) st.shape = 'rect';
  hist = []; hi = -1; selected = -1; renderControls(); renderTray(); draw(); commit(); useFonts(); say('Your last figure was restored.');
}).catch(() => {});
say('Example loaded with three panels. Drop your PNGs onto the figure to replace them.');
if (document.fonts) document.fonts.ready.then(draw);
}
