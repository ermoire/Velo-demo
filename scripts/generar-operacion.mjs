// Genera src/datos/extra/operacion.json: los datos de operación que Quillay no trae (meta y serie horaria de
// liberación, agenda e hitos del cierre, indicadores de mercado, saldos de caja de cada cuenta-día, plazos y
// propuestas de la cola, umbral de movimiento grande, estado por día del mes, repositorio de reglas de equivalencia).
// Determinista: semilla fija, sin Math.random. Todo importe se calcula aquí con decimal.js y se guarda como string.
// Uso: node scripts/generar-operacion.mjs
import fs from 'node:fs'
import crypto from 'node:crypto'
import Decimal from 'decimal.js'
import { leerDatos, leerExtra, escribirExtra } from './lib/firma.mjs'

const Q = leerDatos()
const VENTANAS = leerExtra('ventanas')
const CORTE = Q.firma.corte

// ───────── azar sembrado (mulberry32) ─────────
let semilla = 20261130
function azar() {
  semilla |= 0
  semilla = (semilla + 0x6d2b79f5) | 0
  let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const entre = (a, b) => a + Math.floor(azar() * (b - a + 1))
const elegir = (xs) => xs[Math.floor(azar() * xs.length)]
const dec = (m) => (m === 'CLP' ? 0 : 2)
const fmt = (d, m) => new Decimal(d).toFixed(dec(m))
const hhmm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
const aMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))

const itemsDe = (cd) => Q.cola.filter((i) => cd.itemIds.includes(i.codigo))
const abiertos = (cd) => itemsDe(cd).filter((i) => i.estado !== 'resuelto')

// ───────── liberación del día ─────────
const META = { desde: '08:00', hasta: '12:00', registro: '09:40' }
const liberables = Q.cuentasDia.filter((cd) => abiertos(cd).length === 0)
const pendientes = Q.cuentasDia.filter((cd) => abiertos(cd).length > 0)
const total = Q.cuentasDia.length
// Hora de liberación de cada cuenta-día sin ítems abiertos, entre 08:05 y la hora de registro, ordenada.
const t0 = aMin(META.desde)
const tReg = aMin(META.registro)
const horasLib = liberables.map(() => entre(t0 + 5, tReg)).sort((a, b) => a - b)
// Que la última coincida con la hora de registro.
horasLib[horasLib.length - 1] = tReg
const liberadaA = Object.fromEntries(liberables.map((cd, k) => [cd.id, hhmm(horasLib[k])]))
const serie = []
for (let t = t0; t <= tReg; t += 20) serie.push({ hora: hhmm(t), liberadas: horasLib.filter((h) => h <= t).length })
const ventanaMin = aMin(META.hasta) - t0
const necesarias = Math.ceil((total * (tReg - t0)) / ventanaMin)

// Hora límite de las cuentas-día que siguen abiertas: primero lo que no cuadra.
const PESO = { DESCUADRA: 0, SIN_EVALUAR: 1, CON_RESIDUAL_ACEPTADO: 2, CUADRA_CON_TOQUE: 3, CUADRA_SIN_TOQUE: 4 }
const venceA = {}
;[...pendientes]
  .sort((a, b) => PESO[a.veredicto] - PESO[b.veredicto])
  .forEach((cd, k) => (venceA[cd.id] = hhmm(aMin('10:30') + k * 15 > aMin(META.hasta) ? aMin(META.hasta) : aMin('10:30') + k * 15)))

// ───────── agenda e hitos ─────────
const v0 = VENTANAS.custodios[0]
const agenda = [
  { hora: META.desde, titulo: 'Empieza la liberación', sub: `ventana ${META.desde} a ${META.hasta}`, clave: true },
  { hora: v0.hasta, titulo: 'Cierra la ventana de entrega de los custodios', sub: `${v0.desde} a ${v0.hasta} · SFTP y correo`, clave: false },
  { hora: v0.corte, titulo: 'Corte de recepción de archivos', sub: 'lo que no llegue queda como faltante', clave: true },
  { hora: '10:30', titulo: 'Revisión de casos con el Head del BPO', sub: 'aprobaciones pendientes · cuatro ojos', clave: false },
  { hora: META.hasta, titulo: 'Meta de liberación', sub: `${total} cuentas-día liberadas`, clave: true },
  { hora: '15:00', titulo: 'Preguntas a las familias', sub: 'seguimiento de respuestas pendientes', clave: false },
  { hora: '17:30', titulo: 'Envío de informes preliminares', sub: `a las ${Q.familias.length} familias`, clave: false },
]
const hitos = [
  { fecha: '2026-12-01', titulo: 'Recepción de cartolas', sub: `primer día hábil · corte de recepción ${v0.corte}` },
  { fecha: Q.snapshot.generadoEn.slice(0, 10), titulo: 'Corrida de valorización', sub: `${Q.snapshot.runId} · ${Q.snapshot.generadoEn.slice(11, 16)}` },
  { fecha: '2026-12-04', titulo: 'Revisión del Head del BPO', sub: 'aprobación de residuales y ajustes' },
  { fecha: '2026-12-07', titulo: 'Certificación del cierre', sub: 'el cierre pasa a definitivo' },
  { fecha: '2026-12-09', titulo: 'Envío de informes a las familias', sub: `${Q.familias.length} familias · noviembre 2026` },
]

