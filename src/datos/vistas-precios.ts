// Selectores de cliente/Precios (Datos · precios): leen precios, seriesPrecio, tiposDeCambio e instrumentos de Quillay
// Patrimonial y dan formato. Nada se suma, pondera ni convierte: la categoría (PRE-16), la edad, la política y la
// variación del mes ya vienen calculadas. Lo único numérico que se hace aquí es la POSICIÓN de los puntos del gráfico
// (geometría de pantalla). La comparación con la cartola del custodio, el testigo y los indicadores diarios del mes
// salen de src/datos/precios-extra.ts (dato propio, ya calculado).
import { DATOS, ETIQUETA_CLASE, compararDecimal, instrumento, nombreCartera, nombrePersona } from '@/varenne/lectura'
import { etiquetaMoneda, fecha, fechaCorta, fechaHora, mesCorto, numero, porcentaje, signo } from '@/varenne/formato'
import type { CategoriaPrecio, Instrumento, PrecioAlCorte, PuntoSerie } from '@/varenne/tipos'
import { CORTE, SIN_DATO } from './vistas'
import { DIAS, RESUMEN_MES, custodioCartola, difTxt, difiere, extraDe, rezagoTxt, variacionMes } from './precios-extra'
import { Decimal } from '@/varenne/decimal'

export type VistaPrecios = 'mine' | 'ins' | 'hist'
/** Grupo de estado de la pantalla: ok, fuera de política (desfasado/arrastrado), incoherente y sin testigo / sin precio. */
export type GrupoEstado = 'ok' | 'stale' | 'dif' | 'pend'
export type FiltroEstado = 'all' | GrupoEstado

export const ROTULO = `corte ${fecha(CORTE)}`

const GRUPO: Record<CategoriaPrecio, GrupoEstado> = {
  OK: 'ok',
  DESFASADO: 'stale',
  ARRASTRADO: 'stale',
  INCOHERENTE: 'dif',
  SIN_TESTIGO: 'pend',
  SIN_PRECIO: 'pend',
}
const ESTADO: Record<CategoriaPrecio, { chip: string; texto: string; titulo: string }> = {
  OK: { chip: 'c-ok', texto: 'Al día', titulo: 'Precio dentro de la política de la clase' },
  DESFASADO: { chip: 'c-stale', texto: 'Precio desfasado', titulo: 'Más viejo que el máximo de la política' },
  ARRASTRADO: { chip: 'c-stale', texto: 'Precio arrastrado', titulo: 'Se arrastra el último precio conocido' },
  INCOHERENTE: { chip: 'c-dif', texto: 'Incoherente', titulo: 'Supera la tolerancia de la política' },
  SIN_TESTIGO: { chip: 'c-pend', texto: 'Sin testigo', titulo: 'No hay una segunda fuente que lo corrobore' },
  SIN_PRECIO: { chip: 'c-pend', texto: 'Sin precio', titulo: 'No hay ningún precio a esa fecha' },
}
const ORDEN_GRUPO: Record<GrupoEstado, number> = { stale: 0, dif: 1, pend: 2, ok: 3 }

// ───────────────────────── formato propio (solo presentación) ─────────────────────────

/** Decimales con que viene el string (tope 4): «1.0634» → 4. */
const decimalesDelString = (v: string): number => Math.min(4, (v.split('.')[1] ?? '').length)
export const fmtPrecio = (v: string): string => numero(v, decimalesDelString(v))
const ciento = (n: number, uno: string, varios: string): string => `${numero(String(n))} ${n === 1 ? uno : varios}`
const esNegativo = (v: string | null): boolean => signo(v) === -1

// ───────────────────────── tabla de instrumentos al corte ─────────────────────────

export interface FilaPrecio {
  id: string
  nombre: string
  ids: string
  clase: string
  claseRotulo: string
  grupo: GrupoEstado
  categoria: CategoriaPrecio
  fuente: string
  precio: string
  moneda: string
  fechaPrecio: string
  nota: string
  edad: string
  edadClase: string
  politica: string
  tolerancia: string
  fuentes: string
  variacion: string
  variacionClase: string
  chip: string
  estado: string
  estadoTitulo: string
  carteras: string
  ajusteTipo: string
  ajusteEstado: string
  /** Precio según la cartola del custodio principal y su diferencia con el de la firma. */
  cartola: string
  cartolaDif: string
  /** Variación del último día hábil del mes (dos últimos precios diarios). */
  variacionDia: string
  variacionDiaClase: string
}

/** Carteras distintas que tienen cada instrumento (cuenta de filas, no suma de importes). */
const CARTERAS_POR_INSTRUMENTO: ReadonlyMap<string, readonly string[]> = (() => {
  const m = new Map<string, string[]>()
  for (const p of DATOS.posiciones) {
    const xs = m.get(p.instrumentoId) ?? []
    if (!xs.includes(p.carteraId)) xs.push(p.carteraId)
    m.set(p.instrumentoId, xs)
  }
  return m
})()

const serieDe = (id: string): readonly PuntoSerie[] => DATOS.seriesPrecio[id] ?? []

