// Genera las firmas que atiende el BPO además de Quillay Patrimonial, con la misma forma e invariantes que
// src/datos/quillay.json (tipo DatosApex de src/varenne/tipos.ts):
//
//   src/datos/extra/firmas/<FIRMA-ID>.json   un DatosApex completo por firma
//   src/datos/extra/firmas/catalogo.json     catálogo liviano de las 4 firmas (id, nombre, tipo, conteos)
//
// Port de /home/user/varenne/scripts/demo-apex/generar-datos.ts (rama demo-apex-2026-12-04) con decimal.js.
// Determinista: cada firma tiene su semilla entera (mulberry32); no hay Math.random ni float en importes.
// El mercado es uno solo: instrumentos, precios, series de precio y tipos de cambio se leen de quillay.json
// (que no se modifica) y se suman unos pocos instrumentos propios con su propia semilla de mercado.
//
// Uso: node scripts/generar-firmas.mjs            (escribe las 3 firmas nuevas y el catálogo)
//      node scripts/generar-firmas.mjs --check    (falla si algún archivo versionado difiere)
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import Decimal from 'decimal.js'

const D0 = Decimal.clone({ precision: 128, toExpNeg: -31, toExpPos: 64 })
const d = (v) => new D0(v)
const CERO = d(0)
const CIEN = d(100)
const HU = D0.ROUND_HALF_UP
const Q = JSON.parse(fs.readFileSync('src/datos/quillay.json', 'utf8'))
const CLASES_RAIZ = ['renta_fija', 'renta_variable', 'alternativos', 'caja', 'multiactivo', 'derivados', 'otros']
const DIR = 'src/datos/extra/firmas'

// ───────────────────────── calendario (igual al del generador original) ─────────────────────────
function finDeMes(anio, mes) {
  const ultimo = new Date(Date.UTC(anio, mes, 0)).getUTCDate()
  return `${anio}-${String(mes).padStart(2, '0')}-${String(ultimo).padStart(2, '0')}`
}
const CIERRES = []
for (let a = 2023, m = 12; a < 2026 || (a === 2026 && m <= 11); ) {
  CIERRES.push(finDeMes(a, m))
  m++
  if (m === 13) {
    m = 1
    a++
  }
}
const CORTE = '2026-11-30'
const ULTIMOS_12 = CIERRES.slice(-12)
const FERIADOS_M1 = new Set(['2026-09-18', '2026-09-19', '2026-10-12', '2026-10-31', '2026-11-01', '2026-12-08'])
const esHabil = (iso) => {
  const dia = new Date(`${iso}T12:00:00Z`).getUTCDay()
  return dia !== 0 && dia !== 6 && !FERIADOS_M1.has(iso)
}
const sumarDias = (iso, n) => {
  const f = new Date(`${iso}T12:00:00Z`)
  f.setUTCDate(f.getUTCDate() + n)
  return f.toISOString().slice(0, 10)
}
function edadHabil(fechaPrecio, corte) {
  let n = 0
  for (let x = sumarDias(fechaPrecio, 1); x <= corte; x = sumarDias(x, 1)) if (esHabil(x)) n++
  return n
}
function habilAntes(iso, k) {
  let x = iso
  while (!esHabil(x)) x = sumarDias(x, -1)
  for (let i = 0; i < k; i++) {
    x = sumarDias(x, -1)
    while (!esHabil(x)) x = sumarDias(x, -1)
  }
  return x
}
const mesDe = (iso) => iso.slice(0, 7)

// ───────────────────────── redondeos y pesos ─────────────────────────
const decMoneda = (m) => (m === 'CLP' ? 0 : 2)
const r = (x, dp) => x.toDecimalPlaces(dp, HU)
const s = (x, dp) => r(x, dp).toFixed(dp)
const sumar = (xs) => xs.reduce((a, b) => a.plus(b), CERO)
function pesos(valores, dp) {
  const total = sumar(valores)
  if (total.isZero()) return valores.map(() => d(0).toFixed(dp))
  const paso = d(`1e-${dp}`)
  const exactos = valores.map((v) => v.div(total).times(CIEN))
  const redondos = exactos.map((x) => r(x, dp))
  let faltan = CIEN.minus(sumar(redondos)).div(paso).toDecimalPlaces(0, HU)
  const orden = exactos
    .map((x, i) => ({ i, resto: x.minus(redondos[i]) }))
    .sort((a, b) => (faltan.isNegative() ? a.resto.cmp(b.resto) : b.resto.cmp(a.resto)) || a.i - b.i)
  let k = 0
  while (!faltan.isZero() && orden.length > 0) {
    const o = orden[k % orden.length]
    const signo = faltan.isNegative() ? -1 : 1
    redondos[o.i] = redondos[o.i].plus(paso.times(signo))
    faltan = faltan.minus(signo)
    k++
  }
  return redondos.map((x) => x.toFixed(dp))
}
const pct = (parte, total, dp) => (total.isZero() ? d(0).toFixed(dp) : s(parte.div(total).times(CIEN), dp))

// ───────────────────────── azar entero determinista ─────────────────────────
function crearAzar(semillaInicial) {
  let semilla = semillaInicial
  const u32 = () => {
    semilla = (semilla + 0x6d2b79f5) | 0
    let t = semilla
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return (t ^ (t >>> 14)) >>> 0
  }
  const entre = (a, b) => a + (u32() % (b - a + 1))
  const elegir = (xs) => xs[u32() % xs.length]
  const bp = (a, b) => d(entre(a, b)).div(10000)
  return { u32, entre, elegir, bp }
}

// ───────────────────────── mercado común ─────────────────────────
// Ingresos (dividendos, cupones, distribuciones) por instrumento del universo de Quillay: meses y rango en pb.
const RENTA = {
  'INS-001': [[3, 9], [90, 110]], 'INS-002': [[3, 9], [100, 120]], 'INS-003': [[6, 12], [220, 260]], 'INS-004': [[6, 12], [240, 280]],
  'INS-006': [[5, 11], [220, 250]], 'INS-009': [[3, 6, 9, 12], [70, 90]], 'INS-010': [[6, 12], [210, 240]], 'INS-011': [[5], [250, 420]],
  'INS-012': [[4], [180, 300]], 'INS-013': [[3], [400, 560]], 'INS-014': [[5, 11], [120, 220]], 'INS-015': [[5], [150, 260]],
  'INS-016': [[4], [300, 450]], 'INS-017': [[5], [150, 230]], 'INS-018': [[3, 6, 9, 12], [30, 40]], 'INS-019': [[6, 12], [80, 120]],
  'INS-020': [[6, 12], [90, 130]], 'INS-024': [[3, 6, 9, 12], [150, 190]], 'INS-025': [[3, 9], [180, 220]], 'INS-027': [[6, 12], [150, 200]],
  'INS-038': [[3, 6, 9, 12], [80, 110]],
  'INS-041': [[6, 12], [230, 270]], 'INS-043': [[3, 6, 9, 12], [60, 80]], 'INS-044': [[5], [200, 320]],
}
const prep = (tipo) => ({
  identidad: 'Disponible',
  terminos: tipo === 'nota' ? 'Preliminar' : tipo === 'caja' ? 'No aplica' : 'Disponible',
  flujos: tipo === 'bono' ? 'Disponible' : tipo === 'nota' ? 'No soportado' : tipo === 'derivado' ? 'No evaluado' : 'No aplica',
  publicar: tipo === 'nota' ? 'Falta' : 'Disponible',
})
/** Instrumentos propios de las firmas nuevas (no están en Quillay). */
const PROPIOS = [
  { id: 'INS-041', nombre: 'Bono Banco Maule 2029', isin: 'ZZEJ00000415', nemotecnico: null, clase: 'renta_fija', subclase: 'Local', tipo: 'bono', moneda: 'CLP', emisor: 'Banco Maule', mercado: 'Mercado M1', decimalesCantidad: 0, fondo: null, precio0: '1006.40', rango: [-50, 80] },
  { id: 'INS-042', nombre: 'Fondo de inversión agrícola del sur', isin: 'ZZEJ00000423', nemotecnico: null, clase: 'alternativos', subclase: 'Local', tipo: 'fondo_inversion', moneda: 'CLP', emisor: 'Ñirre Capital AGF', mercado: 'Mercado M1', decimalesCantidad: 4, fondo: { tipo: 'inversion_publico', administradora: 'Ñirre Capital AGF', serie: 'Serie A', patrimonio: '31700000000', participes: 244, compromiso: null, llamado: null, distribuido: null, nav: null }, precio0: '10120.0000', rango: [10, 110] },
  { id: 'INS-043', nombre: 'ETF bonos del Tesoro de Estados Unidos', isin: 'ZZEJ00000431', nemotecnico: null, clase: 'renta_fija', subclase: 'Internacional', tipo: 'etf', moneda: 'USD', emisor: 'Gestora Norte', mercado: 'Mercado M2', decimalesCantidad: 0, fondo: null, precio0: '94.15', rango: [-130, 140] },
  { id: 'INS-044', nombre: 'Naviera Austral', isin: 'ZZEJ00000449', nemotecnico: 'NAVIERAA', clase: 'renta_variable', subclase: 'Local', tipo: 'accion', moneda: 'CLP', emisor: 'Naviera Austral S.A.', mercado: 'Mercado M1', decimalesCantidad: 0, fondo: null, precio0: '1564.00', rango: [-680, 720] },
]
const INSTR_BASE = [
  ...Q.instrumentos,
  ...PROPIOS.map(({ precio0, rango, ...x }) => ({ ...x, preparacion: prep(x.tipo) })),
]
// Series de precio: las de Quillay tal cual; las propias con la semilla del mercado.
const SERIE = {}
for (const [id, pts] of Object.entries(Q.seriesPrecio)) SERIE[id] = Object.fromEntries(pts.map((p) => [p.fecha, d(p.valor)]))
{
  const az = crearAzar(20261201)
  for (const x of PROPIOS) {
    let p = d(x.precio0)
    SERIE[x.id] = {}
    for (const c of CIERRES) {
      SERIE[x.id][c] = p
      p = r(p.times(d(1).plus(az.bp(x.rango[0], x.rango[1]))), 4)
    }
  }
}
const FX = {}
for (const t of Q.tiposDeCambio) {
  FX[t.fecha] ??= {}
  FX[t.fecha][t.par === 'USD/CLP' ? 'usd' : 'uf'] = d(t.valor)
}
const fxId = (par, fecha) => `FX-${par}-${fecha.replaceAll('-', '')}`
function aBase(monto, moneda, base, fecha) {
  const t = FX[fecha]
  if (moneda === base) return { valor: monto, fxRateId: null }
  if (base === 'CLP' && moneda === 'USD') return { valor: monto.times(t.usd), fxRateId: fxId('USDCLP', fecha) }
  if (base === 'CLP' && moneda === 'CLF') return { valor: monto.times(t.uf), fxRateId: fxId('UFCLP', fecha) }
  throw new Error(`conversión no soportada ${moneda}→${base}`)
}
const pr = (id, c) => {
  const v = SERIE[id]?.[c]
  if (v === undefined) throw new Error(`precio ${id} ${c}`)
  return v
}
const CAJA_CLP = 'INS-028'
const CAJA_USD = 'INS-029'
const FORWARD = 'INS-035'
const INMOB = 'INS-025'
const CRECIM = 'INS-026'
const LENGA = 'INS-015'
const MINERA = 'INS-014'
const ETF_DIV = 'INS-038'
const PRECIO_Q = new Map(Q.precios.map((p) => [p.instrumentoId, p]))
const politicaClase = {
  renta_fija: { maxEdad: 3, arrastre: 5, tolerancia: '2,0 %', version: 'POL-05 v3' },
  renta_variable: { maxEdad: 1, arrastre: 3, tolerancia: '12,0 %', version: 'POL-05 v3' },
  alternativos: { maxEdad: 22, arrastre: 30, tolerancia: '8,0 %', version: 'POL-05 v3' },
  caja: { maxEdad: 1, arrastre: 1, tolerancia: '0,5 %', version: 'POL-05 v3' },
  multiactivo: { maxEdad: 1, arrastre: 3, tolerancia: '6,0 %', version: 'POL-05 v3' },
  derivados: { maxEdad: 1, arrastre: 1, tolerancia: '15,0 %', version: 'POL-05 v3' },
  otros: { maxEdad: 3, arrastre: 5, tolerancia: '6,0 %', version: 'POL-05 v3' },
}
/** Precio al corte del mercado: el de Quillay para su universo; los propios se resuelven igual que el original. */
function precioMercado(i) {
  const q = PRECIO_Q.get(i.id)
  if (q) return { fecha: q.fecha, categoria: q.categoria, base: q }
  const f = i.moneda === 'USD' ? '2026-11-27' : habilAntes(CORTE, 0)
  const pol = politicaClase[i.clase]
  const edad = edadHabil(f, CORTE)
  const categoria = edad > pol.maxEdad && edad > pol.arrastre ? 'DESFASADO' : edad > pol.maxEdad ? 'ARRASTRADO' : 'OK'
  return { fecha: f, categoria, base: null }
}
const varMes = (id) => {
  const a = pr(id, '2026-10-31')
  const b = pr(id, CORTE)
  if (id === CAJA_CLP || id === CAJA_USD || a.isZero() || id === FORWARD) return null
  return s(b.div(a).minus(1).times(CIEN), 2)
}
const rotuloMes = (iso) => {
  const n = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][Number(iso.slice(5, 7)) - 1]
  return `${n[0].toUpperCase()}${n.slice(1)} ${iso.slice(0, 4)}`
}
const fechaCL = (iso) => `${iso.slice(8, 10)}-${iso.slice(5, 7)}-${iso.slice(0, 4)}`
const MESES_VISIBLES = ['2026-11-30', '2026-10-31', '2026-09-30', '2026-08-31', '2026-07-31', '2026-06-30']
const VENTANAS = [
  ...MESES_VISIBLES.map((m) => ({ id: mesDe(m), rotulo: rotuloMes(m), desde: CIERRES[CIERRES.indexOf(m) - 1] })),
  { id: 'ytd', rotulo: 'En el año', desde: '2025-12-31' },
  { id: '12m', rotulo: 'Últimos 12 meses', desde: '2025-11-30' },
  { id: 'inicio', rotulo: 'Desde el inicio', desde: '2023-12-31' },
]
const hastaDe = (v) => (v.length === 7 ? MESES_VISIBLES.find((m) => mesDe(m) === v) : CORTE)
const ETIQ_CLASE = { renta_fija: 'Renta fija', renta_variable: 'Renta variable', alternativos: 'Alternativos', caja: 'Caja', multiactivo: 'Multiactivo', derivados: 'Derivados', otros: 'Otros' }
const ETIQ_MONEDA = { CLP: 'Peso chileno', USD: 'Dólar', CLF: 'UF' }

