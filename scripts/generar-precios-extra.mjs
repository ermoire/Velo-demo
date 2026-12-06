// Genera src/datos/extra/precios-extra.json: lo que Quillay no trae para Precios (BPO y cliente) y la ficha de Activos
// (cliente). Determinista: un generador pseudoaleatorio sembrado por instrumento; se corre con
//   node scripts/generar-precios-extra.mjs
// Todo agregado (diferencias, rezago medio, mayor salto, volatilidad) se calcula aquí y se guarda listo: las pantallas no
// calculan importes. Lee quillay.json sin modificarlo.
import fs from 'node:fs'
import { leerDatos, leerExtra, escribirExtra } from './lib/firma.mjs'

const Q = leerDatos()
const CORTE = Q.firma.corte

// ───────────────────────── utilidades ─────────────────────────

function semilla(txt) {
  let h = 2166136261
  for (const c of txt) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}
function prng(txt) {
  let a = semilla(txt)
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r())
const decs = (v) => (v.split('.')[1] ?? '').length
const fijo = (n, d) => (Object.is(Math.round(n * 10 ** d) / 10 ** d, -0) ? 0 : n).toFixed(d).replace(/^-(0\.0+)$/, '$1')
const pct = (a, b) => fijo((a / b - 1) * 100, 2)

/** Días hábiles (lunes a viernes) del mes del corte, hasta el corte. Noviembre 2026 no tiene feriados en día hábil. */
const DIAS = []
for (let d = new Date(`${CORTE.slice(0, 8)}01T12:00:00Z`); d.toISOString().slice(0, 10) <= CORTE; d.setUTCDate(d.getUTCDate() + 1))
  if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) DIAS.push(d.toISOString().slice(0, 10))

const instr = Object.fromEntries(Q.instrumentos.map((i) => [i.id, i]))
const precios = Object.fromEntries(Q.precios.map((p) => [p.instrumentoId, p]))
const custodiosDe = (id) => [...new Set(Q.posiciones.filter((p) => p.instrumentoId === id).map((p) => p.custodioId))]

// ───────────────────────── volatilidad 3 años (de los cierres mensuales de Quillay) ─────────────────────────

function vol3a(id) {
  const i = instr[id]
  if (i.tipo === 'derivado') return null
  const s = (Q.seriesPrecio[id] ?? []).map((p) => Number(p.valor))
  const r = s.slice(1).map((v, k) => Math.log(v / s[k]))
  const m = r.reduce((a, b) => a + b, 0) / r.length
  const sd = Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / (r.length - 1))
  return fijo(sd * Math.sqrt(12) * 100, 1)
}

// ───────────────────────── camino diario de noviembre (puente browniano entre los cierres) ─────────────────────────

function camino(id, vol) {
  const p = precios[id]
  const serie = Q.seriesPrecio[id]
  const ini = Number(serie[serie.length - 2].valor)
  const r = prng(`camino-${id}`)
  const d = decs(p.precio)
  const n = DIAS.length
  // Último día hábil con precio nuevo según la fecha del precio al corte (internacionales al viernes 27-11).
  const ultimo = DIAS.filter((x) => x <= p.fecha).length
  let fin = Number(p.precio)
  if (id === 'INS-015') fin = 1640.12 // el 30-11 llega 1905,1730 (error de digitación); el camino sigue el valor de bolsa
  if (instr[id].tipo === 'caja') return DIAS.map(() => p.precio)
  if (p.fecha < DIAS[0]) return DIAS.map(() => p.precio) // sin precio nuevo en el mes: se arrastra
  const pasos = id === 'INS-015' ? n - 1 : ultimo
  const w = [0]
  const derivado = instr[id].tipo === 'derivado'
  const sd = derivado ? 1.6 : Math.max(0.0004, Number(vol ?? '1') / 100 / Math.sqrt(252))
  for (let k = 1; k <= pasos; k++) w.push(w[k - 1] + sd * normal(r))
  const xs = w.map((x, k) =>
    derivado ? ini + x - (k / pasos) * (w[pasos] - (fin - ini)) : Math.log(ini) + x - (k / pasos) * (w[pasos] - Math.log(fin / ini)),
  )
  const val = xs.map((x) => (derivado ? x : Math.exp(x)))
  const out = []
  for (let k = 0; k < n; k++) {
    const v = val[Math.min(k + 1, pasos)]
    out.push(fijo(v, d))
  }
  if (id === 'INS-015') out[n - 1] = p.precio
  return out
}