// ───────── mercado ─────────
const fx = (par) => Q.tiposDeCambio.filter((t) => t.par === par && t.fecha <= CORTE).sort((a, b) => (a.fecha < b.fecha ? -1 : 1))
const variacion = (xs) => new Decimal(xs.at(-1)).div(xs.at(-2)).minus(1).times(100).toFixed(2)
function serieSintetica(fin, salto, n = 12) {
  // Camino hacia atrás desde el valor del corte, con pasos acotados.
  const out = [new Decimal(fin)]
  for (let k = 1; k < n; k++) out.unshift(out[0].times(new Decimal(1).minus(new Decimal(entre(-salto, salto)).div(1000))))
  return out
}
const indicador = (id, nombre, sub, decimales, xs, unidad = '') => ({
  id,
  nombre,
  sub,
  decimales,
  unidad,
  valor: new Decimal(xs.at(-1)).toFixed(decimales),
  variacion: variacion(xs.map(String)),
  serie: xs.map((x) => new Decimal(x).toFixed(decimales)),
})
const usd = fx('USD/CLP').map((t) => t.valor)
const uf = fx('UF/CLP').map((t) => t.valor)
const mercado = {
  periodo: 'variación contra el cierre de octubre',
  indicadores: [
    { ...indicador('usd', 'Dólar observado', 'USD/CLP', 2, usd.slice(-12)), fuente: 'quillay' },
    { ...indicador('uf', 'UF', 'CLP', 2, uf.slice(-12)), fuente: 'quillay' },
    indicador('eur', 'Euro', 'EUR/CLP', 2, serieSintetica('1046.18', 18)),
    indicador('acl', 'Índice accionario local', 'puntos', 2, serieSintetica('7912.44', 32)),
    indicador('aus', 'Índice accionario EE. UU.', 'puntos', 2, serieSintetica('6488.20', 28)),
    indicador('cu', 'Cobre', 'USD por libra', 2, serieSintetica('4.62', 30)),
    indicador('tpm', 'Tasa de política monetaria', 'anual', 2, ['5.00', '5.00', '4.75', '4.75', '4.75', '4.50', '4.50', '4.50', '4.25', '4.25', '4.25', '4.25'], '%'),
    indicador('b10', 'Bono en pesos a 10 años', 'tasa anual', 2, serieSintetica('5.38', 25), '%'),
  ],
}

