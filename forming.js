// Drill sizes for fluteless (thread forming) taps.
// Copied by hand from the Engineers Black Book, USA edition, page 34.
// The book lists inch taps by size under UNC and UNF; threads per inch come from Table 3.
(function (root) {
const DR = root.DR;
const INCH = `1-64 52|2-56 48|3-48 43|4-40 39|5-40 33|6-32 1/8|8-32 25|10-24 18|12-24 9|1/4-20 1|5/16-18 L|3/8-16 S|0-80 54|1-72 51|2-64 47|3-56 43|4-48 37|5-44 33|6-40 1/8|8-36 25|10-32 16|12-28 7|1/4-28 A|5/16-24 M|3/8-24 T`
  .split('|').map(r => { const [t, n] = r.split(' '), d = DR.DRILLS.find(q => q.n === n); return { t, n, v: d.v }; });
const METRIC = `2x0.4 1.80|3x0.5 2.80|3.5x0.6 3.25|4x0.7 3.70|4.5x0.75 4.15|5x0.8 4.65|6x1 5.55|7x1 6.55|8x1.25 7.40|9x1.25 8.40|10x1.5 9.25|11x1.5 10.25|12x1.75 11.20|14x2 13.10|16x2 15.10|18x2.5 16.90|20x2.5 18.90|5x0.5 4.75|6x0.75 5.65|7x0.75 6.65|8x1 7.55|9x1 8.55|10x1 9.55|10x1.25 9.40|11x1 10.55|12x1 11.55|12x1.25 11.40|12x1.5 11.30|14x1 13.55|14x1.25 13.40|14x1.5 13.30|16x1 15.55|16x1.5 15.30|18x1.5 17.30`
  .split('|').map(r => { const [t, n] = r.split(' '); return { t: 'M' + t, n: n + ' mm', v: +n }; });
// Metric threads that only this chart lists: there is no cutting drill for them on the card
const size = t => t.slice(1).split('x').map(Number);
DR.LISTS.metric = DR.METRIC.concat(METRIC.filter(r => !DR.METRIC.some(x => x.t === r.t)).map(r => ({ t: r.t, only: true }))).sort((a, b) => { const x = size(a.t), y = size(b.t); return x[0] - y[0] || y[1] - x[1]; });
root.FM = { INCH, METRIC, find: (on, t) => (on === 'inch' ? INCH : METRIC).find(r => r.t === t) || null };
if (typeof module === 'object') module.exports = root.FM;
})(typeof window === 'object' ? window : globalThis);