function nombreInstr(i: Instrumento | undefined, id: string): string {
  return i?.nombre ?? `Instrumento ${id}`
}

function fila(p: PrecioAlCorte): FilaPrecio {
  const i = instrumento(p.instrumentoId)
  const est = ESTADO[p.categoria]
  const grupo = GRUPO[p.categoria]
  const fueraPolitica = grupo === 'stale'
  const nCart = CARTERAS_POR_INSTRUMENTO.get(p.instrumentoId)?.length ?? 0
  const ids = [i?.isin ?? 'Sin ISIN', i?.nemotecnico ?? null].filter((x): x is string => x !== null).join(' · ')
  return {
    id: p.instrumentoId,
    nombre: nombreInstr(i, p.instrumentoId),
    ids,
    clase: i?.clase ?? 'otros',
    claseRotulo: i ? ETIQUETA_CLASE[i.clase] : SIN_DATO,
    grupo,
    categoria: p.categoria,
    fuente: p.fuente,
    precio: fmtPrecio(p.precio),
    moneda: etiquetaMoneda(p.moneda),
    fechaPrecio: fecha(p.fecha),
    nota: p.categoria === 'ARRASTRADO' ? 'último precio conocido' : p.edad > 0 && !fueraPolitica ? 'dentro de la política' : '',
    edad: p.edad === 0 ? '—' : `${numero(String(p.edad))} d`,
    edadClase: fueraPolitica ? 'pr-lag' : '',
    politica: `${numero(String(p.politica.maxEdad))} d / ${numero(String(p.politica.arrastre))} d`,
    tolerancia: p.politica.tolerancia,
    fuentes: numero(String(p.fuentesCorroboran)),
    variacion: porcentaje(variacionMes(p), 2, true),
    variacionClase: esNegativo(variacionMes(p)) ? 'neg' : '',
    chip: est.chip,
    estado: est.texto,
    estadoTitulo: est.titulo,
    carteras: numero(String(nCart)),
    ajusteTipo: p.ajuste ? p.ajuste.tipo : 'Sin ajuste',
    ajusteEstado: p.ajuste ? p.ajuste.estado.toLowerCase() : '',
    ...cartolaYDia(p.instrumentoId),
  }
}

/** Variación porcentual entre dos precios (Decimal, 2 decimales, sin redondeo de importes): «0.13». */
function variacionPct(antes: string, despues: string): string | null {
  const a = new Decimal(antes)
  if (a.isZero()) return null
  return new Decimal(despues).div(a).minus(1).times(100).toFixed(2)
}

function cartolaYDia(id: string): Pick<FilaPrecio, 'cartola' | 'cartolaDif' | 'variacionDia' | 'variacionDiaClase'> {
  const x = extraDe(id)
  if (!x) return { cartola: '—', cartolaDif: '—', variacionDia: '—', variacionDiaClase: '' }
  const ps = x.precio.diario.precios
  const a = ps[ps.length - 2]
  const b = ps[ps.length - 1]
  const v = a !== undefined && b !== undefined ? variacionPct(a, b) : null
  return {
    cartola: fmtPrecio(x.precio.cartola.precio),
    cartolaDif: difTxt(x.precio.cartola.difPct),
    variacionDia: v === null ? '—' : difTxt(v),
    variacionDiaClase: esNegativo(v) ? 'neg' : '',
  }
}

/** Los 40 instrumentos al corte: primero los que piden atención, luego los que están al día (orden estable). */
export const FILAS: readonly FilaPrecio[] = DATOS.precios
  .map(fila)
  .map((f, k) => ({ f, k }))
  .sort((a, b) => ORDEN_GRUPO[a.f.grupo] - ORDEN_GRUPO[b.f.grupo] || a.k - b.k)
  .map((x) => x.f)

export interface ConteoEstado {
  total: number
  ok: number
  stale: number
  dif: number
  pend: number
  desfasados: number
  arrastrados: number
  conAjuste: number
  mayorEdad: string
}

/** Conteos de filas por grupo (recuento, no suma de importes). */
export function conteo(): ConteoEstado {
  const cuenta = (g: GrupoEstado) => FILAS.filter((f) => f.grupo === g).length
  const fuera = DATOS.precios.filter((p) => GRUPO[p.categoria] === 'stale')
  const mayor = fuera.slice().sort((a, b) => b.edad - a.edad)[0]
  return {
    total: FILAS.length,
    ok: cuenta('ok'),
    stale: cuenta('stale'),
    dif: cuenta('dif'),
    pend: cuenta('pend'),
    desfasados: FILAS.filter((f) => f.categoria === 'DESFASADO').length,
    arrastrados: FILAS.filter((f) => f.categoria === 'ARRASTRADO').length,
    conAjuste: DATOS.precios.filter((p) => p.ajuste !== null).length,
    mayorEdad: mayor ? `${numero(String(mayor.edad))} d` : SIN_DATO,
  }
}

