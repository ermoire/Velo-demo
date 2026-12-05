// Datos del Monitor de la operación (Head del BPO), leídos de Quillay Patrimonial.
// Solo busca, filtra, cuenta y da formato: no suma ni pondera importes. Plazos, propuestas, saldos de caja y horas
// límite de la operación salen de src/datos/operacion.
import { DATOS, compararDecimal } from '@/varenne/lectura'
import { fechaHora, numero, fecha } from '@/varenne/formato'
import type { CuentaDia, Entrega, ItemCola, ResultadoControl } from '@/varenne/tipos'
import { causaAjuste, diferenciaConEstado, horaCuentaDia, importeItem, propuestaDe, textoPropuesta, venceItem } from '@/datos/operacion'
import {
  ANALISTA_ID,
  ETAPAS,
  ETIQUETA_ESTADO_ITEM,
  ETIQUETA_RECEPCION,
  ETIQUETA_TIPO_ARCHIVO,
  ETIQUETA_VEREDICTO,
  SIN_DATO,
  TIPOS_EQUIVALENCIA,
  TIPOS_PRECIO,
  banqueroDe,
  cantidadCarteras,
  conteoCuadre,
  cuadra,
  cuentasDia,
  cuentasPorPrioridad,
  diferenciaTexto,
  dia,
  entregaDeItem,
  entregasDeFamilia,
  etiquetaCuenta,
  fuenteDeItem,
  hora,
  itemsAbiertos,
  itemsPorAprobar,
  listaCustodios,
  listaFamilias,
  nombreCartera,
  nombreCustodio,
  nombrePersona,
  objetoDeItem,
  referenciaCuenta,
  reglaDe,
  residualTexto,
  rotuloCorte,
  toleranciaTexto,
} from '@/datos/vistas-bpo'
import { ventanaDe } from '@/datos/ventanas'

export type Tono = 'ok' | 'warn' | 'err' | 'run' | ''

const n = (x: number) => numero(String(x))
const par = (a: number, b: number) => `${n(a)} de ${n(b)}`
/** Ancho de barra para un conteo sobre su total: solo presentación. */
const ancho = (a: number, b: number) => `${b === 0 ? 0 : Math.round((a / b) * 100)}%`

// ───────────────────────── clientes (familias) ─────────────────────────

export interface Cliente {
  id: string
  n: string
  an: string
  p: number
  m: string
  mc: Tono
  s: string
  sc: Tono
  pr: string
  pc: Tono
  e: string
  ec: Tono
  d0: string
  chip: string
  st: string
  risk: boolean
}

export function clientes(): Cliente[] {
  const abiertos = itemsAbiertos()
  return listaFamilias().map((f) => {
    const cds = cuentasDia().filter((c) => c.familiaId === f.id)
    const ents = entregasDeFamilia(f.id)
    const items = abiertos.filter((i) => i.familiaId === f.id)
    const eq = items.filter((i) => TIPOS_EQUIVALENCIA.includes(i.tipo)).length
    const pre = items.filter((i) => TIPOS_PRECIO.includes(i.tipo)).length
    const faltan = ents.filter((e) => e.recepcion === 'faltante')
    const tardes = ents.filter((e) => e.recepcion === 'tarde')
    const sinCuadrar = cds.filter((c) => !cuadra(c.veredicto)).length
    const porAprobar = items.filter((i) => i.estado === 'esperando_aprobacion').length
    const riesgo = sinCuadrar > 0
    const m = faltan.length > 0 ? `${n(faltan.length)} sin recibir` : 'Al día'
    const s = tardes.length > 0 ? `${n(tardes.length)} con retraso` : 'Al día'
    return {
      id: f.id,
      n: f.nombre,
      an: banqueroDe(f.id),
      p: cantidadCarteras(f.id),
      m,
      mc: faltan.length > 0 ? 'err' : 'ok',
      s,
      sc: tardes.length > 0 ? 'warn' : 'ok',
      pr: pre > 0 ? `${n(pre)} con alerta` : 'Al día',
      pc: pre > 0 ? 'warn' : 'ok',
      e: eq > 0 ? `${n(eq)} sin resolver` : 'Al día',
      ec: eq > 0 ? 'warn' : 'ok',
      d0: par(cds.length - sinCuadrar, cds.length),
      chip: riesgo ? 'chip-err' : items.length > 0 || porAprobar > 0 ? 'chip-warn' : 'chip-ok',
      st: riesgo ? 'En riesgo' : items.length > 0 ? 'Atento' : 'Al día',
      risk: riesgo,
    }
  })
}

// ───────────────────────── ítems (casos abiertos) ─────────────────────────

