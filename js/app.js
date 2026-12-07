// =====================================================================
//  Gastos del Hogar · app
// =====================================================================
const CFG = window.APP_CONFIG || {};
const $app = document.getElementById('app');
const $sheet = document.getElementById('sheet');
const $toast = document.getElementById('toast');

// ---------- Categorías ----------
const CAT_GASTO = [
  { id: 'supermercado', nombre: 'Súper', icono: '🛒' },
  { id: 'servicios', nombre: 'Servicios', icono: '💡' },
  { id: 'vivienda', nombre: 'Vivienda', icono: '🏠' },
  { id: 'transporte', nombre: 'Transporte', icono: '🚗' },
  { id: 'salud', nombre: 'Salud', icono: '💊' },
  { id: 'educacion', nombre: 'Educación', icono: '📚' },
  { id: 'salidas', nombre: 'Salidas', icono: '🍽️' },
  { id: 'ropa', nombre: 'Ropa', icono: '👕' },
  { id: 'tarjeta', nombre: 'Tarjeta', icono: '💳' },
  { id: 'familia', nombre: 'Familia', icono: '👨‍👩‍👧' },
  { id: 'mascotas', nombre: 'Mascotas', icono: '🐾' },
  { id: 'otros', nombre: 'Otros', icono: '📦' },
];
const CAT_INGRESO = [
  { id: 'sueldo', nombre: 'Sueldo', icono: '💼' },
  { id: 'extra', nombre: 'Extra', icono: '💰' },
  { id: 'otros_ingresos', nombre: 'Otros', icono: '➕' },
];
const catInfo = (id) => [...CAT_GASTO, ...CAT_INGRESO].find((c) => c.id === id) || { id, nombre: id, icono: '📦' };

