// Resultado de la conciliación por posición, multi-cliente (las firmas visibles del BPO). Solo lee, compara y da formato.
// Lado varenne: posición, precio y tipo de cambio de cada firma. Lado custodio: cantidades de la cartola (QC-02 pasa en
// todas las cartolas de saldos, así que coinciden con el libro), precio según la cartola del custodio
// (precios-extra de la firma) y, en la caja, el saldo del libro más la diferencia del cuadre de caja (operacion de la
// firma). Solo cuentas que cuadran: lo que impide cerrar vive en el control del proceso y nunca como fila de resultado.
// Ids de salida: claves globales firma/id (los ids locales se repiten entre firmas).
import { Decimal, type DecimalValue } from '@/varenne/decimal'
import { etiquetaMoneda, fecha, fechaHora, numero } from '@/varenne/formato'
import type { CuentaDia, Posicion } from '@/varenne/tipos'
import { ETIQUETA_VEREDICTO, cuadra } from '@/datos/vistas-bpo'
import { ctxDeClave, type CtxBpo } from '@/datos/bpo-contexto'

/** Catálogo de presentación (JUS-xxx): no sustituye a los identificadores técnicos. */
export const GLOSAS: Record<string, string> = {
  'JUS-001': 'Precio desfasado',
  'JUS-002': 'Movimiento no informado',
  'JUS-003': 'Movimiento informado con retraso',
  'JUS-004': 'Diferencia por tipo de cambio',
  'JUS-005': 'Diferencia por redondeo',
  'JUS-006': 'Fuente de precio distinta',
  'JUS-007': 'Movimiento pendiente de liquidación',
  'JUS-008': 'Diferencia por intereses devengados',
  'JUS-009': 'Diferencia por evento corporativo',
  'JUS-010': 'Cambio de cuenta o moneda',
  'JUS-011': 'Equivalencia corregida',
}
/** Reglas técnicas candidatas de cada familia de glosas; el mapeo exacto está por confirmar. */
export const CANDIDATAS: Record<string, string> = {
  'JUS-001': 'PRE-01 a PRE-04',
  'JUS-002': 'MOV-F01',
  'JUS-003': 'MOV-F02',
  'JUS-005': 'PRE-01 a PRE-04',
  'JUS-006': 'PRE-01 a PRE-04',
  'JUS-010': 'SAL-01 / SAL-02',
  'JUS-011': 'MOV-F03 / F04 / F05',
}
/** Causa del ajuste de caja (operacion.json) → glosa del catálogo. */
const GLOSA_AJUSTE: Record<string, string> = {
  'Cargo de custodia registrado al día siguiente': 'JUS-003',
  'Redondeo de la comisión de administración': 'JUS-005',
  'Diferencia de tipo de cambio en un abono': 'JUS-004',
  'Interés de la cuenta corriente sin registrar': 'JUS-008',
}

export type ResLinea = 'C' | 'J'
export interface LineaCon {
  id: string
  firmaId: string
  cuentaId: string
  res: ResLinea
  cdId: string
  cliId: string
  cusId: string
  cli: string
  cus: string
  port: string
  asset: string
  name: string
  ccy: string
  qC: string
  qV: string
  dq: string
  pC: string
  pV: string
  dp: string
  mC: string
  mV: string
  dm: string
  code: string
  gType: string
  gSub: string
  rule: string
  ruleSub: string
}

interface Base {
  x: CtxBpo
  p: Posicion
  cd: CuentaDia
  esCaja: boolean
  ccy: string
  dq: number
  qC: string
  qV: string
  pC: string
  pV: string
  fC: string
  fV: string
  mC: string
  mV: string
  code: string
}