export function titular(vista: VistaPrecios): string {
  const c = conteo()
  const partes: string[] = []
  if (c.ok) partes.push(`${ciento(c.ok, 'instrumento', 'instrumentos')} con precio al día`)
  if (c.stale) partes.push(`${c.stale} fuera de política`)
  if (c.dif) partes.push(`${c.dif} incoherente${c.dif === 1 ? '' : 's'}`)
  if (c.pend) partes.push(`${c.pend} sin testigo o sin precio`)
  if (vista === 'ins') {
    return `Cierres mensuales de ${mesCorto(serieDe(FILAS[0]?.id ?? '')[0]?.fecha ?? CORTE)} a ${mesCorto(CORTE)}: ${ciento(c.conAjuste, 'ajuste de precio por aprobar', 'ajustes de precio por aprobar')}.`
  }
  if (vista === 'hist') return `Histórico: precios al cierre de cada mes y tipos de cambio hasta ${mesCorto(CORTE)}.`
  if (partes.length === 0) return 'Todavía no hay precios que mostrar'
  return `Al corte del ${fecha(CORTE)}: ${partes.join(', ')}.`
}

export function meta(): string {
  const primero = serieDe(FILAS[0]?.id ?? '')[0]?.fecha
  const politica = DATOS.precios[0]?.politica.version ?? SIN_DATO
  return `${ciento(FILAS.length, 'instrumento', 'instrumentos')} · política de precios: ${politica} · histórico desde ${primero ? mesCorto(primero) : SIN_DATO} · ${ROTULO}`
}

/** Tipos de cambio al corte (último valor de cada par), para la nota de la pantalla. */
export function nota(): string {
  const pares = [...new Set(DATOS.tiposDeCambio.map((t) => t.par))]
  const ultimos = pares.map((par) => {
    const xs = DATOS.tiposDeCambio.filter((t) => t.par === par && t.fecha <= CORTE)
    const t = xs.slice().sort((a, b) => (a.fecha < b.fecha ? 1 : -1))[0]
    return t ? `${par} ${numero(t.valor, 2)} (${fecha(t.fecha)})` : `${par} ${SIN_DATO}`
  })
  return `Tipos de cambio al corte: ${ultimos.join(' · ')}.`
}

export interface Pastilla {
  clave: GrupoEstado
  sq: GrupoEstado
  titulo: string
  detalle: string
}

export function pastillas(): Pastilla[] {
  const c = conteo()
  const nInstr = (n: number) => ciento(n, 'instrumento', 'instrumentos')
  return [
    { clave: 'ok', sq: 'ok', titulo: `${c.ok} con precio al día`, detalle: `de ${nInstr(c.total)} · dentro de la política de su clase` },
    {
      clave: 'stale',
      sq: 'stale',
      titulo: `${c.stale} con precio fuera de política`,
      detalle: c.stale ? `${c.desfasados} desfasado${c.desfasados === 1 ? '' : 's'} y ${c.arrastrados} arrastrado${c.arrastrados === 1 ? '' : 's'} · el mayor lleva ${c.mayorEdad}` : 'nada más viejo que su política',
    },
    {
      clave: 'dif',
      sq: 'dif',
      titulo: `${c.dif} con precio incoherente`,
      detalle: c.dif ? `supera la tolerancia · ${ciento(c.conAjuste, 'ajuste propuesto', 'ajustes propuestos')} por aprobar` : 'ninguno supera la tolerancia',
    },
    {
      clave: 'pend',
      sq: 'pend',
      titulo: `${c.pend} sin testigo o sin precio`,
      detalle: c.pend ? 'falta una segunda fuente que lo corrobore' : 'todos tienen precio y testigo',
    },
  ]
}

export interface TipoClase {
  clave: string
  nombre: string
  n: number
}

/** Chips por clase de activo (recuento de instrumentos). */
export function tiposClase(): TipoClase[] {
  const claves = [...new Set(FILAS.map((f) => f.clase))]
  return [{ clave: 'all', nombre: 'Todos', n: FILAS.length }].concat(
    claves.map((k) => ({
      clave: k,
      nombre: FILAS.find((f) => f.clase === k)?.claseRotulo ?? k,
      n: FILAS.filter((f) => f.clase === k).length,
    })),
  )
}

export function filtrar(filtro: FiltroEstado, clase: string): FilaPrecio[] {
  return FILAS.filter((f) => (filtro === 'all' || f.grupo === filtro) && (clase === 'all' || f.clase === clase))
}

// ───────────────────────── gráficos de serie mensual (geometría) ─────────────────────────

const decimal = (n: number) => n.toFixed(1)

export interface GraficoSerie {
  grid: { y: string; ty: string; l: string }[]
  area: string
  trazo: string
  puntos: { x: string; y: string }[]
  x0: string
  x1: string
}

/** Escala los puntos de la serie al recuadro del gráfico. Solo posiciones: el valor mostrado es el del JSON. */
export function graficoSerie(id: string): GraficoSerie | null {
  const s = serieDe(id)
  return graficoPuntos(s, mesCorto(s[0]?.fecha ?? CORTE), mesCorto(s[s.length - 1]?.fecha ?? CORTE))
}