// ───────── saldos de caja y diferencias por cuenta-día ─────────
const historialOk = ['CUADRA_SIN_TOQUE', 'CUADRA_SIN_TOQUE', 'CUADRA_SIN_TOQUE', 'CUADRA_SIN_TOQUE', 'CUADRA_CON_TOQUE']
const AJUSTES = ['Redondeo de la comisión de administración', 'Cargo de custodia registrado al día siguiente', 'Diferencia de tipo de cambio en un abono', 'Interés de la cuenta corriente sin registrar']
// Diferencias preliminares de las cuentas aún sin evaluar (cartola − libro): se explican con la cola de Quillay.
// En Quillay: el abono es MOV-00072 en CTA-015 y la cartola faltante es la de CTA-005 (Puerto Valores).
const movSinClasificar = Q.movimientos.find((m) => m.estado === 'sin_clasificar')
// Las demás glosas sin regla (firmas con cola más larga) también explican la diferencia de su cuenta-día.
const otrosSinClasificar = Q.movimientos.filter((m) => m.estado === 'sin_clasificar' && m !== movSinClasificar)
const cuentaFaltante = Q.cola.find((i) => i.tipo === 'file_missing')?.cuentaId
const PRELIMINAR = {
  // Abono «ABONO VARIOS REF 4471» en la cartola y no en el libro.
  ...Object.fromEntries(otrosSinClasificar.map((m) => [`CD-${m.cuentaId}-20261130`, m.monto])),
  ...(movSinClasificar ? { [`CD-${movSinClasificar.cuentaId}-20261130`]: movSinClasificar.monto } : {}),
  // Sin la cartola de movimientos del custodio, el libro no recoge los cargos de noviembre.
  ...(cuentaFaltante ? { [`CD-${cuentaFaltante}-20261130`]: '-3120500' } : {}),
}
const responsables = ['P-01', 'P-03']
const cuentasDia = {}
for (const cd of Q.cuentasDia) {
  const m = cd.moneda
  const base = m === 'CLP' ? new Decimal(entre(4000, 95000)).times(1000) : new Decimal(entre(1500000, 42000000)).div(100)
  let diferencia
  if (cd.diferencia !== null) diferencia = new Decimal(cd.diferencia)
  else if (PRELIMINAR[cd.id]) diferencia = new Decimal(PRELIMINAR[cd.id])
  else if (cd.veredicto === 'CUADRA_CON_TOQUE') diferencia = m === 'CLP' ? new Decimal(elegir([-1, 1]) * entre(1200, 4800)) : new Decimal(elegir([-1, 1]) * entre(120, 980)).div(100)
  else diferencia = azar() < 0.6 ? new Decimal(0) : m === 'CLP' ? new Decimal(elegir([-1, 1]) * entre(1, 9) * 50) : new Decimal(elegir([-1, 1]) * entre(1, 60)).div(100)
  const libro = base
  const cartola = libro.plus(diferencia)
  const its = abiertos(cd)
  const conCaja = its.filter((i) => i.tipo === 'reconciliation_break' && (i.estado === 'resuelto' || i.estado === 'parcialmente_resuelto'))
  const explicado = conCaja.reduce((a, i) => a.plus(i.residual ? i.residual.monto : 0), new Decimal(0))
  const sinExplicar = cd.veredicto === 'CUADRA_CON_TOQUE' ? new Decimal(0) : diferencia.minus(explicado)
  // Historial de los 5 cierres anteriores (del más antiguo al más reciente).
  const hist = Array.from({ length: 5 }, () => elegir(historialOk))
  if (its.some((i) => i.tipo === 'reconciliation_break' || i.tipo === 'mapping_required')) hist[3] = 'DESCUADRA'
  if (cd.id === 'CD-CTA-004-20261130') hist[1] = 'DESCUADRA'
  const dueno = its.find((i) => i.asignadoA !== null)?.asignadoA
  cuentasDia[cd.id] = {
    saldoCartola: fmt(cartola, m),
    saldoLibro: fmt(libro, m),
    diferencia: fmt(diferencia, m),
    preliminar: cd.diferencia === null && PRELIMINAR[cd.id] !== undefined,
    sinExplicar: fmt(sinExplicar, m),
    ajuste: cd.veredicto === 'CUADRA_CON_TOQUE' ? { monto: fmt(diferencia.negated(), m), causa: elegir(AJUSTES) } : null,
    historial: hist,
    responsable: dueno ?? responsables[Number(cd.familiaId.slice(1)) % 2],
    liberadaA: liberadaA[cd.id] ?? null,
    vence: venceA[cd.id] ?? null,
  }
}

