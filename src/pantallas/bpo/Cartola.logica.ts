// Lógica de la slide de cartola (BPO). Los datos salen de src/datos/vistas-cartola-bpo.ts (cuenta-día de Quillay) y
// de src/datos/operacion (saldos de caja, hora de liberación, ajuste aplicado); aquí queda el estado de la interfaz
// (pestañas, caso en que se trabaja, revisión, formularios) y las reglas de la cartola de Cartola.dc.html: quién puede
// revisar qué según el rol, qué hace el botón principal, qué falta para liberar. Ninguna acción simula éxito: aprobar,
// liberar, agregar, escalar, devolver y deshacer avisan con avisarAccion().
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import { casoDe, casosCartola, modeloCaso } from '@/datos/vistas-cartola-bpo'
import { cajaDe, horaCuentaDia, responsableCuentaDia } from '@/datos/operacion'
import { decimalesDe, etiquetaMoneda, numero } from '@/varenne/formato'

interface Estado {
  tab: 'res' | 'file' | 'hist'
  mode: 'main' | 'add' | 'rev' | 'esc'
  work: string
  rev: string
  type: string
  prio: string
}

const TIPOS = [
  'Falta movimiento',
  'Precio desfasado',
  'Diferencia de redondeo',
  'Comisión no informada',
  'Ajuste del custodio',
  'Otro',
]
const PRIORIDADES: [string, string][] = [
  ['d0', 'Bloquea D+0'],
  ['hoy', 'Hoy'],
  ['sem', 'Esta semana'],
]

/** Siguiente caso de la lista de trabajo (para la ruta suelta, sin la bandeja que la abre). */
export function siguienteCaso(
  cid: string | undefined,
): { id: string; lbl: string; tip: string } | null {
  const casos = casosCartola()
  const actual = casoDe(cid)
  const k = casos.findIndex((c) => c.id === actual?.id)
  const nx = casos[(k + 1) % casos.length]
  if (!nx || nx.id === actual?.id) return null
  return {
    id: nx.id,
    lbl: 'Siguiente caso',
    tip: `Prioridad ${casos.indexOf(nx) + 1} · ${nx.cuentaId}`,
  }
}

const esCero = (v: string | undefined | null) => v !== undefined && v !== null && Number(v) === 0

class Component extends DCLogic {
  constructor(props?: unknown) {
    super(props)
    const inicial: Estado = {
      tab: 'res',
      mode: 'main',
      work: '',
      rev: '',
      type: TIPOS[0] ?? '',
      prio: 'd0',
    }
    this.state = inicial
  }