export interface Caso {
  id: string
  nodes: string[]
  cli: string
  top: string
  bottom: string
  causa: string
  regla: string
  imp: string
  vence: string
  vCls: string
  who: string
  expl: string
  ba: { k: string; v: string }[]
  ev: string
  evm: string
  hist: { t: string; at: string }[]
  estado: string
  esc: boolean
}

function nodosDe(i: ItemCola): string[] {
  switch (i.tipo) {
    case 'reconciliation_break':
      return ['m-exc', 's-esp']
    case 'mapping_required':
    case 'mapping_ambiguous':
      return ['m-eq', 'm-exc']
    case 'file_missing':
      return ['m-arch', 's-arch', 'm-exc']
    case 'price_stale_over_policy':
      return ['p-val', 'p-lib']
    case 'quality_control_failed':
      return ['p-val', 'p-lib', 'm-exc']
    case 'valuation_blocked':
      return ['p-lib', 's-lib']
    default:
      return ['m-exc']
  }
}

export function casos(): Caso[] {
  return itemsAbiertos().map((i) => {
    const ent = entregaDeItem(i)
    return {
      id: i.codigo,
      nodes: nodosDe(i),
      cli: i.familiaId ?? '',
      top: objetoDeItem(i),
      bottom: fuenteDeItem(i),
      causa: i.causa,
      regla: reglaDe(i),
      imp: i.residual ? residualTexto(i) : importeItem(i),
      vence: venceItem(i),
      vCls: '',
      who: nombrePersona(i.asignadoA),
      expl: i.detalle,
      ba: [
        { k: i.residual ? 'Importe residual' : 'Importe asociado', v: i.residual ? residualTexto(i) : importeItem(i) },
        { k: 'Fecha del residual', v: i.residual ? fecha(i.residual.fecha) : 'No aplica' },
        { k: 'Estado', v: ETIQUETA_ESTADO_ITEM[i.estado] },
      ],
      ev: ent?.archivo ? `Archivo ${ent.archivo.nombre}` : 'Archivo no recibido',
      evm: ent?.recibidoEn ? `recibido ${fechaHora(ent.recibidoEn)}` : 'el caso se abrió por su ausencia',
      hist: i.actividad.map((a) => ({ t: `${a.que} · ${a.quien}`, at: fechaHora(a.en) })),
      estado: ETIQUETA_ESTADO_ITEM[i.estado],
      esc: i.estado === 'esperando_aprobacion',
    }
  })
}

// ───────────────────────── etapas del flujo ─────────────────────────

export interface CeldaCliente {
  id: string
  n: string
  an: string
  v: string
  c: Tono
  st: string
}
export interface Etapa {
  id: string
  k: string
  v: string
  b: string
  cls: Tono
  st: string
  sub: string
  w: string
  rule: string
  cli: CeldaCliente[]
}

type Medida = { a: number; b: number; cls: Tono; st: string; sub: string }

function etapaDe(id: string, k: string, rule: string, total: Medida, porFamilia: (familiaId: string) => Medida | null, unica?: { n: string; an: string }): Etapa {
  const fila = (cid: string, nombre: string, an: string, m: Medida | null): CeldaCliente =>
    m === null ? { id: cid, n: nombre, an, v: 'No aplica', c: '', st: 'Sin cuentas en esta etapa' } : { id: cid, n: nombre, an, v: par(m.a, m.b), c: m.cls, st: m.st }
  const cli = unica ? [fila('px', unica.n, unica.an, total)] : listaFamilias().map((f) => fila(f.id, f.nombre, banqueroDe(f.id), porFamilia(f.id)))
  return { id, k, v: n(total.a), b: n(total.b), cls: total.cls, st: total.st, sub: total.sub, w: ancho(total.a, total.b), rule, cli }
}

const entregas = (tipo: Entrega['tipoArchivo']) => DATOS.entregas.filter((e) => e.tipoArchivo === tipo)
const controles = (es: Entrega[]) => es.flatMap((e) => e.controles).filter((c) => c.resultado !== 'no_aplica')
const pasan = (cs: { resultado: ResultadoControl }[]) => cs.filter((c) => c.resultado === 'pasa').length

