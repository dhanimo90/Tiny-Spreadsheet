import fs from 'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)&31,+s.slice(1)];
const e1={e:'#DIV/0!'},e2={e:'#VALUE!'},e3={e:'#REF!'},e4={e:'#NAME?'},e5={e:'#N/A'},e6={e:'#NUM!'},e7={e:'#CIRC!'};
const J=v=>v&&typeof v=='object'&&v.e;
let RT=[];
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const M=-2209161600000;
let m;
function parse(s) {
const t = [];
let i = 0;
TOK.lastIndex = 0;
while (m = TOK.exec(s)) t.push(m);
const op = v => t[i]?.[5] === v;
const bin = (n, o) => () => {
let a = n();
while(t[i]&&o.includes(t[i][5]))a=['b',t[i++][5],a,n()];
return a;
};
const prim = () => {
const x = t[i++];
if (x[1]) return ['l', +x[1]];
if(x[2])return['l',x[2].slice(1,-1).replaceAll('""','"')];
if (x[3]) {
const[p,q=p]=x[3].replaceAll('$','').split(':').map(at);
const r = [p[0], p[1], q[0], q[1]];
RT.push(r);
return ['g', r];
}
if (x[4]) {
const w = x[4], a = [];
if(!op('('))return['l',w==='TRUE'?true:w==='FALSE'?false:e4];
for(i++;!op(')');op(',')&&i++)a.push(cmp());
i++;
return ['f', w, a];
}
return (m = cmp(), i++, m);
};
const un=()=>op('-')||op('+')?['n',t[i++][5],un()]:prim();
const pct = () => {
let a = un();
for(;op('%');i++)a=['p',a];
return a;
};
const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cmp();
}
function workbook(text) {
const cells = [], order = [], busy = {};
for (const line of text.split('\n')) {
if (!line) continue;
const [ref, s] = line.split('\t'), [c, r] = at(ref), x = {};
if (s[0] === '=') {
RT = [];
x.ast = parse(s.slice(1));
x.q = RT.slice();
order.push(ref);
for (const q of x.q) if (c >= q[0] && c <= q[2] && r >= q[1] && r <= q[3]) x.v = e7;
} else x.v = s === 'TRUE' ? true : s === 'FALSE' ? false : s[0] === "'" ? s.slice(1) : (m = +s, m === m ? m : s);
cells[r * 32 + c] = x;
}
const get = (c, r) => {
const k = r * 32 + c, x = cells[k];
if (!x) return null;
if (busy[k]) return e7;
if (!('v' in x)) {
busy[k] = 1;
x.v = ev(x.ast) ?? 0;
delete busy[k];
}
return x.v;
};
const N = v => typeof v === 'number' ? v : v == null ? 0 : J(v) ? v : typeof v === 'boolean' ? +v : (m = NR.exec(v), !m ? e2 : m[2] ? +m[1] / 100 : +m[1]);
const T = v => typeof v === 'string' ? v : v == null ? '' : J(v) ? v : typeof v === 'boolean' ? v ? 'TRUE' : 'FALSE' : +v.toPrecision(15) + '';
const K = v => typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
const D = v => ({ number: 0, string: '', boolean: false })[typeof v];
const O = (a, b) => {
if (a == null) a = D(b);
if (b == null) b = D(a);
if (K(a) !== K(b)) return K(a) < K(b) ? -1 : 1;
if (K(a) === 1) a = a.toLowerCase(), b = b.toLowerCase();
return a < b ? -1 : a > b ? 1 : 0;
};
const Q = n => n[0] === 'g' && n[1];
const A = q => {
const o = [];
for (let r = q[1]; r <= q[3]; r++) for (let c = q[0]; c <= q[2]; c++) o.push(get(c, r));
return o;
};
const U = a => {
const o = [];
for (const n of a) {
const q = Q(n);
if (q) for (const v of A(q)) {
if (J(v)) return v;
if (typeof v === 'number') o.push(v);
} else {
const v = N(ev(n));
if (J(v)) return v;
o.push(v);
}
}
return o;
};
const L = (v, l, t) => {
let f = -1;
for (let k = 0; k < l.length; k++) {
const o = O(l[k], v);
if (t ? (t > 0 ? o <= 0 : o >= 0) : !o) {
if (!t) return k;
f = k;
} else if (t) break;
}
return f;
};
const S2 = (a, left) => {
const t = T(ev(a[0]));
if (J(t)) return t;
const n = a.length === 2 ? ev(a[1]) : 1;
return left ? t.slice(0, n) : t.slice(-n);
};
const D2 = (a, k) => {
const z = new Date(M + ev(a[0]) * 864e5);
return [z.getUTCFullYear(), z.getUTCMonth() + 1, z.getUTCDate()][k];
};
const H = (a, f) => {
const x = U(a);
return J(x) ? x : f(x);
};
const F = {
SUM: a => H(a, x => x.reduce((s, y) => s + y, 0)),
AVERAGE: a => H(a, x => x.length ? x.reduce((s, y) => s + y, 0) / x.length : e1),
MIN: a => H(a, x => x.length ? Math.min(...x) : 0),
MAX: a => H(a, x => x.length ? Math.max(...x) : 0),
COUNT: a => {
let n = 0;
for (const x of a) {
const q = Q(x);
if (q) {
for (const v of A(q)) if (typeof v === 'number') n++;
continue;
}
const v = ev(x);
if (v != null && !J(N(v))) n++;
}
return n;
},
IF: a => {
const c = ev(a[0]);
return c === 'FALSE' || !c ? (a.length === 3 ? ev(a[2]) : false) : ev(a[1]);
},
VLOOKUP: a => {
const v = ev(a[0]);
if (J(v)) return v;
const q = Q(a[1]);
const col = ev(a[2]);
const ap = a.length === 4 ? ev(a[3]) : true;
if (col > q[2] - q[0] + 1) return e3;
q[2] = q[0];
const k = L(v, A(q), ap ? 1 : 0);
if (k < 0) return e5;
return get(q[0] + col - 1, q[1] + k);
},
INDEX: a => {
const q = Q(a[0]);
let r = N(ev(a[1]));
if (J(r)) return r;
let c = 1;
if (a.length === 3) c = ev(a[2]);
else if (q[1] === q[3] && q[2] > q[0]) {
c = r;
r = 1;
}
if (r < 1) return e2;
if (r > q[3] - q[1] + 1 || c > q[2] - q[0] + 1) return e3;
return get(q[0] + c - 1, q[1] + r - 1);
},
MATCH: a => {
const v = ev(a[0]);
if (J(v)) return v;
const q = Q(a[1]);
const t = a.length === 3 ? Math.sign(ev(a[2])) : 1;
const k = L(v, A(q), t);
return k < 0 ? e5 : k + 1;
},
CONCAT: a => {
let s = '';
for (const n of a) {
const q = Q(n);
for (const v of q ? A(q) : [ev(n)]) {
const t = T(v);
if (J(t)) return t;
s += t;
}
}
return s;
},
LEFT: a => S2(a, 1),
RIGHT: a => S2(a, 0),
LEN: a => {
const t = T(ev(a[0]));
return J(t) ? t : t.length;
},
DATE: a => {
const [y, m2, d] = a.map(ev);
if (y < 1900 || y > 9999) return e6;
const s = (Date.UTC(y, m2 - 1, d) - M) / 864e5;
if (s < 61 || s > 2958465) return e6;
return s;
},
YEAR: a => D2(a, 0),
MONTH: a => D2(a, 1),
DAY: a => D2(a, 2),
};
const Y = (op, a, b) => {
if (op === '&') {
const s = T(a), t = T(b);
return J(s) ? s : J(t) ? t : s + t;
}
if (op[0] === '=' || op[0] === '<' || op[0] === '>') {
if (J(a)) return a;
if (J(b)) return b;
const o = O(a, b);
return { '=': o === 0, '<>': o !== 0, '<': o < 0, '>': o > 0, '<=': o <= 0, '>=': o >= 0 }[op];
}
const x = N(a), y = N(b);
if (J(x)) return x;
if (J(y)) return y;
const p = Math.pow(x, y);
return op === '^' ? (x === 0 && y === 0 ? e6 : x === 0 && y < 0 ? e1 : p !== p ? e6 : p) : { '+': x + y, '-': x - y, '*': x * y, '/': y === 0 ? e1 : x / y }[op];
};
const ev = n => n[0] === 'l' ? n[1] : n[0] === 'g' ? get(n[1][0], n[1][1]) : n[0] === 'n' ? (n[1] === '+' ? ev(n[2]) : (m = N(ev(n[2])), J(m) ? m : -m)) : n[0] === 'p' ? (m = N(ev(n[1])), J(m) ? m : m / 100) : n[0] === 'f' ? (F[n[1]] ? F[n[1]](n[2]) : e4) : Y(n[1], ev(n[2]), ev(n[3]));
return order.map(ref => `${ref}\t${(v => J(v) ? v.e : typeof v === 'string' ? JSON.stringify(v) : typeof v === 'boolean' ? v ? 'TRUE' : 'FALSE' : v + '')(get(at(ref)[0], at(ref)[1]))}\n`).join('');
}
for (const id of fs.readdirSync(I)) fs.mkdirSync(O + '/' + id, { recursive: !0 }), fs.writeFileSync(O + '/' + id + '/values.txt', workbook(fs.readFileSync(I + '/' + id + '/workbook.txt', 'utf8')));
