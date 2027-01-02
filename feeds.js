// Chip thinning and tap feed. Both are pure math, so there is no chart behind them.
(function (root) {
const { f, JOBS } = root.TR || require('./trig.js');
const g = (x, n = 5) => x.toFixed(n).replace(/\.?0+$/, '').replace(/^0\./, '.'), F2 = x => f(Math.round(x * 100) / 100);
const teeth = n => !(n >= 1) || n % 1 ? 'Teeth has to be a whole number, 1 or more.' : '';
// Swaps the RPM box for surface speed, works out the RPM, then runs the job the normal way. dia gives the diameter in inches.
const sfm = J => ({ fields: [...J.fields.filter(x => x[0] !== 'r'), ...(J.dbox ? [J.dbox] : []), ['s', 'Surface speed (SFM)', J.slow || '100']],
  run: k => { const d = J.dia(k); if (!(d > 0)) return { err: 'Enter the diameter.' }; if (!(k.s > 0)) return { err: 'Enter the surface speed.' };
    const c = Math.PI * d, r = Math.round(k.s * 12 / c); if (!r) return { err: 'That works out to less than 1 RPM. Check the diameter and the surface speed.' };
    const o = J.run({ ...k, r }); return o.err ? o : { ...o, out: [...o.out, ['Spindle speed', r + ' RPM']], lines: [`Once around: 3.1416 × ${f(d)} = ${f(c)} in.`, `RPM: ${f(k.s)} × 12 ÷ ${f(c)} = ${r}`, ...o.lines] }; } });
// How thick the chip gets, compared with the feed per tooth. 1 means full thickness.
function bite(k) {
  if (!(k.d > 0)) return { err: 'Enter the cutter diameter.' }; if (!(k.w > 0)) return { err: 'Enter the stepover.' }; if (k.w > k.d) return { err: 'The stepover cannot be more than the cutter diameter.' };
  const R = k.d / 2, thin = k.w < R - 1e-9, b = R - k.w, a = Math.sqrt(R * R - b * b), q = thin ? a / R : 1;
  return { R, thin, b, a, q, lines: thin ? [`Half the cutter: ${f(k.d)} ÷ 2 = ${g(R)}`, `Center of the cutter to the wall: ${g(R)} − ${g(k.w)} = ${g(b)}`, `Third side of the triangle: √(${g(R)}² − ${g(b)}²) = ${g(a)}`, `How thick the chip gets: ${g(a)} ÷ ${g(R)} = ${g(q, 4)}, or ${Math.round(q * 100)}% of the feed per tooth`] : [`Half the cutter is ${g(R)}, and the stepover is ${g(k.w)}`, 'At half the cutter or more, the chip reaches full thickness, so there is nothing to correct'] };
}
const WHY = 'Look at the triangle in the picture. The chip is thickest where the tooth meets the wall. With a small stepover the tooth only grazes the part, so it never gets to the full bite. The long side is half the cutter and the bottom is what is left after the stepover, so the third side tells you how big a bite it really takes. ';
const big = q => q < .4 ? ' This is a big correction. Work up to it, and make sure the machine can hold the path at that feed.' : '';
const base = [['d', 'Cutter diameter (in.)', '.5'], ['w', 'Stepover (in.)', '.05']], rest = [['n', 'Teeth', '4'], ['r', 'Spindle speed (RPM)', '2000']];
JOBS.thin = { sfm, dia: k => k.d, name: 'Chip thinning', tag: 'More feed for a light stepover', mode: 'Feed to program', about: 'With a stepover under half the cutter, the chip comes out thinner than you programmed. This gives the feed that fixes it. Not sure what chip to use? See Safe start.', fields: [...base, ['t', 'Chip you want (in.)', '.003'], ...rest],
  run: k => { const b = bite(k); if (b.err) return b; if (!(k.t > 0)) return { err: 'Enter the chip you want, per tooth.' }; const e = teeth(k.n); if (e) return { err: e }; if (!(k.r > 0)) return { err: 'Enter the RPM.' };
    const t = k.t / b.q, v = t * k.n, F = v * k.r; return { out: [['Table feed', F2(F) + ' in./min'], ['Feed per rev, FR', g(v) + ' in.'], ['Feed per tooth', g(t) + ' in.'], ['Feed goes up by', b.thin ? F2(1 / b.q) + ' times' : 'nothing, it is fine as is']], thin: { ...b, w: k.w },
      lines: [...b.lines, ...(b.thin ? [`Feed per tooth: ${g(k.t)} ÷ ${g(b.q, 4)} = ${g(t)}`] : []), `One turn: ${g(t)} × ${f(k.n)} teeth = ${g(v)} in.`, `One minute: ${g(v)} × ${f(k.r)} = ${F2(F)} in.`],
      why: (b.thin ? WHY : '') + 'A chip that is too thin rubs instead of cutting, and that makes heat and wears out the tool. Use the chip load from the tool maker, and check that their number does not already include chip thinning. Slow down in tight inside corners, because the cutter wraps into more metal there. This is for the side of an end mill, not for a slot or a 45° face mill.' + (b.thin ? big(b.q) : '') }; },
  alt: [{ mode: 'Chip you get', about: 'How thick the chip really is at the feed you are running now.', fields: [...base, ['F', 'Table feed (in./min)', '24'], ...rest],
    run: k => { const b = bite(k); if (b.err) return b; if (!(k.F > 0)) return { err: 'Enter the table feed.' }; const e = teeth(k.n); if (e) return { err: e }; if (!(k.r > 0)) return { err: 'Enter the RPM.' };
      const t = k.F / k.r / k.n, c = t * b.q; return { out: [['Thickest part of the chip', g(c) + ' in.'], ['Feed per tooth', g(t) + ' in.'], ['You are getting', Math.round(b.q * 100) + '% of it']], thin: { ...b, w: k.w },
        lines: [...b.lines, `Feed per tooth: ${f(k.F)} ÷ ${f(k.r)} ÷ ${f(k.n)} = ${g(t)}`, `Real chip: ${g(t)} × ${g(b.q, 4)} = ${g(c)}`], why: (b.thin ? WHY : '') + 'Compare the answer with the chip load from the tool maker. If yours is smaller, the tool may be rubbing. The other tab gives the feed that fixes it.' }; } }] };
const TAPWHY = 'A tap is a screw, so one turn has to move it exactly one thread. That is why the feed is locked to the RPM. If you change one, you have to change the other by the same amount, or the tap pulls on the threads and can strip them or break. This is for a tap held solid with the spindle and the feed tied together. If your control asks for the pitch, it works out the feed by itself. Set the RPM from the tap maker\'s speed.';
JOBS.tapf = { sfm, slow: '20', dia: k => k.d, dbox: ['d', 'Tap diameter (in.)', '.25'], name: 'Tap feed', tag: 'Feed that matches the thread', mode: 'Inch tap', about: 'The feed has to match the thread exactly. Threads per inch is the second number, like the 20 in 1/4-20.', fields: [['p', 'Threads per inch', '20'], ['r', 'Spindle speed (RPM)', '500']],
  run: k => { if (!(k.p > 0)) return { err: 'Enter the threads per inch.' }; if (!(k.r > 0)) return { err: 'Enter the RPM.' }; const v = 1 / k.p, F = k.r / k.p; return { out: [['Table feed', f(F) + ' in./min'], ['Feed per rev, FR', g(v, 6) + ' in.']], lines: [`One turn is one thread: 1 ÷ ${f(k.p)} = ${g(v, 6)} in.`, `One minute: ${f(k.r)} ÷ ${f(k.p)} = ${f(F)} in.`], why: TAPWHY }; },
  alt: [{ mode: 'Metric tap', dia: k => k.D / 25.4, dbox: ['D', 'Tap diameter (mm)', '6'], about: 'The feed has to match the thread exactly. The pitch is the second number, like the 1 in M6 x 1.', fields: [['P', 'Pitch (mm)', '1'], ['r', 'Spindle speed (RPM)', '500']],
    run: k => { if (!(k.P > 0)) return { err: 'Enter the pitch.' }; if (!(k.r > 0)) return { err: 'Enter the RPM.' }; const v = k.P / 25.4, M = k.P * k.r; return { out: [['Table feed', f(M / 25.4) + ' in./min'], ['Feed per rev, FR', g(v, 6) + ' in.'], ['In metric', `${f(M)} mm/min, ${f(k.P)} mm per rev`]], lines: [`One turn is one thread: ${f(k.P)} mm`, `In inches: ${f(k.P)} ÷ 25.4 = ${g(v, 6)}`, `One minute: ${f(k.P)} × ${f(k.r)} ÷ 25.4 = ${f(M / 25.4)} in.`], why: TAPWHY }; } }] };
// Safe start: first numbers for a carbide end mill. Two end mill makers' general charts, read on January 2, 2027:
//   H  Harvey Tool, General Machining Guidelines: lowest SFM, highest SFM, then chip per tooth at each size in SIZE
//   G  6G Tools, General Purpose Uncoated Carbide: SFM, then chip per tooth at the same sizes
// The speed is the lowest either one lists. The chip is the smaller of the two, but never less than half of the bigger one, because a chip that is too thin rubs.
const SIZE = [.125, .1875, .25, .375, .5, .625, .75, 1], SZ = ['1/8', '3/16', '1/4', '3/8', '1/2', '5/8', '3/4', '1'];
const MILL = [
  ['cs', 'Carbon steel', '1018 and other 10XX steels', [100, 300, 5, 10, 15, 20, 30, 40, 50, 60], [350, 6, 11, 17, 25, 28, 32, 33, 41]],
  ['fg', 'Steel forgings', 'carbon steel forgings such as A105', [100, 300, 5, 10, 15, 20, 30, 40, 50, 60], [125, 4, 9, 13, 19, 21, 26, 28, 28]],
  ['as', 'Alloy steel', '4140 and 4340', [50, 250, 5, 5, 10, 10, 10, 15, 20, 40], [250, 6, 11, 17, 25, 28, 32, 33, 41]],
  ['ts', 'Tool steel', 'A2, O1 and P20, not hardened', [100, 250, 5, 5, 10, 10, 10, 15, 20, 40], [200, 4, 9, 13, 19, 21, 26, 28, 28]],
  ['ss', '304 and 316', '300 series stainless', [100, 250, 1, 2, 5, 10, 15, 20, 30, 40], [180, 4, 9, 13, 19, 21, 26, 28, 28]],
  ['ms', '410 and 420', '400 series stainless', [90, 250, 1, 2, 5, 5, 10, 10, 30, 40], [150, 4, 9, 13, 19, 21, 26, 28, 28]],
  ['ph', '17-4 stainless', '17-4 PH', [90, 250, 5, 5, 10, 10, 20, 20, 40, 60], [125, 4, 9, 13, 19, 21, 26, 28, 28]],
  ['ci', 'Gray cast iron', 'gray cast iron', [100, 400, 5, 10, 20, 30, 40, 50, 60, 80], [450, 6, 11, 17, 25, 28, 32, 33, 41]],
  ['al', 'Aluminum', '6061, 2024 and 7075', [800, 1500, 10, 20, 20, 30, 40, 50, 60, 70], [500, 11, 17, 22, 32, 42, 65, 85, 92]],
  ['br', 'Brass', 'brass and bronze', [600, 1500, 10, 10, 20, 25, 30, 40, 40, 50], [400, 11, 17, 22, 32, 42, 65, 85, 92]],
  ['ti', 'Titanium', '6AL-4V', [50, 250, 5, 5, 5, 10, 10, 15, 20, 40], [175, 3, 5, 7, 12, 14, 17, 19, 25]],
  ['in', 'Inconel', '718', [40, 60, 5, 5, 10, 10, 20, 25, 30, 40], [100, 4, 10, 12, 17, 20, 25, 30, 30]]];
// Chips in the lists above are in ten-thousandths. Round down to the nearest half of one.
const safe = (m, i) => { const [, , , H, G] = m, a = H[i + 2], b = G[i + 1]; return Math.floor(Math.max(Math.min(a, b), Math.max(a, b) / 2) * 2 + 1e-9) / 2 / 1e4; };
const start = m => ({ sfm: Math.min(m[3][0], m[4][0]), top: Math.max(m[3][1], m[4][0]) });
JOBS.safe = { name: 'Safe start', tag: 'First numbers for a carbide end mill', about: 'Cautious first numbers for a solid carbide end mill. Pick the metal below.', ref: 'A starting point, not a limit. If you have the maker\'s numbers for your tool, use those.', fields: [['d', 'Cutter diameter (in.)', '.5'], ['w', 'Stepover (in.)', '.05'], ['n', 'Teeth', '4'], ['x', 'Top RPM of machine', '10000']], picks: ['m', MILL.map(x => x[0]), MILL.map(x => x[1]), 'cs'],
  run: k => { const b = bite(k); if (b.err) return b; const e = teeth(k.n); if (e) return { err: e }; if (!(k.x > 0)) return { err: 'Enter the top RPM of your machine.' };
    if (k.d < .125 - 1e-9) return { err: 'This starts at 1/8. For smaller cutters, use the maker\'s numbers.' }; if (k.d > 1 + 1e-9) return { err: 'This stops at 1 inch. For bigger cutters, use the maker\'s numbers.' };
    const m = MILL.find(x => x[0] === k.m), i = SIZE.filter(x => x <= k.d + 1e-9).length - 1, c = safe(m, i), { sfm: s, top } = start(m), full = Math.round(s * 12 / (Math.PI * k.d)), r = Math.min(full, Math.floor(k.x)), up = Math.min(1 / b.q, 2), t = c * up, v = t * k.n, F = v * r, wide = k.w > k.d / 2 + 1e-9;
    return { out: [['Table feed', F2(F) + ' in./min'], ['Spindle speed', r + ' RPM'], ['Surface speed, C-SP', (r < full ? Math.round(r * Math.PI * k.d / 12) : s) + ' SFM'], ['Feed per rev, FR', g(v) + ' in.'], ['Chip you get', g(t * b.q) + ' in.']], thin: { ...b, w: k.w },
      lines: [`${m[1]}: start at ${s} SFM. Makers list up to ${top}`, `RPM: ${s} × 12 ÷ (3.1416 × ${f(k.d)}) = ${full}`, ...(r < full ? [`Your machine tops out at ${r}, so use that`] : []), `Safe chip for a ${SZ[i]} cutter: ${g(c)} in. per tooth${Math.abs(SIZE[i] - k.d) > 1e-9 ? '. Yours is in between, so this uses the smaller size' : ''}`,
        ...(b.thin ? [`The light stepover thins the chip to ${Math.round(b.q * 100)}%, so ${1 / b.q > 2 ? 'the feed goes up, but only to double, to stay safe' : 'divide by ' + g(b.q, 4)}: ${g(t)} in. per tooth`] : []), `One turn: ${g(t)} × ${f(k.n)} teeth = ${g(v)} in.`, `One minute: ${g(v)} × ${r} = ${F2(F)} in.`],
      why: `${m[1]} here means ${m[2]}. The speed is the slowest that two end mill makers list, and the chip is the smaller of their two numbers. It never goes below half of the bigger one, because a chip that is too thin rubs and wears out the tool. ${wide ? 'This is a wide cut, so keep it shallow: about a quarter of the cutter diameter deep or less to start. ' : 'For depth, start at about half the cutter diameter or less. '}If it sounds good and the chips look good, raise the speed first, a little at a time. If you need to be more careful, take less depth or less speed. Do not just lower the feed, or it will rub. Keep the tool short, and slow down in corners. This is not for high speed steel, inserts, hardened parts or long reach tools.`,
      more: `<h2>Safe chip for ${m[1].replace(/^[A-Z](?=[a-z])/, x => x.toLowerCase())}</h2><table><tr><th>Cutter</th><th>Chip per tooth</th></tr>${SZ.map((z, n) => `<tr${n === i ? ' class="row on"' : ''}><td>${z}</td><td>${g(safe(m, n))}</td></tr>`).join('')}</table>` }; } };
const M = { bite, MILL, SIZE, safe, start }; root.FE = M; if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