// ───────────────────────── personas y custodios comunes ─────────────────────────
/** El equipo del BPO es el mismo para todas las firmas que atiende. */
const EQUIPO_BPO = Q.personas.filter((p) => p.rol === 'bpo_operator')
const CUSTODIOS = {
  'CUS-AND': Q.custodios.find((c) => c.id === 'CUS-AND'),
  'CUS-PUE': Q.custodios.find((c) => c.id === 'CUS-PUE'),
  'CUS-ATL': Q.custodios.find((c) => c.id === 'CUS-ATL'),
  'CUS-MAU': { id: 'CUS-MAU', nombre: 'Maule Custodia', calendario: 'Calendario M1', baseCaja: 'Fecha de liquidación', tieneTotales: true },
  'CUS-BRI': { id: 'CUS-BRI', nombre: 'Brisa International Custody', calendario: 'Calendario M2', baseCaja: 'Fecha de operación', tieneTotales: false },
}

// ───────────────────────── firmas ─────────────────────────
const FIRMAS = [
  {
    id: 'ORG-EJ-02',
    nombre: 'Arrayán Family Office',
    tipo: 'family_office',
    descripcion: 'Multi family office con sociedades de inversión y fideicomisos',
    semilla: 20261202,
    perimetro: { singular: 'familia', plural: 'familias' },
    personas: [
      { id: 'P-10', nombre: 'Rosario Pizarro', rol: 'org_admin', funcion: 'Socia · administradora de la firma' },
      { id: 'P-11', nombre: 'Gaspar Ugarte', rol: 'family_viewer', funcion: 'Gerente de relación' },
      { id: 'P-12', nombre: 'Antonia Bascuñán', rol: 'family_viewer', funcion: 'Gerenta de relación' },
      { id: 'P-13', nombre: 'Nicolás Cárcamo', rol: 'family_viewer', funcion: 'Gerente de relación' },
    ],
    custodios: ['CUS-AND', 'CUS-MAU', 'CUS-ATL'],
    locales: ['CUS-AND', 'CUS-MAU'],
    usd: 'CUS-ATL',
    nombres: ['Familia Aldunate', 'Familia Balmaceda', 'Familia Correa', 'Familia Del Solar', 'Familia Errázuriz', 'Familia Figueroa', 'Familia Goycoolea', 'Familia Huidobro', 'Familia Izquierdo', 'Familia Lyon', 'Familia Matte', 'Familia Novoa', 'Familia Ossandón', 'Familia Prieto', 'Familia Riesco', 'Familia Subercaseaux', 'Familia Tagle', 'Familia Undurraga', 'Familia Valdés', 'Familia Walker', 'Familia Yrarrázaval', 'Familia Zañartu'],
    distrib: [2, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1],
    pUsd: 4, // de cada 10 familias con 2 carteras, cuántas tienen la segunda en dólares
    usdSolas: [3, 11, 18], // familias de 1 cartera cuya cartera es en dólares (índice 0-based)
    aperturas: { C05: '2024-06-30', C12: '2025-03-31', C19: '2025-09-30', C27: '2026-01-31' },
    segundaLocal: 3, // cada cuántas carteras en pesos se abre una segunda cuenta local
    valorClp: [600, 4200],
    valorUsd: [500, 3800],
    pendienteC: 'C04',
    sinClasC: 'C09',
  },
  {
    id: 'ORG-EJ-03',
    nombre: 'Canelo Wealth',
    tipo: 'wealth_manager',
    descripcion: 'Wealth manager: un cliente por relación, sin grafo de propiedad',
    semilla: 20261203,
    perimetro: { singular: 'cliente', plural: 'clientes' },
    personas: [
      { id: 'P-10', nombre: 'Ignacio Vergara', rol: 'org_admin', funcion: 'Director · administrador de la firma' },
      { id: 'P-11', nombre: 'Florencia Arce', rol: 'family_viewer', funcion: 'Asesora patrimonial' },
      { id: 'P-12', nombre: 'Benjamín Toro', rol: 'family_viewer', funcion: 'Asesor patrimonial' },
    ],
    custodios: ['CUS-PUE', 'CUS-BRI', 'CUS-ATL'],
    locales: ['CUS-PUE'],
    usd: 'CUS-BRI',
    nombres: ['Matías Olavarría', 'Constanza Reyes', 'Diego Sepúlveda', 'Josefina Urrutia', 'Felipe Contreras', 'Catalina Bravo', 'Joaquín Espinoza', 'Trinidad Lagos', 'Vicente Morales', 'Amanda Cortés', 'Sebastián Vial', 'Emilia Fuentes', 'Cristóbal Navarro', 'Isidora Peña', 'Andrés Salinas', 'Magdalena Rojas', 'Rodrigo Aravena', 'Paula Henríquez', 'Alonso Gutiérrez', 'Renata Mella'],
    distrib: [1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1],
    pUsd: 10,
    usdSolas: [1, 4, 7, 9, 13, 15, 18],
    aperturas: { C03: '2024-12-31', C08: '2025-06-30', C14: '2025-10-31', C20: '2026-03-31' },
    segundaLocal: 0,
    valorClp: [250, 1900],
    valorUsd: [300, 2600],
    pendienteC: 'C02',
    sinClasC: 'C06',
  },
  {
    id: 'ORG-EJ-04',
    nombre: 'Peumo Capital',
    tipo: 'family_office',
    descripcion: 'Family office con mandatos discrecionales y asesoría',
    semilla: 20261204 + 3,
    perimetro: { singular: 'familia', plural: 'familias' },
    personas: [
      { id: 'P-10', nombre: 'Elena Montecinos', rol: 'org_admin', funcion: 'Gerenta general · administradora de la firma' },
      { id: 'P-11', nombre: 'Raimundo Ossa', rol: 'family_viewer', funcion: 'Banquero' },
      { id: 'P-12', nombre: 'Javiera Leiva', rol: 'family_viewer', funcion: 'Banquera' },
    ],
    custodios: ['CUS-AND', 'CUS-PUE', 'CUS-ATL'],
    locales: ['CUS-PUE', 'CUS-AND'],
    usd: 'CUS-ATL',
    nombres: ['Familia Amunátegui', 'Familia Bezanilla', 'Familia Cruzat', 'Familia Domínguez', 'Familia Echenique', 'Familia Fontaine', 'Familia Grez', 'Familia Hurtado', 'Familia Infante', 'Familia Jiménez', 'Familia Kast', 'Familia Lira', 'Familia Mackenna', 'Familia Orrego', 'Familia Puga', 'Familia Rozas', 'Familia Santa María', 'Familia Vicuña'],
    distrib: [2, 1, 2, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1],
    pUsd: 6,
    usdSolas: [5, 12],
    aperturas: { C06: '2024-09-30', C13: '2025-06-30', C21: '2025-12-31' },
    segundaLocal: 4,
    valorClp: [450, 3600],
    valorUsd: [400, 3200],
    pendienteC: 'C01',
    sinClasC: 'C08',
  },
]

const PERFILES = Q.perfiles
const REFERENCIAS = Q.referencias
const NOMBRES_CARTERA = {
  CLP: ['Patrimonial pesos', 'Renta pesos', 'Crecimiento pesos', 'Previsional', 'Herencia', 'Largo plazo'],
  USD: ['Internacional dólar', 'Global dólar', 'Reserva dólar'],
}