function medidaLlegada(es: Entrega[]): Medida | null {
  if (es.length === 0) return null
  const recibidas = es.filter((e) => e.recibidoEn !== null).length
  const tardes = es.filter((e) => e.recepcion === 'tarde').length
  const faltan = es.filter((e) => e.recepcion === 'faltante').length
  return {
    a: recibidas,
    b: es.length,
    cls: faltan > 0 ? 'err' : tardes > 0 ? 'warn' : 'ok',
    st: faltan > 0 ? `${n(faltan)} sin recibir` : tardes > 0 ? `${n(tardes)} con retraso` : 'Completo',
    sub: faltan + tardes > 0 ? `${n(faltan)} sin recibir · ${n(tardes)} con retraso` : 'todas a tiempo',
  }
}
function medidaControles(es: Entrega[]): Medida | null {
  const cs = controles(es)
  if (cs.length === 0) return null
  const ok = pasan(cs)
  const fallan = cs.filter((c) => c.resultado === 'falla').length
  return { a: ok, b: cs.length, cls: fallan > 0 ? 'warn' : 'ok', st: fallan > 0 ? `${n(fallan)} con falla` : 'Superados', sub: fallan > 0 ? `${n(fallan)} controles con falla` : 'sin fallas' }
}
function medidaCuentas(cds: readonly CuentaDia[], f: (c: CuentaDia) => boolean, ok: string, mal: (x: number) => string): Medida | null {
  if (cds.length === 0) return null
  const a = cds.filter(f).length
  return { a, b: cds.length, cls: a === cds.length ? 'ok' : 'warn', st: a === cds.length ? ok : mal(cds.length - a), sub: a === cds.length ? ok : mal(cds.length - a) }
}

const eqItems = () => itemsAbiertos().filter((i) => TIPOS_EQUIVALENCIA.includes(i.tipo))