// ---------- Utilidades ----------
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0, maximumFractionDigits: 2 });
const money = (n) => nf.format(Number(n) || 0);
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hoy = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const diasEnMes = (y, m) => new Date(y, m + 1, 0).getDate();
const sum = (arr) => arr.reduce((a, x) => a + Number(x.monto || 0), 0);
const parseFecha = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fechaCorta = (s) => { const d = parseFecha(s); return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`; };
const fechaLarga = (s) => parseFecha(s).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
const inicial = (n) => (String(n || '?').trim()[0] || '?').toUpperCase();
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2) + Date.now());

function parseMonto(v) {
  let s = String(v).trim().replace(/[^\d.,]/g, '');
  if (!s) return NaN;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if ((s.match(/\./g) || []).length > 1 || /\.\d{3}$/.test(s)) s = s.replace(/\./g, '');
  return Math.round(Number(s) * 100) / 100;
}
const montoInput = (n) => (Number(n) ? Number(n).toLocaleString('es-AR', { maximumFractionDigits: 2 }) : '');

function msgError(e) {
  const m = (e && (e.message || e.error_description)) || String(e);
  if (/Invalid login credentials/i.test(m)) return 'Email o contraseña incorrectos.';
  if (/already registered|already been registered/i.test(m)) return 'Ese email ya tiene una cuenta. Ingresá.';
  if (/Email not confirmed/i.test(m)) return 'Tenés que confirmar tu email (revisá tu correo).';
  if (/Password should be/i.test(m)) return 'La contraseña debe tener al menos 6 caracteres.';
  if (/Código inválido/i.test(m)) return 'El código no es válido. Revisalo.';
  if (/Ya pertenecés/i.test(m)) return 'Ya pertenecés a un hogar.';
  if (/Failed to fetch|NetworkError|network/i.test(m)) return 'Sin conexión. Revisá internet e intentá de nuevo.';
  return m;
}

// ---------- Íconos ----------
const LOGO = `<svg viewBox="0 0 512 512" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient></defs><rect width="512" height="512" rx="120" fill="url(#lg)"/><rect x="112" y="252" width="72" height="120" rx="18" fill="#fff" opacity=".7"/><rect x="220" y="196" width="72" height="176" rx="18" fill="#fff" opacity=".85"/><rect x="328" y="132" width="72" height="240" rx="18" fill="#fff"/></svg>`;
const I = {
  inicio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  servicios: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  movimientos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/></svg>',
  ajustes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
  mas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
};

// ---------- Estado ----------
const hoyD = hoy();
const state = {
  session: null,
  miembro: null,
  hogar: null,
  miembros: [],
  servicios: [],
  movs: [],
  mes: { y: hoyD.getFullYear(), m: hoyD.getMonth() },
  vista: 'inicio',
  filtro: 'todos',
  authModo: 'login',
  instalar: null,
};
let api = null;
let sb = null;

// =====================================================================
//  Capa de datos: Supabase (nube) o demo (localStorage)
// =====================================================================
function apiSupabase() {
  const ok = (r) => { if (r.error) throw r.error; return r.data; };
  return {
    modo: 'nube',
    async perfil() {
      const data = ok(await sb.from('miembros')
        .select('user_id,nombre,hogar_id,hogares(id,nombre,codigo)')
        .eq('user_id', state.session.user.id).maybeSingle());
      return data ? { miembro: { user_id: data.user_id, nombre: data.nombre }, hogar: data.hogares } : null;
    },
    async cargar(desde, hasta) {
      const [s, mv, mi] = await Promise.all([
        sb.from('servicios').select('*').order('dia_vencimiento').order('nombre'),
        sb.from('movimientos').select('*').gte('fecha', desde).lte('fecha', hasta)
          .order('fecha', { ascending: false }).order('created_at', { ascending: false }),
        sb.from('miembros').select('user_id,nombre').order('created_at'),
      ]);
      return { servicios: ok(s), movs: ok(mv), miembros: ok(mi) };
    },
    async guardarMov(m) {
      const fila = { tipo: m.tipo, monto: m.monto, categoria: m.categoria, nota: m.nota || null, fecha: m.fecha, servicio_id: m.servicio_id || null };
      if (m.id) ok(await sb.from('movimientos').update(fila).eq('id', m.id));
      else ok(await sb.from('movimientos').insert({ ...fila, hogar_id: state.hogar.id }));
    },
    async borrarMov(id) { ok(await sb.from('movimientos').delete().eq('id', id)); },
    async guardarServicio(s) {
      const fila = { nombre: s.nombre, categoria: s.categoria, monto_estimado: s.monto_estimado, dia_vencimiento: s.dia_vencimiento };
      if (s.id) ok(await sb.from('servicios').update(fila).eq('id', s.id));
      else ok(await sb.from('servicios').insert({ ...fila, hogar_id: state.hogar.id }));
    },
    async borrarServicio(id) { ok(await sb.from('servicios').delete().eq('id', id)); },
    async renombrarHogar(nombre) { ok(await sb.from('hogares').update({ nombre }).eq('id', state.hogar.id)); },
    async crearHogar(nombreHogar, nombre) { ok(await sb.rpc('crear_hogar', { p_nombre_hogar: nombreHogar, p_nombre: nombre })); },
    async unirseHogar(codigo, nombre) { ok(await sb.rpc('unirse_hogar', { p_codigo: codigo, p_nombre: nombre })); },
    suscribir(cb) {
      return sb.channel('cambios-hogar')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'movimientos' }, cb)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'servicios' }, cb)
        .subscribe();
    },
    async salir() { await sb.auth.signOut(); },
  };
}

function apiDemo() {
  const KEY = 'gastos-demo-v1';
  const semilla = () => {
    const y = hoyD.getFullYear(), m = hoyD.getMonth(), td = hoyD.getDate();
    const f = (d) => ymd(new Date(y, m, Math.min(d, td)));
    const yo = { user_id: 'u1', nombre: 'Vos' }, pareja = { user_id: 'u2', nombre: 'Tu pareja' };
    const sv = (nombre, categoria, monto_estimado, dia_vencimiento) => ({ id: uuid(), nombre, categoria, monto_estimado, dia_vencimiento, activo: true });
    const servicios = [
      sv('Alquiler', 'vivienda', 450000, 5), sv('Tarjeta de crédito', 'tarjeta', 180000, 7),
      sv('Internet', 'servicios', 28000, 8), sv('Celulares', 'servicios', 32000, 10),
      sv('Luz', 'servicios', 38000, 12), sv('Gas', 'servicios', 22000, 15), sv('Agua', 'servicios', 15000, 20),
    ];
    let n = 0;
    const mv = (tipo, monto, categoria, dia, quien, nota = null, servicio_id = null) => ({
      id: uuid(), tipo, monto, categoria, nota, fecha: f(dia), servicio_id,
      creado_por: quien.user_id, creado_por_nombre: quien.nombre, created_at: new Date(Date.now() - (100 - n++) * 60000).toISOString(),
    });
    const movs = [
      mv('ingreso', 1200000, 'sueldo', 1, yo, 'Sueldo'),
      mv('ingreso', 950000, 'sueldo', 1, pareja, 'Sueldo'),
      mv('gasto', 450000, 'vivienda', 5, yo, 'Alquiler', servicios[0].id),
      mv('gasto', 27500, 'servicios', 3, pareja, 'Internet', servicios[2].id),
      mv('gasto', 85400, 'supermercado', 2, pareja, 'Compra del mes'),
      mv('gasto', 25000, 'transporte', 3, yo, 'Nafta'),
      mv('gasto', 38000, 'salidas', 4, yo, 'Cena con amigos'),
      mv('gasto', 42300, 'supermercado', 5, pareja, 'Verdulería y carnicería'),
      mv('gasto', 18900, 'salud', 4, pareja, 'Farmacia'),
    ];
    return { hogar: { id: 'h1', nombre: 'Casa', codigo: 'DEMO1234' }, miembros: [yo, pareja], servicios, movs };
  };
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch { db = null; }
  if (!db) db = semilla();
  const save = () => localStorage.setItem(KEY, JSON.stringify(db));
  save();
  return {
    modo: 'demo',
    async perfil() { return { miembro: db.miembros[0], hogar: db.hogar }; },
    async cargar(desde, hasta) {
      return {
        servicios: [...db.servicios].sort((a, b) => a.dia_vencimiento - b.dia_vencimiento || a.nombre.localeCompare(b.nombre)),
        movs: db.movs.filter((x) => x.fecha >= desde && x.fecha <= hasta)
          .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.created_at.localeCompare(a.created_at)),
        miembros: db.miembros,
      };
    },
    async guardarMov(m) {
      if (m.id) Object.assign(db.movs.find((x) => x.id === m.id), m);
      else db.movs.push({ ...m, id: uuid(), creado_por: 'u1', creado_por_nombre: 'Vos', created_at: new Date().toISOString() });
      save();
    },
    async borrarMov(id) { db.movs = db.movs.filter((x) => x.id !== id); save(); },
    async guardarServicio(s) {
      if (s.id) Object.assign(db.servicios.find((x) => x.id === s.id), s);
      else db.servicios.push({ ...s, id: uuid(), activo: true });
      save();
    },
    async borrarServicio(id) {
      db.servicios = db.servicios.filter((x) => x.id !== id);
      db.movs.forEach((x) => { if (x.servicio_id === id) x.servicio_id = null; });
      save();
    },
    async renombrarHogar(nombre) { db.hogar.nombre = nombre; save(); },
    suscribir() { return null; },
    async salir() { localStorage.removeItem(KEY); location.reload(); },
  };
}

// =====================================================================
//  Arranque
// =====================================================================
async function init() {
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); state.instalar = e; });

  if (!CFG.SUPABASE_URL || !CFG.SUPABASE_ANON_KEY) {
    api = apiDemo();
    return entrar();
  }
  try {
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
    sb = createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
  } catch (e) {
    return renderFatal('No se pudo cargar la app. Revisá tu conexión a internet y volvé a abrirla.');
  }
  api = apiSupabase();
  const { data } = await sb.auth.getSession();
  state.session = data.session;
  sb.auth.onAuthStateChange((evt, session) => {
    state.session = session;
    if (evt === 'SIGNED_OUT') setTimeout(() => { limpiar(); renderAuth(); }, 0);
  });
  if (!state.session) return renderAuth();
  entrar();
}

async function entrar() {
  try {
    const p = await api.perfil();
    if (!p) return renderOnboarding();
    state.miembro = p.miembro;
    state.hogar = p.hogar;
    await recargar(false);
    if (!state.canal) state.canal = api.suscribir(recargaDiferida);
    render();
  } catch (e) {
    renderFatal(msgError(e));
  }
}

function limpiar() {
  if (state.canal && sb) sb.removeChannel(state.canal);
  Object.assign(state, { canal: null, miembro: null, hogar: null, servicios: [], movs: [], miembros: [], vista: 'inicio' });
}

function rangoMes() {
  const { y, m } = state.mes;
  return { desde: `${y}-${pad(m + 1)}-01`, hasta: `${y}-${pad(m + 1)}-${pad(diasEnMes(y, m))}` };
}

async function recargar(pintar = true) {
  const { desde, hasta } = rangoMes();
  try {
    Object.assign(state, await api.cargar(desde, hasta));
    if (pintar) render();
  } catch (e) {
    toast(msgError(e), 'error');
    if (!pintar) throw e;
  }
}
let tRecarga;
function recargaDiferida() { clearTimeout(tRecarga); tRecarga = setTimeout(() => state.hogar && recargar(), 350); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && state.hogar) recargaDiferida(); });

// =====================================================================
//  Cálculos
// =====================================================================
const ORDEN = { vencido: 0, hoy: 1, proximo: 2, pendiente: 3, pagado: 4 };
function estadosServicios() {
  const { y, m } = state.mes;
  const h = hoy();
  const dm = diasEnMes(y, m);
  return state.servicios.filter((s) => s.activo !== false).map((s) => {
    const pago = state.movs.find((x) => x.servicio_id === s.id && x.tipo === 'gasto');
    const dia = Math.min(s.dia_vencimiento, dm);
    const dias = Math.round((new Date(y, m, dia) - h) / 86400000);
    let estado = 'pendiente';
    if (pago) estado = 'pagado';
    else if (dias < 0) estado = 'vencido';
    else if (dias === 0) estado = 'hoy';
    else if (dias <= 7) estado = 'proximo';
    return { s, pago, dia, dias, estado };
  }).sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado] || a.dia - b.dia);
}

function badge(e) {
  const t = {
    pagado: '✓ Pagado',
    vencido: '⚠ Vencido',
    hoy: '⚠ Vence hoy',
    proximo: e.dias === 1 ? '◷ Mañana' : `◷ En ${e.dias} días`,
    pendiente: `Vence el ${e.dia}`,
  }[e.estado];
  return `<span class="badge ${e.estado}">${t}</span>`;
}

// =====================================================================
//  Render principal
// =====================================================================
function render() {
  const { y, m } = state.mes;
  const esActual = y === hoyD.getFullYear() && m === hoyD.getMonth();
  const v = state.vista;
  const tabs = [['inicio', 'Inicio'], ['servicios', 'Servicios'], ['movimientos', 'Movimientos'], ['ajustes', 'Ajustes']];
  $app.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <div class="brand">
          ${LOGO}
          <div>
            <div class="brand-title">${esc(state.hogar.nombre)}</div>
            <div class="brand-sub">Hola, ${esc(state.miembro.nombre)}</div>
          </div>
          ${api.modo === 'demo' ? '<span class="demo-pill">Demo</span>' : ''}
        </div>
        ${v !== 'ajustes' ? `
        <div class="monthbar">
          <button data-action="mes" data-d="-1" aria-label="Mes anterior">‹</button>
          <button class="month-label" data-action="mes-hoy" style="width:auto;font-size:15px;color:var(--text)">
            ${MESES[m]} ${y}${esActual ? '' : '<small>· volver a hoy</small>'}
          </button>
          <button data-action="mes" data-d="1" aria-label="Mes siguiente">›</button>
        </div>` : ''}
      </header>
      <main class="view">${VISTAS[v]()}</main>
    </div>
    ${v !== 'ajustes' ? `<button class="fab" data-action="nuevo-mov" aria-label="Agregar ingreso o gasto">${I.mas}</button>` : ''}
    <nav class="tabbar"><div class="tabbar-inner">
      ${tabs.map(([id, t]) => `<button class="tab ${v === id ? 'active' : ''}" data-action="vista" data-v="${id}" aria-current="${v === id ? 'page' : 'false'}">${I[id]}<span>${t}</span></button>`).join('')}
    </div></nav>`;
}