// ───────────────────────── generador de una firma ─────────────────────────
function generarFirma(F) {
  const { u32, entre, elegir, bp } = crearAzar(F.semilla)
  const instrumentos = INSTR_BASE.map((i) => structuredClone(i))
  const ins = (id) => {
    const x = instrumentos.find((i) => i.id === id)
    if (!x) throw new Error(`instrumento ${id}`)
    return x
  }
  const personas = [...EQUIPO_BPO, ...F.personas]
  const banqueros = F.personas.map((p) => p.id)
  const admin = F.personas.find((p) => p.rol === 'org_admin')
  const custodios = F.custodios.map((id) => CUSTODIOS[id])
  const nombreCus = (id) => CUSTODIOS[id].nombre
  const familias = F.nombres.map((n, i) => ({ id: `F${String(i + 1).padStart(2, '0')}`, nombre: n, banqueroId: banqueros[i % banqueros.length] }))
  const corto = (f) => f.nombre.replace(/^Familia /, '')

  // carteras
  const carteras = []
  const cuentas = []
  {
    let n = 0
    let dobles = 0
    familias.forEach((f, fi) => {
      const k = F.distrib[fi] ?? 1
      const usadas = new Set()
      if (k === 2) dobles++
      for (let j = 0; j < k; j++) {
        n++
        const id = `C${String(n).padStart(2, '0')}`
        const moneda = k === 1 ? (F.usdSolas.includes(fi) ? 'USD' : 'CLP') : j === 1 && dobles % 10 < F.pUsd ? 'USD' : 'CLP'
        let base = elegir(NOMBRES_CARTERA[moneda])
        while (usadas.has(base)) base = elegir(NOMBRES_CARTERA[moneda])
        usadas.add(base)
        carteras.push({ id, codigo: `PRT-${String(5100 + Number(F.id.slice(-2)) * 1000 + n * 7)}`, familiaId: f.id, nombre: `${corto(f)} · ${base}`, monedaBase: moneda, perfilId: elegir(['PER-CON', 'PER-MOD', 'PER-MOD', 'PER-AGR']), apertura: F.aperturas[id] ?? '2023-12-31', cuentaIds: [] })
      }
    })
  }
  const car = (id) => carteras.find((c) => c.id === id)
  const universo = (moneda, clase, conDolares = true) =>
    instrumentos
      .filter((i) => i.clase === clase)
      .filter((i) => (moneda === 'USD' ? i.moneda === 'USD' : conDolares || i.moneda !== 'USD'))
      .filter((i) => i.id !== CAJA_CLP && i.id !== CAJA_USD && i.id !== FORWARD)
      .map((i) => i.id)

  const estado = {}
  const asignaCuenta = {}
  for (const c of carteras) {
    const perfil = PERFILES.find((p) => p.id === c.perfilId)
    const caja = c.monedaBase === 'CLP' ? CAJA_CLP : CAJA_USD
    const valorInicial = c.monedaBase === 'CLP' ? d(entre(F.valorClp[0], F.valorClp[1])).times(1_000_000) : d(entre(F.valorUsd[0], F.valorUsd[1])).times(1000)
    const t = new Map()
    const conDolares = c.monedaBase === 'USD' || Number(c.id.slice(1)) % 2 === 0
    const elegidos = []
    for (const clase of CLASES_RAIZ) {
      const obj = d(perfil.objetivo[clase])
      if (clase === 'caja') {
        elegidos.push({ id: caja, peso: obj.minus(2) })
        elegidos.push({ id: elegir(universo(c.monedaBase, 'caja', conDolares)), peso: d(2) })
        continue
      }
      if (obj.isZero()) continue
      const u = universo(c.monedaBase, clase, conDolares)
      if (u.length === 0) {
        elegidos.push({ id: caja, peso: obj })
        continue
      }
      const k = Math.min(u.length, clase === 'renta_variable' ? entre(1, 2) : clase === 'renta_fija' ? entre(1, 2) : 1)
      const pool = [...u]
      const cuantos = []
      for (let q = 0; q < k; q++) cuantos.push(pool.splice(u32() % pool.length, 1)[0])
      for (const id of cuantos) elegidos.push({ id, peso: obj.div(cuantos.length) })
    }
    if (c.monedaBase === 'CLP' && Number(c.id.slice(1)) % 5 === 0) elegidos.push({ id: FORWARD, peso: CERO })
    const ap = c.apertura
    for (const e of elegidos) {
      const i = ins(e.id)
      if (i.id === FORWARD) {
        t.set(i.id, { cantidad: d(entre(2, 6)).times(250000), costoBase: CERO, costoInstr: CERO })
        continue
      }
      const monto = valorInicial.times(e.peso).div(CIEN)
      const unidadBase = aBase(pr(i.id, ap), i.moneda, c.monedaBase, ap).valor
      const cantidad = r(monto.div(unidadBase), i.decimalesCantidad)
      if (cantidad.isZero()) continue
      const previa = t.get(i.id)
      const costoBase = r(cantidad.times(unidadBase), decMoneda(c.monedaBase))
      const costoInstr = cantidad.times(pr(i.id, ap))
      t.set(i.id, previa ? { cantidad: previa.cantidad.plus(cantidad), costoBase: previa.costoBase.plus(costoBase), costoInstr: previa.costoInstr.plus(costoInstr) } : { cantidad, costoBase, costoInstr })
    }
    estado[c.id] = { t }
  }

  // cuentas: una local por cartera en pesos (y otra en el custodio en dólares si hay instrumentos en dólares)
  const nuevaCuenta = (c, custodioId, moneda) => {
    const id = `CTA-${String(cuentas.length + 1).padStart(3, '0')}`
    cuentas.push({ id, carteraId: c.id, familiaId: c.familiaId, custodioId, moneda, referencia: `•••• ${String(1000 + ((cuentas.length * 7919 + Number(F.id.slice(-2)) * 131) % 9000)).slice(-4)}` })
    c.cuentaIds.push(id)
    return id
  }
  let enPesos = 0
  for (const c of carteras) {
    const fi = Number(c.familiaId.slice(1))
    const local = F.locales[fi % F.locales.length]
    const tieneUsd = [...estado[c.id].t.keys()].some((id) => ins(id).moneda === 'USD')
    asignaCuenta[c.id] = {}
    if (c.monedaBase === 'USD') {
      const a = nuevaCuenta(c, fi % 4 === 0 && F.custodios.includes('CUS-ATL') && F.usd !== 'CUS-ATL' ? 'CUS-ATL' : F.usd, 'USD')
      for (const id of estado[c.id].t.keys()) asignaCuenta[c.id][id] = a
    } else {
      enPesos++
      const a = nuevaCuenta(c, local, 'CLP')
      const b = tieneUsd ? nuevaCuenta(c, F.usd, 'USD') : null
      for (const id of estado[c.id].t.keys()) asignaCuenta[c.id][id] = ins(id).moneda === 'USD' && b ? b : a
      // Algunas carteras en pesos tienen una segunda cuenta local, en el otro custodio: la renta fija local va allí.
      if (F.segundaLocal > 0 && enPesos % F.segundaLocal === 0 && F.locales.length > 1) {
        const otro = F.locales.find((x) => x !== local)
        const id2 = nuevaCuenta(c, otro, 'CLP')
        for (const iid of estado[c.id].t.keys()) if (ins(iid).clase === 'renta_fija' && ins(iid).moneda !== 'USD') asignaCuenta[c.id][iid] = id2
      }
    }
  }
  const cta = (id) => cuentas.find((c) => c.id === id)

  // simulación mensual
  const historia = {}
  const movimientos = []
  const VENTANA_MOV = new Set(['2026-09-30', '2026-10-31', '2026-11-30'])
  let nMov = 0
  // Cola proporcional a la firma: además del abono «ABONO VARIOS REF 4471» (F.sinClasC), una glosa sin regla por cada
  // ~4 familias, en carteras posteriores a F.sinClasC (así el primer «sin_clasificar» sigue siendo el de 4471) y de
  // familias distintas. Montos fijos por índice: no consumen la semilla.
  const SIN_CLAS_EXTRA = (() => {
    const desde = carteras.findIndex((c) => c.id === F.sinClasC) + 1
    const vistas = new Set([carteras[desde - 1]?.familiaId])
    const cand = carteras.slice(desde).filter((c) => c.id !== F.pendienteC && !vistas.has(c.familiaId) && vistas.add(c.familiaId))
    const n = Math.max(2, Math.round(familias.length / 4) - 1)
    const paso = Math.max(1, Math.floor(cand.length / n))
    return new Map(
      cand
        .filter((_, k) => k % paso === 0)
        .slice(0, n)
        .map((c, k) => [c.id, k]),
    )
  })()
  const GLOSAS_SIN_CLAS = ['ABONO VARIOS REF 5520', 'TRASPASO INTERNO REF 0917', 'ABONO SWIFT REF 7734', 'CARGO OPERACION REF 2290', 'ABONO DEPOSITO REF 6105', 'ABONO VARIOS REF 8836']
  const FECHAS_SIN_CLAS = ['2026-11-18', '2026-11-20', '2026-11-24', '2026-11-25', '2026-11-27', '2026-11-28']
  const valorar = (c, fecha) => {
    const porInstr = new Map()
    let total = CERO
    for (const [id, t] of estado[c.id].t) {
      const v = r(aBase(t.cantidad.times(pr(id, fecha)), ins(id).moneda, c.monedaBase, fecha).valor, decMoneda(c.monedaBase))
      porInstr.set(id, { cantidad: t.cantidad, valor: v })
      total = total.plus(v)
    }
    return { total, porInstr }
  }
  const caja = (c) => (c.monedaBase === 'CLP' ? CAJA_CLP : CAJA_USD)
  const moverCaja = (c, monto) => {
    const t = estado[c.id].t
    const id = caja(c)
    const x = t.get(id) ?? { cantidad: CERO, costoBase: CERO, costoInstr: CERO }
    t.set(id, { cantidad: x.cantidad.plus(monto), costoBase: x.costoBase.plus(monto), costoInstr: x.costoInstr.plus(monto) })
    if (!asignaCuenta[c.id][id]) asignaCuenta[c.id][id] = c.cuentaIds[0]
  }
  const glosa = (tipo, instr) => {
    const n = instr ? ins(instr).nombre.toUpperCase() : ''
    switch (tipo) {
      case 'aporte':
        return 'ABONO TRANSFERENCIA TITULAR'
      case 'retiro':
        return 'CARGO TRANSFERENCIA A CTA CTE'
      case 'dividendo':
        return `DIVIDENDO ${n}`.slice(0, 42)
      case 'cupon':
        return `CORTE CUPON ${n}`.slice(0, 42)
      case 'comision':
        return 'COMISION ADMINISTRACION'
      case 'compra':
        return `COMPRA ${n}`.slice(0, 42)
      case 'venta':
        return `VENTA ${n}`.slice(0, 42)
      default:
        return 'ABONO VARIOS'
    }
  }
  const registrar = (c, fin, tipo, monto, extra = {}) => {
    if (!VENTANA_MOV.has(fin)) return null
    nMov++
    const instr = extra.instrumentoId ?? null
    const cuentaId = instr ? (asignaCuenta[c.id][instr] ?? c.cuentaIds[0]) : c.cuentaIds[0]
    const categoria = tipo === 'aporte' || tipo === 'retiro' ? 'Flujo externo' : tipo === 'dividendo' || tipo === 'cupon' ? 'Ingreso' : tipo === 'comision' ? 'Gasto' : tipo === 'sin_clasificar' ? 'Sin categoría' : 'Inversión'
    const m = {
      id: `MOV-${String(nMov).padStart(5, '0')}`,
      fecha: extra.fecha ?? habilAntes(fin, entre(0, 4)),
      liquidacion: tipo === 'compra' || tipo === 'venta' ? fin : null,
      carteraId: c.id,
      cuentaId,
      familiaId: c.familiaId,
      custodioId: cta(cuentaId).custodioId,
      tipo,
      glosaOrigen: extra.glosaOrigen ?? glosa(tipo, instr),
      instrumentoId: instr,
      cantidad: extra.cantidad ?? null,
      monto: s(monto, decMoneda(c.monedaBase)),
      moneda: c.monedaBase,
      estado: extra.estado ?? 'confirmado',
      excluirNav: false,
      fuenteInterna: tipo === 'comision',
      categoria,
      itemId: null,
    }
    movimientos.push(m)
    return m
  }
  for (const c of carteras) {
    const meses = []
    const ini = CIERRES.indexOf(c.apertura)
    const v0 = valorar(c, c.apertura)
    meses.push({ fecha: c.apertura, valor: v0.total, flujo: CERO, pendiente: CERO, ingresos: CERO, gastos: CERO, fraccion: null, porInstr: v0.porInstr })
    for (let k = ini + 1; k < CIERRES.length; k++) {
      const fin = CIERRES[k]
      const mes = Number(fin.slice(5, 7))
      const dp = decMoneda(c.monedaBase)
      const antes = valorar(c, fin)
      let ingresos = CERO
      let gastos = CERO
      let flujo = CERO
      let pendiente = CERO
      for (const [id, t] of [...estado[c.id].t]) {
        const renta = RENTA[id]
        if (!renta || !renta[0].includes(mes) || t.cantidad.lte(0)) continue
        const porUnidad = pr(id, fin).times(bp(renta[1][0], renta[1][1]))
        const enBase = r(aBase(t.cantidad.times(porUnidad), ins(id).moneda, c.monedaBase, fin).valor, dp)
        if (enBase.lte(0)) continue
        ingresos = ingresos.plus(enBase)
        moverCaja(c, enBase)
        registrar(c, fin, ins(id).clase === 'renta_fija' && ins(id).tipo === 'bono' ? 'cupon' : 'dividendo', enBase, { instrumentoId: id })
      }
      const comision = r(antes.total.times('0.0004'), dp)
      gastos = gastos.plus(comision)
      moverCaja(c, comision.neg())
      registrar(c, fin, 'comision', comision.neg())
      const dado = entre(1, 24)
      if (dado <= 2 || (VENTANA_MOV.has(fin) && dado <= 5)) {
        const aporte = antes.total.times(bp(300, 1200))
        const redondo = c.monedaBase === 'CLP' ? r(aporte.div(1_000_000), 0).times(1_000_000) : r(aporte.div(1000), 0).times(1000)
        if (redondo.gt(0)) {
          moverCaja(c, redondo)
          flujo = flujo.plus(redondo)
          registrar(c, fin, 'aporte', redondo)
        }
      } else if (dado >= 22) {
        const t = estado[c.id].t.get(caja(c))
        const disponible = t ? t.cantidad.times('0.6') : CERO
        const retiro = c.monedaBase === 'CLP' ? r(disponible.div(1_000_000), 0).times(1_000_000) : r(disponible.div(1000), 0).times(1000)
        if (retiro.gt(0)) {
          moverCaja(c, retiro.neg())
          flujo = flujo.minus(retiro)
          registrar(c, fin, 'retiro', retiro.neg())
        }
      }
      if (fin === '2026-10-31' && Number(c.id.slice(1)) % 4 === 1) {
        const t = estado[c.id].t.get(caja(c))
        const conUsd = c.monedaBase === 'USD' || Number(c.id.slice(1)) % 2 === 0
        const objetivo = universo(c.monedaBase, 'renta_variable', conUsd).find((id) => estado[c.id].t.has(id)) ?? universo(c.monedaBase, 'renta_variable', conUsd)[0]
        const i = ins(objetivo)
        const unidad = aBase(pr(objetivo, fin), i.moneda, c.monedaBase, fin).valor
        const q = t ? r(t.cantidad.times('0.35').div(unidad), 0).minus(1) : CERO
        if (q.gt(0)) {
          const pago = r(q.times(unidad), dp)
          moverCaja(c, pago.neg())
          const x = estado[c.id].t.get(objetivo) ?? { cantidad: CERO, costoBase: CERO, costoInstr: CERO }
          estado[c.id].t.set(objetivo, { cantidad: x.cantidad.plus(q), costoBase: x.costoBase.plus(pago), costoInstr: x.costoInstr.plus(q.times(pr(objetivo, fin))) })
          if (!asignaCuenta[c.id][objetivo]) asignaCuenta[c.id][objetivo] = i.moneda === 'USD' ? c.cuentaIds[c.cuentaIds.length - 1] : c.cuentaIds[0]
          registrar(c, fin, 'compra', pago.neg(), { instrumentoId: objetivo, cantidad: q.toFixed(0) })
        }
      }
      if (fin === '2026-09-30' && Number(c.id.slice(1)) % 6 === 2) {
        const rv = [...estado[c.id].t.keys()].find((id) => ins(id).clase === 'renta_variable')
        if (rv) {
          const x = estado[c.id].t.get(rv)
          const q = r(x.cantidad.div(2), ins(rv).decimalesCantidad)
          const unidad = aBase(pr(rv, fin), ins(rv).moneda, c.monedaBase, fin).valor
          const cobro = r(q.times(unidad), dp)
          const fr = q.div(x.cantidad)
          estado[c.id].t.set(rv, { cantidad: x.cantidad.minus(q), costoBase: r(x.costoBase.times(d(1).minus(fr)), dp), costoInstr: x.costoInstr.times(d(1).minus(fr)) })
          moverCaja(c, cobro)
          registrar(c, fin, 'venta', cobro, { instrumentoId: rv, cantidad: q.toFixed(ins(rv).decimalesCantidad) })
        }
      }
      if (fin === CORTE && c.id === F.pendienteC) {
        const monto = c.monedaBase === 'CLP' ? d(85_000_000) : d(120_000)
        moverCaja(c, monto)
        pendiente = pendiente.plus(monto)
        registrar(c, fin, 'aporte', monto, { estado: 'pendiente_confirmar', glosaOrigen: 'ABONO TRANSFERENCIA 27-11', fecha: '2026-11-27' })
      }
      if (fin === CORTE && c.id === F.sinClasC) {
        const monto = c.monedaBase === 'CLP' ? d(12_450_000) : d(18_250)
        moverCaja(c, monto)
        pendiente = pendiente.plus(monto)
        registrar(c, fin, 'sin_clasificar', monto, { estado: 'sin_clasificar', glosaOrigen: 'ABONO VARIOS REF 4471', fecha: '2026-11-26' })
      }
      if (fin === CORTE && SIN_CLAS_EXTRA.has(c.id)) {
        const k = SIN_CLAS_EXTRA.get(c.id)
        const glosaOrigen = GLOSAS_SIN_CLAS[k % GLOSAS_SIN_CLAS.length]
        const signo = glosaOrigen.startsWith('CARGO') ? -1 : 1
        const monto = (c.monedaBase === 'CLP' ? d(3_150_000 + k * 1_870_000) : d(4_200 + k * 2_350)).times(signo)
        moverCaja(c, monto)
        pendiente = pendiente.plus(monto)
        registrar(c, fin, 'sin_clasificar', monto, { estado: 'sin_clasificar', glosaOrigen, fecha: FECHAS_SIN_CLAS[k % FECHAS_SIN_CLAS.length] })
      }
      const despues = valorar(c, fin)
      const previo = meses[meses.length - 1]
      const fraccion = previo.valor.isZero() ? null : r(despues.total.minus(flujo).minus(pendiente).div(previo.valor).minus(1), 8)
      meses.push({ fecha: fin, valor: despues.total, flujo, pendiente, ingresos, gastos, fraccion, porInstr: despues.porInstr })
    }
    historia[c.id] = meses
  }

  // precios al corte (mercado común)
  const mercado = Object.fromEntries(instrumentos.map((i) => [i.id, precioMercado(i)]))

  // posiciones
  const corteH = (id) => historia[id].find((m) => m.fecha === CORTE)
  const posiciones = []
  for (const c of carteras) {
    const h = corteH(c.id)
    const ids = [...estado[c.id].t.keys()].filter((id) => !estado[c.id].t.get(id).cantidad.isZero())
    const ps = pesos(ids.map((id) => h.porInstr.get(id).valor), 2)
    ids.forEach((id, k) => {
      const t = estado[c.id].t.get(id)
      const i = ins(id)
      const valor = h.porInstr.get(id).valor
      const conv = aBase(d(1), i.moneda, c.monedaBase, CORTE)
      const dp = decMoneda(c.monedaBase)
      const costo = r(t.costoBase, dp)
      const noReal = valor.minus(costo)
      const divs = sumar(movimientos.filter((m) => m.carteraId === c.id && m.instrumentoId === id && (m.tipo === 'dividendo' || m.tipo === 'cupon') && m.fecha.startsWith('2026-11')).map((m) => d(m.monto)))
      const cuentaId = asignaCuenta[c.id][id] ?? c.cuentaIds[0]
      posiciones.push({
        id: `POS-${c.id}-${id.slice(4)}`,
        carteraId: c.id,
        cuentaId,
        custodioId: cta(cuentaId).custodioId,
        instrumentoId: id,
        clase: i.clase,
        monedaInstrumento: i.moneda,
        monedaBase: c.monedaBase,
        cantidad: t.cantidad.toFixed(i.decimalesCantidad),
        precio: pr(id, CORTE).toFixed(i.tipo === 'caja' ? 0 : 4),
        fechaPrecio: mercado[id].fecha,
        categoriaPrecio: mercado[id].categoria,
        fxRateId: conv.fxRateId,
        valor: valor.toFixed(dp),
        costo: costo.toFixed(dp),
        costoMedio: t.cantidad.isZero() || t.costoInstr.isZero() ? '0.0000' : s(t.costoInstr.div(t.cantidad), 4),
        noRealizado: noReal.toFixed(dp),
        noRealizadoPct: costo.isZero() ? null : s(noReal.div(costo).times(CIEN), 2),
        dividendosPeriodo: divs.toFixed(dp),
        variacionPrecioPct: varMes(id),
        peso: ps[k],
        porMes: ULTIMOS_12.filter((f) => f >= c.apertura).map((f) => {
          const pi = historia[c.id].find((x) => x.fecha === f)?.porInstr.get(id)
          const ant = CIERRES[CIERRES.indexOf(f) - 1]
          const vp = ant && id !== CAJA_CLP && id !== CAJA_USD && id !== FORWARD && !pr(id, ant).isZero() ? s(pr(id, f).div(pr(id, ant)).minus(1).times(CIEN), 2) : null
          return { fecha: f, cantidad: (pi?.cantidad ?? CERO).toFixed(i.decimalesCantidad), valor: (pi?.valor ?? CERO).toFixed(dp), variacionPrecioPct: vp }
        }),
      })
    })
  }

  // rentabilidades y series
  const rentabilidades = []
  for (const c of carteras) {
    const h = historia[c.id]
    for (const v of VENTANAS) {
      const hasta = hastaDe(v.id)
      const antesDeApertura = v.desde < c.apertura
      const desde = antesDeApertura ? c.apertura : v.desde
      if (v.id.length === 7 && antesDeApertura) {
        rentabilidades.push({ carteraId: c.id, ventana: v.id, rotulo: v.rotulo, desde: v.desde, hasta, pct: null, fraccion: null, estado: 'Preliminar', motivo: `La cartera abrió el ${fechaCL(c.apertura)}`, subperiodos: [] })
        continue
      }
      const tramo = h.filter((m) => m.fecha > desde && m.fecha <= hasta)
      const subs = tramo.map((m) => m.fraccion.toFixed(8))
      const pendiente = tramo.some((m) => !m.pendiente.isZero())
      const rotulo = antesDeApertura || v.id === 'inicio' ? `Desde el inicio (${fechaCL(c.apertura)})` : v.rotulo
      if (pendiente) {
        rentabilidades.push({ carteraId: c.id, ventana: v.id, rotulo, desde, hasta, pct: null, fraccion: null, estado: 'Pendiente de calcular', motivo: 'Hay movimientos pendientes de confirmar en el período', subperiodos: subs })
        continue
      }
      const fr = r(subs.reduce((a, x) => a.times(d(1).plus(x)), d(1)).minus(1), 8)
      rentabilidades.push({ carteraId: c.id, ventana: v.id, rotulo, desde, hasta, pct: s(fr.times(CIEN), 2), fraccion: fr.toFixed(8), estado: 'Preliminar', motivo: null, subperiodos: subs })
    }
  }
  const series = carteras.map((c) => ({
    carteraId: c.id,
    meses: historia[c.id].map((m) => ({
      fecha: m.fecha,
      valor: m.valor.toFixed(decMoneda(c.monedaBase)),
      flujoNeto: m.flujo.toFixed(decMoneda(c.monedaBase)),
      ingresos: m.ingresos.toFixed(decMoneda(c.monedaBase)),
      gastos: m.gastos.toFixed(decMoneda(c.monedaBase)),
      fraccion: m.pendiente.isZero() ? (m.fraccion ? m.fraccion.toFixed(8) : null) : null,
      pct: m.pendiente.isZero() && m.fraccion ? s(m.fraccion.times(CIEN), 2) : null,
    })),
  }))

  // alcances
  function puenteDe(cs, v, moneda) {
    const hasta = hastaDe(v.id)
    let inicial = CERO, aportes = CERO, retiros = CERO, ingresos = CERO, gastos = CERO, pendiente = CERO, final = CERO
    let aperturasDentro = 0
    for (const c of cs) {
      const h = historia[c.id]
      const desdeC = v.desde < c.apertura ? c.apertura : v.desde
      if (hasta <= c.apertura) continue
      const ini = h.find((m) => m.fecha === desdeC)
      if (v.desde < c.apertura) {
        aportes = aportes.plus(ini.valor)
        aperturasDentro++
      } else inicial = inicial.plus(ini.valor)
      for (const m of h.filter((x) => x.fecha > desdeC && x.fecha <= hasta)) {
        if (m.flujo.gte(0)) aportes = aportes.plus(m.flujo)
        else retiros = retiros.plus(m.flujo.neg())
        ingresos = ingresos.plus(m.ingresos)
        gastos = gastos.plus(m.gastos)
        pendiente = pendiente.plus(m.pendiente)
      }
      final = final.plus(h.find((m) => m.fecha === hasta).valor)
    }
    const valorizacion = final.minus(inicial).minus(aportes).plus(retiros).minus(ingresos).plus(gastos).minus(pendiente)
    const cuadra = inicial.plus(aportes).minus(retiros).plus(ingresos).minus(gastos).plus(valorizacion).plus(pendiente).eq(final)
    const dp = decMoneda(moneda)
    const lineas = [
      { clave: 'inicial', etiqueta: 'Patrimonio inicial', monto: inicial.toFixed(dp), motivo: null },
      { clave: 'aportes', etiqueta: aperturasDentro > 0 ? `Aportes (incluye la apertura de ${aperturasDentro} cartera${aperturasDentro > 1 ? 's' : ''})` : 'Aportes', monto: aportes.toFixed(dp), motivo: null },
      { clave: 'retiros', etiqueta: 'Retiros', monto: retiros.neg().toFixed(dp), motivo: null },
      { clave: 'ingresos', etiqueta: 'Dividendos e intereses', monto: ingresos.toFixed(dp), motivo: null },
      { clave: 'gastos', etiqueta: 'Gastos y comisiones', monto: gastos.neg().toFixed(dp), motivo: null },
      { clave: 'valorizacion', etiqueta: 'Valorización', monto: valorizacion.toFixed(dp), motivo: null },
      { clave: 'cambiario', etiqueta: 'Efecto cambiario', monto: null, motivo: 'El cierre no separa el efecto cambiario: va dentro de Valorización' },
      { clave: 'pendiente', etiqueta: 'Pendiente de confirmar', monto: pendiente.isZero() ? null : pendiente.toFixed(dp), motivo: pendiente.isZero() ? 'Sin movimientos pendientes de confirmar en el período' : null },
      { clave: 'final', etiqueta: 'Patrimonio final', monto: final.toFixed(dp), motivo: null },
    ]
    return { lineas, flujos: aportes.minus(retiros), resultado: final.minus(inicial).minus(aportes).plus(retiros).minus(pendiente), cuadra }
  }
  function resumen(cs, moneda) {
    const idsC = new Set(cs.map((c) => c.id))
    const ps = posiciones.filter((p) => idsC.has(p.carteraId))
    const dp = decMoneda(moneda)
    const valores = ps.map((p) => d(p.valor))
    const patrimonio = sumar(valores)
    const pesosPos = pesos(valores, 2)
    const pesoPosicion = {}
    ps.forEach((p, k) => (pesoPosicion[p.id] = pesosPos[k]))
    const hijo = (p) => ({ id: p.id, etiqueta: `${ins(p.instrumentoId).nombre}${cs.length > 1 ? ` · ${car(p.carteraId).nombre}` : ''}`, valor: p.valor, peso: pesoPosicion[p.id], variacionPrecioPct: p.variacionPrecioPct })
    const porClave = (claves, de, etiqueta) => {
      const vals = claves.map((k) => sumar(ps.filter((p) => de(p) === k).map((p) => d(p.valor))))
      const pw = pesos(vals, 1)
      return claves.map((k, j) => ({ clave: k, etiqueta: etiqueta(k), valor: vals[j].toFixed(dp), peso: pw[j], hijos: ps.filter((p) => de(p) === k).sort((a, b) => d(b.valor).cmp(d(a.valor))).map(hijo) }))
    }
    const clase = porClave(CLASES_RAIZ, (p) => p.clase, (k) => ETIQ_CLASE[k])
    const monedasI = ['CLP', 'CLF', 'USD'].filter((m) => ps.some((p) => p.monedaInstrumento === m))
    const monedaA = porClave(monedasI, (p) => p.monedaInstrumento, (k) => ETIQ_MONEDA[k])
    const custIds = custodios.map((x) => x.id).filter((id) => ps.some((p) => p.custodioId === id))
    const custVals = custIds.map((id) => sumar(ps.filter((p) => p.custodioId === id).map((p) => d(p.valor))))
    const custPesos = pesos(custVals, 1)
    const ctas = cuentas.filter((x) => idsC.has(x.carteraId))
    const ctaVals = ctas.map((x) => sumar(ps.filter((p) => p.cuentaId === x.id).map((p) => d(p.valor))))
    const ctaPesos = pesos(ctaVals, 2)
    const custodio = custIds.map((id, j) => ({
      clave: id,
      etiqueta: nombreCus(id),
      valor: custVals[j].toFixed(dp),
      peso: custPesos[j],
      hijos: ctas
        .map((x, k) => ({ x, k }))
        .filter(({ x }) => x.custodioId === id && ps.some((p) => p.cuentaId === x.id))
        .map(({ x, k }) => ({ id: x.id, etiqueta: `${car(x.carteraId).nombre} · cuenta ${x.referencia}`, valor: ctaVals[k].toFixed(dp), peso: ctaPesos[k], variacionPrecioPct: null })),
    }))
    const ventanas = {}
    for (const v of VENTANAS) {
      const p = puenteDe(cs, v, moneda)
      ventanas[v.id] = { flujosNetos: p.flujos.toFixed(dp), resultado: p.resultado.toFixed(dp), puente: p.lineas, cuadra: p.cuadra }
    }
    const evolucion = ULTIMOS_12.map((f) => {
      const vivas = cs.filter((c) => c.apertura <= f)
      const porClase = CLASES_RAIZ.map((cl) =>
        sumar(
          vivas.flatMap((c) => {
            const m = historia[c.id].find((x) => x.fecha === f)
            if (!m) return []
            return [...m.porInstr.entries()].filter(([id]) => ins(id).clase === cl).map(([, x]) => x.valor)
          }),
        ),
      )
      const pw = pesos(porClase, 1)
      const pes = {}
      CLASES_RAIZ.forEach((cl, j) => (pes[cl] = pw[j]))
      return { fecha: f, pesos: pes, patrimonio: sumar(porClase).toFixed(dp), carteras: vivas.length, parcial: vivas.length < cs.length }
    })
    const porInstrumento = new Map()
    for (const p of ps) if (p.clase !== 'caja') porInstrumento.set(p.instrumentoId, (porInstrumento.get(p.instrumentoId) ?? CERO).plus(p.valor))
    const mayor = [...porInstrumento.entries()].sort((a, b) => b[1].cmp(a[1]))[0]
    return {
      moneda,
      patrimonio: patrimonio.toFixed(dp),
      carteras: cs.length,
      carterasIds: cs.map((c) => c.id),
      posiciones: ps.length,
      costo: sumar(ps.map((p) => d(p.costo))).toFixed(dp),
      noRealizado: sumar(ps.map((p) => d(p.noRealizado))).toFixed(dp),
      dividendosPeriodo: sumar(ps.map((p) => d(p.dividendosPeriodo))).toFixed(dp),
      asignacion: { clase, moneda: monedaA, custodio },
      porCustodio: custIds.map((id, j) => ({ custodioId: id, valor: custVals[j].toFixed(dp), posiciones: ps.filter((p) => p.custodioId === id).length })),
      pesoPosicion,
      ventanas,
      evolucion,
      serie: evolucion.map((e) => ({ fecha: e.fecha, valor: e.patrimonio })),
      coherencia: { sumaLineas: sumar(valores).toFixed(dp), patrimonio: patrimonio.toFixed(dp), diferencia: sumar(valores).minus(patrimonio).toFixed(dp), pesosSuman: sumar(clase.map((x) => d(x.peso))).toFixed(1) },
      concentracion: { mayorInstrumento: mayor ? { id: mayor[0], peso: pct(mayor[1], patrimonio, 2) } : null, posicionesListadas: ps.length },
    }
  }
  function alcanceDe(clave, tipo, id, nombre, padre, hijos, cs) {
    const monedas = ['CLP', 'USD']
      .filter((m) => cs.some((c) => c.monedaBase === m))
      .map((m) => {
        const enMoneda = cs.filter((c) => c.monedaBase === m)
        const base = resumen(enMoneda, m)
        const grupos =
          tipo === 'organizacion'
            ? familias.map((f) => ({ clave: `familia:${f.id}`, cs: enMoneda.filter((c) => c.familiaId === f.id) })).filter((g) => g.cs.length > 0)
            : tipo === 'familia'
              ? enMoneda.map((c) => ({ clave: `cartera:${c.id}`, cs: [c] }))
              : []
        const valores = grupos.map((g) => sumar(posiciones.filter((p) => g.cs.some((c) => c.id === p.carteraId)).map((p) => d(p.valor))))
        const pw = pesos(valores, 1)
        return { ...base, componentes: grupos.map((g, k) => ({ clave: g.clave, patrimonio: valores[k].toFixed(decMoneda(m)), peso: pw[k] })) }
      })
    return { clave, tipo, id, nombre, padre, hijos, monedas }
  }
  const alcances = {}
  alcances.organizacion = alcanceDe('organizacion', 'organizacion', null, `${F.nombre} · todas las ${F.perimetro.plural}`, null, familias.map((f) => `familia:${f.id}`), carteras)
  for (const f of familias) {
    const cs = carteras.filter((c) => c.familiaId === f.id)
    alcances[`familia:${f.id}`] = alcanceDe(`familia:${f.id}`, 'familia', f.id, f.nombre, 'organizacion', cs.map((c) => `cartera:${c.id}`), cs)
  }
  for (const c of carteras) alcances[`cartera:${c.id}`] = alcanceDe(`cartera:${c.id}`, 'cartera', c.id, c.nombre, `familia:${c.familiaId}`, [], [c])

  // flujos de caja por mes
  const flujos = []
  for (const c of carteras) {
    for (const f of ['2026-09-30', '2026-10-31', '2026-11-30']) {
      const ms = movimientos.filter((m) => m.carteraId === c.id && m.fecha.slice(0, 7) === f.slice(0, 7))
      const suma = (t, estados = ['confirmado']) => sumar(ms.filter((m) => t.includes(m.tipo) && estados.includes(m.estado)).map((m) => d(m.monto)))
      const dp = decMoneda(c.monedaBase)
      const cajaCierre = historia[c.id].find((m) => m.fecha === f).porInstr.get(caja(c))?.valor ?? CERO
      flujos.push({ carteraId: c.id, mes: f.slice(0, 7), aportes: suma(['aporte']).toFixed(dp), retiros: suma(['retiro']).toFixed(dp), ingresos: suma(['dividendo', 'cupon']).toFixed(dp), gastos: suma(['comision']).toFixed(dp), sinClasificar: suma(['sin_clasificar', 'aporte'], ['sin_clasificar', 'pendiente_confirmar']).toFixed(dp), cajaCierre: cajaCierre.toFixed(dp), moneda: c.monedaBase })
    }
  }

  // precios al corte de la firma (mercado común; el NAV de los fondos privados sale de las tenencias de la firma)
  const precios = instrumentos.map((i) => {
    const m = mercado[i.id]
    if (m.base) return structuredClone(m.base)
    const pol = politicaClase[i.clase]
    return { instrumentoId: i.id, precio: pr(i.id, CORTE).toFixed(i.tipo === 'caja' ? 0 : 4), moneda: i.moneda, fecha: m.fecha, fuente: i.moneda === 'USD' ? 'Cartola Atlas Global Custody' : i.fondo ? 'Valor cuota de la administradora' : 'Cartola del custodio', categoria: m.categoria, edad: edadHabil(m.fecha, CORTE), politica: pol, fuentesCorroboran: 2, ajuste: null, variacionMesPct: varMes(i.id) }
  })
  const seriesPrecio = {}
  for (const i of instrumentos) seriesPrecio[i.id] = CIERRES.map((c) => ({ fecha: c, valor: pr(i.id, c).toFixed(4) }))
  for (const i of instrumentos.filter((x) => x.fondo?.tipo === 'privado')) {
    const valor = sumar(posiciones.filter((p) => p.instrumentoId === i.id).map((p) => d(p.cantidad).times(p.precio)))
    const llamado = sumar(posiciones.filter((p) => p.instrumentoId === i.id).map((p) => d(p.cantidad)))
    i.fondo = { ...i.fondo, compromiso: r(llamado.times('1.6'), 2).toFixed(2), llamado: r(llamado, 2).toFixed(2), distribuido: r(llamado.times('0.12'), 2).toFixed(2), nav: r(valor, 2).toFixed(2) }
  }

  // cola, entregas y conciliación
  const cola = []
  let nItem = 0
  const codigo = (fecha) => `INC-${fecha.replaceAll('-', '')}-${String(++nItem).padStart(4, '0')}`
  const cuentaDiaId = (cuentaId) => `CD-${cuentaId}-20261130`
  const item = (x, fecha) => {
    const it = { ...x, codigo: codigo(fecha), actividad: x.actividad ?? [{ en: x.abiertoEn, quien: 'Proceso automático', que: 'Abrió el ítem' }] }
    // orden de claves igual al de quillay.json
    const ordenado = { tipo: it.tipo, clase: it.clase, causa: it.causa, ownerSide: it.ownerSide, estado: it.estado, espera: it.espera, asignadoA: it.asignadoA, propuestoPor: it.propuestoPor, titulo: it.titulo, detalle: it.detalle, familiaId: it.familiaId, carteraId: it.carteraId, cuentaId: it.cuentaId, instrumentoId: it.instrumentoId, cuentaDia: it.cuentaDia, abiertoEn: it.abiertoEn, residual: it.residual, pregunta: it.pregunta, propuesta: it.propuesta, codigo: it.codigo, actividad: it.actividad }
    cola.push(ordenado)
    return ordenado
  }
  const nombrePersona = (id) => personas.find((p) => p.id === id).nombre
  const cuentasUsd = cuentas.filter((x) => x.moneda === 'USD')
  const descuadres = [cuentas[2], cuentas[9], cuentasUsd[1] ?? cuentas[14]]
  const itemsDescuadre = descuadres.map((x, k) => {
    const monto = x.moneda === 'CLP' ? d([-1_250_400, 384_000, -52_110][k]) : d(['-1840.55', '412.00', '-96.30'][k])
    return item(
      {
        tipo: 'reconciliation_break',
        clase: 'Diferencia de cuadre',
        causa: k === 0 ? 'Movimiento del custodio sin registrar en el libro' : k === 1 ? 'Diferencia de precio entre cartola y libro' : 'Comisión cobrada por el custodio sin regla',
        ownerSide: 'bpo',
        estado: k === 0 ? 'investigando' : k === 1 ? 'esperando_aprobacion' : 'abierto',
        espera: k === 1 ? 'aprobacion' : null,
        asignadoA: k === 0 ? 'P-01' : k === 1 ? 'P-03' : null,
        propuestoPor: k === 1 ? 'P-03' : null,
        titulo: k === 1 ? 'Proponer cierre con residual: diferencia de precio explicada' : 'La caja de la cartola no cuadra con el libro',
        detalle: 'QC-03 compara el saldo de caja de la cartola del custodio con el libro al corte. La diferencia supera la tolerancia del contrato de la fuente.',
        familiaId: x.familiaId,
        carteraId: x.carteraId,
        cuentaId: x.id,
        instrumentoId: null,
        cuentaDia: cuentaDiaId(x.id),
        abiertoEn: `2026-12-0${k + 1}T09:${10 + k * 7}:00-03:00`,
        residual: { monto: monto.toFixed(decMoneda(x.moneda)), moneda: x.moneda, fecha: CORTE },
        pregunta: null,
        propuesta: k === 0 ? { texto: 'Vincular el cargo del 28-11 de la cartola con el movimiento del libro del 29-11.', certeza: 'media' } : null,
        ...(k === 1
          ? {
              actividad: [
                { en: '2026-12-02T09:17:00-03:00', quien: 'Proceso automático', que: 'Abrió el ítem (QC-03 en falla)' },
                { en: '2026-12-02T11:05:00-03:00', quien: `${nombrePersona('P-03')} · bpo_operator`, que: 'Tomó el ítem' },
                { en: '2026-12-02T12:40:00-03:00', quien: `${nombrePersona('P-03')} · bpo_operator`, que: 'Propuso cierre con residual; vence la excepción el 31-12-2026' },
              ],
            }
          : {}),
      },
      `2026-12-0${k + 1}`,
    )
  })
  const movSin = movimientos.find((m) => m.estado === 'sin_clasificar' && m.glosaOrigen === 'ABONO VARIOS REF 4471')
  const itSin = item(
    { tipo: 'mapping_required', clase: 'Movimiento no identificado', causa: 'Glosa del custodio sin regla de equivalencia', ownerSide: 'bpo', estado: 'esperando_cliente', espera: 'cliente', asignadoA: 'P-01', propuestoPor: null, titulo: 'Abono «ABONO VARIOS REF 4471» sin clasificar', detalle: 'La glosa no tiene regla vigente con la llave (feed, valor de origen, moneda, tipo de información). Se preguntó a la firma qué es.', familiaId: movSin.familiaId, carteraId: movSin.carteraId, cuentaId: movSin.cuentaId, instrumentoId: null, cuentaDia: cuentaDiaId(movSin.cuentaId), abiertoEn: '2026-12-01T08:52:00-03:00', residual: null, pregunta: null, propuesta: { texto: 'Aporte del titular (flujo externo)', certeza: 'media' } },
    '2026-12-01',
  )
  movSin.itemId = itSin.codigo
  const tenedores = (iid) => posiciones.filter((p) => p.instrumentoId === iid)
  const ctaAmbigua = tenedores(ETF_DIV)[0] ? cta(tenedores(ETF_DIV)[0].cuentaId) : cuentasUsd[0]
  item(
    { tipo: 'mapping_ambiguous', clase: 'Equivalencia ambigua', causa: 'Dos reglas candidatas para la misma glosa', ownerSide: 'bpo', estado: 'abierto', espera: null, asignadoA: null, propuestoPor: null, titulo: '«DIV ETF DIVID GLOB» calza con dos reglas', detalle: 'La glosa calza con «Dividendo en efectivo» y con «Reinversión de dividendo». La cuenta-día queda bloqueada hasta aprobar una regla.', familiaId: ctaAmbigua?.familiaId ?? null, carteraId: ctaAmbigua?.carteraId ?? null, cuentaId: ctaAmbigua?.id ?? null, instrumentoId: ETF_DIV, cuentaDia: ctaAmbigua ? cuentaDiaId(ctaAmbigua.id) : null, abiertoEn: '2026-12-01T09:03:00-03:00', residual: null, pregunta: null, propuesta: { texto: 'Dividendo en efectivo', certeza: 'baja' } },
    '2026-12-01',
  )
  for (const [iid, txt] of [
    [INMOB, 'Último valor disponible del 30-09-2026: supera el arrastre de la política'],
    [CRECIM, 'Valor arrastrado del 25-11-2026: dentro del arrastre, retenido'],
  ]) {
    const p = tenedores(iid)[0]
    if (!p) continue
    item(
      { tipo: 'price_stale_over_policy', clase: 'Precio fuera de política', causa: mercado[iid].categoria === 'DESFASADO' ? 'Precio desfasado' : 'Precio arrastrado', ownerSide: 'bpo', estado: 'abierto', espera: null, asignadoA: iid === INMOB ? 'P-03' : null, propuestoPor: null, titulo: `${ins(iid).nombre}: ${txt}`, detalle: `Categoría PRE-16 ${mercado[iid].categoria}. ${tenedores(iid).length} posiciones usan este precio. Mientras no se resuelva, el precio queda retenido y la cuenta-día no se certifica.`, familiaId: car(p.carteraId).familiaId, carteraId: p.carteraId, cuentaId: p.cuentaId, instrumentoId: iid, cuentaDia: cuentaDiaId(p.cuentaId), abiertoEn: '2026-12-01T08:40:00-03:00', residual: null, pregunta: null, propuesta: null },
      '2026-12-01',
    )
  }
  {
    const p = tenedores(LENGA)[0]
    if (p)
      item(
        { tipo: 'quality_control_failed', clase: 'Control de precio en falla', causa: 'Salto de precio sobre la tolerancia de la clase (QC-04)', ownerSide: 'bpo', estado: 'esperando_aprobacion', espera: 'aprobacion', asignadoA: 'P-01', propuestoPor: 'P-01', titulo: 'Forestal Lenga: salto de +18,6 % en el cierre de noviembre', detalle: 'QC-04 falla: la variación supera la tolerancia de la clase (12,0 % · POL-05 v3). Hay un ajuste de precio propuesto que espera a otra persona.', familiaId: car(p.carteraId).familiaId, carteraId: p.carteraId, cuentaId: p.cuentaId, instrumentoId: LENGA, cuentaDia: cuentaDiaId(p.cuentaId), abiertoEn: '2026-12-01T08:41:00-03:00', residual: null, pregunta: null, propuesta: null, actividad: [{ en: '2026-12-01T08:41:00-03:00', quien: 'Proceso automático', que: 'Abrió el ítem (QC-04 en falla)' }, { en: '2026-12-02T10:41:00-03:00', quien: `${nombrePersona('P-01')} · bpo_operator`, que: 'Propuso un ajuste de precio con evidencia' }] },
        '2026-12-01',
      )
  }
  const cusFaltante = F.locales[F.locales.length - 1]
  const cuentaFaltante = cuentas.find((x) => x.custodioId === cusFaltante && x.moneda === 'CLP') ?? cuentas[0]
  const nomFaltante = nombreCus(cuentaFaltante.custodioId)
  const itFalt = item(
    { tipo: 'file_missing', clase: 'Archivo no recibido', causa: 'Cartola de movimientos no recibida', ownerSide: 'bpo', estado: 'abierto', espera: 'archivo', asignadoA: 'P-03', propuestoPor: null, titulo: `${nomFaltante} no envió la cartola de movimientos de noviembre`, detalle: 'La entrega esperada no llegó. El borrador para pedirla no contiene cuentas, RUT, nombres, importes ni cantidades.', familiaId: cuentaFaltante.familiaId, carteraId: cuentaFaltante.carteraId, cuentaId: cuentaFaltante.id, instrumentoId: null, cuentaDia: cuentaDiaId(cuentaFaltante.id), abiertoEn: '2026-12-02T09:30:00-03:00', residual: null, pregunta: null, propuesta: null },
    '2026-12-02',
  )
  {
    const p = tenedores(INMOB)[1] ?? tenedores(INMOB)[0]
    if (p)
      item(
        { tipo: 'valuation_blocked', clase: 'Valorización bloqueada', causa: 'Precio retenido en una posición de la cartera', ownerSide: 'bpo', estado: 'abierto', espera: null, asignadoA: null, propuestoPor: null, titulo: 'La valorización de la cartera usa un último valor disponible', detalle: 'La corrida VAL-20261130-1 marcó la cartera como preliminar: una posición usa un precio retenido por PRE-16.', familiaId: car(p.carteraId).familiaId, carteraId: p.carteraId, cuentaId: p.cuentaId, instrumentoId: INMOB, cuentaDia: cuentaDiaId(p.cuentaId), abiertoEn: '2026-12-02T10:02:00-03:00', residual: null, pregunta: null, propuesta: null },
        '2026-12-02',
      )
  }
  const movPend = movimientos.find((m) => m.estado === 'pendiente_confirmar')
  const preg1 = item(
    { tipo: 'client_question', clase: 'Pregunta a la firma', causa: 'Confirmar la naturaleza de un abono', ownerSide: 'cliente', estado: 'esperando_cliente', espera: 'cliente', asignadoA: 'P-01', propuestoPor: null, titulo: '¿El abono del 27-11 es un aporte del titular?', detalle: 'La cartola muestra un abono que todavía no está confirmado como aporte.', familiaId: movPend.familiaId, carteraId: movPend.carteraId, cuentaId: movPend.cuentaId, instrumentoId: null, cuentaDia: cuentaDiaId(movPend.cuentaId), abiertoEn: '2026-12-02T15:20:00-03:00', residual: null, pregunta: { tipo: 'Confirmar', texto: `La cartola de noviembre muestra un abono del 27-11-2026 en la cartera ${car(movPend.carteraId).nombre}. ¿Confirmas que es un aporte del titular?`, siNoResponde: 'La rentabilidad de noviembre de esa cartera queda pendiente de calcular.', respuesta: null }, propuesta: null },
    '2026-12-02',
  )
  movPend.itemId = preg1.codigo
  item(
    { tipo: 'client_question', clase: 'Pregunta a la firma', causa: 'Aclarar un abono sin clasificar', ownerSide: 'cliente', estado: 'esperando_cliente', espera: 'cliente', asignadoA: 'P-01', propuestoPor: null, titulo: '¿Qué es el abono «ABONO VARIOS REF 4471»?', detalle: 'Pregunta vinculada al caso del movimiento sin clasificar.', familiaId: movSin.familiaId, carteraId: movSin.carteraId, cuentaId: movSin.cuentaId, instrumentoId: null, cuentaDia: cuentaDiaId(movSin.cuentaId), abiertoEn: '2026-12-01T09:15:00-03:00', residual: null, pregunta: { tipo: 'Aclarar', texto: `En noviembre llegó un abono con la glosa «ABONO VARIOS REF 4471» a la cartera ${car(movSin.carteraId).nombre}. ¿Nos cuentas de qué se trata?`, siNoResponde: 'El abono queda fuera de los flujos netos y la diferencia sigue en revisión.', respuesta: null }, propuesta: null },
    '2026-12-01',
  )
  item(
    { tipo: 'client_data_request', clase: 'Solicitud de dato a la firma', causa: 'Cartola faltante', ownerSide: 'cliente', estado: 'esperando_cliente', espera: 'cliente', asignadoA: 'P-03', propuestoPor: null, titulo: `Necesitamos la cartola de movimientos de noviembre de ${nomFaltante}`, detalle: `Relacionada con ${itFalt.codigo}.`, familiaId: cuentaFaltante.familiaId, carteraId: cuentaFaltante.carteraId, cuentaId: cuentaFaltante.id, instrumentoId: null, cuentaDia: cuentaDiaId(cuentaFaltante.id), abiertoEn: '2026-12-02T09:45:00-03:00', residual: null, pregunta: { tipo: 'Revisar', texto: `${nomFaltante} todavía no nos envió la cartola de movimientos de noviembre. ¿Puedes pedirla o indicarnos dónde descargarla?`, siNoResponde: `El cierre de noviembre de ${F.perimetro.singular === 'cliente' ? 'ese cliente' : 'esa familia'} queda frenado.`, respuesta: null }, propuesta: null },
    '2026-12-02',
  )
  {
    const conMinera = tenedores(MINERA)[0]
    const c = conMinera ? car(conMinera.carteraId) : carteras.find((x) => x.familiaId === familias[3].id)
    item(
      { tipo: 'client_question', clase: 'Pregunta a la firma', causa: 'Confirmar un dividendo', ownerSide: 'cliente', estado: 'investigando', espera: null, asignadoA: 'P-02', propuestoPor: null, titulo: '¿El dividendo de Minera Cumbre se reinvirtió?', detalle: 'La firma respondió; varenne revisa la respuesta.', familiaId: c.familiaId, carteraId: c.id, cuentaId: c.cuentaIds[0], instrumentoId: MINERA, cuentaDia: null, abiertoEn: '2026-11-28T11:00:00-03:00', residual: null, pregunta: { tipo: 'Confirmar', texto: 'El dividendo de noviembre de Minera Cumbre, ¿se pagó en efectivo o se reinvirtió?', siNoResponde: 'El dividendo queda pendiente de confirmar.', respuesta: 'Sí, confirmo: se pagó en efectivo.' }, propuesta: null, actividad: [{ en: '2026-11-28T11:00:00-03:00', quien: `${nombrePersona('P-01')} · bpo_operator`, que: 'Envió la pregunta' }, { en: '2026-12-01T16:22:00-03:00', quien: `${admin.nombre} · org_admin`, que: 'Respondió' }] },
      '2026-11-28',
    )
  }
  {
    const f = familias[6]
    const local = F.locales[0]
    item(
      { tipo: 'client_question', clase: 'Pregunta a la firma', causa: 'Aviso', ownerSide: 'cliente', estado: 'resuelto', espera: null, asignadoA: 'P-02', propuestoPor: null, titulo: `Cambio de custodio de ${f.nombre}`, detalle: 'Cerrada con la respuesta de la firma.', familiaId: f.id, carteraId: null, cuentaId: null, instrumentoId: null, cuentaDia: null, abiertoEn: '2026-11-20T10:00:00-03:00', residual: null, pregunta: { tipo: 'Aviso', texto: `¿Desde qué fecha ${f.nombre} deja de operar con ${nombreCus(local)}?`, siNoResponde: `Seguimos esperando las cartolas de ${nombreCus(local)}.`, respuesta: `Sigue operando con ${nombreCus(local)}; no hay cambio.` }, propuesta: null, actividad: [{ en: '2026-11-20T10:00:00-03:00', quien: `${nombrePersona('P-02')} · bpo_operator`, que: 'Envió la pregunta' }, { en: '2026-11-21T09:12:00-03:00', quien: `${admin.nombre} · org_admin`, que: 'Respondió' }, { en: '2026-11-21T12:30:00-03:00', quien: `${nombrePersona('P-02')} · bpo_operator`, que: 'Cerró el ítem' }] },
      '2026-11-20',
    )
  }
  item(
    { tipo: 'client_question', clase: 'Pregunta a la firma', causa: 'Borrador del equipo', ownerSide: 'cliente', estado: 'borrador', espera: null, asignadoA: 'P-03', propuestoPor: null, titulo: 'Borrador: confirmar la nueva cuenta en dólares', detalle: 'Borrador interno: la firma nunca lo ve.', familiaId: familias[8].id, carteraId: null, cuentaId: null, instrumentoId: null, cuentaDia: null, abiertoEn: '2026-12-03T08:30:00-03:00', residual: null, pregunta: { tipo: 'Confirmar', texto: 'Borrador sin enviar.', siNoResponde: '—', respuesta: null }, propuesta: null },
    '2026-12-03',
  )

  // Glosas sin regla del resto de la cola (SIN_CLAS_EXTRA), en distintos estados del ciclo del caso.
  const CICLO_SIN_CLAS = [
    { estado: 'abierto', espera: null, asignadoA: null, propuestoPor: null, propuesta: { texto: 'Aporte del titular (flujo externo)', certeza: 'baja' }, que: null },
    { estado: 'investigando', espera: null, asignadoA: 'P-02', propuestoPor: null, propuesta: null, que: 'Tomó el ítem y revisa la cartola del custodio' },
    { estado: 'esperando_aprobacion', espera: 'aprobacion', asignadoA: 'P-01', propuestoPor: 'P-01', propuesta: { texto: 'Traspaso entre cuentas de la misma familia', certeza: 'alta' }, que: 'Propuso una regla de equivalencia con evidencia' },
    { estado: 'esperando_cliente', espera: 'cliente', asignadoA: 'P-03', propuestoPor: null, propuesta: { texto: 'Cargo por operación del custodio (gasto)', certeza: 'media' }, que: 'Preguntó a la firma qué es el movimiento' },
    { estado: 'abierto', espera: null, asignadoA: 'P-03', propuestoPor: null, propuesta: null, que: null },
  ]
  movimientos
    .filter((m) => m.estado === 'sin_clasificar' && m !== movSin)
    .forEach((m, k) => {
      const e = CICLO_SIN_CLAS[k % CICLO_SIN_CLAS.length]
      const dia = `2026-12-0${1 + (k % 3)}`
      const abiertoEn = `${dia}T0${8 + (k % 2)}:${String(5 + k * 9).padStart(2, '0')}:00-03:00`
      const abono = !m.monto.startsWith('-')
      const it = item(
        {
          tipo: 'mapping_required',
          clase: 'Movimiento no identificado',
          causa: 'Glosa del custodio sin regla de equivalencia',
          ownerSide: 'bpo',
          estado: e.estado,
          espera: e.espera,
          asignadoA: e.asignadoA,
          propuestoPor: e.propuestoPor,
          titulo: `${abono ? 'Abono' : 'Cargo'} «${m.glosaOrigen}» sin clasificar`,
          detalle: 'La glosa no tiene regla vigente con la llave (feed, valor de origen, moneda, tipo de información). Queda fuera de los flujos netos hasta clasificarla.',
          familiaId: m.familiaId,
          carteraId: m.carteraId,
          cuentaId: m.cuentaId,
          instrumentoId: null,
          cuentaDia: cuentaDiaId(m.cuentaId),
          abiertoEn,
          residual: null,
          pregunta: null,
          propuesta: e.propuesta,
          ...(e.que
            ? {
                actividad: [
                  { en: abiertoEn, quien: 'Proceso automático', que: 'Abrió el ítem' },
                  { en: `${dia}T1${1 + (k % 5)}:20:00-03:00`, quien: `${nombrePersona(e.asignadoA)} · bpo_operator`, que: e.que },
                ],
              }
            : {}),
        },
        dia,
      )
      m.itemId = it.codigo
    })

  const entregas = []
  const sha = (k) => createHash('sha256').update(`${F.id}-entrega-${k}`).digest('hex')
  cuentas.forEach((x, k) => {
    for (const tipoArchivo of ['saldos', 'movimientos']) {
      const faltante = x.id === cuentaFaltante.id && tipoArchivo === 'movimientos'
      const tarde = !faltante && [4, 11, 23, 31].includes(k) && tipoArchivo === 'saldos'
      const cust = CUSTODIOS[x.custodioId]
      const enDescuadre = descuadres.some((y) => y.id === x.id) && tipoArchivo === 'saldos'
      const ctrls = faltante
        ? []
        : [
            { qc: 'QC-01', nombre: 'Lectura del archivo', resultado: 'pasa', detalle: 'Columnas y tipos según el contrato de la fuente', solucion: null },
            { qc: 'QC-02', nombre: 'Cuadre de posiciones', resultado: tipoArchivo === 'saldos' ? 'pasa' : 'no_aplica', detalle: tipoArchivo === 'saldos' ? 'Cantidades de la cartola iguales al libro' : 'El archivo de movimientos no trae posiciones', solucion: null },
            { qc: 'QC-03', nombre: 'Cuadre de caja', resultado: enDescuadre ? 'falla' : tipoArchivo === 'saldos' ? 'pasa' : 'no_aplica', detalle: enDescuadre ? 'El saldo de caja difiere del libro fuera de la tolerancia del contrato' : 'Saldo de caja igual al libro', solucion: enDescuadre ? 'Abrir el caso en Proceso del cierre' : null },
            { qc: 'QC-08', nombre: 'Total declarado por el documento', resultado: cust.tieneTotales ? 'pasa' : 'no_aplica', detalle: cust.tieneTotales ? 'La suma de líneas iguala el total del documento' : 'El contrato declara que la fuente no trae totales: «Sin control documental»', solucion: null },
          ]
      const filas = tipoArchivo === 'saldos' ? posiciones.filter((p) => p.cuentaId === x.id).length + 2 : movimientos.filter((m) => m.cuentaId === x.id && m.fecha.startsWith('2026-11')).length + 1
      entregas.push({
        id: `ENT-${x.id}-${tipoArchivo}`,
        custodioId: x.custodioId,
        cuentaId: x.id,
        periodo: '2026-11',
        tipoArchivo,
        recepcion: faltante ? 'faltante' : tarde ? 'tarde' : 'a_tiempo',
        recibidoEn: faltante ? null : `2026-12-0${tarde ? 2 : 1}T0${6 + (k % 3)}:${String(10 + ((k * 7) % 49)).padStart(2, '0')}:00-03:00`,
        archivo: faltante ? null : { nombre: `${cust.nombre.split(' ')[0].toLowerCase()}_${tipoArchivo}_202611_${x.referencia.slice(-4)}.csv`, sha256: sha(k * 2 + (tipoArchivo === 'saldos' ? 1 : 2)), filas, version: 1 },
        controles: ctrls,
        itemId: faltante ? itFalt.codigo : null,
      })
    }
  })

  const cuentasDia = cuentas.map((x) => {
    const its = cola.filter((i) => i.cuentaDia === cuentaDiaId(x.id) && i.estado !== 'resuelto' && i.estado !== 'borrador')
    const retenidos = posiciones.filter((p) => p.cuentaId === x.id && p.categoriaPrecio !== 'OK').map((p) => p.instrumentoId)
    const descuadre = itemsDescuadre.find((i) => i.cuentaId === x.id)
    const faltante = x.id === cuentaFaltante.id
    const bloqueoEquivalencia = its.some((i) => i.tipo === 'mapping_required' || i.tipo === 'mapping_ambiguous')
    const esperaCliente = its.some((i) => i.espera === 'cliente')
    const conToque = !descuadre && !faltante && its.length === 0 && Number(x.id.slice(4)) % 7 === 3
    const veredicto = faltante || bloqueoEquivalencia ? 'SIN_EVALUAR' : descuadre ? 'DESCUADRA' : conToque ? 'CUADRA_CON_TOQUE' : 'CUADRA_SIN_TOQUE'
    const candidata = (veredicto === 'CUADRA_SIN_TOQUE' || veredicto === 'CUADRA_CON_TOQUE') && !esperaCliente
    return {
      id: cuentaDiaId(x.id),
      cuentaId: x.id,
      carteraId: x.carteraId,
      familiaId: x.familiaId,
      custodioId: x.custodioId,
      corte: CORTE,
      veredicto,
      estadoDato: candidata ? 'reconciled' : 'provisional',
      diferencia: descuadre?.residual?.monto ?? null,
      tolerancia: x.moneda === 'CLP' ? '1000' : '1.00',
      moneda: x.moneda,
      etapa: faltante ? 'Recepción' : bloqueoEquivalencia ? 'Equivalencias' : descuadre || esperaCliente ? 'Conciliación' : retenidos.length > 0 ? 'QA' : 'Certificación',
      itemIds: its.map((i) => i.codigo),
      preciosRetenidos: [...new Set(retenidos)],
    }
  })

  return {
    version: '1.0.0',
    generadoCon: `scripts/generar-firmas.mjs · decimal.js · semilla ${F.semilla}`,
    rotulo: Q.rotulo,
    firma: { id: F.id, nombre: F.nombre, perimetro: F.perimetro, pais: 'Chile', corte: CORTE, periodo: '2026-11', cierres: [...CIERRES].reverse().slice(0, 12) },
    personas,
    custodios,
    familias,
    perfiles: PERFILES,
    referencias: REFERENCIAS,
    carteras,
    cuentas,
    instrumentos,
    precios,
    seriesPrecio,
    tiposDeCambio: Q.tiposDeCambio,
    snapshot: { ...Q.snapshot, id: `SNP-${F.id.slice(4)}-20261130-1` },
    posiciones,
    alcances,
    rentabilidades,
    series,
    movimientos: movimientos.sort((a, b) => (a.fecha === b.fecha ? a.id.localeCompare(b.id) : b.fecha.localeCompare(a.fecha))),
    flujos,
    cola,
    entregas,
    cuentasDia,
    ventanas: VENTANAS.map((v) => ({ id: v.id, rotulo: v.rotulo })),
  }
}

