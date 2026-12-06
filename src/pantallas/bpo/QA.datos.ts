// QA · datos de la pantalla. `construirQA(fuente)` arma controles y excepciones de UNA firma a partir de su DatosApex y
// de sus extras (qa, referencias, operacion), sin estado global: lo usan /bpo/qa (las 4 firmas, ./QA.universo.ts) y el
// asistente (firma activa, exportaciones de abajo). Nada se calcula aquí: se busca, se filtra y se da formato a lo que
// los generadores persistieron (scripts/generar-qa.mjs, generar-referencias.mjs, generar-operacion.mjs).
import { ETIQUETA_CLASE, DATOS as DATOS_ACTIVA } from '@/varenne/lectura'
import {
  decimalesDe,
  etiquetaMoneda,
  fecha,
  fechaHora,
  numero,
  porcentaje,
  precio as fPrecio,
  signo,
} from '@/varenne/formato'
import type { QA as QA_QUILLAY } from '@/datos/qa'
import type { REF as REF_QUILLAY } from '@/datos/referencias'
import type { CajaCuentaDia } from '@/datos/operacion'
import { extraActiva } from '@/datos/firma-activa'
import type { CuentaDia, DatosApex, ItemCola } from '@/varenne/tipos'

type DatosQA = typeof QA_QUILLAY
type DatosRef = Pick<typeof REF_QUILLAY, 'politica' | 'referencias'>

/** Lo que necesita `construirQA` de una firma: su DatosApex y sus extras qa, referencias y operacion. */
export interface FuenteQA {
  d: DatosApex
  qa: DatosQA
  ref: DatosRef
  /** `operacion.cuentasDia` de la firma: saldos de caja por cuenta-día. */
  cajas: Readonly<Record<string, CajaCuentaDia>>
}

export type Pestana = 'pre' | 'ren' | 'pos'
export type EstadoExc = 'open' | 'jus' | 'ok' | 'esc'

export interface Control {
  id: string
  name: string
  rule: string
  th: string
  /** Cuántos elementos revisó el control. */
  ran: number
}

export interface Excepcion {
  id: string
  ctl: string
  a: string
  aS: string
  b: string
  bS: string
  c: string
  d: string
  e: string
  base: EstadoExc
  by?: string
  carts: [string, string][]
  why: string
  hist: { t: string; at: string }[]
  /** Rótulos de las columnas 3 a 5 en el detalle, cuando el control compara otra cifra que la del encabezado. */
  lbl?: [string, string, string]
  /** Texto bajo el estado, cuando no es el genérico. */
  stSub?: string
  /** Instrumento y fecha para saltar a Precios, si aplica. */
  precio?: { nemo: string; dia: string; obs: string }
}

/** Controles y excepciones de una firma. */
export interface QaFirma {
  controles: Record<Pestana, Control[]>
  excepciones: Record<Pestana, Excepcion[]>
  corrida: string
  horaCorrida: string
  corte: string
  carteras: number
}

const TIPO_ACTIVO: Record<string, string> = {
  accion: 'acción',
  bono: 'bono',
  deposito: 'depósito',
  fondo_mutuo: 'fondo mutuo',
  fondo_inversion: 'fondo de inversión',
  etf: 'ETF',
  caja: 'caja',
  derivado: 'derivado',
  nota: 'nota estructurada',
  otro: 'otro',
}