export function etapas(): { m: Etapa[]; s: Etapa[]; p: Etapa[] } {
  const movs = DATOS.movimientos
  const movsFam = (fid: string) => movs.filter((m) => m.familiaId === fid)
  const confirm = (xs: typeof movs) => xs.filter((m) => m.estado === 'confirmado').length
  const habil = (xs: typeof movs) => xs.filter((m) => m.estado === 'confirmado' && !m.excluirNav).length
  const entMov = entregas('movimientos')
  const entSal = entregas('saldos')
  const delFam = (es: Entrega[], fid: string) => es.filter((e) => DATOS.cuentas.find((c) => c.id === e.cuentaId)?.familiaId === fid)
  const abiertos = itemsAbiertos()
  const cds = cuentasDia()
  const cdsF = (fid: string) => cds.filter((c) => c.familiaId === fid)

  const medMov = (xs: typeof movs, f: (x: typeof movs) => number, ok: string, mal: string): Medida | null =>
    xs.length === 0 ? null : { a: f(xs), b: xs.length, cls: f(xs) === xs.length ? 'ok' : 'warn', st: f(xs) === xs.length ? ok : `${n(xs.length - f(xs))} ${mal}`, sub: f(xs) === xs.length ? ok : `${n(xs.length - f(xs))} ${mal}` }

  const m: Etapa[] = [
    etapaDe('m-arch', 'Llegada de archivos', 'Archivos de movimientos de cada cuenta del corte', medidaLlegada(entMov)!, (fid) => medidaLlegada(delFam(entMov, fid))),
    etapaDe('m-qc', 'Coherencia de datos', 'Controles QC aplicables a los archivos de movimientos (los «no aplica» no cuentan)', medidaControles(entMov)!, (fid) => medidaControles(delFam(entMov, fid))),
    etapaDe('m-eq', 'Validación de equivalencias', 'Movimientos con equivalencia confirmada frente a los registrados', medMov(movs, confirm, 'Completo', 'sin confirmar')!, (fid) => medMov(movsFam(fid), confirm, 'Completo', 'sin confirmar')),
    etapaDe(
      'm-exc',
      'Excepciones y alertas',
      'Cola del equipo: ítems abiertos frente a todos los ítems del equipo',
      { a: abiertos.length, b: abiertos.length, cls: abiertos.length > 0 ? 'warn' : 'ok', st: `${n(abiertos.length)} abiertas`, sub: `${n(itemsPorAprobar().length)} esperan aprobación` },
      (fid) => {
        const x = abiertos.filter((i) => i.familiaId === fid).length
        return { a: x, b: x, cls: x > 0 ? 'warn' : 'ok', st: x > 0 ? 'Abiertas' : 'Al día', sub: '' }
      },
    ),
    etapaDe('m-hab', 'Movimientos habilitados', 'Movimientos confirmados que alimentan caja, posiciones y valorización', medMov(movs, habil, 'Habilitado', 'retenidos')!, (fid) => medMov(movsFam(fid), habil, 'Habilitado', 'retenidos')),
  ]

  const s: Etapa[] = [
    etapaDe('s-arch', 'Archivo recibido', 'Archivos de saldos y posiciones de cada cuenta', medidaLlegada(entSal)!, (fid) => medidaLlegada(delFam(entSal, fid))),
    etapaDe('s-val', 'Validado y cargado', 'Controles QC aplicables a los archivos de saldos', medidaControles(entSal)!, (fid) => medidaControles(delFam(entSal, fid))),
    etapaDe(
      's-hom',
      'Cuentas con equivalencias al día',
      'Cuentas-día que ya pasaron la etapa de equivalencias',
      medidaCuentas(cds, (c) => ETAPAS.indexOf(c.etapa) > ETAPAS.indexOf('Equivalencias'), 'Al día', (x) => `${n(x)} en etapas previas`)!,
      (fid) => medidaCuentas(cdsF(fid), (c) => ETAPAS.indexOf(c.etapa) > ETAPAS.indexOf('Equivalencias'), 'Al día', (x) => `${n(x)} en etapas previas`),
    ),
    etapaDe('s-esp', 'Saldo esperado', 'Cuentas-día que cuadran contra la cartola del custodio', medidaCuentas(cds, (c) => cuadra(c.veredicto), 'Cuadra', (x) => `${n(x)} sin cuadrar`)!, (fid) => medidaCuentas(cdsF(fid), (c) => cuadra(c.veredicto), 'Cuadra', (x) => `${n(x)} sin cuadrar`)),
    etapaDe('s-lib', 'Dato definitivo', 'Cuentas-día con dato definitivo (los demás siguen provisionales aunque cuadren)', medidaCuentas(cds, (c) => c.estadoDato === 'reconciled', 'Definitivo', (x) => `${n(x)} provisionales`)!, (fid) => medidaCuentas(cdsF(fid), (c) => c.estadoDato === 'reconciled', 'Reconciliado', (x) => `${n(x)} provisionales`)),
    etapaDe('s-d0', 'Certificación', 'Cuentas-día que llegaron a la etapa de certificación', medidaCuentas(cds, (c) => c.etapa === 'Certificación', 'Certificadas', (x) => `${n(x)} en etapas previas`)!, (fid) => medidaCuentas(cdsF(fid), (c) => c.etapa === 'Certificación', 'Certificadas', (x) => `${n(x)} en etapas previas`)),
  ]

  const pr = DATOS.precios
  const medP = (f: (p: (typeof pr)[number]) => boolean, ok: string, mal: (x: number) => string): Medida => {
    const a = pr.filter(f).length
    return { a, b: pr.length, cls: a === pr.length ? 'ok' : 'warn', st: a === pr.length ? ok : mal(pr.length - a), sub: a === pr.length ? ok : mal(pr.length - a) }
  }
  const unica = { n: 'Precios comunes', an: nombrePersona(ANALISTA_ID) }
  const p: Etapa[] = [
    etapaDe('p-rec', 'Precio con fuente', 'Instrumentos con precio y fuente al corte', medP((x) => x.fuente !== '', 'Completo', (x) => `${n(x)} sin fuente`), () => null, unica),
    etapaDe('p-val', 'Validado', 'Precios que no son incoherentes ni faltan', medP((x) => x.categoria !== 'INCOHERENTE' && x.categoria !== 'SIN_PRECIO', 'Completo', (x) => `${n(x)} con alerta`), () => null, unica),
    etapaDe('p-car', 'Al corte', 'Precios con la fecha del corte', medP((x) => x.fecha === DATOS.firma.corte, 'Completo', (x) => `${n(x)} de otra fecha`), () => null, unica),
    etapaDe('p-src', 'Con testigo', 'Precios corroborados por otra fuente', medP((x) => x.categoria !== 'SIN_TESTIGO', 'Completo', (x) => `${n(x)} sin testigo`), () => null, unica),
    etapaDe('p-lib', 'Aptos para valorizar', 'Precios en categoría OK (PRE-16)', medP((x) => x.categoria === 'OK', 'Completo', (x) => `${n(x)} retenidos`), () => null, unica),
    etapaDe('p-val2', 'Sin ajuste pendiente', 'Precios sin ajuste propuesto por aprobar', medP((x) => x.ajuste === null, 'Completo', (x) => `${n(x)} por aprobar`), () => null, unica),
  ]
  return { m, s, p }
}

// ───────────────────────── escalados al Head ─────────────────────────

export interface Escalado {
  id: string
  top: string
  bottom: string
  ask: string
  chip: string
  prio: string
  ago: string
  from: string
  title: string
  que: string
  ba: { k: string; v: string }[]
  checks: string[]
  hip: string
  ev: string
  evm: string
  primary: string
  cartera: string | null
  cuenta: string | null
}

/** Lo que espera tu aprobación, del más antiguo al más nuevo: el primero es la tarjeta principal. */
const porAprobarOrdenados = (): ItemCola[] => itemsPorAprobar().sort((a, b) => a.abiertoEn.localeCompare(b.abiertoEn))