function edades(id) {
  const p = precios[id]
  const i = instr[id]
  const internacional = i.mercado !== 'Mercado M1'
  return DIAS.map((dia, k) => {
    if (p.fecha < DIAS[0]) return p.edad - (DIAS.length - 1 - k)
    if (id === 'INS-026') return k >= DIAS.length - 3 ? 1 + (k - (DIAS.length - 3)) : 1
    return internacional ? 1 : 0
  })
}

// ───────────────────────── cartola del custodio y testigo ─────────────────────────

const NOMBRE_CUS = Object.fromEntries(Q.custodios.map((c) => [c.id, c.nombre]))

function custodioPrincipal(id) {
  const cs = custodiosDe(id)
  const p = precios[id]
  if (p.fuente.includes('Atlas')) return 'CUS-ATL'
  if (cs.includes('CUS-AND')) return 'CUS-AND'
  if (cs.includes('CUS-ATL')) return 'CUS-ATL'
  return cs[0] ?? 'CUS-PUE'
}

function cartola(id, dia) {
  const p = precios[id]
  const custodioId = custodioPrincipal(id)
  if (id === 'INS-025') return { custodioId, precio: '1.0968', fecha: '2026-10-31', difPct: pct(1.0968, 1.0921) }
  if (p.fuente === 'Valor cuota de la administradora') {
    // El custodio informa el valor cuota del día hábil anterior.
    const v = dia[dia.length - 2]
    return { custodioId, precio: v, fecha: DIAS[DIAS.length - 2], difPct: pct(Number(v), Number(p.precio)) }
  }
  return { custodioId, precio: p.precio, fecha: p.fecha, difPct: '0.00' }
}

const DISP_TESTIGO = { renta_fija: 0.0004, renta_variable: 0.001, alternativos: 0.006, caja: 0, multiactivo: 0.0005, derivados: 0.008, otros: 0.0008 }

function testigo(id) {
  const p = precios[id]
  const i = instr[id]
  if (p.categoria === 'SIN_TESTIGO') return null
  if (id === 'INS-015') return { fuente: 'Boletín de cierre Mercado M1', precio: '1640.1200', fecha: CORTE, difPct: pct(1640.12, Number(p.precio)) }
  const r = prng(`testigo-${id}`)
  let fuente
  let fecha = p.fecha
  if (i.tipo === 'caja') fuente = 'Saldo informado por el custodio'
  else if (i.fondo?.tipo === 'privado') {
    fuente = 'Reporte trimestral del gestor'
    fecha = '2026-09-30'
  } else if (i.mercado !== 'Mercado M1') fuente = 'Proveedor de precios Boreal'
  else if (i.tipo === 'accion') fuente = 'Boletín de cierre Mercado M1'
  else fuente = 'Vector de precios Proveedor Austral'
  const disp = i.fondo?.tipo === 'privado' ? 0.012 : DISP_TESTIGO[i.clase]
  const eps = Math.max(-2.5, Math.min(2.5, normal(r))) * disp
  const v = Number(p.precio) * (1 + eps)
  const precio = fijo(v, decs(p.precio))
  return { fuente, precio, fecha, difPct: pct(Number(precio), Number(p.precio)) }
}

// ───────────────────────── ficha del activo (maestro) ─────────────────────────

