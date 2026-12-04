// Selectores de cliente/Activos (maestro de instrumentos): leen el conjunto de ejemplo de Quillay y dan formato.
// No suman, no ponderan ni convierten importes: todo lo que se muestra ya viene calculado en el JSON.
// Lo único numérico que se hace aquí son CONTEOS (cuántos activos, cuántas carteras) y la GEOMETRÍA del gráfico de precio.
// Una cifra que el JSON no trae se muestra «Sin dato» (nunca 0). Las monedas no se mezclan: cada importe lleva la suya.
import {
  DATOS,
  ETIQUETA_CLASE,
  cartera,
  compararDecimal,
  cuenta,
  nombreCartera,
  nombreCustodio,
  nombreFamilia,
  precioDe,
} from '@/varenne/lectura'
import { anchoBarra, cantidad, etiquetaMoneda, fecha, mesCorto, millones, monto, numero, porcentaje, precio as formatoPrecio, signo } from '@/varenne/formato'
import { CLASES_RAIZ, type CategoriaPrecio, type ClaseRaiz, type Instrumento, type Posicion, type Preparacion } from '@/varenne/tipos'
import { CORTE, SIN_DATO, conDato } from './vistas'

// ───────────────────────── etiquetas ─────────────────────────

export const FECHA_CORTE = fecha(CORTE)
/** «30-11-2026 · dato de ejemplo»: el corte y el rótulo de ejemplo de todo lo que muestra esta pantalla. */
export const ROTULO_ACTIVOS = `corte ${FECHA_CORTE} · dato de ejemplo`

const TIPO: Record<Instrumento['tipo'], string> = {
  accion: 'Acción',
  bono: 'Bono',
  deposito: 'Depósito',
  fondo_mutuo: 'Fondo mutuo',
  fondo_inversion: 'Fondo de inversión',
  etf: 'ETF',
  caja: 'Caja',
  derivado: 'Derivado',
  nota: 'Nota estructurada',
  otro: 'Otro',
}

const TIPO_FONDO: Record<string, string> = {
  mutuo: 'Fondo mutuo',
  inversion_publico: 'Fondo de inversión público',
  privado: 'Fondo privado',
}

/** Chip del estado de precio (PRE-16). `cls` es la clase de chip ya existente en Activos.css. */
const ESTADO_PRECIO: Record<CategoriaPrecio, { cls: string; txt: string }> = {
  OK: { cls: 'c-ok', txt: 'Precio al día' },
  DESFASADO: { cls: 'c-stale', txt: 'Precio desfasado' },
  ARRASTRADO: { cls: 'c-stale', txt: 'Precio arrastrado' },
  INCOHERENTE: { cls: 'c-err', txt: 'Precio incoherente' },
  SIN_TESTIGO: { cls: 'c-dif', txt: 'Sin testigo' },
  SIN_PRECIO: { cls: 'c-pend', txt: 'Sin precio' },
}

/** Lo que exige la definición de un activo (preparación del maestro): identidad, términos, flujos y publicación. */
const REQUISITOS: readonly { campo: keyof Preparacion; nombre: string }[] = [
  { campo: 'identidad', nombre: 'identidad' },
  { campo: 'terminos', nombre: 'términos' },
  { campo: 'flujos', nombre: 'flujos' },
  { campo: 'publicar', nombre: 'publicación' },
]

// ───────────────────────── atributos del cliente ─────────────────────────

export interface DefAtributo {
  id: string
  nombre: string
  tipo: 'lista' | 'texto'
  /** Valores posibles; vacío = libre. */
  opciones: readonly string[]
}

const distintos = (xs: readonly string[]): string[] => [...new Set(xs)].sort((a, b) => a.localeCompare(b, 'es'))

/** Subclase y mercado salen del maestro; sector de reporte y región no existen en el ejemplo (todo «Sin dato»). */
export const ATRIBUTOS: readonly DefAtributo[] = [
  { id: 'subclase', nombre: 'Subclase', tipo: 'lista', opciones: distintos(DATOS.instrumentos.map((i) => i.subclase)) },
  { id: 'mercado', nombre: 'Mercado', tipo: 'lista', opciones: distintos(DATOS.instrumentos.map((i) => i.mercado)) },
  {
    id: 'sector',
    nombre: 'Sector de reporte',
    tipo: 'lista',
    opciones: ['Deuda soberana', 'Deuda corporativa', 'Financiero', 'Materiales', 'Renta variable local', 'Renta variable global', 'Caja y equivalentes', 'Inmobiliario', 'Infraestructura'],
  },
  { id: 'region', nombre: 'Región', tipo: 'lista', opciones: ['Chile', 'Estados Unidos', 'Latinoamérica', 'Europa', 'Global'] },
]

