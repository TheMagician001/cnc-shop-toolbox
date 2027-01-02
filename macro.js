// Code maker: asks for the job, then writes a small macro program to type into the control.
// First job: a slope cut in steps, feeding back and forth. The loop follows a program Ricardo wrote by hand.
// Every program must pass the test that runs it line by line and compares the cut with the slope that was asked for.
(function (root) {
const TR = root.TR || (typeof require !== 'undefined' ? require('./trig.js') : null), { JOBS } = TR;
const rad = a => a * Math.PI / 180;
const n4 = x => { const s = (Math.round(x * 1e4) / 1e4 + 0).toFixed(4).replace(/0+$/, ''); return s === '-0.' ? '0.' : s; };
const show = x => n4(x).replace(/^(-?)0\.(?=\d)/, '$1.').replace(/\.$/, '').replace(/^$/, '0');
const DIRS = { xp: ['X', 'Y', 1], xm: ['X', 'Y', -1], yp: ['Y', 'X', 1], ym: ['Y', 'X', -1] };
const KIND = { ball: 'BALL MILL', button: 'BUTTON CUTTER', square: 'SQUARE END MILL' };
// r is the round edge on the tool: half a ball mill, half a button insert, nothing on a square end mill
function slope(k, kind) {
  const whole = x => Math.abs(x - Math.round(x)) < 1e-9, R = k.D / 2, r = kind === 'ball' ? R : kind === 'button' ? k.I / 2 : 0;
  if (!(k.A >= 5 && k.A <= 85)) return { err: 'Enter an angle from 5 to 85 degrees.' };
  if (!(k.Z > 0 && k.Z <= 10)) return { err: 'Enter how deep the slope goes, as a plus number.' };
  if (!(k.D > 0 && k.D <= 12)) return { err: 'Enter the cutter diameter.' };
  if (kind === 'button' && !(k.I > 0 && k.I <= k.D)) return { err: 'The insert size has to be smaller than the cutter.' };
  if (!(Math.abs(k.b - k.a) > 1e-6)) return { err: 'The two ends of the part cannot be the same.' };
  if (!(k.s >= .0005 && k.s <= k.Z)) return { err: 'The step down has to be at least .0005, and not more than the slope depth.' };
  if (!(k.C > 0 && k.C <= 5000)) return { err: 'Enter the surface speed in SFM.' };
  if (!(k.F > 0)) return { err: 'Enter the feed in inches per minute.' };
  if (!(k.H >= 1 && whole(k.H))) return { err: 'Enter the tool length offset (H) as a whole number.' };
  if (!(k.O >= 1 && k.O <= 7999 && whole(k.O))) return { err: 'Enter a program number from 1 to 7999.' };
  const rpm = Math.round(k.C * 12 / (3.1416 * k.D)), [U, V, dir] = DIRS[k.q], A = rad(k.A), N = 2 * Math.ceil((k.Z / k.s + 1) / 2 - 1e-9), dz = k.Z / (N - 1), du = dz / Math.tan(A), along = dz / Math.sin(A);
  if (r && along > r) return { err: 'That step is too big for this tool and angle. Use a smaller step down.' };
  const ridge = r ? r - Math.sqrt(r * r - along * along / 4) : dz * Math.cos(A), shift = R - r + r * Math.sin(A), drop = r * (1 - Math.cos(A)), wide = k.Z / Math.tan(A), side = Math.max(0, (wide - shift - R) * Math.tan(A));
  const lo = Math.min(k.a, k.b) - R - .1, hi = Math.max(k.a, k.b) + R + .1, mins = N * (hi - lo) / k.F;
  return { rpm, U, V, dir, R, r, N, dz, du, ridge, shift, drop, wide, side, lo, hi, mins, start: k.T + dir * shift, last: k.T + dir * (shift + wide), deep: -k.Z - drop };
}
function code(k, kind, s) {
  const { U, V } = s, at = `${U}[#113+#106*#100*#112] Z[#114-#100*#111]`;
  return [`O${String(Math.round(k.O)).padStart(4, '0')} (SLOPE - ${KIND[kind]})`, '(WRITTEN FOR THIS TOOL)', ...(kind === 'button' ? [`(CUTTER DIA ${n4(k.D)}  RADIUS ${n4(s.R)})`, `(INSERT DIA ${n4(k.I)}  RADIUS ${n4(s.r)})`] : [`(TOOL DIA ${n4(k.D)}  RADIUS ${n4(s.R)})`, kind === 'ball' ? `(BALL RADIUS ${n4(s.r)})` : '(SHARP CORNER, NO CORNER RADIUS)']), `(TOOL OFFSET H${Math.round(k.H)})`, `(${n4(k.C)} SFM IS ${s.rpm} RPM)`, `(${n4(k.A)} DEG UP FROM FLAT, ${n4(k.Z)} DEEP)`, '(DIFFERENT TOOL - MAKE A NEW PROGRAM)', `(${U} AND ${V} ZERO FROM MAIN PROGRAM)`, '(Z0 IS TOP OF SLOPE)', '(TOUCH TOOL OFF AT ITS TIP)',
    '(NUMBERS FOR THIS JOB)', `#101=${n4(k.A)} (ANGLE UP FROM FLAT)`, `#102=${n4(k.Z)} (SLOPE DEPTH)`, `#103=${n4(k.D)} (CUTTER DIAMETER)`, `#104=${n4(s.r)} (ROUND EDGE RADIUS)`, `#105=${n4(k.T)} (${U} AT TOP OF SLOPE)`, `#106=${s.dir} (1 IS DOWN TO ${U}+, -1 TO ${U}-)`, `#107=${n4(k.s)} (BIGGEST STEP DOWN)`, `#108=${n4(s.hi)} (${V} START, OFF PART)`, `#109=${n4(s.lo)} (${V} END, OFF PART)`, `#115=${n4(k.F)} (FEED IN PER MIN)`, `#116=${n4(k.C)} (SFM)`,
    '(MATH - DO NOT CHANGE)', '#110=2*FUP[[#102/#107+1]/2] (PASSES)', '#111=#102/[#110-1] (STEP DOWN)', '#112=#111/TAN[#101] (STEP OVER)', `#113=#105+#106*[#103/2-#104+#104*SIN[#101]] (${U} SHIFT)`, '#114=#104*[COS[#101]-1] (Z SHIFT)', '#117=ROUND[#116*12/[3.1416*#103]] (RPM)', '#100=0 (PASS COUNTER)',
    '(START ABOVE AND OFF THE PART)', 'G91 G28 Z0', 'G90 G94 G17 G40 G80', 'S#117 M3', `G0 ${U}#113 ${V}#108`, `G43 Z1. H${Math.round(k.H)}`, 'Z0.1',
    '(CUT BACK AND FORTH)', 'WHILE[#100LT#110]DO1', `G1 ${at} F#115`, `${V}#109`, '#100=#100+1', at, `${V}#108`, '#100=#100+1', 'END1',
    '(GO HOME)', 'G0 Z1.', 'G91 G28 Z0', 'G90', 'M99', '%'].join('\n');
}
// Side view, always drawn downhill to the right
function pic(k, s) {
  const A = rad(k.A), m = Math.min(190 / s.wide, 120 / k.Z), w = s.wide * m, h = k.Z * m, x0 = 120, y0 = 90, big = Math.min(1, 62 / (s.R * m)), R = s.R * m * big, r = s.r * m * big, cx = x0 + w * .5 + (R - r) + r * Math.sin(A), cy = y0 + h * .5 - r * Math.cos(A), b = cy + r, top = Math.max(18, b - Math.max(2.1 * r, 70));
  const t = `M${cx - R} ${top}V${b - r}A${r} ${r} 0 0 0 ${cx - R + r} ${b}H${cx + R - r}A${r} ${r} 0 0 0 ${cx + R} ${b - r}V${top}Z`, tx = (x, y, q, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="14" font-weight="600" fill="var(--ink)">${q}</text>`, W = Math.max(x0 + w + 80, cx + R + 16), H = y0 + h + 62;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Side view of the slope, with the tool touching it partway down"><path d="M14 ${y0}H${x0}L${x0 + w} ${y0 + h}V${y0 + h + 34}H14Z" fill="#8b90a9"/><path d="${t}" fill="#dfe3ff" fill-opacity=".9" stroke="#2434a8" stroke-width="2"/><path d="M${x0} ${y0}L${x0 + w} ${y0 + h}" stroke="#ff8a5c" stroke-width="3"/><circle cx="${x0}" cy="${y0}" r="5" fill="#ff8a5c"/>${tx(x0 - 6, y0 - 12, `Top edge, Z0`, 'end')}<text x="24" y="${y0 + 24}" font-size="14" font-weight="600" fill="#14162b">Part</text>${tx(Math.min(x0 + w + 8, W - 50), y0 + h + 52, `${s.U}${s.dir > 0 ? '+' : '−'} →`, 'middle')}</svg>`;
}
// Diameter, speed, feed and tool offset are kept apart for each tool, so one tool's numbers never end up in another tool's program.
const own = (kind, n) => n + '_' + kind;
// Top view, X to the right and Y up, the way you stand at the machine
function plan(k, s) {
  const P = (u, v) => { const a = s.dir * u, [x, y] = s.U === 'X' ? [a, v] : [v, a]; return [x, -y]; }, pts = [[-70, 0], [70, 130], [-70, 130], [70, 0], [0, -22], [70, 152]].map(q => P(...q)), x0 = Math.min(...pts.map(p => p[0])), y0 = Math.min(...pts.map(p => p[1])), W = Math.max(...pts.map(p => p[0])) - x0, H = Math.max(...pts.map(p => p[1])) - y0, L = 74, T = 40;
  const S = (u, v) => { const [x, y] = P(u, v); return [x - x0 + L, y - y0 + T]; }, box = (u1, v1, u2, v2, fill) => { const a = S(u1, v1), b = S(u2, v2); return `<rect x="${Math.min(a[0], b[0])}" y="${Math.min(a[1], b[1])}" width="${Math.abs(a[0] - b[0])}" height="${Math.abs(a[1] - b[1])}" fill="${fill}"/>`; };
  const tx = (x, y, q, a) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="14" font-weight="600" fill="var(--ink)">${q}</text>`, path = []; for (let i = 0; i < 6; i++) { const u = 8 + i * 11, e = i % 2 ? [-15, 145] : [145, -15]; path.push(S(u, e[0]), S(u, e[1])); }
  const lo = Math.min(k.a, k.b), hi = Math.max(k.a, k.b), e1 = S(0, 0), e2 = S(0, 130), t0 = S(0, 150), t1 = S(0, -18), n = (c, x) => c + show(x), flat = s.U === 'X';
  const ends = flat ? tx(L - 8, e1[1] + 5, n('Y', lo), 'end') + tx(L - 8, e2[1] + 5, n('Y', hi), 'end') : tx(e1[0], T - 12, n('X', lo), 'middle') + tx(e2[0], T - 12, n('X', hi), 'middle'), top = flat ? tx(t0[0], T - 12, `Top edge ${n('X', k.T)}`, 'middle') : tx(L - 4, t0[1] + 5, n('Y', k.T), 'end');
  return `<svg viewBox="0 0 ${W + L + 30} ${H + T + 20}" role="img" aria-label="Top view of the part, with the tool feeding back and forth across the slope">${box(-70, 0, 0, 130, '#8b90a9')}${box(0, 0, 70, 130, '#b9bdd1')}<path d="M${path.map(p => p.join(' ')).join('L')}" fill="none" stroke="#2434a8" stroke-width="2.5"/><path d="M${t0.join(' ')}L${t1.join(' ')}" stroke="#ff8a5c" stroke-width="3"/>${ends}${top}</svg>`;
}
const cap = t => `<p style="margin:14px 0 4px;text-align:center;font-weight:600">${t}</p>`;
const run = kind => q => { const k = { ...q }; for (const n of ['D', 'C', 'F', 'H']) k[n] = q[own(kind, n)] ?? q[n]; for (const n of ['A', 'Z', 'D', 'T', 's', 'F', 'C']) k[n] = Math.round(k[n] * 1e4) / 1e4; const s = slope(k, kind); if (s.err) return s; const e = show, { U, V } = s, c = code(k, kind, s), warn = [];
  if (kind === 'button' && s.side + s.drop > s.r + 1e-9) warn.push(`Rough the corner off first. If it is still square, the side of the cutter body would hit metal about ${e(s.side + s.drop)} tall, and the inserts only cut ${e(s.r)} up.`);
  else if (s.side > 0) warn.push(`This slope is wider than the tool covers. If the corner is still square, the side of the tool will cut up to ${e(s.side + s.drop)} tall. Rough it off first.`);
  warn.push(`The tip goes down to Z${e(s.deep)}${s.drop > 1e-9 ? `, which is ${e(s.drop)} below the slope` : ''}. Make sure nothing is under it, like the vise or a step on the part.`, `The tool runs ${V}${e(s.hi)} to ${V}${e(s.lo)}, past both ends of the part, so the tool clears before it steps down. Keep clamps out of the way.`);
  if (s.rpm > 10000) warn.push(`This needs ${s.rpm} RPM. Check that your machine can turn that fast.`);
  return { out: [['Passes', String(s.N)], ['Spindle speed', s.rpm + ' RPM'], [`First pass`, `${U}${e(s.start)}, Z${e(-s.drop)}`], ['Last pass', `${U}${e(s.last)}, Z${e(s.deep)}`], [s.r ? 'Ridges left' : 'Stairs left', s.ridge < .0001 ? 'under .0001 in.' : 'about ' + s.ridge.toFixed(4).replace(/^0/, '') + ' in.'], ['Cutting time', s.mins < 1 ? 'under a minute' : `about ${Math.round(s.mins)} min`]], code: c, warn, fig: cap('Top view') + plan(k, s) + cap('Side view') + pic(k, s),
    lines: [`RPM: ${e(k.C)} SFM × 12 ÷ (3.1416 × ${e(k.D)}) = ${s.rpm}`, `Passes: ${e(k.Z)} deep ÷ ${e(k.s)} a step, plus one at the top, rounded up to an even number = ${s.N}`, `Exact step down: ${e(k.Z)} ÷ ${s.N - 1} steps = ${s.dz.toFixed(5).replace(/^0/, '')}`, `Step over: step down ÷ tan(${e(k.A)}°) = ${s.du.toFixed(5).replace(/^0/, '')}`, `Sideways shift: ${s.r ? `${e(s.R)} − ${e(s.r)} + ${e(s.r)} × sin(${e(k.A)}°)` : 'half the cutter'} = ${e(s.shift)}`, ...(s.r ? [`Tip sits lower by ${e(s.r)} × (1 − cos(${e(k.A)}°)) = ${e(s.drop)}`] : [])],
    why: `${s.r ? `The RPM uses the full cutter diameter. On this slope the tool touches closer to its center, where it is about ${e(2 * s.shift)} across, so the real surface speed there is about ${Math.round(k.C * s.shift / s.R)} SFM. ` : ''}${s.r ? 'A round edge touches the slope partway up its curve, not at its lowest point. So the tool sits off to the side and a little low, and the program works that out. ' : 'A square end mill cuts at its corner, so it only shifts over by half the cutter. It leaves small stairs. '}Each pass is figured from the start, so rounding cannot add up. Pass 10 is always 9 steps from the top. The variables #100 to #117 are shared with other programs, so check that your main program does not use them. This is a subprogram, so the main program has to load the tool and set the work offset first, then call it with M98 P${Math.round(k.O)}. It has no coolant code. This one is still being tested, so show it to your foreman before you run it.` }; };
const ends = kind => [['T', 'U at top of slope', '0'], ['a', 'V at one end of part', '0'], ['b', 'V at other end of part', '4'], ['s', 'Z step down, at most', '.02'], [own(kind, 'C'), 'Surface speed (SFM)', ''], [own(kind, 'F'), 'Feed (in./min)', ''], [own(kind, 'H'), 'Tool offset (H)', ''], ['O', 'Program number', '']], first = [['A', 'Angle up from flat', '30', true], ['Z', 'Z depth of slope', '.5']];
const picks = ['q', Object.keys(DIRS), ['Slopes down to X+', 'Slopes down to X−', 'Slopes down to Y+', 'Slopes down to Y−'], 'xp'], ref = 'Prove it out first. Check it on the graphics, then run it above the part in single block with your hand on feed hold.';
// U is the axis the slope runs down, V is the axis the tool feeds along. The boxes show the real letters.
const say = (key, n, v) => n.replace(/^U/, DIRS[v.q][0]).replace(/^V/, DIRS[v.q][1]);
const about = 'Fill in the boxes and it writes the program. It feeds back and forth and steps down to cut a slope. This is a first version to try out.';
JOBS.slope = { name: 'Slope program', tag: 'Writes a macro to cut an angle in steps', mode: 'Ball mill', about, ref, picks, say, fields: [...first, [own('ball', 'D'), 'Ball mill diameter', '.5'], ...ends('ball')], run: run('ball'),
  alt: [{ mode: 'Button cutter', about, picks, say, fields: [...first, [own('button', 'D'), 'Cutter diameter', '2'], ['I', 'Insert size', '.5'], ...ends('button')], run: run('button') }, { mode: 'Square end mill', about, picks, say, fields: [...first, [own('square', 'D'), 'Cutter diameter', '.5'], ...ends('square')], run: run('square') }] };
const M = { slope, code }; root.MC = M; if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
