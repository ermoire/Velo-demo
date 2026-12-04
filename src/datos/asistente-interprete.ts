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
  rentabilidad,
} from '@/varenne/lectura'
import { decimalesDe, etiquetaMoneda, fecha, fechaCorta, fechaHora, mesLargo, millones, montoConMoneda, numero, plural, porcentaje, signo } from '@/varenne/formato'
import type { Cartera, ClaseRaiz, Cuenta, Custodio, Familia, Instrumento, Persona, Posicion, TipoMovimiento } from '@/varenne/tipos'
import { CORTE, FIRMA, SIN_DATO, patrimonioCartera } from './vistas'
import { ETIQUETA_ESTADO_ITEM, ETIQUETA_TIPO_ARCHIVO, ETIQUETA_VEREDICTO, cuadra, diferenciaTexto, etiquetaCuenta } from './vistas-bpo'
import { FILAS as FILAS_PRECIO } from './vistas-precios'
import { ETIQUETA_TIPO as ETIQUETA_MOV, ROTULO_ESTADO } from './vistas-movimientos'
import { normalizar, r, type Lado, type Respuesta } from './asistente-base'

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

const resp = (lado: Lado, d: Destino, lineas: string[]): Respuesta => r(lineas, DESTINOS[d][lado][0], DESTINOS[d][lado][1])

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

  return { familias, carteras, cuentas, custodios: custodiosLibres, instrumentos, personas, clase, moneda, periodo, tipoMov }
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
  ['posiciones', /\b(posicion(es)?|tenencias?|holdings?|que tiene[n]?|en que (esta|invierte)|invertid[oa]s?|top|mayores)\b/g],
  ['composicion', /\b(composicion|asignacion|distribucion|por clase|exposicion|clases? de activos?|repartid[oa])\b/g],
  ['patrimonio', /\b(patrimonio|aum|cuanto (tiene|tienen|tengo|vale|valen|suma)|valor total|monto total|tamano)\b/g],
  ['pendientes', /\b(pendientes?|cola|casos?|preguntas?|tareas?|incidencias?|tickets?|por responder)\b/g],
  ['cuentas', /\bcuentas\b/g],
  ['conteo', /\bcuant[oa]s (familias|clientes|carteras|cuentas|instrumentos|custodios)\b/g],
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
  const pasa = (p: Posicion) =>
    (e.clase === null || p.clase === e.clase) &&
    (e.custodios[0] === undefined || p.custodioId === e.custodios[0].id) &&
    (e.instrumentos.length === 0 || e.instrumentos.some((i) => i.id === p.instrumentoId)) &&
    (e.cuentas.length === 0 || e.cuentas.some((c) => c.id === p.cuentaId))
  const lineas: string[] = []
  let total = 0
  for (const res of resumenes(a)) {
    const xs = posicionesDe(res).filter(pasa)
    if (xs.length === 0) continue
    total += xs.length
    lineas.push(
      `En ${etiquetaMoneda(res.moneda)} (${plural(xs.length, 'posición', 'posiciones')}${filtros.length === 0 ? `, patrimonio ${millones(res.patrimonio, res.moneda)}` : ''}); las mayores:`,
      ...xs.slice(0, 5).map((p) => lineaPosicion(p, res.pesoPosicion[p.id], a.carteras.length > 1)),
    )
  }
  const de = `${a.nombre}${e.cuentas[0] ? `, cuenta ${etiquetaCuenta(e.cuentas[0].id)}` : ''}${filtros.length ? ` (${filtros.join(' · ')})` : ''}`
  if (total === 0) return resp(lado, 'posiciones', [`${SIN_DATO}: ${de} no tiene posiciones al ${fecha(CORTE)} que calcen con lo que pediste.`])
  return resp(lado, 'posiciones', [`Posiciones de ${de} al ${fecha(CORTE)}: ${plural(total, 'posición', 'posiciones')} en total. Valores de mercado en la moneda base de cada cartera; cada moneda va por separado.`, ...lineas])
}

