// Modo entreno: pantalla completa que guía la sesión paso a paso.
// El tiempo se calcula con el reloj real (inicio + pausas), así que aguanta que
// Android congele la app o la cierre: al volver, se pone al día solo. Con el
// móvil bloqueado, los cambios de intervalo llegan como avisos con sonido.
import { state, save } from './store.js';
import * as N from './native.js';
import { buildSteps, durShort, move } from './plan.js';
import { esc, today, hm } from './util.js';

const $ = (s) => document.querySelector(s);
let A = null;            // entreno activo (también en state.entreno.activo)
let tickI = null, audioCtx = null, shown = -1, lastBeep = -1, bgScheduled = false;
let hooks = { finish: () => {}, change: () => {} };

export function setup(h) { hooks = { ...hooks, ...h }; }
export const active = () => A;
export const isOpen = () => !$('#player').hidden;

const now = () => Date.now();
const fmt = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, '0')}`; };
const fmtCeil = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, '0')}`; };
function stepElapsed() { return (A.pausedAt || now()) - A.stepStart - A.pausedStep; }
function totalElapsed() { return (A.pausedAt || now()) - A.t0 - A.pausedTotal; }
const limitOf = (s) => (s?.seg ? s.seg * 1000 : s?.crono ? s.cap * 1000 : null);

// ───────── Empezar, reanudar y terminar ─────────
export function start(ses) {
  if (A) { open(); return; }
  const steps = buildSteps(ses);
  if (!steps.length) return;
  const t = now();
  A = {
    key: ses.key || null, fecha: today(), plan: ses.fecha || today(),
    ses: { tipo: ses.tipo, id: ses.id, nombre: ses.nombre, emoji: ses.emoji, slot: ses.slot || 'extra', clave: !!ses.clave, minima: !!ses.minima, sub: ses.sub || '', min: ses.min, kmEst: ses.kmEst || null, distancia: ses.distancia || null },
    steps, i: 0, t0: t, stepStart: t, pausedAt: null, pausedStep: 0, pausedTotal: 0, rondas: 0, resultado: '', voz: state.entreno?.voz !== false,
  };
  persist();
  ensureAudio();
  shown = -1;
  open();
  N.keepAwake(true);
}
export function restore() {
  const a = state.entreno?.activo;
  if (!a) return false;
  if (now() - a.t0 > 5 * 3600 * 1000) { state.entreno.activo = null; save(); return false; }
  A = a; shown = -1;
  catchUp();
  if (!A) return true;
  open();
  N.keepAwake(true);
  return true;
}
function persist() { state.entreno = state.entreno || {}; state.entreno.activo = A; save(); }

function complete(partial = false) {
  if (!A) return;
  const res = {
    key: A.key, fecha: A.fecha, plan: A.plan, ses: A.ses, parcial: partial,
    min: Math.max(1, Math.round(totalElapsed() / 60000)),
    resultado: A.resultado || (A.rondas ? `${A.rondas} rondas` : ''),
    hechos: A.i, total: A.steps.length,
  };
  if (!partial) { say('¡Sesión completada! Enhorabuena.'); N.vibrate(700); beep(660, 0.25); setTimeout(() => beep(990, 0.35), 260); }
  stopTimers();
  A = null; state.entreno.activo = null; save();
  close();
  hooks.finish(res);
  hooks.change();
}
export function discard() { stopTimers(); A = null; if (state.entreno) state.entreno.activo = null; save(); close(); hooks.change(); }
function stopTimers() { clearInterval(tickI); tickI = null; N.keepAwake(false); N.playerNotifCancel(); bgScheduled = false; }

// ───────── Avance ─────────
function advanceAt(t) {
  A.i++;
  if (A.i >= A.steps.length) { complete(false); return; }
  A.stepStart = t; A.pausedStep = 0;
  persist();
}
function catchUp() {
  let guard = 0;
  while (A && !A.pausedAt && guard++ < 500) {
    const s = A.steps[A.i]; const lim = limitOf(s);
    if (lim == null || stepElapsed() < lim) break;
    if (s.crono && !A.resultado) A.resultado = `${fmt(lim)} (límite de tiempo)`;
    if (s.contador && A.rondas) A.resultado = `${A.rondas} rondas`;
    advanceAt(A.stepStart + A.pausedStep + lim);
  }
}

