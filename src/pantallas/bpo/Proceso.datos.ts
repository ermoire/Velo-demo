// Proceso del día (BPO) · lecturas de Quillay Patrimonial. Solo busca, filtra, cuenta y da formato: no suma importes,
// no convierte monedas ni calcula porcentajes. Ventanas de entrega, plazos, propuestas e importes que Quillay no trae
// salen de src/datos/ventanas.ts y src/datos/operacion.ts. La certeza de una propuesta es una banda (alta, media o baja).
import {
  DATOS,
  cartera,
  nombreCustodio,
  nombreFamilia,
  nombrePersona,
  persona,
} from '@/varenne/lectura'
import { decimalesDe, etiquetaMoneda, fecha, fechaHora, numero } from '@/varenne/formato'
import { rotuloCorte } from '@/datos/vistas'
import { ventanaDe } from '@/datos/ventanas'
import {
  importeItem,
  propuestaDe,
  textoPropuesta,
  venceCuentaDia,
  venceRespuesta,
} from '@/datos/operacion'
import { etiquetaCuenta, hora } from '@/datos/vistas-bpo'
import { modeloCaso } from '@/datos/vistas-cartola-bpo'
import { CARTOLAS } from './Main.datos'
import type { FilaCartola } from './Main.datos'
import type { CuentaDia, EstadoItem, Entrega, ItemCola } from '@/varenne/tipos'
import { rotuloResolucion } from '@/datos/cola-sesion'
import { bucketDe, estadoDe, type ResolPorCodigo } from './Proceso.firmas'

/** Id de la firma activa: las claves de la sesión van por claveGlobal(FIRMA_ID, código). */
export const FIRMA_ID: string = DATOS.firma.id

export type Tono = 'ok' | 'warn' | 'err' | 'run' | 'mut'

export const SESION = 'P-01'
export const ROTULO: string = rotuloCorte()

const quien = (id: string | null): string => (id === SESION ? 'Tú' : nombrePersona(id))
const ult = (xs: readonly string[]): string | null =>
  xs.reduce<string | null>((m, x) => (m === null || x > m ? x : m), null)

const ESTADO: Record<EstadoItem, [string, Tono]> = {
  abierto: ['Por resolver', 'err'],
  investigando: ['En curso', 'run'],
  esperando_aprobacion: ['Espera aprobación', 'run'],
  esperando_cliente: ['Espera a la familia', 'mut'],
  parcialmente_resuelto: ['Parcial', 'warn'],
  resuelto: ['Resuelto', 'ok'],
  borrador: ['Borrador', 'mut'],
}
const ORDEN: Record<EstadoItem, number> = {
  abierto: 0,
  investigando: 1,
  parcialmente_resuelto: 2,
  esperando_aprobacion: 3,
  esperando_cliente: 4,
  borrador: 5,
  resuelto: 6,
}
/** Estados en que el turno es del equipo BPO (los demás esperan a otra persona o a la familia). */
const ES_TURNO_BPO = new Set<EstadoItem>(['abierto', 'investigando', 'parcialmente_resuelto'])

const importe = (m: { monto: string; moneda: string }): string =>
  `${numero(m.monto, decimalesDe(m.moneda), true)} ${etiquetaMoneda(m.moneda)}`
const abiertosDe = (cd: CuentaDia): ItemCola[] =>
  DATOS.cola.filter((i) => cd.itemIds.includes(i.codigo) && i.estado !== 'resuelto')
const entregasDe = (cd: CuentaDia): Entrega[] =>
  DATOS.entregas.filter((e) => e.cuentaId === cd.cuentaId && e.periodo === cd.corte.slice(0, 7))
const incompleta = (cd: CuentaDia): boolean =>
  entregasDe(cd).some((e) => e.recepcion === 'faltante')
const plural = (n: number, uno: string, varios: string): string =>
  `${numero(String(n))} ${n === 1 ? uno : varios}`

