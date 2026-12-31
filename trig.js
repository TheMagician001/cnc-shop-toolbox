// Triangle maths. Every solver returns {v, steps, pic} or {err}. Angles are in degrees.
(function (root) {
const D = Math.PI / 180, sin = a => Math.sin(a * D), cos = a => Math.cos(a * D), tan = a => Math.tan(a * D);
const asin = x => Math.asin(Math.max(-1, Math.min(1, x))) / D, acos = x => Math.acos(Math.max(-1, Math.min(1, x))) / D, atan = x => Math.atan(x) / D;
const f = n => { const r = Math.round(n * 1e4) / 1e4; return (r === 0 ? 0 : r).toFixed(4).replace(/\.?0+$/, ''); };
const dms = a => { let m = Math.round(a * 60); return `${Math.floor(m / 60)}° ${m % 60}′`; };
// "3", ".375", "3/8" and "1-1/2" all work; an angle can be "30-15" for 30 degrees 15 minutes
function parse(s, ang) {
  s = String(s || '').trim(); let m;
  if ((m = /^(-?)(\d+)-(\d+)\/(\d+)$/.exec(s)) && +m[4]) return (m[1] ? -1 : 1) * (+m[2] + m[3] / m[4]);
  if ((m = /^(-?\d*\.?\d+)\/(\d*\.?\d+)$/.exec(s)) && +m[2]) return m[1] / m[2];
  if (ang && (m = /^(\d+)-(\d+)$/.exec(s)) && +m[2] < 60) return +m[1] + m[2] / 60;
  if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return parseFloat(s); return null;
}
const st = (find, val, lines, why, keys) => ({ find, val, lines, why, keys });
const sq = n => `${f(n)} × ${f(n)} = ${f(n * n)}`;
// Right triangle: a upright, b bottom, c long side, A bottom-left angle, B top angle
function right(k) {
  const n = Object.keys(k), v = { ...k }, s = []; if (n.length < 2) return { need: 1 };
  if (n.some(x => !(k[x] > 0))) return { err: 'Lengths and angles have to be more than zero.' };
  for (const x of ['A', 'B']) if (k[x] >= 90) return { err: 'With a square corner, the other two angles are each less than 90°.' };
  const sides = n.filter(x => 'abc'.includes(x)); if (!sides.length) return { err: 'Two angles give the shape but not the size. Clear one angle and enter a length.' };
  let pic;
  if (sides.length === 2) {
    if (k.c && Math.max(k.a || 0, k.b || 0) >= k.c) return { err: 'The long side sits across from the square corner, so it has to be the longest. Check which number goes where.' };
    const big = 'Build a square on each side of the triangle. When the corner is square, the two smaller squares together cover exactly the same area as the big one. '; pic = 'squares';
    if (!k.c) { v.c = Math.hypot(k.a, k.b); s.push(st('Long side', v.c, [`Square the bottom: ${sq(k.b)}`, `Square the upright: ${sq(k.a)}`, `Add them: ${f(k.b * k.b + k.a * k.a)}`, `Square root: ${f(v.c)}`], big + 'Adding gives you the big square, and the square root turns that area back into a length.', [f(k.b), 'x²', '+', f(k.a), 'x²', '=', '√'])); }
    else { const m = k.a ? 'b' : 'a', o = k.a ? 'a' : 'b', N = m === 'a' ? 'Upright' : 'Bottom', O = o === 'a' ? 'upright' : 'bottom'; v[m] = Math.sqrt(k.c * k.c - k[o] * k[o]); s.push(st(N, v[m], [`Square the long side: ${sq(k.c)}`, `Square the ${O}: ${sq(k[o])}`, `Subtract: ${f(k.c * k.c - k[o] * k[o])}`, `Square root: ${f(v[m])}`], big + 'You already have the big square, so take away the one you know. What is left belongs to the side you are missing.', [f(k.c), 'x²', '−', f(k[o]), 'x²', '=', '√'])); }
    const way = !k.c ? ['tan', v.a / v.b, 'upright ÷ bottom', v.a, v.b] : k.a ? ['sin', k.a / k.c, 'upright ÷ long side', k.a, k.c] : ['cos', k.b / k.c, 'bottom ÷ long side', k.b, k.c];
    v.A = { tan: atan, sin: asin, cos: acos }[way[0]](way[1]); v.B = 90 - v.A;
    s.push(st('Bottom angle', v.A, [`${way[2]}: ${f(way[3])} ÷ ${f(way[4])} = ${f(way[1])}`, `${way[0]}⁻¹ of ${f(way[1])} = ${f(v.A)}°`], `Dividing the sides throws away the size and keeps only the steepness. Every triangle this steep gives ${f(way[1])}, and ${way[0]}⁻¹ looks up the angle that goes with it.`, [f(way[3]), '÷', f(way[4]), '=', way[0] + '⁻¹']));
    s.push(st('Top angle', v.B, [`90 − ${f(v.A)} = ${f(v.B)}°`], 'The three corners of any triangle add up to 180°. The square corner uses 90, so the other two share the 90 that is left.'));
  } else {
    pic = 'ratio'; const half = 'The three corners add up to 180°. The square corner uses 90, so the other two share the 90 that is left.';
    if (k.B) { v.A = 90 - k.B; s.push(st('Bottom angle', v.A, [`90 − ${f(k.B)} = ${f(v.A)}°`], half)); }
    const A = v.A, S = sin(A), C = cos(A), T = tan(A), g = sides[0], x = k[g];
    const up = (fn, r, p, q) => `At ${f(A)}°, the ${p} is always ${f(r)} times the ${q}, whether the triangle fits on a fingernail or fills the table. That number is what ${fn} gives you.`;
    const mul = (N, key, fn, r, p, q) => { v[key] = x * r; s.push(st(N, x * r, [`${fn} ${f(A)}° = ${f(r)}`, `${f(x)} × ${f(r)} = ${f(x * r)}`], up(fn, r, p, q), [f(A), fn, '×', f(x), '='])); };
    const div = (N, key, fn, r, p, q) => { v[key] = x / r; s.push(st(N, x / r, [`${fn} ${f(A)}° = ${f(r)}`, `${f(x)} ÷ ${f(r)} = ${f(x / r)}`], up(fn, r, p, q) + ` Here you have the ${p}, so divide to work back to the ${q}.`, [f(x), '÷', f(A), fn, '='])); };
    if (g === 'c') { mul('Upright', 'a', 'sin', S, 'upright', 'long side'); mul('Bottom', 'b', 'cos', C, 'bottom', 'long side'); }
    if (g === 'a') { div('Long side', 'c', 'sin', S, 'upright', 'long side'); div('Bottom', 'b', 'tan', T, 'upright', 'bottom'); }
    if (g === 'b') { div('Long side', 'c', 'cos', C, 'bottom', 'long side'); mul('Upright', 'a', 'tan', T, 'upright', 'bottom'); }
    if (!k.B) { v.B = 90 - A; s.push(st('Top angle', v.B, [`90 − ${f(A)} = ${f(v.B)}°`], half)); }
  }
  return { v, steps: s, pic };
}
// Any triangle: side a is across from corner A, and so on
function any(k, alt) {
  const n = Object.keys(k), v = { ...k }, s = []; if (n.length < 3) return { need: 1 };
  if (n.some(x => !(k[x] > 0))) return { err: 'Lengths and angles have to be more than zero.' };
  const L = ['a', 'b', 'c'], U = { a: 'A', b: 'B', c: 'C' }, S = L.filter(x => k[x]), G = L.filter(x => k[U[x]]);
  if (!S.length) return { err: 'Three angles give the shape but not the size. Clear one and enter a length.' };
  if (G.reduce((t, x) => t + k[U[x]], 0) >= 180) return { err: 'The corners of a triangle add up to 180°, so these angles leave no room for the last one.' };
  const rest = () => { const m = L.find(x => !v[U[x]]); if (!m) return; const o = L.filter(x => x !== m).map(x => v[U[x]]); v[U[m]] = 180 - o[0] - o[1]; s.push(st('Corner ' + U[m], v[U[m]], [`180 − ${f(o[0])} − ${f(o[1])} = ${f(v[U[m]])}°`], 'The three corners of any triangle add up to 180°.')); };
  const cosAng = m => { const [p, q] = L.filter(x => x !== m), P = v[p], Q = v[q], M = v[m], r = (P * P + Q * Q - M * M) / (2 * P * Q); v[U[m]] = acos(r); s.push(st('Corner ' + U[m], v[U[m]], [`${f(P)}² + ${f(Q)}² − ${f(M)}² = ${f(P * P + Q * Q - M * M)}`, `2 × ${f(P)} × ${f(Q)} = ${f(2 * P * Q)}`, `Divide: ${f(r)}`, `cos⁻¹ = ${f(v[U[m]])}°`], `If corner ${U[m]} were square, the first line would come out to zero. ${Math.abs(r) < 1e-6 ? 'It does, so this one is square.' : r > 0 ? 'It is above zero, so the corner is tighter than 90°.' : 'It is below zero, so the corner is wider than 90°.'}`)); };
  const law = (m, kn) => { const c = v[kn] / sin(v[U[kn]]); v[m] = c * sin(v[U[m]]); s.push(st('Side ' + m, v[m], [`${f(v[kn])} ÷ sin ${f(v[U[kn]])}° = ${f(c)}`, `${f(c)} × sin ${f(v[U[m]])}° = ${f(v[m])}`], 'In any triangle, a side divided by the sin of the corner across from it gives the same number all three times. Get that number from the pair you know, then use it on the side you need.')); };
  if (S.length === 3) { const m = [...L].sort((x, y) => k[y] - k[x]); if (k[m[0]] >= k[m[1]] + k[m[2]]) return { err: 'The longest side has to be shorter than the other two added together, or the ends never meet.' }; cosAng(m[0]); cosAng(m[1]); rest(); }
  else if (S.length === 1) { rest(); L.filter(x => !k[x]).forEach(m => law(m, S[0])); }
  else {
    const g = G[0];
    if (!S.includes(g)) { const [p, q] = S, P = k[p], Q = k[q], an = k[U[g]], base = P * P + Q * Q, fix = 2 * P * Q * cos(an); v[g] = Math.sqrt(base - fix); s.push(st('Side ' + g, v[g], [`${f(P)}² + ${f(Q)}² = ${f(base)}`, `2 × ${f(P)} × ${f(Q)} × cos ${f(an)}° = ${f(fix)}`, `Subtract: ${f(base - fix)}`, `Square root: ${f(v[g])}`], 'This is the square-corner rule with a correction. The first line is what you would use if the corner were 90°. The second line adjusts for how far from square it really is, and at exactly 90° it is zero.')); const small = P < Q ? p : q; cosAng(small); rest(); }
    else { const o = S.find(x => x !== g), r = k[o] * sin(k[U[g]]) / k[g]; if (r > 1 + 1e-9) return { err: `Side ${g} is too short to reach. Check the numbers, or which corner the angle belongs to.` };
      const one = asin(r), two = 180 - one, both = r < 1 - 1e-9 && two + k[U[g]] < 180 - 1e-9, use = both && alt ? two : one; v[U[o]] = use; s.push(st('Corner ' + U[o], use, [`${f(k[o])} × sin ${f(k[U[g]])}° ÷ ${f(k[g])} = ${f(r)}`, `sin⁻¹ = ${f(one)}°`, ...(both && alt ? [`180 − ${f(one)} = ${f(two)}°`] : [])], both ? 'Two different triangles fit these three numbers, because the short side can swing in or out like a door. Compare with the print to pick the right one.' : 'In any triangle, a side divided by the sin of the corner across from it gives the same number all three times.')); rest(); law(L.find(x => !k[x]), g); return { v, steps: s, pic: 'scale', both }; }
  }
  return { v, steps: s, pic: 'scale' };
}
const JOBS = {
  csk: { name: 'Countersink comp', about: 'How far to move Z to change the countersink diameter.', fields: [['c', 'Change diameter by (in.)', '.01'], ['t', 'Countersink angle', '90', 1]], picks: ['t', ['60', '82', '90', '100', '110', '118', '120', '135']],
    run: k => { if (!k.c) return { err: 'Enter how much the diameter has to change. Use a minus to make it smaller.' }; if (!(k.t > 0 && k.t < 180)) return { err: 'The countersink angle has to be between 0 and 180.' };
      const up = k.c > 0, c = Math.abs(k.c), n = 2 * tan(k.t / 2), z = c / n, cut = Math.floor(z * 1e4 + 1e-6) / 1e4, s = x => x.toFixed(4).replace(/^0/, '');
      if (!cut) return { err: 'That change is less than a tenth in Z.' };
      return { out: [[up ? 'Go deeper' : 'Back off', (up ? 'Z−' : 'Z+') + s(cut)], ['Before rounding', z.toFixed(6).replace(/^0/, '')]], lines: [`Half the angle: ${f(k.t / 2)}°`, `2 × tan ${f(k.t / 2)}° = ${n.toFixed(4)}`, `${s(c)} ÷ ${n.toFixed(4)} = ${z.toFixed(6).replace(/^0/, '')}`], why: `Split the countersink down the middle and each half is a triangle with a square corner. The depth is the upright side and half the diameter is the other. tan of half the angle tells you how fast the radius grows as you go down, and the 2 turns radius into diameter. So at ${f(k.t)}°, every .001 in Z changes the diameter by ${s(n / 1000)}. The answer is rounded down to a tenth, so a cut stops just short of size instead of going past it. ${up ? '' : 'Backing off only helps the next part. It cannot shrink one that is already cut.'}` }; } },
  rpm: { name: 'Speed to RPM', about: 'Spindle RPM from the surface speed and the cutter or part diameter in inches.', fields: [['d', 'Diameter (in.)', '.5'], ['s', 'Surface speed (ft/min)', '100']],
    run: k => { if (!(k.d > 0)) return { err: 'Enter a diameter.' }; if (!(k.s > 0)) return { err: 'Enter the surface speed.' }; const c = Math.PI * k.d, r = k.s * 12 / c; return { out: [['Spindle speed', Math.round(r) + ' RPM']], lines: [`Once around: 3.1416 × ${f(k.d)} = ${f(c)} in.`, `Speed in inches: ${f(k.s)} × 12 = ${f(k.s * 12)} in. each minute`, `${f(k.s * 12)} ÷ ${f(c)} = ${Math.round(r)} RPM`], why: `Surface speed is how fast the cutting edge travels along the metal. Each turn moves the edge once around the circle, so divide the distance per minute by the distance per turn. A small tool covers less ground each turn, so it has to spin faster. The shortcut 3.82 × speed ÷ diameter is the same math, because 12 ÷ 3.1416 is 3.82. Get the surface speed from the tool maker or your speed chart, and stay under your machine's top RPM.` }; } },
  hole: { name: 'Hole to hole', about: 'Straight distance between two holes when the print gives X and Y.', fields: [['x', 'Across (X)', '2.5'], ['y', 'Up (Y)', '1.75']],
    run: k => { const x = Math.abs(k.x), y = Math.abs(k.y); if (!x && !y) return { err: 'The two holes are in the same place.' }; const d = Math.hypot(x, y), a = Math.atan2(y, x) / D; return { out: [['Center to center', f(d)], ['Angle up from X', `${f(a)}°`]], tri: { a: y, b: x, c: d }, lines: [`${f(x)}² + ${f(y)}² = ${f(d * d)}`, `Square root: ${f(d)}`], why: 'The X and Y dimensions are two sides of a triangle with a square corner, because X and Y are square to each other. The straight line between the holes is the long side.' }; } },
  bolt: { name: 'Bolt circle', about: 'X and Y for every hole.', fields: [['d', 'Circle diameter', '4.5'], ['n', 'Holes', '6'], ['s', 'First hole angle', '30', 1], ['cx', 'Center X', '0'], ['cy', 'Center Y', '0']],
    run: k => { if (!(k.d > 0)) return { err: 'Enter the bolt circle diameter.' }; if (!(k.n >= 1 && k.n <= 60) || k.n % 1) return { err: 'Holes has to be a whole number from 1 to 60.' }; const r = k.d / 2, pts = Array.from({ length: k.n }, (_, i) => { const a = k.s + 360 * i / k.n; return [((a % 360) + 360) % 360, k.cx + r * cos(a), k.cy + r * sin(a)]; }); return { pts, r, lines: [`Radius: ${f(k.d)} ÷ 2 = ${f(r)}`, `Hole 1 across: ${f(r)} × cos ${f(k.s)}° = ${f(r * cos(k.s))}`, `Hole 1 up: ${f(r)} × sin ${f(k.s)}° = ${f(r * sin(k.s))}`, `Next hole: add 360 ÷ ${k.n} = ${f(360 / k.n)}°`], why: 'Draw a line from the center to a hole, then drop straight down to the X axis. That makes a triangle with a square corner, and the radius is its long side. cos tells you how much of the radius goes across, and sin tells you how much goes up.' }; } },
  tip: { name: 'Drill point or spot depth', about: 'How deep the tip goes for a given diameter.', fields: [['d', 'Diameter', '.5'], ['t', 'Tip angle', '118', 1]],
    run: k => { if (!(k.d > 0)) return { err: 'Enter a diameter.' }; if (!(k.t > 0 && k.t < 180)) return { err: 'The tip angle has to be between 0 and 180.' }; const h = k.d / 2 / tan(k.t / 2); return { out: [['Tip length', f(h)]], tri: { a: k.d / 2, b: h, c: Math.hypot(k.d / 2, h) }, tipd: 1, lines: [`Half the diameter: ${f(k.d / 2)}`, `Half the tip angle: ${f(k.t / 2)}°`, `${f(k.d / 2)} ÷ tan ${f(k.t / 2)}° = ${f(h)}`], why: 'Split the drill tip down the middle and each half is a triangle with a square corner. That is why you use half the diameter and half the angle. For a through hole, add this length to the thickness. For a 90° spot drill, it is the depth that opens to that diameter.' }; } },
  hex: { name: 'Hex, flats to corners', about: 'Round stock needed for a hex, or the clearance to spin one.', fields: [['w', 'Across flats', '.75']],
    run: k => { if (!(k.w > 0)) return { err: 'Enter the size across flats.' }; const c = k.w / cos(30); return { out: [['Across corners', f(c)]], tri: { a: k.w / 2 * tan(30), b: k.w / 2, c: c / 2 }, lines: [`cos 30° = ${f(cos(30))}`, `${f(k.w)} ÷ ${f(cos(30))} = ${f(c)}`], why: 'From the center, a line to a flat and a line to the next corner are 30° apart, and the flat is square to the first line. So the flat distance is always 0.866 of the corner distance. Divide to go from flats to corners.' }; } }
};
const M = { right, any, JOBS, parse, f, dms }; root.TR = M; if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