// ───────── Sonido, voz y vibración ─────────
function ensureAudio() { try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume?.(); } catch { audioCtx = null; } }
function beep(freq = 880, dur = 0.12, vol = 0.3) {
  try {
    ensureAudio(); if (!audioCtx) return;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'sine'; o.frequency.value = freq; o.connect(g); g.connect(audioCtx.destination);
    const t = audioCtx.currentTime; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.start(t); o.stop(t + dur + 0.02);
  } catch { /* */ }
}
function say(t) { if (A?.voz !== false && state.entreno?.voz !== false) N.speak(t); }
function announce(s, fresh) {
  if (!fresh) return;
  const run = ['trote', 'vivo'].includes(s.fase), walk = s.fase === 'caminar';
  beep(run ? 990 : 740, 0.22);
  N.vibrate(run ? 600 : 350);
  if (run) setTimeout(() => N.vibrate(300), 750);
  if (s.voz) say(s.voz);
}

// ───────── Pantalla ─────────
function open() {
  const p = $('#player');
  p.hidden = false; document.body.classList.add('pl-on');
  p.innerHTML = `<div class="pl-top"><button class="pl-ic" data-pl="min" aria-label="Minimizar">⌄</button><div class="pl-title">${A.ses.emoji || ''} ${esc(A.ses.nombre)}</div><button class="pl-ic" data-pl="voz" id="plVoz" aria-label="Voz">${A.voz ? '🔊' : '🔇'}</button></div>
    <div class="pl-main"><div class="pl-phase" id="plPhase"></div><div class="pl-time num" id="plTime">0:00</div><div class="pl-sub" id="plSub"></div>
    <div class="pl-items" id="plItems"></div><div class="pl-how" id="plHow" hidden></div></div>
    <div class="pl-foot"><div class="pl-bar"><span id="plBar"></span></div>
    <div class="pl-meta num"><span id="plElapsed">0:00</span><span id="plRemain"></span></div>
    <div class="pl-next" id="plNext"></div>
    <div class="pl-actions" id="plActions"></div>
    <button class="pl-end" data-pl="fin">Terminar sesión</button></div>`;
  shown = -1;
  clearInterval(tickI); tickI = setInterval(tick, 250);
  tick();
}
function close() { const p = $('#player'); p.hidden = true; p.innerHTML = ''; document.body.classList.remove('pl-on'); }
export function minimize() { if (!A) return; const p = $('#player'); p.hidden = true; document.body.classList.remove('pl-on'); hooks.change(); }
export function reopen() { if (A) open(); }

function remainingMs() {
  let r = 0;
  const s = A.steps[A.i]; const lim = limitOf(s);
  r += lim != null ? Math.max(0, lim - stepElapsed()) : 50000;
  for (let j = A.i + 1; j < A.steps.length; j++) { const x = A.steps[j]; r += x.seg ? x.seg * 1000 : x.crono ? x.cap * 750 : 50000; }
  return r;
}
const label = (s) => ({ calentar: 'Calienta', trote: 'Trota', vivo: 'Ritmo vivo', caminar: 'Camina', enfriar: 'Vuelta a la calma', trabajo: 'Trabaja', descanso: 'Descansa', serie: 'Serie', ronda: 'Ronda', amrap: 'AMRAP', emom: 'EMOM', portiempo: 'Por tiempo', estirar: 'Estira' })[s.fase] || '';