export function escalados(): Escalado[] {
  return porAprobarOrdenados()
    .map((i) => {
      const ent = entregaDeItem(i)
      const fallas = ent ? ent.controles.filter((c) => c.resultado === 'falla').map((c) => `${c.qc} · ${c.nombre}: ${c.detalle}`) : []
      return {
        id: i.codigo,
        top: `${i.codigo} · ${objetoDeItem(i)}`,
        bottom: `${nombreFamilia(i.familiaId)} · ${fuenteDeItem(i)} · de ${nombrePersona(i.asignadoA)}`,
        ask: propuestaDe(i) ? (propuestaDe(i)?.texto ?? '').charAt(0).toLowerCase() + (propuestaDe(i)?.texto ?? '').slice(1).replace(/\.$/, '') : i.titulo,
        chip: 'chip-warn',
        prio: 'Espera tu aprobación',
        ago: `abierto el ${fechaHora(i.abiertoEn)}`,
        from: `${nombrePersona(i.asignadoA)} · ${fechaHora(i.abiertoEn)}`,
        title: `${nombrePersona(i.asignadoA)} pide decidir: ${i.titulo}`,
        que: i.detalle,
        ba: [
          { k: i.residual ? 'Importe residual' : 'Importe asociado', v: i.residual ? residualTexto(i) : importeItem(i) },
          { k: 'Fecha del residual', v: i.residual ? fecha(i.residual.fecha) : 'No aplica' },
          { k: 'Certeza de la propuesta', v: propuestaDe(i)?.certeza ?? 'No aplica' },
        ],
        checks: fallas.length > 0 ? fallas : [`${reglaDe(i)} · ${i.clase}`],
        hip: textoPropuesta(i),
        ev: ent?.archivo ? `Archivo ${ent.archivo.nombre}` : 'Archivo no recibido',
        evm: ent?.recibidoEn ? `recibido ${fechaHora(ent.recibidoEn)}` : 'el caso se abrió por su ausencia',
        primary: 'Aprobar propuesta',
        cartera: i.carteraId,
        cuenta: i.cuentaId,
      }
    })
}
function nombreFamilia(id: string | null): string {
  return DATOS.familias.find((f) => f.id === id)?.nombre ?? SIN_DATO
}

/** Lo que sigue después del escalado principal (la tarjeta): los otros por aprobar y luego lo abierto sin dueño. */
export interface Siguiente {
  n: number
  t: string
  s: string
  codigo: string
}
export function siguientes(principal: string | undefined = porAprobarOrdenados()[0]?.codigo): Siguiente[] {
  const orden = [...porAprobarOrdenados().filter((i) => i.codigo !== principal), ...itemsAbiertos().filter((i) => i.estado !== 'esperando_aprobacion' && i.asignadoA === null)]
  return orden.slice(0, 3).map((i, k) => ({
    n: k + 2,
    t: i.asignadoA === null ? `Asigna: ${i.titulo}` : i.titulo,
    s: `${nombreFamilia(i.familiaId)} · ${i.asignadoA === null ? 'sin asignar' : 'espera tu aprobación'}`,
    codigo: i.codigo,
  }))
}

// ───────────────────────── cuentas (cartolas) prioritarias ─────────────────────────

export interface FilaCuenta {
  id: string
  cid: string
  cuentaId: string
  p: number | string
  acc: string
  cust: string
  cli: string
  port: string
  pipe: Tono[]
  j: string
  q: string
  v: string
  vCls: string
  who: string
  veredicto: string
  tone: Tono
}

function pipeDe(c: CuentaDia): Tono[] {
  const idx = ETAPAS.indexOf(c.etapa)
  return Array.from({ length: 6 }, (_, i): Tono => (i < idx ? 'ok' : i === idx ? (cuadra(c.veredicto) ? 'ok' : c.veredicto === 'DESCUADRA' ? 'err' : 'warn') : ''))
}

export function filasCuenta(): FilaCuenta[] {
  return cuentasPorPrioridad().map((c, k) => {
    const items = c.itemIds.map((id) => DATOS.cola.find((i) => i.codigo === id)).filter((i): i is ItemCola => i !== undefined)
    const dueno = items.find((i) => i.asignadoA !== null)?.asignadoA ?? null
    return {
      id: c.id,
      cid: c.carteraId,
      cuentaId: c.cuentaId,
      p: cuadra(c.veredicto) && c.veredicto === 'CUADRA_SIN_TOQUE' ? '—' : k + 1,
      acc: referenciaCuenta(c.cuentaId),
      cust: nombreCustodio(c.custodioId),
      cli: nombreFamilia(c.familiaId),
      port: nombreCartera(c.carteraId),
      pipe: pipeDe(c),
      j: items.length > 0 ? `${n(items.length)} ${items.length === 1 ? 'ítem' : 'ítems'} · ${ETAPAS[ETAPAS.indexOf(c.etapa)]?.toLowerCase() ?? ''}` : `${ETIQUETA_VEREDICTO[c.veredicto]} · ${c.etapa.toLowerCase()}`,
      q: diferenciaConEstado(c),
      v: horaCuentaDia(c),
      vCls: '',
      who: nombrePersona(dueno),
      veredicto: ETIQUETA_VEREDICTO[c.veredicto],
      tone: cuadra(c.veredicto) ? 'ok' : c.veredicto === 'DESCUADRA' ? 'err' : 'warn',
    }
  })
}