function patrimonio(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const rs = resumenes(a)
  if (rs.length === 0) return resp(lado, 'carteras', [`${SIN_DATO}: no hay patrimonio persistido para ${a.nombre} al corte.`])
  const lineas = [
    `Patrimonio de ${a.nombre} al cierre de ${mesLargo(CORTE)}: ${rs.map((x) => millones(x.patrimonio, x.moneda)).join(' y ')}. Cada moneda va por separado.`,
  ]
  if (a.familiaId !== null && a.carteras.length > 1) {
    lineas.push(
      'Por cartera:',
      ...a.carteras.map((c) => {
        const p = patrimonioCartera(c.id)
        return `${c.nombre} (${c.codigo}): ${p ? millones(p.valor, p.moneda) : SIN_DATO}.`
      }),
    )
  } else if (a.familiaId === null) {
    lineas.push(...rs.map((x) => `En ${etiquetaMoneda(x.moneda)}: ${plural(x.carteras, 'cartera', 'carteras')}, ${plural(x.posiciones, 'posición', 'posiciones')}.`))
  }
  return resp(lado, a.familiaId === null ? 'patrimonio' : 'carteras', lineas)
}

function rentabilidades(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const v = e.periodo ?? DATOS.firma.periodo
  if (!ventanaExiste(v))
    return resp(lado, 'cartola', [`${SIN_DATO}: no hay rentabilidad para ${rotuloPeriodo(v)}. Está calculada para ${VENTANAS_TXT}.`])
  const filas = a.carteras.map((c) => ({ c, x: rentabilidad(c.id, v) }))
  const linea = ({ c, x }: (typeof filas)[number]) =>
    x?.pct != null
      ? `${c.nombre} (${c.codigo}): ${porcentaje(x.pct, 2, true)}, ${x.estado.toLowerCase()}.`
      : `${c.nombre} (${c.codigo}): ${SIN_DATO}${x?.motivo ? ` (${x.motivo.toLowerCase()})` : ''}.`
  const rot = enPeriodo(v)
  if (a.familiaId !== null) {
    return resp(lado, 'cartola', [
      `Rentabilidad (TWR, neta de gastos) de ${a.nombre} ${rot}, por cartera en su moneda base:`,
      ...filas.map(linea),
      ...(a.carteras.length > 1 ? ['La rentabilidad es por cartera: no se promedia entre carteras ni monedas.'] : []),
    ])
  }
  const con = filas.filter((f) => f.x?.pct != null).sort((p, q) => compararDecimal(q.x!.pct!, p.x!.pct!))
  const sin = filas.filter((f) => f.x?.pct == null)
  return resp(lado, 'cartola', [
    `Rentabilidad (TWR) de las ${plural(filas.length, 'cartera', 'carteras')} de ${FIRMA} ${rot}: ${con.length} con dato y ${sin.length} sin dato.`,
    'Las más altas:',
    ...con.slice(0, 3).map(linea),
    'Las más bajas:',
    ...con.slice(-3).reverse().map(linea),
    ...(sin.length ? ['Sin dato:', ...sin.map(linea)] : []),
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
  const lineas = [
    xs.length === 0
      ? `${de} no tiene ${que === 'movimiento' ? 'movimientos' : `movimientos de tipo ${que}`} en ${mesLargo(`${mes}-01`)}.`
      : `${de}: ${plural(xs.length, e.tipoMov ? `movimiento de tipo ${que}` : 'movimiento', e.tipoMov ? `movimientos de tipo ${que}` : 'movimientos')} en ${mesLargo(`${mes}-01`)}.`,
    ...recortar(
      xs.map(
        (m) =>
          `${fechaCorta(m.fecha)} · ${ETIQUETA_MOV[m.tipo]} · ${m.instrumentoId ? nombreInstrumento(m.instrumentoId) : m.glosaOrigen} · ${montoFirmado(m.monto, m.moneda)}${a.carteras.length > 1 || cuentas ? ` · ${nombreCartera(m.carteraId)}` : ''} · ${ROTULO_ESTADO[m.estado].toLowerCase()}.`,
      ),
      6,
    ),
  ]
  // Flujos netos persistidos del alcance (solo si la pregunta no filtra por tipo, cuenta, custodio o instrumento).
  if (!e.tipoMov && !cuentas && !e.custodios[0] && e.instrumentos.length === 0 && ventanaExiste(mes)) {
    const netos = resumenes(a).map((x) => x.ventanas[mes]?.flujosNetos ?? null)
    const rs = resumenes(a)
    if (rs.length) lineas.push(`Flujos netos del mes: ${rs.map((x, i) => (netos[i] == null ? `${SIN_DATO} en ${x.moneda}` : mmFirmado(netos[i]!, x.moneda))).join(' y ')}.`)
  }
  return resp(lado, 'movimientos', lineas)
}

function lineaPrecio(id: string): string {
  const f = FILAS_PRECIO.find((x) => x.id === id)
  if (!f) return `${nombreInstrumento(id)}: precio ${SIN_DATO}.`
  const atraso = f.grupo === 'ok' ? '' : ` ${f.estadoTitulo}${f.edad !== '—' ? ` (${f.edad} de antigüedad, política ${f.politica})` : ''}.`
  const ajuste = f.ajusteTipo !== 'Sin ajuste' ? ` Ajuste propuesto: ${f.ajusteTipo.toLowerCase()}, ${f.ajusteEstado}.` : ''
  return `${f.nombre} (${f.ids}): ${f.precio} ${f.moneda} al ${f.fechaPrecio} · ${f.estado.toLowerCase()} · fuente ${f.fuente} · variación del mes ${f.variacion}.${atraso}${ajuste}`
}

function precios(lado: Lado, e: Entidades): Respuesta {
  if (e.instrumentos.length > 0) {
    return resp(lado, 'precios', [
      e.instrumentos.length > 1 ? `Encontré ${e.instrumentos.length} instrumentos con ese nombre; sus precios al ${fecha(CORTE)}:` : '',
      ...e.instrumentos.map((i) => lineaPrecio(i.id)),
    ])
  }
  const a = ambito(e)
  const ids = a.familiaId === null ? null : new Set(DATOS.posiciones.filter((p) => a.carteras.some((c) => c.id === p.carteraId)).map((p) => p.instrumentoId))
  const filas = FILAS_PRECIO.filter((f) => (ids === null || ids.has(f.id)) && (e.clase === null || f.clase === e.clase))
  const atencion = filas.filter((f) => f.grupo !== 'ok')
  return resp(lado, 'precios', [
    `${a.familiaId === null ? `De los ${filas.length} instrumentos` : `De los ${filas.length} instrumentos que tiene ${a.nombre}`}${e.clase ? ` de ${ETIQUETA_CLASE[e.clase].toLowerCase()}` : ''}, ${filas.length - atencion.length} tienen precio al día al ${fecha(CORTE)} y ${atencion.length} piden atención:`,
    ...recortar(atencion.map((f) => lineaPrecio(f.id))),
  ])
}

function conciliacion(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const cts = enCuentas(a)
  const cds = DATOS.cuentasDia.filter(
    (c) => (a.familiaId === null || cts.has(c.cuentaId)) && (e.custodios[0] === undefined || c.custodioId === e.custodios[0].id) && (e.cuentas.length === 0 || e.cuentas.some((x) => x.id === c.cuentaId)),
  )
  const sin = cds.filter((c) => !cuadra(c.veredicto))
  const de = e.custodios[0] ? `${a.nombre} en ${e.custodios[0].nombre}` : a.nombre
  return resp(lado, 'conciliacion', [
    `Conciliación al ${fecha(CORTE)} de ${de}: ${cds.length - sin.length} de ${plural(cds.length, 'cuenta cuadra', 'cuentas cuadran')}.`,
    ...(sin.length === 0
      ? ['Ninguna cuenta queda sin cuadrar.']
      : sin.map((c) => `${etiquetaCuenta(c.cuentaId)} · ${nombreCartera(c.carteraId)}: ${ETIQUETA_VEREDICTO[c.veredicto].toLowerCase()} · diferencia ${diferenciaTexto(c)} · etapa ${c.etapa.toLowerCase()}.`)),
  ])
}

function pendientes(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const base = lado === 'bpo' ? DATOS.cola.filter((i) => i.estado !== 'borrador') : colaPara('firma')
  const xs = base.filter((i) => i.estado !== 'resuelto' && (a.familiaId === null || i.familiaId === a.familiaId) && (e.personas.length === 0 || e.personas.some((p) => p.id === i.asignadoA)))
  const de = e.personas[0] ? `asignados a ${e.personas[0].nombre}` : `de ${a.nombre}`
  return resp(lado, 'pendientes', [
    xs.length === 0 ? `No hay casos abiertos ${de} al ${fecha(CORTE)}.` : `${plural(xs.length, 'caso abierto', 'casos abiertos')} ${de}:`,
    ...recortar(xs.map((i) => `${i.codigo} · ${i.titulo} · ${ETIQUETA_ESTADO_ITEM[i.estado].toLowerCase()}${a.familiaId === null && i.familiaId ? ` · ${nombreFamilia(i.familiaId)}` : ''}.`)),
  ])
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
  return resp(lado, 'entregas', [
    `Entregas de ${mesLargo(`${DATOS.firma.periodo}-01`)} (${de}): llegaron ${xs.filter(recibida).length} de ${xs.length} archivos; ${tarde.length} con retraso y ${faltan.length} sin llegar.`,
    ...faltan.map((x) => `No llegó: ${linea(x)}.`),
    ...tarde.map((x) => `Llegó tarde: ${linea(x)}.`),
  ])
}

function composicion(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const lineas: string[] = []
  for (const res of resumenes(a)) {
    const ls = res.asignacion.clase.filter((l) => (e.clase === null ? signo(l.valor) !== 0 : l.clave === e.clase))
    lineas.push(`En ${etiquetaMoneda(res.moneda)} (${millones(res.patrimonio, res.moneda)}): ${ls.map((l) => `${l.etiqueta} ${porcentaje(l.peso, 1)} (${millones(l.valor, res.moneda)})`).join(' · ') || SIN_DATO}.`)
  }
  return resp(lado, 'carteras', [`Composición por clase de activo de ${a.nombre} al ${fecha(CORTE)}:`, ...lineas])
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
  ])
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
  return resp(lado, 'carteras', [
    `${FIRMA} al ${fecha(CORTE)}: ${plural(DATOS.familias.length, 'familia', 'familias')}, ${plural(DATOS.carteras.length, 'cartera', 'carteras')}, ${plural(DATOS.cuentas.length, 'cuenta', 'cuentas')} en ${plural(DATOS.custodios.length, 'custodio', 'custodios')} y ${plural(DATOS.instrumentos.length, 'instrumento', 'instrumentos')}.`,
    `Custodios: ${DATOS.custodios.map((c) => `${c.nombre} (${plural(DATOS.cuentas.filter((x) => x.custodioId === c.id).length, 'cuenta', 'cuentas')})`).join(' · ')}.`,
  ])
}

