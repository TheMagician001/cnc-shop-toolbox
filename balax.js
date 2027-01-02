// Balax charts. Copied by hand from Ricardo's shop papers:
//   "Balax ThredShaver Cutting Tap Drill Sizes" (2B and 3B only; the UNJ column is left out)
//   "Hole Sizes for Balax Thredfloer Cold Forming Taps" (inch, and metric for 6H; 4H and STI are left out)
(function (root) {
// thread, 2B drill, 3B drill
const CUT = `2-56 #50 .070 #50 .070|4-40 #43 .089 #43 .089|6-32 #35 .110 #35 .110|8-32 #29 .136 #29 .136|10-24 #24 .152 #24 .152|10-32 #20 .161 #20 .161|1/4-20 13/64 .2031 13/64 .2031|1/4-28 5.5_mm .2165 5.5_mm .2165|5/16-18 G .261 F .257|5/16-24 I .272 I .272|3/8-16 O .316 5/16 .3125|3/8-24 Q .332 Q .332|7/16-14 U .368 U .368|7/16-20 25/64 .3906 W .386|1/2-13 27/64 .4219 27/64 .4219|1/2-20 29/64 .4531 11.4_mm .4488|5/8-11 17/32 .5312 17/32 .5312|5/8-18 14.5_mm .5709 14.5_mm .5709|3/4-10 21/32 .6562 16.5_mm .6496|3/4-16 11/16 .6875 11/16 .6875`
  .split('|').map(r => { const [t, a, x, b, y] = r.split(' '), g = (n, d) => ({ n: n.replace('_', ' '), d, v: +d }); return { t, '2B': g(a, x), '3B': g(b, y) }; });
// thread, hole for 75%, 65% and 55% thread, drill, second choice of drill
const INCH = `0-80 .0546 .0552 .0558 #54 1.4_mm|1-64 .066 .067 .068 #51 1.7_mm|1-72 .067 .068 .069 #51 1.75_mm|2-56 .078 .079 .080 #47 2.0_mm|2-64 .079 .080 .081 2.0_mm|3-48 .090 .091 .092 2.3_mm|3-56 .091 .092 .093 2.3_mm|4-40 .100 .101 .103 #39|4-48 .103 .104 .105 #37|5-40 .113 .114 .116 #33 2.9_mm|5-44 .114 .115 .117 #33 2.9_mm|6-32 .124 .125 .126 3.1_mm|6-40 .126 .127 .128 1/8 3.2_mm|8-32 .149 .150 .152 #25 3.8_mm|8-36 .151 .152 .153 #24|10-24 .170 .172 .174 11/64|10-32 .175 .176 .178 #16 .176|12-24 .196 .198 .200 #9 5.0_mm|12-28 .199 .201 .203 #7 5.1_mm|1/4-20 .225 .227 .230 5.75_mm|1/4-28 .233 .235 .237 A|5/16-18 .285 .287 .291 7.25_mm|5/16-24 .292 .294 .297 .293|3/8-16 .344 .347 .350 S 11/32|3/8-24 .355 .356 .359 9.0_mm|7/16-14 .402 .405 .409 Y|7/16-20 .414 .416 .418 Z 10.5_mm|1/2-13 .462 .466 .470 .463|1/2-20 .475 .477 .480 .476|9/16-12 .520 .524 .528 .521|9/16-18 .535 .537 .540 .536|5/8-11 .579 .583 .586 37/64|5/8-18 .598 .600 .603 .598|3/4-10 .700 .704 .709 45/64|3/4-16 .720 .723 .726 23/32|7/8-9 .818 .823 .829 .823|7/8-14 .839 .843 .845 27/32|1-8 .935 .942 .948 15/16|1-12 .959 .963 .967 .963`;
const METRIC = `M1.6x0.35 .057 .058 .059 1.45_mm|M2x0.4 .072 .073 .074 1.85_mm|M2.5x0.45 .091 .092 .093 2.30_mm|M3x0.5 .110 .111 .112 #35|M3.5x0.6 .128 .129 .130 #30|M4x0.7 .145 .146 .148 3.7_mm|M5x0.8 .182 .184 .185 #14|M6x1 .218 .220 .222 5.5_mm|M8x1.25 .291 .294 .296 7.4_mm|M10x1.5 .365 .368 .371 9.3_mm|M12x1.75 .439 .442 .446 7/16|M14x2 .512 .516 .520 13.0_mm|M16x2 .591 .595 .599 15.0_mm|M20x2.5 .737 .742 .747 18.75_mm`;
// The size of a drill in inches, from the name printed on the chart
const val = n => { let m; if (/mm$/.test(n)) return parseFloat(n) / 25.4; if (/^\.\d+$/.test(n)) return +n; if ((m = /^(\d+)\/(\d+)$/.exec(n))) return m[1] / m[2]; return root.DR.DRILLS.find(q => q.n === n.replace('#', '')).v; };
const four = v => v.toFixed(4).replace(/^0/, '');
const rows = s => s.split('|').map(r => { const [t, a, b, c, ...n] = r.split(' '); return { t, hole: [a, b, c], drills: n.map(q => { q = q.replace('_', ' '); return { n: q, v: val(q), d: four(val(q)) }; }) }; });
const F = { inch: rows(INCH), metric: rows(METRIC) };
root.BX = { CUT, FORM: F, cut: (t, cls) => (CUT.find(r => r.t === t) || {})[cls] || null, form: (on, t) => (F[on] || []).find(r => r.t === t) || null };
if (typeof module === 'object') module.exports = root.BX;
})(typeof window === 'object' ? window : globalThis);