function filaMov(x) {
  const c = catInfo(x.categoria);
  const sub = [x.nota ? esc(x.nota) : null, fechaCorta(x.fecha), x.creado_por_nombre ? esc(x.creado_por_nombre) : null].filter(Boolean).join(' · ');
  const pos = x.tipo === 'ingreso';
  return `<button class="row" data-action="editar-mov" data-id="${x.id}">
    <span class="ico">${c.icono}</span>
    <span class="row-main"><span class="row-title">${esc(c.nombre)}</span><span class="row-sub">${sub}</span></span>
    <span class="amount ${pos ? 'pos' : ''}">${pos ? '+' : '−'}${money(x.monto)}</span>
  </button>`;
}

function filaServicio(e, compacta = false) {
  const c = catInfo(e.s.categoria);
  const sub = e.pago
    ? `Pagado ${money(e.pago.monto)} el ${fechaCorta(e.pago.fecha)}${e.pago.creado_por_nombre ? ' · ' + esc(e.pago.creado_por_nombre) : ''}`
    : `Vence el ${e.dia} · aprox. ${money(e.s.monto_estimado)}`;
  const accion = e.pago
    ? (compacta ? '' : `<button class="btn sm ghost" data-action="deshacer-pago" data-id="${e.pago.id}">Deshacer</button>`)
    : `<button class="btn sm primary" data-action="pagar" data-id="${e.s.id}">Pagar</button>`;
  return `<div class="row">
    <button class="row-tap" data-action="${compacta ? 'pagar' : 'editar-servicio'}" data-id="${e.s.id}">
      <span class="ico">${c.icono}</span>
      <span class="row-main"><span class="row-title">${esc(e.s.nombre)}</span><span class="row-sub">${sub}</span></span>
    </button>
    <span class="row-end">${badge(e)}${accion}</span>
  </div>`;
}

