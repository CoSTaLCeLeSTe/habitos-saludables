// Plan de entrenamiento v2: carrera de 10 km en 9 semanas + 2 WODs + core.
// Las sesiones son tareas de la semana con un día sugerido: si un día no se
// puede, la sesión queda pendiente y se hace otro día de esa misma semana.
import { state, peekDay } from './store.js';
import { addDays, diffDays, dow, mondayOf, range, today, sum } from './util.js';

const P = () => window.HS_DATA.plan;
export const KEY_SLOTS = ['wodA', 'r1', 'r2', 'wodB', 'larga'];
const DAYSLOT = { 1: 'wodA', 2: 'r1', 3: 'core', 4: 'r2', 5: 'wodB', 6: 'libre', 0: 'larga' };
const SLOTDAY = { wodA: 0, r1: 1, core: 2, r2: 3, wodB: 4, libre: 5, larga: 6 }; // desplazamiento desde el lunes

export function raceDate() { return state.plan?.carrera || '2027-02-07'; }   // 10 km (paso intermedio)
export function halfDate() { return state.plan?.media || '2027-04-11'; }     // media maratón
export function halfName() { return state.plan?.nombreMedia || 'Media maratón'; }
export function planStart() { return state.plan?.inicio || today(); }
export function daysToRace(d = today()) { return diffDays(d, raceDate()); }
export function daysToHalf(d = today()) { return diffDays(d, halfDate()); }
const hasPhase2 = () => mondayOf(halfDate()) > mondayOf(raceDate());
export function move(id) { return P().moves[id] || { n: id, como: '', facil: '' }; }
export const moveName = (id) => move(id).n;

// Semanas 1–9: hasta los 10 km (cuenta atrás desde esa fecha). Semanas 10–18: hasta la media
// (cuenta atrás desde la media). Antes de la 1 se repite la 1; si entre las dos carreras sobran
// semanas, son semanas puente; después de la media, mantenimiento.
export function weekNum(date) {
  const mon = mondayOf(date), m10 = mondayOf(raceDate());
  if (mon <= m10 || !hasPhase2()) return 9 - Math.round(diffDays(mon, m10) / 7);
  return 18 - Math.round(diffDays(mon, mondayOf(halfDate())) / 7);
}
export function weekData(date) {
  const n = weekNum(date), mon = mondayOf(date), m10 = mondayOf(raceDate());
  if (mon > m10) {
    if (!hasPhase2() || n > 18) return { ...P().mantenimiento, n, post: true };
    if (n < 10) { const first = diffDays(m10, mon) === 7; return { ...P().semanasMedia[first ? 0 : 1], n, puente: true }; }
    return { ...P().semanasMedia[n - 10], n };
  }
  const w = P().semanas[Math.max(1, n) - 1];
  return { ...w, n, base: n < 1 };
}
export function weekLabel(date) {
  const w = weekData(date);
  if (w.post) return 'Mantenimiento';
  if (w.base) return 'Semana previa';
  if (w.puente) return 'Semana puente';
  return `Semana ${w.n} de 18`;
}
// Próxima carrera (10 km o media)
export function nextRace(d = today()) {
  if (d <= raceDate()) return { tipo: '10k', fecha: raceDate(), nombre: state.plan?.nombreCarrera || 'Carrera de 10 km', dias: daysToRace(d), km: 10 };
  return { tipo: 'media', fecha: halfDate(), nombre: halfName(), dias: daysToHalf(d), km: 21.1 };
}

function wodIdFor(slot, n) {
  const list = slot === 'wodA' ? P().wodLunes : P().wodViernes;
  const i = ((Math.max(1, n) - 1) % list.length + list.length) % list.length;
  return list[i];
}