// ───────────────────────── activos ─────────────────────────

export interface PosicionActivo {
  id: string
  cartera: string
  cliente: string
  cuenta: string
  cantidad: string
  valor: string
  peso: string
  ancho: string
  noRealizado: string
}

export interface Grafico {
  path: string
  area: string
  desde: string
  hasta: string
}

export interface Activo {
  id: string
  nombre: string
  ids: string
  clase: ClaseRaiz
  claseTxt: string
  tipoTxt: string
  /** Clase de subclase · moneda («Local · UF»). */
  claseMoneda: string
  moneda: string
  emisor: string
  nCarteras: number
  nCarterasTxt: string
  custodios: string
  /** Mayor posición del activo por peso en su cartera (los pesos de distintas carteras se comparan sin mezclar monedas). */
  pos: string
  posSub: string
  /** Peso de esa posición en su cartera. */
  peso: string
  fuente: string
  fuenteSub: string
  pct: string
  pctSub: string
  pctAncho: string
  incompleto: boolean
  inactivo: boolean
  categoria: CategoriaPrecio
  estadoPrecio: { cls: string; txt: string }
  precioFuera: boolean
  varMes: string
  varNeg: boolean
  /** Valor de cada atributo; null = «Sin valor». */
  atributos: Readonly<Record<string, string | null>>
}

const POSICIONES = new Map<string, Posicion[]>()
for (const p of DATOS.posiciones) {
  const xs = POSICIONES.get(p.instrumentoId)
  if (xs) xs.push(p)
  else POSICIONES.set(p.instrumentoId, [p])
}
const posicionesDe = (instrumentoId: string): Posicion[] =>
  [...(POSICIONES.get(instrumentoId) ?? [])].sort((a, b) => compararDecimal(b.peso, a.peso))

const carterasDistintas = (ps: readonly Posicion[]): number => new Set(ps.map((p) => p.carteraId)).size
const custodiosDe = (ps: readonly Posicion[]): string =>
  distintos(ps.map((p) => nombreCustodio(p.custodioId))).join(' · ')

const valorAtributo = (i: Instrumento, id: string): string | null => (id === 'subclase' ? i.subclase : id === 'mercado' ? i.mercado : null)

const cuentaTxt = (cuentaId: string): string => {
  const c = cuenta(cuentaId)
  return c ? `${c.referencia} · ${nombreCustodio(c.custodioId)}` : SIN_DATO
}

const idsTxt = (i: Instrumento): string => [i.isin, i.nemotecnico].filter((x): x is string => !!x).join(' · ') || SIN_DATO

function definicion(i: Instrumento): { ok: number; total: number; faltan: string[] } {
  const aplicables = REQUISITOS.filter((r) => i.preparacion[r.campo] !== 'No aplica')
  const faltan = aplicables.filter((r) => i.preparacion[r.campo] !== 'Disponible').map((r) => r.nombre)
  return { ok: aplicables.length - faltan.length, total: aplicables.length, faltan }
}

