// Datos de Precios (BPO), leídos de Quillay Patrimonial. Solo busca, filtra, cuenta y da formato.
import { DATOS, ETIQUETA_CLASE, instrumento } from '@/varenne/lectura'
import { fecha, mesCorto, plural, porcentaje, precio } from '@/varenne/formato'
import type { CategoriaPrecio, ClaseRaiz, PrecioAlCorte } from '@/varenne/tipos'
import { SIN_DATO, rotuloCorte } from '@/datos/vistas'
import { DIAS, custodioCartola, difTxt, difiere, extraDe, rezagoTxt, variacionMes, volTxt } from '@/datos/precios-extra'
import { miniatura, miniaturaBaja } from '@/datos/vistas-precios'

export type FiltroEstado = 'todos' | 'ok' | 'desf' | 'dif' | 'sin'

interface Estado {
  chip: string
  texto: string
  grupo: Exclude<FiltroEstado, 'todos'>
}

const ESTADOS: Record<CategoriaPrecio, Estado> = {
  OK: { chip: 'c-ok', texto: 'Al día', grupo: 'ok' },
  DESFASADO: { chip: 'c-stale', texto: 'Precio desfasado', grupo: 'desf' },
  ARRASTRADO: { chip: 'c-stale', texto: 'Precio arrastrado', grupo: 'desf' },
  INCOHERENTE: { chip: 'c-dif', texto: 'Precio incoherente', grupo: 'dif' },
  SIN_TESTIGO: { chip: 'c-dif', texto: 'Sin testigo', grupo: 'dif' },
  SIN_PRECIO: { chip: 'c-pend', texto: 'Sin precio', grupo: 'sin' },
}

const GLOSA: Record<CategoriaPrecio, string> = {
  OK: 'Precio vigente al corte, dentro de la política.',
  DESFASADO: 'Precio más viejo que el máximo que permite la política de la clase.',
  ARRASTRADO: 'Se arrastra el último precio conocido; aún dentro del límite de arrastre.',
  INCOHERENTE: 'El precio difiere de lo esperado por más que la tolerancia de la política.',
  SIN_TESTIGO: 'Solo una fuente informa este precio; no hay otra que lo corrobore.',
  SIN_PRECIO: 'No hay ningún precio a la fecha de corte.',
}

export interface FilaPrecio {
  id: string
  nombre: string
  ids: string
  fuente: string
  precio: string
  fecha: string
  nota: string
  desfase: string
  desfaseCls: string
  cartola: string
  dif: string
  cartolaDe: string
  ins: InsightPrecio
  varMes: string
  varCls: string
  chip: string
  estado: string
  titulo: string
  carteras: string
  clase: ClaseRaiz
  grupo: Exclude<FiltroEstado, 'todos'>
}

/** Columnas de la vista Insights: indicadores diarios del mes del corte (precios-extra.json). */
export interface InsightPrecio {
  spark: string
  sparkCls: string
  vol: string
  lag: string
  days: string
  daysCls: string
  disc: string
  discSq: string
  jump: string
  jumpCls: string
  cells: { c: string; t: string }[]
}

const tolerancia = (t: string): number => Number(t.replace(/[^0-9,]/g, '').replace(',', '.'))

function insight(p: PrecioAlCorte): InsightPrecio {
  const x = extraDe(p.instrumentoId)
  if (!x) return { spark: '', sparkCls: '', vol: '—', lag: '—', days: '—', daysCls: '', disc: '—', discSq: 'none', jump: '—', jumpCls: '', cells: [] }
  const { cartola, testigo, diario } = x.precio
  const fueraTol = testigo !== null && Math.abs(Number(testigo.difPct)) > tolerancia(p.politica.tolerancia)
  const disc = testigo === null
    ? { t: 'Una sola fuente', sq: 'pend' }
    : fueraTol
      ? { t: `Testigo ${difTxt(testigo.difPct)}`, sq: 'dif' }
      : difiere(cartola.difPct)
        ? { t: `Cartola ${difTxt(cartola.difPct)}`, sq: 'dif' }
        : { t: 'Coincide', sq: 'ok' }
  return {
    spark: miniatura(p.instrumentoId),
    sparkCls: miniaturaBaja(p.instrumentoId) ? 'neg' : '',
    vol: volTxt(x.vol3a),
    lag: rezagoTxt(diario.rezagoMedio),
    days: String(diario.diasConDesfase),
    daysCls: diario.diasConDesfase > 0 ? 'pr-lag' : '',
    disc: disc.t,
    discSq: disc.sq,
    jump: difTxt(diario.mayorSalto.pct),
    jumpCls: diario.mayorSalto.pct.startsWith('-') ? 'neg' : '',
    cells: DIAS.map((d, k) => {
      const fuera = diario.estados[k] === 's'
      return { c: fuera ? 'stale' : 'ok', t: `${fecha(d)}: ${fuera ? 'precio desfasado' : 'al día'} · ${precio(diario.precios[k] ?? p.precio, p.moneda)}` }
    }),
  }
}