// ───────── cola: plazos, propuestas e importes ─────────
const PLAZO_HORAS = {
  reconciliation_break: 24,
  mapping_required: 24,
  mapping_ambiguous: 24,
  price_stale_over_policy: 48,
  quality_control_failed: 24,
  valuation_blocked: 48,
  file_missing: 8,
  client_question: 72,
  client_data_request: 72,
}
function sumarHabiles(iso, horas) {
  // Suma horas corridas y salta sábados y domingos (calendario de la firma).
  const d = new Date(iso.slice(0, 19) + 'Z')
  let h = horas
  while (h > 0) {
    d.setUTCHours(d.getUTCHours() + 1)
    const dow = d.getUTCDay()
    if (dow !== 0 && dow !== 6) h--
  }
  return d.toISOString().slice(0, 16) + ':00-03:00'
}
const PROPUESTAS = {
  'INC-20261202-0002': { texto: 'Cerrar con residual de 384.000 CLP explicado por la diferencia de precio de la cartola contra el libro.', certeza: 'alta' },
  'INC-20261203-0003': { texto: 'Registrar la comisión de custodia de 96,30 USD con una regla nueva para su glosa.', certeza: 'media' },
  'INC-20261201-0006': { texto: 'Pedir el valor cuota de octubre a la administradora y, mientras tanto, valorizar con el último disponible marcado como desfasado.', certeza: 'media' },
  'INC-20261201-0007': { texto: 'Mantener el valor arrastrado del 25-11-2026: está dentro de la política de arrastre.', certeza: 'alta' },
  'INC-20261201-0008': { texto: 'Aceptar el salto de precio: coincide con el anuncio de resultados del emisor del 27-11-2026.', certeza: 'media' },
  'INC-20261202-0009': { texto: 'Reiterar la solicitud a Puerto Valores y dejar la cuenta-día sin evaluar hasta recibir el archivo.', certeza: 'alta' },
  'INC-20261202-0010': { texto: 'Liberar la valorización con el precio retenido marcado como desfasado.', certeza: 'media' },
  'INC-20261202-0011': { texto: 'Registrar el abono del 27-11 como aporte del titular si la familia lo confirma.', certeza: 'media' },
  'INC-20261201-0012': { texto: 'Clasificar el abono como aporte del titular, a la espera de la respuesta de la familia.', certeza: 'baja' },
  'INC-20261202-0013': { texto: 'Pedir a la familia que descargue la cartola desde el portal del custodio.', certeza: 'alta' },
  'INC-20261128-0014': { texto: 'Registrar el dividendo como pagado en efectivo, según la respuesta de la familia.', certeza: 'alta' },
  'INC-20261120-0015': { texto: 'Cerrar el aviso: la familia sigue operando con el mismo custodio.', certeza: 'alta' },
  'INC-20261203-0016': { texto: 'Enviar la pregunta a la familia una vez revisada.', certeza: 'media' },
}
// Importe asociado a los ítems que no traen residual.
const IMPORTES = {
  'INC-20261201-0004': { monto: '12450000', moneda: 'CLP' },
  'INC-20261201-0005': { monto: '312.40', moneda: 'USD' },
  'INC-20261202-0011': { monto: '85000000', moneda: 'CLP' },
  'INC-20261201-0012': { monto: '12450000', moneda: 'CLP' },
  'INC-20261202-0013': { monto: '-3120500', moneda: 'CLP' },
  'INC-20261202-0009': { monto: '-3120500', moneda: 'CLP' },
}
const EFECTOS = {
  'INC-20261201-0004': { instrumento: false, caja: true, comision: 'No aplica' },
  'INC-20261201-0005': { instrumento: true, caja: true, comision: 'No aplica' },
}
const items = {}
for (const i of Q.cola) {
  const cd = i.cuentaDia ? cuentasDia[i.cuentaDia] : null
  const importe = i.residual ? null : (IMPORTES[i.codigo] ?? null)
  let queda = null
  if (cd) {
    const m = Q.cuentasDia.find((x) => x.id === i.cuentaDia).moneda
    const just = i.tipo === 'reconciliation_break' && i.residual ? new Decimal(i.residual.monto) : new Decimal(0)
    queda = { monto: fmt(new Decimal(cd.sinExplicar).minus(just), m), moneda: m }
  }
  items[i.codigo] = {
    vence: sumarHabiles(i.abiertoEn, PLAZO_HORAS[i.tipo] ?? 24),
    propuesta: i.propuesta ? null : (PROPUESTAS[i.codigo] ?? null),
    importe,
    quedaSiSeAprueba: queda,
    efectos: EFECTOS[i.codigo] ?? null,
    reglasCandidatas: i.tipo === 'mapping_ambiguous' ? ['EQ-ATL-DIV-01', 'EQ-ATL-DIV-02'] : null,
  }
}

// ───────── movimientos: umbral, liquidación, línea y precio ─────────
const umbralGrande = { CLP: '20000000', USD: '25000', CLF: '600' }
const grandes = Q.movimientos.filter((m) => new Decimal(m.monto).abs().gte(umbralGrande[m.moneda])).map((m) => m.id)
const movimientos = {}
for (const m of Q.movimientos) {
  const precio = m.cantidad && (m.tipo === 'compra' || m.tipo === 'venta') ? new Decimal(m.monto).abs().div(m.cantidad).toFixed(m.moneda === 'CLP' ? 2 : 4) : null
  movimientos[m.id] = {
    hash: crypto.createHash('sha256').update(`${m.id}|${m.cuentaId}|${m.fecha}|${m.monto}`).digest('hex'),
    liquidacion: m.liquidacion ?? m.fecha,
    precio,
  }
}