function resumenServicios(est) {
  const pagados = est.filter((e) => e.pago).length;
  const pct = est.length ? Math.round((pagados / est.length) * 100) : 0;
  return `<div class="progress-meta"><span>${pagados} de ${est.length} pagados</span><span>${pct}%</span></div>
    <div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div style="width:${pct}%"></div></div>`;
}

// ---------- Vistas ----------
const VISTAS = {
  inicio() {
    const ing = sum(state.movs.filter((x) => x.tipo === 'ingreso'));
    const gas = sum(state.movs.filter((x) => x.tipo === 'gasto'));
    const disp = ing - gas;
    const est = estadosServicios();
    const pend = est.filter((e) => !e.pago);
    const porPagar = pend.reduce((a, e) => a + Number(e.s.monto_estimado || 0), 0);
    const urgentes = pend.slice(0, 4);

    let servicios;
    if (!est.length) {
      servicios = `<div class="empty"><b>🗓️</b>Cargá tus servicios (luz, gas, alquiler…) una sola vez y te aviso cuándo vencen.<br><br>
        <button class="btn primary sm" data-action="nuevo-servicio">Agregar servicio</button></div>`;
    } else if (!pend.length) {
      servicios = `${resumenServicios(est)}<div class="empty"><b>🎉</b>Todo pagado este mes.</div>`;
    } else {
      servicios = `${resumenServicios(est)}<div class="list" style="margin-top:6px">${urgentes.map((e) => filaServicio(e, true)).join('')}</div>`;
    }

    const ultimos = state.movs.slice(0, 5);
    return `
      <section class="hero ${disp < 0 ? 'negativo' : ''}">
        <div class="hero-label">Disponible del mes</div>
        <div class="hero-value num">${money(disp)}</div>
        <div class="hero-grid">
          <div class="hero-chip"><span>Ingresos</span><strong class="num">${money(ing)}</strong></div>
          <div class="hero-chip"><span>Gastos</span><strong class="num">${money(gas)}</strong></div>
        </div>
        ${porPagar > 0 ? `<div class="hero-foot">Faltan pagar servicios por ~${money(porPagar)} → te quedarían <strong class="num">${money(disp - porPagar)}</strong></div>` : ''}
      </section>

      <section class="card">
        <div class="card-head"><h2>Servicios del mes</h2>${est.length ? '<button class="link" data-action="vista" data-v="servicios">Ver todos</button>' : ''}</div>
        ${servicios}
      </section>

      <section class="card">
        <div class="card-head"><h2>¿En qué se va la plata?</h2><span class="muted small num">${money(gas)}</span></div>
        ${barrasCategorias()}
      </section>

      ${state.miembros.length > 1 ? `
      <section class="card">
        <div class="card-head"><h2>Quién cargó qué</h2></div>
        ${porPersona()}
      </section>` : ''}

      <section class="card">
        <div class="card-head"><h2>Últimos movimientos</h2>${state.movs.length > 5 ? '<button class="link" data-action="vista" data-v="movimientos">Ver todos</button>' : ''}</div>
        ${ultimos.length ? `<div class="list">${ultimos.map(filaMov).join('')}</div>`
          : '<div class="empty"><b>✍️</b>Todavía no hay movimientos este mes.<br>Tocá <strong>+</strong> para cargar uno.</div>'}
      </section>`;
  },

  servicios() {
    const est = estadosServicios();
    const pend = est.filter((e) => !e.pago);
    const porPagar = pend.reduce((a, e) => a + Number(e.s.monto_estimado || 0), 0);
    return `
      <section class="card">
        <div class="card-head">
          <h2>Servicios y gastos fijos</h2>
          <button class="btn sm primary" data-action="nuevo-servicio">+ Agregar</button>
        </div>
        ${est.length ? `${resumenServicios(est)}
          <p class="muted small" style="margin:10px 0 2px">Pendiente estimado: <strong class="num" style="color:var(--text)">${money(porPagar)}</strong></p>
          <div class="list" style="margin-top:8px">${est.map((e) => filaServicio(e)).join('')}</div>
          <p class="muted small" style="margin:12px 0 0">Tocá un servicio para editarlo. "Pagar" lo registra como gasto del mes.</p>`
        : `<div class="empty"><b>🗓️</b>No hay servicios cargados.<br>Ejemplos: alquiler, luz, gas, internet, celulares, tarjeta, colegio.</div>`}
      </section>`;
  },

  movimientos() {
    const f = state.filtro;
    const lista = state.movs.filter((x) => f === 'todos' || (f === 'gastos' ? x.tipo === 'gasto' : x.tipo === 'ingreso'));
    const grupos = {};
    lista.forEach((x) => (grupos[x.fecha] ||= []).push(x));
    const seg = [['todos', 'Todos'], ['gastos', 'Gastos'], ['ingresos', 'Ingresos']]
      .map(([id, t]) => `<button class="${f === id ? 'active' : ''}" data-action="filtro" data-f="${id}">${t}</button>`).join('');
    const total = sum(lista.filter((x) => x.tipo === 'ingreso')) - sum(lista.filter((x) => x.tipo === 'gasto'));
    return `
      <div class="seg" style="margin:0">${seg}</div>
      <section class="card">
        <div class="card-head">
          <h2>${lista.length} movimiento${lista.length === 1 ? '' : 's'}</h2>
          <span class="amount ${total >= 0 ? 'pos' : ''} small">${total >= 0 ? '+' : '−'}${money(Math.abs(total))}</span>
        </div>
        ${lista.length ? Object.entries(grupos).map(([fecha, xs]) => {
          const neto = sum(xs.filter((x) => x.tipo === 'ingreso')) - sum(xs.filter((x) => x.tipo === 'gasto'));
          return `<div class="day-head"><span>${fechaLarga(fecha)}</span><span class="num">${neto >= 0 ? '+' : '−'}${money(Math.abs(neto))}</span></div>
            <div class="list">${xs.map(filaMov).join('')}</div>`;
        }).join('') : '<div class="empty"><b>🔍</b>No hay movimientos para mostrar.</div>'}
      </section>
      ${state.movs.length ? '<button class="btn block" data-action="exportar">⬇ Exportar este mes (Excel / CSV)</button>' : ''}`;
  },

  ajustes() {
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    return `
      <section class="card">
        <div class="card-head"><h2>Hogar</h2><button class="link" data-action="renombrar">Cambiar nombre</button></div>
        <div style="font-size:18px;font-weight:700">${esc(state.hogar.nombre)}</div>
        <div style="margin-top:12px">
          ${state.miembros.map((p) => `<div class="member"><span class="avatar">${esc(inicial(p.nombre))}</span><span>${esc(p.nombre)}${p.user_id === state.miembro.user_id ? ' <span class="muted small">(vos)</span>' : ''}</span></div>`).join('')}
        </div>
      </section>

      <section class="card">
        <div class="card-head"><h2>Invitar a tu pareja</h2></div>
        <p class="muted small" style="margin:0">Que abra la app en su celular, cree su cuenta y elija <strong>"Unirme a un hogar"</strong> con este código:</p>
        <div class="code">${esc(state.hogar.codigo)}</div>
        <div class="btn-row">
          <button class="btn" data-action="copiar-codigo">Copiar código</button>
          ${navigator.share ? '<button class="btn primary" data-action="compartir">Compartir</button>' : ''}
        </div>
      </section>

      ${instalada ? '' : `
      <section class="card">
        <div class="card-head"><h2>Instalar en el celular</h2></div>
        ${state.instalar ? '<button class="btn primary block" data-action="instalar">Instalar app</button>' : ios
          ? '<ol class="steps"><li>Abrí esta página en <strong>Safari</strong>.</li><li>Tocá el botón <strong>Compartir</strong> (cuadrado con flecha).</li><li>Elegí <strong>"Agregar a pantalla de inicio"</strong>.</li></ol>'
          : '<ol class="steps"><li>Abrí esta página en <strong>Chrome</strong>.</li><li>Tocá el menú <strong>⋮</strong> arriba a la derecha.</li><li>Elegí <strong>"Instalar app"</strong> o "Agregar a pantalla principal".</li></ol>'}
      </section>`}

      <section class="card">
        <div class="card-head"><h2>Cuenta</h2></div>
        ${api.modo === 'demo'
          ? '<p class="muted small" style="margin:0 0 12px">Estás en <strong>modo demostración</strong>: los datos quedan solo en este dispositivo. Seguí la GUIA.md para conectar la base de datos y compartirla.</p><button class="btn block" data-action="salir">Reiniciar datos de demo</button>'
          : `<p class="muted small" style="margin:0 0 12px">${esc(state.session?.user?.email || '')}</p><button class="btn block danger" data-action="salir">Cerrar sesión</button>`}
      </section>`;
  },
};

