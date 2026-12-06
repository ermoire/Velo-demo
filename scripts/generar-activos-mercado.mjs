// Genera src/datos/extra/activos-mercado.json: datos de mercado por activo para BPO › Activos.
// Cifras calculadas una vez con Decimal a partir de Quillay (posiciones, series de precio y dólar observado al corte);
// rating interno, nota de riesgo y duración son definiciones propias de la firma (tabla fija, sin azar).
// Uso: node scripts/generar-activos-mercado.mjs
import Decimal from 'decimal.js'
import { leerDatos, leerExtra, escribirExtra } from './lib/firma.mjs'

const Q = leerDatos()
// Rating, riesgo y volatilidad de 3 años tienen UNA fuente: precios-extra.json (los muestran también las pantallas de Precios).
const PX = leerExtra('precios-extra').instrumentos
const CORTE = Q.firma.corte
const usdClp = new Decimal(
  Q.tiposDeCambio.find((t) => t.par === 'USD/CLP' && t.fecha === CORTE).valor,
)

// [rating interno, escala, riesgo 1–7, duración en años o null]
const DEF = {
  'INS-001': ['AAA', 'soberano', 2, '3.1'],
  'INS-002': ['AAA', 'soberano', 3, '7.6'],
  'INS-003': ['AAA', 'soberano', 3, '4.8'],
  'INS-004': ['AA', 'emisor local', 3, '1.5'],
  'INS-005': ['N-1+', 'corto plazo', 1, '0.3'],
  'INS-006': ['A', 'emisor internacional', 4, '4.2'],
  'INS-007': ['AA fm', 'cuotas de fondo', 2, '1.8'],
  'INS-008': ['AA fm', 'cuotas de fondo', 3, '2.6'],
  'INS-009': ['AA', 'cartera del fondo', 3, '6.4'],
  'INS-010': ['AAA', 'soberano', 2, '1.2'],
  'INS-011': ['Primera clase nivel 1', 'acciones', 5, null],
  'INS-012': ['Primera clase nivel 2', 'acciones', 6, null],
  'INS-013': ['Primera clase nivel 1', 'acciones', 5, null],
  'INS-014': ['Primera clase nivel 1', 'acciones', 6, null],
  'INS-015': ['Primera clase nivel 2', 'acciones', 6, null],
  'INS-016': ['Primera clase nivel 2', 'acciones', 5, null],
  'INS-017': ['Primera clase nivel 3', 'acciones', 6, null],
  'INS-018': ['Riesgo de mercado alto', 'cartera del fondo', 5, null],
  'INS-019': ['Riesgo de mercado alto', 'cartera del fondo', 6, null],
  'INS-020': ['Riesgo de mercado alto', 'cartera del fondo', 5, null],
  'INS-021': ['Riesgo de mercado alto', 'cartera del fondo', 6, null],
  'INS-022': ['A fm', 'cuotas de fondo', 5, null],
  'INS-023': ['A fm', 'cuotas de fondo', 5, null],
  'INS-024': ['A fi', 'cuotas de fondo', 4, '2.4'],
  'INS-025': ['A fi', 'cuotas de fondo', 4, null],
  'INS-026': ['BBB fi', 'evaluación interna', 7, null],
  'INS-027': ['BBB fi', 'evaluación interna', 6, null],
  'INS-028': ['AA', 'custodio', 1, null],
  'INS-029': ['AA', 'custodio', 1, null],
  'INS-030': ['AA+ fm', 'cuotas de fondo', 1, '0.1'],
  'INS-031': ['AA+ fm', 'cuotas de fondo', 1, '0.1'],
  'INS-032': ['A+ fm', 'cuotas de fondo', 3, '2.2'],
  'INS-033': ['A+ fm', 'cuotas de fondo', 4, '3.0'],
  'INS-034': ['AA fm', 'cuotas de fondo', 2, '1.9'],
  'INS-035': ['AA', 'contraparte', 4, '0.2'],
  'INS-036': ['AA', 'emisor local', 4, '2.0'],
  'INS-037': ['Riesgo de mercado alto', 'cartera del fondo', 5, null],
  'INS-038': ['Riesgo de mercado medio', 'cartera del fondo', 4, null],
  'INS-039': ['AA+ fm', 'cuotas de fondo', 2, '0.5'],
  'INS-040': ['BBB fi', 'evaluación interna', 7, null],
}

/** Instrumentos propios de las firmas nuevas (no están en Quillay). */
const DEF_OTRAS_FIRMAS = {
  'INS-041': ['AA', 'emisor local', 2, '2.6'],
  'INS-042': ['BBB fi', 'cuotas de fondo', 5, null],
  'INS-043': ['AAA', 'cartera del fondo', 2, '6.1'],
  'INS-044': ['Primera clase nivel 2', 'acciones', 6, null],
}

const enClp = (p) =>
  p.monedaBase === 'USD' ? new Decimal(p.valor).mul(usdClp) : new Decimal(p.valor)
const totalFirma = Q.posiciones.reduce((s, p) => s.plus(enClp(p)), new Decimal(0))

const instrumentos = {}
for (const i of Q.instrumentos) {
  const ps = Q.posiciones.filter((p) => p.instrumentoId === i.id)
  const porMoneda = new Map()
  for (const p of ps)
    porMoneda.set(p.monedaBase, (porMoneda.get(p.monedaBase) ?? new Decimal(0)).plus(p.valor))
  const valorClp = ps.reduce((s, p) => s.plus(enClp(p)), new Decimal(0))
  const serie = (Q.seriesPrecio[i.id] ?? []).map((x) => new Decimal(x.valor))
  const n = serie.length
  const var12 =
    n >= 13
      ? serie[n - 1]
          .div(serie[n - 13])
          .minus(1)
          .mul(100)
      : null
  // El forward se valoriza por diferencia de tipo de cambio: la variación del precio no aplica.
  const v12 = i.tipo === 'derivado' ? null : var12
  const [, escala, , duracion] = DEF[i.id] ?? DEF_OTRAS_FIRMAS[i.id]
  const { rating, riesgo } = PX[i.id].activo
  const volPx = PX[i.id].vol3a
  instrumentos[i.id] = {
    valores: [...porMoneda.entries()]
      .sort(([a], [b]) => (a === 'CLP' ? -1 : b === 'CLP' ? 1 : a.localeCompare(b)))
      .map(([moneda, v]) => ({ moneda, valor: v.toFixed(0) })),
    valorClp: valorClp.toFixed(0),
    pesoFirma: valorClp.div(totalFirma).mul(100).toFixed(2),
    var12: v12 === null ? null : v12.toFixed(2),
    vol3a: volPx ?? null,
    rating,
    escala,
    riesgo,
    duracion,
  }
}

const out = {
  rotulo: 'Dato propio de la pantalla',
  corte: CORTE,
  nota: `Datos de mercado por activo al corte ${CORTE}. Valor: suma de las posiciones por moneda base y su total en CLP al dólar observado del corte (${usdClp.toFixed(2)}); peso sobre el patrimonio de la firma en CLP. Variación de 12 meses y volatilidad anualizada de 3 años desde la serie mensual de precios. Rating interno, nota de riesgo (1 a 7) y duración son definición de la firma.`,
  instrumentos,
}
escribirExtra('activos-mercado', `${JSON.stringify(out, null, 2)}\n`)
console.log(`activos-mercado.json: ${Object.keys(instrumentos).length} activos`)