// ───────────────────────── resúmenes de entidad (sin intención) ─────────────────────────

function fichaInstrumento(lado: Lado, e: Entidades): Respuesta {
  const lineas = e.instrumentos.flatMap((i) => {
    const carteras = new Set(DATOS.posiciones.filter((p) => p.instrumentoId === i.id).map((p) => p.carteraId))
    return [
      `${i.nombre}: ${ETIQUETA_CLASE[i.clase].toLowerCase()} (${i.subclase.toLowerCase()}), en ${etiquetaMoneda(i.moneda)}, emisor ${i.emisor ?? SIN_DATO}; lo tienen ${plural(carteras.size, 'cartera', 'carteras')}.`,
      lineaPrecio(i.id),
    ]
  })
  return resp(lado, 'activos', lineas)
}

function resumenFamilia(lado: Lado, e: Entidades): Respuesta {
  const a = ambito(e)
  const f = DATOS.familias.find((x) => x.id === a.familiaId)!
  const cds = DATOS.cuentasDia.filter((c) => c.familiaId === f.id)
  const sin = cds.filter((c) => !cuadra(c.veredicto))
  const casos = (lado === 'bpo' ? DATOS.cola.filter((i) => i.estado !== 'borrador') : colaPara('firma')).filter((i) => i.familiaId === f.id && i.estado !== 'resuelto')
  return resp(lado, 'carteras', [
    `${f.nombre} al ${fecha(CORTE)} · responsable ${nombrePersona(f.banqueroId)}.`,
    `Patrimonio: ${resumenes(a).map((x) => millones(x.patrimonio, x.moneda)).join(' y ') || SIN_DATO}. Cada moneda va por separado.`,
    `Carteras (${a.carteras.length}): ${a.carteras.map((c) => `${c.nombre} (${c.codigo})`).join(' · ')}.`,
    `Conciliación: ${cds.length - sin.length} de ${plural(cds.length, 'cuenta cuadra', 'cuentas cuadran')}${sin.length ? `; sin cuadrar ${sin.map((c) => `${etiquetaCuenta(c.cuentaId)} (${ETIQUETA_VEREDICTO[c.veredicto].toLowerCase()})`).join(', ')}` : ''}.`,
    casos.length ? `Casos abiertos (${casos.length}): ${casos.map((i) => i.titulo).join(' · ')}.` : 'Sin casos abiertos.',
  ])
}