// ───────────────────────── indicadores ─────────────────────────

export interface Indicador {
  id: string
  k: string
  v: string
  u: string
  s: string
  go: { view: string; type?: string; node?: string } | null
}

export function indicadores(): Indicador[] {
  const ents = DATOS.entregas
  const recibidos = ents.filter((e) => e.recibidoEn !== null).length
  const tardes = ents.filter((e) => e.recepcion === 'tarde').length
  const faltan = ents.filter((e) => e.recepcion === 'faltante').length
  const abiertos = itemsAbiertos()
  const k = conteoCuadre()
  const fam = clientes().filter((c) => c.risk).length
  return [
    { id: 'files', k: 'Archivos recibidos', v: n(recibidos), u: `de ${n(ents.length)}`, s: `${n(faltan)} sin recibir · ${n(tardes)} con retraso`, go: { view: 'flow', type: 's', node: 's-arch' } },
    { id: 'recs', k: 'Posiciones valorizadas', v: n(DATOS.posiciones.length), u: '', s: `al corte ${fecha(DATOS.firma.corte)}`, go: null },
    { id: 'alerts', k: 'Alertas', v: n(abiertos.length), u: '', s: `${n(itemsPorAprobar().length)} esperan tu aprobación`, go: { view: 'flow', type: 'm', node: 'm-exc' } },
    { id: 'blk', k: 'Por revisar', v: n(k.porRevisar), u: `de ${n(k.total)}`, s: `${n(k.noCuadran)} no cuadran · ${n(k.sinEvaluar)} sin evaluar`, go: { view: 'cart' } },
    { id: 'd0', k: 'Cuadran al corte', v: n(k.cuadran), u: `de ${n(k.total)}`, s: `${n(fam)} familias con algo que mirar`, go: { view: 'cli' } },
  ]
}

export function titular(): string {
  const k = conteoCuadre()
  const fam = clientes().filter((c) => c.risk).length
  return `${n(k.cuadran)} de ${n(k.total)} cuentas cuadran al corte. ${n(fam)} ${fam === 1 ? 'familia' : 'familias'} con algo que mirar.`
}

export function encabezado(): string {
  const cuentas = DATOS.cuentas.length
  return `${rotuloCorte()} · ${n(DATOS.familias.length)} familias · ${n(DATOS.carteras.length)} carteras · ${n(cuentas)} cuentas · ${n(DATOS.custodios.length)} custodios · ${n(DATOS.personas.filter((p) => p.rol === 'bpo_operator').length)} personas del equipo`
}

// ───────────────────────── justificaciones por tipo ─────────────────────────

export interface FilaTipo {
  t: string
  n: number
  p: number
  c: number
  x: number
  xCls: string
}
export function justificaciones(): FilaTipo[] {
  const por = new Map<string, ItemCola[]>()
  for (const i of itemsAbiertos()) por.set(i.clase, [...(por.get(i.clase) ?? []), i])
  return [...por.entries()].map(([t, xs]) => {
    const x = xs.filter((i) => i.asignadoA === null).length
    return { t, n: xs.length, p: xs.filter((i) => i.propuesta !== null).length, c: xs.filter((i) => i.asignadoA !== null).length, x, xCls: x > 0 ? 'neg' : '' }
  })
}

// ───────────────────────── equipo ─────────────────────────

export interface FilaEquipo {
  ini: string
  n: string
  cart: string
  ab: string
  v: string
  vCls: string
  w: string
  barCls: string
  loadLbl: string
}
export function equipo(): FilaEquipo[] {
  const abiertos = itemsAbiertos()
  const personas = DATOS.personas.filter((p) => p.rol === 'bpo_operator')
  const base = [...personas.map((p) => ({ id: p.id as string | null, nombre: p.nombre, funcion: p.funcion })), { id: null, nombre: 'Sin asignar', funcion: 'Ítems sin dueño' }]
  const maxN = Math.max(1, ...base.map((b) => abiertos.filter((i) => i.asignadoA === b.id).length))
  return base.map((b) => {
    const mios = abiertos.filter((i) => i.asignadoA === b.id)
    const porAprobar = mios.filter((i) => i.estado === 'esperando_aprobacion').length
    return {
      ini: b.id === null ? '—' : b.nombre.split(' ').map((x) => x.charAt(0)).join('').slice(0, 2).toUpperCase(),
      n: b.nombre,
      cart: b.funcion,
      ab: n(mios.length),
      v: n(porAprobar),
      vCls: porAprobar > 0 ? 'neg' : '',
      w: `${Math.round((mios.length / maxN) * 100)}%`,
      barCls: b.id === null && mios.length > 0 ? 'w' : '',
      loadLbl: `${n(mios.length)} ${mios.length === 1 ? 'caso abierto' : 'casos abiertos'}`,
    }
  })
}