const A = {
  'INS-001': ['AAA', 'Clasificadora Andina', 2, 'Deuda soberana', 'Chile', 'Bono de la Tesorería en UF', 'T+0', { cupon: '2.00', periodicidad: 'semestral', vencimiento: '2030-03-01', duracion: '3.0' }],
  'INS-002': ['AAA', 'Clasificadora Andina', 3, 'Deuda soberana', 'Chile', 'Bono de la Tesorería en UF', 'T+0', { cupon: '2.50', periodicidad: 'semestral', vencimiento: '2035-03-01', duracion: '7.6' }],
  'INS-003': ['AAA', 'Clasificadora Andina', 2, 'Deuda soberana', 'Chile', 'Bono de la Tesorería en pesos', 'T+0', { cupon: '5.00', periodicidad: 'semestral', vencimiento: '2032-03-01', duracion: '4.6' }],
  'INS-004': ['AA+', 'Clasificadora del Pacífico', 2, 'Financiero', 'Chile', 'Bono bancario', 'T+0', { cupon: '4.50', periodicidad: 'semestral', vencimiento: '2028-06-01', duracion: '1.4' }],
  'INS-005': ['N1+', 'Clasificadora del Pacífico', 1, 'Financiero', 'Chile', 'Depósito a plazo fijo', 'T+0', { cupon: '5.10', periodicidad: 'al vencimiento', vencimiento: '2027-04-12', duracion: '0.4' }],
  'INS-006': ['BBB', 'Clasificadora del Pacífico · escala global', 3, 'Deuda corporativa', 'Estados Unidos', 'Bono extranjero · custodia internacional', 'T+2', { cupon: '5.25', periodicidad: 'semestral', vencimiento: '2031-09-15', duracion: '4.2' }],
  'INS-007': ['AA+fm', 'Clasificadora Andina', 2, 'Deuda corporativa', 'Chile', 'Cuota de fondo mutuo', 'T+1', null],
  'INS-008': ['AAfm', 'Clasificadora Andina', 3, 'Deuda corporativa', 'Global', 'Cuota de fondo mutuo', 'T+2', null],
  'INS-009': ['No aplica', 'ETF de renta fija', 3, 'Deuda corporativa', 'Global', 'ETF extranjero · custodia internacional', 'T+1', null],
  'INS-010': ['AAA', 'Clasificadora Andina', 2, 'Deuda soberana', 'Chile', 'Bono de la Tesorería en pesos', 'T+0', { cupon: '4.50', periodicidad: 'semestral', vencimiento: '2028-03-01', duracion: '1.2' }],
  'INS-011': ['Primera clase nivel 1', 'Clasificadora Andina', 6, 'Energía', 'Chile', 'Acción ordinaria', 'T+2', null],
  'INS-012': ['Primera clase nivel 2', 'Clasificadora Andina', 6, 'Consumo', 'Chile', 'Acción ordinaria', 'T+2', null],
  'INS-013': ['Primera clase nivel 1', 'Clasificadora del Pacífico', 5, 'Financiero', 'Chile', 'Acción ordinaria', 'T+2', null],
  'INS-014': ['Primera clase nivel 1', 'Clasificadora Andina', 6, 'Materiales', 'Chile', 'Acción ordinaria', 'T+2', null],
  'INS-015': ['Primera clase nivel 2', 'Clasificadora del Pacífico', 6, 'Materiales', 'Chile', 'Acción ordinaria', 'T+2', null],
  'INS-016': ['Primera clase nivel 2', 'Clasificadora Andina', 5, 'Telecomunicaciones', 'Chile', 'Acción ordinaria', 'T+2', null],
  'INS-017': ['Primera clase nivel 3', 'Clasificadora del Pacífico', 6, 'Consumo', 'Chile', 'Acción ordinaria', 'T+2', null],
  'INS-018': ['No aplica', 'ETF de renta variable', 5, 'Renta variable global', 'Estados Unidos', 'ETF extranjero · custodia internacional', 'T+1', null],
  'INS-019': ['No aplica', 'ETF de renta variable', 6, 'Renta variable global', 'Emergentes', 'ETF extranjero · custodia internacional', 'T+1', null],
  'INS-020': ['No aplica', 'ETF de renta variable', 5, 'Renta variable global', 'Europa', 'ETF extranjero · custodia internacional', 'T+1', null],
  'INS-021': ['No aplica', 'ETF de renta variable', 6, 'Renta variable global', 'Global', 'ETF extranjero · custodia internacional', 'T+1', null],
  'INS-022': ['No aplica', 'fondo de renta variable', 6, 'Renta variable local', 'Chile', 'Cuota de fondo mutuo', 'T+1', null],
  'INS-023': ['No aplica', 'fondo de renta variable', 5, 'Renta variable global', 'Global', 'Cuota de fondo mutuo', 'T+2', null],
  'INS-024': ['Primera clase nivel 3', 'Clasificadora Andina', 5, 'Deuda corporativa', 'Chile', 'Cuota de fondo de inversión', 'T+2', null],
  'INS-025': ['Primera clase nivel 3', 'Clasificadora del Pacífico', 5, 'Inmobiliario', 'Chile', 'Cuota de fondo de inversión', 'T+2', null],
  'INS-026': ['No aplica', 'fondo privado', 6, 'Capital privado', 'Global', 'Cuota de fondo privado · custodia internacional', 'según llamado de capital', null],
  'INS-027': ['No aplica', 'fondo privado', 5, 'Infraestructura', 'Global', 'Cuota de fondo privado · custodia internacional', 'según llamado de capital', null],
  'INS-028': ['No aplica', 'caja', 1, 'Caja y equivalentes', 'Chile', 'Saldo en cuenta', 'T+0', null],
  'INS-029': ['No aplica', 'caja', 1, 'Caja y equivalentes', 'Estados Unidos', 'Saldo en cuenta · custodia internacional', 'T+0', null],
  'INS-030': ['AAfm', 'Clasificadora Andina', 1, 'Caja y equivalentes', 'Chile', 'Cuota de fondo mutuo', 'T+0', null],
  'INS-031': ['AAfm', 'Clasificadora Andina', 1, 'Caja y equivalentes', 'Estados Unidos', 'Cuota de fondo mutuo', 'T+1', null],
  'INS-032': ['No aplica', 'fondo balanceado', 4, 'Multiactivo', 'Chile', 'Cuota de fondo mutuo', 'T+1', null],
  'INS-033': ['No aplica', 'fondo balanceado', 4, 'Multiactivo', 'Global', 'Cuota de fondo mutuo', 'T+2', null],
  'INS-034': ['No aplica', 'fondo balanceado', 3, 'Multiactivo', 'Chile', 'Cuota de fondo mutuo', 'T+1', null],
  'INS-035': ['No aplica', 'derivado', 5, 'Derivados', 'Chile', 'Contrato forward de monedas', 'compensación al vencimiento', { cupon: null, periodicidad: 'compensación en pesos', vencimiento: '2026-12-29', duracion: '0.1' }],
  'INS-036': ['AA', 'Clasificadora del Pacífico', 3, 'Financiero', 'Chile', 'Nota estructurada', 'T+2', { cupon: null, periodicidad: 'capital protegido al 100 % · participa del 80 % del alza de la Referencia Acciones Globales', vencimiento: '2028-12-29', duracion: '2.0' }],
  'INS-037': ['No aplica', 'ETF de materias primas', 5, 'Materias primas', 'Global', 'ETF extranjero · custodia internacional', 'T+1', null],
  'INS-038': ['No aplica', 'ETF de renta variable', 5, 'Renta variable global', 'Global', 'ETF extranjero · custodia internacional', 'T+1', null],
  'INS-039': ['AA+fm', 'Clasificadora Andina', 2, 'Deuda corporativa', 'Chile', 'Cuota de fondo mutuo', 'T+1', null],
  'INS-040': ['No aplica', 'fondo privado', 6, 'Capital privado', 'Global', 'Cuota de fondo privado · custodia internacional', 'según llamado de capital', null],
}
/** Instrumentos propios de las firmas nuevas (no están en Quillay): solo se usan si la firma los trae. */
const A_OTRAS_FIRMAS = {
  'INS-041': ['AA', 'Clasificadora del Pacífico', 2, 'Financiero', 'Chile', 'Bono bancario', 'T+0', { cupon: '4.80', periodicidad: 'semestral', vencimiento: '2029-05-01', duracion: '2.6' }],
  'INS-042': ['BBB+fi', 'Clasificadora Andina', 5, 'Inmobiliario', 'Chile', 'Cuota de fondo de inversión', 'T+2', null],
  'INS-043': ['No aplica', 'ETF de renta fija', 2, 'Deuda soberana', 'Estados Unidos', 'ETF extranjero · custodia internacional', 'T+1', null],
  'INS-044': ['Primera clase nivel 2', 'Clasificadora Andina', 6, 'Infraestructura', 'Chile', 'Acción ordinaria', 'T+2', null],
}