function drawStep() {
  const s = A.steps[A.i];
  const p = $('#player');
  p.dataset.fase = s.fase;
  $('#plPhase').textContent = label(s);
  $('#plSub').textContent = [s.fase === 'serie' || s.fase === 'ronda' || s.fase === 'trabajo' || s.fase === 'emom' || s.fase === 'calentar' || s.fase === 'estirar' || s.fase === 'amrap' || s.fase === 'portiempo' ? s.titulo : '', s.sub].filter(Boolean).join(' · ');
  const movs = s.movs || (s.mov ? [s.mov] : []);
  const items = s.items || [];
  $('#plItems').innerHTML = items.length ? items.map((t, k) => `<button class="pl-item" data-pl="how" data-m="${esc(movs[k] || '')}">${esc(t)} <span>ⓘ</span></button>`).join('')
    : s.mov ? `<button class="pl-item" data-pl="how" data-m="${esc(s.mov)}">Cómo se hace <span>ⓘ</span></button>` : '';
  $('#plHow').hidden = true;
  const nx = A.steps[A.i + 1];
  $('#plNext').innerHTML = nx ? `Siguiente: <b>${esc(nx.fase === 'descanso' ? 'Descanso' : label(nx) === 'Trota' || label(nx) === 'Camina' || nx.fase === 'vivo' ? label(nx) : nx.titulo)}</b>${nx.seg ? ` · ${durShort(nx.seg)}` : ''}` : '🏁 Última parte';
  const manual = !s.seg && !s.crono;
  $('#plActions').innerHTML = `${s.contador ? `<button class="pl-btn big gold" data-pl="ronda">+1 ronda <b id="plRondas">${A.rondas}</b></button>` : ''}
    ${manual ? `<button class="pl-btn big" data-pl="hecho">✓ Hecho</button>` : ''}
    ${s.crono ? `<button class="pl-btn big" data-pl="terminado">🏁 Terminado</button>` : ''}
    <div class="pl-row"><button class="pl-btn" data-pl="pausa" id="plPausa">${A.pausedAt ? '▶ Seguir' : '⏸ Pausa'}</button>${!manual ? `<button class="pl-btn" data-pl="saltar">⏭ Saltar</button>` : ''}</div>`;
}

function tick() {
  if (!A) return;
  const before = A.i;
  catchUp();
  if (!A) return;
  const s = A.steps[A.i];
  if (shown !== A.i) {
    const fresh = stepElapsed() < 3500;
    if ($('#plPhase')) drawStep();
    announce(s, fresh && (shown !== -1 || A.i === 0 || before !== A.i));
    shown = A.i; lastBeep = -1;
  }
  if (!$('#plTime')) return;
  const lim = limitOf(s), el = stepElapsed();
  if (s.seg) {
    const left = lim - el;
    $('#plTime').textContent = fmtCeil(left);
    const sec = Math.ceil(left / 1000);
    if (!A.pausedAt && sec <= 3 && sec >= 1 && sec !== lastBeep && s.seg >= 10) { lastBeep = sec; beep(660, 0.08, 0.22); }
  } else if (s.crono) {
    $('#plTime').textContent = fmt(el);
    const sec = Math.ceil((lim - el) / 1000);
    if (sec === 60 && lastBeep !== 60) { lastBeep = 60; say('Queda un minuto.'); }
  } else $('#plTime').textContent = fmt(el);
  $('#plTime').classList.toggle('paused', !!A.pausedAt);
  const tot = totalElapsed(), rem = remainingMs();
  $('#plElapsed').textContent = fmt(tot);
  $('#plRemain').textContent = `quedan ~${Math.max(1, Math.round(rem / 60000))}′`;
  $('#plBar').style.width = `${Math.min(100, tot / (tot + rem) * 100)}%`;
}