export const TOTAL_CARTOLAS = DATOS.cuentasDia.length
export const TOTAL_FAMILIAS = new Set(DATOS.cuentasDia.map((c) => c.familiaId)).size
const INCOMPLETAS = DATOS.cuentasDia.filter(incompleta)
export const COMPLETAS = DATOS.cuentasDia.filter((c) => !incompleta(c)).length

/** Prioridad por hora límite de liberación: 1 vence antes de las 11:00, 2 hasta las 11:30, 3 después o sin plazo. */
export const prioridadPorHora = (h: string): 1 | 2 | 3 =>
  !/^\d{2}:\d{2}$/.test(h) ? 3 : h < '11:00' ? 1 : h <= '11:30' ? 2 : 3
const venceDe = (cuentaDia: string | null): string => {
  const cd = cuentaDia ? DATOS.cuentasDia.find((c) => c.id === cuentaDia) : undefined
  return cd ? venceCuentaDia(cd) : '—'
}

// ───────────────────────── paso 1 · ingesta y completitud ─────────────────────────

export interface FilaRecepcion {
  n: string
  cli: string
  ini: string
  lim: string
  cor: string
  arr: string
  rl: string
  rc: string
  rd: string
  pl: string
  pc: string
}

const TIPOS_ARCHIVO = [
  ['movimientos', 'movimientos'],
  ['saldos', 'saldos'],
] as const

export const RECEPCION: FilaRecepcion[] = DATOS.custodios.flatMap((c) =>
  TIPOS_ARCHIVO.map(([tipo, rotulo]): FilaRecepcion => {
    const es = DATOS.entregas.filter((e) => e.custodioId === c.id && e.tipoArchivo === tipo)
    const faltan = es.filter((e) => e.recepcion === 'faltante').length
    const tarde = es.filter((e) => e.recepcion === 'tarde').length
    const llegadas = es.filter((e) => e.recibidoEn !== null)
    const ultima = ult(llegadas.map((e) => e.recibidoEn ?? ''))
    const fallas = es.filter((e) => e.controles.some((k) => k.resultado === 'falla')).length
    const [rl, rc, rd] =
      faltan > 0
        ? [
            'No recibido',
            'c-err',
            `${plural(faltan, 'cuenta', 'cuentas')} sin recibir de ${es.length}`,
          ]
        : tarde > 0
          ? [
              'Recibido con retraso',
              'c-wait',
              `${tarde} de ${es.length} cuentas con retraso${ultima ? ` · última ${fechaHora(ultima)}` : ''}`,
            ]
          : [
              'Recibido oportunamente',
              'c-ok',
              `${es.length} de ${es.length} cuentas a tiempo${ultima ? ` · última ${fechaHora(ultima)}` : ''}`,
            ]
    const [pl, pc] =
      llegadas.length === 0
        ? ['Sin ejecución', 'c-none']
        : fallas > 0
          ? ['Con advertencias', 'c-wait']
          : ['Finalizado', 'c-ok']
    return {
      n: `${c.nombre} · ${rotulo}`,
      cli: plural(new Set(es.map((e) => e.cuentaId)).size, 'cuenta', 'cuentas'),
      ini: ventanaDe(c.id)?.desde ?? '—',
      lim: ventanaDe(c.id)?.hasta ?? '—',
      cor: ventanaDe(c.id)?.corte ?? '—',
      arr: ultima ? hora(ultima) : '—',
      rl,
      rc,
      rd,
      pl,
      pc,
    }
  }),
)

export interface Componente {
  t: string
  v: string
  u: string
  s: string
  chip: string
  st: string
}

const sinPrecioOk = DATOS.precios.filter((p) => p.categoria !== 'OK')
const entMov = DATOS.entregas.filter((e) => e.tipoArchivo === 'movimientos')
const entSal = DATOS.entregas.filter((e) => e.tipoArchivo === 'saldos')
const llegan = (xs: Entrega[]): Entrega[] => xs.filter((e) => e.recibidoEn !== null)
const faltan = (xs: Entrega[]): Entrega[] => xs.filter((e) => e.recepcion === 'faltante')
const tardan = (xs: Entrega[]): Entrega[] => xs.filter((e) => e.recepcion === 'tarde')