function activoDe(i: Instrumento): Activo {
  const ps = posicionesDe(i.id)
  const mayor = ps[0]
  const pr = precioDe(i.id)
  const d = definicion(i)
  const n = carterasDistintas(ps)
  const categoria: CategoriaPrecio = pr?.categoria ?? 'SIN_PRECIO'
  const est = ESTADO_PRECIO[categoria]
  const var_ = pr?.variacionMesPct ?? null
  return {
    id: i.id,
    nombre: i.nombre,
    ids: idsTxt(i),
    clase: i.clase,
    claseTxt: ETIQUETA_CLASE[i.clase],
    tipoTxt: TIPO[i.tipo],
    claseMoneda: `${i.subclase} · ${etiquetaMoneda(i.moneda)}`,
    moneda: etiquetaMoneda(i.moneda),
    emisor: conDato(i.emisor, (x) => x),
    nCarteras: n,
    nCarterasTxt: n === 0 ? 'en ninguna' : `${numero(String(n))} ${n === 1 ? 'cartera' : 'carteras'}`,
    custodios: n === 0 ? 'sin posición' : custodiosDe(ps),
    pos: mayor ? millones(mayor.valor, mayor.monedaBase) : '—',
    peso: mayor ? porcentaje(mayor.peso, 1) : '—',
    posSub: mayor ? `${porcentaje(mayor.peso, 1)} de ${nombreCartera(mayor.carteraId)}` : 'sin posición',
    fuente: pr?.fuente ?? SIN_DATO,
    fuenteSub: pr ? `precio del ${fecha(pr.fecha)} · ${numero(String(pr.edad))} d de edad` : SIN_DATO,
    pct: `${numero(String(d.ok))} de ${numero(String(d.total))}`,
    pctSub: d.faltan.length === 0 ? 'completo' : d.faltan.length > 2 ? `faltan ${d.faltan.length}` : `falta ${d.faltan.join(', ')}`,
    // Ancho de la barra: conteo de requisitos cumplidos sobre los aplicables (geometría, no una cifra mostrada).
    pctAncho: d.total === 0 ? '100' : String(Math.round((d.ok * 100) / d.total)),
    incompleto: d.faltan.length > 0,
    inactivo: ps.length === 0,
    categoria,
    estadoPrecio: est,
    precioFuera: categoria !== 'OK',
    varMes: porcentaje(var_, 2, true),
    varNeg: signo(var_) === -1,
    atributos: Object.fromEntries(ATRIBUTOS.map((a) => [a.id, valorAtributo(i, a.id)])),
  }
}

export const ACTIVOS: readonly Activo[] = DATOS.instrumentos.map(activoDe)

export const activo = (id: string): Activo | undefined => ACTIVOS.find((a) => a.id === id)

/** Chips de clase (las raíces que tienen al menos un activo) con su conteo. */
export function tiposActivo(): { clase: ClaseRaiz; nombre: string; n: number }[] {
  return CLASES_RAIZ.map((c) => ({ clase: c, nombre: ETIQUETA_CLASE[c], n: ACTIVOS.filter((a) => a.clase === c).length })).filter((t) => t.n > 0)
}

/** Concentración que persistió el resumen de cada moneda: el mayor instrumento y su peso. */
export function mayoresInstrumentos(): { id: string; nombre: string; moneda: string; peso: string }[] {
  return (DATOS.alcances['organizacion']?.monedas ?? []).flatMap((m) => {
    const c = m.concentracion.mayorInstrumento
    const a = c ? activo(c.id) : undefined
    return c && a ? [{ id: c.id, nombre: a.nombre, moneda: m.moneda, peso: porcentaje(c.peso, 2) }] : []
  })
}

// ───────────────────────── ficha del activo ─────────────────────────

export interface FichaActivo {
  posiciones: PosicionActivo[]
  /** «Dónde está: 5 carteras; pesa 18,6 % en Altamira · Previsional.» */
  titulo: string
  linea: string
  tituloGrafico: string
  grafico: Grafico | null
  fuenteLinea: string
  precioLinea: string
  vid: string
  isin: string
  nemo: string
  dcv: string
  moneda3: string
  regla: string
  hechos: { k: string; v: string }[]
  esFondo: boolean
  fuentes: string
}

/** Puntos y área del gráfico de precio: solo geometría (posición de los puntos). Los valores se leen de seriesPrecio. */
function graficoDe(id: string): Grafico | null {
  const serie = (DATOS.seriesPrecio[id] ?? []).slice(-13)
  if (serie.length < 2) return null
  const xs = serie.map((p) => Number(p.valor))
  const min = Math.min(...xs)
  const max = Math.max(...xs)
  const y = (v: number) => (max === min ? 90 : 130 - ((v - min) / (max - min)) * 80)
  const x = (k: number) => 40 + k * (708 / (serie.length - 1))
  const path = xs.map((v, k) => `${k === 0 ? 'M' : 'L'}${Math.round(x(k))} ${Math.round(y(v))}`).join(' ')
  return {
    path,
    area: `${path} L748 150 L40 150 Z`,
    desde: mesCorto(serie[0]?.fecha ?? CORTE),
    hasta: mesCorto(serie[serie.length - 1]?.fecha ?? CORTE),
  }
}

