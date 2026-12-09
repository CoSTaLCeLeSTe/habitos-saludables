// Diario de comidas: entiende frases como «2 huevos revueltos, una tostada con
// aceite y un café con leche» y estima calorías y proteína al momento.
import { state, peekDay } from './store.js';
import { sum } from './util.js';

const DB = () => window.HS_DATA.diario;
export const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// ───────── Índice (se construye una vez) ─────────
let IDX = null;
function variants(w) {
  const out = new Set([w]);
  if (w.length > 3 && w.endsWith('s')) out.add(w.slice(0, -1));
  if (w.length > 4 && w.endsWith('es')) out.add(w.slice(0, -2));
  if (w.length > 4 && w.endsWith('ces')) out.add(w.slice(0, -3) + 'z');
  return out;
}
function tokenize(text) {
  const t = norm(text)
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/(\d)([a-z])/g, '$1 $2').replace(/([a-z])(\d)/g, '$1 $2')
    .replace(/[^a-z0-9.\/\s,;+\n-]/g, ' ')
    .replace(/[,;+\n]/g, ' , ')
    .replace(/\s-\s/g, ' , ');
  return t.split(/\s+/).filter(Boolean).map(w => ({ w, v: variants(w), sep: w === ',' }));
}
function index() {
  if (IDX) return IDX;
  const foods = DB().alimentos.map(f => ({ ...f, u: Object.fromEntries(Object.entries(f.u || {}).map(([k, v]) => [norm(k), v])) }));
  const byFirst = new Map();
  for (const f of foods) {
    for (const a of f.a) {
      const toks = tokenize(a).map(t => t.w);
      if (!toks.length) continue;
      const entry = { f, toks, len: toks.length };
      const k = toks[0];
      for (const v of variants(k)) { if (!byFirst.has(v)) byFirst.set(v, []); byFirst.get(v).push(entry); }
    }
  }
  for (const list of byFirst.values()) list.sort((a, b) => b.len - a.len);
  const units = Object.fromEntries(Object.entries(DB().unidades).map(([k, v]) => [norm(k), v]));
  IDX = { foods, byFirst, units, nums: DB().numeros, sizes: DB().tamanos, ignore: new Set(DB().ignorar.map(norm)), byId: Object.fromEntries(foods.map(f => [f.id, f])) };
  return IDX;
}
export function food(id) { return index().byId[id]; }

function tokEq(tok, w, exact) { return exact ? tok.w === w : tok.v.has(w) || variants(w).has(tok.w); }
function matchAt(toks, i) {
  const X = index();
  const cands = [];
  for (const v of toks[i].v) for (const e of X.byFirst.get(v) || []) cands.push(e);
  let best = null, bestScore = -1;
  for (const e of cands) {
    if (i + e.len > toks.length) continue;
    let exact = true, ok = true;
    for (let k = 0; k < e.len; k++) {
      const t = toks[i + k];
      if (t.sep) { ok = false; break; }
      if (t.w === e.toks[k]) continue;
      if (tokEq(t, e.toks[k], false)) { exact = false; continue; }
      ok = false; break;
    }
    if (!ok) continue;
    const score = e.len * 10 + (exact ? 1 : 0);
    if (score > bestScore) { best = e; bestScore = score; }
  }
  return best;
}
const isNum = (w) => /^\d+(\.\d+)?$/.test(w) || /^\d+\/\d+$/.test(w);
const numVal = (w) => { if (/^\d+\/\d+$/.test(w)) { const [a, b] = w.split('/').map(Number); return b ? a / b : null; } return Number(w); };