/** Nemotécnico propio donde Quillay no lo trae (los de acciones vienen de Quillay). */
const NEMO = {
  'INS-001': 'TESUF-0330', 'INS-002': 'TESUF-0335', 'INS-003': 'TESCLP-0332', 'INS-004': 'CORD-B0628', 'INS-005': 'DPF-CORD-180',
  'INS-006': 'ATLAS-5.25-31', 'INS-007': 'QUEB-DLOC-A', 'INS-008': 'QUEB-DUSD-B', 'INS-009': 'GN-BAGG', 'INS-010': 'TESCLP-0328',
  'INS-018': 'GN-USEQ', 'INS-019': 'GN-EMEQ', 'INS-020': 'GN-EUEQ', 'INS-021': 'GN-TECH', 'INS-022': 'QUEB-ACCL-APV',
  'INS-023': 'QUEB-ACGL-I', 'INS-024': 'LENGA-DPRIV-A', 'INS-025': 'LENGA-RINM-B', 'INS-026': 'CUMBRE-CCII-A', 'INS-027': 'CUMBRE-INFRA-B',
  'INS-028': 'CAJA-CLP', 'INS-029': 'CAJA-USD', 'INS-030': 'QUEB-MMCLP-A', 'INS-031': 'QUEB-MMUSD-I', 'INS-032': 'QUEB-BALCLP-B',
  'INS-033': 'QUEB-BALUSD-I', 'INS-034': 'QUEB-MACON-A', 'INS-035': 'FWD-USDCLP-2612', 'INS-036': 'NOTA-CORD-PROT28', 'INS-037': 'GN-GOLD',
  'INS-038': 'GN-DIVG', 'INS-039': 'QUEB-DCP-A', 'INS-040': 'CUMBRE-FOF-A',
  'INS-041': 'MAULE-B0529', 'INS-042': 'NIRRE-AGRO-A', 'INS-043': 'GN-UST',
}
const EMISOR = { 'INS-028': 'Saldo en el custodio', 'INS-029': 'Saldo en el custodio' }
const FONDO_PRIVADO = {
  'INS-026': { patrimonio: '420000000', participes: 38 },
  'INS-027': { patrimonio: '655000000', participes: 51 },
  'INS-040': { patrimonio: '1180000000', participes: 112 },
}