// Sesión de un hueco de la semana (o null si ese hueco no existe esa semana)
export function session(monday, slot) {
  const w = weekData(monday);
  const fecha = addDays(monday, SLOTDAY[slot]);
  const key = `${monday}:${slot}`;
  const base = { key, slot, fecha, semana: w.n, vol: w.vol, clave: KEY_SLOTS.includes(slot) };
  if (slot === 'r1' || slot === 'r2' || slot === 'larga') {
    const r = w[slot];
    const emoji = r.tipo === 'carrera' ? '🏅' : slot === 'larga' ? '🛣️' : r.tipo === 'series' ? '⚡' : '🏃';
    return { ...base, tipo: 'carrera', sub: r.tipo, id: `${w.n}-${slot}`, nombre: r.nombre, emoji, desc: r.desc, min: r.min, troteMin: r.troteMin, kmEst: r.kmEst, distancia: r.distancia || null, pasos: r.pasos };
  }
  if (slot === 'wodA' || slot === 'wodB') {
    if (slot === 'wodB' && (w.n === 9 || w.n === 18)) return null; // viernes antes de una carrera: descanso
    // Fase 2: el viernes es fuerza del corredor, para llegar fresco a la tirada larga
    const id = slot === 'wodB' && (w.fase === 2 || w.post) ? (w.n % 2 ? 'corredor_a' : 'corredor_b') : wodIdFor(slot, w.n);
    const W = P().wods[id] || P().corredor[id];
    return { ...base, tipo: 'wod', id, nombre: W.nombre, emoji: W.emoji, desc: `${W.formato} · ${W.foco}`, bloques: W.bloques, min: estimateMin({ tipo: 'wod', bloques: W.bloques, vol: w.vol }) };
  }
  if (slot === 'core') {
    const id = w.n % 2 ? 'movilidad_corredor' : 'core_surf';
    const C = P().core[id];
    return { ...base, tipo: 'core', id, nombre: C.nombre, emoji: C.emoji, desc: `${C.formato} · ${C.foco}`, bloques: C.bloques, min: estimateMin({ tipo: 'core', bloques: C.bloques, vol: 1 }) };
  }
  if (slot === 'libre') {
    const desb = state.logros?.surf ? 'surf' : state.logros?.skate ? 'skate' : null;
    return { ...base, tipo: 'libre', id: 'libre', nombre: 'Libre activo', emoji: desb === 'surf' ? '🏄' : desb === 'skate' ? '🛹' : '🌿', desc: w.n === 9 ? 'Paseo suave de 20–30 minutos. Mañana es el día.' : `Opcional: paseo largo, bici, playa${desb ? ` o ${desb}` : ''}. Suma, pero no es obligatorio.`, min: w.n === 9 ? 25 : 45 };
  }
  return null;
}

export function weekSessions(date) {
  const mon = mondayOf(date), ps = planStart();
  return ['wodA', 'r1', 'core', 'r2', 'wodB', 'libre', 'larga'].map(s => session(mon, s)).map(s => {
    if (!s || s.fecha >= ps) return s;
    // Si el plan empieza a mitad de semana, la primera carrera se pasa al día de inicio
    if (s.slot === 'r1' && mondayOf(ps) === mon && ps < addDays(mon, SLOTDAY.r2)) return { ...s, fecha: ps };
    return null;
  }).filter(Boolean);
}
export function plannedFor(date) { return date < planStart() ? [] : weekSessions(date).filter(s => s.fecha === date); }

// Registro de una sesión hecha (se puede hacer cualquier día de su semana o dos días después)
export function record(key) {
  const mon = key.slice(0, 10);
  for (const d of range(mon, addDays(mon, 8))) { const r = peekDay(d).ses?.[key]; if (r) return { fecha: d, ...r }; }
  return null;
}
export const isDone = (key) => !!record(key)?.hecho;

export function pendingBefore(date) {
  return weekSessions(date).filter(s => s.clave && s.fecha < date && !isDone(s.key));
}
export function weekStats(date) {
  const list = weekSessions(date).filter(s => s.clave);
  const done = list.filter(s => isDone(s.key)).length;
  const minutes = sum(range(mondayOf(date), addDays(mondayOf(date), 6)).map(trainingMinutes));
  return { done, total: list.length, minutes };
}
// Semanas cumplidas seguidas (todas las clave menos una como mucho)
export function weekStreak(date = today()) {
  let n = 0;
  let mon = mondayOf(date);
  const cur = weekStats(mon);
  if (cur.total && cur.done >= cur.total - 1) n++;
  mon = addDays(mon, -7);
  while (mon >= mondayOf(planStart())) {
    const s = weekStats(mon);
    if (!s.total || s.done < s.total - 1) break;
    n++; mon = addDays(mon, -7);
  }
  return n;
}

// Minutos entrenados en un día: sesiones nuevas + antiguas + otras actividades
export function trainingMinutes(date) {
  const d = peekDay(date);
  let m = 0;
  for (const r of Object.values(d.ses || {})) if (r?.hecho) m += r.min || 0;
  (d.sesiones || []).forEach(s => { if (s?.hecho) m += s.min || 0; });
  (d.extra || []).forEach(x => { m += x.min || 0; });
  return m;
}
export function lastTrainingDate(upTo = today()) {
  const ks = Object.keys(state.days).filter(d => d <= upTo && trainingMinutes(d) > 0).sort();
  return ks.length ? ks[ks.length - 1] : null;
}
export function daysWithoutTraining(d = today()) {
  const last = lastTrainingDate(d);
  if (!last) return diffDays(planStart(), d);
  return diffDays(last, d);
}