/** Igual que graficoSerie, para cualquier lista de puntos {fecha, valor}. */
export function graficoPuntos(s: readonly { fecha: string; valor: string }[], x0: string, x1: string): GraficoSerie | null {
  if (s.length < 2) return null
  const valores = s.map((p) => p.valor)
  const orden = valores.slice().sort(compararDecimal)
  const min = orden[0] ?? '0'
  const max = orden[orden.length - 1] ?? '0'
  const mn = Number(min)
  const plano = Number(max) - mn === 0
  const rango = Number(max) - mn || 1
  const X0 = 56
  const X1 = 750
  const Y0 = 176
  const alto = 162
  const pts = s.map((p, k) => ({
    x: X0 + (k * (X1 - X0)) / (s.length - 1),
    y: plano ? Y0 - alto / 2 : Y0 - ((Number(p.valor) - mn) / rango) * alto,
  }))
  const trazo = pts.map((p, k) => `${k === 0 ? 'M' : 'L'}${decimal(p.x)} ${decimal(p.y)}`).join(' ')
  const ultimo = pts[pts.length - 1]
  const primero = pts[0]
  return {
    grid: plano
      ? [{ y: decimal(Y0 - alto / 2), ty: decimal(Y0 - alto / 2 + 4), l: fmtPrecio(max) }]
      : [
          { y: decimal(Y0 - alto), ty: decimal(Y0 - alto + 4), l: fmtPrecio(max) },
          { y: decimal(Y0), ty: decimal(Y0 + 4), l: fmtPrecio(min) },
        ],
    area: ultimo && primero ? `${trazo} L${decimal(ultimo.x)} ${Y0} L${decimal(primero.x)} ${Y0} Z` : '',
    trazo,
    puntos: pts.map((p) => ({ x: decimal(p.x), y: decimal(p.y) })),
    x0,
    x1,
  }
}

/** Trazo de 90×24 para la miniatura de tendencia: los últimos 12 cierres. */
export function miniatura(id: string): string {
  const s = serieDe(id).slice(-12)
  if (s.length < 2) return ''
  const orden = s.map((p) => p.valor).slice().sort(compararDecimal)
  const mn = Number(orden[0] ?? '0')
  const rango = Number(orden[orden.length - 1] ?? '0') - mn || 1
  return s.map((p, k) => `${k === 0 ? 'M' : 'L'}${decimal((k * 90) / (s.length - 1))} ${decimal(22 - ((Number(p.valor) - mn) / rango) * 20)}`).join(' ')
}

/** ¿Los últimos 12 cierres terminan por debajo de donde empezaron? Solo para pintar la miniatura (tinta o rojo de estado). */
export function miniaturaBaja(id: string): boolean {
  const s = serieDe(id).slice(-12)
  const a = s[0]
  const b = s[s.length - 1]
  return a !== undefined && b !== undefined && compararDecimal(b.valor, a.valor) < 0
}

export interface LineaComparada {
  id: string
  nombre: string
  nemo: string
  ids: string
  clase: string
  trazo: string
  y: string
  primero: string
  ultimo: string
  variacion: string
  variacionClase: string
  edad: string
  edadClase: string
}

const ESTILOS_LINEA = ['c0', 'c1', 'c2', 'd1', 'd2', 'd3'] as const

/** Instrumentos elegidos, cada línea escalada a su propio rango: se compara la forma, no el nivel. */
export function comparar(ids: readonly string[]): { lineas: LineaComparada[]; x0: string; x1: string } {
  const filas = FILAS.filter((f) => ids.includes(f.id))
  const lineas = filas.map((f, k): LineaComparada => {
    const s = serieDe(f.id)
    const orden = s.map((p) => p.valor).slice().sort(compararDecimal)
    const mn = Number(orden[0] ?? '0')
    const rango = Number(orden[orden.length - 1] ?? '0') - mn || 1
    const trazo = s
      .map((p, j) => `${j === 0 ? 'M' : 'L'}${decimal(50 + (j * 590) / Math.max(1, s.length - 1))} ${decimal(280 - ((Number(p.valor) - mn) / rango) * 250)}`)
      .join(' ')
    const fin = s[s.length - 1]
    const ini = s[0]
    return {
      id: f.id,
      nombre: f.nombre,
      nemo: instrumento(f.id)?.nemotecnico ?? f.id,
      ids: f.ids,
      clase: ESTILOS_LINEA[k % ESTILOS_LINEA.length] ?? 'c0',
      trazo,
      y: decimal(280 - ((Number(fin?.valor ?? '0') - mn) / rango) * 250 + 4),
      primero: ini ? `${fmtPrecio(ini.valor)} ${f.moneda}` : SIN_DATO,
      ultimo: fin ? `${fmtPrecio(fin.valor)} ${f.moneda}` : SIN_DATO,
      variacion: f.variacion,
      variacionClase: f.variacionClase,
      edad: f.edad,
      edadClase: f.edadClase,
    }
  })
  const base = filas[0] ? serieDe(filas[0].id) : []
  return { lineas, x0: base[0] ? mesCorto(base[0].fecha) : SIN_DATO, x1: base.length ? mesCorto(base[base.length - 1]?.fecha ?? CORTE) : SIN_DATO }
}