export function construirQA({ d, qa, ref, cajas }: FuenteQA): QaFirma {
  const porId = <T extends { id: string }>(xs: readonly T[]) => new Map(xs.map((x) => [x.id, x]))
  const CARTERAS = porId(d.carteras)
  const INSTRUMENTOS = porId(d.instrumentos)
  const FAMILIAS = porId(d.familias)
  const CUSTODIOS = porId(d.custodios)
  const CUENTAS = porId(d.cuentas)
  const PERFILES = porId(d.perfiles)
  const cartera = (id: string) => CARTERAS.get(id)
  const instrumento = (id: string) => INSTRUMENTOS.get(id)
  const cuenta = (id: string) => CUENTAS.get(id)
  const perfilDe = (id: string) => PERFILES.get(id)
  const nombreCartera = (id: string | null) => (id === null ? '—' : (cartera(id)?.nombre ?? id))
  const nombreFamilia = (id: string | null) =>
    id === null ? '—' : (FAMILIAS.get(id)?.nombre ?? id)
  const nombreCustodio = (id: string) => CUSTODIOS.get(id)?.nombre ?? id
  const politicaDe = (perfilId: string) => ref.politica[perfilId]
  const nombreReferencia = (carteraId: string, moneda: string): string => {
    const c = cartera(carteraId)
    const p = c ? perfilDe(c.perfilId) : undefined
    const r = p ? ref.referencias[p.referenciaId] : undefined
    return r ? (moneda === 'USD' ? r.USD : r.CLP).nombre : `Referencia combinada ${moneda}`
  }
  const cajaDe = (cdId: string): CajaCuentaDia | undefined => cajas[cdId]
  const montoCd = (valor: string, moneda: string, conSigno = false) =>
    `${numero(valor, decimalesDe(moneda), conSigno)} ${etiquetaMoneda(moneda)}`
  const diferenciaConEstado = (cd: CuentaDia) =>
    `${montoCd(cd.diferencia ?? cajas[cd.id]?.diferencia ?? '0', cd.moneda, true)}${cajas[cd.id]?.preliminar ? ' (preliminar)' : ''}`
  const saldoCartolaTexto = (cd: CuentaDia) => montoCd(cajas[cd.id]?.saldoCartola ?? '0', cd.moneda)
  const saldoLibroTexto = (cd: CuentaDia) => montoCd(cajas[cd.id]?.saldoLibro ?? '0', cd.moneda)

  const um = qa.umbrales
  const pts = (v: string) => numero(v, 1)

  const CONTROLES: Record<Pestana, Control[]> = {
    pre: [
      {
        id: 'QA-P01',
        name: 'Variación fuera de banda',
        rule: 'variación del cierre sobre la tolerancia de la clase del instrumento',
        th: 'según la política de la clase (POL-05 v3)',
        ran: d.precios.length,
      },
      {
        id: 'QA-P02',
        name: 'Precio sin actualizar',
        rule: 'edad del precio sobre el máximo o el arrastre de la política',
        th: 'según la política de la clase (POL-05 v3)',
        ran: d.precios.length,
      },
      {
        id: 'QA-P03',
        name: 'Sin segunda fuente que lo respalde',
        rule: 'precio con una sola fuente que lo corrobora',
        th: 'al menos 2 fuentes',
        ran: d.precios.length,
      },
      {
        id: 'QA-P04',
        name: 'Posición abierta sin precio',
        rule: 'activo con saldo y sin precio al corte',
        th: 'ninguna',
        ran: d.precios.length,
      },
      {
        id: 'QA-P05',
        name: 'Precio cero o negativo',
        rule: 'nunca se publica',
        th: '> 0',
        ran: d.precios.length,
      },
    ],
    ren: [
      {
        id: 'QA-R01',
        name: 'Brecha del mes con la referencia',
        rule: '|TWR del mes − referencia| sobre el umbral del perfil',
        th: `conservador ${pts(um.R01['PER-CON']!)} · moderado ${pts(um.R01['PER-MOD']!)} · agresivo ${pts(um.R01['PER-AGR']!)} pts`,
        ran: qa.rentabilidades.filter((r) => r.brecha !== null).length,
      },
      {
        id: 'QA-R02',
        name: 'Salto de valor sin movimiento',
        rule: 'el valor cambia más de lo que explican la rentabilidad y los flujos del mes',
        th: `±${pts(um.R02)} pts`,
        ran: qa.rentabilidades.filter((r) => r.difImplicita !== null).length,
      },
      {
        id: 'QA-R03',
        name: 'Retorno mensual extremo',
        rule: `mes en curso fuera de ${pts(um.R03)} desviaciones de su historia`,
        th: `${pts(um.R03)} σ`,
        ran: qa.rentabilidades.filter((r) => r.z !== null).length,
      },
      {
        id: 'QA-R04',
        name: 'TWR vs. MWR incoherentes',
        rule: 'con flujos pequeños ambas deben ser parecidas',
        th: `±${pts(um.R04)} pts`,
        ran: qa.rentabilidades.filter((r) => r.difMwr !== null).length,
      },
      {
        id: 'QA-R05',
        name: 'Mes sin rentabilidad calculada',
        rule: 'la rentabilidad del mes queda «Pendiente de calcular»',
        th: 'ninguna',
        ran: d.carteras.length,
      },
    ],
    pos: [
      {
        id: 'QA-S01',
        name: 'Saldo distinto al custodio',
        rule: 'cartola del custodio frente al libro, por cuenta',
        th: 'tolerancia de la cuenta',
        ran: d.cuentasDia.length,
      },
      {
        id: 'QA-S02',
        name: 'Rollforward no cuadra',
        rule: `inicial al ${fecha(qa.rollforward.anterior)} + movimientos ≠ final`,
        th: '0 unidades',
        ran: qa.rollforward.revisados,
      },
      {
        id: 'QA-S03',
        name: 'Posición negativa',
        rule: 'solo se permite en caja con sobregiro autorizado',
        th: '≥ 0',
        ran: d.posiciones.length,
      },
      {
        id: 'QA-S04',
        name: 'Activo sin identidad en el maestro',
        rule: 'identidad del instrumento «Falta» o «En conflicto»',
        th: 'ninguno',
        ran: d.instrumentos.length,
      },
      {
        id: 'QA-S05',
        name: 'Concentración sobre el límite',
        rule: 'un emisor sobre el límite de la política del perfil (sin fondos ni Tesorería)',
        th: `conservador ${politicaDe('PER-CON')?.limiteEmisor ?? ''} · moderado ${politicaDe('PER-MOD')?.limiteEmisor ?? ''} · agresivo ${politicaDe('PER-AGR')?.limiteEmisor ?? ''} %`,
        ran: qa.concentracion.revisados,
      },
    ],
  }

  function estadoDeItems(items: readonly ItemCola[]): { base: EstadoExc; by?: string } {
    if (items.length === 0) return { base: 'open' }
    if (items.every((i) => i.estado === 'resuelto')) return { base: 'ok' }
    if (items.some((i) => i.estado === 'esperando_aprobacion')) return { base: 'esc' }
    return { base: 'open' }
  }

  function histDe(items: readonly ItemCola[], corrida: string): { t: string; at: string }[] {
    // Orden cronológico (append-only): la actividad de los ítems puede ser anterior a la corrida.
    const en = d.snapshot.generadoEn
    const h: { t: string; en: string }[] = [
      { t: `Corrida ${corrida} ejecutó el control`, en },
      { t: 'varenne propuso causa probable', en },
    ]
    for (const i of items)
      for (const a of i.actividad) h.push({ t: `${a.que} · ${a.quien}`, en: a.en })
    return h
      .map((x, k) => ({ ...x, k, ms: Date.parse(x.en) }))
      .sort((a, b) => a.ms - b.ms || a.k - b.k)
      .map((x) => ({ t: x.t, at: fechaHora(x.en) }))
  }

  const itemsDe = (f: (i: ItemCola) => boolean): ItemCola[] => d.cola.filter(f)

  const carterasConInstrumento = (instrumentoId: string): [string, string][] => {
    const ids = [
      ...new Set(
        d.posiciones.filter((p) => p.instrumentoId === instrumentoId).map((p) => p.carteraId),
      ),
    ]
    return ids.map((id) => [cartera(id)?.codigo ?? id, nombreCartera(id)])
  }

  function excepcionesPrecios(): Excepcion[] {
    const corrida = d.snapshot.runId
    const out: Excepcion[] = []
    for (const p of d.precios) {
      if (p.categoria === 'OK') continue
      const ins = instrumento(p.instrumentoId)
      if (!ins) continue
      const items = itemsDe((i) => i.instrumentoId === p.instrumentoId)
      const serie = d.seriesPrecio[p.instrumentoId] ?? []
      const anterior = serie.length >= 2 ? serie[serie.length - 2] : undefined
      const ctl =
        p.categoria === 'INCOHERENTE'
          ? 'QA-P01'
          : p.categoria === 'SIN_PRECIO'
            ? 'QA-P04'
            : p.categoria === 'SIN_TESTIGO'
              ? 'QA-P03'
              : 'QA-P02'
      const e =
        ctl === 'QA-P01'
          ? porcentaje(p.variacionMesPct, 1, true)
          : ctl === 'QA-P02'
            ? `${numero(String(p.edad))} días hábiles`
            : ctl === 'QA-P03'
              ? `${p.fuentesCorroboran} fuente`
              : 'sin precio'
      const why =
        items.length > 0
          ? items[0]!.detalle
          : `Categoría ${p.categoria}. Política ${p.politica.version}: máximo ${p.politica.maxEdad} días hábiles, arrastre ${p.politica.arrastre}, tolerancia ${p.politica.tolerancia}.`
      out.push({
        id: `p-${p.instrumentoId}`,
        ctl,
        a: ins.nombre,
        aS: `${TIPO_ACTIVO[ins.tipo] ?? ins.tipo} · ${etiquetaMoneda(ins.moneda)}`,
        b: p.fuente,
        bS: `precio del ${fecha(p.fecha)}`,
        c: fPrecio(p.precio, p.moneda),
        d: anterior ? fPrecio(anterior.valor, p.moneda) : '—',
        e,
        base: estadoDeItems(items).base,
        carts: carterasConInstrumento(p.instrumentoId),
        why,
        hist: histDe(items, corrida),
        precio: {
          nemo: ins.nemotecnico ?? ins.id,
          dia: p.fecha,
          obs: `${p.fuente} · ${fPrecio(p.precio, p.moneda)} · ${e}`,
        },
      })
    }
    return out
  }

  function excepcionesRentabilidades(): Excepcion[] {
    const corrida = d.snapshot.runId
    const out: Excepcion[] = []
    const pct = (v: string | null) => (v === null ? '—' : porcentaje(v, 2, true))
    for (const q of qa.rentabilidades) {
      const c = cartera(q.carteraId)
      if (!c) continue
      const perfil = perfilDe(c.perfilId)
      const r = d.rentabilidades.find(
        (x) => x.carteraId === q.carteraId && x.ventana === d.firma.periodo,
      )
      const pendiente = r?.pct === null
      const items = itemsDe((i) => i.carteraId === q.carteraId)
      const refNombre = nombreReferencia(c.id, q.moneda)
      const flujo = `${numero(q.flujo, q.moneda === 'CLP' ? 0 : 2, true)} ${etiquetaMoneda(q.moneda)}`
      const nota =
        pendiente && r?.motivo
          ? ` ${r.motivo}; la TWR mostrada se encadenó de sus subperíodos.`
          : ''
      const base = {
        a: c.nombre,
        aS: `${c.codigo} · ${nombreFamilia(c.familiaId)}`,
        b: perfil?.nombre ?? '',
        bS: refNombre,
        base: estadoDeItems(items).base,
        carts: [[c.codigo, nombreFamilia(c.familiaId)]] as [string, string][],
        hist: histDe(items, corrida),
      }
      const fila = (
        ctl: string,
        d: string,
        e: string,
        lbl: [string, string, string],
        why: string,
        conNota = true,
      ): Excepcion => ({
        ...base,
        id: `r-${ctl}-${c.id}`,
        ctl,
        c: pct(q.twr),
        d,
        e,
        lbl,
        why: conNota ? why + nota : why,
      })
      if (q.fuera.includes('QA-R01'))
        out.push(
          fila(
            'QA-R01',
            pct(q.referencia),
            `${numero(q.brecha!, 2, true)} pts`,
            ['TWR del mes', refNombre, 'Brecha'],
            `La cartera se apartó de su referencia ${numero(q.brecha!, 2, true)} pts en el mes, sobre el umbral de ${numero(qa.umbrales.R01[c.perfilId] ?? '0', 1)} pts del perfil ${(perfil?.nombre ?? '').toLowerCase()}. Revisa la atribución por clase y los precios de las mayores posiciones antes de aceptar.`,
          ),
        )
      if (q.fuera.includes('QA-R02'))
        out.push(
          fila(
            'QA-R02',
            pct(q.implicita),
            `${numero(q.difImplicita!, 2, true)} pts`,
            ['TWR del mes', 'Variación del valor sin flujos', 'Diferencia'],
            `El valor de la cartera cambió ${pct(q.implicita)} descontando ${flujo} de flujos netos, contra una TWR de ${pct(q.twr)}. Algún flujo del mes pudo entrar como valor y no como flujo.`,
          ),
        )
      if (q.fuera.includes('QA-R03'))
        out.push(
          fila(
            'QA-R03',
            pct(q.media),
            `${numero(q.z!, 1, true)} σ`,
            ['TWR del mes', `Media de ${q.meses} meses`, 'Desviaciones'],
            `El mes queda a ${numero(q.z!, 1, true)} desviaciones de su historia (media ${pct(q.media)}, desvío ${numero(q.desvio!, 2)} pts en ${q.meses} meses). Si no hay un error de precio, el retorno es real y se acepta con justificación.`,
          ),
        )
      if (q.fuera.includes('QA-R04'))
        out.push(
          fila(
            'QA-R04',
            pct(q.mwr),
            `${numero(q.difMwr!, 2, true)} pts`,
            ['TWR del mes', 'MWR del mes', 'Diferencia'],
            `La MWR (${pct(q.mwr)}) se aparta de la TWR (${pct(q.twr)}) con ${flujo} de flujos netos en el mes: algún flujo tiene fecha o signo distinto en ambos cálculos.`,
          ),
        )
      if (pendiente)
        out.push(
          fila(
            'QA-R05',
            pct(q.referencia),
            r?.estado ?? '',
            ['TWR encadenada', refNombre, 'Estado del cierre'],
            `${r?.motivo ?? ''}; la TWR mostrada se encadenó de sus subperíodos. Al confirmarlos, el cierre calcula la rentabilidad del mes y el control se vuelve a ejecutar.`,
            false,
          ),
        )
    }
    return out
  }

  function excepcionesPosiciones(): Excepcion[] {
    const corrida = d.snapshot.runId
    const out: Excepcion[] = []
    for (const cd of d.cuentasDia) {
      const caja = cajaDe(cd.id)
      const ajustada = cd.veredicto === 'CUADRA_CON_TOQUE'
      if (cd.diferencia === null && !caja?.preliminar && !ajustada) continue
      const cta = cuenta(cd.cuentaId)
      const items = d.cola.filter((i) => cd.itemIds.includes(i.codigo))
      const tol = `${numero(cd.tolerancia, cd.moneda === 'CLP' ? 0 : 2)} ${etiquetaMoneda(cd.moneda)}`
      out.push({
        id: `s-${cd.id}`,
        ctl: 'QA-S01',
        a: `Caja ${etiquetaMoneda(cd.moneda)}`,
        aS: `${cartera(cd.carteraId)?.codigo ?? ''} · ${nombreCartera(cd.carteraId)}`,
        b: nombreCustodio(cd.custodioId),
        bS: `cuenta ${cta?.referencia ?? ''} · corte ${fecha(cd.corte)}`,
        c: saldoLibroTexto(cd),
        d: saldoCartolaTexto(cd),
        e: diferenciaConEstado(cd),
        lbl: [
          'Saldo en el libro de varenne',
          'Saldo en la cartola del custodio',
          'Diferencia (cartola − libro)',
        ],
        base: ajustada ? 'ok' : estadoDeItems(items).base,
        ...(ajustada ? { stSub: 'cuadra con ajuste' } : {}),
        carts: [[cartera(cd.carteraId)?.codigo ?? cd.carteraId, nombreFamilia(cd.familiaId)]],
        why: ajustada
          ? `Cuadra tras un ajuste de ${numero(caja?.ajuste?.monto ?? '0', cd.moneda === 'CLP' ? 0 : 2, true)} ${etiquetaMoneda(cd.moneda)}: ${(caja?.ajuste?.causa ?? '').toLowerCase()}.`
          : (items[0]?.detalle ??
            `Diferencia entre la cartola del custodio y el libro; tolerancia ${tol}.`),
        hist: histDe(items, corrida),
      })
    }
    for (const rf of qa.rollforward.excepciones) {
      const p = d.posiciones.find((x) => x.id === rf.posicionId)
      if (!p) continue
      const c = cartera(p.carteraId)
      out.push({
        id: `s-rf-${p.id}`,
        ctl: 'QA-S02',
        a: instrumento(p.instrumentoId)?.nombre ?? p.instrumentoId,
        aS: `${c?.codigo ?? ''} · ${nombreCartera(p.carteraId)}`,
        b: nombreCustodio(p.custodioId),
        bS: `posiciones ${fecha(d.firma.corte)}`,
        c: numero(rf.final, 2),
        d: `${numero(rf.inicial, 2)} ${numero(rf.movimientos, 2, true)}`,
        e: numero(rf.diferencia, 2, true),
        lbl: ['Cantidad final', 'Inicial y movimientos', 'Sin origen'],
        base: 'open',
        carts: [[c?.codigo ?? p.carteraId, nombreFamilia(c?.familiaId ?? null)]],
        why: 'La cantidad final no se explica con la inicial y los movimientos del período: falta registrar un movimiento o la posición inicial cambió.',
        hist: histDe([], corrida),
      })
    }
    for (const ins of d.instrumentos) {
      if (ins.preparacion.identidad === 'Disponible') continue
      const carts = carterasConInstrumento(ins.id)
      out.push({
        id: `s-${ins.id}`,
        ctl: 'QA-S04',
        a: ins.nombre,
        aS: ETIQUETA_CLASE[ins.clase],
        b: ins.emisor ?? 'emisor por asignar',
        bS: 'maestro de activos',
        c: ins.isin ?? '—',
        d: ins.nemotecnico ?? '—',
        e: ins.preparacion.identidad,
        lbl: ['ISIN', 'Nemotécnico', 'Identidad'],
        base: 'open',
        carts,
        why: `La identidad del instrumento está «${ins.preparacion.identidad}» en el maestro.`,
        hist: histDe([], corrida),
      })
    }
    for (const p of d.posiciones) {
      if (!p.cantidad.startsWith('-') || signo(p.cantidad) >= 0) continue
      out.push({
        id: `s-${p.id}`,
        ctl: 'QA-S03',
        a: instrumento(p.instrumentoId)?.nombre ?? p.instrumentoId,
        aS: `${cartera(p.carteraId)?.codigo ?? ''} · ${nombreCartera(p.carteraId)}`,
        b: nombreCustodio(p.custodioId),
        bS: `corte ${fecha(d.firma.corte)}`,
        c: numero(p.cantidad, 2),
        d: '≥ 0',
        e: 'cantidad negativa',
        lbl: ['Cantidad', 'Permitido', 'Resultado'],
        base: 'open',
        carts: [
          [
            cartera(p.carteraId)?.codigo ?? p.carteraId,
            nombreFamilia(cartera(p.carteraId)?.familiaId ?? null),
          ],
        ],
        why: 'Posición negativa fuera de caja con sobregiro autorizado.',
        hist: histDe([], corrida),
      })
    }
    for (const x of qa.concentracion.excepciones) {
      const c = cartera(x.carteraId)
      if (!c) continue
      const perfil = perfilDe(c.perfilId)
      const p0 = d.posiciones.find((p) => p.id === x.posicionIds[0])
      const items = itemsDe(
        (i) =>
          i.carteraId === x.carteraId &&
          x.posicionIds.some(
            (id) => d.posiciones.find((p) => p.id === id)?.instrumentoId === i.instrumentoId,
          ),
      )
      out.push({
        id: `s-em-${x.carteraId}-${x.emisor}`,
        ctl: 'QA-S05',
        a: x.emisor,
        aS: `${c.codigo} · ${c.nombre}`,
        b: p0 ? nombreCustodio(p0.custodioId) : '',
        bS: `política ${numero(x.limite)} %`,
        c: porcentaje(x.peso, 1),
        d: `${numero(x.limite)} %`,
        e: `${numero(x.exceso, 1, true)} pts`,
        lbl: [
          'Peso del emisor en la cartera',
          `Límite del perfil ${(perfil?.nombre ?? '').toLowerCase()}`,
          'Exceso',
        ],
        base: estadoDeItems(items).base,
        carts: [[c.codigo, nombreFamilia(c.familiaId)]],
        why: `La exposición directa a ${x.emisor} suma ${porcentaje(x.peso, 1)} de la cartera en ${x.posicionIds.length === 1 ? 'una posición' : `${x.posicionIds.length} posiciones`}; la política del perfil ${(perfil?.nombre ?? '').toLowerCase()} permite ${numero(x.limite)} %. Se reduce la posición o se acepta con la autorización escrita del cliente.`,
        hist: histDe(items, corrida),
      })
    }
    return out
  }

  const EXCEPCIONES: Record<Pestana, Excepcion[]> = {
    pre: excepcionesPrecios(),
    ren: excepcionesRentabilidades(),
    pos: excepcionesPosiciones(),
  }
  return {
    controles: CONTROLES,
    excepciones: EXCEPCIONES,
    corrida: d.snapshot.runId,
    horaCorrida: fechaHora(d.snapshot.generadoEn),
    corte: d.firma.corte,
    carteras: d.carteras.length,
  }
}

