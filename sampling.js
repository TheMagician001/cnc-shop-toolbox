// Sampling: how many parts to check from a lot, and how many bad ones it can have.
// GENERAL VERSION, for reference only. It follows the published single sampling, normal inspection plans of MIL-STD-105E,
// the free government standard that ANSI/ASQ Z1.4 grew out of. Check it against the shop's own Z1.4 pages when they come in.
(function (root) {
const { f, JOBS } = root.TR || require('./trig.js');
const LET = 'ABCDEFGHJKLMNPQR'.split(''), N = [2, 3, 5, 8, 13, 20, 32, 50, 80, 125, 200, 315, 500, 800, 1250, 2000];
// Table I: the biggest lot for each row, then the letters for levels I, II and III
const LOT = [[8, 'AAB'], [15, 'ABC'], [25, 'BCD'], [50, 'CDE'], [90, 'CEF'], [150, 'DFG'], [280, 'EGH'], [500, 'FHJ'], [1200, 'GJK'], [3200, 'HKL'], [10000, 'JLM'], [35000, 'KMN'], [150000, 'LNP'], [500000, 'MPQ'], [Infinity, 'NQR']];
const AQL = ['.065', '.10', '.15', '.25', '.40', '.65', '1.0', '1.5', '2.5', '4.0', '6.5', '10'];
// Table II-A runs in diagonals: one letter down and one AQL to the left is the same plan. Step 0 is accept on 0. Steps 1 and 2 are the arrows.
const AC = { 0: 0, 3: 1, 4: 2, 5: 3, 6: 5, 7: 7, 8: 10, 9: 14, 10: 21 };
function plan(i, a) { // i is the letter, a is the AQL. Follows the arrows to the plan that applies.
  const s = k => k + AQL.indexOf(a) + 4 - 14, d = s(i); let k = i;
  if (d in AC) return { k, ac: AC[d] };
  const way = d < 0 || d === 2 || (d === 1 && i === 0) ? 1 : -1; while (!(s(k) in AC)) k += way;
  return { k, ac: AC[s(k)], way };
}
const big = n => n.toLocaleString('en-US');
const run = lv => k => {
  if (!(k.n >= 2) || k.n % 1) return { err: 'Enter how many parts are in the lot, 2 or more.' };
  const r = LOT.findIndex(x => k.n <= x[0]), L = LOT[r][1][lv], i = LET.indexOf(L), p = plan(i, k.a), n = N[p.k], all = n >= k.n, from = r ? LOT[r - 1][0] + 1 : 2, lots = LOT[r][0] === Infinity ? `${big(from)} and up` : `${big(from)} to ${big(LOT[r][0])}`, name = ['I', 'II', 'III'][lv];
  return { out: all ? [['Check', `All ${big(k.n)} parts`], ['Accept the lot with', p.ac + ' bad'], ['Reject it at', p.ac + 1 + ' bad']] : [['Check', `${big(n)} parts`], ['Accept the lot with', p.ac ? `${p.ac} bad or fewer` : '0 bad'], ['Reject it at', `${p.ac + 1} bad or more`]],
    lines: [`Lots of ${lots} at level ${name} are code letter ${L}`, `Letter ${L} means check ${big(N[i])}`, ...(p.way ? [`At AQL ${k.a} the table has an arrow pointing ${p.way > 0 ? 'down' : 'up'}, so use letter ${LET[p.k]} instead: check ${big(n)}`] : []), `At AQL ${k.a}: accept on ${p.ac}, reject on ${p.ac + 1}`, ...(all ? [`The plan asks for ${big(n)} and you only have ${big(k.n)}, so check every part`] : [])],
    why: `The level says how hard you look, and the AQL says how many bad parts you will put up with. Level II is the normal one. Bigger lots get bigger samples, but not by much, because what you learn depends mostly on how many parts you check and not on how many you made. Take the parts at random from the whole lot, not all from one end of the run. AQL does not mean it is fine to ship bad parts: any bad part you find still gets pulled. This is single sampling with normal inspection. It does not cover tightened or reduced inspection, or plans that reject on any bad part.` };
};
const NOTE = 'The AQL comes from your quality manual, print or customer. Use your shop\'s own sampling plan to accept or reject parts.';
const mk = (lv, mode) => ({ mode, about: 'How many parts to check from a lot, and how many bad ones it can have. Pick the AQL below.', fields: [['n', 'Parts in the lot', '100']], run: run(lv) });
JOBS.samp = { name: 'Sampling', tag: 'How many parts to check', ref: NOTE, picks: ['a', AQL, AQL, '1.0', 1], ...mk(1, 'Level II'), alt: [mk(0, 'Level I'), mk(2, 'Level III')] };
const M = { plan, LET, N, LOT, AQL }; root.SA = M; if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