function documentos(i) {
  const pdf = (n, f, kb) => ({ nombre: n, fecha: f, formato: `PDF · ${kb >= 1000 ? `${(kb / 1000).toFixed(1).replace('.', ',')} MB` : `${kb} KB`}` })
  switch (i.tipo) {
    case 'bono':
      return [pdf('Prospecto de emisión', '2023-11-20', 2400), pdf('Tabla de desarrollo', '2026-03-02', 180), pdf('Informe de clasificación', '2026-07-15', 640)]
    case 'deposito':
      return [pdf('Certificado del depósito', '2026-10-14', 120), pdf('Condiciones de la renovación', '2026-10-14', 95)]
    case 'nota':
      return [pdf('Hoja de términos', '2025-12-29', 410), pdf('Prospecto de la nota', '2025-12-29', 1900), pdf('Informe de valorización de noviembre', '2026-11-30', 230)]
    case 'derivado':
      return [pdf('Confirmación de la operación', '2026-06-26', 150), pdf('Contrato marco de derivados', '2024-03-11', 870)]
    case 'accion':
      return [pdf('Memoria anual 2025', '2026-04-28', 5600), pdf('Estados financieros al 30-09-2026', '2026-10-29', 1300)]
    case 'etf':
      return [pdf('Folleto del ETF', '2026-02-27', 1100), pdf('Ficha mensual de noviembre', '2026-11-30', 340)]
    case 'fondo_mutuo':
      return [pdf('Reglamento interno', '2025-08-04', 920), pdf('Folleto informativo', '2026-06-30', 280), pdf('Factsheet de noviembre', '2026-11-30', 310)]
    case 'fondo_inversion':
      return i.fondo?.tipo === 'privado'
        ? [pdf('Contrato de suscripción', '2024-05-17', 1500), pdf('Reporte trimestral al 30-09-2026', '2026-11-12', 2100), pdf('Aviso de llamado de capital', '2026-10-06', 140)]
        : [pdf('Reglamento interno', '2024-01-22', 1050), pdf('Estados financieros al 30-09-2026', '2026-10-30', 1700), pdf('Factsheet de noviembre', '2026-11-30', 300)]
    case 'caja':
      return [pdf('Contrato de custodia', '2023-09-01', 760)]
    default:
      return []
  }
}

