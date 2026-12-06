// @ts-nocheck
// Mecánica de la pantalla (pestañas, filtros, panel). Las cifras salen de ./Activos.datos, del alcance fijado en
// ./Activos.fuente (firma activa en el cliente; firmas del selector «Cliente» en el BPO).
// Lo que se hace en la sesión (atributos, altas y cambios, documentos, tickets) llega por props desde
// ActivosCuerpo.tsx (mapas de @/comp/sesion leídos con useMapa) y se escribe con esos mapas: la clase no usa hooks.
import { DCLogic } from '@/comp/dc'
import { nombrePersona } from '@/varenne/lectura'
import { ANALISTA_ID, HEAD_ID } from '@/datos/vistas-bpo'
import * as D from './Activos.datos'
import { armarFicha } from './Activos.ficha'
import { ESTADO_INICIAL_ALTA, armarAlta } from './Activos.alta'
import * as V from './Activos.vistas'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { tab: 'def', filter: 'todos', type: 'all', pur: null, pills: true, sel: null, full: false, dtab: 'res', cvw: 'int', chz: 'vto', cty: 'all', chg: null, alta: ESTADO_INICIAL_ALTA, at: V.ESTADO_INICIAL_ATRIBUTOS, hx: V.ESTADO_INICIAL_HISTORICO, tk: V.ESTADO_INICIAL_TICKET }
  }

  renderVals() {
    const s = this.state
    const P = this.props
    const ahora = P.ahora || Date.now()
    // Quien edita: el rol elegido en «Ver como» (crea / aprueba).
    const yo = nombrePersona(s.alta.rol === 'checker' ? HEAD_ID : ANALISTA_ID)
    const sesAt = { valores: P.atributos || {}, definidos: P.definidos || {}, quien: yo, ahora }
    const sesAltas = { altas: P.altas || {}, decisiones: P.decisiones || {}, ahora }
    const T = D.totales()
    const todas = D.activos()
    const def = s.tab === 'def'
    const isMkt = s.tab === 'mkt'
    const isAttr = s.tab === 'attr'
    const isHist = s.tab === 'hist'
    const isApr = s.tab === 'apr'
    // Indicadores-filtro: los de Definición (impedimento, inactivos, precio) y los de Mercado (concentración, rating, precio).
    const porFiltro = (a) => {
      switch (s.filter) {
        case 'imp':
          return a.impedido
        case 'inact':
          return a.enCarteras === 0
        case 'desf':
          return a.desfasado
        case 'conc':
          return V.deEmisorConcentrado(a.id)
        case 'norating':
          return V.sinRating(a.id)
        default:
          return true
      }
    }
    const pasaDef = (a) =>
      (s.type === 'all' || a.tipoKey === s.type) &&
      porFiltro(a) &&
      (s.pur === null || a.rd.some((d) => d.k.toLowerCase() === s.pur && /miss|conf/.test(d.c)))
    const rows0 = (a) => ({
      ...a,
      ids: a.ids,
      ...V.columnasDefinicion(a.id),
      est: a.enCarteras === 0 ? 'Inactivo' : 'Activo',
      estCls: a.enCarteras === 0 ? 'c-pend' : 'c-ok',
      cls: a.enCarteras === 0 ? 'inact' : '',
      openStr: String(s.sel === a.id),
      open: () => this.setState({ sel: a.id, full: false, dtab: 'res', chg: null, tk: { ...this.state.tk, open: false } }),
    })
    const pick = (k) => () =>
      this.setState(k === 'todos' ? { filter: 'todos', type: 'all', sel: null } : { filter: s.filter === k ? 'todos' : k, sel: null })
    const pm = V.pastillasMercado(todas)
    const pillsDef = [
      { k: 'todos', sq: 'ok', t: `${T.total} activos · ${D.tiposPresentes().length} tipos`, s: `${T.listos} listos para lo que aplica · ${D.asof()}` },
      { k: 'imp', sq: 'resp', t: `${T.imp} con un impedimento`, s: 'falta un término o la identidad está en conflicto: el propósito afectado queda bloqueado' },
      { k: 'inact', sq: 'pend', t: `${T.inact} ${T.inact === 1 ? 'inactivo' : 'inactivos'}`, s: T.inact ? 'sin posiciones en ninguna cartera al corte' : 'todos los activos tienen posiciones' },
      { k: 'desf', sq: 'stale', t: `${T.desf} con precio desfasado`, s: 'el precio llega con atraso · detalle en Precios' },
    ]
    const pillsMkt = [
      { k: 'todos', sq: 'ok', ...pm.todos },
      { k: 'conc', sq: 'dif', ...pm.conc },
      { k: 'norating', sq: 'dif', ...pm.norating },
      { k: 'desf', sq: 'stale', t: `${T.desf} con precio desfasado`, s: 'el precio llega con atraso · detalle en Precios' },
    ]
    const pillList = (isMkt ? pillsMkt : pillsDef).map((p) => ({ sq: p.sq, t: p.t, s: p.s, onStr: String(s.filter === p.k), pick: pick(p.k) }))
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
      pick: () => this.setState({ pur: s.pur === p.k ? null : p.k, filter: 'todos' }),
    }))
    const fi = s.sel ? armarFicha(s.sel, s, { set: (p) => this.setState(p), ses: sesAltas, docs: P.documentos || {}, yo }) : null
    const go = (t) => () => this.setState({ tab: t, sel: null, filter: 'todos' })
    const atv = V.vistaAtributos(s.at, todas, (p) => this.setState({ at: { ...this.state.at, ...p } }), sesAt)
    const hxv = V.vistaHistorico(s.hx, todas, (p) => this.setState({ hx: { ...this.state.hx, ...p } }), sesAt)
    const tkv = V.vistaTicket(s.tk, s.at.chk, (p) => this.setState({ tk: { ...this.state.tk, ...p } }), P.lado === 'cliente' ? 'cliente' : 'bpo')
    const rowsTab = isMkt
      ? todas.filter(porFiltro).map((a) => ({ ...rows0(a), ...V.filaMercado(a.id) }))
      : isAttr
        ? todas.map((a) => ({ ...rows0(a), ...atv.fila(a.id) }))
        : todas.filter(pasaDef).map(rows0)
    const { fila: _f, headline: hAt, ...atvVals } = atv
    const ma = armarAlta(s.alta, (p) => this.setState({ alta: { ...this.state.alta, ...p } }), {
      tApr: isApr,
      goApr: go('apr'),
      alGuardar: () => this.setState({ tab: 'apr', sel: null }),
      ses: sesAltas,
    })
    const np = ma.list.filter((m) => m.stLbl === 'Por aprobar').length
    const nb = ma.list.filter((m) => m.stLbl === 'Borrador').length
    const hApr = ma.list.length
      ? `${np} ${np === 1 ? 'propuesta espera' : 'propuestas esperan'} aprobación${nb ? ` y ${nb} ${nb === 1 ? 'borrador sigue abierto' : 'borradores siguen abiertos'}` : ''}.`
      : 'No hay altas ni cambios propuestos.'
    const { openTk, ...tkVals } = tkv
    const cerrarTk = { ...s.tk, open: false }
    return {
      ...atvVals,
      ...tkVals,
      headline: isMkt ? V.titularMercado() : isAttr ? hAt : isHist ? hxv.headline : isApr ? hApr : D.titular(),
      meta: D.metaDe(s.tab),
      asof: D.asof(),
      posHead: V.cabezaPosicion(),
      showPillBtn: def || isMkt,
      showPills: (def || isMkt) && s.pills,
      pillsLabel: s.pills ? 'Ocultar indicadores' : 'Mostrar indicadores',
      togglePills: () => this.setState({ pills: !s.pills }),
      pillList,
      types,
      cf: { ...(fi ? fi.cf : { tabs: [] }), pur },
      dt: fi ? fi.dt : {},
      // «Editar atributos» lleva a la pestaña Atributos con este activo marcado, como en el HTML.
      editSel: () =>
        this.setState({ sel: null, full: false, tab: 'attr', at: { ...this.state.at, chk: { [s.sel]: true }, creating: false } }),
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
      hasSel: !!fi && !s.tk.open,
      sel: fi ? { ...fi.sel, mkt: V.fichaMercado(s.sel) } : null,
      fullCls: s.full ? 'full' : '',
      toggleFull: () => this.setState({ full: !s.full }),
      closeAll: () => this.setState({ sel: null, full: false, chg: null, tk: cerrarTk }),
      ma,
      openTk: () => {
        openTk()
        this.setState({ sel: null, full: false })
      },
    }
  }
}

export default Component
