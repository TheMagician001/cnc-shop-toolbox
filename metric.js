// Smallest and largest hole (internal minor diameter, class 6H) for metric threads, in millimeters.
// Copied by hand from Ricardo's paper: Table 12, Internal Metric Thread, M Profile, ANSI/ASME B1.13M.
(function (root) {
const DR = root.DR;
const ROWS = `1.6x0.35 1.221 1.321|2x0.4 1.567 1.679|2.5x0.45 2.013 2.138|3x0.5 2.459 2.599|3.5x0.6 2.850 3.010|4x0.7 3.242 3.422|5x0.8 4.134 4.334|6x1 4.917 5.153|8x1.25 6.647 6.912|8x1 6.917 7.153|10x1.5 8.376 8.676|10x1.25 8.647 8.912|10x0.75 9.188 9.378|12x1.75 10.106 10.441|12x1.5 10.376 10.676|12x1.25 10.647 10.912|12x1 10.917 11.153|14x2 11.835 12.210|14x1.5 12.376 12.676|15x1 13.917 14.153|16x2 13.835 14.210|16x1.5 14.376 14.676|17x1 15.917 16.153|18x1.5 16.376 16.676|20x2.5 17.294 17.744|20x1.5 18.376 18.676|20x1 18.917 19.153|22x2.5 19.294 19.744|22x1.5 20.376 20.676|24x3 20.752 21.252|24x2 21.835 22.210|25x1.5 23.376 23.676|27x3 23.752 24.252|27x2 24.835 25.210|30x3.5 26.211 26.771|30x2 27.835 28.210|30x1.5 28.376 28.676|33x2 30.835 31.210|35x1.5 33.376 33.676|36x4 31.670 32.270|36x2 33.835 34.210|39x2 36.835 37.210|40x1.5 38.376 38.676|42x4.5 37.129 37.799|42x2 39.835 40.210|45x1.5 43.376 43.676|48x5 42.587 43.297|48x2 45.835 46.210|50x1.5 48.376 48.676|55x1.5 53.376 53.676|56x5.5 50.046 50.796|56x2 53.835 54.210|60x1.5 58.376 58.676|64x6 57.505 58.305|64x2 61.835 62.210|65x1.5 63.376 63.676|70x1.5 68.376 68.676|72x6 65.505 66.305|72x2 69.835 70.210|75x1.5 73.376 73.676|80x6 73.505 74.305|80x2 77.835 78.210|80x1.5 78.376 78.676|85x2 82.835 83.210|90x6 83.505 84.305|90x2 87.835 88.210|95x2 92.835 93.210|100x6 93.505 94.305|100x2 97.835 98.210|105x2 102.835 103.210|110x2 107.835 108.210|120x2 117.835 118.210|130x2 127.835 128.210|140x2 137.835 138.210|150x2 147.835 148.210|160x3 156.752 157.252|170x3 166.752 167.252|180x3 176.752 177.252|190x3 186.752 187.252|200x3 196.752 197.252`
  .split('|').map(r => { const [t, lo, hi] = r.split(' '); return { t: 'M' + t, lo, hi }; });
// Ricardo's Gagemaker reports calculate a slightly different largest hole for these two
const NOTE = { M6x1: '5.147', 'M12x1.75': '10.446' };
const find = t => ROWS.find(r => r.t === t) || null;
// To inches at four places. The smallest hole rounds up and the largest rounds down, so rounding never steps outside the limits.
const up = mm => Math.ceil(mm / 25.4 * 1e4 - 1e-7) / 1e4, down = mm => Math.floor(mm / 25.4 * 1e4 + 1e-7) / 1e4;
const size = t => t.slice(1).split('x').map(Number), L = DR.LISTS.metric;
L.forEach(r => { if (r.only && find(r.t)) { delete r.only; r.nocard = true; } });
ROWS.filter(r => !L.some(x => x.t === r.t)).forEach(r => L.push({ t: r.t, nocard: true }));
L.sort((a, b) => { const x = size(a.t), y = size(b.t); return x[0] - y[0] || y[1] - x[1]; });
root.MT = { ROWS, NOTE, find, up, down };
if (typeof module === 'object') module.exports = root.MT;
})(typeof window === 'object' ? window : globalThis);