function barrasCategorias() {
  const gastos = state.movs.filter((x) => x.tipo === 'gasto');
  const tot = sum(gastos);
  if (!tot) return '<div class="empty">Sin gastos este mes.</div>';
  const por = {};
  gastos.forEach((g) => { por[g.categoria] = (por[g.categoria] || 0) + Number(g.monto); });
  const filas = Object.entries(por).sort((a, b) => b[1] - a[1]);
  const max = filas[0][1];
  return `<div class="bars">${filas.map(([c, v]) => {
    const ci = catInfo(c);
    const pct = Math.round((v / tot) * 100);
    return `<div title="${esc(ci.nombre)}: ${money(v)} (${pct}% del gasto del mes)">
      <div class="bar-label"><span>${ci.icono} ${esc(ci.nombre)}</span><span class="bar-val">${money(v)}<small>${pct}%</small></span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.max((v / max) * 100, 2)}%"></div></div>
    </div>`;
  }).join('')}</div>`;
}

function porPersona() {
  return `<div class="split">${state.miembros.map((p) => {
    const mios = state.movs.filter((x) => x.creado_por === p.user_id);
    return `<div class="person">
      <div class="who"><span class="avatar">${esc(inicial(p.nombre))}</span>${esc(p.nombre)}</div>
      <dl><dt>Ingresó</dt><dd>${money(sum(mios.filter((x) => x.tipo === 'ingreso')))}</dd>
          <dt>Gastó</dt><dd>${money(sum(mios.filter((x) => x.tipo === 'gasto')))}</dd></dl>
    </div>`;
  }).join('')}</div>`;
}

