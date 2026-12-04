// @ts-nocheck
// Mecánica de la pantalla (pestañas, filtros, panel). Las cifras salen de ./Activos.datos (Quillay Patrimonial).
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import * as D from './Activos.datos'
import { armarFicha } from './Activos.ficha'
import { ESTADO_INICIAL_ALTA, armarAlta } from './Activos.alta'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { tab: 'def', filter: 'todos', type: 'all', pur: null, pills: true, sel: null, full: false, dtab: 'res', cvw: 'int', chz: 'vto', cty: 'all', alta: ESTADO_INICIAL_ALTA }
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
    const rows = visibles.map((a) => ({
      ...a,
      ids: a.ids,
      pos: 'Sin dato',
      posSub: '',
      by: 'Sin dato',
      bySub: '',
      est: 'Activo',
      estCls: 'c-ok',
      cls: '',
      openStr: String(s.sel === a.id),
      open: () => this.setState({ sel: a.id, full: false, dtab: 'res' }),
    }))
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
    const SIN = {
      mkt: 'Sin dato: Quillay no trae datos de mercado opcionales por activo.',
      attr: 'Sin dato: Quillay no trae atributos definidos por el cliente.',
      hist: 'Sin dato: Quillay no trae el histórico de cambios de definición.',
    }
    const def = s.tab === 'def'
    return {
      headline: D.titular(),
      meta: D.meta(),
      asof: D.asof(),
      posHead: 'Posición',
      showPillBtn: def,
      showPills: def && s.pills,
      pillsLabel: s.pills ? 'Ocultar indicadores' : 'Mostrar indicadores',
      togglePills: () => this.setState({ pills: !s.pills }),
      pillList,
      types,
      cf: { ...(fi ? fi.cf : { tabs: [] }), pur },
      dt: fi ? fi.dt : {},
      editSel: aviso,
      t: { def, mkt: s.tab === 'mkt', attr: s.tab === 'attr' },
      tHist: s.tab === 'hist',
      nAttrs: '',
      nHist: '',
      goDef: go('def'),
      goMkt: go('mkt'),
      goAttr: go('attr'),
      goHist: go('hist'),
      isDef: def,
      isMkt: false,
      isAttr: false,
      isHist: false,
      sinVista: def ? '' : (SIN[s.tab] ?? ''),
      rows,
      empty: def && rows.length === 0,
      clearFilters: () => this.setState({ filter: 'todos', type: 'all', pur: null }),
      hasSel: !!fi,
      sel: fi ? fi.sel : null,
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
      creating: false,
    }
  }
}

export default Component
