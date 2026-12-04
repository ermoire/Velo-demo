// @ts-nocheck
// Mecánica de la pantalla (vistas, filtros, panel). Las cifras salen de ./Movimientos.datos (Quillay Patrimonial).
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import * as D from './Movimientos.datos'
import { PARAMS_HIST, TODAS, TODOS, vistaFlujo, vistaHistorico } from '@/datos/vistas-movimientos'
import { proximos30 } from '@/datos/operacion'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { view: 'lista', f: 'all', tipos: [], cli: 'all', cta: 'all', pills: true, sel: null, hp: PARAMS_HIST }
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
      big: (m) => m.big,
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
        selStr: String(s.sel === r.id),
        pick: () => this.setState({ sel: r.id }),
      })),
    }))
    const m = s.sel ? todas.find((x) => x.id === s.sel) : null
    const sel = m
      ? {
          ...m,
          title: m.title,
          isUncl: m.estado === 'sin_clasificar',
          isOpen: m.conItem && m.estado !== 'sin_clasificar',
          isQ: false,
          isPend: m.estado === 'pendiente_confirmar',
          isDone: m.estado === 'confirmado' && !m.conItem,
          why: m.conItem ? 'Tiene un ítem de trabajo asociado en la cola.' : m.why,
        }
      : null
    /* flujo de caja: el puente persistido del alcance (firma o familia), una sección por moneda */
    const vf = vistaFlujo({ mes: D.MES, familiaId: s.cli === 'all' ? TODOS : s.cli, cuentaId: s.cta === 'all' ? TODAS : s.cta })
    const fl = {
      title: vf.titulo,
      rows: vf.bloques.flatMap((b) => [{ label: b.titulo, v: '', left: '0', width: '0', cls: 'total' }, ...b.filas]),
      note: vf.sinDato || (vf.bloques[0] ? vf.bloques[0].nota : ''),
      prox: proximos30(),
    }
    /* histórico: todos los movimientos, con filtros, orden y páginas */
    const hp = s.hp
    const h = vistaHistorico(hp)
    const setH = (patch) => this.setState({ hp: Object.assign({}, hp, patch) })
    const ht = {
      title: h.titulo,
      sub: h.sub,
      hasClear: h.hayFiltros,
      clear: () => this.setState({ hp: Object.assign({}, PARAMS_HIST, { orden: hp.orden, dir: hp.dir, tamano: hp.tamano }) }),
      exp: aviso,
      hasDates: true,
      from: hp.desde || h.min,
      to: hp.hasta || h.max,
      min: h.min,
      max: h.max,
      onFrom: (e) => setH({ desde: e.target.value, pagina: 1 }),
      onTo: (e) => setH({ hasta: e.target.value, pagina: 1 }),
      sels: h.selectores.map((x) => ({
        label: x.label,
        on: (e) => setH(x.clave === 'familia' ? { familia: e.target.value, cuenta: TODAS, pagina: 1 } : { [x.clave]: e.target.value, pagina: 1 }),
        opts: x.opciones.map((o) => ({ v: o.v, n: o.n, sel: o.v === x.valor })),
      })),
      hasQ: true,
      q: hp.q,
      qph: 'Instrumento, ISIN, cuenta o cliente',
      onQ: (e) => setH({ q: e.target.value, pagina: 1 }),
      count: h.conteo,
      order: h.orden,
      cols: h.columnas.map((c) => ({
        cls: c.cls,
        aria: c.aria,
        title: c.title,
        label: c.label,
        ar: c.flecha,
        sort: () => setH(hp.orden === c.k ? { dir: hp.dir === 'desc' ? 'asc' : 'desc', pagina: 1 } : { orden: c.k, dir: 'desc', pagina: 1 }),
      })),
      rows: h.filas.map((r) => ({ cls: '', c: r.map((c) => ({ cls: c.cls, isChip: !!c.chip, chip: c.chip, isTxt: !c.chip, t: c.t, hasS: !!c.s, s: c.s })) })),
      empty: h.vacio,
      onSize: (e) => setH({ tamano: Number(e.target.value), pagina: 1 }),
      sizes: [25, 50, 100].map((v) => ({ v, n: String(v), sel: v === hp.tamano })),
      pageTxt: h.paginaTxt,
      pgOf: h.paginaDe,
      noPrev: h.sinAnterior,
      noNext: h.sinSiguiente,
      first: () => setH({ pagina: 1 }),
      prev: () => setH({ pagina: Math.max(1, hp.pagina - 1) }),
      next: () => setH({ pagina: Math.min(h.paginas, hp.pagina + 1) }),
      last: () => setH({ pagina: h.paginas }),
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
      notHist: s.view !== 'hist',
      sinVista: '',
      isLista: lista,
      isFlujo: s.view === 'flujo',
      isHist: s.view === 'hist',
      ht,
      fl,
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
      tBig: { t: `${nOf('big')} sobre el umbral`, s: 'firma conjunta desde ' + D.UMBRAL_TEXTO },
      umbralTxt: D.UMBRAL_TEXTO,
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
      rangeShort: vf.rango,
    }
  }
}

export default Component