// ───────────────────────── por custodio ─────────────────────────

const chipDe = (t: Tono): string => (t === 'ok' ? 'chip-ok' : t === 'warn' ? 'chip-warn' : t === 'err' ? 'chip-err' : t === 'run' ? 'chip-info' : '')

export interface FilaCustodio {
  c: string
  t: string
  x: { t: string; chip: string }[]
}
export function porCustodio(): FilaCustodio[] {
  return listaCustodios().flatMap((cu) =>
    (['movimientos', 'saldos'] as const).map((tipo) => {
      const es = DATOS.entregas.filter((e) => e.custodioId === cu.id && e.tipoArchivo === tipo)
      const cds = cuentasDia().filter((c) => c.custodioId === cu.id)
      const tardes = es.filter((e) => e.recepcion === 'tarde').length
      const faltan = es.filter((e) => e.recepcion === 'faltante').length
      const ultima = es.filter((e) => e.recibidoEn !== null).sort((a, b) => (a.recibidoEn ?? '').localeCompare(b.recibidoEn ?? '')).at(-1)
      const falla = controles(es).filter((c) => c.resultado === 'falla').length
      const sinCuad = cds.filter((c) => !cuadra(c.veredicto)).length
      const prov = cds.filter((c) => c.estadoDato !== 'reconciled').length
      const x: { t: string; tono: Tono }[] = [
        { t: faltan > 0 ? `${n(faltan)} sin recibir` : ultima?.recibidoEn ? `${fechaHora(ultima.recibidoEn)}${tardes > 0 ? ' · tarde' : ''}` : 'Sin archivos', tono: faltan > 0 ? 'err' : tardes > 0 ? 'warn' : 'ok' },
        { t: falla > 0 ? `${n(falla)} con falla` : controles(es).length === 0 ? 'No aplica' : 'Superados', tono: falla > 0 ? 'warn' : controles(es).length === 0 ? '' : 'ok' },
        { t: faltan > 0 ? 'Pendiente' : 'Cargado', tono: faltan > 0 ? '' : 'ok' },
        { t: tipo === 'movimientos' ? 'No aplica' : sinCuad > 0 ? `${n(sinCuad)} sin cuadrar` : 'Cuadra', tono: tipo === 'movimientos' ? '' : sinCuad > 0 ? 'warn' : 'ok' },
        { t: prov > 0 ? `${n(prov)} provisionales` : 'Definitivo', tono: prov > 0 ? 'warn' : 'ok' },
      ]
      return { c: cu.nombre, t: ETIQUETA_TIPO_ARCHIVO[tipo], x: x.map((y) => ({ t: y.t, chip: chipDe(y.tono) || 'chip-plain' })) }
    }),
  )
}

// ───────────────────────── línea de tiempo de recepción ─────────────────────────

export interface ArchivoDia {
  id: string
  name: string
  cli: string
  cus: string
  cusId: string
  type: string
  ft: 'm' | 's'
  node: string
  n: number
  /** Última llegada del día (HH:MM) o null. */
  arr: string | null
  rs: 'ok' | 'late' | 'miss' | 'none'
  estado: string
  detalle: string
  controles: { qc: string; nombre: string; resultado: ResultadoControl; detalle: string; cuenta: string }[]
}

/** Días con llegadas registradas (de `recibidoEn`), más el día en que se abrió el ítem del archivo faltante. */
export function diasConLlegadas(): string[] {
  const d = new Set<string>()
  for (const e of DATOS.entregas) if (e.recibidoEn) d.add(dia(e.recibidoEn))
  for (const e of DATOS.entregas) if (e.recepcion === 'faltante' && e.itemId) {
    const it = DATOS.cola.find((i) => i.codigo === e.itemId)
    if (it) d.add(dia(it.abiertoEn))
  }
  return [...d].sort()
}

const LBL_RS = { ok: 'Recibido oportunamente', late: 'Recibido con retraso', miss: 'No recibido', none: 'Sin archivos ese día' } as const