// ───────── estado de cada familia por día (cierre diario) ─────────
const FERIADOS = { '2026-08-15': 'Asunción de la Virgen', '2026-09-18': 'Fiestas Patrias', '2026-09-19': 'Glorias del Ejército', '2026-10-12': 'Encuentro de Dos Mundos', '2026-10-31': 'Iglesias Evangélicas', '2026-11-01': 'Todos los Santos' }
const ESTADOS_DIA = [...Array(14).fill('ok'), ...Array(4).fill('ok2'), 'stale', 'proc', 'wait', 'err']
const porDia = {}
for (const mes of Q.firma.cierres.slice(0, 4).map((c) => c.slice(0, 7))) {
  const [y, mm] = mes.split('-').map(Number)
  const n = new Date(Date.UTC(y, mm, 0)).getUTCDate()
  porDia[mes] = {}
  for (const f of Q.familias) {
    porDia[mes][f.id] = Array.from({ length: n }, (_, k) => {
      const iso = `${mes}-${String(k + 1).padStart(2, '0')}`
      const dow = new Date(iso + 'T12:00:00Z').getUTCDay()
      if (iso === CORTE) return 'corte'
      if (dow === 0 || dow === 6) return 'fds'
      if (FERIADOS[iso]) return 'feriado'
      return elegir(ESTADOS_DIA)
    })
  }
}

// ───────── repositorio de reglas de equivalencia ─────────
const PREFIJOS = [
  ['ABONO TRANSFERENCIA', 'aporte', 'Aporte', 'force_credit', false, false, 'No aplica'],
  ['CARGO TRANSFERENCIA', 'retiro', 'Retiro', 'force_debit', false, false, 'No aplica'],
  ['COMISION ADMINISTRACION', 'comision', 'Comisión', 'force_debit', false, false, 'Administración'],
  ['COMPRA', 'compra', 'Compra', 'force_debit', true, true, 'No aplica'],
  ['VENTA', 'venta', 'Venta', 'force_credit', true, true, 'No aplica'],
  ['CORTE CUPON', 'cupon', 'Cupón', 'force_credit', true, false, 'No aplica'],
  ['DIVIDENDO', 'dividendo', 'Dividendo en efectivo', 'force_credit', true, false, 'No aplica'],
]
const SIGLA = { aporte: 'APO', retiro: 'RET', comision: 'COM', compra: 'CPA', venta: 'VTA', cupon: 'CUP', dividendo: 'DIV' }
const COD = { 'CUS-AND': 'AND', 'CUS-PUE': 'PUE', 'CUS-ATL': 'ATL', 'CUS-MAU': 'MAU', 'CUS-BRI': 'BRI' }
const reglas = []
for (const cu of Q.custodios) {
  for (const [pref, tipo, canon, signo, instrumento, precio, comision] of PREFIJOS) {
    const hechos = Q.movimientos.filter((m) => m.custodioId === cu.id && m.tipo === tipo && m.glosaOrigen.startsWith(pref))
    if (hechos.length === 0) continue
    const vig = elegir(['2024-01-02', '2024-03-01', '2024-07-01', '2025-01-02', '2025-06-02'])
    reglas.push({
      id: `EQ-${COD[cu.id]}-${SIGLA[tipo]}-01`,
      custodioId: cu.id,
      clave: `${pref} *`,
      descripcion: `Glosas que empiezan con «${pref}»`,
      canon,
      signo,
      instrumento,
      caja: true,
      comision,
      precio,
      vigenteDesde: vig,
      version: elegir([1, 1, 1, 2]),
      hechos: hechos.length,
      propuso: elegir(['P-01', 'P-03']),
      aprobo: 'P-02',
    })
  }
}
// Segunda regla que compite con EQ-ATL-DIV-01 por «DIV ETF DIVID GLOB» en Atlas.
reglas.push({
  id: 'EQ-ATL-DIV-02',
  custodioId: 'CUS-ATL',
  clave: 'DIV ETF *',
  descripcion: 'Dividendos de fondos cotizados abreviados como «DIV ETF»',
  canon: 'Dividendo reinvertido',
  signo: 'preserve',
  instrumento: true,
  caja: false,
  comision: 'No aplica',
  precio: false,
  vigenteDesde: '2025-06-02',
  version: 1,
  hechos: 0,
  propuso: 'P-03',
  aprobo: 'P-02',
})