const carterasPorInstrumento = new Map<string, Set<string>>()
for (const p of DATOS.posiciones) {
  const s = carterasPorInstrumento.get(p.instrumentoId) ?? new Set<string>()
  s.add(p.carteraId)
  carterasPorInstrumento.set(p.instrumentoId, s)
}

const variacion = (v: string | null): { t: string; cls: string } => ({
  t: porcentaje(v, 2, true),
  cls: v !== null && v.startsWith('-') && !/^-0([.]0+)?$/.test(v) ? 'neg' : '',
})

const aFila = (p: PrecioAlCorte): FilaPrecio => {
  const ins = instrumento(p.instrumentoId)
  const est = ESTADOS[p.categoria]
  const v = variacion(variacionMes(p))
  const c = extraDe(p.instrumentoId)?.precio.cartola
  const codigo = [ins?.isin, ins?.nemotecnico].filter((x): x is string => !!x).join(' · ')
  return {
    id: p.instrumentoId,
    nombre: ins?.nombre ?? 'Instrumento no encontrado',
    ids: codigo || p.instrumentoId,
    fuente: p.fuente,
    precio: precio(p.precio, p.moneda),
    fecha: fecha(p.fecha),
    nota: p.fuentesCorroboran === 1 ? '1 fuente' : `${p.fuentesCorroboran} fuentes`,
    desfase: p.edad > 0 ? `${p.edad} d háb.` : '—',
    desfaseCls: p.edad > p.politica.maxEdad ? 'pr-lag' : '',
    cartola: c ? precio(c.precio, p.moneda) : '—',
    dif: c ? difTxt(c.difPct) : '—',
    cartolaDe: c ? `${custodioCartola(c)}, ${fecha(c.fecha)}` : '',
    ins: insight(p),
    varMes: v.t,
    varCls: v.cls,
    chip: est.chip,
    estado: est.texto,
    titulo: GLOSA[p.categoria],
    carteras: String(carterasPorInstrumento.get(p.instrumentoId)?.size ?? 0),
    clase: ins?.clase ?? 'otros',
    grupo: est.grupo,
  }
}

export const filas = (): FilaPrecio[] => DATOS.precios.map(aFila)

export const conteo = (g: FiltroEstado): number =>
  g === 'todos' ? DATOS.precios.length : filas().filter((f) => f.grupo === g).length

export const titular = (): string => {
  const d = conteo('desf')
  const i = conteo('dif')
  const s = conteo('sin')
  const cola = `${plural(d, 'instrumento con precio desfasado', 'instrumentos con precio desfasado')}, ${i} con precio incoherente o sin testigo y ${s} sin precio.`
  return `Al corte, ${cola}`
}

export const meta = (): string =>
  `${DATOS.precios.length} instrumentos · política ${DATOS.precios[0]?.politica.version ?? SIN_DATO} · ${rotuloCorte()}`

export const tiposDeClase = (): { clase: ClaseRaiz; nombre: string; n: number }[] => {
  const orden: ClaseRaiz[] = ['renta_fija', 'renta_variable', 'alternativos', 'caja', 'multiactivo', 'derivados', 'otros']
  const fs = filas()
  return orden
    .map((c) => ({ clase: c, nombre: ETIQUETA_CLASE[c], n: fs.filter((f) => f.clase === c).length }))
    .filter((t) => t.n > 0)
}

export interface FichaPrecio {
  chartTitle: string
  nota: string
  obsTitle: string
  histTitle: string
  linea: string
  hist: { k: string; v: string }[]
  otras: { src: string; price: string }[]
}

export const ficha = (id: string): FichaPrecio | null => {
  const p = DATOS.precios.find((x) => x.instrumentoId === id)
  if (!p) return null
  const ins = instrumento(id)
  const serie = DATOS.seriesPrecio[id] ?? []
  const aj = p.ajuste
  const nota = aj
    ? `Ajuste propuesto (${aj.estado.toLowerCase()}): ${aj.tipo.toLowerCase()} a ${precio(aj.precioPropuesto, p.moneda)}. ${aj.motivo} Evidencia: ${aj.evidencia}.`
    : `${GLOSA[p.categoria]} Máximo ${p.politica.maxEdad} d háb., arrastre ${p.politica.arrastre} d háb., tolerancia ${p.politica.tolerancia}.`
  return {
    chartTitle: 'Serie de precios al cierre de cada mes',
    nota,
    obsTitle: `Precio al ${fecha(p.fecha)}`,
    histTitle: 'Cierres mensuales',
    linea: `${ins ? ETIQUETA_CLASE[ins.clase] : SIN_DATO} · ${ins?.mercado ?? SIN_DATO} · ${p.politica.version}`,
    otras: (() => {
      const t = extraDe(id)?.precio.testigo
      return t
        ? [{ src: `Testigo · ${t.fuente}, ${fecha(t.fecha)}`, price: `${precio(t.precio, p.moneda)} · dif. ${difTxt(t.difPct)}` }]
        : [{ src: 'Testigo', price: 'Ninguno: una sola fuente informa este precio' }]
    })(),
    hist: serie
      .slice(-12)
      .reverse()
      .map((s) => ({ k: mesCorto(s.fecha), v: precio(s.valor, p.moneda) })),
  }
}