export function archivosDelDia(diaIso: string): ArchivoDia[] {
  return listaCustodios().flatMap((cu) =>
    (['movimientos', 'saldos'] as const).flatMap((tipo): ArchivoDia[] => {
      const todas = DATOS.entregas.filter((e) => e.custodioId === cu.id && e.tipoArchivo === tipo)
      const delDia = todas.filter((e) => e.recibidoEn !== null && dia(e.recibidoEn) === diaIso)
      const faltantes = todas.filter((e) => {
        if (e.recepcion !== 'faltante') return false
        const it = DATOS.cola.find((i) => i.codigo === e.itemId)
        return it ? dia(it.abiertoEn) === diaIso : false
      })
      const ultima = delDia.map((e) => e.recibidoEn ?? '').sort().at(-1)
      const tarde = delDia.filter((e) => e.recepcion === 'tarde').length
      const rs: ArchivoDia['rs'] = faltantes.length > 0 ? 'miss' : delDia.length === 0 ? 'none' : tarde > 0 ? 'late' : 'ok'
      const fam = new Set([...delDia, ...faltantes].map((e) => DATOS.cuentas.find((c) => c.id === e.cuentaId)?.familiaId ?? ''))
      return [
        {
          id: `${cu.id}-${tipo}`,
          name: `${cu.nombre} · ${tipo === 'saldos' ? 'saldos' : 'movimientos'}`,
          cli: [...fam].filter(Boolean).map((f) => nombreFamilia(f)).join(' · ') || 'Sin archivos ese día',
          cus: cu.nombre,
          cusId: cu.id,
          type: ETIQUETA_TIPO_ARCHIVO[tipo],
          ft: tipo === 'saldos' ? 's' : 'm',
          node: tipo === 'saldos' ? 's-arch' : 'm-arch',
          n: delDia.length + faltantes.length,
          arr: ultima ? hora(ultima) : null,
          rs,
          estado: LBL_RS[rs],
          detalle:
            rs === 'miss'
              ? `${n(faltantes.length)} sin recibir al corte de las ${ventanaDe(cu.id)?.corte ?? SIN_DATO}`
              : rs === 'none'
                ? 'Sin archivos recibidos ese día'
                : `${n(delDia.length)} ${delDia.length === 1 ? 'archivo' : 'archivos'}${tarde > 0 ? ` · ${n(tarde)} con retraso` : ''} · última a las ${hora(ultima ?? null)}`,
          controles: [...delDia, ...faltantes].flatMap((e) => e.controles.map((c) => ({ qc: c.qc, nombre: c.nombre, resultado: c.resultado, detalle: c.detalle, cuenta: etiquetaCuenta(e.cuentaId) }))),
        },
      ]
    }),
  )
}

// ───────────────────────── conciliación por cuenta-día ─────────────────────────

export interface LineaCon {
  id: string
  r: 'C' | 'J'
  cli: string
  cus: string
  acc: string
  port: string
  ccy: string
  dm: string
  tol: string
  etapa: string
  estadoDato: string
  g: string
  items: string
}

export function lineasConciliacion(): LineaCon[] {
  return cuentasPorPrioridad()
    .filter((c) => cuadra(c.veredicto))
    .map((c) => ({
      id: c.id,
      r: c.veredicto === 'CUADRA_SIN_TOQUE' ? 'C' : 'J',
      cli: nombreFamilia(c.familiaId),
      cus: nombreCustodio(c.custodioId),
      acc: referenciaCuenta(c.cuentaId),
      port: nombreCartera(c.carteraId),
      ccy: c.moneda,
      dm: diferenciaConEstado(c),
      tol: toleranciaTexto(c),
      etapa: c.etapa,
      estadoDato: c.estadoDato === 'reconciled' ? 'Definitivo' : 'Provisional',
      g: c.veredicto === 'CUADRA_SIN_TOQUE' ? 'Dentro de la tolerancia del contrato.' : `Cuadra con un ajuste del equipo: ${(causaAjuste(c) ?? 'ajuste manual').toLowerCase()}.`,
      items: c.itemIds.length === 0 ? 'Sin ítems' : c.itemIds.join(' · '),
    }))
}

export interface ControlCon {
  name: string
  cli: string
  why: string
  cls: string
  lbl: string
  goLbl: string
  cartera: string
  cuenta: string
}
export function controlesConciliacion(): ControlCon[] {
  return cuentasPorPrioridad()
    .filter((c) => !cuadra(c.veredicto))
    .map((c) => ({
      name: etiquetaCuenta(c.cuentaId),
      cli: `${nombreFamilia(c.familiaId)} · ${nombreCartera(c.carteraId)}`,
      why: `${ETIQUETA_VEREDICTO[c.veredicto]} en la etapa «${c.etapa}»${c.diferencia === null ? '' : ` · diferencia ${diferenciaTexto(c)} (tolerancia ${toleranciaTexto(c)})`}. No se declara cuadrada ni se completa con cero.`,
      cls: c.veredicto === 'DESCUADRA' ? 'c-err' : 'c-wait',
      lbl: c.veredicto === 'DESCUADRA' ? 'No cuadra' : 'Sin evaluar',
      goLbl: 'Abrir la cartola',
      cartera: c.carteraId,
      cuenta: c.cuentaId,
    }))
}

export { compararDecimal }