// =====================================================================
//  Pantallas de acceso
// =====================================================================
function renderFatal(msg) {
  $app.innerHTML = `<div class="auth"><div class="auth-card card" style="text-align:center">
    <div class="empty"><b>⚠️</b>${esc(msg)}</div>
    <button class="btn primary block" onclick="location.reload()">Reintentar</button></div></div>`;
}

function renderAuth(aviso = '') {
  const reg = state.authModo === 'registro';
  $app.innerHTML = `
    <div class="auth"><div class="auth-card">
      <div class="auth-logo">${LOGO}</div>
      <h1>Gastos del Hogar</h1>
      <p class="lead">Ingresos, gastos y servicios, en orden y compartidos.</p>
      <div class="card">
        <div class="seg">
          <button type="button" class="${!reg ? 'active' : ''}" data-action="auth-modo" data-modo="login">Ingresar</button>
          <button type="button" class="${reg ? 'active' : ''}" data-action="auth-modo" data-modo="registro">Crear cuenta</button>
        </div>
        <form data-form="auth" novalidate>
          ${reg ? '<label class="field"><span>Tu nombre</span><input class="input" name="nombre" autocomplete="given-name" required maxlength="40" placeholder="Ej: Leo"></label>' : ''}
          <label class="field"><span>Email</span><input class="input" type="email" name="email" autocomplete="email" required inputmode="email"></label>
          <label class="field"><span>Contraseña</span><input class="input" type="password" name="password" autocomplete="${reg ? 'new-password' : 'current-password'}" required minlength="6"></label>
          <button class="btn primary block" type="submit">${reg ? 'Crear cuenta' : 'Ingresar'}</button>
          ${aviso ? `<p class="form-ok">${esc(aviso)}</p>` : '<p class="form-error"></p>'}
        </form>
      </div>
    </div></div>`;
}

function renderOnboarding() {
  const nombre = state.session?.user?.user_metadata?.nombre || '';
  $app.innerHTML = `
    <div class="auth"><div class="auth-card">
      <div class="auth-logo">${LOGO}</div>
      <h1>¡Bienvenido!</h1>
      <p class="lead">Creá tu hogar, o unite al de tu pareja con su código.</p>
      <form data-form="onboarding" class="card" novalidate>
        <label class="field"><span>Tu nombre</span><input class="input" name="nombre" value="${esc(nombre)}" required maxlength="40"></label>
        <div class="seg">
          <label><input type="radio" name="modo" value="crear" checked><span>Crear hogar</span></label>
          <label><input type="radio" name="modo" value="unirme"><span>Unirme a un hogar</span></label>
        </div>
        <label class="field" data-modo="crear"><span>Nombre del hogar</span><input class="input" name="hogar" placeholder="Ej: Casa" maxlength="40"></label>
        <label class="field" data-modo="unirme" hidden><span>Código de invitación</span><input class="input" name="codigo" placeholder="Ej: 4F7A12BC" maxlength="12" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:.12em"></label>
        <button class="btn primary block" type="submit">Continuar</button>
        <p class="form-error"></p>
      </form>
      <button class="btn ghost block" data-action="salir" style="margin-top:8px">Cerrar sesión</button>
    </div></div>`;
  const form = $app.querySelector('form');
  form.addEventListener('change', () => {
    const modo = form.modo.value;
    form.querySelectorAll('[data-modo]').forEach((el) => { el.hidden = el.dataset.modo !== modo; });
  });
}

// =====================================================================
//  Hojas (formularios)
// =====================================================================
function abrirSheet(titulo, cuerpo) {
  $sheet.innerHTML = `<div class="sheet-inner">
    <div class="sheet-grip"></div>
    <div class="sheet-title"><h2>${titulo}</h2><button class="icon-btn" data-action="cerrar" aria-label="Cerrar">✕</button></div>
    ${cuerpo}</div>`;
  $sheet.showModal();
}
const cerrarSheet = () => $sheet.open && $sheet.close();
$sheet.addEventListener('click', (e) => { if (e.target === $sheet) cerrarSheet(); });

function chipsCategorias(tipo, sel) {
  const cats = tipo === 'ingreso' ? CAT_INGRESO : CAT_GASTO;
  if (!cats.some((c) => c.id === sel)) sel = cats[0].id;
  return cats.map((c) => `<label class="chip"><input type="radio" name="categoria" value="${c.id}" ${c.id === sel ? 'checked' : ''}><span><b>${c.icono}</b>${c.nombre}</span></label>`).join('');
}

function fechaPorDefecto() {
  const { y, m } = state.mes;
  if (y === hoyD.getFullYear() && m === hoyD.getMonth()) return ymd(hoyD);
  return ymd(new Date(y, m, 1));
}