// ───────────────────────── salida ─────────────────────────
const check = process.argv.includes('--check')
let distinto = false
const escribir = (ruta, contenido) => {
  if (check) {
    const actual = fs.existsSync(ruta) ? fs.readFileSync(ruta, 'utf8') : null
    if (actual !== contenido) {
      console.error(`${ruta} no coincide con el generador`)
      distinto = true
    }
    return
  }
  fs.mkdirSync(DIR, { recursive: true })
  fs.writeFileSync(ruta, contenido)
}
const resumenCatalogo = (datos, extra) => ({
  id: datos.firma.id,
  nombre: datos.firma.nombre,
  ...extra,
  perimetro: datos.firma.perimetro,
  familias: datos.familias.length,
  carteras: datos.carteras.length,
  cuentas: datos.cuentas.length,
  posiciones: datos.posiciones.length,
  custodios: datos.custodios.map((c) => c.id),
  monedas: [...new Set(datos.carteras.map((c) => c.monedaBase))],
  archivo: datos.firma.id === Q.firma.id ? 'src/datos/quillay.json' : `${DIR}/${datos.firma.id}.json`,
})
const catalogo = [resumenCatalogo(Q, { tipo: 'family_office', descripcion: 'Multi family office con familias de larga trayectoria' })]
for (const F of FIRMAS) {
  const datos = generarFirma(F)
  const json = `${JSON.stringify(datos)}\n`
  escribir(`${DIR}/${F.id}.json`, json)
  catalogo.push(resumenCatalogo(datos, { tipo: F.tipo, descripcion: F.descripcion }))
  if (!check) console.log(`${F.id} ${F.nombre}: ${datos.familias.length} ${F.perimetro.plural}, ${datos.carteras.length} carteras, ${datos.cuentas.length} cuentas, ${datos.posiciones.length} posiciones, ${datos.movimientos.length} movimientos, ${datos.cola.length} ítems · ${(json.length / 1024).toFixed(0)} KB`)
}
escribir(`${DIR}/catalogo.json`, `${JSON.stringify(catalogo, null, 1)}\n`)
if (check && distinto) process.exit(1)
if (check) console.log('Las firmas coinciden con el generador.')
