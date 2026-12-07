// @ts-nocheck
// Mecánica de la pantalla (pestañas, filtros, panel). Las cifras salen de ./Activos.datos (Quillay Patrimonial).
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import * as D from './Activos.datos'
import { armarFicha } from './Activos.ficha'
import { ESTADO_INICIAL_ALTA, armarAlta } from './Activos.alta'
import * as V from './Activos.vistas'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { tab: 'def', filter: 'todos', type: 'all', pur: null, pills: true, sel: null, full: false, dtab: 'res', cvw: 'int', chz: 'vto', cty: 'all', alta: ESTADO_INICIAL_ALTA, at: V.ESTADO_INICIAL_ATRIBUTOS, hx: V.ESTADO_INICIAL_HISTORICO }
  }

  renderVals() {
    const s = this.state
    const aviso = () => avisarAccion()
    const T = D.totales()
    const todas = D.activos()
    const pasa = (a) =>
      (s.type === 'all' || a.tipoKey === s.type) &&
      (s.filter === 'todos' || (s.filter === 'imp' ? a.impedido : a.desfasado)) &&
      (s.pur === null || a.rd.some((d) => d.k.toLowerCase() === s.pur && /miss|conf/.test(d.c)))
    const visibles = todas.filter(pasa)
    const rows0 = (a) => ({
      ...a,
      ids: a.ids,
      ...V.columnasDefinicion(a.id),
      est: 'Activo',
      estCls: 'c-ok',
      cls: '',
      openStr: String(s.sel === a.id),
      open: () => this.setState({ sel: a.id, full: false, dtab: 'res' }),
    })
    const rows = visibles.map(rows0)
    const pick = (k) => () => this.setState({ filter: s.filter === k ? 'todos' : k })
    const pillList = [
      { sq: 'ok', t: `${T.total} activos`, s: `${T.listos} listos para lo que aplica`, onStr: String(s.filter === 'todos'), pick: pick('todos') },
      { sq: 'resp', t: `${T.imp} con un impedimento`, s: 'falta un término o la identidad está en conflicto: el propósito afectado queda bloqueado', onStr: String(s.filter === 'imp'), pick: pick('imp') },
      { sq: 'stale', t: `${T.desf} con precio desfasado`, s: 'el precio llega con atraso · detalle en Precios', onStr: String(s.filter === 'desf'), pick: pick('desf') },
    ]
    const types = [{ key: 'all', nombre: 'Todos', n: T.total }, ...D.tiposPresentes()].map((t) => ({
      name: t.nombre,
      n: t.n,
      onStr: String(s.type === t.key),
      pick: () => this.setState({ type: t.key }),
    }))
    const pur = T.porPropósito.map((p) => ({
      l: p.l,
      n: p.n,
      on: s.pur === p.k,
      pick: () => this.setState({ pur: s.pur === p.k ? null : p.k }),
    }))
    const fi = s.sel ? armarFicha(s.sel, s, { set: (p) => this.setState(p), aviso }) : null
    const go = (t) => () => this.setState({ tab: t, sel: null })
    const def = s.tab === 'def'
    const isMkt = s.tab === 'mkt'
    const isAttr = s.tab === 'attr'
    const isHist = s.tab === 'hist'
    const atv = V.vistaAtributos(s.at, todas, (p) => this.setState({ at: { ...this.state.at, ...p } }), aviso)
    const hxv = V.vistaHistorico(s.hx, todas, (p) => this.setState({ hx: { ...this.state.hx, ...p } }), aviso)
    const rowsTab = isMkt
      ? todas.map((a) => ({ ...rows0(a), ...V.filaMercado(a.id) }))
      : isAttr
        ? todas.map((a) => ({ ...rows0(a), ...atv.fila(a.id) }))
        : rows
    const { fila: _f, headline: hAt, ...atvVals } = atv
    return {
      ...atvVals,
      headline: isMkt ? V.titularMercado() : isAttr ? hAt : isHist ? hxv.headline : D.titular(),
      meta: D.meta(),
      asof: D.asof(),
      posHead: V.cabezaPosicion(),
      showPillBtn: def,
      showPills: def && s.pills,
      pillsLabel: s.pills ? 'Ocultar indicadores' : 'Mostrar indicadores',
      togglePills: () => this.setState({ pills: !s.pills }),
      pillList,
      types,
      cf: { ...(fi ? fi.cf : { tabs: [] }), pur },
      dt: fi ? fi.dt : {},
      editSel: aviso,
      t: { def, mkt: isMkt, attr: isAttr },
      tHist: isHist,
      nHist: hxv.nHist,
      ht: hxv.ht,
      goDef: go('def'),
      goMkt: go('mkt'),
      goAttr: go('attr'),
      goHist: go('hist'),
      isDef: def,
      isMkt,
      isAttr,
      isHist,
      sinVista: '',
      rows: rowsTab,
      empty: (def || isMkt) && rowsTab.length === 0,
      clearFilters: () => this.setState({ filter: 'todos', type: 'all', pur: null }),
      hasSel: !!fi,
      sel: fi ? { ...fi.sel, mkt: V.fichaMercado(s.sel) } : null,
      fullCls: s.full ? 'full' : '',
      toggleFull: () => this.setState({ full: !s.full }),
      closeAll: () => this.setState({ sel: null, full: false }),
      ma: armarAlta(s.alta, (p) => this.setState({ alta: { ...this.state.alta, ...p } }), {
        tApr: s.tab === 'apr',
        goApr: go('apr'),
        alGuardar: () => this.setState({ tab: 'apr', sel: null }),
        aviso,
      }),
      tk: false,
      hasToast: false,
      openTk: aviso,
    }
  }
}

export default Component
