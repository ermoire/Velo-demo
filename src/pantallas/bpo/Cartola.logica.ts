// Lógica de la slide de cartola (BPO). Los datos salen de src/datos/vistas-cartola-bpo.ts (cuenta-día de Quillay);
// aquí solo queda el estado de la interfaz (pestañas, panel de revisión, formularios). Ninguna acción simula éxito:
// aprobar, liberar, agregar, escalar y devolver responden con «Prototipo: esta acción no hace nada».
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import { casoDe, modeloCaso } from '@/datos/vistas-cartola-bpo'
import { SIN_DATO } from '@/datos/vistas'

interface Estado {
  tab: 'res' | 'file' | 'hist'
  mode: 'main' | 'add' | 'rev' | 'esc'
  work: string
  rev: string
  type: string
  prio: string
}

const TIPOS = ['Falta movimiento', 'Precio desfasado', 'Diferencia de redondeo', 'Comisión no informada', 'Ajuste del custodio', 'Otro']
const PRIORIDADES: [string, string][] = [
  ['d0', 'Bloquea D+0'],
  ['hoy', 'Hoy'],
  ['sem', 'Esta semana'],
]

class Component extends DCLogic {
  constructor(props?: unknown) {
    super(props)
    const inicial: Estado = { tab: 'res', mode: 'main', work: '', rev: '', type: TIPOS[0] ?? '', prio: 'd0' }
    this.state = inicial
  }

  renderVals() {
    const st = this.state as Estado
    const role: string = this.props.role || 'analista'
    const cd = casoDe(this.props.cid ?? new URLSearchParams(window.location.search).get('cid') ?? undefined)
    if (!cd) return { c: null, title: 'Sin casos de cartola en el ejemplo', tabs: [], inMain: true, tRes: true }
    const m = modeloCaso(cd)
    const set = (p: Partial<Estado>) => this.setState(p)

    const rq = m.sec.js.filter((j) => j.can)
    const wk = st.mode === 'rev' ? st.rev : st.work
    const todo = m.todo.map((t) => {
      const on = wk !== '' && t.key === wk
      return {
        ...t,
        on,
        cls: on ? 'sel' : '',
        cur: on ? 'true' : 'false',
        tip: t.kind === 'rev' ? 'Revisar antes de aprobar' : 'Marcar como el caso en que trabajas',
        pick: () => (t.kind === 'rev' ? set({ mode: 'rev', rev: t.key, work: t.key }) : set({ work: t.key })),
      }
    })
    const js = m.sec.js.map((j) => ({
      ...j,
      selCls: wk === j.id ? 'sel' : '',
      runF: '',
      act: () => set({ mode: 'rev', rev: j.id, work: j.id }),
    }))
    const secs = [
      {
        ...m.sec,
        si: 0,
        js,
        empty: js.length === 0,
        resLbl: 'Queda sin explicar con lo aplicado',
        resCls: '',
        appN: 1,
      },
    ]
    const sA = secs[0]

    const inMain = st.mode === 'main'
    const liberable = m.pendN === 0
    // Con casos abiertos y sin propuestas que revisar no se puede liberar: el botón queda desactivado y dice por qué.
    const primaryL = liberable || rq.length === 0 ? 'Liberar cartola' : `Revisar propuestas · ${rq.length}`
    const primaryOff = !liberable && rq.length === 0
    const primaryTip = primaryOff ? `No se puede liberar: ${m.pendN === 1 ? 'queda 1 caso abierto' : `quedan ${m.pendN} casos abiertos`}` : undefined
    const primary = () => {
      if (rq[0] && !liberable) set({ mode: 'rev', rev: rq[0].id, work: rq[0].id })
      else avisarAccion()
    }
    const stLbl = liberable ? 'Lista para liberar' : `${m.pendN} por resolver`
    const title = liberable
      ? `La cartola ${m.acc} cuadra y está lista para liberar.`
      : `La cartola ${m.acc} no se puede liberar: ${m.pendN === 1 ? 'queda 1 caso abierto' : `quedan ${m.pendN} casos abiertos`}.`

    // Revisión de una justificación (cuatro ojos): solo se lee; aprobar o devolver avisa que es un prototipo.
    const jj = m.sec.js.find((j) => j.id === st.rev)
    const rvLines = jj ? (m.evidencia[jj.id] ?? []) : []
    const nx = rq.find((j) => j.id !== jj?.id)
    const rv = {
      pos: jj ? `${Math.max(rq.findIndex((j) => j.id === jj.id), 0) + 1} de ${Math.max(rq.length, 1)}` : '',
      by: jj ? jj.who : '',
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
            { k: 'Esta justificación', v: jj.amtF, cls: '' },
            { k: 'Queda si la apruebas', v: SIN_DATO, cls: '' },
          ]
        : [],
      lines: rvLines,
      noLines: rvLines.length === 0,
      hist: jj ? (m.histItem[jj.id] ?? []) : [],
      can: !!jj?.can,
      okL: 'Aprobar',
      hasNext: !!jj?.can && !!nx,
      ok: avisarAccion,
      okNext: avisarAccion,
      back: avisarAccion,
    }

    const esc = {
      ...m.esc,
      que: `${m.cust} · ${m.acc} (${m.cli}). ${title}`,
    }

    return {
      c: { ...m, pCls: m.prio === 1 ? 'p1' : '', prio: m.prio || '—' },
      title,
      stLbl,
      stChip: liberable ? 'chip-ok' : m.prio <= 2 ? 'chip-err' : 'chip-warn',
      stages: m.stages,
      secs,
      secs0: sA,
      vals: m.vals.map((v) => ({ ...v, can: false, actL: '', act: avisarAccion })),
      todo,
      pendN: m.pendN,
      totN: todo.length,
      released: false,
      showLib: liberable && inMain,
      hist: m.hist,
      tabs: (
        [
          ['res', 'Resumen', String(m.pendN)],
          ['file', 'Archivo original', String(m.lines.length)],
          ['hist', 'Historial', String(m.hist.length)],
        ] as const
      ).map(([k, lbl, n]) => ({ lbl, n, on: st.tab === k, pick: () => set({ tab: k, mode: 'main' }) })),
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
      prios: PRIORIDADES.map(([k, lbl]) => ({ lbl, on: st.prio === k, pick: () => set({ prio: k }) })),
      esc,
      isAn: role !== 'head',
      isHead: role === 'head',
      footNote: role === 'head' ? 'Lo que decides queda en el historial de la cartola.' : 'varenne prepara; la decisión es tuya.',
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
        set({ mode: 'main', tab: 'res', work: '' })
        this.props.onNext?.()
      },
      controles: m.controles,
    }
  }
}

export default Component
