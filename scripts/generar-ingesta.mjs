// Genera src/datos/extra/ingesta.json: lo que Quillay no trae para el Flujo de ingesta.
//  · archivos de precios del corte (Quillay solo trae entregas de saldos y movimientos): uno por fuente de precio,
//    con filas y resultado de los controles calculados desde Quillay y precios-extra.json;
//  · historial de recepción de cada archivo en los cierres anteriores (estado y hora de llegada).
// Las ventanas de las fuentes de precio viven en src/datos/extra/ventanas.json («fuentes»).
// Determinista: semilla fija, sin Math.random. Las cifras se calculan con decimal.js.
// Uso: node scripts/generar-ingesta.mjs
import fs from 'node:fs'
import crypto from 'node:crypto'
import Decimal from 'decimal.js'

const Q = JSON.parse(fs.readFileSync('src/datos/quillay.json', 'utf8'))
const PX = JSON.parse(fs.readFileSync('src/datos/extra/precios-extra.json', 'utf8'))
const VENTANAS = JSON.parse(fs.readFileSync('src/datos/extra/ventanas.json', 'utf8'))
const CORTE = Q.firma.corte

let semilla = 20261201
function azar() {
  semilla |= 0
  semilla = (semilla + 0x6d2b79f5) | 0
  let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const entre = (a, b) => a + Math.floor(azar() * (b - a + 1))
const hhmm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
const aMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex')
const nombreIns = (id) => Q.instrumentos.find((i) => i.id === id)?.nombre ?? id
const pct = (d) => new Decimal(d).abs().toFixed(2).replace('.', ',')

// ───────── calendario: primer día hábil después de cada cierre ─────────
const FERIADOS = new Set([
  '2026-01-01', '2026-04-03', '2026-04-04', '2026-05-01', '2026-05-21', '2026-06-21', '2026-06-29', '2026-07-16',
  '2026-08-15', '2026-09-18', '2026-09-19', '2026-10-12', '2026-10-31', '2026-11-01', '2026-12-08', '2026-12-25',
])
function diaEntrega(cierre) {
  const d = new Date(`${cierre}T12:00:00Z`)
  for (;;) {
    d.setUTCDate(d.getUTCDate() + 1)
    const iso = d.toISOString().slice(0, 10)
    const w = d.getUTCDay()
    if (w !== 0 && w !== 6 && !FERIADOS.has(iso)) return iso
  }
}

// ───────── archivos de precios del corte ─────────
const fuente = (id) => VENTANAS.fuentes.find((f) => f.id === id)
const preciosDe = (nombreFuente) => Q.precios.filter((p) => p.fuente === nombreFuente)
const testigosDe = (nombreFuente) =>
  Object.entries(PX.instrumentos).filter(([, i]) => i.precio?.testigo?.fuente === nombreFuente)
const fx = Q.tiposDeCambio.filter((t) => t.fecha === CORTE)
const tolerancia = (insId) => {
  const p = Q.precios.find((x) => x.instrumentoId === insId)
  return new Decimal((p?.politica?.tolerancia ?? '2,0 %').replace(' %', '').replace(',', '.'))
}

const ctl = (qc, nombre, resultado, detalle, solucion = null) => ({ qc, nombre, resultado, detalle, solucion })
const lectura = ctl('QC-01', 'Lectura del archivo', 'pasa', 'Columnas y tipos según el contrato de la fuente')

function contraste(nombreFuente) {
  const fuera = testigosDe(nombreFuente).filter(([id, i]) => new Decimal(i.precio.testigo.difPct).abs().gt(tolerancia(id)))
  return fuera.length
    ? ctl(
        'QC-10',
        'Contraste con la cartola',
        'falla',
        `${fuera.map(([id, i]) => `${nombreIns(id)} difiere ${pct(i.precio.testigo.difPct)} % de la cartola`).join('; ')}, fuera de la tolerancia de la política`,
        'Revisar el precio en Precios y dejar la fuente que manda',
      )
    : ctl('QC-10', 'Contraste con la cartola', 'pasa', 'Todos los precios dentro de la tolerancia de la política')
}

const desfasados = preciosDe('Valor cuota de la administradora').filter((p) => p.categoria === 'DESFASADO')
const DEF = [
  {
    fuenteId: 'FTE-BCCH',
    nombre: 'Dólar observado y UF',
    archivo: 'bcch_indicadores_20261130.json',
    filas: fx.length,
    controles: [
      lectura,
      ctl('QC-09', 'Moneda del precio', 'pasa', 'Pares USD/CLP y UF/CLP con su fecha de publicación'),
      ctl('QC-11', 'Precio del día', 'pasa', `Valores publicados para el ${CORTE.split('-').reverse().join('-')}`),
    ],
  },
  {
    fuenteId: 'FTE-ADM',
    nombre: 'Valor cuota de fondos',
    archivo: 'valor_cuota_administradoras_20261130.csv',
    filas: preciosDe('Valor cuota de la administradora').length,
    controles: [
      lectura,
      ctl('QC-09', 'Moneda del precio', 'pasa', 'Cada valor cuota viene en la moneda de la serie'),
      desfasados.length
        ? ctl(
            'QC-11',
            'Precio del día',
            'falla',
            `${desfasados.map((p) => `${nombreIns(p.instrumentoId)} sin valor cuota del corte: el último es del ${p.fecha.split('-').reverse().join('-')}`).join('; ')}`,
            'Pedir el valor cuota a la administradora o aplicar la política de arrastre',
          )
        : ctl('QC-11', 'Precio del día', 'pasa', 'Todos los fondos con valor cuota del corte'),
    ],
  },
  ...[
    ['FTE-AUS', 'Vector de precios Proveedor Austral', 'Vector de precios', 'austral_vector_20261130.json'],
    ['FTE-BOR', 'Proveedor de precios Boreal', 'Precios de renta fija', 'boreal_precios_20261130.json'],
    ['FTE-BM1', 'Boletín de cierre Mercado M1', 'Boletín de cierre', 'boletin_m1_20261130.csv'],
  ].map(([fuenteId, nombreFuente, nombre, archivo]) => ({
    fuenteId,
    nombre,
    archivo,
    filas: testigosDe(nombreFuente).length,
    controles: [lectura, ctl('QC-09', 'Moneda del precio', 'pasa', 'La moneda de cada precio coincide con la del activo'), contraste(nombreFuente)],
  })),
]

const FECHA = VENTANAS.fechaEntrega
const precios = DEF.map((d) => {
  const v = fuente(d.fuenteId)
  // Llega dentro de la ventana; Boreal llega pasada la hora límite y antes del corte.
  const tarde = d.fuenteId === 'FTE-BOR'
  const min = tarde ? entre(aMin(v.hasta) + 5, aMin(v.corte) - 10) : entre(aMin(v.desde) + 3, aMin(v.hasta) - 5)
  return {
    id: `ENT-${d.fuenteId}-precios`,
    fuenteId: d.fuenteId,
    nombre: d.nombre,
    periodo: Q.firma.periodo,
    tipoArchivo: 'precios',
    recepcion: tarde ? 'tarde' : 'a_tiempo',
    recibidoEn: `${FECHA}T${hhmm(min)}:00-03:00`,
    archivo: { nombre: d.archivo, sha256: sha(d.archivo + FECHA), filas: d.filas, version: 1 },
    controles: d.controles,
    itemId: null,
  }
})

// ───────── historial de recepción en los cierres anteriores ─────────
const cierres = Q.firma.cierres.filter((c) => c !== CORTE).slice(0, 11)
const ventanaDe = (e) =>
  e.fuenteId ? fuente(e.fuenteId) : VENTANAS.custodios.find((c) => c.custodioId === e.custodioId)
const historial = {}
for (const e of [...Q.entregas, ...precios]) {
  const v = ventanaDe(e)
  historial[e.id] = cierres.map((cierre) => {
    const r = azar()
    const fecha = diaEntrega(cierre)
    if (r < 0.03) return { cierre, fecha, recepcion: 'faltante', hora: null }
    if (r < 0.12) return { cierre, fecha, recepcion: 'tarde', hora: hhmm(entre(aMin(v.hasta) + 2, aMin(v.corte) - 2)) }
    return { cierre, fecha, recepcion: 'a_tiempo', hora: hhmm(entre(aMin(v.desde) + 2, aMin(v.hasta) - 2)) }
  })
}

const out = {
  rotulo: 'Dato propio de varenne: archivos de precios del corte e historial de recepción de cada archivo',
  corte: CORTE,
  duracionControles: { 'QC-09': '2 s', 'QC-10': '6 s', 'QC-11': '3 s' },
  precios,
  historial,
}
fs.writeFileSync('src/datos/extra/ingesta.json', JSON.stringify(out, null, 1) + '\n')
console.log(`ingesta.json: ${precios.length} archivos de precios, historial de ${Object.keys(historial).length} archivos × ${cierres.length} cierres`)
