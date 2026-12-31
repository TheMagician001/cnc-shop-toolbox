// Drill and tap sizes, copied by hand from Ricardo's Starrett card (Bulletin 1317-50M/M 04/26).
// "old" marks the spots where his older laminated Starrett card prints something different.
(function (root) {
// [drill, decimal on the card]
const DRILLS = `80 .0135|79 .0145|1/64 .0156|78 .0160|77 .0180|76 .0200|75 .0210|74 .0225|73 .0240|72 .0250|71 .0260|70 .0280|69 .0292|68 .0310|1/32 .0312|67 .0320|66 .0330|65 .0350|64 .0360|63 .0370|62 .0380|61 .0390|60 .0400|59 .0410|58 .0420|57 .0430|56 .0465|3/64 .0469|55 .0520|54 .0550|53 .0595|1/16 .0625|52 .0635|51 .0670|50 .0700|49 .0730|48 .0760|5/64 .0781|47 .0785|46 .0810|45 .0820|44 .0860|43 .0890|42 .0935|3/32 .0938|41 .0960|40 .0980|39 .0995|38 .1015|37 .1040|36 .1065|7/64 .1094|35 .1100|34 .1110|33 .1130|32 .1160|31 .1200|1/8 .1250|30 .1285|29 .1360|28 .1405|9/64 .1406|27 .1440|26 .1470|25 .1495|24 .1520|23 .1540|5/32 .1562|22 .1570|21 .1590|20 .1610|19 .1660|18 .1695|11/64 .1719|17 .1730|16 .1770|15 .1800|14 .1820|13 .1850|3/16 .1875|12 .1890|11 .1910|10 .1935|9 .1960|8 .1990|7 .2010|13/64 .2031|6 .2040|5 .2055|4 .2090|3 .2130|7/32 .2188|2 .2210|1 .2280|A .2340|15/64 .2344|B .2380|C .2420|D .2460|1/4 .2500|F .2570|G .2610|17/64 .2656|H .2660|I .2720|J .2770|K .2810|9/32 .2812|L .2900|M .2950|19/64 .2969|N .3020|5/16 .3125|O .3160|P .3230|21/64 .3281|Q .3320|R .3390|11/32 .3438|S .3480|T .3580|23/64 .3594|U .3680|3/8 .3750|V .3770|W .3860|25/64 .3906|X .3970|Y .4040|13/32 .4062|Z .4130|27/64 .4219|7/16 .4375|29/64 .4531|15/32 .4688|31/64 .4844|1/2 .5000|33/64 .5156|17/32 .5312|35/64 .5469|9/16 .5625|37/64 .5781|19/32 .5938|39/64 .6094|5/8 .6250|41/64 .6406|21/32 .6562|43/64 .6719|11/16 .6875|45/64 .7031|23/32 .7188|47/64 .7344|3/4 .7500|49/64 .7656|25/32 .7812|51/64 .7969|13/16 .8125|53/64 .8281|27/32 .8438|55/64 .8594|7/8 .8750|57/64 .8906|29/32 .9062|59/64 .9219|15/16 .9375|61/64 .9531|31/32 .9688|63/64 .9844|1in 1.0000|1-3/64 1.0469|1-7/64 1.1094|1-1/8 1.1250|1-11/64 1.1719|1-7/32 1.2188|1-1/4 1.2500|1-19/64 1.2969|1-11/32 1.3438|1-3/8 1.3750|1-27/64 1.4219|1-1/2 1.5000`
  .split('|').map(r => { const [n, d] = r.split(' '); return { n, d, v: +d }; });
// thread: tap drill
const INCH = `0-80 3/64|1-64 53|1-72 53|2-56 50|2-64 50|3-48 47|3-56 45|4-40 43|4-48 42|5-40 38|5-44 37|6-32 36|6-40 33|8-32 29|8-36 29|10-24 25|10-32 21|12-24 16|12-28 14|1/4-20 7|1/4-28 3|5/16-18 F|5/16-24 I|3/8-16 5/16|3/8-24 Q|7/16-14 U|7/16-20 25/64|1/2-13 27/64|1/2-20 29/64|9/16-12 31/64|9/16-18 33/64|5/8-11 17/32|5/8-18 37/64|3/4-10 21/32|3/4-16 11/16|7/8-9 49/64|7/8-14 13/16|1-8 7/8|1-12 59/64|1-14 15/16|1-1/8-7 63/64|1-1/8-12 1-3/64|1-1/4-7 1-7/64|1-1/4-12 1-11/64|1-3/8-6 1-7/32|1-3/8-12 1-19/64|1-1/2-6 1-11/32|1-1/2-12 1-27/64`
  .split('|').map(r => { const [t, n] = r.split(' '), x = DRILLS.find(q => q.n === n); return { t, n, d: x.d, v: x.v, ...(t === '1-12' ? { old: '15/16 (.9375)' } : {}) }; });
// thread, tap drill in mm, inch decimal on the card
const METRIC = `1.6x0.35 1.25 .0492|1.8x0.35 1.45 .0571|2x0.4 1.60 .0630|2.2x0.45 1.75 .0689|2.5x0.45 2.05 .0807|3x0.5 2.50 .0984|3.5x0.6 2.90 .1142|4x0.7 3.30 .1299|4.5x0.75 3.70 .1457|5x0.8 4.20 .1654|6x1 5.00 .1968|7x1 6.00 .2362|8x1.25 6.70 .2638|8x1 7.00 .2756|10x1.5 8.50 .3346|10x1.25 8.70 .3425|12x1.75 10.20 .4016|12x1.25 10.80 .4252|14x2 12.00 .4724|14x1.5 12.50 .4921|16x2 14.00 .5512|16x1.5 14.50 .5709|18x2.5 15.50 .6102|18x1.5 16.50 .6496|20x2.5 17.50 .6890|20x1.5 18.50 .7283|22x2.5 19.50 .7677|22x1.5 20.50 .8071|24x3 21.00 .8268|24x2 22.00 .8661|27x3 24.00 .9449|27x2 25.00 .9843|30x3.5 26.50 1.0433|30x2 28.00 1.1024|33x3.5 29.50 1.1614|33x2 31.00 1.2205|36x4 32.00 1.2598|36x3 33.00 1.2992|39x4 35.00 1.3780|39x3 36.00 1.4173`
  .split('|').map(r => { const [t, mm, d] = r.split(' '); return { t: 'M' + t, n: mm + ' mm', mm: +mm, d, v: +d }; });
// The card prints fractions only here, so the decimals are worked out
const frac = s => { const m = /^(?:(\d+)-)?(\d+)\/(\d+)$/.exec(s); return m ? +(m[1] || 0) + m[2] / m[3] : +s; };
const PIPE = `1/8-27 11/32|1/4-18 7/16|3/8-18 37/64|1/2-14 23/32|3/4-14 59/64|1-11-1/2 1-5/32|1-1/4-11-1/2 1-1/2|1-1/2-11-1/2 1-3/4|2-11-1/2 2-7/32|2-1/2-8 2-21/32|3-8 3-1/4|3-1/2-8 3-3/4|4-8 4-1/4`
  .split('|').map(r => { const [t, n] = r.split(' '), v = frac(n), old = { '1/8-27': 'R (.3390)', '1-1/2-11-1/2': '1-47/64', '2-1/2-8': '2-5/8' }[t]; return { t, n, v, d: v.toFixed(4).replace(/^0/, ''), ...(old ? { old } : {}) }; });
const LISTS = { inch: INCH, metric: METRIC, pipe: PIPE };
const norm = s => String(s).toUpperCase().replace(/\s|^#|^M(?=\d)/g, '').replace(/X/g, '-').replace(/-\./g, '-0.');
// Type part of a thread; an exact match wins, and everything that starts the same way is offered
function thread(on, s) { const q = norm(s), l = LISTS[on]; if (!q) return { hit: null, near: l }; return { hit: l.find(r => norm(r.t) === q) || null, near: l.filter(r => norm(r.t).startsWith(q)) }; }
// A whole number is a number drill, a letter is a letter drill, and anything with a point or slash is a size
function drill(s) {
  const q = norm(s).replace(/"$/, ''); if (!q) return { need: 1 };
  const i0 = DRILLS.findIndex(r => r.n.toUpperCase() === (q === 'E' ? '1/4' : q)); let i = i0, off = 0;
  if (i < 0) {
    if (/^\d+$/.test(q)) return { err: 'Number drills run from 1 to 80. For a size in inches, use a decimal point or a fraction.' };
    const v = /^(\d+-)?\d+\/\d+$/.test(q) || /^(\d+\.\d*|\.\d+)$/.test(q) ? frac(q) : NaN; if (!isFinite(v)) return { err: 'Keep typing. A size looks like .421 or 27/64.' };
    if (v < DRILLS[0].v || v > 1.5) return { err: 'The card runs from .0135 to 1.5000.' };
    i = DRILLS.reduce((b, r, k) => Math.abs(r.v - v) < Math.abs(DRILLS[b].v - v) - 1e-9 ? k : b, 0); off = Math.round((DRILLS[i].v - v) * 1e4) / 1e4;
  }
  const r = DRILLS[i]; return { hit: r, off, i, taps: INCH.filter(t => t.n === r.n && !t.nocard).map(t => t.t) };
}
const drillName = n => n === '1/4' ? '1/4 or E' : n === '1in' ? '1 inch' : /^\d+$/.test(n) ? '#' + n : n;
const around = v => [[...DRILLS].reverse().find(r => r.v < v - 1e-9), DRILLS.find(r => r.v > v + 1e-9)];
const major = t => { const h = /^(.+)-(\d+)-1\/2$/.exec(t); if (h && +h[2] < 12 && +h[2] > 3) return { tpi: +h[2] + .5, dia: frac(h[1]) }; const m = /^(.+)-(\d+)$/.exec(t); return { tpi: +m[2], dia: /^\d+$/.test(m[1]) && !((m[1] === '1' || m[1] === '2') && +m[2] < 40) ? .06 + .013 * m[1] : frac(m[1]) }; };
// Percent of full thread, from the Engineers Black Book (USA edition), page 22. "form" is a fluteless tap.
// Inch: drill = major - k * percent / threads per inch. Metric: drill = major - percent * pitch / k.
const KI = { cut: .0130, form: .0068 }, KM = { cut: 76.98, form: 147.06 };
const size = (on, t) => { if (on === 'inch') { const m = major(t); return { D: m.dia, n: m.tpi }; } const m = /^M(.+)x(.+)$/.exec(t); return { D: +m[1], n: +m[2] }; };
const pct = (on, how, t, dr) => { const { D, n } = size(on, t); return on === 'inch' ? (D - dr) * n / KI[how] : (D - dr) * KM[how] / n; };
const want = (on, how, t, p) => { const { D, n } = size(on, t); return on === 'inch' ? D - KI[how] * p / n : D - p * n / KM[how]; };
// Closest drill on the card. A tie goes to the bigger drill, as the book does for a 1/4-20 forming tap (#1).
const closest = v => DRILLS.reduce((b, r) => Math.abs(r.v - v) <= Math.abs(b.v - v) + 1e-9 ? r : b);
root.DR = { KI, KM, size, pct, want, closest,  DRILLS, INCH, METRIC, PIPE, LISTS, thread, drill, drillName, around, major, frac };
if (typeof module === 'object') module.exports = root.DR;
})(typeof window === 'object' ? window : globalThis);