// Todas las sesiones hechas, de la más reciente a la más antigua
export function history() {
  const out = [];
  for (const [d, x] of Object.entries(state.days)) {
    for (const [key, r] of Object.entries(x.ses || {})) if (r?.hecho) out.push({ fecha: d, key, ...r });
    (x.extra || []).forEach(e => out.push({ fecha: d, key: null, titulo: e.tipo, extra: true, ...e }));
  }
  return out.sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0));
}

// Sesiones sueltas (WOD elegido de la biblioteca o versión mínima)
export function looseSession(kind, id, date = today()) {
  if (kind === 'wod') { const W = P().wods[id] || P().core[id] || P().corredor[id]; return { key: `${date}:x-${id}`, slot: 'extra', fecha: date, tipo: P().wods[id] ? 'wod' : 'core', id, nombre: W.nombre, emoji: W.emoji, desc: `${W.formato} · ${W.foco}`, bloques: W.bloques, vol: 1, clave: false, min: estimateMin({ tipo: 'wod', bloques: W.bloques, vol: 1 }) }; }
  const M = P().minimas[id];
  return { tipo: id === 'carrera' ? 'carrera' : id, id: `min-${id}`, nombre: M.nombre, emoji: M.emoji, desc: `${M.formato} · ${M.foco}`, pasos: M.pasos, bloques: M.bloques, vol: 1, minima: true, min: id === 'core' ? 8 : 15 };
}
// Versión mínima de una sesión del plan (cuenta como hecha, con marca)
export function minimalOf(s) {
  const kind = s.tipo === 'carrera' ? 'carrera' : s.tipo === 'core' ? 'core' : 'wod';
  const m = looseSession('min', kind);
  return { ...s, ...m, key: s.key, slot: s.slot, fecha: s.fecha, clave: s.clave, minima: true, nombreOriginal: s.nombre };
}

// ───────── Pasos para el reproductor ─────────
const FASE = {
  calentar: 'Calienta caminando', trote: 'Trota', vivo: 'Ritmo vivo', caminar: 'Camina', enfriar: 'Vuelta a la calma',
};
export function durText(s) {
  if (s == null) return '';
  if (s < 60) return `${s} segundos`;
  const m = Math.floor(s / 60), r = s % 60;
  if (!r) return m === 1 ? 'un minuto' : `${m} minutos`;
  if (r === 30) return m === 1 ? 'un minuto y medio' : `${m} minutos y medio`;
  return `${m === 1 ? 'un minuto' : `${m} minutos`} y ${r} segundos`;
}
export function durShort(s) {
  if (s < 60) return `${s}″`;
  const m = Math.floor(s / 60), r = s % 60;
  return r ? `${m}′${String(r).padStart(2, '0')}″` : `${m}′`;
}
const itemText = ([id, reps]) => !reps ? moveName(id) : /^\d+$/.test(String(reps).trim()) ? `${reps} · ${moveName(id)}` : `${moveName(id)} · ${reps}`;