function componente(t: string, xs: Entrega[]): Componente {
  const f = faltan(xs)
  const tr = tardan(xs)
  const nombres = Array.from(new Set(f.map((e) => nombreCustodio(e.custodioId)))).join(', ')
  return {
    t,
    v: numero(String(llegan(xs).length)),
    u: `de ${numero(String(xs.length))} archivos`,
    s:
      f.length > 0
        ? `${plural(f.length, 'archivo sin recibir', 'archivos sin recibir')}: ${nombres} · ${ROTULO}`
        : tr.length > 0
          ? `${plural(tr.length, 'archivo', 'archivos')} con retraso · ${ROTULO}`
          : `Todos recibidos a tiempo · ${ROTULO}`,
    chip: f.length > 0 ? 'chip-err' : tr.length > 0 ? 'chip-warn' : 'chip-ok',
    st:
      f.length > 0
        ? `${f.length} sin recibir`
        : tr.length > 0
          ? `${tr.length} con retraso`
          : 'Completo',
  }
}

export const COMPONENTES: Componente[] = [
  {
    t: 'Precios',
    v: numero(String(DATOS.precios.length - sinPrecioOk.length)),
    u: `de ${numero(String(DATOS.precios.length))} instrumentos`,
    s: `${sinPrecioOk.length} fuera de lo habitual (${Array.from(new Set(sinPrecioOk.map((p) => p.categoria.toLowerCase().replace('_', ' ')))).join(', ')}) · ${ROTULO}`,
    chip: sinPrecioOk.length > 0 ? 'chip-warn' : 'chip-ok',
    st: sinPrecioOk.length > 0 ? `${sinPrecioOk.length} con alerta` : 'Completo',
  },
  componente('Movimientos', entMov),
  componente('Posiciones', entSal),
]

export interface FilaFamilia {
  n: string
  cust: string
  k: number
  p: string
  pc: string
  m: string
  mc: string
  o: string
  oc: string
  ok: string
}

function celdaEntrega(es: Entrega[]): [string, string] {
  if (es.some((e) => e.recepcion === 'faltante')) {
    const c = Array.from(
      new Set(
        es.filter((e) => e.recepcion === 'faltante').map((e) => nombreCustodio(e.custodioId)),
      ),
    ).join(', ')
    return [`${c} sin recibir`, 'err']
  }
  const c = Array.from(new Set(es.map((e) => nombreCustodio(e.custodioId)))).join(', ')
  const u = ult(es.map((e) => e.recibidoEn ?? '').filter((x) => x !== ''))
  const tarde = es.some((e) => e.recepcion === 'tarde')
  return [`${c} ${u ? hora(u) : ''}${tarde ? ' · tarde' : ''}`.trim(), tarde ? 'warn' : 'ok']
}

export const POR_FAMILIA: FilaFamilia[] = DATOS.familias
  .map((f): FilaFamilia | null => {
    const cds = DATOS.cuentasDia.filter((c) => c.familiaId === f.id)
    if (cds.length === 0) return null
    const ids = new Set(cds.map((c) => c.cuentaId))
    const mov = celdaEntrega(entMov.filter((e) => ids.has(e.cuentaId)))
    const sal = celdaEntrega(entSal.filter((e) => ids.has(e.cuentaId)))
    const retenidas = cds.filter((c) => c.preciosRetenidos.length > 0).length
    return {
      n: f.nombre,
      cust: Array.from(new Set(cds.map((c) => nombreCustodio(c.custodioId)))).join(', '),
      k: cds.length,
      p:
        retenidas > 0
          ? `${plural(retenidas, 'cuenta', 'cuentas')} con precio retenido`
          : 'Precios al día',
      pc: retenidas > 0 ? 'warn' : 'ok',
      m: mov[0],
      mc: mov[1],
      o: sal[0],
      oc: sal[1],
      ok: `${cds.filter((c) => !incompleta(c)).length} de ${cds.length}`,
    }
  })
  .filter((x): x is FilaFamilia => x !== null)