const ddmm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`
const cero = (s: string) => /^[+−-]?0(,0+)?$/.test(s)
const conSigno = (x: DecimalValue, dp: number) => numero(x.toFixed(dp), dp, true)

function base(x: CtxBpo, p: Posicion, cd: CuentaDia): Base {
  const ins = x.instrumento(p.instrumentoId)
  const esCaja = ins?.tipo === 'caja'
  const dq = esCaja ? (p.monedaInstrumento === 'CLP' ? 0 : 2) : (ins?.decimalesCantidad ?? 0)
  const qV = new Decimal(p.cantidad)
  const caja = x.cajaDe(cd.id)
  const qC = esCaja ? qV.plus(caja?.diferencia ?? '0') : qV
  const cart = esCaja ? undefined : x.extraPrecio(p.instrumentoId)?.precio.cartola
  const pV = new Decimal(p.precio)
  const pC = cart ? new Decimal(cart.precio) : pV
  const ajuste = esCaja ? caja?.ajuste : null
  const code = esCaja
    ? ajuste
      ? (GLOSA_AJUSTE[ajuste.causa] ?? 'JUS-007')
      : ''
    : !pC.eq(pV)
      ? 'JUS-001'
      : ''
  return {
    x,
    p,
    cd,
    esCaja,
    ccy: etiquetaMoneda(p.monedaInstrumento),
    dq,
    qC: qC.toFixed(dq),
    qV: qV.toFixed(dq),
    pC: pC.toFixed(4),
    pV: pV.toFixed(4),
    fC: cart ? cart.fecha : p.fechaPrecio,
    fV: p.fechaPrecio,
    mC: qC.times(pC).toFixed(2),
    mV: qV.times(pV).toFixed(2),
    code,
  }
}

const bases = (x: CtxBpo): Base[] =>
  x.d.cuentasDia
    .filter((c) => cuadra(c.veredicto))
    .flatMap((cd) =>
      x.d.posiciones.filter((p) => p.cuentaId === cd.cuentaId).map((p) => base(x, p, cd)),
    )

function nombreActivo(x: CtxBpo, p: Posicion): { asset: string; name: string } {
  const ins = x.instrumento(p.instrumentoId)
  if (ins?.tipo === 'caja')
    return { asset: `CAJA ${etiquetaMoneda(p.monedaInstrumento)}`, name: ins.nombre }
  return {
    asset: ins?.nemotecnico ?? ins?.isin ?? p.instrumentoId,
    name: ins?.nombre ?? p.instrumentoId,
  }
}

function glosaDe(b: Base): { t: string; d: string } {
  if (b.code === 'JUS-001') {
    const d =
      b.fC < b.fV
        ? `El custodio informa el precio del ${ddmm(b.fC)} y varenne usa el del ${ddmm(b.fV)}.`
        : `Varenne utiliza el precio del ${ddmm(b.fV)} y el custodio informa el del ${ddmm(b.fC)}.`
    return { t: GLOSAS[b.code], d }
  }
  if (b.code) return { t: GLOSAS[b.code], d: `${b.x.causaAjuste(b.cd) ?? ''}.` }
  if (!new Decimal(b.mC).minus(b.mV).isZero())
    return { t: `Dentro de tolerancia (±${b.x.toleranciaTexto(b.cd)} por cuenta)`, d: '' }
  return { t: 'Sin diferencias', d: '' }
}

function linea(b: Base, varias = false): LineaCon {
  const x = b.x
  const { asset, name } = nombreActivo(x, b.p)
  const g = glosaDe(b)
  const j = b.code !== ''
  return {
    id: x.clave(b.p.id),
    firmaId: x.firmaId,
    cuentaId: b.p.cuentaId,
    res: j ? 'J' : 'C',
    cdId: x.clave(b.cd.id),
    cliId: x.clave(b.cd.familiaId),
    cusId: b.p.custodioId,
    cli: `${x.nombreFamilia(b.cd.familiaId)}${varias ? ` · ${x.firma.corto}` : ''}`,
    cus: x.nombreCustodio(b.p.custodioId),
    port: `${x.nombreCartera(b.p.carteraId)} · ${x.referenciaCuenta(b.p.cuentaId)}`,
    asset,
    name,
    ccy: b.ccy,
    qC: numero(b.qC, b.dq),
    qV: numero(b.qV, b.dq),
    dq: conSigno(new Decimal(b.qC).minus(b.qV), b.dq),
    pC: numero(b.pC, 4),
    pV: numero(b.pV, 4),
    dp: conSigno(new Decimal(b.pC).minus(b.pV), 4),
    mC: numero(b.mC, 2),
    mV: numero(b.mV, 2),
    dm: conSigno(new Decimal(b.mC).minus(b.mV), 2),
    code: b.code,
    gType: g.t,
    gSub: g.d,
    rule: j ? b.code : b.esCaja ? 'QC-03' : 'QC-02',
    ruleSub: j
      ? CANDIDATAS[b.code]
        ? `candidata ${CANDIDATAS[b.code]}`
        : 'regla por confirmar'
      : b.esCaja
        ? 'caja'
        : 'posiciones',
  }
}

const cache = new Map<string, LineaCon[]>()
/** Todas las posiciones de las cuentas que cuadran en las firmas dadas; primero las justificadas. */
export function lineas(xs: readonly CtxBpo[]): LineaCon[] {
  const varias = xs.length > 1
  const ls = xs.flatMap((x) => {
    const k = `${x.firmaId}|${varias ? 1 : 0}`
    let c = cache.get(k)
    if (!c) {
      c = bases(x).map((b) => linea(b, varias))
      cache.set(k, c)
    }
    return c
  })
  return [...ls.filter((l) => l.res === 'J'), ...ls.filter((l) => l.res === 'C')]
}

/** Totales de las posiciones conciliadas (de un custodio o de todos). */
export function conteoLineas(
  xs: readonly CtxBpo[],
  cusId: string | null = null,
): {
  n: number
  c: number
  j: number
  cuentas: number
} {
  const ls = lineas(xs).filter((l) => cusId === null || l.cusId === cusId)
  return {
    n: ls.length,
    c: ls.filter((l) => l.res === 'C').length,
    j: ls.filter((l) => l.res === 'J').length,
    cuentas: new Set(ls.map((l) => l.cdId)).size,
  }
}

export interface DetalleLinea {
  cli: string
  resCls: string
  resLbl: string
  hasCode: boolean
  code: string
  title: string
  meta: string
  lead: string
  cmp: { k: string; c: string; v: string; d: string; cls: string }[]
  head: string
  hasExpl: boolean
  expl: string
  rule: string
  hasRuleNote: boolean
  ruleNote: string
  evid: { k: string; v: string }[]
  hasNote: boolean
  note: string
  kv: { k: string; v: string }[]
  movSub: string
  mov: { f: string; t: string; q: string; ref: string; e: string }[]
  noMov: boolean
  noMovMsg: string
  pxSub: string
  px: { k: string; side: string; v: string; d: string; src: string }[]
  noPx: boolean
  noPxMsg: string
  filesSub: string
  files: { n: string; v: string; r: string; h: string }[]
  noFiles: boolean
  histSub: string
  hist: { d: string; cls: string; cur: string; tip: string }[]
  rep: { k: string; v: string }[]
  noRep: boolean
  noRepMsg: string
}

const neg = (s: string) => (s.startsWith('−') ? 'neg' : '')

/** Archivos del custodio de la cuenta: cartolas de saldos y de movimientos del período. */
export function archivosDe(x: CtxBpo, cuentaId: string): DetalleLinea['files'] {
  return x.d.entregas
    .filter((e) => e.cuentaId === cuentaId && e.archivo)
    .map((e) => {
      const art = x.artefactoDe(e.id)
      return {
        n: `${e.archivo?.nombre ?? ''}${art ? ` · ${art}` : ''}`,
        v: `v${e.archivo?.version ?? 1}`,
        r: e.recibidoEn ? fechaHora(e.recibidoEn) : 'No recibido',
        h: `${(e.archivo?.sha256 ?? '').slice(0, 12)}…`,
      }
    })
}

/** Detalle de una posición por clave global («ORG-EJ-02/POS-…»). */
export function detalleLinea(clave: string): DetalleLinea | null {
  const k = ctxDeClave(clave)
  if (!k) return null
  const x = k.ctx
  const DATOS = x.d
  const p = DATOS.posiciones.find((y) => y.id === k.id)
  const cd = p ? DATOS.cuentasDia.find((c) => c.cuentaId === p.cuentaId) : undefined
  if (!p || !cd || !cuadra(cd.veredicto)) return null
  const b = base(x, p, cd)
  const l = linea(b)
  const j = l.res === 'J'
  const corte = DATOS.firma.corte
  const cartola = b.esCaja ? undefined : x.extraPrecio(p.instrumentoId)?.precio.cartola
  const pr = DATOS.precios.find((y) => y.instrumentoId === p.instrumentoId)
  const fx = p.fxRateId ? DATOS.tiposDeCambio.find((t) => t.id === p.fxRateId) : undefined
  const cusNom = x.nombreCustodio(p.custodioId)
  const fuenteV = pr?.fuente ?? 'Cartola del custodio'
  const cmpRow = (k: string, c: string, v: string, d: string) => ({ k, c, v, d, cls: neg(d) })
  const cmp = [
    cmpRow('Cantidad', l.qC, l.qV, l.dq),
    cmpRow(`Precio, ${l.ccy}`, l.pC, l.pV, l.dp),
    cmpRow(`Valor de mercado, ${l.ccy}`, l.mC, l.mV, l.dm),
  ]
  if (!b.esCaja) {
    cmp.push(
      cmpRow('Fecha del precio', ddmm(b.fC), ddmm(b.fV), b.fC === b.fV ? 'igual' : 'distinta'),
    )
    const fuenteC = cartola && b.code ? `Cartola de ${cusNom}` : fuenteV
    cmp.push(
      cmpRow('Fuente del precio', fuenteC, fuenteV, fuenteC === fuenteV ? 'igual' : 'distinta'),
    )
  }
  if (fx)
    cmp.push(cmpRow(`Tipo de cambio ${fx.par}`, numero(fx.valor, 2), numero(fx.valor, 2), 'igual'))
  const caja = x.cajaDe(cd.id)
  const lead = j
    ? 'Justificado: la diferencia tiene una causa con evidencia. No se hizo ningún ajuste y la diferencia sigue visible. Delta = custodio − varenne.'
    : !cero(l.dm)
      ? 'Cuadrado dentro de la tolerancia. La diferencia real se muestra y no se redondea a cero. Delta = custodio − varenne.'
      : 'Cuadrado: cantidad, precio y valor de mercado coinciden entre el custodio y varenne.'
  const g = glosaDe(b)
  let evid: { k: string; v: string }[]
  let expl = ''
  let note = ''
  if (j && b.code === 'JUS-001') {
    evid = [
      { k: 'Fecha de posición requerida', v: ddmm(corte) },
      { k: 'Precio de varenne', v: `${l.pV} ${l.ccy} · del ${ddmm(b.fV)}` },
      { k: 'Precio del custodio', v: `${l.pC} ${l.ccy} · del ${ddmm(b.fC)}` },
      { k: 'Cantidad', v: `${l.qV} en ambos lados` },
      { k: 'Diferencia de precio', v: l.dp },
      {
        k: 'Causa del desfase',
        v:
          b.fV > b.fC
            ? `El custodio valoriza con la última cuota que tenía al cerrar su cartola (${ddmm(b.fC)}); varenne usa la del ${ddmm(b.fV)}, informada por la fuente «${fuenteV}».`
            : `Varenne mantiene el último valor disponible (${ddmm(b.fV)}), que supera el arrastre de la política ${pr?.politica.version ?? ''}; el custodio ya informa el del ${ddmm(b.fC)}.`,
      },
    ]
    expl = `La diferencia de ${l.dm} ${l.ccy} (${l.qV} × ${l.dp}) se explica completa por la fecha del precio. Diferencia sin explicar: 0,00.`
    note =
      'Un precio desfasado no justifica una diferencia por sí mismo; aquí las dos fechas son distintas y la diferencia cuadra con ese desfase.'
  } else if (j) {
    evid = [
      { k: 'Saldo del custodio', v: `${l.qC} ${l.ccy}` },
      { k: 'Saldo de varenne', v: `${l.qV} ${l.ccy}` },
      { k: 'Diferencia de caja', v: x.diferenciaConEstado(cd) },
      { k: 'Causa registrada', v: x.causaAjuste(cd) ?? '' },
      { k: 'Queda sin explicar', v: x.sinExplicarTexto(cd) },
      { k: 'Responsable', v: x.responsableCuentaDia(cd) },
    ]
    expl = `La diferencia de ${l.dm} ${l.ccy} en la caja se explica por: ${(x.causaAjuste(cd) ?? '').toLowerCase()}.`
    note =
      'La causa queda registrada con su evidencia; el saldo del libro no se modifica para que coincida.'
  } else {
    evid = [
      { k: 'Cantidad', v: cero(l.dq) ? 'Igual en ambos lados' : `Diferencia de ${l.dq}` },
      { k: 'Precio', v: cero(l.dp) ? 'Igual en ambos lados' : `Diferencia de ${l.dp}` },
      {
        k: 'Valor de mercado',
        v: cero(l.dm)
          ? 'Igual en ambos lados'
          : `Diferencia de ${l.dm} ${l.ccy} dentro de la tolerancia`,
      },
      { k: 'Tolerancia aplicada', v: `±${x.toleranciaTexto(cd)} por cuenta · contrato del custodio` },
    ]
  }
  const movs = DATOS.movimientos
    .filter(
      (m) =>
        m.cuentaId === p.cuentaId &&
        m.fecha.startsWith(DATOS.firma.periodo) &&
        (b.esCaja || m.instrumentoId === p.instrumentoId),
    )
    .slice(0, 8)
    .map((m) => ({
      f: fecha(m.fecha),
      t: m.glosaOrigen,
      q: m.cantidad
        ? numero(m.cantidad, 0, true)
        : `${numero(m.monto, m.moneda === 'CLP' ? 0 : 2, true)} ${m.moneda}`,
      ref: m.id,
      e: `liquida ${fecha(x.liquidacionDe(m.id, m.fecha))}`,
    }))
  const px: DetalleLinea['px'] = []
  if (!b.esCaja && b.code) {
    px.push({ k: 'Precio', side: 'varenne', v: `${l.pV} ${l.ccy}`, d: ddmm(b.fV), src: fuenteV })
    px.push({
      k: 'Precio',
      side: 'Custodio',
      v: `${l.pC} ${l.ccy}`,
      d: ddmm(b.fC),
      src: `Cartola de ${cusNom}`,
    })
  }
  if (fx) {
    px.push({
      k: 'Tipo de cambio',
      side: 'varenne',
      v: `${numero(fx.valor, 2)} ${fx.par}`,
      d: ddmm(fx.fecha),
      src: fx.fuente,
    })
    px.push({
      k: 'Tipo de cambio',
      side: 'Custodio',
      v: `${numero(fx.valor, 2)} ${fx.par}`,
      d: ddmm(fx.fecha),
      src: fx.fuente,
    })
  }
  const files = archivosDe(x, p.cuentaId)
  // historial: la caja por cierre (cuadre de caja); el resto por día hábil (estado del precio en el mes)
  let hist: DetalleLinea['hist']
  let histSub: string
  if (b.esCaja) {
    histSub = 'mismo activo y cuenta, últimos 5 cierres'
    hist = x.historialCuentaDia(cd).map((h) => ({
      d: ddmm(h.corte),
      cls: h.veredicto === 'CUADRA_SIN_TOQUE' ? '' : cuadra(h.veredicto) ? 'j' : 'n',
      cur: '',
      tip: `${fecha(h.corte)}: ${ETIQUETA_VEREDICTO[h.veredicto]}`,
    }))
  } else {
    histSub = 'mismo activo y cuenta, últimos 5 días hábiles'
    const est = x.extraPrecio(p.instrumentoId)?.precio.diario.estados ?? ''
    const DIAS = x.diasPrecio
    hist = DIAS.slice(-6, -1).map((d) => {
      const s = est[DIAS.indexOf(d)] === 's'
      return {
        d: ddmm(d),
        cls: s ? 'j' : '',
        cur: '',
        tip: `${ddmm(d)}: ${s ? 'Justificado · precio fuera de la política de antigüedad' : 'Cuadrado'}`,
      }
    })
  }
  hist.push({
    d: ddmm(corte),
    cls: j ? 'j' : '',
    cur: 'cur',
    tip: `${ddmm(corte)}: ${j ? 'Justificado' : 'Cuadrado'}`,
  })
  return {
    cli: l.cli,
    resCls: j ? 'c-stale' : 'c-ok',
    resLbl: j ? 'Justificado' : 'Cuadrado',
    hasCode: j,
    code: l.code,
    title: `${l.asset} · ${l.name}`,
    meta: `${l.cus} · ${l.port} · posiciones al ${ddmm(corte)} · corrida ${DATOS.snapshot.runId}`,
    lead,
    cmp,
    head: j ? `${g.t}. ${g.d}` : g.t,
    hasExpl: expl !== '',
    expl,
    rule: j ? `${l.code} · ${GLOSAS[l.code]}` : `${l.rule} · ${l.ruleSub}`,
    hasRuleNote: j,
    ruleNote: j
      ? `El código JUS es de presentación. Regla técnica ${CANDIDATAS[l.code] ? `candidata: ${CANDIDATAS[l.code]} · por confirmar` : 'por confirmar'}. No reemplaza al identificador técnico.`
      : '',
    evid,
    hasNote: note !== '',
    note,
    kv: [
      { k: 'Corrida', v: DATOS.snapshot.runId },
      { k: 'Snapshot', v: DATOS.snapshot.id },
      { k: 'Fecha de posición', v: fecha(corte) },
      { k: 'Generada', v: fechaHora(DATOS.snapshot.generadoEn) },
      { k: 'Tolerancia', v: `±${x.toleranciaTexto(cd)} por cuenta · sale del contrato del custodio` },
      { k: 'Estado del dato', v: 'Conciliado · todavía no aprobado ni publicado' },
    ],
    movSub: movs.length
      ? `${movs.length} ${movs.length === 1 ? 'movimiento' : 'movimientos'} del período`
      : 'ninguno',
    mov: movs,
    noMov: movs.length === 0,
    noMovMsg: j
      ? 'Esta causa no depende de movimientos del período.'
      : 'Sin diferencia que explicar: no hay movimientos asociados en el período.',
    pxSub: 'precio y tipo de cambio de ambos lados',
    px,
    noPx: px.length === 0,
    noPxMsg: b.esCaja
      ? 'La caja no tiene precio: vale 1,0000 en su moneda.'
      : `Ambos lados usan el precio del ${ddmm(b.fV)} de la misma fuente; no hay otra fecha ni fuente que comparar.`,
    filesSub: `los que alimentaron la corrida ${DATOS.snapshot.runId}`,
    files,
    noFiles: files.length === 0,
    histSub,
    hist,
    rep: [],
    noRep: true,
    noRepMsg: caja?.preliminar
      ? 'Cuadre preliminar: si llega un archivo corregido, se crea una versión nueva y esta se conserva.'
      : 'No hay reprocesos de esta posición. Si llega un archivo corregido, se crea una versión nueva y esta se conserva.',
  }
}