export function buildSteps(s) {
  if (s.pasos) {
    const reps = s.pasos.filter(p => p[0] === 'trote' || p[0] === 'vivo').length;
    const total = sum(s.pasos.map(p => p[1]));
    let k = 0, t = 0, lastDrink = 0;
    return s.pasos.map(([fase, seg]) => {
      if (fase === 'trote' || fase === 'vivo') k++;
      // En sesiones largas, recordar beber en las pausas andando cada ~40 minutos
      const drink = total >= 80 * 60 && fase === 'caminar' && t - lastDrink >= 40 * 60;
      if (drink) lastDrink = t;
      t += seg;
      const sub = fase === 'trote' || fase === 'vivo' ? `Intervalo ${k} de ${reps}` : fase === 'caminar' ? `Recuperas · llevas ${k} de ${reps}` : fase === 'calentar' ? 'Paso alegre, brazos sueltos' : 'Paso tranquilo y respira';
      const voz = fase === 'calentar' ? `Empezamos. Calienta caminando ${durText(seg)}.` : fase === 'enfriar' ? `Último bloque. Camina tranquilo ${durText(seg)}.` : `${FASE[fase]} ${durText(seg)}.${fase !== 'caminar' && k === reps ? ' Último intervalo.' : ''}${drink ? ' Aprovecha para beber agua.' : ''}`;
      return { fase, seg, titulo: FASE[fase], sub: drink ? `${sub} · 💧 bebe` : sub, voz };
    });
  }
  const vol = s.vol || 1;
  const out = [];
  for (const b of s.bloques || []) {
    if (b.tipo === 'calentamiento' || b.tipo === 'lista' || b.tipo === 'core') {
      const list = b.tipo === 'calentamiento' ? P().calentamiento : b.items;
      list.forEach(([id, seg], i) => {
        const rest = id === 'descanso';
        out.push({ fase: rest ? 'descanso' : b.tipo === 'calentamiento' ? 'calentar' : 'trabajo', seg, titulo: rest ? 'Descanso' : moveName(id), mov: rest ? null : id, sub: b.tipo === 'calentamiento' ? `Calentamiento · ${i + 1} de ${list.length}` : b.tipo === 'core' ? 'Core' : '', voz: rest ? 'Descansa.' : `${i === 0 && b.tipo === 'calentamiento' ? 'Calentamiento. ' : ''}${moveName(id)}, ${durText(seg)}.` });
      });
    } else if (b.tipo === 'estiramientos') {
      P().estiramientos.forEach(([t, seg], i) => out.push({ fase: 'estirar', seg, titulo: t, sub: `Estiramientos · ${i + 1} de ${P().estiramientos.length}`, voz: `${i === 0 ? 'Estiramientos. ' : ''}${t.split(' ·')[0]}.` }));
    } else if (b.tipo === 'fuerza' || b.tipo === 'superserie') {
      const n = vol < 0.9 ? Math.min(3, b.series) : b.series;
      const items = b.tipo === 'fuerza' ? [[b.mov, b.reps]] : b.items;
      for (let k = 1; k <= n; k++) {
        out.push({ fase: 'serie', seg: null, titulo: b.tipo === 'fuerza' ? moveName(b.mov) : 'Superserie', items: items.map(itemText), movs: items.map(x => x[0]), sub: `Serie ${k} de ${n}${b.tipo === 'fuerza' ? ` · ${b.reps}` : ''}`, voz: `Serie ${k} de ${n}. ${items.map(itemText).join('. Y luego, ')}. Pulsa hecho al terminar.` });
        if (k < n) out.push({ fase: 'descanso', seg: b.descanso, titulo: 'Descanso', sub: `Siguiente: serie ${k + 1} de ${n}`, voz: `Descansa ${durText(b.descanso)}.` });
      }
    } else if (b.tipo === 'amrap') {
      const min = Math.max(4, Math.round(b.min * vol));
      out.push({ fase: 'amrap', seg: min * 60, titulo: `AMRAP ${min}′`, items: b.items.map(itemText), movs: b.items.map(x => x[0]), sub: 'Tantas rondas como puedas. Suma cada ronda.', contador: true, voz: `AMRAP de ${min} minutos: ${b.items.map(itemText).join(', ')}. ¡Vamos!` });
    } else if (b.tipo === 'emom') {
      const L = b.items.length;
      const min = Math.max(L, Math.round(b.min * vol / L) * L);
      for (let m = 0; m < min; m++) {
        const it = b.items[m % L];
        out.push({ fase: 'emom', seg: 60, titulo: itemText(it), mov: it[0], sub: `EMOM · minuto ${m + 1} de ${min}`, voz: `${m === 0 ? 'EMOM. ' : ''}Minuto ${m + 1}. ${itemText(it)}.` });
      }
    } else if (b.tipo === 'portiempo') {
      const cap = Math.max(6, Math.round(b.cap * Math.max(vol, 0.8)));
      out.push({ fase: 'portiempo', seg: null, crono: true, cap: cap * 60, titulo: `Por tiempo · ${b.esquema}`, items: b.items.map(itemText), movs: b.items.map(x => x[0]), sub: `Límite ${cap}′. Pulsa Terminado al acabar.`, voz: `Por tiempo, ${b.esquema}. Tienes ${cap} minutos de límite. ¡Ya!` });
    } else if (b.tipo === 'rondas') {
      const R = vol < 0.85 ? Math.max(2, b.rondas - 1) : b.rondas;
      if (!b.descanso) {
        const cap = Math.max(8, Math.round((b.cap || 15) * Math.max(vol, 0.8)));
        out.push({ fase: 'portiempo', seg: null, crono: true, cap: cap * 60, titulo: `${R} rondas por tiempo`, items: b.items.map(itemText), movs: b.items.map(x => x[0]), sub: `Límite ${cap}′. Pulsa Terminado al acabar.`, voz: `${R} rondas por tiempo. ¡Ya!` });
      } else {
        for (let r = 1; r <= R; r++) {
          out.push({ fase: 'ronda', seg: null, titulo: `Ronda ${r} de ${R}`, items: b.items.map(itemText), movs: b.items.map(x => x[0]), sub: 'Pulsa hecho al terminar la ronda', voz: `Ronda ${r} de ${R}. ¡Vamos!` });
          if (r < R) out.push({ fase: 'descanso', seg: b.descanso, titulo: 'Descanso', sub: `Siguiente: ronda ${r + 1}`, voz: `Descansa ${durText(b.descanso)}.` });
        }
      }
    } else if (b.tipo === 'tabata') {
      const items = vol < 0.85 ? b.items.slice(0, 3) : b.items;
      items.forEach((id, j) => {
        for (let k = 1; k <= 8; k++) {
          out.push({ fase: 'trabajo', seg: 20, titulo: moveName(id), mov: id, sub: `Tabata ${j + 1} de ${items.length} · ronda ${k} de 8`, voz: k === 1 ? `Tabata de ${moveName(id).toLowerCase()}. ¡Dale!` : '¡Dale!' });
          out.push({ fase: 'descanso', seg: 10, titulo: 'Descanso', sub: k < 8 ? `Siguiente: ronda ${k + 1}` : 'Fin de este tabata', voz: 'Descansa.' });
        }
        if (j < items.length - 1) out.push({ fase: 'descanso', seg: b.pausa, titulo: 'Pausa', sub: `Siguiente: ${moveName(items[j + 1])}`, voz: `Pausa de ${durText(b.pausa)}. Siguiente, ${moveName(items[j + 1]).toLowerCase()}.` });
      });
    } else if (b.tipo === 'intervalos') {
      const R = Math.max(2, Math.round(b.rondas * vol));
      for (let r = 1; r <= R; r++) {
        b.items.forEach((id, i) => {
          out.push({ fase: 'trabajo', seg: b.trabajo, titulo: moveName(id), mov: id, sub: `Ronda ${r} de ${R} · estación ${i + 1} de ${b.items.length}`, voz: `${moveName(id)}.` });
          out.push({ fase: 'descanso', seg: b.descanso, titulo: 'Descanso', sub: i < b.items.length - 1 ? `Siguiente: ${moveName(b.items[i + 1])}` : r < R ? 'Fin de la ronda' : 'Última estación hecha', voz: i < b.items.length - 1 ? `Descansa. Siguiente, ${moveName(b.items[i + 1]).toLowerCase()}.` : 'Descansa.' });
        });
        if (r < R && b.pausa) out.push({ fase: 'descanso', seg: b.pausa, titulo: 'Pausa entre rondas', sub: `Siguiente: ronda ${r + 1} de ${R}`, voz: `Pausa de ${durText(b.pausa)}.` });
      }
    }
  }
  return out;
}