// ───────── Analizador ─────────
export function parse(text) {
  const X = index();
  const toks = tokenize(text);
  const used = new Array(toks.length).fill(false);
  const items = [];
  // 1) alimentos (el alias más largo gana; una unidad seguida de alimento no cuenta como alimento)
  for (let i = 0; i < toks.length; i++) {
    if (used[i] || toks[i].sep) continue;
    const w = toks[i].w;
    const m0 = matchAt(toks, i);
    if (unitKey(w) && !(m0 && m0.len > 1)) {
      let j = i + 1; if (toks[j]?.w === 'de') j++;
      if (toks[j] && matchAt(toks, j)) continue;
    }
    if (X.ignore.has(w) && items.length && used[i - 1]) { used[i] = true; continue; } // «pollo cocido», «pimientos fritos»
    const m = m0;
    if (!m) continue;
    for (let k = i; k < i + m.len; k++) used[k] = true;
    items.push({ f: m.f, start: i, end: i + m.len, alias: m.toks });
    i += m.len - 1;
  }
  // 2) cantidades, unidades y tamaños alrededor de cada alimento
  items.forEach((it, n) => {
    const f = it.f;
    let qty = null, unit = null, grams = null, size = 1;
    let k = it.start - 1;
    const prevEnd = n > 0 ? items[n - 1].end : 0;
    const take = (j) => { used[j] = true; };
    if (k >= prevEnd && toks[k]?.w === 'de') { take(k); k--; }
    if (k >= prevEnd && X.sizes[toks[k]?.w]) { size *= X.sizes[toks[k].w]; take(k); k--; }
    if (k >= prevEnd && unitKey(toks[k]?.w)) { unit = unitKey(toks[k].w); take(k); k--; }
    if (k >= prevEnd && X.sizes[toks[k]?.w]) { size *= X.sizes[toks[k].w]; take(k); k--; }
    if (k >= prevEnd && toks[k] && (isNum(toks[k].w) || X.nums[toks[k].w] != null)) {
      qty = isNum(toks[k].w) ? numVal(toks[k].w) : X.nums[toks[k].w]; take(k); k--;
    }
    // «dos cañas», «una copa»: el propio nombre es la unidad
    if (!unit && it.alias.length === 1) { const fu = [...toks[it.start].v].find(v => f.u[v] != null); if (fu) unit = fu; }
    // «150 g de pollo» ya está; «pollo 150 g» o «pollo de 150 g»
    let j = it.end;
    if (toks[j]?.w === 'de' && isNum(toks[j + 1]?.w || '')) j++;
    if (toks[j] && isNum(toks[j].w) && toks[j + 1] && /^(g|gr|grs|gramo|gramos|kg|kilo|kilos|ml|cl|l|litro|litros)$/.test(toks[j + 1].w)) {
      if (qty == null && !unit) { qty = numVal(toks[j].w); unit = toks[j + 1].w; take(j); take(j + 1); if (toks[it.end]?.w === 'de') take(it.end); }
    }
    if (toks[j] && X.sizes[toks[j].w]) { size *= X.sizes[toks[j].w]; take(j); }
    else if (toks[j + 1] && X.sizes[toks[j + 1].w] && X.ignore.has(toks[j].w)) { size *= X.sizes[toks[j + 1].w]; take(j + 1); }
    // «2 bocadillos de jamón»: el relleno hereda la cantidad del continente
    const prev = n > 0 ? items[n - 1] : null;
    let inh = false;
    if (qty == null && !unit && prev && prev.f.c && prev.end <= it.start && it.start - prev.end <= 2 && ['de', 'con', 'y'].includes(toks[it.start - 1]?.w)) { qty = prev.qty || 1; inh = true; }
    // gramos
    const g1 = unitGrams(f, unit);
    if (unit && /^(g|gr|grs|gramo|gramos|ml)$/.test(unit)) grams = (qty ?? 100);
    else if (unit && /^(kg|kilo|kilos|l|litro|litros)$/.test(unit)) grams = (qty ?? 1) * 1000;
    else if (unit === 'cl') grams = (qty ?? 1) * 10;
    else if (unit) grams = (qty ?? 1) * g1;
    else grams = qty == null ? f.r : qty * (inh ? f.r : f.ud);
    grams = Math.round(grams * size);
    Object.assign(it, { qty, unit, size, g: grams });
  });
  // 3) palabras que no se han entendido
  const unknown = [];
  let cur = [];
  const flush = () => { if (cur.length) { unknown.push(cur.join(' ')); cur = []; } };
  toks.forEach((t, i) => {
    if (used[i] || t.sep) return flush();
    if (X.ignore.has(t.w) || unitKey(t.w) || X.nums[t.w] != null || X.sizes[t.w] || isNum(t.w) || t.w.length < 2) return flush();
    cur.push(t.w);
  });
  flush();
  return { items: items.map(it => toItem(it.f, it.g, it)), unknown };
}
function unitKey(w) {
  if (!w) return null;
  const U = index().units;
  for (const v of variants(w)) if (U[v] != null) return v;
  return null;
}
function unitGrams(f, unit) {
  if (!unit) return f.ud;
  for (const v of variants(unit)) if (f.u[v] != null) return f.u[v];
  const v = index().units[unit];
  if (v === 'r') return f.r;
  if (v === 'ud') return f.ud;
  if (typeof v === 'string' && v[0] === 'r') return f.r * Number(v.slice(1));
  return typeof v === 'number' ? v : f.ud;
}
export function toItem(f, g, extra = {}) {
  return { id: f.id, n: f.n, g, kcal: Math.round(f.k * g / 100), p: Math.round(f.p * g / 10) / 10, txt: qtyText(f, g, extra) };
}
const UNI_TXT = { punado: 'puñado', cana: 'caña', tazon: 'tazón', racion: 'ración', porcion: 'porción', botellin: 'botellín', cuna: 'cuña', cucharadita: 'cucharadita', cda: 'cucharada' };
function qtyText(f, g, it = {}) {
  const fmt = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',');
  if (it.unit && !/^(g|gr|grs|gramo|gramos|ml|kg|l|cl)$/.test(it.unit)) { const q = it.qty ?? 1; const u = UNI_TXT[it.unit] || it.unit; return `${fmt(q)} ${q > 1 && !u.endsWith('s') ? u + (/[aeiou]$/.test(u) ? 's' : 'es') : u} · ${g} g`; }
  if (f.ud !== f.r && Math.abs(g / f.ud - Math.round(g / f.ud)) < 0.01 && g / f.ud <= 20) return `${fmt(g / f.ud)} ud · ${g} g`;
  if (g === f.r) return `${f.rl} · ${g} g`;
  return `${g} g`;
}
// Cambiar la cantidad de un elemento ya analizado (botones − y +)
export function stepItem(it, dir) {
  const f = food(it.id); if (!f) return it;
  const step = f.ud !== f.r && f.ud < f.r ? f.ud : f.r / 2;
  const g = Math.max(Math.round(step / 2), Math.round(it.g + dir * step));
  return toItem(f, g);
}
export function totals(items) { return { kcal: Math.round(sum(items.map(i => i.kcal))), p: Math.round(sum(items.map(i => i.p))) }; }