// ───────────────────────── cajón de detalle ─────────────────────────

export interface DetallePrecio {
  fila: FilaPrecio
  linea: string
  grafico: GraficoSerie | null
  graficoSub: string
  observacion: { k: string; v: string }[]
  nota: string
  recientes: { k: string; v: string }[]
  carteras: string[]
}

/** Cartola del custodio principal y segunda fuente (testigo), con su diferencia contra el precio de la firma. */
function comparacion(id: string, moneda: string): { k: string; v: string }[] {
  const x = extraDe(id)
  if (!x) return []
  const { cartola: c, testigo: t } = x.precio
  const m = etiquetaMoneda(moneda)
  return [
    { k: 'Según la cartola del custodio', v: `${fmtPrecio(c.precio)} ${m} · ${custodioCartola(c)}, ${fecha(c.fecha)} · dif. ${difTxt(c.difPct)}` },
    { k: 'Testigo', v: t ? `${fmtPrecio(t.precio)} ${m} · ${t.fuente}, ${fecha(t.fecha)} · dif. ${difTxt(t.difPct)}` : 'Ninguno: una sola fuente informa este precio' },
  ]
}

/** Nota de la vista Insights: indicadores diarios del mes del corte, sobre todos los instrumentos. */
export function notaInsights(): string {
  const r = RESUMEN_MES
  const ms = r.mayorSalto
  return `Tendencia: cierres mensuales hasta el corte. En los ${numero(String(r.dias))} días hábiles de ${mesCorto(CORTE)}: rezago medio de ${rezagoTxt(r.rezagoMedio)} hábiles, ${numero(String(r.diasConDesfase))} días con precio desfasado en ${ciento(r.instrumentosConDesfase, 'instrumento', 'instrumentos')}, ${ciento(r.difierenDeCartola, 'instrumento difiere', 'instrumentos difieren')} de la cartola del custodio y el mayor salto diario fue ${difTxt(ms.pct)} en ${nombreInstr(instrumento(ms.instrumentoId), ms.instrumentoId)} el ${fecha(ms.fecha)}.`
}

// ───────────────────────── insights: indicadores diarios del mes del corte ─────────────────────────

/** Umbral de salto diario (en %) y de rezago crónico (fracción de los días hábiles con desfase, mínimo 3 días). */
const UMBRAL_SALTO = '3'
const UMBRAL_CRONICO = '0.15'

export type FiltroInsights = 'all' | 'chronic' | 'disc' | 'jump'

export interface CeldaDia {
  c: 'ok' | 'stale' | 'pend' | 'none'
  t: string
}

export interface IndicadoresPrecio {
  id: string
  /** Trazo de 90×24 con los precios diarios del mes. */
  spark: string
  sparkBaja: boolean
  vol: string
  rezago: string
  dias: string
  diasClase: string
  discrepancia: string
  discSq: 'ok' | 'dif'
  salto: string
  saltoClase: string
  celdas: CeldaDia[]
  cronico: boolean
  discrepa: boolean
  salta: boolean
}

const MES_CORTE = mesCorto(CORTE)

function celdasDelMes(id: string, estados: string, categoria: CategoriaPrecio): CeldaDia[] {
  return DIAS.map((d, k) => {
    if (categoria === 'SIN_PRECIO') return { c: 'pend', t: `${fechaCorta(d)} · sin precio` }
    return estados[k] === 's' ? { c: 'stale', t: `${fechaCorta(d)} · precio desfasado` } : { c: 'ok', t: `${fechaCorta(d)} · al día` }
  })
}

/** Trazo de 90×24 para una lista de precios (geometría de pantalla). */
function trazoMini(valores: readonly string[]): string {
  if (valores.length < 2) return 'M0 12 L90 12'
  const orden = valores.slice().sort(compararDecimal)
  const mn = Number(orden[0] ?? '0')
  const rango = Number(orden[orden.length - 1] ?? '0') - mn
  return valores
    .map((v, k) => `${k === 0 ? 'M' : 'L'}${decimal((k * 90) / (valores.length - 1))} ${decimal(rango === 0 ? 12 : 22 - ((Number(v) - mn) / rango) * 20)}`)
    .join(' ')
}

