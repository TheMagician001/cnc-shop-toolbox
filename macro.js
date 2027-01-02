// Code maker: asks one question at a time, in the order a Mazatrol control asks, then writes short code to type in by hand.
// The rules are Ricardo's: M1 starts every unit, Mazak ends with M99, Fanuc ends with M30, Fanuc always writes the tool change and offsets,
// Mazak writes tool changes only when there is more than one unit, and the tool size is always noted at the top.
// Before any code is shown, control() below reads it line by line, the way a machine would. If it cannot, the code is not shown.
(function (root) {
const rad = a => a * Math.PI / 180, R5 = (x, n = 4) => Math.round(x * 10 ** n) / 10 ** n + 0;
// A number the way it is typed at a control: .5, 2., -.25, and 0
const c = (x, n = 4) => { const s = R5(x, n).toFixed(n).replace(/\.?0+$/, ''); return s === '0' || s === '-0' ? '0' : /\./.test(s) ? s.replace(/^(-?)0\./, '$1.') : s + '.'; };
const show = x => c(x).replace(/\.$/, '');
// M codes. Ricardo gave M51, M50 and M81. The ones still missing are left out of the menus until he reads them off the machine.
const MACH = { maz: { name: 'MAZATROL EIA', cool: { flood: 'M8', thru: 'M51' }, air: { thru: 'M50' } }, fan: { name: 'FANUC', cool: { flood: 'M8', thru: 'M81' }, air: {} } };
const ZERO = { ctr: 'CENTER', lf: 'LEFT FRONT CORNER', lb: 'LEFT BACK CORNER', rf: 'RIGHT FRONT CORNER', rb: 'RIGHT BACK CORNER' };
const KIND = { drill: 'DRILL', tap: 'TAP', ptap: 'PECK TAP', ctr: 'LINE CTR', lft: 'LINE LFT', rgt: 'LINE RGT', face: 'FACE MILL', circ: 'CIRC MIL', ball: 'ANGLE, BALL MILL', button: 'ANGLE, BUTTON CUTTER', square: 'ANGLE, SQUARE END MILL' };
const DIRS = { xp: ['X', 'Y', 1], xm: ['X', 'Y', -1], yp: ['Y', 'X', 1], ym: ['Y', 'X', -1] };

// ---------- the questions ----------
const P = (id, ask, opts, hint) => ({ id, ask, opts: opts.map(o => Array.isArray(o) ? o : [o, o]), hint }), pos = m => v => v > 0 ? '' : m, whole = (a, b) => v => Number.isInteger(v) && v >= a && v <= b ? '' : `Type a whole number from ${a} to ${b}.`, any = () => '';
const N = (id, ask, hint, ok = any, text) => ({ id, ask, hint, ok, text });
const thread = s => { const m = /^(\d+(?:\/\d+)?|\d*\.\d+|\d+-\d+\/\d+)-(\d+(?:\.\d+)?|\.\d+)$/.exec(s); return m ? [m[1], +m[2]] : null; };
const big = s => { let t = 0; for (const p of s.split('-')) { const m = p.split('/'); t += m[1] ? m[0] / m[1] : +m[0]; } return t; };
// Diameter in inches. A whole number with 24 threads or more is a number size, like 10-24. With fewer, it is inches, like 1-8.
const tapDia = (t, met) => { const [s, p] = thread(t); return met ? +s / 25.4 : /^\d+$/.test(s) && +s <= 12 && p >= 24 ? .06 + .013 * +s : big(s); };
function* flow() {
  const g = { units: [] };
  g.mach = yield P('mach', 'WHICH CONTROL?', [['maz', 'MAZATROL EIA', 'Ends with M99'], ['fan', 'FANUC', 'Ends with M30']]);
  g.o = yield N('o', 'PROGRAM NUMBER?', 'Pick one that is not used on the machine.', whole(1, 7999));
  if (g.mach === 'fan') g.off = yield P('off', 'WORK OFFSET?', ['G54', 'G55', 'G56', 'G57', 'G58', 'G59'], 'The one you used to touch off the part.');
  g.zero = yield P('zero', 'WHERE IS X0 Y0?', Object.entries(ZERO), 'This only goes in the notes at the top.');
  for (let i = 0; ; i++) {
    const u = { T: 0 }, q = n => i + '.' + n, M = MACH[g.mach];
    const fam = yield P(q('fam'), `UNIT ${i + 1}?`, [['pt', 'POINT', 'Drill, circle mill, tap'], ['ln', 'LINE', 'Center, left, right'], ['fc', 'FACE', 'Face mill'], ['an', 'ANGLE', 'Angled face in steps']]);
    const tp = (k, n) => g.mach === 'fan' ? [k, n] : [k, n, 'Waiting on your Mazak tapping code', true];
    u.k = fam === 'pt' ? yield P(q('k'), 'WHICH POINT UNIT?', [['drill', 'DRILLING'], ['circ', 'CIRC MIL', 'Round holes, bored jaws'], tp('tap', 'TAPPING'), tp('ptap', 'PECK TAPPING')]) : fam === 'ln' ? yield P(q('k'), 'WHICH LINE UNIT?', [['lft', 'LINE LFT', 'Tool on the left'], ['ctr', 'LINE CTR', 'Tool on the line'], ['rgt', 'LINE RGT', 'Tool on the right']], 'Picture yourself looking along the cut from start to end.') : fam === 'fc' ? 'face' : yield P(q('k'), 'WHICH TOOL?', [['ball', 'BALL MILL'], ['button', 'BUTTON CUTTER'], ['square', 'SQUARE END MILL']]);
    const k = u.k, tap = k === 'tap' || k === 'ptap', ang = fam === 'an';
    // Facing asks for the finished face and SRV-Z, the way a Mazatrol facing unit does. The stock top is worked out from those.
    if (k === 'face') { const fz = yield N(q('fz'), 'FINISHED FACE Z?', 'Where the face ends up when you are done. Type 0 if the finished face is Z0.'); u.dep = yield N(q('srv'), 'SRV-Z?', 'How much stock to face off. Like .01.', pos('Type how much stock to take off.')); u.z = R5(fz + u.dep); }
    else {
      u.z = yield N(q('z'), ang ? 'Z AT TOP OF SLOPE?' : 'START Z?', ang ? 'Where the angle begins. Type 0 if that is Z0.' : 'The surface the tool starts cutting into. Type 0 if the top of the part is Z0.');
      u.dep = yield N(q('dep'), { drill: 'HOLE DEPTH?', tap: 'TAP DEPTH?', ptap: 'TAP DEPTH?', circ: 'HOLE DEPTH?' }[k] || (ang ? 'SLOPE DEPTH?' : 'CUT DEPTH?'), 'How deep from there. No minus sign needed.', pos('Type a depth bigger than 0, with no minus sign.'));
    }
    if (k === 'drill') { u.pt = yield P(q('pt'), 'DRILL POINT?', [['118', '118°'], ['135', '135°'], ['140', '140°'], ['tip', 'DEPTH IS TO THE TIP']], 'Your depth is to the full diameter. The app adds the length of the tip.'); u.peck = yield N(q('peck'), 'PECK DEPTH?', 'Type 0 for no peck.', v => v >= 0 ? '' : 'Type 0 or more.'); }
    if (tap) { u.met = (yield P(q('met'), 'TAP TYPE?', [['in', 'INCH'], ['mm', 'METRIC']])) === 'mm'; u.th = yield N(q('th'), 'NOMINAL SIZE OF TAP?', u.met ? 'Like 6-1 for M6 x 1.' : 'Like 1/4-20 or 10-24.', v => thread(v) && thread(v)[1] > 0 && tapDia(v, u.met) > 0 && (!u.met || !/\//.test(v)) ? '' : u.met ? 'Type it like 6-1.' : 'Type it like 1/4-20.', true); if (k === 'ptap') u.peck = yield N(q('peck'), 'PECK DEPTH?', 'How far it taps before it backs up.', v => v > 0 && v <= u.dep ? '' : 'More than 0, and not more than the tap depth.'); }
    if (k === 'circ') {
      u.how = yield P(q('how'), 'TORNADO OR STEP OUT?', [['tor', 'TORNADO', 'Spirals down at the finished size'], ['out', 'STEP OUT', 'Spirals down in the middle, then works out']]);
      u.bd = yield N(q('bd'), 'FINISHED DIAMETER?', 'The size you want the hole.', pos('Type the diameter.')); u.pre = yield N(q('pre'), 'PRE-HOLE DIAMETER?', 'The hole that is already there. Type 0 if it is solid.', v => v >= 0 && v < u.bd ? '' : 'Type 0, or a hole smaller than the finished size.');
    }
    if (ang) { u.A = yield N(q('A'), 'ANGLE UP FROM FLAT?', 'In degrees, from 5 to 85.', v => v >= 5 && v <= 85 ? '' : 'Type an angle from 5 to 85.'); u.q = yield P(q('q'), 'WHICH WAY DOES IT SLOPE DOWN?', [['xp', 'X+'], ['xm', 'X−'], ['yp', 'Y+'], ['ym', 'Y−']]); }
    // the tool
    u.T = yield N(q('T'), 'TOOL NUMBER?', g.mach === 'maz' ? 'It gets noted at the top. The tool change is written if you add more units.' : 'H is set to the same number.', whole(1, 99));
    if (!tap) u.d = yield N(q('d'), k === 'drill' ? 'DRILL DIAMETER?' : k === 'ball' ? 'BALL MILL DIAMETER?' : k === 'face' || k === 'button' ? 'CUTTER DIAMETER?' : 'END MILL DIAMETER?', k === 'circ' ? `It has to fit in the ${show(u.bd)} hole.` : 'In inches. Fractions work.', v => !(v > 0 && v <= 12) ? 'Type the diameter.' : k === 'circ' && (u.bd - v) / 2 - .01 < .1 * v ? 'Too big for this hole. Use a smaller end mill.' : '');
    // A tornado with a small end mill leaves metal standing in the middle. That can be fine, so it only warns.
    u.post = k === 'circ' && u.how === 'tor' ? Math.max(0, R5(u.bd - 2 * u.d)) : 0; if (u.post <= u.pre + 1e-9) u.post = 0;
    if (u.post) yield P(q('post'), `THIS LEAVES A POST ${show(u.post)} IN. WIDE`, [['ok', 'GO AHEAD', 'I know it is there']], `Any solid metal in the middle ${show(u.post)} inches stays standing. Press Back to use a bigger end mill, ${show(Math.ceil((u.bd - u.pre) / 2 * 1e3 - 1e-6) / 1e3)} or more, or to pick STEP OUT.`);
    if (k === 'button') u.ins = yield N(q('ins'), 'INSERT DIAMETER?', 'The round insert, not the whole cutter.', v => v > 0 && v < u.d ? '' : 'It has to be smaller than the cutter.');
    u.sfm = yield N(q('sfm'), 'C-SP? (SFM)', k === 'drill' ? 'Drill speed in Shop jobs has starting numbers.' : tap ? 'Surface speed of the tap.' : 'Safe start in Shop jobs has starting numbers.', v => !(v > 0 && v <= 5000) ? 'Type the surface speed.' : '');
    if (!tap) u.fr = yield N(q('fr'), 'FR? (INCH PER REV)', k === 'drill' ? 'Like .004.' : 'Chip per tooth × number of teeth.', v => v > 0 && v <= .25 ? '' : 'Type the feed per rev. It should be a small number, like .008.');
    if (fam === 'ln' || k === 'face') u.step = yield N(q('step'), 'DEPTH PER PASS?', `The whole cut is ${show(u.dep)} deep.`, v => v > 0 ? '' : 'Type a depth bigger than 0.');
    if (k === 'circ') { u.turn = yield N(q('turn'), 'Z PER TURN?', 'How far it drops each time around as it spirals down.', v => v > 0 && v <= u.d / 2 ? '' : `More than 0, and not more than ${show(u.d / 2)}.`); if (u.how === 'out') { u.step = yield N(q('step'), 'DEPTH PER PASS?', `How deep the side of the tool cuts as it works out. The hole is ${show(u.dep)} deep.`, pos('Type a depth bigger than 0.')); u.ae = yield N(q('ae'), 'STEP OVER?', 'How far it moves out each time around, per side.', v => v > 0 && v <= u.d * .9 ? '' : `More than 0, and not more than ${show(u.d * .9)}.`); } }
    if (ang) u.step = yield N(q('step'), 'Z STEP DOWN?', 'The most it drops each pass. Smaller is smoother.', v => v < .0005 || v > u.dep ? 'At least .0005, and not more than the slope depth.' : slope({ ...u, T0: 0, a: 0, b: 1, s: v }).err || '');
    u.cool = yield P(q('cool'), 'COOLANT?', [['off', 'OFF'], ['flood', 'FLOOD', M.cool.flood], ['thru', 'THRU', M.cool.thru]]);
    u.air = u.cool !== 'off' ? 'off' : yield P(q('air'), 'AIR BLAST?', [['off', 'OFF'], ['flood', 'OUTSIDE', M.air.flood || 'Need the M code', !M.air.flood], ['thru', 'THRU', M.air.thru || 'Need the M code', !M.air.thru]]);
    // the shape
    if (fam === 'pt') {
      u.holes = []; const pat = yield P(q('pat'), k === 'circ' ? 'WHERE IS THE HOLE?' : 'WHERE ARE THE HOLES?', [['pts', 'TYPE EACH HOLE'], ['bc', 'BOLT CIRCLE']]);
      if (pat === 'bc') { const x = yield N(q('bx'), 'CENTER X?', 'Middle of the bolt circle.'), y = yield N(q('by'), 'CENTER Y?', 'Middle of the bolt circle.'), D = yield N(q('bD'), 'BOLT CIRCLE DIAMETER?', '', pos('Type the diameter.')), n = yield N(q('bn'), 'HOW MANY HOLES?', '', whole(2, 60)), a = yield N(q('ba'), 'ANGLE OF FIRST HOLE?', '0 is straight to the right. Plus goes counterclockwise.'); for (let j = 0; j < n; j++) { const t = rad(a + j * 360 / n); u.holes.push([R5(x + D / 2 * Math.cos(t)), R5(y + D / 2 * Math.sin(t))]); } }
      else for (let j = 0; ; j++) { const x = yield N(q('x' + j), `HOLE ${j + 1}, X?`, ''), y = yield N(q('y' + j), `HOLE ${j + 1}, Y?`, ''); u.holes.push([x, y]); if (j > 58 || (yield P(q('m' + j), 'ANOTHER HOLE?', [['y', 'YES'], ['n', 'NO']])) === 'n') break; }
    } else if (fam === 'ln') { u.x1 = yield N(q('x1'), 'START X?', 'Start of the line on the part.'); u.y1 = yield N(q('y1'), 'START Y?', 'Start of the line on the part.'); u.x2 = yield N(q('x2'), 'END X?', 'End of the line on the part.'); u.y2 = yield N(q('y2'), 'END Y?', 'End of the line on the part.', v => Math.hypot(u.x2 - u.x1, v - u.y1) > .001 ? '' : 'The end has to be different from the start.'); }
    else if (k === 'face') { u.x1 = yield N(q('x1'), 'X AT LEFT EDGE?', ''); u.x2 = yield N(q('x2'), 'X AT RIGHT EDGE?', '', v => v > u.x1 ? '' : 'It has to be more than the left edge.'); u.y1 = yield N(q('y1'), 'Y AT FRONT EDGE?', 'The edge closest to you.'); u.y2 = yield N(q('y2'), 'Y AT BACK EDGE?', '', v => v > u.y1 ? '' : 'It has to be more than the front edge.'); }
    else { const [U, V] = DIRS[u.q]; u.T0 = yield N(q('T0'), `${U} AT TOP OF SLOPE?`, 'Where the angle starts.'); u.a = yield N(q('a'), `${V} AT ONE END OF PART?`, 'The tool feeds back and forth between the ends.'); u.b = yield N(q('b'), `${V} AT OTHER END?`, '', v => Math.abs(v - u.a) > .001 ? '' : 'The two ends cannot be the same.'); u.s = u.step; }
    g.units.push(u);
    if (i > 10 || (yield P(q('more'), 'ADD ANOTHER UNIT OR END?', [['add', 'ADD ANOTHER UNIT'], ['end', 'END', 'Write the code']])) === 'end') return g;
  }
}
// Answers are kept as a list. Playing them back gives the next question, and drops anything that no longer fits after a change.
const value = (q, v, parse) => q.opts || q.text ? v : parse(v);
const wrong = (q, v, parse) => { if (q.opts) { const o = q.opts.find(x => x[0] === v); return o && !o[3] ? '' : 'x'; } const n = value(q, v, parse); return n === null || n === undefined || n === '' || (!q.text && !isFinite(n)) ? 'Type a number.' : q.ok(n); };
function play(ans, parse) { const it = flow(), past = []; let r = it.next(); for (const a of ans) { if (r.done || r.value.id !== a[0] || wrong(r.value, a[1], parse)) break; past.push([r.value, a[1]]); r = it.next(value(r.value, a[1], parse)); } return { past, q: r.done ? null : r.value, prog: r.done ? r.value : null }; }

// ---------- the math ----------
// Feeds are written to one decimal, or two when they are under 10, so a slow feed is not rounded far off
const feed = (x, down) => { const q = x < 10 ? 100 : 10; return Math.max(.01, (down ? Math.floor(x * q + 1e-9) : Math.round(x * q)) / q); };
const rpmOf = (sfm, d) => Math.max(1, Math.round(sfm * 12 / (Math.PI * d)));
// A slope cut in steps. The round edge of the tool touches partway up its curve, so the tool sits over and a little low.
function slope(u) {
  const Rc = u.d / 2, r = u.k === 'ball' ? Rc : u.k === 'button' ? u.ins / 2 : 0, [U, V, dir] = DIRS[u.q], A = rad(u.A), n = 2 * Math.ceil((u.dep / u.s + 1) / 2 - 1e-9), dz = u.dep / (n - 1), du = dz / Math.tan(A), along = dz / Math.sin(A);
  if (r && along > r) return { err: 'Too big for this tool and angle. Use a smaller step.' };
  if (du > u.d * .9) return { err: 'At this angle, that step moves over farther than the tool is wide. Use a smaller step.' };
  const shift = Rc - r + r * Math.sin(A), drop = r * (1 - Math.cos(A)), wide = u.dep / Math.tan(A);
  return { U, V, dir, r, n, wide, dz, du, shift, drop, ridge: r ? r - Math.sqrt(r * r - along * along / 4) : dz * Math.cos(A), side: Math.max(0, (wide - shift - Rc) * Math.tan(A)), lo: Math.min(u.a, u.b) - Rc - .1, hi: Math.max(u.a, u.b) + Rc + .1, start: u.T0 + dir * shift, deep: u.z - u.dep - drop };
}
// Tapping feed has to match the thread, so pick an RPM whose feed comes out even at two decimals
function tapRun(rpm, pitch) { let best = null; for (let s = rpm; s >= Math.max(1, Math.floor(rpm * .85)); s--) { const F = s * pitch, E = Math.abs(R5(F, 2) - F) / F; if (!best || E < best.E - 1e-12) best = { s, F: R5(F, 2), E }; if (best.E < 1e-9) break; } return best; }

// ---------- writing the code ----------
function write(g) {
  const M = MACH[g.mach], fan = g.mach === 'fan', change = fan || g.units.length > 1, out = [], notes = [], warn = [], say = (...l) => l.forEach(x => out.push(x));
  g.units.forEach((u, i) => {
    const k = u.k, tap = k === 'tap' || k === 'ptap', zc = u.z + .1, zs = Math.max(u.z, 0) + 1, on = u.cool !== 'off' ? ' ' + M.cool[u.cool] : u.air !== 'off' ? ' ' + M.air[u.air] : '', off = g.off ? g.off + ' ' : '', rpm = tap ? 0 : rpmOf(u.sfm, u.d), F = tap ? 0 : feed(u.fr * rpm), n = `UNIT ${i + 1}`;
    if (rpm > 12000) warn.push(`${n} needs ${rpm} RPM. Check that your machine can turn that fast.`);
    const zz = (a, b) => `Z[${c(a)}-${b}]`;
    say(`M1 (UNIT ${i + 1} ${KIND[k]})`); if (!i) say('G91 G28 Z0'); if (change) say(`T${u.T} M6`);
    const head = (x, y) => say(`G90 G94 ${off}G0 X${c(x)} Y${c(y)}${tap ? '' : ` S${rpm} M3`}`, `G43 H${u.T} Z${c(zs)}${on}`), tail = cyc => say(cyc ? 'G80 M9' : `G0 Z${c(zs)} M9`, 'G91 G28 Z0 M5');
    const note = t => notes.push(`(T${u.T} ${t})`), size = `${c(u.d)} DIA ${c(u.d / 2)} RAD`, sp = `(${c(u.sfm)} SFM ${c(u.fr)} FR)`;
    if (k === 'drill') {
      const tip = u.pt === 'tip' ? 0 : u.d / 2 / Math.tan(rad(+u.pt / 2)); note(`DRILL ${size}`); notes.push(sp); head(...u.holes[0]);
      say(`G98 ${u.peck ? 'G83' : 'G81'} Z${c(u.z - u.dep - tip)} R${c(zc)}${u.peck ? ` Q${c(Math.min(u.peck, u.dep + tip))}` : ''} F${c(F, 2)}`, ...u.holes.slice(1).map(h => `X${c(h[0])} Y${c(h[1])}`)); tail(true);
      warn.push(`${n}: the drill tip goes to Z${c(u.z - u.dep - tip)}${tip ? `, because the point is ${show(tip)} long` : ''}. Make sure nothing is under it.`);
    } else if (tap) {
      const p = thread(u.th)[1], nom = tapDia(u.th, u.met), pitch = u.met ? p / 25.4 : 1 / p, t = tapRun(rpmOf(u.sfm, nom), pitch);
      note(`TAP ${u.met ? 'M' : ''}${u.th} ${c(nom)} DIA`); notes.push(`(${c(u.sfm)} SFM ${t.s} RPM)`); head(...u.holes[0]);
      say(`M29 S${t.s}`, `G98 G84 Z${c(u.z - u.dep)} R${c(u.z + .2)}${k === 'ptap' ? ` Q${c(u.peck)}` : ''} F${c(t.F, 2)}`, ...u.holes.slice(1).map(h => `X${c(h[0])} Y${c(h[1])}`)); tail(true);
      u.tap = { ...t, pitch, nom }; warn.push(`${n}: compare the M29 and G84 lines with a tapping program that already runs on your machine.`, `${n}: the tap goes to Z${c(u.z - u.dep)}. The drilled hole has to be deeper than that.`);
      if (k === 'ptap') warn.push(`${n}: a setting in the control (parameter 5200, bit 5) decides whether the tap backs all the way out or just a little. Watch the first hole.`);
    } else if (k === 'ctr' || k === 'lft' || k === 'rgt') {
      const L = Math.hypot(u.x2 - u.x1, u.y2 - u.y1), a = (u.x2 - u.x1) / L, b = (u.y2 - u.y1) / L, r = u.d / 2, s = k === 'ctr' ? 0 : k === 'lft' ? r : -r, e = r + .1, X1 = u.x1 - b * s - a * e, Y1 = u.y1 + a * s - b * e, X2 = u.x2 - b * s + a * e, Y2 = u.y2 + a * s + b * e, m = Math.ceil(u.dep / u.step - 1e-9);
      note(`END MILL ${size}`); notes.push(sp); head(X1, Y1); say(`Z${c(zc)}`);
      if (m === 1) say(`G1 Z${c(u.z - u.dep)} F${c(F, 2)}`, `X${c(X2)} Y${c(Y2)}`);
      else say('#100=0', `WHILE[#100LT${m}]DO1`, '#100=#100+1', `G0 X${c(X1)} Y${c(Y1)}`, `G1 ${zz(u.z, `#100*${c(u.dep)}/${m}`)} F${c(F, 2)}`, `X${c(X2)} Y${c(Y2)}`, `G0 Z${c(zc)}`, 'END1');
      tail(); warn.push(`${n}: the tool comes down off the part and runs ${show(e)} past both ends of the line. Keep clamps out of the way.`); if (k !== 'ctr') warn.push(`${n}: the tool size is already figured in, with no G41 or G42. ${k === 'lft' ? 'Left is a climb cut.' : 'Right is a conventional cut.'}`);
    } else if (k === 'face') {
      const along = u.x2 - u.x1 >= u.y2 - u.y1, [a1, a2, b1, b2] = along ? [u.x1, u.x2, u.y1, u.y2] : [u.y1, u.y2, u.x1, u.x2], w = b2 - b1, need = w + .1 * u.d - u.d, rows = need <= 0 ? 1 : Math.ceil(need / (.7 * u.d) - 1e-9) + 1, gap = rows > 1 ? need / (rows - 1) : 0, e = u.d / 2 + .1, lo = a1 - e, hi = a2 + e, A = along ? 'X' : 'Y', B = along ? 'Y' : 'X', row = j => (b1 + b2) / 2 + (j - (rows - 1) / 2) * gap, m = Math.ceil(u.dep / u.step - 1e-9);
      const at = (p, q) => along ? [p, q] : [q, p]; note(`FACE MILL ${size}`); notes.push(sp); head(...at(lo, row(0))); say(`Z${c(zc)}`);
      const pass = []; for (let j = 0; j < rows; j++) { if (j) pass.push(`${B}${c(row(j))}`); pass.push(`${A}${c(j % 2 ? lo : hi)}`); }
      if (m === 1) say(`G1 Z${c(u.z - u.dep)} F${c(F, 2)}`, ...pass); else say('#100=0', `WHILE[#100LT${m}]DO1`, '#100=#100+1', `G0 X${c(at(lo, row(0))[0])} Y${c(at(lo, row(0))[1])}`, `G1 ${zz(u.z, `#100*${c(u.dep)}/${m}`)} F${c(F, 2)}`, ...pass, `G0 Z${c(zc)}`, 'END1');
      tail(); warn.push(`${n}: the stock starts at Z${c(u.z)} and the finished face is Z${c(u.z - u.dep)}. The cutter runs ${show(e)} past the part in ${A}, so keep clamps and stops low.`);
    } else if (k === 'circ') {
      // Paths are measured from the middle of the hole to the middle of the tool. F is slowed so the outside of the tool feeds at the speed asked for.
      const r = u.d / 2, rf = (u.bd - u.d) / 2, top = u.z + .05, slow = p => feed(p / (p + r) * F, true), tor = u.how === 'tor';
      note(`END MILL ${size}`); notes.push(sp, `(${tor ? 'TORNADO' : 'STEP OUT'} ${c(u.bd)} DIA ${c(u.dep)} DEEP)`); head(...u.holes[0]);
      u.holes.forEach(([hx, hy], h) => {
        if (h) say(`X${c(hx)} Y${c(hy)}`);
        const at = e => hx ? `X[${c(hx)}+${e}]` : `X${e}`;
        if (tor) { const t = Math.ceil(u.dep / u.turn - 1e-9); say(`Z${c(top)}`, `G1 X${c(hx + rf)} F${c(slow(rf), 2)}`, '#100=0', `WHILE[#100LT${t}]DO1`, '#100=#100+1', `G3 I-${c(rf)} ${zz(u.z, `#100*${c(u.dep)}/${t}`)}`, 'END1', `G3 I-${c(rf)}`, ...(u.post ? [] : [`G1 X${c(hx)}`])); }
        else {
          const rr = rf - .01; let r1 = Math.min(u.pre / 2 > r ? u.pre / 2 - r + u.ae : .45 * u.d, rr); if (rr - r1 < .005) r1 = rr; r1 = R5(r1);
          const m = r1 >= rr - 1e-4 ? 0 : Math.ceil((rr - r1) / u.ae - 1e-9), s = m ? R5((rr - r1) / m, 5) : 0, L = Math.ceil(u.dep / u.step - 1e-9), t = Math.ceil(u.dep / L / u.turn - 1e-9), D = L > 1 ? 2 : 1;
          say(`Z${c(top)}`, '#100=0'); if (L > 1) say('#102=0', `WHILE[#102LT${L}]DO1`, '#102=#102+1');
          say(`G1 X${c(hx + r1)} F${c(slow(r1), 2)}`, `WHILE[#100LT${L > 1 ? `[#102*${t}]` : t}]DO${D}`, '#100=#100+1', `G3 I-${c(r1)} ${zz(u.z, `#100*${c(u.dep)}/${L * t}`)}`, `END${D}`, `G3 I-${c(r1)}`);
          if (m) say(`#101=${c(r1)}`, `WHILE[#101LT${c(rr - s / 2)}]DO${D}`, `#101=#101+${c(s, 5)}`, `G1 ${at('#101')} F[${c(F, 2)}*#101/[#101+${c(r)}]]`, 'G3 I-#101', `END${D}`);
          say(`G1 X${c(hx)}`); if (L > 1) say('END1'); say(`G1 X${c(hx + rf)} F${c(slow(rf), 2)}`, `G3 I-${c(rf)}`, `G1 X${c(hx)}`);
        }
        if (h < u.holes.length - 1) say(`G0 Z${c(zs)}`);
      });
      tail(); if (u.post) warn.push(`${n}: any solid metal in the middle ${show(u.post)} inches stays standing. On jaws, check that the gap is wide enough, or the part will hit what is left. On a thru hole, it can come loose and grab the tool.`);
      warn.push(`${n}: ${tor ? 'it spirals down at the finished size, then goes around once more at the bottom' : 'it roughs to .010 per side, then finishes in one pass at full depth'}. It ends at Z${c(u.z - u.dep)}, so make sure nothing is under it.`, `${n}: the tool size is figured in, with no G41. Cut one a little small and measure it before you trust the size.`, `${n}: for soft jaws, clamp them on a slug or ring first, with the same pressure you will run.`);
    } else {
      const s = slope(u), { U, V } = s, at = `${U}[${c(s.start)}${s.dir > 0 ? '+' : '-'}#100*${c(s.wide)}/${s.n - 1}] ${zz(u.z - s.drop, `#100*${c(u.dep)}/${s.n - 1}`)}`;
      note(k === 'button' ? `BUTTON CUTTER ${size}` : k === 'ball' ? `BALL MILL ${size}` : `END MILL ${size}`); if (k === 'button') notes.push(`(INSERT ${c(u.ins)} DIA ${c(u.ins / 2)} RAD)`); notes.push(sp, `(${c(u.A)} DEG ${c(u.dep)} DEEP)`);
      head(...(U === 'X' ? [s.start, s.hi] : [s.hi, s.start])); say(`Z${c(zc)}`, '#100=0', `WHILE[#100LT${s.n}]DO1`, `G1 ${at} F${c(F, 2)}`, `${V}${c(s.lo)}`, '#100=#100+1', at, `${V}${c(s.hi)}`, '#100=#100+1', 'END1'); tail();
      if (s.side > 0) warn.push(k === 'button' && s.side + s.drop > s.r + 1e-9 ? `${n}: rough the corner off first. If it is still square, the side of the cutter body would hit metal.` : `${n}: rough the corner off first if it is still square. This slope is wider than the tool covers, so the side of the tool would cut too.`);
      warn.push(`${n}: the tip goes down to Z${c(s.deep)}${s.drop > 1e-9 ? `, which is ${show(s.drop)} below the slope` : ''}. Make sure nothing is under it.`, `${n}: it runs ${V}${show(s.hi)} to ${V}${show(s.lo)}, past both ends. Keep clamps out of the way.`);
    }
  });
  if (!fan) warn.unshift('Call it from your main program with M98 P' + g.o + '. The main program sets the work zero' + (change ? '.' : ' and loads the tool.'));
  warn.push('M9 is used to shut off all coolant and air. Confirm that on your machine.');
  return { code: [`O${String(g.o).padStart(4, '0')}`, `(${M.name}${g.off ? ' ' + g.off : ''})`, `(X0 Y0 ${ZERO[g.zero]})`, ...notes, ...out, 'G90', fan ? 'M30' : 'M99'].join('\n'), warn: warn.map(x => x.replace(/^(UNIT \d+: )([a-z])/, (_, a, b) => a + b.toUpperCase())) };
}

// ---------- a small control that reads the finished code ----------
function control(txt) {
  const V = {}, at = { X: 0, Y: 0, Z: 0 }, mv = [], L = txt.split('\n'), stack = []; let g = null, abs = null, rpm = 0, spin = false, F = 0, T = 0, H = 0, off = '', cyc = null, rigid = 0, lifted = false, i = 0, left = 5e5, cool = false;
  const bad = m => { throw new Error(m); };
  const evaluate = s => { let p = 0; const atom = () => { if (s[p] === '-') { p++; return -atom(); } if (s[p] === '[') { p++; const v = sum(); if (s[p++] !== ']') bad('bracket in ' + s); return v; } let m = /^#(\d+)/.exec(s.slice(p)); if (m) { p += m[0].length; if (V[m[1]] === undefined) bad('#' + m[1] + ' is empty'); return V[m[1]]; } m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(p)); if (!m) bad('cannot read ' + s); p += m[0].length; return +m[0]; }, mul = () => { let v = atom(); while (s[p] === '*' || s[p] === '/') v = s[p++] === '*' ? v * atom() : v / atom(); return v; }, sum = () => { let v = mul(); while (s[p] === '+' || s[p] === '-') v = s[p++] === '+' ? v + mul() : v - mul(); return v; }; const v = sum(); if (p !== s.length) bad('cannot read ' + s); return v; };
  const move = (to, kind, extra = {}) => { if (!lifted && (to.X !== at.X || to.Y !== at.Y)) bad('moves before Z is home'); mv.push({ k: kind, a: { ...at }, b: { ...at, ...to }, rpm: spin ? rpm : 0, F, T, H, off, cool, ...extra }); Object.assign(at, to); };
  while (i < L.length) {
    if (!--left) bad('never ends'); const raw = L[i++]; if (!/^[A-Z0-9 #=\[\]()+\-*\/.,]*$/.test(raw)) bad('character in ' + raw); const s = raw.replace(/\(.*?\)/g, '').trim(); if (!s || /^O\d/.test(s)) continue; let m;
    if (m = /^#(\d+)=(.+)$/.exec(s)) { V[m[1]] = evaluate(m[2]); continue; }
    if (m = /^WHILE\[(.+)LT(.+)\]DO(\d)$/.exec(s)) { if (evaluate(m[1]) < evaluate(m[2])) stack.push([m[3], i - 1]); else { while (L[i] !== 'END' + m[3]) if (++i >= L.length) bad('no END'); i++; } continue; }
    if (m = /^END(\d)$/.exec(s)) { const t = stack.pop(); if (!t || t[0] !== m[1]) bad('END does not match'); i = t[1]; continue; }
    if (s === 'M99' || s === 'M30') { if (!abs || spin || cool || cyc || stack.length || i !== L.length) bad('does not end clean'); return { mv, end: s }; }
    const w = {}, re = /([A-Z])(-?#\d+|-?\[(?:[^\[\]]|\[(?:[^\[\]]|\[[^\]]*\])*\])*\]|-?\d+\.?\d*|-?\.\d+)/g; let q, rest = s; while (q = re.exec(s)) { rest = rest.replace(q[0], ''); (w[q[1]] = w[q[1]] || []).push(evaluate(q[2])); } if (rest.trim()) bad('cannot read ' + s);
    const G = w.G || [], Ms = w.M || [], has = k => w[k] && w[k].length; let home = false, start = null;
    for (const x of G) { if (x === 0 || x === 1 || x === 3) g = x; else if (x === 90) abs = true; else if (x === 91) abs = false; else if (x === 28) home = true; else if (x === 80) cyc = null; else if (x === 81 || x === 83 || x === 84) start = x; else if (x >= 54 && x <= 59) off = 'G' + x; else if (x === 43) { if (!has('H')) bad('G43 with no H'); H = w.H[0]; if (T && H !== T) bad('H does not match the tool'); } else if (![94, 98].includes(x)) bad('G' + x); }
    if (has('S')) rpm = w.S[0]; if (has('F')) F = w.F[0]; if (has('T')) T = w.T[0];
    for (const x of Ms) { if (x === 3) { if (!rpm) bad('M3 with no speed'); spin = true; } else if (x === 5) spin = false; else if (x === 6) { if (spin || cool || !lifted) bad('tool change not safe'); H = 0; } else if (x === 9) cool = false; else if ([8, 50, 51, 81].includes(x)) cool = true; else if (x === 29) rigid = rpm; else if (x !== 1) bad('M' + x); }
    if (home) { if (abs || w.Z[0] !== 0 || has('X') || has('Y')) bad('home'); at.Z = 99; lifted = true; cyc = null; rigid = 0; continue; }
    const to = {}; for (const k of 'XYZ') if (has(k)) to[k] = w[k][0];
    if (start) { if (!abs || !has('Z') || !has('R') || !F || !H) bad('cycle'); if (start === 84 && !rigid) bad('tapping with no M29'); if (start === 83 && !(w.Q && w.Q[0] > 0)) bad('no peck'); cyc = { G: start, Z: to.Z, R: w.R[0], Q: has('Q') ? w.Q[0] : 0, back: at.Z }; delete to.Z; }
    if (cyc) { if (cyc.R > cyc.back || cyc.Z > cyc.R) bad('cycle heights'); if (start || has('X') || has('Y')) { move(to, 'rapid'); mv.push({ k: 'hole', cyc: { ...cyc }, a: { ...at }, b: { ...at }, rpm: cyc.G === 84 ? rigid : spin ? rpm : 0, F, T, H, off, cool }); } continue; }
    if (!Object.keys(to).length && g !== 3) continue; if (!abs) bad('incremental move'); if (to.Z !== undefined && !H) bad('no tool length');
    if (g === 0) move(to, 'rapid'); else { if (!spin || !F) bad('cuts with no speed or feed'); if (g === 1) move(to, 'cut'); else if (has('I')) { if (has('X') || has('Y')) bad('arc'); move(to, 'circle', { I: w.I[0] }); } else if (G.length || has('X') || has('Y')) bad('arc'); }
  }
  bad('no M99 or M30');
}

// ---------- pictures, drawn from the code itself ----------
function top(mv) {
  const pts = [], cut = mv.filter(m => m.k !== 'rapid'); cut.forEach(m => { const r = m.k === 'circle' ? Math.abs(m.I) : 0, x = m.a.X + (m.I || 0), y = m.a.Y; if (r) pts.push([x - r, y - r], [x + r, y + r]); else pts.push([m.a.X, m.a.Y], [m.b.X, m.b.Y]); }); pts.push([0, 0]);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), q = Math.min(290 / Math.max(x1 - x0, .01), 230 / Math.max(y1 - y0, .01), 120), W = 360, H = (y1 - y0) * q + 70, X = x => (W - (x1 - x0) * q) / 2 + (x - x0) * q, Y = y => 35 + (y1 - y) * q, seen = new Set(), o = [];
  const n = v => v.toFixed(1); cut.forEach(m => { const s = m.k === 'hole' ? `<circle cx="${n(X(m.a.X))}" cy="${n(Y(m.a.Y))}" r="7" fill="#8df5c4" stroke="var(--act)" stroke-width="2"/>` : m.k === 'circle' ? `<circle cx="${n(X(m.a.X + m.I))}" cy="${n(Y(m.a.Y))}" r="${n(Math.abs(m.I) * q)}" fill="none" stroke="var(--act)" stroke-width="2"/>` : m.a.X === m.b.X && m.a.Y === m.b.Y ? '' : `<path d="M${n(X(m.a.X))} ${n(Y(m.a.Y))}L${n(X(m.b.X))} ${n(Y(m.b.Y))}" stroke="var(--act)" stroke-width="2"/>`; if (s && !seen.has(s) && seen.size < 900) { seen.add(s); o.push(s); } });
  const zx = X(0), zy = Y(0); const thin = o.length > 60; return `<svg viewBox="0 0 ${W} ${n(H)}" role="img" aria-label="Top view of where the middle of each tool goes">${o.map(x => thin ? x.replace('stroke-width="2"', 'stroke-width=".7"') : x).join('')}<path d="M${n(zx - 12)} ${n(zy)}H${n(zx + 12)}M${n(zx)} ${n(zy - 12)}V${n(zy + 12)}" stroke="#ff8a5c" stroke-width="3"/><text x="${n(Math.min(zx + 10, 300))}" y="${n(Math.max(zy - 10, 14))}" font-size="14" font-weight="600" fill="var(--ink)">X0 Y0</text></svg>`;
}
function make(g) { const r = write(g); try { r.run = control(r.code); } catch (e) { return { err: 'This one did not pass its own check, so the code is hidden. Change a number and try again. (' + e.message + ')' }; } r.count = r.code.split('\n').length; r.fig = top(r.run.mv); return r; }
const MC = { play, value, wrong, make, write, control, slope, thread, MACH }; root.MC = MC; if (typeof module !== 'undefined') module.exports = MC;
})(typeof window !== 'undefined' ? window : globalThis);