function formMov(mov = null, preset = {}) {
  const x = { tipo: 'gasto', categoria: 'supermercado', monto: '', nota: '', fecha: fechaPorDefecto(), servicio_id: '', ...preset, ...(mov || {}) };
  const servicio = x.servicio_id ? state.servicios.find((s) => s.id === x.servicio_id) : null;
  const titulo = mov ? 'Editar movimiento' : servicio ? `Pagar ${esc(servicio.nombre)}` : 'Nuevo movimiento';
  abrirSheet(titulo, `
    <form data-form="mov" novalidate>
      <input type="hidden" name="id" value="${x.id || ''}">
      <input type="hidden" name="servicio_id" value="${x.servicio_id || ''}">
      ${servicio ? '' : `<div class="seg">
        <label><input type="radio" name="tipo" value="gasto" ${x.tipo === 'gasto' ? 'checked' : ''}><span>💸 Gasto</span></label>
        <label><input type="radio" name="tipo" value="ingreso" ${x.tipo === 'ingreso' ? 'checked' : ''}><span>💰 Ingreso</span></label>
      </div>`}
      ${servicio ? '<input type="hidden" name="tipo" value="gasto">' : ''}
      <div class="field"><span>Monto</span>
        <div class="input-money"><input class="input" name="monto" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(montoInput(x.monto))}" required></div>
      </div>
      <div class="field"><span>Categoría</span><div class="chips" id="chips">${chipsCategorias(x.tipo, x.categoria)}</div></div>
      <div class="split">
        <label class="field"><span>Fecha</span><input class="input" type="date" name="fecha" value="${x.fecha}" required></label>
        <label class="field"><span>Nota (opcional)</span><input class="input" name="nota" maxlength="80" value="${esc(x.nota || '')}" placeholder="Ej: Coto"></label>
      </div>
      <p class="form-error"></p>
      <button class="btn primary block" type="submit">${servicio && !mov ? 'Registrar pago' : 'Guardar'}</button>
      ${mov ? `<button class="btn block danger ghost" type="button" data-action="borrar-mov" data-id="${mov.id}" style="margin-top:8px">Eliminar movimiento</button>` : ''}
    </form>`);
  const form = $sheet.querySelector('form');
  form.addEventListener('change', (e) => {
    if (e.target.name === 'tipo') form.querySelector('#chips').innerHTML = chipsCategorias(e.target.value);
  });
  if (!mov && !x.monto) setTimeout(() => form.monto.focus(), 250);
}

function formServicio(s = null) {
  const x = { nombre: '', categoria: 'servicios', monto_estimado: '', dia_vencimiento: 10, ...(s || {}) };
  abrirSheet(s ? 'Editar servicio' : 'Nuevo servicio', `
    <form data-form="servicio" novalidate>
      <input type="hidden" name="id" value="${x.id || ''}">
      <label class="field"><span>Nombre</span><input class="input" name="nombre" maxlength="40" required value="${esc(x.nombre)}" placeholder="Ej: Luz, Gas, Internet, Alquiler"></label>
      <div class="split">
        <div class="field"><span>Monto aproximado</span><div class="input-money"><input class="input" name="monto" inputmode="decimal" value="${esc(montoInput(x.monto_estimado))}" placeholder="0" style="height:46px;font-size:18px;padding-left:34px"></div></div>
        <label class="field"><span>Día de vencimiento</span><input class="input" type="number" name="dia" min="1" max="31" inputmode="numeric" value="${x.dia_vencimiento}" required></label>
      </div>
      <label class="field"><span>Categoría</span>
        <select class="input" name="categoria">${CAT_GASTO.map((c) => `<option value="${c.id}" ${c.id === x.categoria ? 'selected' : ''}>${c.icono} ${c.nombre}</option>`).join('')}</select>
      </label>
      <p class="form-error"></p>
      <button class="btn primary block" type="submit">Guardar</button>
      ${s ? `<button class="btn block danger ghost" type="button" data-action="borrar-servicio" data-id="${s.id}" style="margin-top:8px">Eliminar servicio</button>` : ''}
    </form>`);
}

// =====================================================================
//  Envío de formularios
// =====================================================================
async function conBoton(form, fn) {
  const btn = form.querySelector('[type=submit]');
  const err = form.querySelector('.form-error');
  if (err) err.textContent = '';
  btn.disabled = true;
  try { await fn(); } catch (e) { if (err) err.textContent = msgError(e); else toast(msgError(e), 'error'); } finally { btn.disabled = false; }
}

const FORMS = {
  async auth(form) {
    const email = form.email.value.trim();
    const password = form.password.value;
    if (!email || password.length < 6) throw new Error('Completá email y una contraseña de al menos 6 caracteres.');
    if (state.authModo === 'registro') {
      const nombre = form.nombre.value.trim();
      if (!nombre) throw new Error('Decinos tu nombre.');
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { nombre }, emailRedirectTo: location.origin + location.pathname } });
      if (error) throw error;
      if (!data.session) { state.authModo = 'login'; return renderAuth('Listo. Te enviamos un email para confirmar la cuenta; después ingresá acá.'); }
      state.session = data.session;
    } else {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      state.session = data.session;
    }
    await entrar();
  },
  async onboarding(form) {
    const nombre = form.nombre.value.trim();
    if (!nombre) throw new Error('Decinos tu nombre.');
    if (form.modo.value === 'crear') await api.crearHogar(form.hogar.value.trim() || 'Mi hogar', nombre);
    else {
      const codigo = form.codigo.value.trim();
      if (!codigo) throw new Error('Ingresá el código que te pasaron.');
      await api.unirseHogar(codigo, nombre);
    }
    await entrar();
  },
  async mov(form) {
    const monto = parseMonto(form.monto.value);
    if (!(monto > 0)) throw new Error('Ingresá un monto válido.');
    if (!form.fecha.value) throw new Error('Elegí una fecha.');
    const tipo = form.querySelector('[name=tipo]:checked')?.value || form.querySelector('[name=tipo]').value;
    const id = form.id.value || null;
    await api.guardarMov({
      id, tipo, monto,
      categoria: form.querySelector('[name=categoria]:checked')?.value || (tipo === 'ingreso' ? 'sueldo' : 'otros'),
      nota: form.nota.value.trim(), fecha: form.fecha.value, servicio_id: form.servicio_id.value || null,
    });
    cerrarSheet();
    // Si se cargó en otro mes, saltar a ese mes
    const f = parseFecha(form.fecha.value);
    state.mes = { y: f.getFullYear(), m: f.getMonth() };
    await recargar();
    toast(id ? 'Movimiento actualizado' : tipo === 'ingreso' ? 'Ingreso registrado' : 'Gasto registrado');
  },
  async servicio(form) {
    const nombre = form.nombre.value.trim();
    const dia = parseInt(form.dia.value, 10);
    const monto = form.monto.value.trim() ? parseMonto(form.monto.value) : 0;
    if (!nombre) throw new Error('Poné un nombre.');
    if (!(dia >= 1 && dia <= 31)) throw new Error('El día debe estar entre 1 y 31.');
    if (Number.isNaN(monto) || monto < 0) throw new Error('El monto no es válido.');
    await api.guardarServicio({ id: form.id.value || null, nombre, categoria: form.categoria.value, monto_estimado: monto, dia_vencimiento: dia });
    cerrarSheet();
    await recargar();
    toast('Servicio guardado');
  },
};