export interface FilaIncompleta {
  c: string
  cli: string
  f: string
  st: string
  sc: Tono
}

export const INCOMPLETAS_FILAS: FilaIncompleta[] = INCOMPLETAS.flatMap((cd) =>
  entregasDe(cd)
    .filter((e) => e.recepcion === 'faltante')
    .map((e) => {
      const it = DATOS.cola.find((i) => i.codigo === e.itemId)
      const [st, sc] = it ? ESTADO[it.estado] : ['Por solicitar', 'err' as Tono]
      return {
        c: etiquetaCuenta(cd.cuentaId),
        cli: nombreFamilia(cd.familiaId),
        f: `Archivo de ${e.tipoArchivo === 'saldos' ? 'saldos' : 'movimientos'} de ${fecha(cd.corte)}`,
        st,
        sc,
      }
    }),
)
export const INCOMPLETAS_POR_SOLICITAR = INCOMPLETAS_FILAS.filter(
  (f) => f.st === ESTADO.abierto[0],
).length

// ───────────────────────── solicitudes y mensajes a la familia ─────────────────────────

export interface Mensaje {
  id: string
  t: string
  cli: string
  lead: string
  body: string
  fields: { l: string; v: string }[]
  ref: string
  due: string
  hist: { t: string; at: string }[]
  canSend: boolean
  estado: EstadoItem
  st: string
  sc: Tono
  tr: string
}

const histDe = (i: ItemCola): { t: string; at: string }[] =>
  i.actividad.map((a) => ({ t: `${a.quien}: ${a.que}`, at: fechaHora(a.en) }))

function mensajeDe(i: ItemCola): Mensaje {
  const [st, sc] = ESTADO[i.estado]
  return {
    id: i.codigo,
    t: i.pregunta?.texto ?? i.titulo,
    cli: nombreFamilia(i.familiaId),
    lead: i.detalle,
    body: i.pregunta?.texto ?? i.detalle,
    fields: [
      { l: 'Familia', v: nombreFamilia(i.familiaId) },
      { l: 'Cartera', v: i.carteraId ? (cartera(i.carteraId)?.nombre ?? '—') : '—' },
      { l: 'Cuenta', v: i.cuentaId ? etiquetaCuenta(i.cuentaId) : '—' },
      { l: 'Tipo de pregunta', v: i.pregunta?.tipo ?? '—' },
      { l: 'Si no responde', v: i.pregunta?.siNoResponde ?? 'No aplica' },
      { l: 'Responder antes del', v: venceRespuesta(i.codigo) },
    ],
    ref: i.codigo,
    due: i.pregunta?.siNoResponde ?? `Responder antes del ${venceRespuesta(i.codigo)}`,
    hist: histDe(i),
    canSend: i.estado === 'abierto' || i.estado === 'borrador',
    estado: i.estado,
    st,
    sc,
    tr: `${quien(i.asignadoA)} · abierto ${fechaHora(i.abiertoEn)} · ${i.codigo}`,
  }
}

const ES_PEDIDO = (i: ItemCola): boolean =>
  i.tipo === 'file_missing' || i.tipo === 'client_data_request'
export const MENSAJES: Record<string, Mensaje> = Object.fromEntries(
  DATOS.cola
    .filter((i) => i.ownerSide === 'cliente' || ES_PEDIDO(i))
    .map((i) => [i.codigo, mensajeDe(i)]),
)
export const SOLICITUDES: Mensaje[] = DATOS.cola
  .filter((i) => ES_PEDIDO(i) && i.estado !== 'resuelto')
  .map(mensajeDe)
