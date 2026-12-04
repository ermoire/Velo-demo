// Intérprete de Ask varenne para preguntas libres. Determinista y sin IA: reconoce entidades (familia, cartera, cuenta,
// custodio, instrumento, persona, clase, moneda, mes, tipo de movimiento) y una intención por palabras clave, y arma la
// respuesta con cifras YA calculadas en quillay.json (alcances, posiciones, rentabilidades, movimientos, precios).
// Solo busca, filtra, cuenta y ordena (importes con compararDecimal): nunca suma ni convierte monedas.
import {
  DATOS,
  ETIQUETA_CLASE,
  alcancePorClave,
  colaPara,
  compararDecimal,
  cuenta as cuentaDe,
  movimientosDe,
  nombreCartera,
  nombreFamilia,
  nombreInstrumento,
  nombrePersona,
  persona as personaDe,
  posicionesDe,
  rentabilidad as rentabilidadCierre,
} from '@/varenne/lectura'
import { mesesCartera, twrCartera } from './referencias'
import { decimalesDe, etiquetaMoneda, fecha, fechaCorta, fechaHora, mesLargo, millones, montoConMoneda, numero, plural, porcentaje, signo } from '@/varenne/formato'
import type { Cartera, ClaseRaiz, ResumenMoneda, Cuenta, Custodio, Familia, Instrumento, Persona, Posicion, TipoMovimiento } from '@/varenne/tipos'
import { CORTE, FIRMA, SIN_DATO, patrimonioCartera } from './vistas'
import { ETIQUETA_ESTADO_ITEM, ETIQUETA_TIPO_ARCHIVO, ETIQUETA_VEREDICTO, cuadra, diferenciaTexto, etiquetaCuenta } from './vistas-bpo'
import { FILAS as FILAS_PRECIO, fmtPrecio } from './vistas-precios'
import { ETIQUETA_TIPO as ETIQUETA_MOV, ROTULO_ESTADO } from './vistas-movimientos'
import {
  chipsCuadre,
  chipsEntregas,
  mayorAbs,
  normalizar,
  proporcion,
  proporcionConteo,
  proporcionPeso,
  r,
  serieGrafico,
  textoSerie,
  type Bloque,
  type Chip,
  type FilaBarra,
  type Lado,
  type Respuesta,
} from './asistente-base'

// ───────────────────────── destinos (rutas que existen en src/rutas.ts) ─────────────────────────

type Destino = 'posiciones' | 'cartola' | 'carteras' | 'movimientos' | 'precios' | 'activos' | 'conciliacion' | 'pendientes' | 'entregas' | 'patrimonio' | 'equipo'

const DESTINOS: Record<Destino, Record<Lado, [string, string]>> = {
  posiciones: { cliente: ['/cliente/posiciones', 'Operación › Cartolas › Posiciones'], bpo: ['/bpo/posiciones', 'Datos › Posiciones'] },
  cartola: { cliente: ['/cliente/cartola', 'Operación › Cartolas › Cartola 360'], bpo: ['/bpo/cartola360', 'Cartola 360 completa'] },
  carteras: { cliente: ['/cliente/carteras', 'Operación › Cartolas › Carteras'], bpo: ['/bpo/carteras', 'Vista cliente › Carteras y cartola por cartera'] },
  movimientos: { cliente: ['/cliente/movimientos', 'Datos › Movimientos'], bpo: ['/bpo/movimientos', 'Datos › Movimientos'] },
  precios: { cliente: ['/cliente/precios', 'Datos › Precios'], bpo: ['/bpo/precios', 'Datos › Precios'] },
  activos: { cliente: ['/cliente/activos', 'Datos › Activos'], bpo: ['/bpo/activos', 'Datos › Activos'] },
  conciliacion: { cliente: ['/cliente/main', 'Operación › Cierre de hoy · tabla de clientes'], bpo: ['/bpo/conciliacion', 'Equipo › Cierre › Conciliación'] },
  pendientes: { cliente: ['/cliente/preguntas', 'Mensajes · preguntas de varenne'], bpo: ['/bpo/main', 'Equipo › Mi día · Tus pendientes'] },
  entregas: { cliente: ['/cliente/main', 'Operación › Cierre de hoy · cartolas por custodio'], bpo: ['/bpo/flujo', 'Equipo › Cierre › Flujo de ingesta'] },
  patrimonio: { cliente: ['/cliente/head', 'Head › Inicio (elige CLP o USD)'], bpo: ['/bpo/carteras', 'Vista cliente › Carteras y cartola por cartera'] },
  equipo: { cliente: ['/cliente/insights', 'Gerencia › Insights'], bpo: ['/bpo/gerencial', 'Equipo › Monitor de la operación'] },
}

const resp = (lado: Lado, d: Destino, lineas: string[], bloques: (Bloque | null)[] = [], resumen = 1): Respuesta =>
  r(lineas, DESTINOS[d][lado][0], DESTINOS[d][lado][1], bloques, resumen)

/** TWR del cierre; si el cierre la deja pendiente, la completada en src/datos/extra/referencias.json. */
function rentabilidad(carteraId: string, ventana: string) {
  const x = rentabilidadCierre(carteraId, ventana)
  if (x?.pct != null) return x
  const pct = twrCartera(carteraId, ventana)
  return x && pct ? { ...x, pct, estado: 'Preliminar' as const, motivo: null } : x
}

// ───────────────────────── bloques visuales comunes ─────────────────────────

const recortarFilas = <T,>(xs: T[], max = MAX): T[] => xs.slice(0, max)
/** Barras de importes de UNA moneda, ancho relativo a la mayor. */
function barrasImporte(titulo: string, xs: { etiqueta: string; valor: string; monto: string }[], nota?: string): Bloque | null {
  if (xs.length === 0) return null
  const max = mayorAbs(xs.map((x) => x.monto))
  return { tipo: 'barras', titulo, filas: xs.map((x) => ({ etiqueta: x.etiqueta, valor: x.valor, proporcion: proporcion(x.monto, max) })), ...(nota ? { nota } : {}) }
}
/** Barras divergentes de rentabilidades (%); sin dato → barra vacía con «Sin dato». */
function barrasRentabilidad(titulo: string, xs: { etiqueta: string; pct: string | null }[], nota?: string): Bloque | null {
  if (xs.length === 0) return null
  const max = mayorAbs(xs.flatMap((x) => (x.pct === null ? [] : [x.pct])))
  const filas: FilaBarra[] = xs.map((x) =>
    x.pct === null
      ? { etiqueta: x.etiqueta, valor: SIN_DATO, proporcion: 0 }
      : { etiqueta: x.etiqueta, valor: porcentaje(x.pct, 2, true), proporcion: proporcion(x.pct, max), negativo: signo(x.pct) === -1 },
  )
  return { tipo: 'barras', titulo, divergente: true, filas, ...(nota ? { nota } : {}) }
}
/** Barras divergentes del resultado no realizado de posiciones de UNA moneda. */
function barrasResultado(titulo: string, xs: Posicion[], total: number): Bloque | null {
  if (xs.length === 0) return null
  const max = mayorAbs(xs.map((p) => p.noRealizado))
  const filas: FilaBarra[] = xs.map((p) => ({
    etiqueta: nombreInstrumento(p.instrumentoId),
    valor: montoFirmado(p.noRealizado, p.monedaBase),
    proporcion: proporcion(p.noRealizado, max),
    negativo: signo(p.noRealizado) === -1,
  }))
  return { tipo: 'barras', titulo, divergente: true, filas, ...(total > xs.length ? { nota: `de ${plural(total, 'posición', 'posiciones')}` } : {}) }
}
const chipVeredicto = (v: keyof typeof ETIQUETA_VEREDICTO): Chip => ({
  texto: ETIQUETA_VEREDICTO[v],
  tono: cuadra(v) ? 'ok' : v === 'DESCUADRA' ? 'error' : 'aviso',
})
/** Precio al corte (kpi) + serie de precio persistida de un instrumento. */
function bloquesPrecio(id: string): { bloques: (Bloque | null)[]; linea: string } {
  const f = FILAS_PRECIO.find((x) => x.id === id)
  if (!f) return { bloques: [], linea: '' }
  const serie = serieGrafico(`Precio de ${f.nombre}, últimos cierres`, (DATOS.seriesPrecio[id] ?? []).slice(-13), (v) => `${fmtPrecio(v)} ${f.moneda}`)
  return {
    bloques: [
      { tipo: 'kpis', items: [{ rotulo: `Precio al ${f.fechaPrecio}`, valor: `${f.precio} ${f.moneda}`, nota: f.nombre }, { rotulo: 'Variación del mes', valor: f.variacion }] },
      { tipo: 'estado', chips: [{ texto: f.estado, tono: f.grupo === 'ok' ? 'ok' : 'aviso' }] },
      serie,
    ],
    linea: textoSerie(serie),
  }
}

// ───────────────────────── entidades ─────────────────────────