function resumenCartera(lado: Lado, e: Entidades): Respuesta {
  const c = e.carteras[0]!
  const p = patrimonioCartera(c.id)
  const x = rentabilidad(c.id, DATOS.firma.periodo)
  const n = alcancePorClave(`cartera:${c.id}`)?.monedas[0]?.posiciones
  const perfil = DATOS.perfiles.find((q) => q.id === c.perfilId)?.nombre ?? SIN_DATO
  return resp(lado, 'cartola', [
    `${c.nombre} (${c.codigo}) · ${nombreFamilia(c.familiaId)} · moneda base ${c.monedaBase} · perfil ${perfil.toLowerCase()}.`,
    `Patrimonio al ${fecha(CORTE)}: ${p ? millones(p.valor, p.moneda) : SIN_DATO}${n !== undefined ? ` en ${plural(n, 'posición', 'posiciones')}` : ''}.`,
    `Rentabilidad de ${rotuloPeriodo(DATOS.firma.periodo).toLowerCase()} (TWR): ${x?.pct != null ? `${porcentaje(x.pct, 2, true)}, ${x.estado.toLowerCase()}` : `${SIN_DATO}${x?.motivo ? ` (${x.motivo.toLowerCase()})` : ''}`}.`,
    `Cuentas: ${c.cuentaIds.map((id) => etiquetaCuenta(id)).join(' · ')}.`,
  ])
}