/** Lo que la familia debe validar o responder (todo lo que se le pregunta, con su estado). */
export const VALIDACIONES: Mensaje[] = DATOS.cola
  .filter((i) => i.ownerSide === 'cliente')
  .map(mensajeDe)

// ───────────────────────── paso 2 · coherencia automática ─────────────────────────

export interface ReglaAuto {
  t: string
  st: string
  chip: string
  d: string
}

const controles = DATOS.entregas.flatMap((e) => e.controles)
const fallan = DATOS.entregas.filter((e) => e.controles.some((c) => c.resultado === 'falla')).length
export const REGLAS_AUTO: ReglaAuto[] = [
  {
    t: 'Precios fuera de lo habitual: se valorizó con el último precio disponible',
    st: 'Regla automática',
    chip: 'chip-info',
    d:
      sinPrecioOk.length === 0
        ? 'Todos los precios del corte están al día.'
        : `${plural(sinPrecioOk.length, 'instrumento', 'instrumentos')} con precio retenido: ${sinPrecioOk
            .map(
              (p) =>
                `${DATOS.instrumentos.find((x) => x.id === p.instrumentoId)?.nombre ?? '—'} (último ${fecha(p.fecha)})`,
            )
            .join(', ')}. Política ${sinPrecioOk[0]?.politica.version ?? '—'}.`,
  },
  {
    t: 'Controles de coherencia QC-01 a QC-08',
    st: fallan > 0 ? `${plural(fallan, 'archivo', 'archivos')} con alerta` : 'Sin alertas',
    chip: fallan > 0 ? 'chip-warn' : 'chip-ok',
    d: `Lectura del archivo, cuadre de posiciones y de caja y total declarado: ${controles.filter((c) => c.resultado === 'pasa').length} controles pasan, ${controles.filter((c) => c.resultado === 'falla').length} fallan y ${controles.filter((c) => c.resultado === 'no_aplica').length} no aplican.`,
  },
]

// ───────────────────────── paso 3 · casuísticas ─────────────────────────

export interface Caso {
  id: string
  tipo: string
  clase: string
  title: string
  cart: string
  cli: string
  regla: string
  st: string
  sc: Tono
  cert: string
  abierto: string
  abiertoHora: string
  estado: EstadoItem
  cuentaDia: string
  vence: string
  pr: 1 | 2 | 3
  turno: boolean
}

const CASOS_ITEMS: ItemCola[] = DATOS.cola
  .filter((i) => i.cuentaDia !== null && i.estado !== 'resuelto')
  .sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado] || (a.codigo < b.codigo ? -1 : 1))
const certezaDe = (i: ItemCola): string =>
  i.propuesta ? `Certeza ${i.propuesta.certeza}` : 'Sin propuesta'

/** Rótulo y tono de un ítem con lo resuelto en la sesión. */
const estadoVisible = (i: ItemCola, res: ResolPorCodigo): [string, Tono] => {
  const r = res[i.codigo]
  const [st, sc] = ESTADO[estadoDe(i, res)]
  return [r ? rotuloResolucion(r) : st, sc]
}

/** Casos con lo resuelto en la sesión: estado, rótulo y turno efectivos. */
export const casosCon = (res: ResolPorCodigo): Caso[] =>
  CASOS_ITEMS.map((i) => {
  const [st, sc] = estadoVisible(i, res)
  const estado = estadoDe(i, res)
  return {
    id: i.codigo,
    tipo: i.tipo,
    clase: i.clase,
    title: i.titulo,
    cart: i.cuentaId ? etiquetaCuenta(i.cuentaId) : '—',
    cli: nombreFamilia(i.familiaId),
    regla: i.codigo,
    st,
    sc,
    cert: certezaDe(i),
    abierto: fecha(i.abiertoEn.slice(0, 10)),
    abiertoHora: hora(i.abiertoEn),
    estado,
    cuentaDia: i.cuentaDia ?? '',
    vence: venceDe(i.cuentaDia),
    pr: prioridadPorHora(venceDe(i.cuentaDia)),
    turno: ES_TURNO_BPO.has(estado),
  }
})
export const CASOS: Caso[] = casosCon({})