// ───────── Botones ─────────
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-pl]'); if (!el || !A) return;
  ev.preventDefault();
  ensureAudio();
  const a = el.dataset.pl;
  if (a === 'min') return minimize();
  if (a === 'voz') { A.voz = !A.voz; state.entreno.voz = A.voz; persist(); el.textContent = A.voz ? '🔊' : '🔇'; return; }
  if (a === 'how') {
    const m = move(el.dataset.m); const box = $('#plHow');
    if (!el.dataset.m || !m.como) return;
    if (!box.hidden && box.dataset.m === el.dataset.m) { box.hidden = true; return; }
    box.dataset.m = el.dataset.m; box.hidden = false;
    box.innerHTML = `<b>${esc(m.n)}</b><br>${esc(m.como)}${m.facil ? `<br><span class="muted">Más fácil: ${esc(m.facil)}</span>` : ''}`;
    return;
  }
  if (a === 'pausa') {
    if (A.pausedAt) { const d = now() - A.pausedAt; A.pausedStep += d; A.pausedTotal += d; A.pausedAt = null; say('Seguimos.'); }
    else { A.pausedAt = now(); say('Pausa.'); N.playerNotifCancel(); }
    persist(); drawStep(); tick(); return;
  }
  if (a === 'saltar' || a === 'hecho') { if (A.pausedAt) { const d = now() - A.pausedAt; A.pausedTotal += d; A.pausedAt = null; } advanceAt(now()); shown = -1; tick(); return; }
  if (a === 'terminado') { A.resultado = fmt(stepElapsed()); if (A.pausedAt) { const d = now() - A.pausedAt; A.pausedTotal += d; A.pausedAt = null; } advanceAt(now()); shown = -1; tick(); return; }
  if (a === 'ronda') { A.rondas++; A.resultado = `${A.rondas} rondas`; persist(); N.vibrate(80); const b = $('#plRondas'); if (b) b.textContent = A.rondas; return; }
  if (a === 'fin') {
    if (!confirm('¿Terminar la sesión ahora? Se guarda el tiempo que llevas.')) return;
    complete(true);
  }
});

// ───────── App en segundo plano / de vuelta ─────────
export function onPause() {
  if (!A || A.pausedAt || bgScheduled) return;
  const list = [];
  let t = A.stepStart + A.pausedStep;
  for (let j = A.i; j < A.steps.length; j++) {
    const s = A.steps[j];
    const lim = limitOf(s); if (lim == null) break;
    t += lim;
    const nx = A.steps[j + 1];
    if (!nx) { list.push({ at: new Date(t), title: '🏁 ¡Sesión completada!', body: 'Abre la app para guardarla.' }); break; }
    list.push({ at: new Date(t), title: notifTitle(nx), body: nx.sub || '' });
    if (!nx.seg) break;
  }
  const fut = list.filter(x => x.at.getTime() > now() + 800);
  if (fut.length) { N.playerNotifSchedule(fut); bgScheduled = true; }
}
export function onResume() {
  if (!A) return;
  if (bgScheduled) { N.playerNotifCancel(); bgScheduled = false; }
  catchUp();
  if (A && isOpen()) { shown = -1; tick(); }
  if (A) N.keepAwake(true);
}
function notifTitle(s) {
  const d = s.seg ? ` · ${durShort(s.seg)}` : '';
  return ({ trote: `🏃 Trota${d}`, vivo: `⚡ Ritmo vivo${d}`, caminar: `🚶 Camina${d}`, enfriar: `🧘 Vuelta a la calma${d}`, calentar: `🚶 Calienta${d}`, descanso: `⏸ Descanso${d}`, trabajo: `🔥 ${s.titulo}${d}`, emom: `⏱️ ${s.titulo}`, estirar: `🧘 ${s.titulo}`, serie: `🏋️ ${s.titulo}`, ronda: `💪 ${s.titulo}`, amrap: `🔁 ${s.titulo}`, portiempo: `🏁 ${s.titulo}` })[s.fase] || s.titulo;
}

// Texto del aviso fijo dentro de la app cuando el reproductor está minimizado
export function bannerHTML() {
  if (!A) return '';
  const s = A.steps[A.i];
  const lim = limitOf(s);
  const t = s.seg ? fmtCeil(lim - stepElapsed()) : fmt(stepElapsed());
  return `<button class="pl-banner" data-act="volverEntreno"><span>${A.ses.emoji || '🏃'} ${esc(A.ses.nombre)}</span><span class="num">${A.pausedAt ? '⏸' : '▶'} ${label(s)} · <b id="plBannerT">${t}</b></span><span>Volver ›</span></button>`;
}
export function hhmm() { return hm(); }