export function indicadores(id: string): IndicadoresPrecio | null {
  const x = extraDe(id)
  const p = DATOS.precios.find((q) => q.instrumentoId === id)
  if (!x || !p) return null
  const d = x.precio.diario
  const ps = d.precios
  const ini = ps[0] ?? '0'
  const fin = ps[ps.length - 1] ?? '0'
  const dif = x.precio.cartola.difPct
  const salto = d.mayorSalto.pct
  const salta = new Decimal(salto).abs().gt(UMBRAL_SALTO)
  const cronico = d.diasConDesfase >= 3 && new Decimal(d.diasConDesfase).div(DIAS.length).gte(UMBRAL_CRONICO)
  return {
    id,
    spark: trazoMini(ps),
    sparkBaja: compararDecimal(fin, ini) < 0,
    vol: x.vol3a === null ? '—' : `${numero(x.vol3a, 1)} %`,
    rezago: rezagoTxt(d.rezagoMedio),
    dias: `${numero(String(d.diasConDesfase))} de ${numero(String(DIAS.length))}`,
    diasClase: d.diasConDesfase > 0 ? 'pr-lag' : '',
    discrepancia: difiere(dif) ? `${difTxt(dif)} · ${custodioCartola(x.precio.cartola)}` : 'ninguna',
    discSq: difiere(dif) ? 'dif' : 'ok',
    salto: signo(salto) === 0 ? '—' : `${numero(salto, 1, true)} %`,
    saltoClase: esNegativo(salto) ? 'neg' : '',
    celdas: celdasDelMes(id, d.estados, p.categoria),
    cronico,
    discrepa: difiere(dif),
    salta,
  }
}

export const INDICADORES: ReadonlyMap<string, IndicadoresPrecio> = new Map(
  FILAS.map((f) => [f.id, indicadores(f.id)] as const).filter((e): e is readonly [string, IndicadoresPrecio] => e[1] !== null),
)

export function filtrarInsights(filtro: FiltroInsights, clase: string): FilaPrecio[] {
  return FILAS.filter((f) => {
    if (clase !== 'all' && f.clase !== clase) return false
    const i = INDICADORES.get(f.id)
    if (filtro === 'chronic') return !!i?.cronico
    if (filtro === 'disc') return !!i?.discrepa
    if (filtro === 'jump') return !!i?.salta
    return true
  })
}

export interface PastillaInsights {
  clave: FiltroInsights
  sq: string
  titulo: string
  detalle: string
}

export function pastillasInsights(): PastillaInsights[] {
  const xs = [...INDICADORES.values()]
  const r = RESUMEN_MES
  const n = (k: 'cronico' | 'discrepa' | 'salta') => xs.filter((i) => i[k]).length
  return [
    {
      clave: 'all',
      sq: 'ok',
      titulo: `Rezago medio ${rezagoTxt(r.rezagoMedio).replace(' d', ' días')}`,
      detalle: `${numero(String(r.dias))} días hábiles de ${MES_CORTE} · ${numero(String(r.diasConDesfase))} días con desfase en ${ciento(r.instrumentosConDesfase, 'instrumento', 'instrumentos')}`,
    },
    { clave: 'chronic', sq: 'stale', titulo: `${n('cronico')} con rezago crónico`, detalle: 'más del 15 % de los días hábiles con precio desfasado' },
    { clave: 'disc', sq: 'dif', titulo: `${n('discrepa')} con fuentes que discrepan`, detalle: 'la cartola del custodio trae otro precio · manda la regla de la firma' },
    { clave: 'jump', sq: 'proc', titulo: `${n('salta')} con saltos sobre el 3 %`, detalle: `variación diaria mayor al 3 % dentro de ${MES_CORTE}` },
  ]
}

export function titularInsights(): string {
  const xs = [...INDICADORES.values()]
  const a = xs.filter((i) => i.cronico).length
  const b = xs.filter((i) => i.salta).length
  return `Mirando los ${numero(String(DIAS.length))} días hábiles de ${MES_CORTE}: ${ciento(a, 'instrumento con rezago crónico', 'instrumentos con rezago crónico')} y ${numero(String(b))} ${b === 1 ? 'con un salto' : 'con saltos'} sobre el 3 %.`
}

// ───────────────────────── cajón: el mes día a día ─────────────────────────

export interface DiarioDetalle {
  grafico: GraficoSerie | null
  titulo: string
  sub: string
  celdas: CeldaDia[]
  kv: { k: string; v: string }[]
}

/** Precios diarios del mes del corte, indicadores del mes y estado de cada día hábil. */
export function diarioDetalle(id: string): DiarioDetalle | null {
  const x = extraDe(id)
  const p = DATOS.precios.find((q) => q.instrumentoId === id)
  const ind = INDICADORES.get(id)
  if (!x || !p || !ind) return null
  const d = x.precio.diario
  const v = variacionMes(p)
  const sube = signo(v) >= 0
  return {
    grafico: graficoPuntos(
      DIAS.map((f, k) => ({ fecha: f, valor: d.precios[k] ?? '0' })),
      fechaCorta(DIAS[0] ?? CORTE),
      fechaCorta(DIAS[DIAS.length - 1] ?? CORTE),
    ),
    titulo:
      v === null
        ? `${numero(String(d.diasConDesfase))} días con precio desfasado en ${MES_CORTE}.`
        : `${signo(v) === 0 ? 'Sin variación' : `${sube ? 'Sube' : 'Baja'} ${numero(v.replace('-', ''), 1)} %`} en ${MES_CORTE}; ${d.diasConDesfase ? `${ciento(d.diasConDesfase, 'día', 'días')} con precio desfasado.` : 'sin días desfasados.'}`,
    sub: `${numero(String(DIAS.length))} días hábiles de ${MES_CORTE} · precio de la regla de la firma`,
    celdas: ind.celdas,
    kv: [
      { k: 'Variación del mes', v: v === null ? '—' : `${numero(v, 2, true)} %` },
      { k: 'Volatilidad anualizada (3 años)', v: ind.vol },
      { k: 'Días con precio desfasado', v: ind.dias },
      { k: 'Rezago medio', v: ind.rezago },
      { k: 'Mayor salto diario', v: ind.salto === '—' ? '—' : `${ind.salto} el ${fecha(d.mayorSalto.fecha)}` },
      { k: 'Discrepancia custodio vs regla', v: ind.discrepancia },
    ],
  }
}