export const ENCABEZADOS: Record<Pestana, [string, string][]> = {
  pre: [
    ['Instrumento', ''],
    ['Fuente', ''],
    ['Precio al corte', 'n'],
    ['Precio anterior', 'n'],
    ['Variación', 'n'],
    ['Control', ''],
    ['Estado', ''],
    ['Cartolas', 'n'],
  ],
  ren: [
    ['Cartera', ''],
    ['Perfil y referencia', ''],
    ['TWR del mes', 'n'],
    ['Comparada con', 'n'],
    ['Brecha', 'n'],
    ['Control', ''],
    ['Estado', ''],
    ['Cartolas', 'n'],
  ],
  pos: [
    ['Activo y cartera', ''],
    ['Custodio', ''],
    ['varenne', 'n'],
    ['Custodio', 'n'],
    ['Diferencia', 'n'],
    ['Control', ''],
    ['Estado', ''],
    ['Cartolas', 'n'],
  ],
}

export const NOMBRE_PESTANA: Record<Pestana, string> = {
  pre: 'precios',
  ren: 'rentabilidades',
  pos: 'posiciones',
}

export const ENTRADA: Record<Pestana, string> = {
  pre: 'Se ejecutan sobre todos los precios que valorizan posiciones al corte, antes de calcular rentabilidades.',
  ren: 'Se ejecutan sobre la rentabilidad de cada cartera, después de valorizar y antes de liberar la cartola.',
  pos: 'Se ejecutan sobre cada cuenta y posición después de conciliar con el custodio y antes de valorizar.',
}

export const metaQA = (corte: string) =>
  `Corte ${fecha(corte)} · controles de calidad sobre precios, rentabilidades y posiciones antes de liberar`

// ───────────── firma activa (asistente y lecturas de una sola firma) ─────────────

const OPERACION = await extraActiva<{ cuentasDia: Record<string, CajaCuentaDia> }>('operacion')
const ACTIVA = construirQA({
  d: DATOS_ACTIVA,
  qa: await extraActiva<DatosQA>('qa'),
  ref: await extraActiva<DatosRef>('referencias'),
  cajas: OPERACION.cuentasDia,
})
export const CONTROLES = ACTIVA.controles
export const EXCEPCIONES = ACTIVA.excepciones
export const CORRIDA = ACTIVA.corrida
export const HORA_CORRIDA = ACTIVA.horaCorrida
export const META = metaQA(ACTIVA.corte)
export const TOTAL_CARTERAS = ACTIVA.carteras