export const POR_RESOLVER = CASOS.filter((c) => ES_TURNO_BPO.has(c.estado)).length
export const ESPERANDO = CASOS.filter((c) => !ES_TURNO_BPO.has(c.estado)).length
export const CLASES: { id: string; t: string; s: string; n: number }[] = Array.from(
  new Set(CASOS_ITEMS.map((i) => i.clase)),
).map((clase) => {
  const xs = CASOS_ITEMS.filter((i) => i.clase === clase)
  return { id: clase, t: clase, s: xs[0]?.causa ?? '—', n: xs.length }
})

export interface TipoDeCaso {
  t: string
  n: string
  chip: string
  d: string
}
export const TIPOS_DE_CASO: TipoDeCaso[] = CLASES.map((c) => ({
  t: c.t,
  n: String(c.n),
  chip: CASOS.some((x) => x.clase === c.id && x.estado === 'abierto') ? 'chip-err' : 'chip-warn',
  d: c.s,
}))

/** Causas posibles de una clase de caso (las que trae la cola para esa clase, más «Otro»). */
export const causasDeClase = (clase: string): string[] =>
  Array.from(new Set(DATOS.cola.filter((i) => i.clase === clase).map((i) => i.causa))).concat(
    'Otro',
  )

/** Casos de una misma cuenta-día (incluye los resueltos). */
export const hermanosDe = (cuentaDia: string): ItemCola[] => {
  const cd = DATOS.cuentasDia.find((c) => c.id === cuentaDia)
  return cd ? DATOS.cola.filter((i) => cd.itemIds.includes(i.codigo)) : []
}

export interface DetalleCaso {
  id: string
  ty: string
  tipo: string
  title: string
  cart: string
  cli: string
  regla: string
  what: string
  ev: string
  evm: string
  sug: string
  cert: string
  sure: boolean
  doubt: boolean
  miss: string[]
  ask: string
  inc: string
  amtConcept: string
  amt: string
  hist: { t: string; at: string }[]
  key: string
  custodio: string
  estado: EstadoItem
  st: string
  sc: Tono
  esc: { dst: 'cli' | 'sup'; txt: string }
  impl: string[]
  mapeo: boolean
  causas: string[]
  taskTxt: string
  cuentaDia: string
  asignado: string
}