export function detalle(id: string): DetallePrecio | null {
  const f = FILAS.find((x) => x.id === id)
  const p = DATOS.precios.find((x) => x.instrumentoId === id)
  if (!f || !p) return null
  const i = instrumento(id)
  const s = serieDe(id)
  const observacion: { k: string; v: string }[] = [
    { k: 'Fecha del precio', v: fecha(p.fecha) },
    { k: 'Edad', v: p.edad === 0 ? 'Del día del corte' : `${numero(String(p.edad))} días hábiles` },
    { k: 'Política de la clase', v: `máx. ${numero(String(p.politica.maxEdad))} d · arrastre ${numero(String(p.politica.arrastre))} d · tolerancia ${p.politica.tolerancia}` },
    { k: 'Versión de la política', v: p.politica.version },
    { k: 'Fuentes que corroboran', v: numero(String(p.fuentesCorroboran)) },
    ...comparacion(id, p.moneda),
  ]
  const a = p.ajuste
  const notaTxt = a
    ? `${a.tipo}: se propone ${fmtPrecio(a.precioPropuesto)} ${f.moneda} en lugar de ${f.precio} ${f.moneda}. ${a.motivo} Evidencia: ${a.evidencia}. Propuesto por ${nombrePersona(a.propuestoPor)} el ${fechaHora(a.propuestoEn)}; ${a.estado.toLowerCase()}.`
    : `${f.estado}: ${f.estadoTitulo.toLowerCase()}. Sin ajuste propuesto.`
  return {
    fila: f,
    linea: [i?.emisor ?? null, f.claseRotulo, f.moneda, i?.mercado ?? null].filter((x): x is string => x !== null).join(' · '),
    grafico: graficoSerie(id),
    graficoSub: s.length ? `cierres mensuales, ${mesCorto(s[0]?.fecha ?? CORTE)} a ${mesCorto(s[s.length - 1]?.fecha ?? CORTE)}` : SIN_DATO,
    observacion,
    nota: notaTxt,
    recientes: s
      .slice(-6)
      .reverse()
      .map((x) => ({ k: mesCorto(x.fecha), v: `${fmtPrecio(x.valor)} ${f.moneda}` })),
    carteras: (CARTERAS_POR_INSTRUMENTO.get(id) ?? []).map((c) => nombreCartera(c)),
  }
}

// ───────────────────────── histórico ─────────────────────────

export type ClaveHistorico = 'fecha' | 'nombre' | 'valor' | 'moneda' | 'par' | 'fuente' | 'clase' | 'var'
export interface ColumnaHistorico {
  k: ClaveHistorico
  label: string
  w: 'w1' | 'w2' | 'w3' | 'w4'
  num?: boolean
}
export interface RegistroHistorico {
  fecha: string
  nombre: string
  ids: string
  moneda: string
  par: string
  valor: string
  valorTxt: string
  fuente: string
  refId: string
  buscar: string
  clase: string
  claseRotulo: string
  /** Variación contra el registro anterior de la misma serie, en % con 2 decimales; null en el primero. */
  variacion: string | null
}

export type Serie = 'precios' | 'cambio'

export const COLUMNAS: Record<Serie, ColumnaHistorico[]> = {
  precios: [
    { k: 'fecha', label: 'Fecha', w: 'w2' },
    { k: 'nombre', label: 'Instrumento', w: 'w4' },
    { k: 'clase', label: 'Tipo', w: 'w2' },
    { k: 'moneda', label: 'Moneda', w: 'w1' },
    { k: 'valor', label: 'Precio', w: 'w2', num: true },
    { k: 'var', label: 'Var. vs anterior', w: 'w2', num: true },
  ],
  cambio: [
    { k: 'fecha', label: 'Fecha', w: 'w2' },
    { k: 'par', label: 'Par', w: 'w2' },
    { k: 'valor', label: 'Valor', w: 'w2', num: true },
    { k: 'var', label: 'Var. vs anterior', w: 'w2', num: true },
    { k: 'fuente', label: 'Fuente', w: 'w4' },
  ],
}