document.addEventListener('submit', (e) => {
  const form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  conBoton(form, () => FORMS[form.dataset.form](form));
});

// =====================================================================
//  Acciones (clicks)
// =====================================================================
const ACCIONES = {
  vista(el) { state.vista = el.dataset.v; render(); scrollTo(0, 0); },
  async mes(el) {
    const d = new Date(state.mes.y, state.mes.m + Number(el.dataset.d), 1);
    state.mes = { y: d.getFullYear(), m: d.getMonth() };
    await recargar();
  },
  async 'mes-hoy'() { state.mes = { y: hoyD.getFullYear(), m: hoyD.getMonth() }; await recargar(); },
  filtro(el) { state.filtro = el.dataset.f; render(); },
  'nuevo-mov'() { formMov(); },
  'editar-mov'(el) { const m = state.movs.find((x) => x.id === el.dataset.id); if (m) formMov(m); },
  'nuevo-servicio'() { formServicio(); },
  'editar-servicio'(el) { const s = state.servicios.find((x) => x.id === el.dataset.id); if (s) formServicio(s); },
  pagar(el) {
    const s = state.servicios.find((x) => x.id === el.dataset.id);
    if (!s) return;
    const e = estadosServicios().find((x) => x.s.id === s.id);
    if (e?.pago) return formMov(e.pago);
    formMov(null, { tipo: 'gasto', categoria: s.categoria, monto: s.monto_estimado || '', nota: s.nombre, servicio_id: s.id });
  },
  async 'deshacer-pago'(el) {
    if (!confirm('¿Deshacer este pago? Se borra el gasto registrado y el servicio vuelve a "pendiente".')) return;
    try { await api.borrarMov(el.dataset.id); await recargar(); toast('Pago deshecho'); } catch (e) { toast(msgError(e), 'error'); }
  },
  async 'borrar-mov'(el) {
    if (!confirm('¿Eliminar este movimiento? No se puede deshacer.')) return;
    try { await api.borrarMov(el.dataset.id); cerrarSheet(); await recargar(); toast('Movimiento eliminado'); } catch (e) { toast(msgError(e), 'error'); }
  },
  async 'borrar-servicio'(el) {
    if (!confirm('¿Eliminar este servicio? Los pagos ya registrados se conservan como gastos.')) return;
    try { await api.borrarServicio(el.dataset.id); cerrarSheet(); await recargar(); toast('Servicio eliminado'); } catch (e) { toast(msgError(e), 'error'); }
  },
  cerrar() { cerrarSheet(); },
  'auth-modo'(el) { state.authModo = el.dataset.modo; renderAuth(); },
  async salir() {
    if (api?.modo === 'demo') { if (confirm('¿Borrar los datos de demostración y empezar de nuevo?')) api.salir(); return; }
    if (sb) await sb.auth.signOut();
  },
  async renombrar() {
    const n = prompt('Nombre del hogar', state.hogar.nombre);
    if (!n || !n.trim()) return;
    try { await api.renombrarHogar(n.trim().slice(0, 40)); state.hogar.nombre = n.trim().slice(0, 40); render(); } catch (e) { toast(msgError(e), 'error'); }
  },
  async 'copiar-codigo'() {
    try { await navigator.clipboard.writeText(state.hogar.codigo); toast('Código copiado'); } catch { toast('Código: ' + state.hogar.codigo); }
  },
  async compartir() {
    try {
      await navigator.share({ title: 'Gastos del Hogar', text: `Unite a nuestro hogar en la app de gastos con el código ${state.hogar.codigo}`, url: location.origin + location.pathname });
    } catch { /* cancelado */ }
  },
  async instalar() {
    if (!state.instalar) return;
    state.instalar.prompt();
    await state.instalar.userChoice;
    state.instalar = null;
    render();
  },
  exportar() {
    const filas = [['Fecha', 'Tipo', 'Categoría', 'Monto', 'Nota', 'Cargado por']];
    [...state.movs].reverse().forEach((x) => filas.push([x.fecha, x.tipo, catInfo(x.categoria).nombre, String(x.monto).replace('.', ','), x.nota || '', x.creado_por_nombre || '']));
    const csv = '﻿' + filas.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `gastos-${state.mes.y}-${pad(state.mes.m + 1)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const fn = ACCIONES[el.dataset.action];
  if (fn) { e.preventDefault(); fn(el, e); }
});

// ---------- Toast ----------
function toast(msg, tipo = '') {
  $toast.textContent = msg;
  $toast.className = `toast show ${tipo}`;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { $toast.className = 'toast'; }, 2600);
}

init();
