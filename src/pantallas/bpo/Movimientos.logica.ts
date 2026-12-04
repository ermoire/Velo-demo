// @ts-nocheck
// Mecánica de la pantalla (vistas, filtros, panel). Las cifras salen de ./Movimientos.datos (Quillay Patrimonial).
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import * as D from './Movimientos.datos'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { view: 'lista', f: 'all', tipos: [], cli: 'all', cta: 'all', pills: true, sel: null }
  }

  renderVals() {
    const s = this.state
    const aviso = () => avisarAccion()
    const todas = D.filas()
    const base = todas.filter(
      (m) => (s.cli === 'all' || m.familiaId === s.cli) && (s.cta === 'all' || m.cuentaId === s.cta) && (s.tipos.length === 0 || s.tipos.includes(m.tipoKey)),
    )
    const cuenta = {
      all: () => true,
      uncl: (m) => m.estado === 'sin_clasificar',
      q: (m) => m.estado === 'pendiente_confirmar',
      open: (m) => m.conItem,
      big: () => false,
    }
    const nOf = (k) => base.filter(cuenta[k]).length
    const visibles = base.filter(cuenta[s.f])
    const set = (f) => () => this.setState({ f: s.f === f ? 'all' : f })
    const lista = s.view === 'lista'
    const groups = D.agrupadas(visibles).map((g) => ({
      ...g,
      net: '',
      rows: g.rows.map((r) => ({
        ...r,
        big: false,
        selStr: String(s.sel === r.id),
        pick: () => this.setState({ sel: r.id }),
      })),
    }))
    const m = s.sel ? todas.find((x) => x.id === s.sel) : null
    const sel = m
      ? {
          ...m,
          title: m.title,
          big: false,
          isUncl: m.estado === 'sin_clasificar',
          isOpen: m.conItem && m.estado !== 'sin_clasificar',
          isQ: false,
          isPend: m.estado === 'pendiente_confirmar',
          isDone: m.estado === 'confirmado' && !m.conItem,
          proposal: 'Sin dato',
          why: m.conItem ? 'Tiene un ítem de trabajo asociado en la cola.' : m.why,
        }
      : null
    const SIN = {
      flujo: 'Sin dato: la vista de flujo de caja de la firma necesita sumar importes de carteras y monedas distintas, y esta pantalla no calcula.',
      hist: 'Sin dato: Quillay no trae un histórico de movimientos con su bitácora.',
    }
    return {
      headline: `${base.length} ${base.length === 1 ? 'movimiento' : 'movimientos'} de ${D.meta(base.length).split(' de ')[1].split(' · ')[0]}.`,
      meta: D.meta(base.length),
      vLista: lista,
      vFlujo: s.view === 'flujo',
      vHist: s.view === 'hist',
      goLista: () => this.setState({ view: 'lista', sel: null }),
      goFlujo: () => this.setState({ view: 'flujo', sel: null }),
      goHist: () => this.setState({ view: 'hist', sel: null }),
      notHist: lista,
      sinVista: lista ? '' : SIN[s.view],
      isLista: lista,
      isFlujo: false,
      isHist: false,
      ht: {},
      fl: {},
      clients: [{ v: 'all', name: 'Cliente: todos', sel: s.cli === 'all' }, ...D.opcionesFamilia().map((o) => ({ ...o, sel: s.cli === o.v }))],
      accts: [{ v: 'all', name: 'Cuenta: todas', sel: s.cta === 'all' }, ...D.opcionesCuenta(s.cli).map((o) => ({ ...o, sel: s.cta === o.v }))],
      onClient: (e) => this.setState({ cli: e.target.value, cta: 'all' }),
      onAcct: (e) => this.setState({ cta: e.target.value }),
      pills: lista && s.pills,
      pillsLabel: s.pills ? 'Ocultar indicadores' : 'Mostrar indicadores',
      togglePills: () => this.setState({ pills: !s.pills }),
      f: { all: s.f === 'all', uncl: s.f === 'uncl', q: s.f === 'q', open: s.f === 'open', big: s.f === 'big' },
      fAll: set('all'),
      fUncl: set('uncl'),
      fQ: set('q'),
      fOpen: set('open'),
      fBig: set('big'),
      tAll: { t: `${nOf('all')} movimientos`, s: 'registrados en el período, en su moneda de origen' },
      tUncl: { t: `${nOf('uncl')} por clasificar`, s: 'entraron de la cartola y falta definir qué son' },
      tQ: { t: `${nOf('q')} pendientes de confirmar`, s: 'falta la confirmación del custodio' },
      tOpen: { t: `${nOf('open')} con ítem en la cola`, s: 'tienen un ítem de trabajo asociado' },
      tBig: { t: 'Sobre el umbral · Sin dato', s: 'Quillay no define un umbral de firma conjunta' },
      typesAll: () => this.setState({ tipos: [] }),
      typesAllOn: String(s.tipos.length === 0),
      types: D.tiposPresentes().map((t) => ({
        name: t.nombre,
        onStr: String(s.tipos.includes(t.key)),
        toggle: () => this.setState({ tipos: s.tipos.includes(t.key) ? s.tipos.filter((x) => x !== t.key) : [...s.tipos, t.key] }),
      })),
      groups,
      empty: lista && visibles.length === 0,
      emptyMsg: 'Ningún movimiento coincide con estos filtros.',
      emptyClear: true,
      clearFilters: () => this.setState({ f: 'all', tipos: [], cli: 'all', cta: 'all' }),
      hasSel: !!sel,
      sel,
      close: () => this.setState({ sel: null }),
      clsOpts: [],
      onCls: () => {},
      register: aviso,
      markPend: aviso,
      notify: aviso,
      remind: aviso,
      hasToast: false,
      toast: '',
      toastUndo: false,
      undo: () => {},
      rangeShort: '',
    }
  }
}

export default Component