/** Bitácora de cambios de definición del maestro en 2026 (del más antiguo al más nuevo). */
const BITACORA = [
  ['2026-01-12', 'INS-001', 'Política de precios', 'POL-05 v2', 'POL-05 v3', 'P-02'],
  ['2026-01-12', 'INS-011', 'Política de precios', 'POL-05 v2', 'POL-05 v3', 'P-02'],
  ['2026-01-12', 'INS-024', 'Política de precios', 'POL-05 v2', 'POL-05 v3', 'P-02'],
  ['2026-02-03', 'INS-018', 'Sector de reporte', 'Renta variable local', 'Renta variable global', 'P-01'],
  ['2026-02-03', 'INS-019', 'Región', 'Latinoamérica', 'Emergentes', 'P-01'],
  ['2026-03-02', 'INS-001', 'Tabla de desarrollo', 'versión 2023', 'versión 2026', 'P-03'],
  ['2026-03-18', 'INS-008', 'Fuente de precio', 'Valor cuota de la administradora', 'Cartola Atlas Global Custody', 'P-01'],
  ['2026-04-06', 'INS-037', 'Clase de activo', 'Renta variable', 'Otros', 'P-03'],
  ['2026-04-06', 'INS-037', 'Sector de reporte', 'Renta variable global', 'Materias primas', 'P-03'],
  ['2026-05-11', 'INS-022', 'Serie', 'Serie A', 'Serie APV', 'P-01'],
  ['2026-06-08', 'INS-026', 'Política de precios', 'POL-05 v3', 'POL-05 v3 · fondo con NAV semanal', 'P-02'],
  ['2026-06-26', 'INS-035', 'Vencimiento', '29-06-2026', '29-12-2026', 'P-03'],
  ['2026-07-15', 'INS-004', 'Rating', 'AA', 'AA+', 'P-01'],
  ['2026-08-10', 'INS-012', 'Nemotécnico', 'RETAIL-A', 'RETAILAU', 'P-03'],
  ['2026-08-24', 'INS-033', 'Región', 'Estados Unidos', 'Global', 'P-01'],
  ['2026-09-07', 'INS-025', 'Fuente de precio', 'Cartola del custodio', 'Valor cuota de la administradora', 'P-03'],
  ['2026-09-21', 'INS-040', 'Sector de reporte', 'Renta variable global', 'Capital privado', 'P-01'],
  ['2026-10-14', 'INS-005', 'Vencimiento', '13-10-2026', '12-04-2027', 'P-03'],
  ['2026-10-14', 'INS-005', 'Tasa', '5,40 %', '5,10 %', 'P-03'],
  ['2026-10-19', 'INS-016', 'Sector de reporte', 'Consumo', 'Telecomunicaciones', 'P-01'],
  ['2026-11-04', 'INS-036', 'Testigo de precio', 'Vector de precios Proveedor Austral', 'Sin segunda fuente', 'P-02'],
  ['2026-11-09', 'INS-029', 'Custodios', 'Atlas Global Custody', 'Atlas Global Custody · Puerto Valores', 'P-01'],
  ['2026-11-23', 'INS-027', 'Región', 'Estados Unidos', 'Global', 'P-03'],
  ['2026-11-26', 'INS-015', 'Tolerancia de precio', '10,0 %', '12,0 %', 'P-02'],
].map(([fecha, instrumentoId, campo, antes, despues, personaId], k) => ({
  id: `BIT-${String(k + 1).padStart(3, '0')}`,
  fecha,
  instrumentoId,
  campo,
  antes,
  despues,
  personaId,
}))