export function estimateMin(s) {
  const steps = buildSteps(s);
  return Math.round(sum(steps.map(x => x.seg ?? (x.crono ? x.cap * 0.75 : 50))) / 60);
}

// Texto corto de una sesión para listas
export function sessionLine(s) {
  if (s.tipo !== 'carrera') return `${s.desc.split(' · ')[0]} · ${s.min}′`;
  if (s.distancia) return `${s.distancia === 10 ? '10 km' : '21,1 km'} · unos ${s.min}′ con pausas andando`;
  return `${s.desc.split(' · ')[0]} · ${s.min}′${s.kmEst ? ` · ≈ ${String(s.kmEst).replace('.', ',')} km` : ''}`;
}

// ───────── Kilómetros y camino a la media ─────────
export function kmOf(r) {
  if (!r || r.tipo !== 'carrera' && r.tipo !== 'carrera-libre') return 0;
  if (r.km) return r.km;
  if (r.kmEst) return r.kmEst;
  return Math.round((r.min || 0) / 9 * 10) / 10;
}
export function runs() {
  const out = [];
  for (const [d, x] of Object.entries(state.days)) {
    for (const r of Object.values(x.ses || {})) if (r?.hecho && r.tipo === 'carrera') out.push({ fecha: d, ...r, kmCalc: kmOf(r), estimado: !r.km });
    (x.extra || []).forEach(e => { if (e.tipo === 'carrera') { const km = Number(String(e.nota || '').match(/(\d+(?:[.,]\d+)?)\s*km/i)?.[1]?.replace(',', '.')) || Math.round(e.min / 9 * 10) / 10; out.push({ fecha: d, min: e.min, kmCalc: km, estimado: true, titulo: 'Carrera libre' }); } });
  }
  return out.sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
}
export function longestRun() { return Math.max(0, ...runs().map(r => r.kmCalc || 0)); }
export function runStats(d = today()) {
  const R = runs();
  const pick = (f) => { const l = R.filter(f); return { km: Math.round(sum(l.map(r => r.kmCalc)) * 10) / 10, dias: new Set(l.map(r => r.fecha)).size, est: l.some(r => r.estimado), min: sum(l.map(r => r.min || 0)) }; };
  const mon = mondayOf(d);
  return { semana: pick(r => r.fecha >= mon && r.fecha <= addDays(mon, 6)), mes: pick(r => r.fecha.slice(0, 7) === d.slice(0, 7)), anio: pick(r => r.fecha.slice(0, 4) === d.slice(0, 4)), total: pick(() => true) };
}
export function hitos() { const L = longestRun(); return P().hitos.map(([km, n, e]) => ({ km, n, e, ok: L >= km - 0.05 })); }