// ───────── próximos 30 días: eventos de caja conocidos (cupones, vencimientos, llamados, retiros) ─────────
const enCorte = Q.posiciones.filter((p) => (p.corte ?? CORTE) === CORTE)
function eventoSobre(fecha, texto, instrumentoId, tasa, signo) {
  const ps = enCorte.filter((p) => p.instrumentoId === instrumentoId)
  const carteras = [...new Set(ps.map((p) => p.carteraId))]
  const porMoneda = {}
  for (const p of ps) porMoneda[p.monedaBase] = (porMoneda[p.monedaBase] ?? new Decimal(0)).plus(p.valor)
  return Object.entries(porMoneda).map(([moneda, v]) => ({
    fecha,
    texto,
    carteras: carteras.filter((c) => Q.carteras.find((x) => x.id === c)?.monedaBase === moneda).length,
    moneda,
    monto: fmt(v.times(tasa).times(signo), moneda),
  }))
}
const retiro = (fecha, familiaId, monto, moneda) => ({ fecha, texto: `Retiro programado · ${Q.familias.find((f) => f.id === familiaId).nombre}`, carteras: 1, moneda, monto: fmt(new Decimal(monto).negated(), moneda) })
const proximos = [
  ...eventoSobre('2026-12-01', 'Cupón Bono Tesorería UF 2030', 'INS-001', '0.0095', 1),
  ...eventoSobre('2026-12-04', 'Llamado de capital · Fondo privado capital de crecimiento II', 'INS-026', '0.08', -1),
  ...eventoSobre('2026-12-10', 'Vencimiento Depósito a plazo 180 días', 'INS-005', '1', 1),
  ...eventoSobre('2026-12-15', 'Cupón Bono corporativo Atlas 2031', 'INS-006', '0.021', 1),
  retiro('2026-12-17', 'F09', '80000000', 'CLP'),
  ...eventoSobre('2026-12-18', 'Dividendo Banco Cordillera', 'INS-013', '0.012', 1),
  ...eventoSobre('2026-12-22', 'Distribución Fondo de inversión rentas inmobiliarias', 'INS-025', '0.011', 1),
  retiro('2026-12-28', 'F07', '25000000', 'CLP'),
].sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0))
const resumenProximos = ['CLP', 'USD'].map((moneda) => {
  const xs = proximos.filter((e) => e.moneda === moneda)
  const entran = xs.filter((e) => !e.monto.startsWith('-')).reduce((a, e) => a.plus(e.monto), new Decimal(0))
  const salen = xs.filter((e) => e.monto.startsWith('-')).reduce((a, e) => a.plus(e.monto), new Decimal(0)).negated()
  return { moneda, entran: fmt(entran, moneda), salen: fmt(salen, moneda) }
})

// ───────── ingesta: duración de cada paso y formato de archivo por custodio ─────────
const duracionControles = { recepcion: '4 s', 'QC-01': '2 s', 'QC-02': '7 s', 'QC-03': '3 s', 'QC-04': '5 s', 'QC-08': '1 s' }
const FORMATO_ARCHIVO = { 'CUS-AND': 'CSV · separado por punto y coma', 'CUS-PUE': 'CSV · separado por comas', 'CUS-ATL': 'CSV · separado por comas', 'CUS-MAU': 'CSV · separado por punto y coma', 'CUS-BRI': 'XLSX · una hoja por cuenta' }
const formatoArchivo = Object.fromEntries(Q.custodios.map((c) => [c.id, FORMATO_ARCHIVO[c.id]]))

const out = {
  corte: CORTE,
  liberacion: { meta: total, ...META, necesariasAlRegistro: necesarias, serie },
  agenda,
  hitos,
  mercado,
  cuentasDia,
  items,
  umbralGrande,
  grandes,
  movimientos,
  plazoRespuestaDiasHabiles: 3,
  feriados: FERIADOS,
  porDia,
  reglasEquivalencia: reglas,
  duracionControles,
  formatoArchivo,
  proximos30: { desde: '2026-12-01', hasta: '2026-12-30', eventos: proximos, resumen: resumenProximos },
}
escribirExtra('operacion', JSON.stringify(out, null, 1) + '\n')
console.log(`operacion.json: ${Object.keys(cuentasDia).length} cuentas-día, ${reglas.length} reglas, ${grandes.length} movimientos grandes, liberadas ${serie.at(-1).liberadas} de ${total}`)