export function detalleCaso(codigo: string, res: ResolPorCodigo = {}): DetalleCaso | undefined {
  const i = DATOS.cola.find((x) => x.codigo === codigo)
  if (!i) return undefined
  const cd = DATOS.cuentasDia.find((c) => c.id === i.cuentaDia)
  const mc = cd ? modeloCaso(cd) : null
  const linea = mc?.evidencia[i.codigo]?.[0]
  const [st, sc] = estadoVisible(i, res)
  const otros = cd ? abiertosDe(cd).filter((x) => x.codigo !== i.codigo && estadoDe(x, res) !== 'resuelto') : []
  const mapeo = i.tipo === 'mapping_required' || i.tipo === 'mapping_ambiguous'
  const cus = i.cuentaId ? DATOS.cuentas.find((c) => c.id === i.cuentaId)?.custodioId : undefined
  const cartLbl = i.cuentaId ? etiquetaCuenta(i.cuentaId) : '—'
  const pideAFamilia =
    i.ownerSide === 'cliente' || i.tipo === 'file_missing' || i.estado === 'esperando_cliente'
  const impl: string[] = [
    otros.length > 0
      ? `La cuenta ${cartLbl} sigue con ${plural(otros.length, 'caso abierto', 'casos abiertos')}: ${otros.map((x) => x.titulo.replace(/\.$/, '')).join(' · ')}.`
      : `La cuenta ${cartLbl} queda sin casos abiertos${cd && cd.preciosRetenidos.length > 0 ? `, con ${plural(cd.preciosRetenidos.length, 'precio retenido', 'precios retenidos')}` : ''}.`,
  ]
  const vence = venceDe(i.cuentaDia)
  if (vence !== '—')
    impl.push(
      `Vence a las ${vence} · prioridad ${prioridadPorHora(vence)} (plazo de liberación de la cartola).`,
    )
  if (mapeo)
    impl.push(
      `La regla queda en Equivalencias y se reutiliza en las próximas cargas de ${cus ? nombreCustodio(cus) : 'el custodio'}.`,
    )
  return {
    id: i.codigo,
    ty: i.clase,
    tipo: i.tipo,
    title: i.titulo,
    cart: cartLbl,
    cli: nombreFamilia(i.familiaId),
    regla: i.codigo,
    what: i.detalle,
    ev: mc?.file ?? 'Sin archivo asociado',
    evm: linea
      ? `${linea.f} · «${linea.d}» · ${linea.m} ${linea.mon}`
      : 'sin línea del archivo asociada en la fuente',
    sug: propuestaDe(i)?.texto ?? textoPropuesta(i),
    cert: propuestaDe(i) ? `Certeza ${propuestaDe(i)?.certeza}` : 'Sin propuesta',
    sure: propuestaDe(i)?.certeza === 'alta',
    doubt: propuestaDe(i) !== null && propuestaDe(i)?.certeza !== 'alta',
    miss: [
      `Causa del caso: ${i.causa}.`,
      propuestaDe(i) ? `Propuesta: ${textoPropuesta(i)}` : 'Sin propuesta: el caso se resuelve a mano.',
    ],
    ask: i.pregunta?.texto ?? '',
    inc: cd && incompleta(cd) ? 'la cartola de movimientos del custodio' : '',
    amtConcept: i.residual ? 'lo que queda de la diferencia' : 'el caso',
    amt: i.residual ? importe(i.residual) : importeItem(i),
    hist: mc?.histItem[i.codigo] ?? histDe(i),
    key: linea?.d ?? '',
    custodio: cus ? nombreCustodio(cus) : '—',
    estado: estadoDe(i, res),
    st,
    sc,
    esc: pideAFamilia
      ? { dst: 'cli', txt: 'Solo la familia o su custodio pueden confirmarlo.' }
      : { dst: 'sup', txt: 'Requiere una decisión interna del Head del BPO.' },
    impl,
    mapeo,
    causas: [i.causa, ...causasDeClase(i.clase).filter((c) => c !== i.causa)],
    taskTxt: `Revisar «${i.titulo}» (${i.codigo}).`,
    cuentaDia: i.cuentaDia ?? '',
    asignado: quien(i.asignadoA),
  }
}

// ───────────────────────── por cartola ─────────────────────────

export type { FilaCartola }
export const FILAS_CARTOLA: (FilaCartola & { pr: 1 | 2 | 3 })[] = CARTOLAS.map((r) => {
  const pr = r.tab === 'lib' ? 3 : prioridadPorHora(r.v)
  return { ...r, pr, vCls: pr === 1 && r.tab !== 'lib' ? 'neg' : '' }
}).sort(
  (a, b) =>
    Number(a.tab === 'lib') - Number(b.tab === 'lib') || a.pr - b.pr || (a.v < b.v ? -1 : a.v > b.v ? 1 : 0),
)
export const CUSTODIOS_FILTRO: string[] = Array.from(new Set(FILAS_CARTOLA.map((r) => r.cust)))
export const CARTOLAS_CON_CASOS = FILAS_CARTOLA.filter((r) => r.tab !== 'lib').length
export const MIS_CASOS_PERSONA = persona(SESION)?.nombre ?? '—'

// ───────────────────────── paso 4 · pase a valorización ─────────────────────────

