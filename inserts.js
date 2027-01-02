// Carbide insert codes, copied from the Engineers Black Book, USA Edition, pages 130 to 133 and 136 to 139.
// IN.decode('CNMG 432', 'turn') explains each letter and number. Nothing here is guessed: a code that is not in the book says so.
(function (root) {
const obj = s => Object.fromEntries(s.split('|').map(x => x.split('=')));
const SHAPE = obj('A=85° parallelogram|B=82° parallelogram|C=80° diamond|D=55° diamond|E=75° diamond|F=50° diamond|H=Hexagon|K=55° parallelogram|L=Rectangle|M=86° diamond|O=Octagon|P=Pentagon|R=Round|S=Square|T=Triangle|V=35° diamond|W=Trigon');
const RELIEF = obj('A=3°|B=5°|C=7°|D=15°|E=20°|F=25°|G=30°|N=0°|P=11°|O=Special');
const RELIEF2 = { ...RELIEF, R: '10°', S: '14°', T: '22°', U: '23°', Z: 'Special' }; delete RELIEF2.O; // second relief, page 139
const ANGLE = obj('A=45°|D=60°|E=75°|F=85°|P=90°|X=65°|Z=Special');
const EDGE = obj('E=Honed (slightly rounded)|F=Sharp|S=Chamfered and honed|T=Chamfered');
// [hole, chip breaker]. Holes: 0 none, 1 straight, 2 wide countersink one side, 3 wide both sides, 4 narrow one side, 5 narrow both sides
const HOLE = { A: [1, 0], B: [2, 0], C: [3, 0], F: [0, 2], G: [1, 2], H: [2, 1], J: [3, 2], M: [1, 1], N: [0, 0], Q: [5, 0], R: [0, 1], T: [4, 1], U: [5, 2], W: [4, 0], X: null };
const HOLES = ['No hole', 'Straight hole', 'Hole with a wide countersink on one side', 'Hole with a wide countersink on both sides', 'Hole with a narrow countersink on one side', 'Hole with a narrow countersink on both sides'], BRK = ['no chip breaker', 'chip breaker on one side', 'chip breaker on both sides'];
const holeText = c => c === 'X' ? 'Special' : HOLE[c] ? `${HOLES[HOLE[c][0]]}, ${BRK[HOLE[c][1]]}` : null;
// Tolerance, plus or minus: [corner height m, thickness, inscribed circle]. Inch page first, metric page second.
const t3 = s => Object.fromEntries(s.split('|').map(x => { const [k, v] = x.split('='); return [k, v.split(',')]; }));
const TOL = { turn: {
  inch: t3('A=.0002,.0001,.0001|C=.0005,.0001,.0001|E=.001,.001,.001|F=.0002,.0001,.0005|G=.001,.005,.001|H=.0005,.0001,.0005|J=.0002,.001,.005|K=.0005,.001,.005|L=.001,.001,.005|M=.003 to .007,.005,.002 to .005|N=.003 to .007,.001,.002 to .005|U=.005 to .015,.005,.003 to .01'),
  mm: t3('A=0.005,0.025,0.025|C=0.013,0.025,0.025|E=0.025,0.025,0.025|F=0.005,0.025,0.013|G=0.025,0.130,0.025|H=0.013,0.025,0.013|J=0.050,0.025,.05 to .13|K=0.013,0.025,.05 to .13|L=0.025,0.025,.05 to .13|M=.08 to .18,0.130,.05 to .13|N=.08 to .18,0.025,.05 to .13|U=.13 to .38,0.130,.08 to .25') },
 mill: {
  inch: t3('A=.0002,.001,.001|C=.0005,.001,.001|E=.001,.001,.001|G=.001,.005,.001|H=.0005,.001,.0005|J=.0002,.001,.002 to .006|K=.0005,.001,.002 to .006|M=.003 to .008,.005,.002 to .006|U=.005 to .015,.001,.002 to .010'),
  mm: t3('A=0.005,0.025,0.025|C=0.013,0.025,0.025|E=0.025,0.025,0.025|G=0.025,0.130,0.025|H=0.013,0.025,0.013|J=0.050,0.025,.05 to .13|K=0.013,0.025,.05 to .13|M=.08 to .18,0.130,.05 to .13|U=.13 to .38,0.130,.08 to .25') } };
// Do the two pages say the same thing? They round, so allow a tenth or so, or 12 percent.
const same = (a, b) => { const x = a.split(' to ').map(Number), y = b.split(' to ').map(n => n / 25.4); return x.length === y.length && x.every((v, i) => Math.abs(v - y[i]) <= Math.max(.00006, v * .12)); };
const sizes = s => s.split('|').map(x => x.split('='));
const IC = Object.fromEntries(sizes('1.2=5/32|1.5=3/16|1.8=7/32|2=1/4|2.5=5/16|3=3/8|4=1/2|5=5/8|6=3/4|8=1'));
const ICD = { 1.2: '.156', 1.5: '.187', 1.8: '.219', 2: '.250', 2.5: '.313', 3: '.375', 4: '.500', 5: '.625', 6: '.750', 8: '1.000' };
const TH = Object.fromEntries(sizes('1=1/16|1.2=5/64|1.5=3/32|2=1/8|2.5=5/32|3=3/16|3.5=7/32|4=1/4|5=5/16|6=3/8|8=1/2'));
const NR = Object.fromEntries(sizes('0=.004|0.5=.008|1=1/64|2=1/32|3=3/64|4=1/16|5=5/64|6=3/32|7=7/64|8=1/8'));
const TM = Object.fromEntries(sizes('01=1.59|T1=1.98|02=2.38|T2=2.78|03=3.18|T3=3.97|04=4.76|05=5.56|06=6.35|07=7.94|09=9.52'));
const RM = Object.fromEntries(sizes('00=Sharp point|01=0.1|02=0.2|04=0.4|08=0.8|12=1.2|16=1.6|20=2.0|24=2.4|28=2.8|32=3.2|M0=Round insert'));
// Page 133: metric edge length for each inch size. The columns are 5/32, 7/32, 1/4, 3/8, 1/2, 5/8, 3/4 and 1 inch.
const COL = ['1.2', '1.8', '2', '3', '4', '5', '6', '8'], LEN = { T: '06 09 11 16 22 27 33 44', R: '03 05 06 09 12 15 19 25', S: '03 05 06 09 12 15 19 25', D: '04 06 07 11 15 19 23 31', C: '03 05 06 09 12 16 19 25', W: '- 03 04 06 08 - - -' };
for (const k in LEN) LEN[k] = LEN[k].split(' ');
const T2M = { 1: '01', 1.2: 'T1', 1.5: '02', 2: '03', 2.5: 'T3', 3: '04', 3.5: '05', 4: '06', 5: '07', 6: '09' }, R2M = { 0: '01', 0.5: '02', 1: '04', 2: '08', 3: '12', 4: '16', 5: '20', 6: '24', 7: '28', 8: '32' };
const flip = o => Object.fromEntries(Object.entries(o).map(([a, b]) => [b, a])), M2T = flip(T2M), M2R = flip(R2M);
const frac = s => { const [a, b] = s.split('/').map(Number); return b ? a / b : a; }, dec = s => s.includes('/') ? frac(s).toFixed(4).replace(/^0/, '').replace(/0$/, '') : s;
const inch = mm => (mm / 25.4).toFixed(4).replace(/^0/, '');
// Every way to split 21.51 into size, thickness and nose radius. Only one should fit.
function split(s, want) {
  const out = [], sets = [Object.keys(IC), Object.keys(TH), [...Object.keys(NR), '.5']].slice(0, want);
  (function go(rest, i, got) { if (i === want) { if (!rest) out.push(got); return; } for (const k of sets[i]) if (rest.startsWith(k)) go(rest.slice(k.length), i + 1, [...got, k === '.5' ? '0.5' : k]); })(s, 0, []);
  return out;
}
const WHY = {
  shape: 'The corner angle is the trade. A wide corner is stronger, and a narrow corner reaches into tighter spots.',
  relief: c => c === 'N' ? 'The sides are straight up and down, so the pocket has to tip the insert to keep it from rubbing. An insert like this can often be flipped over and used on both sides.' : 'The sides lean in under the cutting edge, so the insert does not rub the part.',
  hole: 'This tells you how it is held, and whether the top is shaped to curl and break the chip.',
  ic: 'The inscribed circle is the biggest circle that fits inside the insert. It is how inch inserts are sized.',
  thick: 'Measured from the seat to the cutting corner.', nose: 'A bigger nose is stronger and can leave a better finish. It also pushes harder on the part, and it sets the smallest inside corner you can leave.' };
function tol(c, m) {
  const a = TOL[m].inch[c], b = TOL[m].mm[c]; if (!a) return null;
  const n = ['Corner height', 'Thickness', 'Inscribed circle'], odd = [];
  const good = [2, 1, 0].filter(i => same(a[i], b[i]) || (odd.push(i), false)).map(i => `${n[i]} ±${a[i]}`);
  return { val: good.join(', ') || 'See the note', note: odd.length ? `The book's inch and metric pages do not agree here. ${odd.map(i => `${n[i]}: inch page ±${a[i]}, metric page ±${b[i]} mm (${b[i].split(' to ').map(x => inch(+x)).join(' to ')})`).join('. ')}. Go by the insert maker for ${odd.length > 1 ? 'those' : 'that one'}.` : '' };
}
function decode(raw, mode) {
  const up = String(raw || '').toUpperCase().replace(/[()]/g, '').replace(/[–—]/g, '-').trim(); let s = up.replace(/[\s/]/g, ''); if (!s) return { empty: 1 };
  const rows = [], add = (code, name, val, why, x) => rows.push({ code, name, val: val || 'Not in the book', bad: !val, why, ...x });
  const head = /^[A-Z]{0,4}/.exec(s)[0], [a, b, c, d] = head; if (!a) return { err: 'Start with the letters, like CNMG or SEKN.', rows };
  add(a, 'Shape', SHAPE[a], WHY.shape, { pic: SHAPE[a] && ['shape', a] });
  if (b) add(b, 'Relief angle', RELIEF[b], WHY.relief(b), { pic: RELIEF[b] && b !== 'O' && ['relief', parseFloat(RELIEF[b])] });
  if (c) { const t = tol(c, mode); add(c, 'Tolerance', t && t.val, 'How close to size each insert is made, in inches. Tighter means less change when you turn to a new edge.', { note: t && t.note }); }
  if (d) add(d, 'Hole and chip breaker', holeText(d), WHY.hole, { pic: HOLE[d] && ['hole', d] });
  const old = head.length === 3 && /^-?\d/.test(s.slice(3)); if (old) add('–', 'Hole and chip breaker', 'Left off', 'The book always shows a fourth letter. Some older codes, like TPG 322, leave it off, so check the insert itself.');
  if (head.length < 4 && !old) return { rows, more: `${4 - head.length} more letter${head.length === 3 ? '' : 's'}, then the size.` };
  s = s.slice(head.length).replace(/^-/, ''); if (!s) return { rows, more: 'Now the size, like 432 or 120408.' };
  // Size: metric is two digits at a time, inch is one number at a time
  const met = /^(\d\d)(0\d|T\d)(\d\d|M0)?(?![\d.])/.exec(s), num = /^[\d.]*/.exec(s)[0]; let rest, size, other, nose = '', flat;
  if (met && TM[met[2]]) {
    const [all, L, t, r] = met, i = LEN[a] ? LEN[a].indexOf(L) : -1, ic = i >= 0 ? COL[i] : null; rest = s.slice(all.length);
    add(L, 'Edge length', `${+L} mm${ic ? `, the ${IC[ic]} in. size` : ''}`, ic ? 'Metric codes use the length of the cutting edge. The book matches this one to an inch size.' : 'Metric codes use the length of the cutting edge. The book does not match this one to an inch size.');
    add(t, 'Thickness', `${TM[t]} mm${M2T[t] ? `, or ${TH[M2T[t]]} in.` : ` (${inch(TM[t])} in.)`}`, WHY.thick);
    if (r) { const q = M2R[r]; add(r, 'Nose radius', RM[r] && (isNaN(RM[r]) ? RM[r] : `${RM[r]} mm${q ? `, or ${NR[q]} in.` : ''}`), WHY.nose); nose = q ? NR[q] : ''; }
    size = ic ? IC[ic] + ' in.' : +L + ' mm edge'; flat = !r;
    if (ic && M2T[t] && (!r || M2R[r] !== undefined)) { const p = [ic, M2T[t], ...(r ? [M2R[r]] : [])]; other = ['Inch', `${head} ${p.join('')}`]; }
  } else if (num) {
    let g = split(num, 3), two = false; if (!g.length) { g = split(num, 2); two = true; }
    if (g.length > 1) return { rows, err: `${num} can be read more than one way. Check the box for the full size.` };
    if (!g.length) return { rows, more: num.length < 3 ? 'Keep going with the size.' : '', err: num.length < 3 ? '' : `${num} is not a size in the book. Inch sizes look like 432 or 21.51, and metric sizes look like 120408.` };
    const [i, t, r] = g[0]; rest = s.slice(num.length); flat = two;
    if (two && !rest && a !== 'R') return { rows, more: 'Keep going with the size.' };
    add(i, 'Inscribed circle', `${IC[i]} in. (${ICD[i]})`, WHY.ic); add(t, 'Thickness', `${TH[t]} in. (${dec(TH[t])})`, WHY.thick);
    if (!two) { add(r, 'Nose radius', `${NR[r]} in.${NR[r][0] === '.' ? '' : ` (${dec(NR[r])})`}`, WHY.nose); nose = NR[r]; }
    size = IC[i] + ' in.'; const L = LEN[a] && LEN[a][COL.indexOf(i)]; if (L && L !== '-' && T2M[t] && (two || R2M[r])) other = ['Metric', `${head} ${L}${T2M[t]}${two ? '' : R2M[r]}`];
  } else return { rows, err: 'After the four letters comes the size, like 432 or 120408.' };
  // What is left: edge and direction letters from the book, then whatever the maker adds
  let lead = '', cut = rest.indexOf('-'), body = cut < 0 ? rest : rest.slice(0, cut), maker = cut < 0 ? '' : rest.slice(cut + 1), maybe = '';
  const DIR = mode === 'mill' ? { R: 'Right-hand rotation', L: 'Left-hand rotation', N: 'Either rotation' } : { R: 'Right-hand feed', L: 'Left-hand feed', N: 'Neutral, feeds both ways' };
  const wip = /^([ADEFPXZ])([A-GNPRSTUZ])([EFST])?([RLN])?/.exec(body), ed = /^([EFST])?([RLN])?$/.exec(body);
  if (mode === 'mill' && wip && (flat || body.length > 2)) {
    add(wip[1], 'Cutting angle', ANGLE[wip[1]], 'The angle the edge makes with the face you are milling. 90° leaves a square shoulder. 45° spreads the chip out thinner.'); if (other) other[1] += wip[0]; lead = wip[1] === 'Z' ? '' : `${ANGLE[wip[1]]} cutting angle`;
    add(wip[2], 'Relief behind the flat', RELIEF2[wip[2]], 'The relief angle under the small flat that wipes the finish.');
    if (wip[3]) add(wip[3], 'Edge', EDGE[wip[3]], 'Sharp cuts freely. A hone or a chamfer makes the edge tougher.'); if (wip[4]) add(wip[4], 'Direction', DIR[wip[4]], 'Which way the cutter has to spin.'); maker = [body.slice(wip[0].length), maker].filter(Boolean).join('-');
  } else if (body && ed && (mode === 'mill' || body.length === 1 || cut >= 0)) {
    if (ed[1]) add(ed[1], 'Edge', EDGE[ed[1]], 'Sharp cuts freely. A hone or a chamfer makes the edge tougher.'); if (ed[2]) add(ed[2], 'Direction', DIR[ed[2]], mode === 'mill' ? 'Which way the cutter has to spin.' : 'Which way the tool feeds. Most makers leave this off when the insert works both ways.');
  } else if (body) { maker = [body, maker].filter(Boolean).join('-'); if (ed) maybe = ` It could also be an edge and direction: ${EDGE[ed[1]].toLowerCase()}, ${DIR[ed[2]].toLowerCase()}. The maker's chart settles it.`; }
  if (maker) add(maker, 'Maker\'s own code', 'Chip breaker or grade', 'The book leaves this part to the maker, so look it up in their catalog.' + maybe);
  return { rows, done: 1, head: `${SHAPE[a] || a}, ${size}${nose ? `, ${nose} nose` : lead ? `, ${lead}` : ''}`, other };
}
// Small pictures, drawn fresh. Everything sits in a 96 by 64 box.
const box = (d, x = '') => `<svg viewBox="0 0 96 64" width="96" height="64" aria-hidden="true"><path d="${d}" fill="#f2b233" stroke="#14205f" stroke-width="2" stroke-linejoin="round"/>${x}</svg>`;
const poly = (n, r, a0) => 'M' + Array.from({ length: n }, (_, i) => { const a = (a0 + 360 * i / n) * Math.PI / 180; return `${(48 + r * Math.cos(a)).toFixed(1)} ${(32 - r * Math.sin(a)).toFixed(1)}`; }).join('L') + 'Z';
const lean = (deg, w, h) => { const o = h / Math.tan(deg * Math.PI / 180), x = 48 - (w + o) / 2, y = 32 - h / 2; return `M${x} ${y + h}H${x + w}L${x + w + o} ${y}H${x + o}Z`; };
function pic(p) {
  const [k, v] = p;
  if (k === 'shape') {
    if (v === 'R') return box('M48 6a26 26 0 1 0 .01 0Z');
    const n = { H: 6, O: 8, P: 5, S: 4, T: 3 }[v]; if (n) return box(poly(n, v === 'T' ? 30 : v === 'S' ? 33 : 27, n % 2 ? 90 : n === 4 ? 45 : n === 8 ? 22.5 : 0).replace(/Z$/, 'Z'));
    if (v === 'W') return box('M48 4L68 27L74 53L48 60L22 53L28 27Z'); if (v === 'L') return box('M14 14H82V50H14Z');
    const g = parseFloat(SHAPE[v]), long = 'ABK'.includes(v), s = Math.sin(g * Math.PI / 180), e = g < 45 ? 50 : g < 60 ? 46 : 44; return box(lean(g, long ? 52 : e, long ? 34 : e * s));
  }
  if (k === 'relief') { const o = 36 * Math.tan(v * Math.PI / 180); return box(`M16 14H80V50H${16 + o}Z`, v ? `<path d="M16 14V58" stroke="#14205f" stroke-width="1.5" stroke-dasharray="4 3"/>` : ''); }
  const [h, b] = HOLE[v], top = b ? 'M8 16Q18 26 26 18H70Q78 26 88 16' : 'M8 16H88', bot = b === 2 ? 'V48Q78 38 70 46H26Q18 38 8 48Z' : 'V48H8Z', W = h === 2 || h === 3 ? 18 : 13, y0 = b ? 18 : 16, y1 = b === 2 ? 46 : 48, both = h === 3 || h === 5;
  const hole = !h ? '' : h === 1 ? `<path d="M39 ${y0}H57V${y1}H39Z" fill="#fff3cf" stroke="#14205f" stroke-width="2"/>` : `<path d="M${48 - W} ${y0}H${48 + W}L56 ${y0 + 10}V${both ? y1 - 10 : y1}${both ? `L${48 + W} ${y1}H${48 - W}L40 ${y1 - 10}` : 'H40'}V${y0 + 10}Z" fill="#fff3cf" stroke="#14205f" stroke-width="2" stroke-linejoin="round"/>`;
  return box(top + bot, hole);
}
// Every letter in the book, for looking things up the other way
const LISTS = m => [['1. Shape', SHAPE, c => ['shape', c]], ['2. Relief angle', RELIEF], ['3. Tolerance, inscribed circle', Object.fromEntries(Object.keys(TOL[m].inch).map(c => [c, same(TOL[m].inch[c][2], TOL[m].mm[c][2]) ? '±' + TOL[m].inch[c][2] + ' in.' : 'The book disagrees with itself. Decode one to see both.']))], ['4. Hole and chip breaker', Object.fromEntries(Object.keys(HOLE).map(c => [c, holeText(c)])), c => HOLE[c] && ['hole', c]], ...(m === 'mill' ? [['Cutting angle', ANGLE]] : []), ['Edge', EDGE]];
const M = { decode, pic, LISTS, SHAPE, RELIEF, IC, ICD, LEN, COL, obj, same, TOL }; root.IN = M; if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
