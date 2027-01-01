// The scientific calculator. It reads the keys as a list, works them out in the usual order, and keeps each step.
// sin, cos, tan and √ work on the one value right after them. Use parentheses to give them more.
(function (root) {
const D = Math.PI / 180, FN = ['sin', 'cos', 'tan', 'sin⁻¹', 'cos⁻¹', 'tan⁻¹', '√'], OPS = ['+', '−', '×', '÷', '^'];
// Trims the tiny error computers leave, so 0.1 + 0.2 reads 0.3
const clean = x => { const r = parseFloat(x.toPrecision(12)); return r === 0 ? 0 : r; };
const show = (x, n = 10) => { const r = parseFloat(x.toPrecision(n)), a = Math.abs(r); if (r !== 0 && (a >= 1e12 || a < 1e-6)) return r.toExponential(5).replace(/\.?0+e/, 'e').replace('e+', ' × 10^').replace('e-', ' × 10^−').replace(/^-/, '−'); return r.toFixed(Math.max(0, Math.min(10, n - 1 - Math.floor(Math.log10(a || 1))))).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '').replace(/^-/, '−'); };
const isNum = t => typeof t === 'string' && /^\d*\.?\d*$/.test(t) && t !== '';
const stop = m => { throw { say: m }; };
// keys: a list such as ['sin', '30', '×', '2.5']. Past answers are {v: number}.
function run(keys, deg = true) {
  const steps = [], t = keys.slice(); let i = 0;
  const unit = deg ? '°' : '', s = x => show(x, 8), w = x => x < 0 ? `(${s(x)})` : s(x);
  const step = (text, v) => { if (!isFinite(v)) stop('That number is too big for this calculator.'); v = clean(v); steps.push(`${text} = ${s(v)}`); return v; };
  const starts = k => k !== undefined && (typeof k === 'object' || isNum(k) || k === '.' || k === 'π' || k === '(' || FN.includes(k));
  function add() { let a = mul(); while (t[i] === '+' || t[i] === '−') { const o = t[i++], b = mul(); a = step(`${s(a)} ${o} ${w(b)}`, o === '+' ? a + b : a - b); } return a; }
  function mul() { let a = sign(); while (t[i] === '×' || t[i] === '÷' || starts(t[i])) { const o = t[i] === '÷' ? t[i++] : t[i] === '×' ? t[i++] : '×', b = sign(); if (o === '÷' && b === 0) stop('You can’t divide by zero.'); a = step(`${s(a)} ${o} ${w(b)}`, o === '×' ? a * b : a / b); } return a; }
  function sign() { if (t[i] === '−') { i++; return -sign(); } return fn(); }
  function fn() {
    const k = t[i]; if (!FN.includes(k)) return pow(); i++; const x = sign();
    if (k === '√') { if (x < 0) stop('A negative number has no square root, because any number times itself comes out positive.'); return step(`√${w(x)}`, Math.sqrt(x)); }
    if (k.endsWith('⁻¹')) { const n = k.slice(0, 3); if (n !== 'tan' && Math.abs(x) > 1) stop(`${k} only works from −1 to 1. ${n} is one side divided by the long side, so it can’t be more than 1. Check which number you divided by.`); const r = { sin: Math.asin, cos: Math.acos, tan: Math.atan }[n](x); const v = clean(deg ? r / D : r); steps.push(`${k} ${w(x)} = ${s(v)}${unit}`); return v; }
    const r = deg ? x * D : x; if (k === 'tan' && Math.abs(Math.cos(r)) < 1e-12) stop(`tan ${s(x)}${unit} has no answer. At that angle the line is straight up, so there is no bottom side to divide by.`);
    const v = { sin: Math.sin, cos: Math.cos, tan: Math.tan }[k](r); return step(`${k} ${w(x)}${unit}`, Math.abs(v) < 1e-14 ? 0 : v);
  }
  function pow() { const a = post(); if (t[i] !== '^') return a; i++; const b = sign(), v = Math.pow(a, b); if (a === 0 && b < 0) stop('You can’t divide by zero.'); if (Number.isNaN(v)) stop('A negative number can’t be raised to that power.'); return step(`${w(a)} ^ ${w(b)}`, v); }
  function post() { let a = one(); while (t[i] === '²') { i++; a = step(`${w(a)} × ${w(a)}`, a * a); } return a; }
  function one() {
    const k = t[i]; if (k === undefined) stop(''); i++;
    if (typeof k === 'object') return k.v; if (k === 'π') return Math.PI;
    if (k === '(') { const a = add(); if (t[i] === ')') i++; else if (i < t.length) stop('Check the parentheses.'); return a; }
    if (isNum(k) && k !== '.') return parseFloat(k); i--; stop(k === ')' ? 'Check the parentheses.' : ''); }
  try { const v = add(); if (i < t.length) stop('Check the parentheses.'); if (!isFinite(v)) stop('That number is too big for this calculator.'); return { v: clean(v), steps }; }
  catch (e) { if (e && e.say !== undefined) return e.say ? { err: e.say } : { need: 1 }; throw e; }
}
// The keys written out the way you would on paper
const text = keys => keys.map((k, i) => typeof k === 'object' ? (k.v < 0 && i ? `(${show(k.v)})` : show(k.v)) : OPS.includes(k) ? (k === '−' && (i === 0 || OPS.includes(keys[i - 1]) || keys[i - 1] === '(' || FN.includes(keys[i - 1])) ? '−' : k === '^' ? '^' : ` ${k} `) : FN.includes(k) && k !== '√' ? (i && !OPS.includes(keys[i - 1]) && keys[i - 1] !== '(' ? ' ' : '') + k + ' ' : k).join('');
// Adds one key press to the list and returns the new list
function press(keys, k) {
  const l = keys.slice(), e = l[l.length - 1];
  if (/^[\d.]$/.test(k)) { if (isNum(e) || e === '.') { if (k === '.' && e.includes('.')) return l; if (e.length >= 14) return l; l[l.length - 1] = e === '0' && k !== '.' ? k : e + k; } else l.push(k === '.' ? '0.' : k); return l; }
  if (OPS.includes(k)) { if (!l.length || e === '(' || FN.includes(e)) { if (k === '−') l.push(k); return l; } if (OPS.includes(e)) { if (k === '−' && e !== '−' && e !== '+') { l.push(k); return l; } while (OPS.includes(l[l.length - 1])) l.pop(); if (!l.length || l[l.length - 1] === '(' || FN.includes(l[l.length - 1])) { if (k === '−') l.push(k); return l; } } l.push(k); return l; }
  if (k === '²' || k === ')') { if (!l.length || e === '(' || OPS.includes(e) || FN.includes(e)) return l; if (k === ')' && l.filter(x => x === '(').length <= l.filter(x => x === ')').length) return l; l.push(k); return l; }
  l.push(k); return l;
}
const back = keys => { const l = keys.slice(), e = l.pop(); if (isNum(e) && e.length > 1 && e !== '0.') l.push(e.slice(0, -1)); return l; };
// Turns a written sum back into keys, for answers saved before the keys were kept
const keysOf = t => t.match(/(?:sin|cos|tan)⁻¹|sin|cos|tan|√|²|[()π^+−×÷]|[\d.]+/g) || [];
const M = { run, keysOf, text, press, back, show, FN, OPS }; root.CALC = M; if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