function fechaDesde(r, desde, dias) {
  const d = new Date(`${desde}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + Math.floor(r() * dias))
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10)
}

// ───────────────────────── armado ─────────────────────────

const instrumentos = {}
for (const i of Q.instrumentos) {
  const id = i.id
  const p = precios[id]
  const v = vol3a(id)
  const dia = camino(id, v)
  const ed = edades(id)
  const estados = ed.map((e) => (e > p.politica.maxEdad ? 's' : 'o')).join('')
  // mayor variación de un día hábil al siguiente (el 02-11 se compara con el cierre de octubre)
  const serie = Q.seriesPrecio[id]
  const previo = [serie[serie.length - 2].valor, ...dia]
  let salto = { pct: '0.00', fecha: DIAS[0] }
  let max = -1
  for (let k = 0; k < DIAS.length; k++) {
    const a = Number(previo[k])
    const b = Number(previo[k + 1])
    const r = a === 0 ? 0 : (b - a) / Math.abs(a)
    if (Math.abs(r) > max + 1e-12) {
      max = Math.abs(r)
      salto = { pct: fijo(r * 100, 2), fecha: DIAS[k] }
    }
  }
  const [rating, clasificadora, riesgo, sector, region, tipoDeposito, liquidacion, terminos] = A[id] ?? A_OTRAS_FIRMAS[id]
  const r = prng(`maestro-${id}`)
  const altaPor = r() < 0.5 ? 'P-01' : 'P-03'
  const alta = fechaDesde(r, '2023-06-01', 180)
  const revision = fechaDesde(r, '2026-01-15', 300)
  const eventos = BITACORA.filter((b) => b.instrumentoId === id)
  const ultimo = eventos[eventos.length - 1]
  const edicion = ultimo && ultimo.fecha > revision ? { fecha: ultimo.fecha, personaId: ultimo.personaId } : { fecha: revision, personaId: 'P-02' }
  instrumentos[id] = {
    precio: {
      // Quillay no trae la variación del mes de la caja ni del forward: caja 0; forward, contra el valor absoluto de octubre.
      variacionMesPct:
        p.variacionMesPct === null
          ? fijo(((Number(p.precio) - Number(serie[serie.length - 2].valor)) / Math.abs(Number(serie[serie.length - 2].valor))) * 100, 2)
          : null,
      cartola: cartola(id, dia),
      testigo: testigo(id),
      diario: {
        precios: dia,
        estados,
        rezagoMedio: fijo(ed.reduce((a, b) => a + b, 0) / ed.length, 1),
        diasConDesfase: [...estados].filter((x) => x === 's').length,
        mayorSalto: salto,
      },
    },
    vol3a: v,
    activo: {
      nemotecnico: i.nemotecnico ? null : NEMO[id],
      emisor: EMISOR[id] ?? null,
      rating,
      clasificadora,
      riesgo,
      sector,
      region,
      tipoDeposito,
      liquidacion,
      indexacion: i.moneda === 'CLF' ? 'reajustable en UF' : 'sin indexación',
      terminos,
      fondo: FONDO_PRIVADO[id] ?? null,
      alta: { fecha: alta, personaId: altaPor },
      revision: { fecha: revision, personaId: 'P-02' },
      ultimaEdicion: edicion,
      documentos: documentos(i),
    },
  }
}

// Resumen del mes para la nota de Insights (cliente): promedios y recuentos sobre los 40 instrumentos.
const xs = Object.entries(instrumentos)
const rez = xs.reduce((a, [, x]) => a + Number(x.precio.diario.rezagoMedio), 0) / xs.length
const mayor = xs
  .filter(([id]) => instr[id].tipo !== 'derivado')
  .sort((a, b) => Math.abs(Number(b[1].precio.diario.mayorSalto.pct)) - Math.abs(Number(a[1].precio.diario.mayorSalto.pct)))[0]
const resumenMes = {
  dias: DIAS.length,
  rezagoMedio: fijo(rez, 1),
  diasConDesfase: xs.reduce((a, [, x]) => a + x.precio.diario.diasConDesfase, 0),
  instrumentosConDesfase: xs.filter(([, x]) => x.precio.diario.diasConDesfase > 0).length,
  difierenDeCartola: xs.filter(([, x]) => x.precio.cartola.difPct !== '0.00').length,
  mayorSalto: { instrumentoId: mayor[0], ...mayor[1].precio.diario.mayorSalto },
}

const SECTORES = [...new Set(Object.values(A).map((a) => a[3]))].sort((a, b) => a.localeCompare(b, 'es'))
const REGIONES = [...new Set(Object.values(A).map((a) => a[4]))].sort((a, b) => a.localeCompare(b, 'es'))

const out = {
  rotulo: 'Dato propio de varenne: cartola y testigo por instrumento, indicadores diarios de noviembre y ficha del maestro',
  corte: CORTE,
  dias: DIAS,
  resumenMes,
  opciones: { sector: SECTORES, region: REGIONES },
  bitacora: BITACORA,
  instrumentos,
}
escribirExtra('precios-extra', `${JSON.stringify(out, null, 1)}\n`)
console.log('precios-extra.json', DIAS.length, 'días', resumenMes)