export type { Bucket } from './Proceso.firmas'
import type { Bucket } from './Proceso.firmas'
export interface FilaPase {
  id: string
  b: Bucket
  c: string
  cli: string
  d: string
  st: string
  sc: 'ok' | 'run' | 'err'
}

function paseDe(cd: CuentaDia, res: ResolPorCodigo = {}): FilaPase {
  const ab = abiertosDe(cd).filter((i) => estadoDe(i, res) !== 'resuelto')
  const b = bucketDe(DATOS, cd, res)
  const base = { id: cd.id, c: etiquetaCuenta(cd.cuentaId), cli: nombreFamilia(cd.familiaId) }
  if (incompleta(cd))
    return {
      ...base,
      b: 'no',
      d: 'Incompleta: falta el archivo de movimientos del custodio',
      st: 'No pasa · incompleta',
      sc: 'err',
    }
  if (b === 'no')
    return {
      ...base,
      b: 'no',
      d:
        ab.length > 0
          ? `${plural(ab.length, 'caso abierto', 'casos abiertos')}: ${ab[0]?.titulo ?? ''}`
          : 'Cuadre sin resolver',
      st: 'No pasa · caso abierto',
      sc: 'err',
    }
  if (cd.preciosRetenidos.length > 0)
    return {
      ...base,
      b: 'auto',
      d: `${plural(cd.preciosRetenidos.length, 'precio retenido', 'precios retenidos')} hasta liberar la cartola`,
      st: 'Pasa con precio retenido',
      sc: 'run',
    }
  if (b === 'just')
    return {
      ...base,
      b: 'just',
      d: cd.veredicto === 'CUADRA_CON_TOQUE' ? 'Cuadra con ajuste registrado' : 'Cuadra con la justificación registrada hoy',
      st: 'Pasa con ajuste',
      sc: 'ok',
    }
  return { ...base, b: 'dir', d: 'Sin alertas', st: 'Pasa', sc: 'ok' }
}

export const pasesCon = (res: ResolPorCodigo): FilaPase[] => DATOS.cuentasDia.map((cd) => paseDe(cd, res))
export const PASES: FilaPase[] = pasesCon({})
export const bucketsCon = (pases: readonly FilaPase[]): { id: Bucket; k: string; v: number; s: string; cls: string }[] => {
  const cuenta = (b: Bucket): number => pases.filter((p) => p.b === b).length
  return [
  { id: 'dir', k: 'Pasó directo', v: cuenta('dir'), s: 'sin alertas ni casos', cls: 'ok' },
  {
    id: 'auto',
    k: 'Pasó con precio retenido',
    v: cuenta('auto'),
    s: 'se libera con la cartola',
    cls: 'info',
  },
  {
    id: 'just',
    k: 'Pasó con ajuste',
    v: cuenta('just'),
    s: 'cuadra con ajuste registrado',
    cls: 'warn',
  },
  { id: 'no', k: 'No pasó', v: cuenta('no'), s: 'incompletas o con casos abiertos', cls: 'err' },
  ]
}
export const BUCKETS = bucketsCon(PASES)
export const PASAN = PASES.filter((p) => p.b !== 'no').length
export const NO_PASAN = PASES.length - PASAN

/** Familias que no se pueden declarar conciliadas hoy porque falta un archivo (uno por entrega faltante). */
export const SIN_CONCILIAR: { cli: string; custodio: string; archivo: string }[] = DATOS.entregas
  .filter((e) => e.recepcion === 'faltante')
  .map((e) => ({
    cli: nombreFamilia(DATOS.cuentas.find((c) => c.id === e.cuentaId)?.familiaId ?? null),
    custodio: nombreCustodio(e.custodioId),
    archivo: e.tipoArchivo === 'saldos' ? 'saldos' : 'movimientos',
  }))

export const NOMBRE_SESION: string = persona(SESION)?.nombre ?? '—'