  renderVals() {
    const st = this.state as Estado
    const role: string = this.props.role || 'analista'
    const head = role === 'head'
    const cd = casoDe(
      this.props.cid ?? new URLSearchParams(window.location.search).get('cid') ?? undefined,
    )
    if (!cd)
      return {
        c: null,
        title: 'No hay cartolas por trabajar en este corte',
        tabs: [],
        inMain: true,
        tRes: true,
      }
    const m = modeloCaso(cd)
    const caja = cajaDe(cd.id)
    const set = (p: Partial<Estado>) => this.setState(p)
    const dec = decimalesDe(cd.moneda)
    const unidad = etiquetaMoneda(cd.moneda)

    // Responsable: quien tiene un ítem asignado o, si no hay, el responsable de la cuenta-día.
    const who = m.who === 'Sin asignar' ? responsableCuentaDia(cd) : m.who
    const isRel = !!caja?.liberadaA
    const cuadra = esCero(caja?.sinExplicar)
    const appN = caja ? Number(caja.sinExplicar) : 1

    // Justificaciones: estado base (antes de « · persona») decide quién puede revisarla, como en el HTML.
    const estadoDe = (stL: string) => stL.split(' · ')[0] ?? stL
    const canAct = (s: string) => !isRel && (s === 'Propuesta' || (head && s === 'En curso'))
    const actL = (s: string) => (s === 'En curso' ? 'Revisar y decidir' : 'Revisar y aprobar')
    const base = m.sec.js.map((j) => {
      const s = estadoDe(j.stL)
      return { ...j, can: canAct(s), actL: actL(s), runF: j.queda === 'No aplica' ? '—' : j.queda }
    })
    // Cuentas que cuadraron con ajuste: el ajuste aplicado es la justificación que explica la diferencia.
    if (base.length === 0 && caja?.ajuste && !esCero(caja.diferencia)) {
      base.push({
        id: `aj-${cd.id}`,
        t: caja.ajuste.causa,
        det: `Ajuste aplicado en el cuadre · ${horaCuentaDia(cd)}`,
        tipo: 'Ajuste de cuadre',
        amtF: `${numero(caja.diferencia, dec, true)} ${unidad}`,
        queda: `${numero(caja.sinExplicar, dec, true)} ${unidad}`,
        stL: 'Aplicada',
        sc: 'ok',
        who,
        can: false,
        actL: '',
        runF: `${numero(caja.sinExplicar, dec, true)} ${unidad}`,
      })
    }
    const rq = base.filter((j) => j.can)

    const vals = m.vals.map((v) => {
      const can = !isRel && v.sc !== 'ok'
      return {
        ...v,
        can,
        actL:
          v.tipo === 'Precio desfasado' || v.tipo === 'Precio arrastrado'
            ? 'Usar último precio'
            : 'Liberar precio',
        act: avisarAccion,
      }
    })
    const valOk = vals.every((v) => v.sc === 'ok')
    const nP =
      rq.filter((j) => j.actL === 'Revisar y aprobar').length + vals.filter((v) => v.can).length
    const nD = rq.filter((j) => j.actL === 'Revisar y decidir').length

    // Qué falta para liberar: justificaciones, precios y, si nada explica la diferencia, la diferencia misma.
    const todoBase: {
      key: string
      kind: 'rev' | 'sel' | 'add'
      t: string
      tipo: string
      st: string
      who: string
      sc: string
    }[] = [
      ...base.map((j) => ({
        key: j.id,
        kind: (j.can ? 'rev' : 'sel') as 'rev' | 'sel',
        t: j.t,
        tipo: j.tipo,
        st: estadoDe(j.stL),
        who: j.who,
        sc: j.sc as string,
      })),
      ...vals.map((v) => ({
        key: v.id,
        kind: 'sel' as const,
        t: v.t,
        tipo: v.tipo,
        st: v.stL,
        who: v.who,
        sc: v.sc as string,
      })),
    ]
    if (base.length === 0 && !cuadra && !isRel) {
      todoBase.push({
        key: 'dif-0',
        kind: 'add',
        t: `Diferencia de ${m.sec.k.toLowerCase()} sin justificar`,
        tipo: 'Saldo no cuadra',
        st: 'Pendiente',
        who,
        sc: 'err',
      })
    }
    const pendN = todoBase.filter((t) => t.sc !== 'ok').length
    const liberable = !isRel && pendN === 0 && cuadra && valOk

    let wk = st.mode === 'rev' ? st.rev : st.work || (st.mode === 'add' ? 'dif-0' : '')
    if (st.mode === 'add' && !todoBase.some((t) => t.key === wk))
      wk = todoBase.find((t) => t.sc !== 'ok')?.key ?? ''
    const todo = todoBase.map((t) => {
      const on = wk !== '' && t.key === wk
      return {
        ...t,
        on,
        cls: on ? 'sel' : '',
        cur: on ? 'true' : 'false',
        tip:
          t.kind === 'rev'
            ? 'Revisar antes de aprobar'
            : t.kind === 'add'
              ? 'Agregar una justificación'
              : 'Marcar como el caso en que trabajas',
        pick: () =>
          t.kind === 'rev'
            ? set({ mode: 'rev', rev: t.key, work: t.key })
            : t.kind === 'add'
              ? set({ mode: 'add', work: t.key })
              : set({ work: t.key }),
      }
    })
    const js = base.map((j) => ({
      ...j,
      selCls: wk === j.id ? 'sel' : '',
      act: () => set({ mode: 'rev', rev: j.id, work: j.id }),
    }))
    const appF = m.sec.appF
    const note = cuadra ? 'Las justificaciones aplicadas explican toda la diferencia.' : m.sec.note
    const secs = [
      {
        ...m.sec,
        si: 0,
        js,
        empty: js.length === 0,
        resLbl: 'Queda sin explicar con lo aplicado',
        resCls: cuadra ? 'res-ok' : 'res-bad',
        resSc: cuadra ? 'ok' : m.sec.resSc,
        appN,
        appF,
        note,
      },
    ]
    const sA = secs[0]

    const inMain = st.mode === 'main'
    // Botón principal: liberada → nada que hacer; lista → liberar; con propuestas → revisarlas; con precios → liberarlos.
    let primaryL = 'Liberar cartola'
    let primaryOff = false
    let primary: () => void = avisarAccion
    if (isRel) {
      primaryL = 'Cartola liberada'
      primaryOff = true
    } else if (liberable) {
      primaryL = 'Liberar cartola'
    } else if (rq[0]) {
      const r0 = rq[0]
      primaryL = `${head && nD ? 'Revisar y decidir' : 'Revisar propuestas'} · ${rq.length}`
      primary = () => set({ mode: 'rev', rev: r0.id, work: r0.id })
    } else if (nP > 0) {
      primaryL = `Liberar precios · ${nP}`
    } else {
      primaryOff = true
    }
    const primaryTip =
      primaryOff && !isRel
        ? `No se puede liberar: ${pendN === 1 ? 'queda 1 caso abierto' : `quedan ${pendN} casos abiertos`}`
        : undefined
    const stLbl = isRel
      ? 'Liberada'
      : liberable
        ? 'Lista para liberar'
        : pendN
          ? `${pendN} por resolver`
          : 'Al día'
    const title = isRel
      ? `La cartola ${m.acc} está liberada.`
      : liberable
        ? `La cartola ${m.acc} cuadra y está lista para liberar.`
        : `La cartola ${m.acc} no se puede liberar: ${pendN === 1 ? 'queda 1 caso abierto' : `quedan ${pendN} casos abiertos`}.`

    // Tramo «Liberada»: hora de liberación, «lista para liberar» o la hora meta de la cuenta.
    const stages = m.stages.map((s) =>
      s.k === 'Liberada'
        ? isRel
          ? { ...s, s: caja?.liberadaA ?? s.s, cls: 'done' as const }
          : liberable
            ? { ...s, s: 'lista para liberar', cls: 'run' as const }
            : { ...s, s: `meta ${caja?.vence ?? '—'}` }
        : isRel
          ? { ...s, cls: s.cls === 'err' ? s.cls : ('done' as const) }
          : s,
    )

    // Revisión de una justificación (cuatro ojos): se lee completa; aprobar o devolver avisan.
    const jj = base.find((j) => j.id === st.rev)
    const rvLines = jj ? (m.evidencia[jj.id] ?? []) : []
    const nx = rq.find((j) => j.id !== jj?.id)
    const k = jj ? rq.findIndex((j) => j.id === jj.id) : -1
    const quedaCero = jj ? /^[−+]?0(,0+)?( |$)/.test(jj.queda) : false
    const rv = {
      pos: jj ? (k >= 0 ? `${k + 1} de ${rq.length}` : 'ya resuelta') : '',
      by: jj ? (jj.who === 'Sin asignar' ? 'varenne (propuesta automática)' : jj.who) : '',
      t: jj?.t ?? '',
      det: jj?.det ?? '',
      stL: jj?.stL ?? '',
      sc: jj?.sc ?? 'mut',
      kv: jj
        ? [
            { k: 'Tipo', v: jj.tipo },
            { k: 'Monto', v: jj.amtF },
            { k: 'Sección', v: m.sec.k },
            { k: 'Responsable', v: jj.who },
          ]
        : [],
      sec: m.sec.k,
      eff: jj
        ? [
            { k: 'Diferencia a explicar', v: `${m.sec.diffF} ${m.sec.unit}`.trim(), cls: '' },
            { k: 'Queda hoy con lo aplicado', v: appF, cls: '' },
            { k: 'Esta justificación', v: jj.amtF, cls: '' },
            jj.can
              ? { k: 'Queda si la apruebas', v: jj.runF, cls: quedaCero ? 'res-ok' : 'res-bad' }
              : { k: 'Queda', v: appF, cls: cuadra ? 'res-ok' : 'res-bad' },
          ]
        : [],
      lines: rvLines,
      noLines: rvLines.length === 0,
      hist: jj ? (m.histItem[jj.id] ?? []) : [],
      can: !!jj?.can,
      okL: jj?.actL === 'Revisar y decidir' ? 'Decidir y aprobar' : 'Aprobar',
      hasNext: !!jj?.can && !!nx,
      ok: avisarAccion,
      okNext: avisarAccion,
      back: avisarAccion,
    }

    const pend = todo
      .filter((t) => t.sc !== 'ok')
      .map((t) => t.t.toLowerCase())
      .join('; ')
    const esc = {
      ...m.esc,
      que: `${m.cust} · ${m.acc} (${m.cli}). ${title} Pendiente: ${pend || 'nada'}.`,
    }
    const meta = `${m.meta.replace(`responsable ${m.who}`, `responsable ${who}`)} · ${horaCuentaDia(cd)}`

    return {
      c: { ...m, who, meta, pCls: m.prio === 1 ? 'p1' : '', prio: m.prio || '—' },
      title,
      stLbl,
      stChip: isRel || liberable ? 'chip-ok' : m.prio <= 2 ? 'chip-err' : 'chip-warn',
      stages,
      secs,
      secs0: sA,
      vals,
      valsEmpty: vals.length === 0,
      todo,
      pendN,
      totN: todo.length,
      released: isRel && inMain && st.tab === 'res',
      relAt: caja?.liberadaA ?? '',
      showLib: liberable && inMain,
      hist: m.hist,
      tabs: (
        [
          ['res', 'Resumen', String(pendN)],
          ['file', 'Archivo original', String(m.lines.length)],
          ['hist', 'Historial', String(m.hist.length)],
        ] as const
      ).map(([k2, lbl, n]) => ({
        lbl,
        n,
        on: st.tab === k2,
        pick: () => set({ tab: k2, mode: 'main' }),
      })),
      tRes: inMain && st.tab === 'res',
      tFile: inMain && st.tab === 'file',
      tHist: inMain && st.tab === 'hist',
      tAdd: st.mode === 'add',
      tEsc: st.mode === 'esc',
      tRev: st.mode === 'rev',
      tWork: st.mode === 'add' || st.mode === 'rev',
      rv,
      inMain,
      inSub: !inMain,
      types: TIPOS.map((t) => ({ lbl: t, on: st.type === t, pick: () => set({ type: t }) })),
      prios: PRIORIDADES.map(([k2, lbl]) => ({
        lbl,
        on: st.prio === k2,
        pick: () => set({ prio: k2 }),
      })),
      esc,
      isAn: !head,
      isHead: head,
      footNote: head
        ? 'Lo que decides queda en el historial de la cartola.'
        : 'varenne prepara; la decisión es tuya.',
      primaryL,
      primary,
      primaryOff,
      primaryTip,
      goAdd: () => set({ mode: 'add' }),
      goEsc: () => set({ mode: 'esc' }),
      backMain: () => set({ mode: 'main' }),
      addJ: avisarAccion,
      sendEsc: avisarAccion,
      unrelease: avisarAccion,
      addNext: avisarAccion,
      full: !!this.props.full,
      notFull: !this.props.full,
      fullLbl: this.props.full ? 'Reducir a panel' : 'Abrir a pantalla completa',
      toggleFull: () => this.props.onToggleFull?.(),
      close: () => this.props.onClose?.(),
      hasNext: !!this.props.onNext,
      nextLbl: this.props.nextLbl || 'Siguiente caso',
      nextTip: this.props.nextTip || '',
      goNext: () => {
        set({ mode: 'main', tab: 'res', work: '', rev: '' })
        this.props.onNext?.()
      },
      controles: m.controles,
    }
  }
}

export default Component