const registrosPrecios = (): RegistroHistorico[] =>
  FILAS.flatMap((f) =>
    serieDe(f.id).map((p, k, xs) => ({
      fecha: p.fecha,
      nombre: f.nombre,
      ids: f.ids,
      moneda: f.moneda,
      par: '',
      valor: p.valor,
      valorTxt: fmtPrecio(p.valor),
      fuente: '',
      refId: f.id,
      buscar: `${f.nombre} ${f.ids}`.toLowerCase(),
      clase: f.clase,
      claseRotulo: f.claseRotulo,
      variacion: k > 0 ? variacionPct(xs[k - 1]?.valor ?? p.valor, p.valor) : null,
    })),
  )

const registrosCambio = (): RegistroHistorico[] => {
  const previo = new Map<string, string>()
  return DATOS.tiposDeCambio
    .slice()
    .sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0))
    .map((t) => {
      const antes = previo.get(t.par)
      previo.set(t.par, t.valor)
      return { t, variacion: antes === undefined ? null : variacionPct(antes, t.valor) }
    })
    .map(({ t, variacion }) => ({
    fecha: t.fecha,
    nombre: '',
    ids: t.id,
    moneda: '',
    par: t.par,
    valor: t.valor,
    valorTxt: numero(t.valor, 2),
    fuente: t.fuente,
    refId: t.id,
    buscar: `${t.par} ${t.fuente} ${t.id}`.toLowerCase(),
    clase: '',
    claseRotulo: '',
    variacion,
  }))
}

export const REGISTROS: Record<Serie, RegistroHistorico[]> = { precios: registrosPrecios(), cambio: registrosCambio() }

export const FECHA_MIN = REGISTROS.precios.reduce((m, r) => (r.fecha < m ? r.fecha : m), CORTE)
export const FECHA_MAX = CORTE

export const MONEDAS_HISTORICO: string[] = [...new Set(FILAS.map((f) => f.moneda))]
export const CLASES_HISTORICO: { clave: string; nombre: string }[] = tiposClase()
  .filter((t) => t.clave !== 'all')
  .map((t) => ({ clave: t.clave, nombre: t.nombre }))
export const PARES: string[] = [...new Set(DATOS.tiposDeCambio.map((t) => t.par))]
export const INSTRUMENTOS_HISTORICO = FILAS.slice()
  .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  .map((f) => ({ id: f.id, nombre: f.nombre }))

export interface FiltrosHistorico {
  serie: Serie
  desde: string
  hasta: string
  instrumento: string
  moneda: string
  par: string
  /** Clase de activo («all» = todas). Opcional para no romper a quien ya arma filtros sin ella. */
  clase?: string
  q: string
  orden: ClaveHistorico
  dir: 'asc' | 'desc'
}

export function consultarHistorico(f: FiltrosHistorico): RegistroHistorico[] {
  const q = f.q.trim().toLowerCase()
  const xs = REGISTROS[f.serie].filter(
    (r) =>
      r.fecha >= f.desde &&
      r.fecha <= f.hasta &&
      (f.instrumento === 'all' || r.refId === f.instrumento) &&
      (f.moneda === 'all' || r.moneda === f.moneda) &&
      (f.par === 'all' || r.par === f.par) &&
      (f.clase === undefined || f.clase === 'all' || r.clase === f.clase) &&
      (q === '' || r.buscar.includes(q)),
  )
  const sg = f.dir === 'desc' ? -1 : 1
  const cmp = (a: RegistroHistorico, b: RegistroHistorico): number => {
    switch (f.orden) {
      case 'valor':
        return compararDecimal(a.valor, b.valor)
      case 'nombre':
        return a.nombre.localeCompare(b.nombre, 'es')
      case 'moneda':
        return a.moneda.localeCompare(b.moneda, 'es')
      case 'par':
        return a.par.localeCompare(b.par, 'es')
      case 'fuente':
        return a.fuente.localeCompare(b.fuente, 'es')
      case 'clase':
        return a.claseRotulo.localeCompare(b.claseRotulo, 'es')
      case 'var':
        if (a.variacion === null || b.variacion === null) return a.variacion === b.variacion ? 0 : a.variacion === null ? -1 : 1
        return compararDecimal(a.variacion, b.variacion)
      default:
        return a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0
    }
  }
  return xs.sort((a, b) => sg * cmp(a, b) || (a.fecha < b.fecha ? 1 : -1))
}

export const celdaHistorico = (r: RegistroHistorico, k: ClaveHistorico): { t: string; s: string; cls?: string } => {
  switch (k) {
    case 'clase':
      return { t: r.claseRotulo, s: '' }
    case 'var':
      return r.variacion === null ? { t: '—', s: '', cls: 'mut' } : { t: difTxt(r.variacion), s: '', cls: esNegativo(r.variacion) ? 'neg' : '' }
    case 'fecha':
      return { t: fecha(r.fecha), s: '' }
    case 'nombre':
      return { t: r.nombre, s: r.ids }
    case 'moneda':
      return { t: r.moneda, s: '' }
    case 'par':
      return { t: r.par, s: r.ids }
    case 'valor':
      return { t: r.valorTxt, s: '' }
    default:
      return { t: r.fuente, s: '' }
  }
}

export { SIN_DATO }