function resumenCuenta(lado: Lado, e: Entidades): Respuesta {
  const c = e.cuentas[0]!
  const cd = DATOS.cuentasDia.find((x) => x.cuentaId === c.id)
  const ents = DATOS.entregas.filter((x) => x.cuentaId === c.id)
  const n = DATOS.posiciones.filter((p) => p.cuentaId === c.id).length
  const caso = cd && !cuadra(cd.veredicto) ? DATOS.cola.find((i) => i.cuentaId === c.id && i.tipo === 'reconciliation_break' && i.estado !== 'resuelto') : undefined
  return resp(lado, 'conciliacion', [
    `Cuenta ${etiquetaCuenta(c.id)} (${c.id}) · ${nombreCartera(c.carteraId)} · ${nombreFamilia(c.familiaId)} · moneda ${c.moneda} · ${plural(n, 'posición', 'posiciones')}.`,
    cd
      ? `Conciliación al ${fecha(CORTE)}: ${ETIQUETA_VEREDICTO[cd.veredicto].toLowerCase()}${cd.diferencia !== null ? ` · diferencia ${diferenciaTexto(cd)}` : ''} · etapa ${cd.etapa.toLowerCase()}.`
      : `Conciliación: ${SIN_DATO}.`,
    ...(caso ? [`${caso.titulo}: ${caso.detalle}`] : []),
    `Archivos del mes: ${ents.map((x) => `${ETIQUETA_TIPO_ARCHIVO[x.tipoArchivo].toLowerCase()} ${x.recepcion === 'a_tiempo' ? 'a tiempo' : x.recepcion === 'tarde' ? 'con retraso' : 'sin llegar'}`).join(' · ') || SIN_DATO}.`,
  ])
}

function resumenCustodio(lado: Lado, e: Entidades): Respuesta {
  const c = e.custodios[0]!
  const org = alcancePorClave('organizacion')?.monedas ?? []
  const cts = DATOS.cuentas.filter((x) => x.custodioId === c.id)
  return resp(lado, 'entregas', [
    `${c.nombre}: ${plural(cts.length, 'cuenta', 'cuentas')} de ${plural(new Set(cts.map((x) => x.familiaId)).size, 'familia', 'familias')}.`,
    ...org.flatMap((m) => {
      const x = m.porCustodio.find((p) => p.custodioId === c.id)
      return x ? [`Custodia en ${etiquetaMoneda(m.moneda)}: ${millones(x.valor, m.moneda)} en ${plural(x.posiciones, 'posición', 'posiciones')}.`] : []
    }),
    ...entregas(lado, e).lineas,
  ])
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
export function interpretar(lado: Lado, texto: string, firma: (i: Intencion) => Respuesta | null): Respuesta | null {
  const e = entidades(texto)
  let i = intencion(texto)
  // Sin intención explícita: tipo de movimiento → movimientos; clase sola → composición; «dólar» o «UF» solos → tipo de cambio.
  if (i === null && e.tipoMov) i = 'movimientos'
  if (i === null && e.clase && e.cuentas.length + e.custodios.length + e.instrumentos.length + e.personas.length === 0) i = 'composicion'
  if (i === null && !hayEntidad(e) && /^(el |la )?(dolar|uf)$/.test(normalizar(texto))) i = 'fx'
  if (i === 'ficha' && e.instrumentos.length === 0) i = null

  if (i !== null) {
    if (!hayEntidad(e) && e.clase === null && e.tipoMov === null) {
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