export interface Entidades {
  familias: Familia[]
  carteras: Cartera[]
  cuentas: Cuenta[]
  custodios: Custodio[]
  instrumentos: Instrumento[]
  personas: Persona[]
  clase: ClaseRaiz | null
  moneda: 'CLP' | 'USD' | 'CLF' | null
  /** Mes pedido 'AAAA-MM' o ventana ('ytd', '12m', 'inicio'); null si no se nombró. */
  periodo: string | null
  tipoMov: TipoMovimiento | null
  /** «rojas», «con pérdida» → posiciones bajo su costo; «verdes», «con ganancia» → sobre su costo. */
  resultado: 'perdida' | 'ganancia' | null
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const ANIO_CORTE = CORTE.slice(0, 4)

const CLASES: [RegExp, ClaseRaiz][] = [
  [/\brenta fija\b/, 'renta_fija'],
  [/\brenta variable\b/, 'renta_variable'],
  [/\b(caja|liquidez)\b/, 'caja'],
  [/\balternativ[oa]s?\b/, 'alternativos'],
  [/\bmultiactivos?\b/, 'multiactivo'],
  [/\bderivados?\b/, 'derivados'],
]

const TIPOS_MOV: [RegExp, TipoMovimiento][] = [
  [/\baportes?\b/, 'aporte'],
  [/\bretiros?\b/, 'retiro'],
  [/\bdividendos?\b/, 'dividendo'],
  [/\bcupon(es)?\b/, 'cupon'],
  [/\bcomision(es)?\b/, 'comision'],
  [/\bcompras?\b/, 'compra'],
  [/\bventas?\b/, 'venta'],
  [/\bsin clasificar\b/, 'sin_clasificar'],
]

const CUSTODIO_POR_PALABRA: Record<string, string> = { andes: 'CUS-AND', puerto: 'CUS-PUE', atlas: 'CUS-ATL' }
/** Palabras de nombres de instrumento que no bastan solas para reconocerlo (genéricas o de intención). */
const GENERICAS = new Set([
  'fondo', 'fondos', 'mutuo', 'bono', 'bonos', 'etf', 'caja', 'renta', 'fija', 'variable', 'pesos', 'dolar', 'dolares', 'uf', 'global', 'globales',
  'acciones', 'inversion', 'plazo', 'largo', 'crecimiento', 'dividendos', 'banco',
])
const TRIVIALES = new Set(['de', 'del', 'en', 'la', 'el', 'los', 'las', 'y', 'a', 'b', 's', 'sa', 'ejemplo', 'con', 'por', 'para', 'al', 'ii'])

const apellido = (f: Familia) => normalizar(f.nombre.replace(/^Familia\s+/, ''))
const descriptor = (c: Cartera) => normalizar(c.nombre.split(' · ')[1] ?? c.nombre)
const tokens = (s: string) => normalizar(s).split(' ').filter((t) => t !== '' && !TRIVIALES.has(t))

function instrumentosEn(palabras: Set<string>): Instrumento[] {
  const puntaje = (ts: string[]): number => {
    const hit = ts.filter((t) => palabras.has(t))
    const sig = hit.filter((t) => !GENERICAS.has(t))
    const gen = hit.length - sig.length
    // «atlas» solo es el custodio; con otra palabra del nombre («bono atlas») es el instrumento.
    const soloCustodio = sig.every((t) => t in CUSTODIO_POR_PALABRA) && hit.length === sig.length && sig.length === 1
    if (sig.length === 0 || soloCustodio) return 0
    return sig.length + gen * 0.5 - (ts.length - hit.length) * 0.01
  }
  const directos = DATOS.instrumentos.filter((i) => [i.isin, i.nemotecnico].some((x) => x !== null && palabras.has(x.toLowerCase())))
  if (directos.length > 0) return directos
  const porNombre = DATOS.instrumentos.map((i) => ({ i, p: puntaje(tokens(i.nombre)) })).filter((x) => x.p > 0)
  const porEmisor = porNombre.length > 0 ? [] : DATOS.instrumentos.map((i) => ({ i, p: i.emisor ? puntaje(tokens(i.emisor)) : 0 })).filter((x) => x.p >= 1.5)
  const xs = porNombre.length > 0 ? porNombre : porEmisor
  const max = Math.max(0, ...xs.map((x) => x.p))
  const mejores = xs.filter((x) => max - x.p < 0.005).map((x) => x.i)
  return mejores.length <= 8 ? mejores : []
}

export function entidades(texto: string): Entidades {
  const t = normalizar(texto)
  const pal = new Set(t.split(' '))
  const familias = DATOS.familias.filter((f) => pal.has(apellido(f)))

  const carteras: Cartera[] = []
  const cuentas: Cuenta[] = []
  for (const m of t.matchAll(/\bprt (\d{4})\b/g)) {
    const c = DATOS.carteras.find((x) => x.codigo === `PRT-${m[1]}`)
    if (c) carteras.push(c)
  }
  for (const m of t.matchAll(/\bcta (\d{3})\b/g)) {
    const c = cuentaDe(`CTA-${m[1]}`)
    if (c) cuentas.push(c)
  }
  for (const m of t.matchAll(/\b(\d{4})\b/g)) {
    const d = m[1] ?? ''
    const c = DATOS.cuentas.find((x) => x.referencia.endsWith(d))
    if (c && !cuentas.includes(c)) cuentas.push(c)
    const k = DATOS.carteras.find((x) => x.codigo === `PRT-${d}`)
    if (k && !carteras.includes(k)) carteras.push(k)
  }
  for (const c of DATOS.carteras) {
    if (carteras.includes(c) || !` ${t} `.includes(` ${descriptor(c)} `)) continue
    const mismoDescriptor = DATOS.carteras.filter((x) => descriptor(x) === descriptor(c))
    if (familias.some((f) => f.id === c.familiaId) || mismoDescriptor.length === 1) carteras.push(c)
  }

  const custodios = DATOS.custodios.filter((c) => Object.entries(CUSTODIO_POR_PALABRA).some(([p, id]) => id === c.id && pal.has(p)))
  const instrumentos = instrumentosEn(pal)
  // «bono corporativo atlas»: la palabra es del instrumento, no del custodio.
  const custodiosLibres = custodios.filter((c) => !instrumentos.some((i) => tokens(i.nombre).some((x) => CUSTODIO_POR_PALABRA[x] === c.id)))
  const personas = DATOS.personas.filter((p) => tokens(p.nombre).some((x) => x.length >= 4 && pal.has(x)))
  const clase = CLASES.find(([re]) => re.test(t))?.[1] ?? null
  const moneda = /\b(usd|dolar|dolares)\b/.test(t) ? 'USD' : /\b(clp|pesos)\b/.test(t) ? 'CLP' : /\b(uf|clf)\b/.test(t) ? 'CLF' : null
  const tipoMov = TIPOS_MOV.find(([re]) => re.test(t))?.[1] ?? null

  let periodo: string | null = null
  const mes = MESES.findIndex((m) => pal.has(m))
  if (mes >= 0) {
    const anio = new RegExp(`\\b${MESES[mes]} (?:de |del )?(20\\d\\d)\\b`).exec(t)?.[1] ?? ANIO_CORTE
    periodo = `${anio}-${String(mes + 1).padStart(2, '0')}`
  } else if (/\b(ytd|en el ano|este ano|ano en curso|en lo que va del ano)\b/.test(t)) periodo = 'ytd'
  else if (/\b(12 meses|doce meses|ultimo ano)\b/.test(t)) periodo = '12m'
  else if (/\bdesde el inicio\b|\bdesde inicio\b|\bhistoric[oa]\b/.test(t)) periodo = 'inicio'

  const resultado = /\b(roj[oa]s?|perdidas?|pierden?|perdiendo|negativ[oa]s?|bajo (el |su )?costo|minusvalias?)\b/.test(t)
    ? 'perdida'
    : /\b(verdes?|ganancias?|ganan|ganando|positiv[oa]s?|sobre (el |su )?costo|plusvalias?)\b/.test(t)
      ? 'ganancia'
      : null
  return { familias, carteras, cuentas, custodios: custodiosLibres, instrumentos, personas, clase, moneda, periodo, tipoMov, resultado }
}

// ───────────────────────── intención ─────────────────────────

export type Intencion =
  | 'banquero'
  | 'fx'
  | 'conciliacion'
  | 'entregas'
  | 'precio'
  | 'rentabilidad'
  | 'movimientos'
  | 'posiciones'
  | 'composicion'
  | 'patrimonio'
  | 'pendientes'
  | 'cuentas'
  | 'conteo'
  | 'ficha'

/** En orden de prioridad para los empates. */
const INTENCIONES: [Intencion, RegExp][] = [
  ['banquero', /\b(banquer[oa]s?|responsables?|ejecutiv[oa]s?|asesor(a|es)?|a cargo|quien atiende|quien lleva)\b/g],
  ['fx', /\b(tipo de cambio|tipos de cambio|tipo cambio|dolar observado|valor del dolar|valor de la uf|cuanto (esta|vale) (el dolar|la uf))\b/g],
  ['conciliacion', /\b(concilia(cion|da|das|do|dos)?|cuadra|cuadran|descuadra|descuadran|descuadre|diferencias?|residual)\b/g],
  ['entregas', /\b(entregas?|archivos?|llego|llegaron|tarde|atrasad[oa]s?|recepcion|recibid[oa]s?|faltan?|faltantes?)\b/g],
  ['precio', /\b(precios?|desfasad[oa]s?|arrastrad[oa]s?|cotizacion|valor cuota|incoherentes?|sin testigo)\b/g],
  ['rentabilidad', /\b(rentabilidad(es)?|rindio|rinde|rindieron|rinden|rendimientos?|twr|retornos?|desempeno)\b/g],
  ['movimientos', /\b(movimientos?|aportes?|retiros?|dividendos?|cupon(es)?|comision(es)?|flujos?|compras?|ventas?|abonos?|transacciones)\b/g],
  ['posiciones', /\b(posicion(es)?|tenencias?|holdings?|que tiene[n]?|en que (esta|invierte)|invertid[oa]s?|top|mayores|roj[oa]s|en rojo|verdes|en verde|no realizad[oa]s?|minusvalias?|plusvalias?)\b/g],
  ['composicion', /\b(composicion|asignacion|distribucion|por clase|exposicion|clases? de activos?|repartid[oa])\b/g],
  ['patrimonio', /\b(patrimonio|aum|cuanto (tiene|tienen|tengo|vale|valen|suma)|valor total|monto total|tamano)\b/g],
  ['pendientes', /\b(pendientes?|cola|casos?|preguntas?|tareas?|incidencias?|tickets?|por responder)\b/g],
  ['cuentas', /\bcuentas\b/g],
  ['conteo', /\b(cuant[oa]s|que|cuales|lista(do)?( de)?|todos los|todas las) (familias|clientes|carteras|cuentas|instrumentos|custodios)\b|^(familias|clientes|carteras|instrumentos|custodios)$/g],
  ['ficha', /\b(que es|ficha|isin|emisor|nemotecnico|quien emite)\b/g],
]

export function intencion(texto: string): Intencion | null {
  const t = normalizar(texto)
  let mejor: Intencion | null = null
  let n = 0
  for (const [id, re] of INTENCIONES) {
    const k = t.match(re)?.length ?? 0
    if (k > n) {
      mejor = id
      n = k
    }
  }
  return mejor
}

// ───────────────────────── formato común ─────────────────────────

const MAX = 8
const recortar = (xs: string[], max = MAX): string[] => (xs.length > max ? [...xs.slice(0, max), `… y ${xs.length - max} más.`] : xs)
const mmFirmado = (v: string, moneda: string) => (signo(v) === 1 ? `+${millones(v, moneda)}` : millones(v, moneda))
const montoFirmado = (v: string, moneda: string) => `${numero(v, decimalesDe(moneda), true)} ${etiquetaMoneda(moneda)}`
const ventanaExiste = (v: string) => DATOS.ventanas.some((x) => x.id === v)
const rotuloPeriodo = (p: string) => DATOS.ventanas.find((x) => x.id === p)?.rotulo ?? (/^\d{4}-\d{2}$/.test(p) ? mesLargo(`${p}-01`) : p)
const enPeriodo = (v: string) =>
  v === 'ytd' ? 'en el año' : v === '12m' ? 'en los últimos 12 meses' : v === 'inicio' ? 'desde el inicio' : `en ${rotuloPeriodo(v).toLowerCase()}`
const VENTANAS_TXT = DATOS.ventanas.map((v) => v.rotulo.toLowerCase()).join(', ')

/** Alcance pedido: una cartera, una familia o la firma completa. */
interface Ambito {
  clave: string
  nombre: string
  carteras: Cartera[]
  familiaId: string | null
}
function ambito(e: Entidades): Ambito {
  if (e.carteras.length > 0) {
    const c = e.carteras[0]!
    return { clave: `cartera:${c.id}`, nombre: `${c.nombre} (${c.codigo})`, carteras: e.carteras.slice(0, 1), familiaId: c.familiaId }
  }
  if (e.familias.length > 0) {
    const f = e.familias[0]!
    return { clave: `familia:${f.id}`, nombre: f.nombre, carteras: DATOS.carteras.filter((c) => c.familiaId === f.id), familiaId: f.id }
  }
  return { clave: 'organizacion', nombre: FIRMA, carteras: [...DATOS.carteras], familiaId: null }
}
const resumenes = (a: Ambito) => alcancePorClave(a.clave)?.monedas ?? []
const enCuentas = (a: Ambito) => new Set(a.carteras.flatMap((c) => c.cuentaIds))

// ───────────────────────── respuestas por intención ─────────────────────────

function lineaPosicion(p: Posicion, peso: string | undefined, conCartera: boolean): string {
  return `${nombreInstrumento(p.instrumentoId)}${conCartera ? ` · ${nombreCartera(p.carteraId)}` : ''}: ${montoConMoneda(p.valor, p.monedaBase)}${peso ? ` (${porcentaje(peso, 1)} del total en ${etiquetaMoneda(p.monedaBase)})` : ''}.`
}

function posiciones(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const filtros: string[] = []
  if (e.clase) filtros.push(ETIQUETA_CLASE[e.clase].toLowerCase())
  if (e.custodios[0]) filtros.push(`en ${e.custodios[0].nombre}`)
  if (e.instrumentos.length > 0) filtros.push(e.instrumentos.map((i) => i.nombre).join(' o '))
  if (e.resultado) filtros.push(e.resultado === 'perdida' ? 'con pérdida no realizada' : 'con ganancia no realizada')
  const pasa = (p: Posicion) =>
    (e.resultado === null || signo(p.noRealizado) === (e.resultado === 'perdida' ? -1 : 1)) &&
    (e.clase === null || p.clase === e.clase) &&
    (e.custodios[0] === undefined || p.custodioId === e.custodios[0].id) &&
    (e.instrumentos.length === 0 || e.instrumentos.some((i) => i.id === p.instrumentoId)) &&
    (e.cuentas.length === 0 || e.cuentas.some((c) => c.id === p.cuentaId))
  const lineas: string[] = []
  const barras: (Bloque | null)[] = []
  const conteos: { x: ResumenMoneda; n: number }[] = []
  let total = 0
  for (const res of resumenes(a)) {
    const xs = posicionesDe(res).filter(pasa)
    if (xs.length === 0) continue
    // Con «rojas»/«verdes»: de mayor a menor resultado no realizado (la pérdida más grande primero).
    if (e.resultado) xs.sort((p, q) => (e.resultado === 'perdida' ? 1 : -1) * compararDecimal(p.noRealizado, q.noRealizado))
    total += xs.length
    conteos.push({ x: res, n: xs.length })
    barras.push(
      e.resultado
        ? barrasResultado(`${e.resultado === 'perdida' ? 'Mayores pérdidas' : 'Mayores ganancias'} no realizadas en ${etiquetaMoneda(res.moneda)}`, xs.slice(0, 5), xs.length)
        : barrasImporte(
        `Mayores posiciones en ${etiquetaMoneda(res.moneda)}`,
        xs.slice(0, 5).map((p) => ({ etiqueta: nombreInstrumento(p.instrumentoId), valor: montoConMoneda(p.valor, p.monedaBase), monto: p.valor })),
        xs.length > 5 ? `de ${plural(xs.length, 'posición', 'posiciones')}` : undefined,
      ),
    )
    lineas.push(
      `En ${etiquetaMoneda(res.moneda)} (${plural(xs.length, 'posición', 'posiciones')}${filtros.length === 0 ? `, patrimonio ${millones(res.patrimonio, res.moneda)}` : ''}); ${e.resultado ? (e.resultado === 'perdida' ? 'las de mayor pérdida' : 'las de mayor ganancia') : 'las mayores'}:`,
      ...xs.slice(0, 5).map((p) =>
        e.resultado
          ? `${nombreInstrumento(p.instrumentoId)}${a.carteras.length > 1 ? ` · ${nombreCartera(p.carteraId)}` : ''}: resultado no realizado ${montoFirmado(p.noRealizado, p.monedaBase)}${p.noRealizadoPct ? ` (${porcentaje(p.noRealizadoPct, 2, true)} sobre su costo)` : ''}; valor ${montoConMoneda(p.valor, p.monedaBase)}.`
          : lineaPosicion(p, res.pesoPosicion[p.id], a.carteras.length > 1),
      ),
    )
  }
  const de = `${a.nombre}${e.cuentas[0] ? `, cuenta ${etiquetaCuenta(e.cuentas[0].id)}` : ''}${filtros.length ? ` (${filtros.join(' · ')})` : ''}`
  if (total === 0) return resp(lado, 'posiciones', [`${SIN_DATO}: ${de} no tiene posiciones al ${fecha(CORTE)} que calcen con lo que pediste.`])
  // Sin filtros: patrimonio por moneda (con su número de posiciones); con filtros, solo el conteo.
  const kpis: Bloque = {
    tipo: 'kpis',
    items:
      filtros.length === 0
        ? conteos.map(({ x, n }) => ({ rotulo: `Patrimonio en ${etiquetaMoneda(x.moneda)}`, valor: millones(x.patrimonio, x.moneda), nota: plural(n, 'posición', 'posiciones') }))
        : [{ rotulo: 'Posiciones', valor: numero(String(total)), nota: 'en total' }],
  }
  return resp(
    lado,
    'posiciones',
    [`Posiciones de ${de} al ${fecha(CORTE)}: ${plural(total, 'posición', 'posiciones')} en total. Valores de mercado en la moneda base de cada cartera; cada moneda va por separado.`, ...lineas],
    [kpis, ...barras],
  )
}

function patrimonio(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const rs = resumenes(a)
  if (rs.length === 0) return resp(lado, 'carteras', [`${SIN_DATO}: no hay patrimonio persistido para ${a.nombre} al corte.`])
  const lineas = [
    `Patrimonio de ${a.nombre} al cierre de ${mesLargo(CORTE)}: ${rs.map((x) => millones(x.patrimonio, x.moneda)).join(' y ')}. Cada moneda va por separado.`,
  ]
  const bloques: (Bloque | null)[] = [{ tipo: 'kpis', items: rs.map((x) => ({ rotulo: `Patrimonio en ${etiquetaMoneda(x.moneda)}`, valor: millones(x.patrimonio, x.moneda), nota: plural(x.carteras, 'cartera', 'carteras') })) }]
  if (a.familiaId !== null && a.carteras.length > 1) {
    // Una barra por cartera, agrupadas por moneda base: nunca se comparan importes de monedas distintas.
    for (const x of rs) {
      const cs = a.carteras.flatMap((c) => {
        const p = patrimonioCartera(c.id)
        return p && p.moneda === x.moneda ? [{ etiqueta: `${c.nombre} (${c.codigo})`, valor: millones(p.valor, p.moneda), monto: p.valor }] : []
      })
      bloques.push(barrasImporte(`Por cartera en ${etiquetaMoneda(x.moneda)}`, cs.sort((p, q) => compararDecimal(q.monto, p.monto))))
    }
    lineas.push(
      'Por cartera:',
      ...a.carteras.map((c) => {
        const p = patrimonioCartera(c.id)
        return `${c.nombre} (${c.codigo}): ${p ? millones(p.valor, p.moneda) : SIN_DATO}.`
      }),
    )
  } else if (a.familiaId === null) {
    lineas.push(...rs.map((x) => `En ${etiquetaMoneda(x.moneda)}: ${plural(x.carteras, 'cartera', 'carteras')}, ${plural(x.posiciones, 'posición', 'posiciones')}.`))
  } else {
    lineas.push(...rs.map((x) => `En ${etiquetaMoneda(x.moneda)}: ${plural(x.carteras, 'cartera', 'carteras')}.`))
  }
  if (a.carteras.length === 1) {
    const c = a.carteras[0]!
    const serie = serieGrafico(`Patrimonio de ${c.nombre}, últimos cierres`, (DATOS.series.find((x) => x.carteraId === c.id)?.meses ?? []).slice(-12), (v) => millones(v, c.monedaBase))
    lineas.push(textoSerie(serie))
    bloques.push(serie)
  }
  return resp(lado, a.familiaId === null ? 'patrimonio' : 'carteras', lineas, bloques)
}

function rentabilidades(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const v = e.periodo ?? DATOS.firma.periodo
  if (!ventanaExiste(v)) {
    // Un mes que no es ventana del cierre: TWR mensual de la serie de cada cartera.
    const xs = a.carteras.flatMap((c) => {
      const pct = mesesCartera(c.id).find((m) => m.fecha.startsWith(v))?.pct
      return pct ? [{ c, pct }] : []
    })
    if (xs.length === 0) {
      const fechas = a.carteras.flatMap((c) => mesesCartera(c.id).map((m) => m.fecha)).sort()
      return resp(lado, 'cartola', [
        `No hay rentabilidad para ${rotuloPeriodo(v)}: está calculada para ${VENTANAS_TXT}${fechas.length ? `, y mes a mes de ${mesLargo(fechas[0]!)} a ${mesLargo(fechas[fechas.length - 1]!)}` : ''}.`,
      ])
    }
    xs.sort((p, q) => compararDecimal(q.pct, p.pct))
    return resp(
      lado,
      'cartola',
      [
        `Rentabilidad (TWR) de ${rotuloPeriodo(v).toLowerCase()}, ${plural(xs.length, 'cartera', 'carteras')} de ${a.nombre}:`,
        ...recortar(xs.map(({ c, pct }) => `${c.nombre} (${c.codigo}): ${porcentaje(pct, 2, true)}.`)),
      ],
      [barrasRentabilidad(`Rentabilidad de ${rotuloPeriodo(v).toLowerCase()}, por cartera`, recortarFilas(xs).map(({ c, pct }) => ({ etiqueta: `${c.nombre} (${c.codigo})`, pct })))],
    )
  }
  const filas = a.carteras.map((c) => ({ c, x: rentabilidad(c.id, v) }))
  const linea = ({ c, x }: (typeof filas)[number]) =>
    x?.pct != null
      ? `${c.nombre} (${c.codigo}): ${porcentaje(x.pct, 2, true)}, ${x.estado.toLowerCase()}.`
      : `${c.nombre} (${c.codigo}): ${SIN_DATO}${x?.motivo ? ` (${x.motivo.toLowerCase()})` : ''}.`
  const rot = enPeriodo(v)
  if (a.familiaId !== null && a.carteras.length === 1) {
    const { c, x } = filas[0]!
    const serie = serieGrafico(`Patrimonio de ${c.nombre}, últimos cierres`, (DATOS.series.find((s) => s.carteraId === c.id)?.meses ?? []).slice(-12), (v) =>
      millones(v, c.monedaBase),
    )
    const pat = patrimonioCartera(c.id)
    return resp(
      lado,
      'cartola',
      [
        `Rentabilidad (TWR, neta de gastos) de ${a.nombre} ${rot}, por cartera en su moneda base:`,
        linea(filas[0]!),
        pat ? `Patrimonio al ${fecha(CORTE)}: ${millones(pat.valor, pat.moneda)}.` : '',
        textoSerie(serie),
      ],
      [
        {
          tipo: 'kpis',
          items: [
            { rotulo: `Rentabilidad ${rot} (TWR)`, valor: x?.pct != null ? porcentaje(x.pct, 2, true) : SIN_DATO, nota: x?.pct != null ? x.estado.toLowerCase() : (x?.motivo?.toLowerCase() ?? '') },
            ...(pat ? [{ rotulo: `Patrimonio al ${fecha(CORTE)}`, valor: millones(pat.valor, pat.moneda) }] : []),
          ],
        },
        serie,
      ],
    )
  }
  if (a.familiaId !== null) {
    return resp(
      lado,
      'cartola',
      [
        `Rentabilidad (TWR, neta de gastos) de ${a.nombre} ${rot}, por cartera en su moneda base:`,
        ...filas.map(linea),
        'La rentabilidad es por cartera: no se promedia entre carteras ni monedas.',
      ],
      [barrasRentabilidad(`Rentabilidad ${rot}, por cartera`, filas.map(({ c, x }) => ({ etiqueta: `${c.nombre} (${c.codigo})`, pct: x?.pct ?? null })))],
    )
  }
  const con = filas.filter((f) => f.x?.pct != null).sort((p, q) => compararDecimal(q.x!.pct!, p.x!.pct!))
  const sin = filas.filter((f) => f.x?.pct == null)
  const extremos = [...con.slice(0, 3), ...con.slice(-3)]
  return resp(lado, 'cartola', [
    `Rentabilidad (TWR) de las ${plural(filas.length, 'cartera', 'carteras')} de ${FIRMA} ${rot}${sin.length ? `: ${con.length} calculadas y ${sin.length} pendientes de calcular` : ""}.`,
    'Las más altas:',
    ...con.slice(0, 3).map(linea),
    'Las más bajas:',
    ...con.slice(-3).reverse().map(linea),
    ...(sin.length ? ['Pendientes de calcular:', ...sin.map(linea)] : []),
  ], [
    { tipo: 'kpis', items: [{ rotulo: 'Carteras con rentabilidad', valor: String(con.length), nota: `de ${filas.length}` }, ...(sin.length ? [{ rotulo: 'Pendientes de calcular', valor: String(sin.length) }] : [])] },
    barrasRentabilidad(`Las 3 más altas y las 3 más bajas ${rot}`, extremos.map(({ c, x }) => ({ etiqueta: `${c.nombre} (${c.codigo})`, pct: x!.pct }))),
  ])
}

function movimientos(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const mes = e.periodo !== null && /^\d{4}-\d{2}$/.test(e.periodo) ? e.periodo : DATOS.firma.periodo
  const meses = [...new Set(DATOS.movimientos.map((m) => m.fecha.slice(0, 7)))].sort()
  const cuentas = e.cuentas.length ? new Set(e.cuentas.map((c) => c.id)) : null
  const xs = movimientosDe({ carteraIds: e.cuentas.length ? undefined : a.carteras.map((c) => c.id), mes })
    .filter((m) => (cuentas === null || cuentas.has(m.cuentaId)) && (e.tipoMov === null || m.tipo === e.tipoMov) && (e.custodios[0] === undefined || m.custodioId === e.custodios[0].id))
    .filter((m) => e.instrumentos.length === 0 || e.instrumentos.some((i) => i.id === m.instrumentoId))
    .sort((p, q) => (p.fecha < q.fecha ? 1 : p.fecha > q.fecha ? -1 : 0))
  const de = e.cuentas[0] ? `la cuenta ${etiquetaCuenta(e.cuentas[0].id)} (${nombreCartera(e.cuentas[0].carteraId)})` : a.nombre
  const que = e.tipoMov ? ETIQUETA_MOV[e.tipoMov].toLowerCase() : 'movimiento'
  if (!meses.includes(mes))
    return resp(lado, 'movimientos', [`${SIN_DATO}: no hay movimientos cargados para ${mesLargo(`${mes}-01`)}. Están de ${mesLargo(`${meses[0]}-01`)} a ${mesLargo(`${meses[meses.length - 1]}-01`)}.`])
  const vistos = recortarFilas(xs, 6)
  const conCartera = a.carteras.length > 1 || cuentas !== null
  const bloques: (Bloque | null)[] = [
    { tipo: 'kpis', items: [{ rotulo: 'Movimientos', valor: numero(String(xs.length)), nota: mesLargo(`${mes}-01`) }] },
    vistos.length
      ? {
          tipo: 'tabla',
          titulo: xs.length > vistos.length ? `Los ${vistos.length} más recientes` : 'Detalle',
          columnas: ['Fecha', 'Tipo', 'Detalle', 'Monto'],
          filas: vistos.map((m) => [
            fechaCorta(m.fecha).replace(' ', '\u00a0'),
            ETIQUETA_MOV[m.tipo],
            `${m.instrumentoId ? nombreInstrumento(m.instrumentoId) : m.glosaOrigen}${conCartera ? ` · ${nombreCartera(m.carteraId)}` : ''}`,
            montoFirmado(m.monto, m.moneda),
          ]),
          derecha: [3],
        }
      : null,
  ]
  const lineas = [
    xs.length === 0
      ? `${de} no tiene ${que === 'movimiento' ? 'movimientos' : `movimientos de tipo ${que}`} en ${mesLargo(`${mes}-01`)}.`
      : `${de}: ${plural(xs.length, e.tipoMov ? `movimiento de tipo ${que}` : 'movimiento', e.tipoMov ? `movimientos de tipo ${que}` : 'movimientos')} en ${mesLargo(`${mes}-01`)}.`,
    ...recortar(
      xs.map(
        (m) =>
          `${fechaCorta(m.fecha)} · ${ETIQUETA_MOV[m.tipo]} · ${m.instrumentoId ? nombreInstrumento(m.instrumentoId) : m.glosaOrigen} · ${montoFirmado(m.monto, m.moneda)}${conCartera ? ` · ${nombreCartera(m.carteraId)}` : ''} · ${ROTULO_ESTADO[m.estado].toLowerCase()}.`,
      ),
      6,
    ),
  ]
  // Flujos netos persistidos del alcance (solo si la pregunta no filtra por tipo, cuenta, custodio o instrumento).
  if (!e.tipoMov && !cuentas && !e.custodios[0] && e.instrumentos.length === 0 && ventanaExiste(mes)) {
    const netos = resumenes(a).map((x) => x.ventanas[mes]?.flujosNetos ?? null)
    const rs = resumenes(a)
    if (rs.length) {
      lineas.push(`Flujos netos del mes: ${rs.map((x, i) => (netos[i] == null ? `${SIN_DATO} en ${x.moneda}` : mmFirmado(netos[i]!, x.moneda))).join(' y ')}.`)
      const k = bloques[0]
      // Con flujos netos persistidos, el conteo ya está en el titular: los kpis son los flujos por moneda.
      if (k?.tipo === 'kpis')
        k.items.splice(0, 1, ...rs.map((x, i) => ({ rotulo: `Flujos netos en ${etiquetaMoneda(x.moneda)}`, valor: netos[i] == null ? SIN_DATO : mmFirmado(netos[i]!, x.moneda) })))
    }
  }
  return resp(lado, 'movimientos', lineas, bloques)
}

function lineaPrecio(id: string): string {
  const f = FILAS_PRECIO.find((x) => x.id === id)
  if (!f) return `${nombreInstrumento(id)}: precio ${SIN_DATO}.`
  const atraso = f.grupo === 'ok' ? '' : ` ${f.estadoTitulo}${f.edad !== '—' ? ` (${f.edad} de antigüedad, política ${f.politica})` : ''}.`
  const ajuste = f.ajusteTipo !== 'Sin ajuste' ? ` Ajuste propuesto: ${f.ajusteTipo.toLowerCase()}, ${f.ajusteEstado}.` : ''
  return `${f.nombre} (${f.ids}): ${f.precio} ${f.moneda} al ${f.fechaPrecio} · ${f.estado.toLowerCase()} · fuente ${f.fuente} · variación del mes ${f.variacion}.${atraso}${ajuste}`
}

const tablaPrecios = (ids: string[]): string[][] =>
  ids.flatMap((id) => {
    const f = FILAS_PRECIO.find((x) => x.id === id)
    return f ? [[f.nombre, `${f.precio} ${f.moneda}`, f.estado]] : []
  })

function precios(lado: Lado, e: Entidades): Respuesta {
  if (e.instrumentos.length > 0) {
    const bp = e.instrumentos.length === 1 ? bloquesPrecio(e.instrumentos[0]!.id) : { bloques: [], linea: '' }
    return resp(
      lado,
      'precios',
      [
        e.instrumentos.length > 1 ? `Encontré ${e.instrumentos.length} instrumentos con ese nombre; sus precios al ${fecha(CORTE)}:` : '',
        ...e.instrumentos.map((i) => lineaPrecio(i.id)),
        bp.linea,
      ],
      e.instrumentos.length > 1
        ? [{ tipo: 'tabla', titulo: `Precios al ${fecha(CORTE)}`, columnas: ['Instrumento', 'Precio', 'Estado'], filas: tablaPrecios(e.instrumentos.map((i) => i.id)), derecha: [1] }]
        : bp.bloques,
      e.instrumentos.length > 1 ? 1 : 0,
    )
  }
  const a = ambito(e)
  const ids = a.familiaId === null ? null : new Set(DATOS.posiciones.filter((p) => a.carteras.some((c) => c.id === p.carteraId)).map((p) => p.instrumentoId))
  const filas = FILAS_PRECIO.filter((f) => (ids === null || ids.has(f.id)) && (e.clase === null || f.clase === e.clase))
  const atencion = filas.filter((f) => f.grupo !== 'ok')
  return resp(
    lado,
    'precios',
    [
      `${a.familiaId === null ? `De los ${filas.length} instrumentos` : `De los ${filas.length} instrumentos que tiene ${a.nombre}`}${e.clase ? ` de ${ETIQUETA_CLASE[e.clase].toLowerCase()}` : ''}, ${filas.length - atencion.length} tienen precio al día al ${fecha(CORTE)} y ${atencion.length} piden atención:`,
      ...recortar(atencion.map((f) => lineaPrecio(f.id))),
    ],
    [
      { tipo: 'progreso', rotulo: 'Precio al día', valor: `${filas.length - atencion.length} de ${filas.length}`, proporcion: proporcionConteo(filas.length - atencion.length, filas.length) },
      {
        tipo: 'estado',
        chips: [
          { texto: `${filas.length - atencion.length} al día`, tono: 'ok' },
          { texto: `${atencion.length} piden atención`, tono: atencion.length > 0 ? 'aviso' : 'neutro' },
        ],
      },
      atencion.length ? { tipo: 'tabla', titulo: 'Piden atención', columnas: ['Instrumento', 'Precio', 'Estado'], filas: tablaPrecios(recortarFilas(atencion).map((f) => f.id)), derecha: [1] } : null,
    ],
  )
}

function conciliacion(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const cts = enCuentas(a)
  const cds = DATOS.cuentasDia.filter(
    (c) => (a.familiaId === null || cts.has(c.cuentaId)) && (e.custodios[0] === undefined || c.custodioId === e.custodios[0].id) && (e.cuentas.length === 0 || e.cuentas.some((x) => x.id === c.cuentaId)),
  )
  const sin = cds.filter((c) => !cuadra(c.veredicto))
  const de = e.custodios[0] ? `${a.nombre} en ${e.custodios[0].nombre}` : a.nombre
  const no = sin.filter((c) => c.veredicto === 'DESCUADRA').length
  return resp(
    lado,
    'conciliacion',
    [
      `Conciliación al ${fecha(CORTE)} de ${de}: ${cds.length - sin.length} de ${plural(cds.length, 'cuenta cuadra', 'cuentas cuadran')}.`,
      ...(sin.length === 0
        ? ['Ninguna cuenta queda sin cuadrar.']
        : [
            `Sin cuadrar: ${no} no cuadran · ${sin.length - no} sin evaluar.`,
            ...sin.map((c) => `${etiquetaCuenta(c.cuentaId)} · ${nombreCartera(c.carteraId)}: ${ETIQUETA_VEREDICTO[c.veredicto].toLowerCase()} · diferencia ${diferenciaTexto(c)} · etapa ${c.etapa.toLowerCase()}.`),
          ]),
    ],
    [
      { tipo: 'progreso', rotulo: 'Cuentas que cuadran', valor: `${cds.length - sin.length} de ${cds.length}`, proporcion: proporcionConteo(cds.length - sin.length, cds.length) },
      { tipo: 'estado', chips: chipsCuadre(cds.length - sin.length, no, sin.length - no) },
      sin.length
        ? {
            tipo: 'lista',
            items: sin.map((c) => ({
              texto: `${etiquetaCuenta(c.cuentaId)} · ${nombreCartera(c.carteraId)}`,
              detalle: `diferencia ${diferenciaTexto(c)} · etapa ${c.etapa.toLowerCase()}`,
              chips: [chipVeredicto(c.veredicto)],
            })),
          }
        : null,
    ],
  )
}

function pendientes(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const base = lado === 'bpo' ? DATOS.cola.filter((i) => i.estado !== 'borrador') : colaPara('firma')
  const xs = base.filter((i) => i.estado !== 'resuelto' && (a.familiaId === null || i.familiaId === a.familiaId) && (e.personas.length === 0 || e.personas.some((p) => p.id === i.asignadoA)))
  const de = e.personas[0] ? `asignados a ${e.personas[0].nombre}` : `de ${a.nombre}`
  return resp(
    lado,
    'pendientes',
    [
      xs.length === 0 ? `No hay casos abiertos ${de} al ${fecha(CORTE)}.` : `${plural(xs.length, 'caso abierto', 'casos abiertos')} ${de}:`,
      ...recortar(xs.map((i) => `${i.codigo} · ${i.titulo} · ${ETIQUETA_ESTADO_ITEM[i.estado].toLowerCase()}${a.familiaId === null && i.familiaId ? ` · ${nombreFamilia(i.familiaId)}` : ''}.`)),
    ],
    xs.length === 0
      ? [{ tipo: 'estado', chips: [{ texto: 'Sin casos abiertos', tono: 'ok' }] }]
      : [
          {
            tipo: 'lista',
            items: recortarFilas(xs).map((i) => ({
              texto: i.titulo,
              detalle: `${i.codigo}${a.familiaId === null && i.familiaId ? ` · ${nombreFamilia(i.familiaId)}` : ''}`,
              chips: [
                { texto: ETIQUETA_ESTADO_ITEM[i.estado], tono: 'neutro' as const },
                ...(i.asignadoA ? [{ texto: nombrePersona(i.asignadoA), tono: 'neutro' as const }] : []),
              ],
            })),
          },
        ],
  )
}

function entregas(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const cts = enCuentas(a)
  const xs = DATOS.entregas.filter(
    (x) => (a.familiaId === null || cts.has(x.cuentaId)) && (e.custodios[0] === undefined || x.custodioId === e.custodios[0].id) && (e.cuentas.length === 0 || e.cuentas.some((c) => c.id === x.cuentaId)),
  )
  const recibida = (x: (typeof xs)[number]) => x.recepcion === 'a_tiempo' || x.recepcion === 'tarde'
  const de = [e.custodios[0]?.nombre, a.familiaId !== null ? a.nombre : null, e.cuentas[0] ? `cuenta ${etiquetaCuenta(e.cuentas[0].id)}` : null].filter(Boolean).join(' · ') || FIRMA
  const linea = (x: (typeof xs)[number]) =>
    `${ETIQUETA_TIPO_ARCHIVO[x.tipoArchivo]} · ${etiquetaCuenta(x.cuentaId)} · ${nombreFamilia(cuentaDe(x.cuentaId)?.familiaId ?? null)}${x.recibidoEn ? ` · recibido el ${fechaHora(x.recibidoEn)}` : ''}`
  const faltan = xs.filter((x) => !recibida(x))
  const tarde = xs.filter((x) => x.recepcion === 'tarde')
  const llegaron = xs.filter(recibida).length
  const item = (x: (typeof xs)[number], chip: Chip) => ({
    texto: `${ETIQUETA_TIPO_ARCHIVO[x.tipoArchivo]} · ${etiquetaCuenta(x.cuentaId)}`,
    detalle: `${nombreFamilia(cuentaDe(x.cuentaId)?.familiaId ?? null)}${x.recibidoEn ? ` · recibido el ${fechaHora(x.recibidoEn)}` : ''}`,
    chips: [chip],
  })
  return resp(
    lado,
    'entregas',
    [
      `Entregas de ${mesLargo(`${DATOS.firma.periodo}-01`)} (${de}): llegaron ${llegaron} de ${xs.length} archivos; ${llegaron - tarde.length} a tiempo, ${tarde.length} con retraso y ${faltan.length} sin llegar.`,
      ...faltan.map((x) => `No llegó: ${linea(x)}.`),
      ...tarde.map((x) => `Llegó tarde: ${linea(x)}.`),
    ],
    [
      { tipo: 'progreso', rotulo: 'Archivos recibidos', valor: `${llegaron} de ${xs.length}`, proporcion: proporcionConteo(llegaron, xs.length) },
      { tipo: 'estado', chips: chipsEntregas(llegaron - tarde.length, tarde.length, faltan.length) },
      faltan.length + tarde.length
        ? { tipo: 'lista', items: [...faltan.map((x) => item(x, { texto: 'No llegó', tono: 'error' })), ...tarde.map((x) => item(x, { texto: 'Llegó tarde', tono: 'aviso' }))] }
        : null,
    ],
  )
}

function composicion(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const lineas: string[] = []
  const bloques: Bloque[] = []
  // Peso objetivo solo cuando el alcance es una cartera (el objetivo es del perfil de la cartera).
  const perfil = a.carteras.length === 1 ? DATOS.perfiles.find((p) => p.id === a.carteras[0]!.perfilId) : undefined
  for (const res of resumenes(a)) {
    const ls = res.asignacion.clase.filter((l) => (e.clase === null ? signo(l.valor) !== 0 : l.clave === e.clase))
    lineas.push(`En ${etiquetaMoneda(res.moneda)} (${millones(res.patrimonio, res.moneda)}): ${ls.map((l) => `${l.etiqueta} ${porcentaje(l.peso, 1)} (${millones(l.valor, res.moneda)})`).join(' · ') || SIN_DATO}.`)
    const objetivo = (clave: string): string | undefined => (perfil ? perfil.objetivo[clave as ClaseRaiz] : undefined)
    if (perfil) lineas.push(`Objetivo del perfil ${perfil.nombre.toLowerCase()}: ${ls.map((l) => `${l.etiqueta} ${objetivo(l.clave) !== undefined ? porcentaje(objetivo(l.clave)!, 1) : SIN_DATO}`).join(' · ')}.`)
    if (ls.length)
      bloques.push({
        tipo: 'barras',
        titulo: `Peso por clase en ${etiquetaMoneda(res.moneda)}${perfil ? ' · la marca es el objetivo del perfil' : ''}`,
        filas: ls.map((l) => {
          const o = objetivo(l.clave)
          return {
            etiqueta: l.etiqueta,
            valor: `${porcentaje(l.peso, 1)} · ${millones(l.valor, res.moneda)}`,
            proporcion: proporcionPeso(l.peso),
            ...(o !== undefined ? { objetivo: proporcionPeso(o), objetivoTexto: `objetivo ${porcentaje(o, 1)}` } : {}),
          }
        }),
      })
  }
  return resp(lado, 'carteras', [`Composición por clase de activo de ${a.nombre} al ${fecha(CORTE)}:`, ...lineas], bloques)
}

function banquero(lado: Lado, e: Entidades): Respuesta {
  const fs = e.familias.length ? e.familias : e.carteras.length ? DATOS.familias.filter((f) => f.id === e.carteras[0]!.familiaId) : [...DATOS.familias]
  const quien = (f: Familia) => `${f.nombre}: ${nombrePersona(f.banqueroId)}${personaDe(f.banqueroId) ? ` (${personaDe(f.banqueroId)!.funcion.toLowerCase()})` : ''}.`
  if (fs.length === 1) return resp(lado, 'equipo', [`Responsable de ${quien(fs[0]!)}`])
  return resp(lado, 'equipo', ['Responsable de cada familia:', ...fs.map(quien)])
}

function tiposDeCambio(lado: Lado, e: Entidades): Respuesta {
  const mes = e.periodo && /^\d{4}-\d{2}$/.test(e.periodo) ? e.periodo : CORTE.slice(0, 7)
  const xs = DATOS.tiposDeCambio.filter((x) => x.fecha.startsWith(mes))
  if (xs.length === 0) return resp(lado, 'precios', [`${SIN_DATO}: no hay tipo de cambio cargado para ${mesLargo(`${mes}-01`)}.`])
  return resp(lado, 'precios', [
    `Tipos de cambio al ${fecha(xs[0]!.fecha)}:`,
    ...xs.map((x) => `${x.par === 'USD/CLP' ? 'Dólar' : 'UF'} (${x.par}): ${numero(x.valor, 2)} CLP.`),
    'Toda conversión cita el tipo de cambio de su fecha; las monedas no se mezclan en los totales.',
  ], [{ tipo: 'kpis', items: xs.map((x) => ({ rotulo: `${x.par === 'USD/CLP' ? 'Dólar' : 'UF'} (${x.par})`, valor: `${numero(x.valor, 2)} CLP`, nota: `al ${fecha(x.fecha)}` })) }], 0)
}

function cuentasDe(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const xs = DATOS.cuentas.filter((c) => (a.familiaId === null || enCuentas(a).has(c.id)) && (e.custodios[0] === undefined || c.custodioId === e.custodios[0].id))
  const veredicto = (id: string) => {
    const cd = DATOS.cuentasDia.find((x) => x.cuentaId === id)
    return cd ? ETIQUETA_VEREDICTO[cd.veredicto].toLowerCase() : SIN_DATO
  }
  const de = [a.familiaId !== null ? a.nombre : FIRMA, e.custodios[0]?.nombre].filter(Boolean).join(' en ')
  return resp(lado, 'conciliacion', [
    `${de}: ${plural(xs.length, 'cuenta', 'cuentas')}.`,
    ...recortar(xs.map((c) => `${etiquetaCuenta(c.id)} · ${nombreCartera(c.carteraId)} · ${c.moneda} · ${veredicto(c.id)}.`), 10),
  ])
}

function conteo(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  if (a.familiaId !== null) {
    return resp(lado, 'carteras', [`${a.nombre} tiene ${plural(a.carteras.length, 'cartera', 'carteras')} y ${plural(enCuentas(a).size, 'cuenta', 'cuentas')}: ${a.carteras.map((c) => `${c.nombre} (${c.codigo}, ${c.monedaBase})`).join(' · ')}.`])
  }
  const n = (x: number) => numero(String(x))
  return resp(lado, 'carteras', [
    `${FIRMA} al ${fecha(CORTE)}: ${plural(DATOS.familias.length, 'familia', 'familias')}, ${plural(DATOS.carteras.length, 'cartera', 'carteras')}, ${plural(DATOS.cuentas.length, 'cuenta', 'cuentas')} en ${plural(DATOS.custodios.length, 'custodio', 'custodios')} y ${plural(DATOS.instrumentos.length, 'instrumento', 'instrumentos')}.`,
    `Custodios: ${DATOS.custodios.map((c) => `${c.nombre} (${plural(DATOS.cuentas.filter((x) => x.custodioId === c.id).length, 'cuenta', 'cuentas')})`).join(' · ')}.`,
    `Familias: ${DATOS.familias.map((f) => f.nombre.replace(/^Familia /, '')).join(' · ')}.`,
  ], [
    {
      tipo: 'kpis',
      items: [
        { rotulo: 'Familias', valor: n(DATOS.familias.length) },
        { rotulo: 'Carteras', valor: n(DATOS.carteras.length) },
        { rotulo: 'Cuentas', valor: n(DATOS.cuentas.length), nota: `en ${plural(DATOS.custodios.length, 'custodio', 'custodios')}` },
        { rotulo: 'Instrumentos', valor: n(DATOS.instrumentos.length) },
      ],
    },
  ], 0)
}

// ───────────────────────── resúmenes de entidad (sin intención) ─────────────────────────

function fichaInstrumento(lado: Lado, e: Entidades): Respuesta {
  const bp = e.instrumentos.length === 1 ? bloquesPrecio(e.instrumentos[0]!.id) : { bloques: [], linea: '' }
  const lineas = e.instrumentos.flatMap((i) => {
    const carteras = new Set(DATOS.posiciones.filter((p) => p.instrumentoId === i.id).map((p) => p.carteraId))
    return [
      `${i.nombre}: ${ETIQUETA_CLASE[i.clase].toLowerCase()} (${i.subclase.toLowerCase()}), en ${etiquetaMoneda(i.moneda)}, emisor ${i.emisor ?? SIN_DATO}; lo tienen ${plural(carteras.size, 'cartera', 'carteras')}.`,
      lineaPrecio(i.id),
    ]
  })
  return resp(lado, 'activos', [...lineas, bp.linea], bp.bloques, 1)
}

function resumenFamilia(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const f = DATOS.familias.find((x) => x.id === a.familiaId)!
  const cds = DATOS.cuentasDia.filter((c) => c.familiaId === f.id)
  const sin = cds.filter((c) => !cuadra(c.veredicto))
  const casos = (lado === 'bpo' ? DATOS.cola.filter((i) => i.estado !== 'borrador') : colaPara('firma')).filter((i) => i.familiaId === f.id && i.estado !== 'resuelto')
  const ok = cds.length - sin.length
  return resp(lado, 'carteras', [
    `${f.nombre} al ${fecha(CORTE)} · responsable ${nombrePersona(f.banqueroId)}.`,
    `Patrimonio: ${resumenes(a).map((x) => millones(x.patrimonio, x.moneda)).join(' y ') || SIN_DATO}. Cada moneda va por separado.`,
    `Carteras (${a.carteras.length}): ${a.carteras.map((c) => `${c.nombre} (${c.codigo})`).join(' · ')}.`,
    `Conciliación: ${cds.length - sin.length} de ${plural(cds.length, 'cuenta cuadra', 'cuentas cuadran')}${sin.length ? `; sin cuadrar ${sin.map((c) => `${etiquetaCuenta(c.cuentaId)} (${ETIQUETA_VEREDICTO[c.veredicto].toLowerCase()})`).join(', ')}` : ''}.`,
    casos.length ? `Casos abiertos (${casos.length}): ${casos.map((i) => i.titulo).join(' · ')}.` : 'Sin casos abiertos.',
  ], [
    { tipo: 'kpis', items: resumenes(a).map((x) => ({ rotulo: `Patrimonio en ${etiquetaMoneda(x.moneda)}`, valor: millones(x.patrimonio, x.moneda), nota: plural(x.carteras, 'cartera', 'carteras') })) },
    { tipo: 'progreso', rotulo: 'Cuentas que cuadran', valor: `${ok} de ${cds.length}`, proporcion: proporcionConteo(ok, cds.length) },
    casos.length
      ? { tipo: 'lista', titulo: 'Casos abiertos', items: casos.map((i) => ({ texto: i.titulo, detalle: i.codigo, chips: [{ texto: ETIQUETA_ESTADO_ITEM[i.estado], tono: 'neutro' as const }] })) }
      : { tipo: 'estado', chips: [{ texto: 'Sin casos abiertos', tono: 'ok' }] },
  ], 1)
}

function resumenCartera(lado: Lado, e: Entidades): Respuesta {
  const c = e.carteras[0]!
  const p = patrimonioCartera(c.id)
  const x = rentabilidad(c.id, DATOS.firma.periodo)
  const n = alcancePorClave(`cartera:${c.id}`)?.monedas[0]?.posiciones
  const perfil = DATOS.perfiles.find((q) => q.id === c.perfilId)?.nombre ?? SIN_DATO
  const serie = serieGrafico(`Patrimonio de ${c.nombre}, últimos cierres`, (DATOS.series.find((s) => s.carteraId === c.id)?.meses ?? []).slice(-12), (v) => millones(v, c.monedaBase))
  return resp(lado, 'cartola', [
    `${c.nombre} (${c.codigo}) · ${nombreFamilia(c.familiaId)} · moneda base ${c.monedaBase} · perfil ${perfil.toLowerCase()}.`,
    `Patrimonio al ${fecha(CORTE)}: ${p ? millones(p.valor, p.moneda) : SIN_DATO}${n !== undefined ? ` en ${plural(n, 'posición', 'posiciones')}` : ''}.`,
    `Rentabilidad de ${rotuloPeriodo(DATOS.firma.periodo).toLowerCase()} (TWR): ${x?.pct != null ? `${porcentaje(x.pct, 2, true)}, ${x.estado.toLowerCase()}` : `${SIN_DATO}${x?.motivo ? ` (${x.motivo.toLowerCase()})` : ''}`}.`,
    `Cuentas: ${c.cuentaIds.map((id) => etiquetaCuenta(id)).join(' · ')}.`,
    textoSerie(serie),
  ], [
    {
      tipo: 'kpis',
      items: [
        { rotulo: `Patrimonio al ${fecha(CORTE)}`, valor: p ? millones(p.valor, p.moneda) : SIN_DATO, ...(n !== undefined ? { nota: plural(n, 'posición', 'posiciones') } : {}) },
        { rotulo: `Rentabilidad ${rotuloPeriodo(DATOS.firma.periodo).toLowerCase()} (TWR)`, valor: x?.pct != null ? porcentaje(x.pct, 2, true) : SIN_DATO, nota: x?.pct != null ? x.estado.toLowerCase() : (x?.motivo?.toLowerCase() ?? '') },
      ],
    },
    serie,
  ])
}

function resumenCuenta(lado: Lado, e: Entidades): Respuesta {
  const c = e.cuentas[0]!
  const cd = DATOS.cuentasDia.find((x) => x.cuentaId === c.id)
  const ents = DATOS.entregas.filter((x) => x.cuentaId === c.id)
  const n = DATOS.posiciones.filter((p) => p.cuentaId === c.id).length
  const caso = cd && !cuadra(cd.veredicto) ? DATOS.cola.find((i) => i.cuentaId === c.id && i.tipo === 'reconciliation_break' && i.estado !== 'resuelto') : undefined
  const chipArchivo = (x: (typeof ents)[number]): Chip =>
    x.recepcion === 'a_tiempo'
      ? { texto: `${ETIQUETA_TIPO_ARCHIVO[x.tipoArchivo]}: a tiempo`, tono: 'ok' }
      : x.recepcion === 'tarde'
        ? { texto: `${ETIQUETA_TIPO_ARCHIVO[x.tipoArchivo]}: con retraso`, tono: 'aviso' }
        : { texto: `${ETIQUETA_TIPO_ARCHIVO[x.tipoArchivo]}: sin llegar`, tono: 'error' }
  return resp(lado, 'conciliacion', [
    `Cuenta ${etiquetaCuenta(c.id)} (${c.id}) · ${nombreCartera(c.carteraId)} · ${nombreFamilia(c.familiaId)} · moneda ${c.moneda} · ${plural(n, 'posición', 'posiciones')}.`,
    cd
      ? `Conciliación al ${fecha(CORTE)}: ${ETIQUETA_VEREDICTO[cd.veredicto].toLowerCase()}${cd.diferencia !== null ? ` · diferencia ${diferenciaTexto(cd)}` : ''} · etapa ${cd.etapa.toLowerCase()}.`
      : `Conciliación: ${SIN_DATO}.`,
    ...(caso ? [`${caso.titulo}: ${caso.detalle}`] : []),
    `Archivos del mes: ${ents.map((x) => `${ETIQUETA_TIPO_ARCHIVO[x.tipoArchivo].toLowerCase()} ${x.recepcion === 'a_tiempo' ? 'a tiempo' : x.recepcion === 'tarde' ? 'con retraso' : 'sin llegar'}`).join(' · ') || SIN_DATO}.`,
  ], [
    { tipo: 'estado', titulo: 'Conciliación', chips: cd ? [chipVeredicto(cd.veredicto)] : [{ texto: `Conciliación: ${SIN_DATO}`, tono: 'neutro' }] },
    {
      tipo: 'kpis',
      items: [
        ...(cd && cd.diferencia !== null ? [{ rotulo: 'Diferencia', valor: diferenciaTexto(cd), nota: `etapa ${cd.etapa.toLowerCase()}` }] : []),
        { rotulo: 'Posiciones', valor: numero(String(n)), nota: `moneda ${c.moneda}` },
      ],
    },
    caso ? { tipo: 'lista', titulo: 'Caso abierto', items: [{ texto: caso.titulo, detalle: caso.detalle, chips: [{ texto: ETIQUETA_ESTADO_ITEM[caso.estado], tono: 'neutro' }] }] } : null,
    ents.length ? { tipo: 'estado', titulo: 'Archivos del mes', chips: ents.map(chipArchivo) } : null,
  ])
}

function resumenCustodio(lado: Lado, e: Entidades): Respuesta {
  const c = e.custodios[0]!
  const org = alcancePorClave('organizacion')?.monedas ?? []
  const cts = DATOS.cuentas.filter((x) => x.custodioId === c.id)
  const ent = entregas(lado, e)
  const custodia = org.flatMap((m) => {
    const x = m.porCustodio.find((p) => p.custodioId === c.id)
    return x ? [{ m, x }] : []
  })
  return resp(
    lado,
    'entregas',
    [
      `${c.nombre}: ${plural(cts.length, 'cuenta', 'cuentas')} de ${plural(new Set(cts.map((x) => x.familiaId)).size, 'familia', 'familias')}.`,
      ...custodia.map(({ m, x }) => `Custodia en ${etiquetaMoneda(m.moneda)}: ${millones(x.valor, m.moneda)} en ${plural(x.posiciones, 'posición', 'posiciones')}.`),
      ...ent.lineas,
    ],
    [
      { tipo: 'kpis', items: custodia.map(({ m, x }) => ({ rotulo: `Custodia en ${etiquetaMoneda(m.moneda)}`, valor: millones(x.valor, m.moneda), nota: plural(x.posiciones, 'posición', 'posiciones') })) },
      ...(ent.bloques ?? []),
    ],
  )
}

function resumenPersona(lado: Lado, e: Entidades): Respuesta {
  const p = e.personas[0]!
  const fams = DATOS.familias.filter((f) => f.banqueroId === p.id)
  const casos = DATOS.cola.filter((i) => i.asignadoA === p.id && i.estado !== 'resuelto' && i.estado !== 'borrador')
  return resp(lado, 'equipo', [
    `${p.nombre}: ${p.funcion.toLowerCase()}.`,
    fams.length ? `Responsable de ${plural(fams.length, 'familia', 'familias')}: ${fams.map((f) => f.nombre).join(' · ')}.` : '',
    casos.length ? `Casos asignados (${casos.length}): ${casos.map((i) => `${i.codigo} ${i.titulo}`).join(' · ')}.` : 'Sin casos asignados en la cola.',
  ])
}

// ───────────────────────── entrada ─────────────────────────

const POR_INTENCION: Record<Intencion, (lado: Lado, e: Entidades) => Respuesta> = {
  banquero,
  fx: tiposDeCambio,
  conciliacion,
  entregas,
  precio: precios,
  rentabilidad: rentabilidades,
  movimientos,
  posiciones,
  composicion,
  patrimonio,
  pendientes,
  cuentas: cuentasDe,
  conteo,
  ficha: fichaInstrumento,
}

const hayEntidad = (e: Entidades) => e.familias.length + e.carteras.length + e.cuentas.length + e.custodios.length + e.instrumentos.length + e.personas.length > 0

/**
 * Responde una pregunta libre, o null si no reconoce ni entidad ni intención. `firma` da la respuesta a nivel firma de
 * una intención cuando ya existe una pregunta sugerida que la cubre (misma respuesta en ambos caminos).
 */
// ───────────────────────── errores de tipeo ─────────────────────────

/** Palabras del dominio que se corrigen si vienen con una letra de más, de menos, cambiada o traspuesta. */
const VOCABULARIO = [
  'cuantas', 'cuantos', 'cuales', 'posicion', 'posiciones', 'tenencias', 'rentabilidad', 'rentabilidades', 'rendimiento', 'movimientos',
  'conciliacion', 'conciliadas', 'cuadran', 'patrimonio', 'pendientes', 'entregas', 'archivos', 'atrasados', 'instrumentos', 'custodios',
  'custodio', 'carteras', 'cartera', 'familias', 'familia', 'cuentas', 'clientes', 'composicion', 'asignacion', 'exposicion', 'precios',
  'dividendos', 'retiros', 'aportes', 'comisiones', 'banquero', 'responsable', 'perdidas', 'ganancias', 'realizado', 'rojas', 'verdes',
  'liquidez', 'derivados', 'alternativos', 'variable', 'cuenta', 'cuanto', 'cuanta', 'precio', 'retiro', 'aporte', 'dividendo', 'comision',
  'entrega', 'archivo', 'instrumento', 'cliente', 'pendiente', 'perdida', 'ganancia', 'cuadra', 'cartola', 'rinde', 'rindio', 'septiembre', 'noviembre', 'diciembre', 'octubre',
]
const CONOCIDAS = new Set([...VOCABULARIO, ...DATOS.familias.map(apellido)])

/** Distancia de edición con trasposición (Damerau, versión OSA), cortada en `tope`. */
function distancia(a: string, b: string, tope: number): number {
  if (Math.abs(a.length - b.length) > tope) return tope + 1
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)))
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + c)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i]![j] = Math.min(d[i]![j]!, d[i - 2]![j - 2]! + 1)
    }
  return d[a.length]![b.length]!
}