// ───────── Momentos del día ─────────
export const MOMENTOS = [['desayuno', 'Desayuno', '☕'], ['media', 'Media mañana', '🍎'], ['comida', 'Comida', '🍽️'], ['merienda', 'Merienda', '🥪'], ['cena', 'Cena', '🌙'], ['otro', 'Picoteo / otro', '🍪']];
export function momentoAhora(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60;
  const H = state.profile.horarios;
  const t = (s) => { const [a, b] = s.split(':').map(Number); return a + b / 60; };
  if (h < t(H.desayuno) + 1.5) return 'desayuno';
  if (h < t(H.media) + 1.25) return 'media';
  if (h < t(H.comida) + 1.75) return 'comida';
  if (h < t(H.merienda) + 1.5) return 'merienda';
  if (h < t(H.cena) + 2) return 'cena';
  return 'otro';
}
export function entries(date) { return peekDay(date).diario || []; }
export function dayTotals(date) { const e = entries(date); return { kcal: Math.round(sum(e.map(x => x.kcal))), p: Math.round(sum(e.map(x => x.p))), n: e.length }; }
// Lo que más repites, para añadirlo de un toque
export function recientes(max = 8) {
  const seen = new Map();
  const days = Object.keys(state.days).sort().reverse().slice(0, 30);
  for (const d of days) for (const e of (state.days[d].diario || []).slice().reverse()) {
    if (e.src === 'menu' || !e.texto) continue;
    const k = norm(e.texto).trim();
    if (!seen.has(k)) seen.set(k, { ...e, veces: 0 });
    seen.get(k).veces++;
  }
  return [...seen.values()].sort((a, b) => b.veces - a.veces).slice(0, max);
}