// Bloques legibles de un WOD (para la hoja de detalle)
export function describeBlocks(s) {
  const vol = s.vol || 1;
  return (s.bloques || []).map(b => {
    switch (b.tipo) {
      case 'calentamiento': return { t: 'Calentamiento · 5′', l: P().calentamiento.map(([id, seg]) => `${moveName(id)} · ${durShort(seg)}`) };
      case 'estiramientos': return { t: 'Estiramientos · 5′', l: P().estiramientos.map(([t]) => t) };
      case 'lista': case 'core': return { t: b.tipo === 'core' ? 'Core' : 'Circuito', l: b.items.filter(x => x[0] !== 'descanso').map(([id, seg]) => `${moveName(id)} · ${durShort(seg)}`), movs: b.items.map(x => x[0]).filter(x => x !== 'descanso') };
      case 'fuerza': return { t: `Fuerza · ${vol < 0.9 ? Math.min(3, b.series) : b.series} series`, l: [`${moveName(b.mov)} · ${b.reps}`, `Descanso ${durShort(b.descanso)}`], movs: [b.mov] };
      case 'superserie': return { t: `Superserie · ${vol < 0.9 ? Math.min(3, b.series) : b.series} series`, l: [...b.items.map(itemText), `Descanso ${durShort(b.descanso)} al acabar las dos`], movs: b.items.map(x => x[0]) };
      case 'amrap': return { t: `AMRAP ${Math.max(4, Math.round(b.min * vol))}′`, l: b.items.map(itemText), movs: b.items.map(x => x[0]) };
      case 'emom': { const L = b.items.length; return { t: `EMOM ${Math.max(L, Math.round(b.min * vol / L) * L)}′ (cada minuto)`, l: b.items.map((it, i) => `Minuto ${i + 1}: ${itemText(it)}`), movs: b.items.map(x => x[0]) }; }
      case 'portiempo': return { t: `Por tiempo · ${b.esquema} · límite ${Math.max(6, Math.round(b.cap * Math.max(vol, 0.8)))}′`, l: b.items.map(itemText), movs: b.items.map(x => x[0]) };
      case 'rondas': return { t: `${vol < 0.85 ? Math.max(2, b.rondas - 1) : b.rondas} rondas${b.descanso ? ` · descanso ${durShort(b.descanso)}` : ' por tiempo'}`, l: b.items.map(itemText), movs: b.items.map(x => x[0]) };
      case 'tabata': return { t: 'Tabata 20″ trabajo / 10″ descanso × 8', l: (vol < 0.85 ? b.items.slice(0, 3) : b.items).map(moveName), movs: b.items };
      case 'intervalos': return { t: `Intervalos ${b.trabajo}″/${b.descanso}″ · ${Math.max(2, Math.round(b.rondas * vol))} rondas`, l: b.items.map(moveName), movs: b.items };
      default: return { t: b.tipo, l: [] };
    }
  });
}

export function sessionKcal(rec) {
  // estimación prudente para informes: 105 kg ≈ 8 kcal/min corriendo suave con pausas, 7 en WOD
  const w = 1;
  return Math.round((rec.min || 0) * (rec.tipo === 'carrera' ? 8.5 : rec.tipo === 'core' ? 4 : 7) * w);
}