/** «posiciomes rojas» → «posiciones rojas». Solo palabras de 5+ letras; una única corrección más cercana, o se deja igual. */
export function corregir(texto: string): string {
  return normalizar(texto)
    .split(' ')
    .map((w) => {
      if (w.length < 5 || CONOCIDAS.has(w) || /\d/.test(w)) return w
      const tope = w.length >= 9 ? 2 : 1
      const xs = [...CONOCIDAS].map((k) => ({ k, d: distancia(w, k, tope) })).filter((x) => x.d <= tope)
      const min = Math.min(...xs.map((x) => x.d))
      const mejores = xs.filter((x) => x.d === min)
      return mejores.length === 1 ? mejores[0]!.k : w
    })
    .join(' ')
}

export function interpretar(lado: Lado, texto: string, firma: (i: Intencion) => Respuesta | null): Respuesta | null {
  const e = entidades(texto)
  let i = intencion(texto)
  // Sin intención explícita: tipo de movimiento → movimientos; clase sola → composición; «dólar» o «UF» solos → tipo de cambio.
  if (i === null && e.tipoMov) i = 'movimientos'
  if (i === null && e.clase && e.cuentas.length + e.custodios.length + e.instrumentos.length + e.personas.length === 0) i = 'composicion'
  if (i === null && !hayEntidad(e) && /^(el |la )?(dolar|uf)$/.test(normalizar(texto))) i = 'fx'
  if (i === 'ficha' && e.instrumentos.length === 0) i = null

  if (i !== null) {
    if (!hayEntidad(e) && e.clase === null && e.tipoMov === null && e.resultado === null) {
      const s = firma(i)
      if (s) return s
    }
    if (i === 'ficha') return fichaInstrumento(lado, e)
    if (e.instrumentos.length > 0 && (i === 'patrimonio' || i === 'composicion' || i === 'rentabilidad')) return fichaInstrumento(lado, e)
    return POR_INTENCION[i](lado, e)
  }
  if (e.cuentas.length > 0) return resumenCuenta(lado, e)
  if (e.carteras.length > 0) return resumenCartera(lado, e)
  if (e.instrumentos.length > 0) return fichaInstrumento(lado, e)
  if (e.familias.length > 0) return resumenFamilia(lado, e)
  if (e.custodios.length > 0) return resumenCustodio(lado, e)
  if (e.personas.length > 0) return resumenPersona(lado, e)
  return null
}