export function fichaDe(id: string): FichaActivo | null {
  const i = DATOS.instrumentos.find((x) => x.id === id)
  const a = activo(id)
  if (!i || !a) return null
  const ps = posicionesDe(id)
  const pr = precioDe(id)
  const mayor = ps[0]
  const f = i.fondo
  const mf = (v: string | null) => conDato(v, (x) => `${monto(x, i.moneda)} ${etiquetaMoneda(i.moneda)}`)
  const hechos: { k: string; v: string }[] = []
  if (f) {
    hechos.push({ k: 'Tipo de fondo', v: TIPO_FONDO[f.tipo] ?? SIN_DATO }, { k: 'Administradora', v: f.administradora }, { k: 'Serie', v: f.serie })
    hechos.push({ k: 'Patrimonio del fondo', v: mf(f.patrimonio) }, { k: 'Partícipes', v: conDato(f.participes === null ? null : String(f.participes), (x) => numero(x)) })
    if (f.tipo === 'privado')
      hechos.push({ k: 'Compromiso', v: mf(f.compromiso) }, { k: 'Llamado', v: mf(f.llamado) }, { k: 'Distribuido', v: mf(f.distribuido) }, { k: 'NAV', v: mf(f.nav) })
  }
  if (i.tipo === 'bono' || i.tipo === 'deposito' || i.tipo === 'nota') hechos.push({ k: 'Cupón', v: SIN_DATO }, { k: 'Vencimiento', v: SIN_DATO })
  hechos.push(
    { k: 'Mercado', v: i.mercado },
    { k: 'Precio al corte', v: pr ? formatoPrecio(pr.precio, pr.moneda) : SIN_DATO },
    { k: 'Variación del mes', v: a.varMes },
  )
  return {
    posiciones: ps.map((p) => ({
      id: p.id,
      cartera: nombreCartera(p.carteraId),
      cliente: nombreFamilia(cartera(p.carteraId)?.familiaId ?? null),
      cuenta: cuentaTxt(p.cuentaId),
      cantidad: cantidad(p.cantidad, i.decimalesCantidad),
      valor: `${monto(p.valor, p.monedaBase)} ${etiquetaMoneda(p.monedaBase)}`,
      peso: porcentaje(p.peso, 1),
      ancho: anchoBarra(p.peso),
      noRealizado: porcentaje(p.noRealizadoPct, 2, true),
    })),
    titulo: a.nCarteras === 0 ? 'Sin posición al corte.' : `Dónde está: ${a.nCarterasTxt}${mayor ? `; pesa ${porcentaje(mayor.peso, 1)} en ${nombreCartera(mayor.carteraId)}` : ''}.`,
    linea: ps.length === 0 ? `sin posición al ${FECHA_CORTE}` : `${numero(String(ps.length))} ${ps.length === 1 ? 'posición' : 'posiciones'} al ${FECHA_CORTE} · dato de ejemplo`,
    tituloGrafico: `Precio de cierre de cada mes, en ${etiquetaMoneda(i.moneda)}.`,
    grafico: graficoDe(id),
    fuenteLinea: pr ? `último precio ${formatoPrecio(pr.precio, pr.moneda)} el ${fecha(pr.fecha)}` : 'sin precio todavía',
    precioLinea: pr ? `precio del ${fecha(pr.fecha)}` : SIN_DATO,
    vid: i.id,
    isin: conDato(i.isin, (x) => x),
    nemo: conDato(i.nemotecnico, (x) => x),
    dcv: SIN_DATO,
    moneda3: `${etiquetaMoneda(i.moneda)} · liquidación y indexación: ${SIN_DATO}`,
    regla: pr ? `máx. ${numero(String(pr.politica.maxEdad))} d de edad · ${pr.politica.version}` : SIN_DATO,
    hechos,
    esFondo: f !== null,
    fuentes: pr ? `${pr.fuente} · ${numero(String(pr.fuentesCorroboran))} ${pr.fuentesCorroboran === 1 ? 'fuente corrobora' : 'fuentes corroboran'}` : SIN_DATO,
  }
}
