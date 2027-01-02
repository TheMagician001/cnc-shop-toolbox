// Lathe toolholder codes, copied from the Engineers Black Book, USA Edition, pages 134, 135, 142, 143 and 144.
// Finished but hidden. Change SHOW to true to put it on the Home page. To look at it before then, add ?holders to the web address.
(function (root) {
const SHOW = false;
const IN = root.IN || (typeof require !== 'undefined' ? require('./inserts.js') : null), { SHAPE, RELIEF, IC, ICD, LEN, COL, obj } = IN;
const CLAMP = obj('C=Clamp lock|M=Clamp and pin lock|P=Pin lock|S=Screw lock|W=Wedge lock');
const OUT = obj('A=90°|B=75°|D=45°|F=90°|G=90°|H=107.5°|J=93°|K=75°|L=95°|N=63°|P=117.5°|R=75°|S=45°|T=60°|U=93°|V=72.5°');
const BORE = obj('F=90°|K=75°|L=95°|P=117.5°|Q=107.5°|S=45°|U=93°|Y=85°');
const BAR = obj('A=Steel with a coolant hole|C=Carbide|E=Carbide with coolant through|S=Steel');
const DIA = obj('03=3/16|04=1/4|05=5/16|06=3/8|08=1/2|10=5/8|12=3/4|16=1|20=1-1/4|24=1-1/2|28=1-3/4|32=2|36=2-1/4|40=2-1/2');
const SHANK = obj('05=5/16 x 5/16|06=3/8 x 3/8|08=1/2 x 1/2|10=5/8 x 5/8|12=3/4 x 3/4|16=1 x 1|20=1-1/4 x 1-1/4|24=1-1/2 x 1-1/2|32=2 x 2|64=3/4 x 1|66=3/4 wide, height not sure|85=1 x 1-1/4|86=1 x 1-1/2|91=1-1/4 x 1-1/2');
const LIN = obj('A=4|B=4-1/2|C=5|D=6|E=7|F=8|G=10|H=12'), LMM = obj('A=32|C=50|D=60|E=70|F=80|H=100|K=125|M=150|P=170|R=200|S=250|T=300');
const BIN = obj('J=4-1/2|K=5|L=5-1/2|M=6|N=6-1/2|P=6-3/4|Q=7|R=8|S=10|T=12|U=14|V=16'), BMM = obj('J=110|K=125|L=140|M=150|N=160|P=170|Q=180|R=200|S=250|T=300|U=350|V=400');
const TMM = obj('D=60|F=80|H=100|K=125|L=140|M=150|P=170|R=200|S=250|T=300|U=350|V=400'), TIC = obj('06=3.97|08=4.76|11=6.35|16=9.525|22=12.70|27=15.875');
const HAND = { R: 'Right hand', L: 'Left hand', N: 'Neutral' }, W66 = 'The book prints this one as 1/2 high, which does not fit. In this group the first digit is the width in eighths and the second is the height in quarters, and that makes 66 come out 1-1/2 high. Measure the shank.';
const ic = '(1\\.2|1\\.5|1\\.8|2\\.5|[234568])';
function decode(raw) {
  const s = String(raw || '').toUpperCase().replace(/[–—]/g, '-').replace(/[\s/]/g, ''); if (!s) return { empty: 1 };
  const rows = [], add = (code, name, val, why, x) => rows.push({ code, name, val: val || 'Not in the book', bad: !val, why, ...x }); let m;
  const mid = (c, sh, ap, re, h, T) => { add(c, 'Clamping', CLAMP[c], 'How the insert is held in the pocket.'); add(sh, 'Insert shape', SHAPE[sh], 'The insert has to start with this same letter.', { pic: SHAPE[sh] && ['shape', sh] }); add(ap, 'Approach angle', T[ap], 'The angle between the cutting edge and the way the tool feeds.'); add(re, 'Insert relief', RELIEF[re], 'The second letter of the insert has to match this one.'); add(h, 'Hand', HAND[h], T === BORE ? 'Which hand the bar is made for.' : 'Right hand cuts toward the chuck. Left hand cuts away from it. Neutral goes both ways.'); };
  const small = v => add(v, 'Insert size', `${IC[v]} in. inscribed circle (${ICD[v]})`, 'The first number on an inch insert has to match this one.'), edge = (v, sh) => { const i = LEN[sh] ? LEN[sh].indexOf(v) : -1; add(v, 'Insert size', `${+v} mm edge${i >= 0 ? `, the ${IC[COL[i]]} in. size` : ''}`, 'The first two digits on a metric insert have to match this one.'); };
  const own = r => { if (r) add(r, 'Maker\'s own code', 'See their catalog', 'The book leaves this part to the maker.'); }, end = (head) => ({ rows, done: 1, head });
  const core = '([CMPSW])([A-Z])([A-Z])([A-Z])([RLN])-?';
  if ((m = new RegExp('^([ACES])(\\d\\d)([A-Z])-?' + core + '(?:' + ic + '(?!\\d)|(\\d\\d))-?(.*)$').exec(s))) {
    const big = !!m[9]; add(m[1], 'Bar', BAR[m[1]], 'What the shank is made of. Carbide bends less, so it can hang out farther.'); add(m[2], 'Bar diameter', big ? DIA[m[2]] && DIA[m[2]] + ' in.' : +m[2] + ' mm', 'The hole you bore has to be bigger than the bar.'); add(m[3], 'Length', big ? BIN[m[3]] && BIN[m[3]] + ' in.' : BMM[m[3]] && BMM[m[3]] + ' mm', 'Overall length of the bar.');
    mid(m[4], m[5], m[6], m[7], m[8], BORE); big ? small(m[9]) : edge(m[10], m[5]); own(m[11]); return end(`${big ? (DIA[m[2]] || m[2]) + ' in.' : +m[2] + ' mm'} boring bar`);
  }
  if ((m = /^([CS])([ENI])([RL])(\d\d)(\d\d)([A-Z])(\d\d)-?(.*)$/.exec(s))) {
    add(m[1], 'Clamping', { C: 'Clamp', S: 'Screw' }[m[1]], 'How the insert is held in the pocket.'); add(m[2], 'Use', m[2] === 'E' ? 'Outside threads' : 'Inside threads', 'Some makers use I instead of N for inside.'); add(m[3], 'Hand', HAND[m[3]], 'Has to match the insert.');
    add(m[4] + m[5], 'Shank', m[4] === '00' ? `${+m[5]} mm round` : `${+m[4]} x ${+m[5]} mm`, 'Height, then width. Two zeros first means a round bar.'); add(m[6], 'Length', TMM[m[6]] && TMM[m[6]] + ' mm', 'Overall length of the tool.'); add(m[7], 'Insert size', TIC[m[7]] && `${+m[7]} mm edge, ${TIC[m[7]]} mm inscribed circle`, 'The first two digits on the threading insert have to match this one.'); own(m[8]); return end(`${m[2] === 'E' ? 'Outside' : 'Inside'} threading tool`);
  }
  if ((m = new RegExp('^' + core + '(\\d\\d)(\\d\\d)-?([A-Z])-?(\\d\\d)-?(.*)$').exec(s))) {
    mid(m[1], m[2], m[3], m[4], m[5], OUT); add(m[6], 'Shank height', +m[6] + ' mm', 'Has to fit the tool block.'); add(m[7], 'Shank width', +m[7] + ' mm', 'Has to fit the tool block.'); add(m[8], 'Length', LMM[m[8]] && LMM[m[8]] + ' mm', 'Overall length of the tool.'); edge(m[9], m[2]); own(m[10]); return end(`${+m[6]} x ${+m[7]} mm turning tool`);
  }
  if ((m = new RegExp('^' + core + '(\\d\\d)-?' + ic + '(?!\\d)([A-H])?-?(.*)$').exec(s))) {
    mid(m[1], m[2], m[3], m[4], m[5], OUT); const k = SHANK[m[6]]; add(m[6], 'Shank', k && (m[6] === '66' ? k : k + ' in.'), 'Width, then height.', { note: m[6] === '66' ? W66 : '' }); small(m[7]); if (m[8]) add(m[8], 'Length', LIN[m[8]] + ' in.', 'Overall length of the tool.'); own(m[9]); return end(`${m[6] === '66' ? '3/4 in. wide' : k ? k + ' in.' : m[6]} turning tool`);
  }
  return { rows, more: 'Type the whole code, like CTGPR 16-3D or S24T CTFPR-3.' };
}
const M = { SHOW, decode }; root.HO = M; if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
