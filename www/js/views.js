// Pantallas de la app (HTML a partir del estado).
import { state, peekDay } from './store.js';
import * as L from './logic.js';
import { D, SLOTS } from './logic.js';
import { lineChart, sparkline } from './charts.js';
import { esc, fNum, fInt, fSigned, fHours, fHoursDec, fDateLong, fDateShort, fDow, fDowShort, today, addDays, diffDays, mondayOf, saturdayOf, range, hm, dow, sum } from './util.js';
import { isNative } from './native.js';
import * as PL from './plan.js';
import * as DI from './diario.js';

export const ui = { tabs: { comida: 'diario', ejercicio: 'hoy', progreso: 'peso' }, date: { comida: null, ejercicio: null, habitos: null }, open: {}, draft: {} };
const dayOf = (k) => ui.date[k] || today();
const nums = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

function dayNav(key) {
  const d = dayOf(key), t = today();
  const label = d === t ? 'Hoy' : d === addDays(t, -1) ? 'Ayer' : d === addDays(t, 1) ? 'Mañana' : fDateShort(d);
  return `<div class="row between" style="margin:4px 0 12px">
    <button class="btn small" data-act="day" data-k="${key}" data-n="-1" aria-label="Día anterior">‹</button>
    <div style="text-align:center"><div style="font-family:var(--serif);font-weight:600;font-size:17px">${label}</div><div class="tiny muted cap">${fDateLong(d)}</div></div>
    <button class="btn small" data-act="day" data-k="${key}" data-n="1" aria-label="Día siguiente">›</button></div>`;
}
const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-act="tab" data-k="${key}" data-v="${v}" class="${ui.tabs[key] === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
const bar = (p, cls = '') => `<div class="bar ${cls}"><span style="width:${Math.max(0, Math.min(100, p))}%"></span></div>`;
function deltaTag(v, goodWhenDown = true, unit = ' kg') {
  if (v == null || isNaN(v)) return '';
  const cls = Math.abs(v) < 0.05 ? 'flat' : (v < 0) === goodWhenDown ? 'down' : 'up';
  const arrow = Math.abs(v) < 0.05 ? '＝' : v < 0 ? '▼' : '▲';
  return `<span class="delta ${cls}">${arrow} ${fNum(Math.abs(v))}${unit}</span>`;
}
function visceralTag(v) { if (v == null) return ''; return v <= 9 ? '<span class="tag good">Normal</span>' : v <= 14 ? '<span class="tag warn">Alto</span>' : '<span class="tag bad">Muy alto</span>'; }
function greeting() { const h = new Date().getHours(); return h < 6 ? 'Buenas noches' : h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'; }

// ═════════════ ONBOARDING ═════════════
export function onboarding() {
  const p = state.profile;
  return `<div class="welcome"><img src="assets/logo.svg" alt=""><h1>Hábitos Saludables</h1>
    <p>Tu plan para llegar a tu peso objetivo comiendo bien, entrenando y cuidando tus hábitos. ✨</p></div>
    <hr class="rule">
    <form id="formOnboarding" class="card">
      <div class="eyebrow">Tu punto de partida</div><h3 style="margin:4px 0 14px">Cuéntame sobre ti</h3>
      <label class="field"><span>Nombre</span><input name="nombre" value="${esc(p.nombre)}" autocomplete="given-name" required></label>
      <div class="fields2">
        <label class="field"><span>Sexo</span><select name="sexo"><option value="h" ${p.sexo === 'h' ? 'selected' : ''}>Hombre</option><option value="m" ${p.sexo === 'm' ? 'selected' : ''}>Mujer</option></select></label>
        <label class="field"><span>Edad</span><input name="edad" type="number" inputmode="numeric" min="14" max="99" value="${p.edad ?? ''}" required></label>
      </div>
      <div class="fields2">
        <label class="field"><span>Altura (cm)</span><input name="altura" type="number" inputmode="numeric" min="120" max="230" value="${p.altura ?? ''}" required></label>
        <label class="field"><span>Peso actual (kg)</span><input name="pesoInicial" type="text" inputmode="decimal" value="${p.pesoInicial ?? ''}" required></label>
      </div>
      <div class="fields2">
        <label class="field"><span>Peso objetivo (kg)</span><input name="objetivo" type="text" inputmode="decimal" value="${p.objetivo ?? ''}" required></label>
        <label class="field"><span>Empiezas el</span><input name="inicio" type="date" value="${p.inicio}" required></label>
      </div>
      <div class="fields2">
        <label class="field"><span>Te acuestas a las</span><input name="dormir" type="time" value="${p.dormir}"></label>
        <label class="field"><span>Te levantas a las</span><input name="despertar" type="time" value="${p.despertar}"></label>
      </div>
      <button class="btn primary block" type="submit">Calcular mi plan 🚀</button>
      <p class="tiny muted" style="margin:10px 0 0">Tus datos se guardan solo en este móvil.</p>
    </form>`;
}

// ═════════════ INICIO ═════════════
export function inicio() {
  const p = state.profile, t = today();
  const lw = L.lastMetric('peso');
  const prev = lw ? L.prevMetric('peso', lw.date) : null;
  const sw = L.startWeight(), gw = L.goalWeight(), cw = lw?.v ?? sw;
  const lost = sw && cw ? sw - cw : 0, total = sw ? sw - gw : 1;
  const pct = Math.max(0, Math.min(100, lost / total * 100));
  const ms = L.milestones();
  const next = ms.find(m => cw > m.kg);
  const msBar = ms.map(m => {
    const pos = Math.max(0, Math.min(100, (sw - m.kg) / total * 100));
    return `<div class="ms-mark ${cw <= m.kg ? 'done' : ''}" style="left:${pos}%"><div class="ms-emoji">${m.emoji}</div><div class="ms-dot"></div><div class="ms-label">${fNum(m.kg, m.kg % 1 ? 1 : 0)}</div></div>`;
  }).join('');
  const comp = ['grasa', 'musculo', 'visceral', 'puntuacion'].map(k => ({ k, last: L.lastMetric(k) }));
  const compDate = comp.map(c => c.last?.date).filter(Boolean).sort().pop();
  const grasaKg = compDate ? L.fatKg(compDate) : null;
  const firstFat = L.metricSeries('grasa')[0];
  const hv = peekDay(t).habitos || {};
  const sueno = peekDay(t).sueno;
  const pic = peekDay(t).picoteos || [];
  const wkSt = L.weekStudyMinutes(t), wkPg = L.weekReadingPages(t);
  const ws = PL.weekStats(t);
  const food = DI.dayTotals(t), target = L.dayTarget(t);
  const free = L.freeMealUsed(t);
  const showReport = dow(t) === 5 || dow(t) === 6 || dow(t) === 0;
  const spark = L.weighIns().slice(-14).map(w => ({ v: w.peso }));
  const unlockKey = next?.key === 'skate' || next?.key === 'surf' ? next.key : null;
  const us = unlockKey ? L.unlockStatus(unlockKey) : null;

  return `
  <div class="eyebrow" style="margin-top:6px">${t < p.inicio ? `Empiezas el ${fDateLong(p.inicio)}` : `Día ${L.daysSinceStart()} del cambio · ${esc(PL.weekLabel(t))} del plan`}</div>
  <h1 class="page-title">${greeting()}${p.nombre ? `, ${esc(p.nombre.split(' ')[0])}` : ''} 👋</h1>
  <div class="quote">${esc(L.quoteOfDay())}</div>
  ${updateCard()}
  ${mensajeCard()}
  ${raceCard()}

  <div class="card food-card clickable" data-act="irDiario"><div class="row between"><div><div class="eyebrow">Comida de hoy</div><div style="font-family:var(--serif);font-size:18px;font-weight:600;margin-top:2px">${food.n ? `${fInt(food.kcal)} de ${fInt(target)} kcal` : 'Aún no has anotado nada'}</div><div class="small muted">${food.n ? `${food.p} de ${p.proteina} g de proteína · ${target - food.kcal >= 0 ? `te quedan ${fInt(target - food.kcal)} kcal` : `${fInt(food.kcal - target)} kcal de más`}` : 'Escríbelo como me lo dirías y lo calculo'}</div></div><button class="btn small primary" data-act="irDiario">＋ Anotar</button></div>${bar(food.kcal / target * 100)}</div>

  <div class="card hero">
    <div class="row between"><div class="eyebrow">${lw?.date === t ? 'Peso de hoy' : lw ? `Último peso · ${fDateShort(lw.date)}` : 'Peso de partida'}</div>${spark.length > 1 ? sparkline(spark) : ''}</div>
    <div class="row" style="align-items:flex-end;gap:12px;margin-top:6px;flex-wrap:wrap">
      <div class="hero-num num">${fNum(cw)}<small>kg</small></div>
      <div class="stack" style="padding-bottom:6px">
        ${prev ? `<div>${deltaTag(lw.v - prev.v)} <span class="tiny muted">vs ${fDateShort(prev.date)}</span></div>` : ''}
        ${sw && lw ? `<div>${deltaTag(lw.v - sw)} <span class="tiny muted">desde el inicio</span></div>` : ''}
      </div>
    </div>
    <div class="note">${esc(L.weightMessage(lw?.date || t))}</div>
    <div class="btn-row" style="margin-top:12px">
      <button class="btn small primary" data-act="ocr">📷 Leer captura</button>
      <button class="btn small" data-act="bascula">✏️ Anotar</button>
      ${isNative() && state.hc.conectado ? `<button class="btn small" data-act="hcSync">🔄 Sincronizar</button>` : ''}
    </div>
  </div>

  <div class="card">
    <div class="row between"><div><div class="eyebrow">Camino a tu meta</div><h3 style="margin-top:4px">${fNum(Math.max(0, lost))} de ${fNum(total)} kg <span class="muted small" style="font-family:var(--sans);font-weight:500">· ${fInt(pct)} %</span></h3></div><div style="font-size:28px">🎯</div></div>
    <div class="milestones"><div class="ms-track"></div><div class="ms-fill" style="width:${pct}%"></div>${msBar}</div>
    ${next ? `<div class="small" style="margin-top:4px">${next.emoji} Te faltan <b>${fNum(cw - next.kg)} kg</b> para ${next.key === 'meta' ? 'tu meta' : next.key === 'obesidad' ? 'salir de la obesidad' : `desbloquear el <b>${esc(next.nombre.toLowerCase())}</b>`}.</div>` : `<div class="small">🏆 ¡Meta alcanzada! Ahora toca mantener.</div>`}
    ${us ? `<div class="lock-steps muted"><div>${us.pesoOk ? '✅' : '⬜'} Bajo ${us.kg} kg tres mañanas seguidas (${Math.min(3, us.streak)}/3)</div><div>${us.testOk ? '✅' : '⬜'} ${us.key === 'skate' ? 'Test base' : 'Test de surf'} superado</div></div>` : ''}
  </div>

  <div class="section-title"><h2>Composición corporal</h2><a class="link" href="#progreso" data-act="tab" data-k="progreso" data-v="composicion">Ver gráficas</a></div>
  ${compDate ? `<div class="grid2">
    <div class="kpi"><div class="label">🔥 Grasa</div><div class="value num">${fNum(L.lastMetric('grasa')?.v)}<small>%</small></div><div class="sub">${grasaKg ? `${fNum(grasaKg)} kg de grasa` : ''}${firstFat && L.lastMetric('grasa') && L.lastMetric('grasa').date !== firstFat.date ? ` · ${fSigned(L.lastMetric('grasa').v - firstFat.v)} pts` : ''}</div></div>
    <div class="kpi"><div class="label">💪 Músculo</div><div class="value num">${fNum(L.lastMetric('musculo')?.v)}<small>kg</small></div><div class="sub">Objetivo: mantenerlo</div></div>
    <div class="kpi"><div class="label">🫀 Grasa visceral</div><div class="value num">${fInt(L.lastMetric('visceral')?.v)}</div><div class="sub">${visceralTag(L.lastMetric('visceral')?.v)}</div></div>
    <div class="kpi"><div class="label">⭐ Puntuación</div><div class="value num">${fInt(L.lastMetric('puntuacion')?.v)}<small>/100</small></div><div class="sub">Zepp Life</div></div>
  </div><p class="tiny muted" style="margin:6px 2px 0">Medición del ${fDateShort(compDate)}. Son estimaciones de la báscula: varían con la hidratación.</p>`
    : `<div class="card flat empty"><span class="e">📷</span>Lee la captura del resumen de Zepp Life para ver tu composición.</div>`}

  <div class="section-title"><h2>Hoy</h2></div>
  <div class="list">
    <div class="item"><div class="emoji">💧</div><div class="body"><div class="title">Agua ${hv.agua || 0}/10 vasos</div><div class="meta">2,5 L al día</div></div><button class="round-btn primary" data-act="inc" data-h="agua" data-n="1">+</button></div>
    <div class="item"><div class="emoji">🧍</div><div class="body"><div class="title">Pausas activas ${hv.pausas || 0}/6</div><div class="meta">Levántate 3–5 min cada hora</div></div><button class="round-btn primary" data-act="inc" data-h="pausas" data-n="1">+</button></div>
    <div class="item clickable" data-act="sueno"><div class="emoji">😴</div><div class="body"><div class="title">${sueno?.horas ? `Sueño ${fHours(sueno.horas * 60)}` : 'Anota cómo has dormido'}</div><div class="meta">${sueno?.horas ? `Calidad ${'★'.repeat(sueno.calidad || 0)}${'☆'.repeat(5 - (sueno.calidad || 0))}` : 'Hora de acostarte, de levantarte y calidad'}</div></div><span class="chev">›</span></div>
    <div class="item"><div class="emoji">🚫</div><div class="body"><div class="title">Picoteos hoy: ${pic.filter(x => x.comido).length}</div><div class="meta">${pic.length ? `${pic.filter(x => !x.comido).length} ganas superadas 💪` : 'Si te entran ganas, pulsa SOS'}</div></div><button class="btn small gold" data-act="picoteo">SOS</button></div>
  </div>

  <div class="section-title"><h2>Esta semana</h2><button class="link" data-act="informe">📋 Informe</button></div>
  <div class="grid2">
    <div class="kpi"><div class="label">🏃 Entreno</div><div class="value num">${ws.done}<small>/ ${ws.total} sesiones</small></div>${bar(ws.total ? ws.done / ws.total * 100 : 0)}</div>
    <div class="kpi"><div class="label">📚 Estudio</div><div class="value num">${fNum(wkSt / 60)}<small>/ 10 h</small></div>${bar(wkSt / 6, 'gold')}</div>
    <div class="kpi"><div class="label">📖 Lectura</div><div class="value num">${fInt(wkPg)}<small>/ 140 págs</small></div>${bar(wkPg / 1.4)}</div>
    <div class="kpi"><div class="label">✅ Hábitos</div><div class="value num">${L.weekHabitPct(t)}<small>%</small></div>${bar(L.weekHabitPct(t))}</div>
  </div>
  <div class="card flat" style="margin-top:10px"><div class="row between"><div><div class="title" style="font-weight:600">🎉 Comida libre</div><div class="small muted">${free ? `Usada el ${fDow(free.date)} (${SLOTS.find(s => s.id === free.slot).nombre.toLowerCase()})` : 'Disponible esta semana (sábado a viernes)'}</div></div>${free ? '<span class="tag gold">Usada</span>' : '<span class="tag good">Disponible</span>'}</div></div>

  ${showReport ? `<div class="card accent" style="margin-top:12px"><div class="eyebrow">Asesor semanal</div><h3 style="margin:4px 0 8px">📋 Tu informe de la semana</h3><p class="small" style="margin:0 0 12px;opacity:.9">Resumen, ajuste de calorías y objetivo para la próxima semana.</p><button class="btn small" data-act="informe" style="background:var(--surface);color:var(--ink);border-color:transparent">Ver informe</button></div>` : ''}
  `;
}

function raceCard() {
  const t = today(), dr = PL.daysToRace(t), dh = PL.daysToHalf(t);
  const w = PL.weekData(t);
  const st = PL.weekStats(t), racha = PL.weekStreak(t);
  const todays = PL.plannedFor(t).filter(s => s.tipo !== 'libre');
  const pend = PL.pendingBefore(t);
  const next = todays.find(s => s.clave && !PL.isDone(s.key)) || pend.find(s => s.tipo === 'carrera') || pend[0] || todays.find(s => !PL.isDone(s.key)) || null;
  const doneToday = todays.filter(s => PL.isDone(s.key));
  const wn = w.post ? 19 : w.puente ? 9.5 : Math.max(0, w.n);
  const segs = nums(1, 18).map(i => `<i class="${i < wn ? 'done' : i === wn ? 'cur' : ''}${i === 9 ? ' race10' : ''}"></i>`).join('');
  const H = PL.hitos();
  const nwt = PL.daysWithoutTraining(t);
  const rescue = nwt >= 2 && t >= addDays(PL.planStart(), 2);
  return `<div class="card race">
    <div class="row between"><div><div class="eyebrow">${esc(PL.halfName())}</div><h3 style="margin:2px 0 0">${dh > 0 ? `Media maratón en ${dh} días` : dh === 0 ? '¡Hoy es la media! 🏅' : 'Media maratón hecha 🏅'}</h3></div><div class="race-wk">${esc(PL.weekLabel(t))}</div></div>
    <div class="race-sub">${dr > 0 ? `🏃 Antes, ${esc(state.plan.nombreCarrera || 'los 10 km')}: ${dr === 1 ? 'mañana' : `en ${dr} días`}` : dr === 0 ? '🏃 ¡Hoy son los 10 km!' : '🏃 10 km superados · ahora, la media'}</div>
    <div class="race-bar">${segs}</div>
    <div class="race-hitos">${H.map(x => `<span class="${x.ok ? 'ok' : ''}">${x.ok ? x.e : '○'} ${x.n}</span>`).join('')}</div>
    ${rescue ? `<div class="race-rescue">🆘 Llevas ${nwt} días sin entrenar. Hoy vale con 15 minutos: no rompas la cadena.</div>` : ''}
    ${next ? `<div class="race-next"><div class="ses-emoji">${next.emoji}</div><div style="flex:1;min-width:0"><div class="tiny" style="opacity:.8">${next.fecha < t ? `Pendiente del ${fDow(next.fecha)}` : 'Hoy toca'}</div><div style="font-weight:600">${esc(next.nombre)}</div><div class="small" style="opacity:.85">${esc(PL.sessionLine(next))}</div></div></div>
      <div class="btn-row" style="margin-top:10px"><button class="btn race-go" data-act="empezar" data-k="${next.key}">▶ Empezar</button><button class="btn small race-ghost" data-act="minima" data-k="${next.key}">⏱ Solo 15′</button><button class="btn small race-ghost" data-act="verEntreno">Ver plan</button></div>`
      : doneToday.length ? `<div class="race-next"><div class="ses-emoji">✅</div><div style="flex:1"><div style="font-weight:600">Hecho por hoy: ${esc(doneToday.map(s => s.nombre).join(' y '))}</div><div class="small" style="opacity:.85">Descansa, come bien y a por la siguiente.</div></div></div>`
      : `<div class="race-next"><div class="ses-emoji">🌿</div><div style="flex:1"><div style="font-weight:600">Hoy descanso</div><div class="small" style="opacity:.85">${rescue ? 'O haz 15 minutos para retomar.' : 'Un paseo también suma.'}</div></div>${rescue ? '<button class="btn small race-go" data-act="minimaLibre" data-v="carrera">15′</button>' : ''}</div>`}
    <div class="small" style="margin-top:10px;opacity:.85">📆 ${st.done} de ${st.total} sesiones clave esta semana${racha ? ` · 🔗 ${racha} semana${racha > 1 ? 's' : ''} cumplida${racha > 1 ? 's' : ''}` : ''}</div>
  </div>`;
}
function updateCard() {
  const u = state.update;
  if (!u?.nueva) return '';
  return `<div class="card msg"><div class="row between"><div><div class="eyebrow">📲 Versión nueva</div><div style="font-weight:600;margin-top:2px">Hábitos Saludables ${esc(u.version)} ya está disponible</div><div class="small muted">Se instala encima sin perder tus datos.</div></div><button class="btn small primary" data-act="descargarVersion">Descargar</button></div></div>`;
}
function mensajeCard() {
  const ks = Object.keys(state.mensajes || {}).sort();
  const k = ks[ks.length - 1]; if (!k) return '';
  const m = state.mensajes[k];
  if (!m?.texto || m.visto || diffDays(k, today()) > 10) return '';
  return `<div class="card msg"><div class="eyebrow">🤖 Revisión de Claude · semana del ${fDateShort(k)}</div><p style="margin:8px 0 0;white-space:pre-line">${esc(m.texto)}</p>${m.objetivo ? `<div class="note" style="margin-top:10px">🎯 ${esc(m.objetivo)}</div>` : ''}<div class="btn-row" style="margin-top:10px"><button class="btn small" data-act="mensajeVisto" data-k="${k}">Entendido 👍</button></div></div>`;
}

// ═════════════ COMIDA ═════════════
export function comida() {
  if (!['diario', 'hoy', 'semana', 'compra', 'recetas'].includes(ui.tabs.comida)) ui.tabs.comida = 'diario';
  return `<h1 class="page-title">Alimentación 🥗</h1><p class="page-sub">${fInt(state.profile.kcal)} kcal (+ entreno) y ${state.profile.proteina} g de proteína al día</p>
  ${seg('comida', [['diario', 'Diario'], ['hoy', 'Menú'], ['semana', 'Semana'], ['compra', 'Compra'], ['recetas', 'Recetas']])}
  ${({ diario: comidaDiario, hoy: comidaDia, semana: comidaSemana, compra: comidaCompra, recetas: comidaRecetas })[ui.tabs.comida]()}`;
}
function draftHTML(dr) {
  if (!dr.items) return '';
  const t = DI.totals(dr.items);
  const M = DI.MOMENTOS.find(m => m[0] === (dr.momento || DI.momentoAhora()));
  return `<div class="draft">
    ${dr.items.length ? dr.items.map((it, i) => `<div class="draft-row"><div class="body"><div class="title">${esc(it.n)}</div><div class="meta num">${esc(it.txt)} · ${it.kcal} kcal · ${fNum(it.p, 0)} g prot.</div></div>
      <div class="qty"><button class="round-btn sm" data-act="draftQty" data-i="${i}" data-n="-1">−</button><button class="round-btn sm" data-act="draftQty" data-i="${i}" data-n="1">+</button><button class="round-btn sm ghost" data-act="draftDel" data-i="${i}" aria-label="Quitar">✕</button></div></div>`).join('') : '<p class="small muted" style="margin:6px 0">No he reconocido ningún alimento. Prueba con otras palabras o añádelo a mano.</p>'}
    ${dr.unknown?.length ? `<div class="unk">❓ No sé calcular: ${dr.unknown.map(u => `<button class="chip sm" data-act="comidaManual" data-v="${esc(u)}">${esc(u)} ＋</button>`).join(' ')}<div class="tiny muted" style="margin-top:4px">Pulsa para añadirlo a mano, o guárdalo igual: el viernes lo reviso.</div></div>` : ''}
    <div class="row between" style="margin-top:10px"><div class="num"><b>${t.kcal} kcal</b> · ${t.p} g proteína</div></div>
    <div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="guardarComida">Guardar en ${esc(M[1].toLowerCase())}</button><button class="btn small ghost" data-act="cancelarComida">Cancelar</button></div></div>`;
}
function comidaDiario() {
  const d = dayOf('comida');
  const tot = DI.dayTotals(d), target = L.dayTarget(d), bonus = L.dayBonus(d);
  const left = target - tot.kcal, pct = Math.min(100, tot.kcal / target * 100);
  const dr = ui.draft;
  const mom = dr.momento || DI.momentoAhora();
  const e = DI.entries(d);
  const slot = SLOTS.find(s => s.id === mom);
  const r = slot ? L.recipe(L.menuFor(d)[slot.id]) : null;
  const rx = r ? L.macros(r, L.dayFactor(d)) : null;
  const rec = DI.recientes(6);
  const groups = DI.MOMENTOS.map(([id, n, em]) => ({ id, n, em, list: e.map((x, i) => ({ ...x, i })).filter(x => x.momento === id) })).filter(g => g.list.length);
  return `${dayNav('comida')}
  <div class="card"><div class="row"><div class="ring" style="--p:${pct}"><span class="num">${fInt(tot.kcal)}</span></div>
    <div style="flex:1"><div class="eyebrow">${d === today() ? 'Hoy llevas' : 'Ese día'}</div><div style="font-family:var(--serif);font-size:19px;font-weight:600">${tot.n ? left >= 0 ? `Te quedan ${fInt(left)} kcal` : `${fInt(-left)} kcal por encima` : 'Sin anotar todavía'}</div>
    <div class="small muted">Objetivo ${fInt(target)} kcal${bonus.kcal ? ` · +${bonus.kcal} por ${bonus.why}` : ''}</div></div></div>
    <div class="row between small" style="margin-top:12px"><span>🥩 Proteína</span><span class="num"><b>${tot.p}</b> / ${state.profile.proteina} g</span></div>${bar(tot.p / state.profile.proteina * 100, 'gold')}</div>
  <div class="card diario-in">
    <div class="eyebrow">¿Qué has comido?</div>
    <div class="chips-scroll">${DI.MOMENTOS.map(([id, n, em]) => `<button class="chip ${mom === id ? 'on' : ''}" data-act="momento" data-v="${id}">${em} ${n}</button>`).join('')}</div>
    <textarea id="diarioTxt" class="diario-txt" rows="3" placeholder="Escríbelo como me lo dirías: «2 huevos revueltos, una tostada con aceite y un café con leche». También puedes dictarlo con el micrófono del teclado.">${esc(dr.texto || '')}</textarea>
    <div class="btn-row"><button class="btn primary" data-act="analizar">Calcular</button>${r ? `<button class="btn small" data-act="comidaMenu" data-id="${r.id}" data-s="${slot.id}">${r.emoji} Lo del menú · ${rx.kcal} kcal</button>` : ''}<button class="btn small ghost" data-act="comidaManual">✏️ A mano</button></div>
    ${draftHTML(dr)}
  </div>
  ${rec.length && !dr.items ? `<div class="section-title" style="margin-top:14px"><h2>Repetir</h2></div><div class="chips-wrap">${rec.map((x, i) => `<button class="chip" data-act="repetirComida" data-i="${i}">${esc(x.texto.length > 34 ? x.texto.slice(0, 32) + '…' : x.texto)} · ${x.kcal}</button>`).join('')}</div>` : ''}
  ${groups.length ? groups.map(g => `<div class="shop-sec">${g.em} ${g.n} · ${fInt(sum(g.list.map(x => x.kcal)))} kcal</div><div class="list">${g.list.map(x => `<div class="item clickable" data-act="entrada" data-d="${d}" data-i="${x.i}"><div class="body"><div class="title" style="font-weight:500">${esc(x.texto)}</div><div class="meta">${x.t || ''}${x.desconocido?.length ? ' · ❓ pendiente de revisar' : ''}</div></div><div class="num" style="text-align:right"><b>${x.kcal}</b><div class="tiny muted">${fNum(x.p, 0)} g prot.</div></div></div>`).join('')}</div>`).join('')
    : `<div class="card flat empty"><span class="e">📝</span>Anota lo que comes y sabrás al momento cuánto llevas. El viernes reviso tu semana.</div>`}
  <p class="tiny muted" style="margin:8px 4px 0">Son estimaciones con raciones caseras. Si pesas algo, escribe los gramos («150 g de arroz») y será más exacto.</p>`;
}
export function entradaSheet(d, i) {
  const x = DI.entries(d)[i]; if (!x) return '';
  const M = DI.MOMENTOS.find(m => m[0] === x.momento) || DI.MOMENTOS[5];
  return `<h2>${M[2]} ${esc(M[1])}</h2><p class="small muted" style="margin:2px 0 12px">${fDateShort(d)}${x.t ? ` · ${x.t}` : ''} · «${esc(x.texto)}»</p>
  <div class="list">${(x.items || []).map(it => `<div class="shop-item"><span class="name">${esc(it.n)}<div class="tiny muted">${esc(it.txt || '')}</div></span><span class="qty">${it.kcal} kcal · ${fNum(it.p, 0)} g</span></div>`).join('')}</div>
  ${x.desconocido?.length ? `<div class="note">❓ Sin calcular: ${esc(x.desconocido.join(', '))}. Lo reviso el viernes.</div>` : ''}
  <div class="row between" style="margin:12px 2px"><b class="num">${x.kcal} kcal · ${fNum(x.p, 0)} g proteína</b></div>
  <div class="btn-row"><button class="btn small" data-act="repetirEntrada" data-d="${d}" data-i="${i}">↻ Repetir hoy</button><button class="btn small ghost" data-act="borrarEntrada" data-d="${d}" data-i="${i}" style="color:var(--bad)">Borrar</button></div>`;
}
export function comidaManualSheet(nombre = '') {
  return `<h2>✏️ Añadir a mano</h2><p class="small muted" style="margin:2px 0 12px">Mira la etiqueta o pon una estimación.</p>
  <form id="formManual"><label class="field"><span>Qué</span><input name="n" value="${esc(nombre)}" required></label>
  <div class="fields2"><label class="field"><span>Calorías</span><input name="kcal" type="number" inputmode="numeric" required></label><label class="field"><span>Proteína (g)</span><input name="p" type="text" inputmode="decimal" value="0"></label></div>
  <button class="btn primary block" type="submit">Añadir</button></form>`;
}
function comidaDia() {
  const d = dayOf('comida');
  const m = L.menuFor(d), st = peekDay(d).comidas || {};
  const tot = L.dayPlanTotals(d);
  const free = L.freeMealUsed(d);
  const pics = peekDay(d).picoteos || [];
  const rows = SLOTS.map(s => {
    const r = L.recipe(m[s.id]);
    const x = r ? L.macros(r, L.dayFactor(d)) : null;
    const v = st[s.id];
    const canFree = !free && (s.id === 'comida' || s.id === 'cena');
    return `<div class="meal ${v === 'libre' ? 'libre' : ''}">
      <div class="when"><div class="t num">${state.profile.horarios[s.id]}</div><div class="s">${esc(s.nombre)}</div></div>
      <div class="what">
        ${r ? `<div class="name" data-act="receta" data-id="${r.id}" data-d="${d}" style="cursor:pointer">${r.emoji} ${esc(r.nombre)}</div>
        <div class="macros num">${x.kcal} kcal · ${x.p} g proteína · ${r.min}′${state.favoritas[r.id] ? ' · ⭐' : ''}</div>` : '<div class="name">—</div>'}
        <div class="actions">
          <button class="status-btn ${v === 'ok' ? 'on-ok' : ''}" data-act="meal" data-d="${d}" data-s="${s.id}" data-v="ok" aria-label="Cumplida">✓</button>
          <button class="status-btn ${v === 'cambio' ? 'on-cambio' : ''}" data-act="cambiar" data-d="${d}" data-s="${s.id}" aria-label="Cambiar plato">↺</button>
          <button class="status-btn ${v === 'salto' ? 'on-salto' : ''}" data-act="meal" data-d="${d}" data-s="${s.id}" data-v="salto" aria-label="Saltada">✕</button>
          ${canFree ? `<button class="btn small ghost" data-act="libre" data-d="${d}" data-s="${s.id}">🎉 Comida libre</button>` : ''}
          ${v === 'libre' ? `<button class="btn small ghost" data-act="meal" data-d="${d}" data-s="${s.id}" data-v="">Deshacer</button>` : ''}
        </div>
      </div></div>`;
  }).join('');
  return `${dayNav('comida')}
  <div class="grid3" style="margin-bottom:12px">
    <div class="kpi"><div class="label">Energía</div><div class="value num" style="font-size:19px">${fInt(tot.kcal)}</div><div class="sub">kcal</div></div>
    <div class="kpi"><div class="label">Proteína</div><div class="value num" style="font-size:19px">${tot.p}</div><div class="sub">g</div></div>
    <div class="kpi"><div class="label">Cumplidas</div><div class="value num" style="font-size:19px">${L.mealsDone(d)}/5</div><div class="sub">comidas</div></div>
  </div>
  <div class="list">${rows}</div>
  <p class="tiny muted" style="margin:0 4px 14px">✓ cumplida · ↺ cambiar por otro plato equivalente · ✕ saltada. La comida libre es una por semana (de sábado a viernes) y el resto del día sigue el plan.</p>
  <div class="card"><div class="row between"><div><h3>🆘 ¿Ganas de picar?</h3><div class="small muted">Te ayudo a decidir en un minuto.</div></div><button class="btn gold" data-act="picoteo">Tengo ganas</button></div>
  ${pics.length ? `<div style="margin-top:10px" class="small">${pics.map(x => `<div class="row between" style="padding:4px 0;border-top:1px dashed var(--line)"><span>${x.t} · ${esc(x.motivo)}${x.que ? ` · ${esc(x.que)}` : ''}</span><span>${x.comido ? '🍪 Picado' : '💪 Superado'}</span></div>`).join('')}</div>` : ''}</div>`;
}
function comidaSemana() {
  const sat = saturdayOf(dayOf('comida'));
  const ds = range(sat, addDays(sat, 6));
  const src = state.menus[sat] ? `<span class="tag gold">Menú de Claude</span>` : `<span class="tag">Menú base</span>`;
  return `<div class="row between" style="margin-bottom:10px"><div><div class="eyebrow">Semana de menú</div><div style="font-family:var(--serif);font-weight:600;font-size:17px">Del ${fDateShort(sat)} al ${fDateShort(addDays(sat, 6))}</div></div>${src}</div>
  <div class="btn-row" style="margin-bottom:12px"><button class="btn small" data-act="semanaMenu" data-n="-7">‹ Anterior</button><button class="btn small" data-act="semanaMenu" data-n="7">Siguiente ›</button></div>
  ${state.menus[sat]?.nota ? `<div class="note" style="margin:0 0 12px">${esc(state.menus[sat].nota)}</div>` : ''}
  ${ds.map(d => {
    const m = L.menuFor(d), t = L.dayPlanTotals(d);
    return `<div class="card" data-act="irDia" data-d="${d}" style="cursor:pointer"><div class="row between"><div class="cap" style="font-family:var(--serif);font-weight:600">${fDow(d)} ${fDateShort(d).split(' ')[0]}</div><span class="tiny muted num">${fInt(t.kcal)} kcal · ${t.p} g prot.</span></div>
    <div class="small" style="margin-top:6px;line-height:1.6">${SLOTS.map(s => { const r = L.recipe(m[s.id]); return `<div><span class="muted">${s.emoji}</span> ${esc(r?.nombre || '—')}</div>`; }).join('')}</div></div>`;
  }).join('')}`;
}
function comidaCompra() {
  const t = today();
  const base = saturdayOf(dayOf('comida'));
  const sat = dow(t) === 5 && !ui.compraManual ? addDays(saturdayOf(t), 7) : base;
  const list = L.shoppingList(sat);
  const done = state.compra[sat]?.hechos || {};
  return `<div class="row between" style="margin-bottom:10px"><div><div class="eyebrow">Lista de la compra</div><div style="font-family:var(--serif);font-weight:600;font-size:17px">Menú del ${fDateShort(sat)} al ${fDateShort(addDays(sat, 6))}</div></div></div>
  <div class="btn-row" style="margin-bottom:6px"><button class="btn small" data-act="semanaCompra" data-sat="${addDays(sat, -7)}">‹</button><button class="btn small" data-act="semanaCompra" data-sat="${addDays(sat, 7)}">›</button><button class="btn small primary" data-act="compartirCompra" data-sat="${sat}">📤 Compartir lista</button></div>
  <p class="tiny muted" style="margin:6px 2px">Cantidades para los 7 días, ajustadas a tus calorías. Marca lo que ya tienes o compras.</p>
  ${list.map(sec => `<div class="shop-sec">${esc(sec.sec)}</div><div class="list">${sec.items.map(it => `<label class="shop-item ${done[it.key] ? 'checked' : ''}"><input type="checkbox" data-change="compra" data-sat="${sat}" data-k="${esc(it.key)}" ${done[it.key] ? 'checked' : ''}><span class="name">${esc(it.name)}</span><span class="qty">${esc(it.txt)}</span></label>`).join('')}</div>`).join('')}
  <div class="shop-sec">Despensa (revisar de vez en cuando)</div><div class="list">${D.pantry.map(x => `<div class="shop-item"><span class="name">${esc(x)}</span></div>`).join('')}</div>`;
}
function comidaRecetas() {
  const groups = [['desayuno', 'Desayunos ☕'], ['tentempie', 'Media mañana y merienda 🍎'], ['comida', 'Comidas 🍽️'], ['cena', 'Cenas 🌙']];
  const all = [...D.recipes, ...Object.values(state.recetasExtra)];
  return groups.map(([slot, title]) => `<div class="section-title"><h2>${title}</h2></div><div class="list">${all.filter(r => r.slot === slot).map(r => { const x = L.macros(r); return `<div class="item clickable" data-act="receta" data-id="${r.id}"><div class="emoji">${r.emoji}</div><div class="body"><div class="title">${esc(r.nombre)}${state.favoritas[r.id] ? ' ⭐' : ''}${state.descartadas[r.id] ? ' <span class="tag bad">Descartada</span>' : ''}</div><div class="meta num">${x.kcal} kcal · ${x.p} g prot. · ${r.min}′${r.tags?.includes('batch') ? ' · se puede dejar hecha' : ''}</div></div><span class="chev">›</span></div>`; }).join('')}</div>`).join('');
}
export function recetaSheet(id, d = null) {
  const r = L.recipe(id); if (!r) return '';
  const f = d ? L.dayFactor(d) : L.factor();
  const x = L.macros(r, f);
  return `<h2>${r.emoji} ${esc(r.nombre)}</h2><p class="small muted" style="margin:2px 0 12px">${r.min} minutos${r.tags?.includes('batch') ? ' · se puede cocinar para varios días' : ''}${r.claude ? ' · propuesta por Claude' : ''}</p>
  <div class="grid3" style="margin-bottom:12px"><div class="kpi"><div class="label">Energía</div><div class="value num" style="font-size:18px">${x.kcal}</div><div class="sub">kcal</div></div><div class="kpi"><div class="label">Proteína</div><div class="value num" style="font-size:18px">${x.p} g</div></div><div class="kpi"><div class="label">Hidratos · grasa</div><div class="value num" style="font-size:18px">${x.hc} · ${x.g}</div><div class="sub">g</div></div></div>
  <div class="eyebrow" style="margin:8px 0">Ingredientes (1 ración, en crudo)</div>
  <div class="list">${L.scaledIngredients(r, f).map(i => `<div class="shop-item"><span class="name">${esc(i.name)}</span><span class="qty">${esc(i.txt)}</span></div>`).join('')}</div>
  <div class="eyebrow" style="margin:12px 0 8px">Preparación</div>
  <ol style="padding-left:20px;margin:0 0 14px">${(r.pasos || []).map(p => `<li style="margin-bottom:6px">${esc(p)}</li>`).join('')}</ol>
  <div class="btn-row"><button class="btn small" data-act="fav" data-id="${r.id}" data-d="${d || ''}">${state.favoritas[r.id] ? '⭐ Quitar de favoritas' : '☆ Favorita'}</button><button class="btn small" data-act="descartar" data-id="${r.id}" data-d="${d || ''}">${state.descartadas[r.id] ? '↩︎ Recuperar' : '👎 No me gusta'}</button></div>`;
}
export function cambiarSheet(d, slot) {
  const cur = L.recipe(L.menuFor(d)[slot]);
  const alts = L.alternatives(d, slot);
  const s = SLOTS.find(x => x.id === slot);
  const f = L.dayFactor(d);
  return `<h2>Cambiar ${esc(s.nombre.toLowerCase())}</h2><p class="small muted" style="margin:2px 0 12px">Platos con calorías parecidas. ${esc(fDow(d))}.</p>
  <div class="list">${alts.map(r => { const x = L.macros(r, f); return `<div class="item clickable" data-act="elegir" data-d="${d}" data-s="${slot}" data-id="${r.id}"><div class="emoji">${r.emoji}</div><div class="body"><div class="title">${esc(r.nombre)}</div><div class="meta num">${x.kcal} kcal · ${x.p} g prot.</div></div><span class="chev">›</span></div>`; }).join('')}</div>
  <p class="tiny muted">Ahora: ${esc(cur?.nombre || '—')}</p>
  <button class="btn block" data-act="meal" data-d="${d}" data-s="${slot}" data-v="cambio">He comido otra cosa equivalente</button>`;
}

// ═════════════ EJERCICIO ═════════════
const TIPO_TXT = { carrera: 'Carrera', wod: 'WOD', core: 'Core y movilidad', libre: 'Opcional' };
export function ejercicio() {
  const d = dayOf('ejercicio');
  if (!['hoy', 'semana', 'plan', 'wods', 'registro'].includes(ui.tabs.ejercicio)) ui.tabs.ejercicio = 'hoy';
  const w = PL.weekData(d), st = PL.weekStats(d), nr = PL.nextRace();
  const racha = PL.weekStreak();
  const msg = st.total && st.done >= st.total ? 'Semana completa 🏆' : st.done >= st.total - 1 && st.total ? 'Semana cumplida 💪' : st.done ? 'Vas sumando 🔥' : 'Empieza la semana ✨';
  return `<h1 class="page-title">Entrenamiento 🏃</h1>
  <p class="page-sub">${esc(PL.weekLabel(d))} · ${esc(w.nombre)}${nr.dias > 0 ? ` · ${nr.tipo === '10k' ? '10 km' : 'media'} en ${nr.dias} días` : nr.dias === 0 ? ' · ¡hoy es la carrera!' : ''}</p>
  <div class="card"><div class="row"><div class="ring" style="--p:${st.total ? st.done / st.total * 100 : 0}"><span class="num">${st.done}/${st.total}</span></div>
    <div style="flex:1"><div class="eyebrow">Sesiones clave de la semana</div><div style="font-family:var(--serif);font-size:19px;font-weight:600">${msg}</div>
    <div class="small muted">${fHours(st.minutes)} entrenados${racha ? ` · 🔗 ${racha} semana${racha > 1 ? 's' : ''} cumplida${racha > 1 ? 's' : ''} seguidas` : ''}</div></div></div>
    <div class="note" style="margin-top:12px">🎯 ${esc(w.foco)}</div></div>
  ${seg('ejercicio', [['hoy', 'Hoy'], ['semana', 'Semana'], ['plan', 'Plan'], ['wods', 'WODs'], ['registro', 'Registro']])}
  ${({ hoy: ejHoy, semana: ejSemana, plan: ejPlan, wods: ejWods, registro: ejRegistro })[ui.tabs.ejercicio]()}`;
}
function recLine(rec) {
  return [`${rec.min} min`, rec.km ? `${fNum(rec.km)} km` : '', rec.rpe ? `esfuerzo ${rec.rpe}/10` : '', rec.res ? esc(rec.res) : '', rec.minima ? 'versión mínima' : '', rec.dolor >= 4 ? '⚠️ dolor' : ''].filter(Boolean).join(' · ');
}
export function sessionCard(s, compact = false) {
  const rec = PL.record(s.key), done = rec?.hecho;
  const open = ui.open[s.key];
  const kicker = `${fDowShort(s.fecha)} · ${TIPO_TXT[s.tipo] || ''}${s.sub === 'series' ? ' · series' : s.slot === 'larga' ? ' · tirada larga' : ''}`;
  const actions = done ? `<div class="ses-done">✅ Hecha${rec.fecha !== s.fecha ? ` el ${fDow(rec.fecha)}` : ''} · ${recLine(rec)} <button class="link" data-act="deshacerSes" data-k="${s.key}" data-d="${rec.fecha}">Deshacer</button></div>`
    : s.tipo === 'libre' ? `<div class="btn-row" style="margin-top:10px"><button class="btn small" data-act="marcarSes" data-k="${s.key}">✓ Anotar lo que hice</button></div>`
    : `<div class="btn-row" style="margin-top:12px"><button class="btn primary" data-act="empezar" data-k="${s.key}">▶ Empezar</button><button class="btn small ghost" data-act="minima" data-k="${s.key}">⏱ Solo 15′</button><button class="btn small ghost" data-act="marcarSes" data-k="${s.key}">✓ Ya la hice</button></div>`;
  return `<div class="ses ses-${s.tipo} ${done ? 'done' : ''}">
    <div class="ses-head" data-act="toggleSes" data-k="${s.key}"><div class="ses-emoji">${s.emoji}</div>
      <div class="ses-body"><div class="ses-kicker">${kicker}</div><div class="ses-title">${esc(s.nombre)}</div><div class="ses-desc">${esc(PL.sessionLine(s))}</div></div>
      <span class="chev">${open ? '▴' : '▾'}</span></div>
    ${actions}
    ${open ? `<div class="ses-detail">${sessionDetail(s)}</div>` : ''}</div>`;
}
function sessionDetail(s) {
  if (s.tipo === 'carrera') {
    const pasos = s.pasos;
    const first = pasos[0], last = pasos[pasos.length - 1];
    return `<p class="small" style="margin:0 0 8px">${first[0] === 'calentar' ? `${PL.durShort(first[1])} caminando rápido · ` : ''}${esc(s.desc)}${last[0] === 'enfriar' ? ` · ${PL.durShort(last[1])} caminando` : ''}</p>
    <p class="small muted" style="margin:0 0 8px">${s.distancia ? `Unos ${s.min}′ a 8′ trotando y 1′ andando. Pulsa Terminar al cruzar la meta.` : `Total ${s.min}′, de ellos ${s.troteMin}′ trotando${s.kmEst ? `, unos ${fNum(s.kmEst)} km` : ''}.`} El modo entreno te avisa con voz y vibración en cada cambio, también con el móvil bloqueado.</p>
    <ul class="small tips">${(s.min >= 80 ? [D.plan.consejosCarrera[5], ...D.plan.consejosCarrera.slice(0, 2)] : D.plan.consejosCarrera.slice(0, 3)).map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  }
  if (s.tipo === 'libre') return `<p class="small muted" style="margin:0">${esc(s.desc)}</p>`;
  return `<p class="small muted" style="margin:0 0 8px">${esc(s.desc)} · unos ${s.min}′</p>` + PL.describeBlocks(s).map(b => `<div class="blk"><div class="blk-t">${esc(b.t)}</div><div class="blk-l">${b.l.map((x, i) => `<span>${esc(x)}${b.movs?.[i] ? ` <button class="mini-i" data-act="mov" data-m="${b.movs[i]}" aria-label="Cómo se hace">ⓘ</button>` : ''}</span>`).join('')}</div></div>`).join('');
}
function rescueCard() {
  const n = PL.daysWithoutTraining();
  if (n < 2 || today() < addDays(PL.planStart(), 2)) return '';
  return `<div class="card rescue"><div class="row"><div style="font-size:28px">🆘</div><div style="flex:1"><div style="font-weight:600">Llevas ${n} días sin entrenar</div><div class="small">Hoy vale con 15 minutos. Lo importante es no romper la cadena.</div></div></div>
  <div class="btn-row" style="margin-top:10px"><button class="btn small primary" data-act="minimaLibre" data-v="carrera">🏃 15′ de carrera</button><button class="btn small" data-act="minimaLibre" data-v="wod">⚡ 15′ de WOD</button></div></div>`;
}
function ejHoy() {
  const d = dayOf('ejercicio');
  const list = PL.plannedFor(d);
  const pend = d === today() ? PL.pendingBefore(d) : [];
  const ses = peekDay(d).ses || {};
  const otras = Object.entries(ses).filter(([k, r]) => r?.hecho && !list.some(s => s.key === k) && !pend.some(s => s.key === k));
  const extra = peekDay(d).extra || [];
  const training = list.some(s => s.tipo === 'carrera' || s.tipo === 'wod');
  return `${dayNav('ejercicio')}
  ${d === today() ? rescueCard() : ''}
  ${list.length ? list.map(s => sessionCard(s)).join('') : `<div class="card flat empty"><span class="e">🌿</span>${d < PL.planStart() ? 'El plan empieza el ' + fDateShort(PL.planStart()) : 'Día de descanso. Caminar un rato también suma.'}</div>`}
  ${pend.length ? `<div class="section-title"><h2>Pendientes de esta semana</h2></div><p class="small muted" style="margin:-4px 2px 10px">${pend.length > 1 ? 'No intentes hacerlas todas: elige una (mejor una carrera) y sigue con el plan.' : 'Aún estás a tiempo de hacerla esta semana.'}</p>${pend.map(s => sessionCard(s)).join('')}` : ''}
  ${otras.length || extra.length ? `<div class="section-title"><h2>También ${d === today() ? 'hoy' : 'este día'}</h2></div><div class="list">${otras.map(([k, r]) => `<div class="item"><div class="emoji">${r.emoji || '✨'}</div><div class="body"><div class="title">${esc(r.titulo || 'Sesión')}</div><div class="meta">${recLine(r)}</div></div><button class="btn small ghost" data-act="deshacerSes" data-k="${k}" data-d="${d}">Quitar</button></div>`).join('')}${extra.map((x, j) => `<div class="item"><div class="emoji">${L.sessionInfo(x.tipo).emoji}</div><div class="body"><div class="title">${esc(L.sessionInfo(x.tipo).nombre)}</div><div class="meta">${x.min} min${x.nota ? ` · ${esc(x.nota)}` : ''}</div></div><button class="btn small ghost" data-act="borrarExtra" data-d="${d}" data-j="${j}">Quitar</button></div>`).join('')}</div>` : ''}
  <div class="btn-row" style="margin-top:4px"><button class="btn small" data-act="extra" data-d="${d}">＋ Otra actividad</button><button class="btn small" data-act="tab" data-k="ejercicio" data-v="wods">⚡ Elegir un WOD</button></div>
  ${training ? `<div class="card flat" style="margin-top:14px"><div class="eyebrow">Comer para entrenar</div><p class="small" style="margin:6px 0 0">🍌 60–90 min antes: algo ligero (plátano, tostada, yogur). 🥩 En la hora siguiente: proteína e hidratos (por ejemplo, pollo con arroz o un yogur proteico con fruta). 💧 Bebe agua antes y después.</p></div>` : ''}`;
}
function ejSemana() {
  const mon = mondayOf(dayOf('ejercicio'));
  const ws = PL.weekSessions(mon);
  return `<p class="small muted" style="margin:0 2px 10px">Cada sesión tiene un día sugerido, pero vale cualquier día de su semana.</p>` + range(mon, addDays(mon, 6)).map(d => {
    const list = ws.filter(s => s.fecha === d);
    const mins = L.exerciseMinutes(d);
    return `<div class="card ${d === today() ? 'today' : ''}" data-act="irDiaEj" data-d="${d}" style="cursor:pointer"><div class="row between"><div class="cap" style="font-family:var(--serif);font-weight:600">${fDow(d)} ${fDateShort(d).split(' ')[0]}${d === today() ? ' · hoy' : ''}</div><span class="tiny muted num">${mins ? fHours(mins) : ''}</span></div>
    <div class="small" style="margin-top:6px">${list.map(s => { const r = PL.record(s.key); return `<div>${r?.hecho ? '✅' : d < today() && s.clave ? '⏳' : '⬜'} ${s.emoji} ${esc(s.nombre)} · ${s.min}′${r?.hecho && r.fecha !== d ? ` <span class="muted">(hecha el ${fDowShort(r.fecha)})</span>` : ''}</div>`; }).join('') || '<span class="muted">Descanso</span>'}</div></div>`;
  }).join('');
}
function ejPlan() {
  const cur = PL.weekData(today()).n;
  const P = D.plan;
  const row = (w) => `<tr class="${w.n === cur ? 'cur' : ''}"><td><b>${w.n}</b><div class="tiny muted">${esc(w.nombre)}</div></td>${['r1', 'r2', 'larga'].map(k => `<td class="small">${esc(shortRun(w[k]))}<div class="tiny muted">${w[k].distancia ? `${w[k].distancia === 10 ? '10' : '21,1'} km` : `${w[k].min}′ · ≈${fNum(w[k].kmEst)} km`}</div></td>`).join('')}</tr>`;
  return `<div class="card accent"><div class="eyebrow">Tu meta</div><h3 style="margin:4px 0 4px">${esc(PL.halfName())} 🏅</h3>
    <p class="small" style="margin:0 0 6px;opacity:.9">${fDateLong(PL.halfDate())}${PL.daysToHalf() > 0 ? ` · faltan ${PL.daysToHalf()} días` : ''}. Estrategia: 8′ trotando + 1′ andando, bebiendo en cada avituallamiento.</p>
    <p class="small" style="margin:0 0 10px;opacity:.9">Antes, el <b>${fDateShort(PL.raceDate())}</b>: ${esc(state.plan.nombreCarrera || '10 km')} como prueba${PL.daysToRace() > 0 ? ` (en ${PL.daysToRace()} días)` : ''}.</p>
    <button class="btn small" data-act="planSheet" style="background:var(--surface);color:var(--ink);border-color:transparent">Cambiar fechas u hora</button></div>
  <div class="table-wrap"><table><thead><tr><th>Sem.</th><th>Martes</th><th>Jueves</th><th>Domingo</th></tr></thead><tbody>
  <tr><td colspan="4" class="phase">Fase 1 · hasta los 10 km</td></tr>
  ${P.semanas.map(row).join('')}
  <tr><td colspan="4" class="phase">Fase 2 · hasta la media maratón</td></tr>
  ${P.semanasMedia.map(row).join('')}
  </tbody></table></div>
  <p class="tiny muted" style="margin:6px 4px 0">Se lee «minutos trotando / minutos andando». Cada sesión lleva además 5′ andando al principio y al final. Los km son estimados con tu ritmo actual; si anotas los de Samsung Health, se usan esos.</p>
  <div class="note" style="margin-top:12px">🧭 Punto de control: si los 10 km te obligan a andar bastante más de lo previsto o te queda un dolor que no se va, retrasa la media a una de mayo (en Ajustes). Llegar sano vale más que llegar pronto.</div>
  <div class="section-title"><h2>Semana tipo</h2></div>
  <div class="list">${[['Lunes', '🏋️', 'WOD de fuerza', '35–45′'], ['Martes', '⚡', 'Carrera: series y cambios de ritmo', '35–60′'], ['Miércoles', '🧘', 'Core y movilidad', '20′'], ['Jueves', '🏃', 'Carrera: rodaje', '35–60′'], ['Viernes', '🔥', 'Fase 1: WOD metcon · Fase 2: fuerza del corredor', '30–40′'], ['Sábado', '🌿', 'Libre activo (opcional)', '—'], ['Domingo', '🛣️', 'Tirada larga', '40′–2 h 30′']].map(([d, e, n, m]) => `<div class="item"><div class="emoji">${e}</div><div class="body"><div class="title">${n}</div><div class="meta">${d}</div></div><span class="small muted num">${m}</span></div>`).join('')}</div>
  <div class="section-title"><h2>Reglas de oro</h2></div>
  <div class="card"><ul class="small tips" style="margin:0">${P.consejosCarrera.map(t => `<li>${esc(t)}</li>`).join('')}<li>Si un día no puedes, la sesión queda pendiente para otro día de la semana. Si no hay tiempo, haz la versión de 15 minutos.</li></ul></div>`;
}
function shortRun(r) {
  if (r.tipo === 'carrera') return 'Carrera 🏅 8′/1′';
  return r.desc.replace(/ · .*$/, '').replace(/ × /g, '×').replace(/ (trotando|trote suave|trote) \+ /g, '/').replace(/ ritmo vivo \+ /g, ' vivo/').replace(/ vivo \+ /g, ' vivo/').replace(/ andando\)/g, ')');
}
function ejWods() {
  const P = D.plan;
  const row = (id, W, tag) => `<div class="item clickable" data-act="wodSheet" data-id="${id}"><div class="emoji">${W.emoji}</div><div class="body"><div class="title">${esc(W.nombre)}</div><div class="meta">${esc(W.formato)} · ${esc(W.foco)}</div></div>${tag ? `<span class="tag">${tag}</span>` : ''}<span class="chev">›</span></div>`;
  return `<p class="small muted" style="margin:0 2px 10px">Adaptados a tu material: mancuernas, TRX, gomas, minibandas, barras de flexiones y rueda. Sin saltos fuertes para cuidar rodillas y tobillos mientras corres.</p>
  <div class="section-title"><h2>Lunes · fuerza</h2></div><div class="list">${P.wodLunes.map(id => row(id, P.wods[id])).join('')}</div>
  <div class="section-title"><h2>Viernes · metcon</h2></div><div class="list">${P.wodViernes.map(id => row(id, P.wods[id])).join('')}</div>
  <div class="section-title"><h2>Viernes de la fase 2 · fuerza del corredor</h2></div><div class="list">${Object.entries(P.corredor).map(([id, W]) => row(id, W)).join('')}</div>
  <div class="section-title"><h2>Miércoles · core y movilidad</h2></div><div class="list">${Object.entries(P.core).map(([id, W]) => row(id, W)).join('')}</div>
  <div class="section-title"><h2>Movimientos</h2></div><div class="chips-wrap">${Object.entries(P.moves).filter(([, m]) => m.como).map(([id, m]) => `<button class="chip" data-act="mov" data-m="${id}">${esc(m.n)}</button>`).join('')}</div>`;
}
function ejRegistro() {
  const h = PL.history();
  const ses = h.filter(x => !x.extra);
  const runs = ses.filter(x => x.tipo === 'carrera');
  const month = today().slice(0, 7);
  const minMes = sum(h.filter(x => x.fecha.startsWith(month)).map(x => x.min || 0));
  const largas = runs.filter(x => x.slot === 'larga').slice(0, 12).reverse();
  const rs = PL.runStats();
  const mesNombre = `${['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][Number(today().slice(5, 7)) - 1]} ${today().slice(0, 4)}`;
  const k = (x) => `${x.est && x.km ? '≈' : ''}${fNum(x.km)}`;
  return `<div class="card stats-run"><div class="eyebrow">${esc(mesNombre)}</div><div class="big num">${k(rs.mes)}<small> km</small></div><div class="small">${rs.mes.dias} día${rs.mes.dias === 1 ? '' : 's'} corriendo · ${fHours(minMes)} de entreno en total</div>
    <div class="stats-row"><div><div class="eyebrow">Esta semana</div><div class="mid num">${k(rs.semana)}<small> km</small></div></div><div><div class="eyebrow">Año ${today().slice(0, 4)}</div><div class="mid num">${k(rs.anio)}<small> km</small></div></div></div>
    <div class="tiny" style="opacity:.75;margin-top:8px">${rs.total.est ? 'Con ≈: estimados por tiempo. Anota los km de Samsung Health al terminar y serán exactos.' : `${ses.length} sesiones en total`}</div></div>
  ${hitosCard()}
  ${largas.length > 1 ? `<div class="card"><h3>Tiradas largas</h3>${lineChart({ series: [{ name: 'Minutos', color: 'var(--s-weight)', points: largas.map(x => ({ date: x.fecha, v: x.min })) }], unit: ' min', height: 150, dec: 0, yPad: 5 })}</div>` : ''}
  ${h.length ? `<div class="list">${h.slice(0, 40).map(x => `<div class="item"><div class="emoji">${x.emoji || L.sessionInfo(x.tipo || 'otro').emoji}</div><div class="body"><div class="title">${esc(x.extra ? L.sessionInfo(x.tipo || 'otro').nombre : x.titulo || L.sessionInfo(x.tipo || 'otro').nombre)}</div><div class="meta">${fDateShort(x.fecha)} · ${x.extra ? `${x.min} min${x.nota ? ` · ${esc(x.nota)}` : ''}` : recLine(x)}</div>${x.nota && !x.extra ? `<div class="tiny muted">${esc(x.nota)}</div>` : ''}</div></div>`).join('')}</div>` : `<div class="card flat empty"><span class="e">📒</span>Aquí verás cada sesión que termines.</div>`}
  <div class="section-title"><h2>Tests y desbloqueos</h2></div>
  ${unlockCards()}
  ${ejTests()}`;
}
export function hitosCard(compact = false) {
  const H = PL.hitos(), L = PL.longestRun();
  const nxt = H.find(x => !x.ok);
  return `<div class="card ${compact ? 'flat' : ''}"><div class="row between"><h3 style="margin:0">Camino a la media 🏅</h3><span class="tag">${L ? `récord ${fNum(L)} km` : 'sin empezar'}</span></div>
    <div class="hitos">${H.map(x => `<div class="hito ${x.ok ? 'ok' : nxt === x ? 'next' : ''}"><div class="dot">${x.ok ? x.e : ''}</div><div class="tiny">${x.n}</div></div>`).join('')}</div>
    <p class="small muted" style="margin:6px 0 0">${nxt ? `Siguiente hito: <b>${nxt.n}</b> en una sola sesión${L ? ` (te faltan ${fNum(Math.max(0, nxt.km - L))} km)` : ''}.` : '¡Media maratón completada! 🎉'}</p></div>`;
}
function unlockCards() {
  return ['skate', 'surf'].map(k => {
    const u = L.unlockStatus(k);
    const e = k === 'skate' ? '🛹' : '🏄';
    if (u.unlocked) return `<div class="card flat" style="border-color:var(--gold);background:var(--gold-tint)"><div class="unlock"><div class="big">${e}</div><div><div class="eyebrow">Desbloqueado el ${fDateShort(state.logros[k])}</div><div style="font-weight:600">${k === 'skate' ? 'Skate' : 'Surf'} en tu plan semanal 🎉</div></div></div></div>`;
    const cw = L.currentWeight();
    return `<div class="card flat"><div class="unlock"><div class="big" style="filter:grayscale(1);opacity:.6">${e}</div><div style="flex:1"><div class="row between"><div style="font-weight:600">${k === 'skate' ? 'Skate' : 'Surf'} 🔒</div><span class="tag">${cw ? `faltan ${fNum(Math.max(0, cw - u.kg + 0.1))} kg` : ''}</span></div>
    <div class="lock-steps muted"><div>${u.pesoOk ? '✅' : '⬜'} Bajo ${u.kg} kg tres mañanas seguidas (${Math.min(3, u.streak)}/3)</div><div>${u.testOk ? '✅' : '⬜'} ${k === 'skate' ? 'Test base' : 'Test de surf'} superado</div></div></div></div></div>`;
  }).join('');
}
function ejTests() {
  const due = L.nextTestDue();
  return `<div class="card"><div class="eyebrow">Próximo test</div><h3 style="margin-top:4px">${due <= today() ? 'Toca hacer el test ✅' : `El ${fDateShort(due)}`}</h3><p class="small muted" style="margin:4px 0 12px">Cada 4 semanas. Mide tu forma física: es la otra llave de los desbloqueos.</p>
  <div class="btn-row"><button class="btn primary small" data-act="test" data-t="base">🛹 Test base</button><button class="btn small" data-act="test" data-t="surf">🏄 Test de surf</button></div></div>
  ${state.tests.length ? `<div class="list">${state.tests.slice().sort((a, b) => a.fecha < b.fecha ? 1 : -1).map(t => `<div class="item"><div class="emoji">${t.tipo === 'base' ? '🛹' : '🏄'}</div><div class="body"><div class="title">${esc(D.tests[t.tipo].nombre)}</div><div class="meta">${fDateShort(t.fecha)} · ${t.cumplidos}/${t.total} pruebas</div></div>${t.superado ? '<span class="tag good">Superado</span>' : '<span class="tag">En progreso</span>'}</div>`).join('')}</div>` : ''}`;
}
export function testSheet(tipo) {
  const T = D.tests[tipo];
  const prev = L.lastTest(tipo);
  return `<h2>${esc(T.nombre)}</h2><p class="small muted" style="margin:2px 0 12px">Apunta lo que consigas. Se supera al llegar al objetivo en todas las pruebas${tipo === 'surf' ? ' (nadar es opcional si no tienes piscina)' : ''}.</p>
  <form id="formTest" data-t="${tipo}">${T.items.map(([k, n, u, meta]) => `<label class="field"><span>${esc(n)} · objetivo ${meta} ${u}</span><input name="${k}" type="number" inputmode="decimal" value="${prev?.valores?.[k] ?? ''}" placeholder="${meta}"></label>`).join('')}
  <button class="btn primary block" type="submit">Guardar test</button></form>`;
}
export function extraSheet(d) {
  const tipos = [['caminar', 'Caminar 🚶'], ['carrera', 'Carrera libre 🏃'], ['wod', 'WOD o fuerza 🏋️'], ['movilidad', 'Movilidad 🧘'], ['bici', 'Bici 🚴'], ['nadar', 'Nadar 🏊'], ['skate', 'Skate 🛹'], ['surf', 'Surf 🏄'], ['libre', 'Otra ⚡']];
  return `<h2>Añadir actividad</h2><form id="formExtra" data-d="${d}"><label class="field"><span>Tipo</span><select name="tipo">${tipos.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label>
  <label class="field"><span>Minutos</span><input name="min" type="number" inputmode="numeric" value="30" min="5" max="400"></label>
  <label class="field"><span>Nota (opcional)</span><input name="nota" placeholder="Ruta, km, sensaciones…"></label>
  <button class="btn primary block" type="submit">Guardar</button></form>`;
}
export function finSheet(r) {
  const run = r.ses.tipo === 'carrera';
  return `<h2>${r.manual ? `${r.ses.emoji || '✅'} Anotar sesión` : r.parcial ? 'Sesión guardada 👍' : '¡Sesión completada! 🎉'}</h2><p class="small muted" style="margin:2px 0 12px">${esc(r.ses.nombre)}${r.ses.minima ? ' · versión mínima: la cadena sigue viva 🔗' : ''}</p>
  <form id="formFin">
    <div class="fields2"><label class="field"><span>Minutos</span><input name="min" type="number" inputmode="numeric" value="${r.min}"></label>
    ${run ? `<label class="field"><span>Km (opcional)</span><input name="km" type="text" inputmode="decimal" placeholder="Samsung Health"></label>` : `<label class="field"><span>Resultado</span><input name="res" value="${esc(r.resultado || '')}" placeholder="Rondas o tiempo"></label>`}</div>
    <div class="field"><span>¿Cómo de duro ha sido?</span><div class="rpe">${nums(1, 10).map(n => `<label class="chip"><input type="radio" name="rpe" value="${n}" hidden>${n}</label>`).join('')}</div><div class="tiny muted" style="margin-top:4px">1–3 suave · 4–6 moderado · 7–8 duro · 9–10 al límite</div></div>
    <div class="field"><span>¿Algún dolor?</span><div class="btn-row"><label class="chip on"><input type="radio" name="dolor" value="0" checked hidden>Nada</label><label class="chip"><input type="radio" name="dolor" value="2" hidden>Molestia leve</label><label class="chip"><input type="radio" name="dolor" value="5" hidden>Dolor de verdad</label></div></div>
    <label class="field"><span>Nota (opcional)</span><input name="nota" placeholder="Sensaciones, ruta, ritmo…"></label>
    <button class="btn primary block" type="submit">Guardar</button>
    ${r.parcial || r.manual ? '' : '<p class="tiny muted" style="text-align:center;margin:8px 0 0">Guárdala aunque no rellenes nada más.</p>'}
  </form>`;
}
export function wodSheet(id) {
  const W = D.plan.wods[id] || D.plan.core[id] || D.plan.corredor[id];
  const s = { tipo: D.plan.core[id] ? 'core' : 'wod', bloques: W.bloques, vol: 1 };
  return `<h2>${W.emoji} ${esc(W.nombre)}</h2><p class="small muted" style="margin:2px 0 12px">${esc(W.formato)} · ${esc(W.foco)} · unos ${PL.estimateMin(s)}′</p>
  ${PL.describeBlocks(s).map(b => `<div class="blk"><div class="blk-t">${esc(b.t)}</div><div class="blk-l">${b.l.map((x, i) => `<span>${esc(x)}${b.movs?.[i] ? ` <button class="mini-i" data-act="mov" data-m="${b.movs[i]}">ⓘ</button>` : ''}</span>`).join('')}</div></div>`).join('')}
  <button class="btn primary block" data-act="wodAhora" data-id="${id}" style="margin-top:12px">▶ Hacerlo ahora</button>
  <p class="tiny muted" style="text-align:center;margin:8px 0 0">Si es tu WOD de hoy, empiézalo desde la pestaña Hoy para que cuente en el plan.</p>`;
}
export function moveSheet(id) {
  const m = PL.move(id);
  return `<h2>${esc(m.n)}</h2><p style="margin:8px 0 10px">${esc(m.como)}</p>${m.facil ? `<div class="note">🪶 Más fácil: ${esc(m.facil)}</div>` : ''}`;
}
export function planSheet() {
  const p = state.plan;
  return `<h2>🏅 Tu plan de 10 km</h2><p class="small muted" style="margin:2px 0 12px">El plan cuenta las semanas hacia atrás desde la carrera.</p>${planForm(p)}`;
}
function planForm(p, submit = 'Guardar') {
  return `<form id="formPlan">
  <div class="fields2"><label class="field"><span>🏅 Media maratón</span><input name="media" type="date" value="${p.media || PL.halfDate()}" required></label><label class="field"><span>🏃 10 km (prueba)</span><input name="carrera" type="date" value="${p.carrera}" required></label></div>
  <label class="field"><span>Nombre de la media</span><input name="nombreMedia" value="${esc(p.nombreMedia || '')}" placeholder="Media maratón…"></label>
  <label class="field"><span>Nombre de los 10 km (opcional)</span><input name="nombreCarrera" value="${esc(p.nombreCarrera || '')}" placeholder="Carrera popular…"></label>
  <div class="fields2"><label class="field"><span>Hora de entrenar</span><input name="hora" type="time" value="${p.hora}"></label><label class="field"><span>Empezaste el plan</span><input name="inicio" type="date" value="${p.inicio}"></label></div>
  <p class="tiny muted" style="margin:-4px 2px 10px">El plan pone 9 semanas hasta los 10 km y 9 más hasta la media. Si las fechas no encajan justo, añade semanas puente o empieza más adelante.</p>
  <button class="btn primary block" type="submit">${submit}</button></form>`;
}
export function novedades3Sheet() {
  return `<h2>Versión 3: a por la media 🏅</h2><p class="small muted" style="margin:2px 0 10px">Tu meta ya no son solo los 10 km.</p>
  <div class="list">
    <div class="item"><div class="emoji">🗓️</div><div class="body"><div class="title">Plan de 18 semanas</div><div class="meta">9 hasta los 10 km (tu prueba intermedia) y 9 más hasta la media, con tiradas que llegan a 2 h 30′.</div></div></div>
    <div class="item"><div class="emoji">🦵</div><div class="body"><div class="title">Fuerza del corredor</div><div class="meta">En la fase 2, el WOD del viernes pasa a fuerza de piernas y core, para llegar fresco al domingo.</div></div></div>
    <div class="item"><div class="emoji">🏅</div><div class="body"><div class="title">Camino a la media</div><div class="meta">Hitos de 5, 10, 15, 18 y 21 km, como los de skate y surf, y tus km de la semana, el mes y el año.</div></div></div>
    <div class="item"><div class="emoji">💧</div><div class="body"><div class="title">Bebe en las tiradas largas</div><div class="meta">El modo entreno te lo recuerda cada 40 minutos.</div></div></div>
  </div>
  <p class="small" style="margin:6px 0 12px">He puesto la <b>Media Maratón Ciudad de Chiclana (11 de abril)</b>. Cámbiala si prefieres otra.</p>
  ${planForm({ ...state.plan, media: PL.halfDate(), nombreMedia: state.plan.nombreMedia || 'Media Maratón Ciudad de Chiclana' }, 'A por la media 🚀')}`;
}
export function novedadesSheet() {
  const p = state.profile;
  return `<h2>Hábitos Saludables 2 🏃</h2><p class="small muted" style="margin:2px 0 10px">Prioridad: el deporte. Esto es lo nuevo:</p>
  <div class="list">
    <div class="item"><div class="emoji">🏅</div><div class="body"><div class="title">Plan de 18 semanas: 10 km y media maratón</div><div class="meta">Carrera y caminata 3 días, 2 sesiones de fuerza con tu material y 20′ de core. Hitos de 5 a 21 km.</div></div></div>
    <div class="item"><div class="emoji">▶️</div><div class="body"><div class="title">Modo entreno</div><div class="meta">Te guía paso a paso con voz y vibración. La pantalla no se apaga y ya no vuelve al menú anterior.</div></div></div>
    <div class="item"><div class="emoji">📝</div><div class="body"><div class="title">Diario de comidas</div><div class="meta">Escribe lo que comes como lo dirías y calcula calorías y proteína al momento.</div></div></div>
    <div class="item"><div class="emoji">🆘</div><div class="body"><div class="title">Rescate</div><div class="meta">Si pasan 2 días sin entrenar, te aviso con una sesión de 15 minutos.</div></div></div>
  </div>
  <p class="small" style="margin:4px 0 12px">🔥 Tus calorías pasan a <b>${fInt(p.kcal)} kcal</b> (+100 los días de entreno y +250 el de la tirada larga), porque ahora entrenas 5 días.</p>
  ${planForm({ ...state.plan, media: PL.halfDate(), nombreMedia: state.plan.nombreMedia || 'Media Maratón Ciudad de Chiclana' }, 'Empezar el plan 🚀')}`;
}

// ═════════════ HÁBITOS ═════════════
export function habitos() {
  const d = dayOf('habitos');
  const pct = L.dayHabitPct(d);
  const hv = peekDay(d).habitos || {};
  const wkSt = L.weekStudyMinutes(d);
  const running = state.estudio.inicio;
  const rows = D.habits.map(h => {
    const met = L.habitMet(h, d), sk = L.streak(h, d);
    const v = L.habitValue(h, d);
    let ctl = '';
    if (h.tipo === 'contador') ctl = `<button class="round-btn" data-act="inc" data-h="${h.id}" data-n="-1" data-d="${d}">−</button><span class="count">${v || 0}/${h.meta}</span><button class="round-btn primary" data-act="inc" data-h="${h.id}" data-n="1" data-d="${d}">+</button>`;
    else if (h.tipo === 'check') ctl = `<button class="check ${v === true ? 'on' : ''}" data-act="toggleH" data-h="${h.id}" data-d="${d}">${v === true ? '✓' : ''}</button>`;
    else if (h.id === 'lectura') ctl = `<button class="round-btn" data-act="inc" data-h="lectura" data-n="-5" data-d="${d}">−</button><span class="count">${v || 0}</span><button class="round-btn primary" data-act="inc" data-h="lectura" data-n="5" data-d="${d}">+5</button>`;
    else if (h.id === 'pasos') ctl = `<button class="btn small" data-act="pasos" data-d="${d}">${v != null ? fInt(v) : 'Anotar'}</button>`;
    else if (h.id === 'sueno') ctl = `<button class="btn small" data-act="sueno" data-d="${d}">${v != null ? fHours(v * 60) : 'Anotar'}</button>`;
    else if (h.id === 'estudio') ctl = `<button class="btn small ${running ? 'gold' : 'primary'}" data-act="estudio">${running ? '⏹ Parar' : '▶ Estudiar'}</button>`;
    else if (h.id === 'picoteo') ctl = `<span class="tag ${met ? 'good' : v ? 'bad' : ''}">${v ? `${v} picoteo${v > 1 ? 's' : ''}` : d in state.days ? 'Cero ✓' : '—'}</span>`;
    else if (h.id === 'pesaje') ctl = `<span class="tag ${met ? 'good' : ''}">${met ? 'Hecho ✓' : 'Pendiente'}</span>`;
    const meta = h.id === 'estudio' ? `${fHoursDec(wkSt)} de 10 h esta semana${running ? ` · en marcha desde las ${hm(new Date(running))}` : ''}` : h.texto;
    return `<div class="habit"><div class="emoji">${h.emoji}</div><div class="body"><div class="title">${esc(h.nombre)} ${met ? '<span style="color:var(--good)">✓</span>' : ''}</div><div class="meta">${esc(meta)}</div>${sk ? `<div class="streak">🔥 ${sk} día${sk > 1 ? 's' : ''} seguidos</div>` : ''}</div><div class="ctl">${ctl}</div></div>`;
  }).join('');
  return `<h1 class="page-title">Hábitos ✅</h1><p class="page-sub">Pequeñas victorias diarias que suman.</p>
  ${dayNav('habitos')}
  <div class="card"><div class="row"><div class="ring" style="--p:${pct}"><span class="num">${pct}%</span></div><div style="flex:1"><div class="eyebrow">Cumplimiento del día</div><div style="font-family:var(--serif);font-size:19px;font-weight:600">${pct >= 80 ? 'Día redondo 🌟' : pct >= 50 ? 'Vas bien, sigue 💪' : 'Cada hábito cuenta ✨'}</div><div class="small muted">Semana: ${L.weekHabitPct(d)} % · Estudio ${fHoursDec(wkSt)} / 10 h</div></div></div>${bar(wkSt / 6, 'gold')}</div>
  <div class="list">${rows}</div>
  <button class="btn block" data-act="estudioManual" data-d="${d}">📚 Añadir tiempo de estudio a mano</button>`;
}
export function suenoSheet(d) {
  const s = peekDay(d).sueno || {};
  return `<h2>😴 Sueño</h2><p class="small muted" style="margin:2px 0 12px">La noche que termina el ${fDateShort(d)}.</p>
  <form id="formSueno" data-d="${d}"><div class="fields2"><label class="field"><span>Me acosté</span><input name="acostar" type="time" value="${s.acostar || state.profile.dormir}"></label><label class="field"><span>Me levanté</span><input name="levantar" type="time" value="${s.levantar || state.profile.despertar}"></label></div>
  <div class="field"><span>Calidad</span><div class="btn-row">${[1, 2, 3, 4, 5].map(n => `<label class="chip ${s.calidad === n ? 'on' : ''}"><input type="radio" name="calidad" value="${n}" ${s.calidad === n ? 'checked' : ''} hidden>${'★'.repeat(n)}</label>`).join('')}</div></div>
  <button class="btn primary block" type="submit">Guardar</button></form>`;
}
export function estudioSheet(d) {
  return `<h2>📚 Tiempo de estudio</h2><form id="formEstudio" data-d="${d}"><div class="btn-row" style="margin:8px 0 12px">${[15, 30, 45, 60, 90, 120].map(m => `<button type="button" class="chip" data-act="setVal" data-target="minEstudio" data-v="${m}">${m}′</button>`).join('')}</div>
  <label class="field"><span>Minutos</span><input id="minEstudio" name="min" type="number" inputmode="numeric" value="60" min="5" max="600"></label>
  <label class="field"><span>Asignatura o tema (opcional)</span><input name="tema" placeholder="Derecho Civil III…"></label>
  <button class="btn primary block" type="submit">Guardar</button></form>`;
}
export function pasosSheet(d) {
  const v = (peekDay(d).habitos || {}).pasos;
  return `<h2>👣 Pasos</h2><p class="small muted">${isNative() && state.hc.conectado ? 'Se leen solos de Samsung Health a través de Health Connect. Puedes corregirlos aquí.' : 'Anótalos desde Samsung Health o conecta Health Connect en Ajustes.'}</p>
  <form id="formPasos" data-d="${d}"><label class="field"><span>Pasos del día</span><input name="pasos" type="number" inputmode="numeric" value="${v ?? ''}"></label><button class="btn primary block" type="submit">Guardar</button></form>`;
}

// ═════════════ PROGRESO ═════════════
export function progreso() {
  return `<h1 class="page-title">Progreso 📈</h1><p class="page-sub">Cada punto es un día. Lo que importa es la dirección.</p>
  ${seg('progreso', [['peso', 'Peso'], ['composicion', 'Composición'], ['logros', 'Logros'], ['historial', 'Historial']])}
  ${({ peso: progPeso, composicion: progComp, logros: progLogros, historial: progHist })[ui.tabs.progreso]()}`;
}
function progPeso() {
  const w = L.weighIns().map(x => ({ date: x.date, v: x.peso }));
  const sw = L.startWeight(), cw = L.currentWeight(), gw = L.goalWeight();
  const tr = L.trendPerWeek(14);
  const lw = L.lastMetric('peso'), li = L.lastMetric('imc');
  const imcNow = li && lw && li.date === lw.date ? li.v : L.bmi(cw);
  const refs = [{ v: gw, label: `Meta ${fNum(gw, 0)}` }, { v: 100, label: '🛹 100' }, { v: 90, label: '🏄 90' }].filter(r => w.length && r.v >= Math.min(...w.map(p => p.v)) - 3);
  let eta = '';
  if (tr && tr < -0.1 && cw > gw) { const weeks = (cw - gw) / Math.abs(tr); eta = fDateShort(addDays(today(), Math.round(weeks * 7))); }
  return `<div class="card">${lineChart({ series: [{ name: 'Peso', color: 'var(--s-weight)', points: w }], refs, unit: ' kg', height: 220 })}</div>
  <div class="grid2">
    <div class="kpi"><div class="label">Perdido</div><div class="value num">${fNum(sw && cw ? sw - cw : 0)}<small>kg</small></div><div class="sub">desde ${fNum(sw)} kg</div></div>
    <div class="kpi"><div class="label">Ritmo (2 semanas)</div><div class="value num">${tr == null ? '—' : fSigned(tr)}<small>kg/sem</small></div><div class="sub">Sano: −0,5 a −1</div></div>
    <div class="kpi"><div class="label">IMC</div><div class="value num">${fNum(imcNow)}</div><div class="sub">${imcNow >= 30 ? 'Obesidad' : imcNow >= 25 ? 'Sobrepeso' : 'Normal'}</div></div>
    <div class="kpi"><div class="label">Meta estimada</div><div class="value num" style="font-size:18px">${eta || '—'}</div><div class="sub">${eta ? 'al ritmo actual' : 'faltan datos'}</div></div>
  </div>`;
}
function progComp() {
  const days = Object.keys(state.days).sort();
  const fat = days.filter(d => state.days[d].peso && state.days[d].grasa).map(d => ({ date: d, v: L.fatKg(d) }));
  const mus = L.metricSeries('musculo').map(x => ({ date: x.date, v: x.v }));
  const vis = L.metricSeries('visceral').map(x => ({ date: x.date, v: x.v }));
  const ficha = [['agua', 'Agua', '%', 1], ['proteina', 'Proteína', '%', 1], ['osea', 'Masa ósea', 'kg', 2], ['bmr', 'Metabolismo basal', 'kcal', 0], ['puntuacion', 'Puntuación corporal', '', 0], ['imc', 'IMC', '', 1]];
  return `<div class="card"><h3>Grasa y músculo</h3><p class="small muted" style="margin:0 0 6px">En kilos. La grasa debe bajar y el músculo mantenerse: así sabes que lo que pierdes es grasa.</p>
  <div class="row between" style="margin-top:8px"><div class="eyebrow" style="color:var(--s-fat)">🔥 Grasa (kg)</div><span class="small num">${fat.length ? fNum(fat[fat.length - 1].v) + ' kg' : ''}</span></div>
  ${lineChart({ series: [{ name: 'Grasa', color: 'var(--s-fat)', points: fat }], unit: ' kg', height: 150, yPad: 0.8 })}
  <div class="row between" style="margin-top:12px"><div class="eyebrow" style="color:var(--s-muscle)">💪 Músculo (kg)</div><span class="small num">${mus.length ? fNum(mus[mus.length - 1].v) + ' kg' : ''}</span></div>
  ${lineChart({ series: [{ name: 'Músculo', color: 'var(--s-muscle)', points: mus }], unit: ' kg', height: 150, yPad: 0.8 })}</div>
  <div class="card"><h3>Grasa visceral</h3><p class="small muted" style="margin:0 0 6px">Rangos aproximados de Zepp Life: hasta 9 normal, 10–14 alto, 15 o más muy alto.</p>
  ${lineChart({ series: [{ name: 'Grasa visceral', color: 'var(--s-weight)', points: vis }], bands: [{ from: 0, to: 9.5, label: 'Normal', tone: 'good' }, { from: 9.5, to: 14.5, label: 'Alto', tone: 'warn' }, { from: 14.5, to: 60, label: 'Muy alto', tone: 'bad' }], height: 180, dec: 0, yPad: 1.5 })}</div>
  <div class="section-title"><h2>Ficha de la báscula</h2></div>
  <div class="table-wrap"><table><thead><tr><th>Dato</th><th class="n">Inicio</th><th class="n">Último</th><th class="n">Cambio</th></tr></thead><tbody>
  ${ficha.map(([k, n, u, dec]) => { const s = L.metricSeries(k); const a = s[0]?.v, b = s[s.length - 1]?.v; return `<tr><td>${n}</td><td class="n">${a != null ? fNum(a, dec) + (u ? ' ' + u : '') : '—'}</td><td class="n">${b != null ? fNum(b, dec) + (u ? ' ' + u : '') : '—'}</td><td class="n">${a != null && b != null ? fSigned(b - a, dec) : '—'}</td></tr>`; }).join('')}
  </tbody></table></div>`;
}
function progLogros() {
  const got = L.BADGES.filter(b => state.logros[b.id]).length;
  return `<p class="small muted" style="margin:0 2px 12px">${got} de ${L.BADGES.length} logros conseguidos. 🏆</p>
  <div class="badges">${L.BADGES.map(b => `<div class="badge ${state.logros[b.id] ? 'on' : ''}"><div class="e">${b.e}</div><div class="n">${esc(b.n)}</div><div class="d">${state.logros[b.id] ? fDateShort(state.logros[b.id]) : '—'}</div></div>`).join('')}</div>`;
}
function progHist() {
  const days = Object.keys(state.days).sort().reverse().filter(d => state.days[d].peso || state.days[d].grasa);
  return `<div class="btn-row" style="margin-bottom:12px"><button class="btn small" data-act="bascula">＋ Añadir medición</button><button class="btn small" data-act="exportar">💾 Copia de seguridad</button></div>
  ${days.length ? `<div class="table-wrap"><table><thead><tr><th>Fecha</th><th class="n">Peso</th><th class="n">Grasa</th><th class="n">Músc.</th><th class="n">Visc.</th></tr></thead><tbody>${days.map(d => { const x = state.days[d]; return `<tr data-act="bascula" data-d="${d}" style="cursor:pointer"><td>${fDateShort(d)}${x.fuentePeso === 'hc' ? ' <span class="tiny muted">HC</span>' : x.fuentePeso === 'ocr' ? ' <span class="tiny muted">📷</span>' : ''}</td><td class="n">${fNum(x.peso)}</td><td class="n">${x.grasa != null ? fNum(x.grasa) + ' %' : '—'}</td><td class="n">${fNum(x.musculo)}</td><td class="n">${fInt(x.visceral)}</td></tr>`; }).join('')}</tbody></table></div>` : `<div class="card flat empty"><span class="e">⚖️</span>Aún no hay mediciones.</div>`}`;
}

// ═════════════ HOJAS COMUNES ═════════════
export function quickSheet() {
  const q = [['irDiario', '📝', 'Anotar comida'], ['verEntreno', '🏃', 'Entreno de hoy'], ['bascula', '⚖️', 'Báscula'], ['ocr', '📷', 'Leer captura'], ['picoteo', '🆘', 'Ganas de picar'], ['extra', '🏋️', 'Otra actividad'], ['estudioManual', '📚', 'Estudio'], ['sueno', '😴', 'Sueño'], ['incAgua', '💧', '+1 vaso de agua']];
  return `<h2>Registrar</h2><div class="quick-grid">${q.map(([a, e, n]) => `<button class="quick" data-act="${a}"><span class="e">${e}</span>${n}</button>`).join('')}</div>`;
}
export function basculaSheet(d, v = {}, aviso = '') {
  const x = { ...peekDay(d), ...v };
  const f = (k, n, u, mode = 'decimal') => `<label class="field"><span>${n}${u ? ` (${u})` : ''}</span><input name="${k}" type="text" inputmode="${mode}" value="${x[k] != null ? String(x[k]).replace('.', ',') : ''}"></label>`;
  return `<h2>⚖️ Báscula</h2><p class="small muted" style="margin:2px 0 12px">${v.peso ? 'Revisa los datos leídos de la captura y guarda.' : 'Peso en ayunas, por la mañana, después de ir al baño.'}</p>
  ${aviso ? `<div class="note" style="margin:0 0 12px">${aviso}</div>` : ''}
  <form id="formBascula"><label class="field"><span>Fecha</span><input name="fecha" type="date" value="${d}"></label>
  <div class="fields2">${f('peso', 'Peso', 'kg')}${f('grasa', 'Grasa corporal', '%')}</div>
  <div class="fields2">${f('musculo', 'Músculo', 'kg')}${f('visceral', 'Grasa visceral', '', 'numeric')}</div>
  <div class="fields2">${f('agua', 'Agua', '%')}${f('proteina', 'Proteína', '%')}</div>
  <div class="fields2">${f('osea', 'Masa ósea', 'kg')}${f('bmr', 'Metabolismo basal', 'kcal', 'numeric')}</div>
  <div class="fields2">${f('puntuacion', 'Puntuación corporal', '', 'numeric')}${f('imc', 'IMC', '')}</div>
  <input type="hidden" name="fuente" value="${v.peso ? 'ocr' : 'manual'}">
  <button class="btn primary block" type="submit">Guardar</button>
  ${peekDay(d).peso ? `<button class="btn ghost block" type="button" data-act="borrarMedicion" data-d="${d}" style="margin-top:6px;color:var(--bad)">Borrar medición de este día</button>` : ''}</form>`;
}
export function picoteoSheet(step = 1, motivo = '') {
  if (step === 1) return `<h2>🆘 Tengo ganas de picar</h2><p class="small muted" style="margin:2px 0 12px">Antes de nada: ¿qué lo provoca?</p>
    <div class="btn-row">${['Hambre', 'Aburrimiento', 'Estrés', 'Cansancio', 'Costumbre', 'Ansiedad'].map(m => `<button class="chip" data-act="picoteoMotivo" data-v="${m}">${m}</button>`).join('')}</div>`;
  const hambre = motivo === 'Hambre';
  return `<h2>${hambre ? '🍎 Hambre de verdad' : '⏳ Espera 10 minutos'}</h2>
  <p class="small" style="margin:6px 0 12px">${hambre ? 'Si es hambre real, come algo del plan. Estas opciones encajan:' : `Las ganas por ${esc(motivo.toLowerCase())} suelen pasar en 10 minutos. Bebe un vaso de agua o una infusión, levántate y cambia de actividad.`}</p>
  ${!hambre ? `<div class="card flat" style="text-align:center"><div class="timer num" id="picTimer">10:00</div><div class="tiny muted">El reloj corre aunque cierres esta hoja</div></div>` : ''}
  <div class="list">${D.picoteoOk.map(x => `<div class="shop-item"><span class="name">✅ ${esc(x)}</span></div>`).join('')}</div>
  <div class="btn-row"><button class="btn primary" data-act="picoteoFin" data-v="${esc(motivo)}" data-c="0">💪 Se me pasó</button><button class="btn" data-act="picoteoFin" data-v="${esc(motivo)}" data-c="1">${hambre ? '🍎 Comí algo del plan' : '🍪 He picado'}</button></div>`;
}
export function informeSheet() {
  const r = L.weeklyReport();
  const row = (e, n, v) => `<div class="item"><div class="emoji">${e}</div><div class="body"><div class="title">${n}</div></div><div class="num" style="font-weight:600">${v}</div></div>`;
  return `<h2>📋 Informe semanal</h2><p class="small muted" style="margin:2px 0 12px">Del ${fDateShort(r.start)} al ${fDateShort(r.end)}.</p>
  <div class="list">
  ${row('⚖️', 'Peso (primer y último pesaje)', r.pesoIni ? `${fNum(r.pesoIni)} → ${fNum(r.pesoFin)} kg` : '—')}
  ${row('📉', 'Media de la semana frente a la anterior', r.mediaPeso && r.mediaPrev ? fSigned(r.mediaPeso - r.mediaPrev) + ' kg' : '—')}
  ${row('🏃', 'Sesiones clave del plan', `${r.clave.done}/${r.clave.total}`)}
  ${row('⏱️', 'Ejercicio', fHours(r.ex) + (r.km ? ` · ${fNum(r.km)} km` : ''))}
  ${row('📝', 'Días con el diario de comidas', `${r.diarioDias}/7`)}
  ${row('🔥', 'Media anotada', r.kcalMedia ? `${fInt(r.kcalMedia)} kcal · ${fInt(r.protMedia)} g prot.` : '—')}
  ${row('🚫', 'Picoteos', `${r.picoteosComidos} de ${r.picoteos} ganas`)}
  ${row('📚', 'Estudio', fHours(r.est))}
  ${row('📖', 'Lectura', `${r.pag} págs`)}
  ${row('😴', 'Sueño medio', r.sueno ? fHours(r.sueno * 60) : '—')}
  ${row('✅', 'Hábitos', `${r.hab} %`)}
  </div>
  ${r.dolor?.length ? `<div class="note" style="margin-bottom:10px">⚠️ Has anotado dolor en: ${esc(r.dolor.join(', '))}. Si se repite en el mismo sitio, baja el ritmo y consúltalo.</div>` : ''}
  ${r.topMotivo ? `<p class="small">🔎 Tus ganas de picar suelen llegar hacia las <b>${r.topHora}</b>, sobre todo por <b>${esc(r.topMotivo.toLowerCase())}</b>.</p>` : ''}
  <div class="card ${r.consejo.tipo === 'mantener' ? '' : 'accent'}"><div class="eyebrow">Calorías</div><p style="margin:6px 0 10px">${esc(r.consejo.texto)}</p>${r.consejo.kcal !== state.profile.kcal ? `<button class="btn small" data-act="aplicarKcal" data-v="${r.consejo.kcal}" style="background:var(--surface);color:var(--ink)">Aplicar ${r.consejo.kcal} kcal</button>` : ''}</div>
  ${r.foco ? `<div class="card"><div class="eyebrow">Objetivo para la próxima semana</div><p style="margin:6px 0 0">🎯 Mejorar ${esc(r.foco)}.</p></div>` : ''}
  <button class="btn block" data-act="copiarResumen">📤 Copiar resumen para Claude</button>`;
}

// ═════════════ AJUSTES ═════════════
export function ajustes(hcStatus = '') {
  const p = state.profile, r = p.recordatorios;
  const sw = (k, n) => `<div class="item"><div class="body"><div class="title" style="font-weight:500">${n}</div></div><label class="switch"><input type="checkbox" data-change="recordatorio" data-k="${k}" ${r[k] ? 'checked' : ''}><span></span></label></div>`;
  return `<h1 class="page-title">Ajustes ⚙️</h1><p class="page-sub">Tu perfil, objetivos, recordatorios y datos.</p>
  <form id="formPerfil" class="card"><div class="eyebrow">Perfil y objetivos</div>
    <label class="field" style="margin-top:10px"><span>Nombre</span><input name="nombre" value="${esc(p.nombre)}"></label>
    <div class="fields3"><label class="field"><span>Edad</span><input name="edad" type="number" value="${p.edad ?? ''}"></label><label class="field"><span>Altura</span><input name="altura" type="number" value="${p.altura ?? ''}"></label><label class="field"><span>Sexo</span><select name="sexo"><option value="h" ${p.sexo === 'h' ? 'selected' : ''}>H</option><option value="m" ${p.sexo === 'm' ? 'selected' : ''}>M</option></select></label></div>
    <div class="fields2"><label class="field"><span>Peso de partida (kg)</span><input name="pesoInicial" inputmode="decimal" value="${p.pesoInicial ?? ''}"></label><label class="field"><span>Objetivo (kg)</span><input name="objetivo" inputmode="decimal" value="${p.objetivo ?? ''}"></label></div>
    <div class="fields2"><label class="field"><span>Calorías al día</span><input name="kcal" type="number" value="${p.kcal}"></label><label class="field"><span>Proteína (g)</span><input name="proteina" type="number" value="${p.proteina}"></label></div>
    <label class="field"><span>Fecha de inicio</span><input name="inicio" type="date" value="${p.inicio}"></label>
    <div class="eyebrow" style="margin:6px 0 10px">Horarios</div>
    <div class="fields3">${SLOTS.map(s => `<label class="field"><span>${s.nombre}</span><input name="h_${s.id}" type="time" value="${p.horarios[s.id]}"></label>`).join('')}<label class="field"><span>Acostarte</span><input name="dormir" type="time" value="${p.dormir}"></label></div>
    <label class="field"><span>Levantarte</span><input name="despertar" type="time" value="${p.despertar}"></label>
    <div class="btn-row"><button class="btn primary" type="submit">Guardar</button><button class="btn" type="button" data-act="sugerirKcal">Recalcular calorías</button></div>
  </form>

  <div class="section-title"><h2>🏅 Plan de 10 km</h2></div>
  <div class="card">${planForm(state.plan)}</div>

  <div class="section-title"><h2>🔔 Recordatorios</h2></div>
  <div class="list">${sw('entreno', '🏃 Entreno del día (a tu hora de entrenar)')}${sw('rescate', '🆘 Rescate si llevas 2 días sin entrenar')}${sw('pesaje', '⚖️ Pesarte al levantarte')}${sw('comidas', '🍽️ Horas de las comidas')}${sw('pausas', '🧍 Pausas activas (lunes a viernes)')}${sw('agua', '💧 Agua')}${sw('picoteo', '🚫 Hora típica de picoteo')}${sw('dormir', '📵 Media hora antes de dormir')}${sw('semanal', '📋 Informe del viernes y compra del sábado')}</div>
  <button class="btn block primary" data-act="programar">Activar recordatorios</button>

  <div class="section-title"><h2>❤️ Health Connect</h2></div>
  <div class="card"><p class="small" style="margin:0 0 10px">Lee el peso, la grasa y el metabolismo basal que Zepp Life guarda en Health Connect, y los pasos de Samsung Health.</p>
  <p class="small muted" style="margin:0 0 10px">${esc(hcStatus || (state.hc.conectado ? `Conectado${state.hc.ultima ? ` · última lectura ${fDateShort(state.hc.ultima.slice(0, 10))} a las ${state.hc.ultima.slice(11, 16)}` : ''}` : 'Sin conectar'))}</p>
  <div class="btn-row"><button class="btn small primary" data-act="hcConectar">${state.hc.conectado ? 'Revisar permisos' : 'Conectar'}</button><button class="btn small" data-act="hcSync">Sincronizar ahora</button><button class="btn small" data-act="hcAjustes">Abrir Health Connect</button></div></div>

  <div class="section-title"><h2>🤖 Asesor con Claude</h2></div>
  <div class="card"><p class="small" style="margin:0 0 10px">Cada viernes Claude puede leer tu resumen y dejarte el menú de la semana siguiente. Mientras no esté el buzón configurado, puedes copiar el resumen y pegar aquí el menú que te dé Claude.</p>
  <label class="field"><span>Dirección del buzón (Apps Script)</span><input id="buzonUrl" value="${esc(p.buzonUrl)}" placeholder="https://script.google.com/macros/s/…/exec"></label>
  <div class="btn-row"><button class="btn small primary" data-act="buzonGuardar">Guardar y sincronizar</button><button class="btn small" data-act="copiarResumen">📤 Copiar resumen</button><button class="btn small" data-act="pegarMenu">📥 Pegar menú</button></div></div>

  <div class="section-title"><h2>💾 Tus datos</h2></div>
  <div class="card"><p class="small" style="margin:0 0 10px">Todo se guarda en este móvil. Haz una copia de vez en cuando por si cambias de teléfono.</p>
  <div class="btn-row"><button class="btn small" data-act="exportar">Exportar copia</button><button class="btn small" data-act="importar">Importar copia</button></div>
  <div class="field" style="margin-top:12px"><span>Tema</span><div class="btn-row">${[['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Oscuro']].map(([v, l]) => `<button class="chip ${p.tema === v ? 'on' : ''}" data-act="tema" data-v="${v}">${l}</button>`).join('')}</div></div>
  <button class="btn ghost" data-act="borrarTodo" style="color:var(--bad);padding-left:0">Borrar todos los datos</button></div>
  <p class="tiny muted" style="text-align:center;margin:18px 0 4px">Hábitos Saludables · versión 2</p>`;
}
export function pegarMenuSheet() {
  return `<h2>📥 Menú de Claude</h2><p class="small muted" style="margin:2px 0 12px">Pega el JSON que te ha dado Claude con el menú de la semana.</p>
  <form id="formMenu"><label class="field"><span>Menú (JSON)</span><textarea name="json" placeholder='{"semana":"2026-10-24","dias":[...],"recetas":[...]}'></textarea></label><button class="btn primary block" type="submit">Cargar menú</button></form>`;
}
export function lecturaSheet(d) {
  const v = (peekDay(d).habitos || {}).lectura || 0;
  return `<h2>📖 Lectura</h2><form id="formLectura" data-d="${d}"><label class="field"><span>Páginas leídas hoy</span><input name="paginas" type="number" inputmode="numeric" value="${v}"></label>
  <label class="field"><span>Libro (opcional)</span><input name="libro" value="${esc(state.profile.libro || '')}"></label><button class="btn primary block" type="submit">Guardar</button></form>`;
}
