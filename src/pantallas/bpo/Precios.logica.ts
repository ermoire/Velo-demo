// @ts-nocheck
// Mecánica de la pantalla (vistas, filtros, selección, panel). Las cifras salen de ./Precios.datos (Quillay Patrimonial).
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import * as D from './Precios.datos'

const VACIO = () => {}

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { view: 'mine', filter: 'todos', type: 'all', pills: true, chk: {}, drw: null, full: false }
  }

  renderVals() {
    const s = this.state
    const aviso = () => avisarAccion()
    const todas = D.filas()
    const delTipo = todas.filter((f) => s.type === 'all' || f.clase === s.type)
    const visibles = delTipo.filter((f) => s.filter === 'todos' || f.grupo === s.filter)
    const marcadas = visibles.filter((f) => s.chk[f.id])
    const nSel = todas.filter((f) => s.chk[f.id]).length
    const allVis = visibles.length > 0 && marcadas.length === visibles.length
    const pick = (k) => () => this.setState({ filter: s.filter === k ? 'todos' : k })
    const pillDef = [
      ['ok', 'ok', 'con precio al día', 'precio vigente al corte, dentro de la política'],
      ['desf', 'stale', 'con precio desfasado o arrastrado', 'más viejo que lo que permite la política de su clase'],
      ['dif', 'dif', 'incoherentes o sin testigo', 'el precio difiere de lo esperado o lo informa una sola fuente'],
      ['sin', 'pend', 'sin precio', 'no hay ningún precio al corte'],
    ]
    const pillList = pillDef.map(([k, sq, t, sub]) => ({
      sq,
      t: `${D.conteo(k)} ${t}`,
      s: sub,
      onStr: String(s.filter === k),
      pick: pick(k),
    }))
    const types = [{ clase: 'all', nombre: 'Todos', n: todas.length }, ...D.tiposDeClase()].map((t) => ({
      name: t.nombre,
      n: t.n,
      onStr: String(s.type === t.clase),
      pick: () => this.setState({ type: t.clase }),
    }))
    const rows = visibles.map((f) => ({
      ...f,
      name: f.nombre,
      src: f.fuente,
      price: f.precio,
      pdate: f.fecha,
      pnote: f.nota,
      lagTxt: f.desfase,
      lagCls: f.desfaseCls,
      cart: f.cartola,
      dif: f.dif,
      var: f.varMes,
      stText: f.estado,
      stTitle: f.titulo,
      cls: f.grupo === 'desf' ? 'stale' : '',
      inPort: f.carteras,
      chkStr: String(!!s.chk[f.id]),
      toggle: () => this.setState({ chk: Object.assign({}, s.chk, { [f.id]: !s.chk[f.id] }) }),
      open: () => this.setState({ drw: f.id, full: false }),
    }))
    const fila = s.drw ? todas.find((f) => f.id === s.drw) : null
    const fi = s.drw ? D.ficha(s.drw) : null
    const drw =
      fila && fi
        ? {
            ids: fila.ids,
            chip: fila.chip,
            stText: fila.estado,
            name: fila.nombre,
            line: fi.linea,
            goAdj: aviso,
            chartTitle: fi.chartTitle,
            vw: [],
            isCh: false,
            isTb: false,
            obsTitle: fi.obsTitle,
            src: fila.fuente,
            price: fila.precio,
            others: [],
            cart: fila.cartola,
            dif: fila.dif,
            note: fi.nota,
            histTitle: fi.histTitle,
            hist: fi.hist,
          }
        : null
    const hayMine = s.view === 'mine'
    const sinVista =
      s.view === 'ins'
        ? 'Sin dato: Quillay no trae series diarias de precio, así que no hay indicadores de rezago ni de saltos.'
        : s.view === 'hist'
          ? 'Sin dato: Quillay trae un precio de cierre por mes y por instrumento (se ve en la ficha de cada instrumento), no un histórico diario.'
          : ''
    return {
      pgCls: nSel ? 'pr-bar-pad' : '',
      headline: D.titular(),
      meta: D.meta(),
      hasNote: false,
      note: '',
      v: { mine: String(s.view === 'mine'), ins: String(s.view === 'ins'), hist: String(s.view === 'hist') },
      vMine: () => this.setState({ view: 'mine' }),
      vIns: () => this.setState({ view: 'ins' }),
      vHist: () => this.setState({ view: 'hist' }),
      pills: s.pills && hayMine,
      pillsLabel: s.pills ? 'Ocultar indicadores' : 'Mostrar indicadores',
      togglePills: () => this.setState({ pills: !s.pills }),
      pillList,
      types,
      notHist: hayMine,
      lgStale: 'más viejo que lo que permite la política',
      lgNote: 'El desfase se mide en días hábiles del calendario del mercado del instrumento.',
      refTxt: D.meta().split(' · ').pop(),
      perTxt: '',
      isMineD: hayMine,
      isMineP: false,
      isIns: false,
      isHist: false,
      sinVista,
      ih: {},
      insWin: {},
      ht: {},
      rows,
      empty: hayMine && rows.length === 0,
      clearFilters: () => this.setState({ filter: 'todos', type: 'all' }),
      allChk: allVis ? 'true' : marcadas.length ? 'mixed' : 'false',
      toggleAll: () => {
        const c = Object.assign({}, s.chk)
        visibles.forEach((f) => (c[f.id] = !allVis))
        this.setState({ chk: c })
      },
      foot: `Cada instrumento muestra el precio vigente al corte, su fecha y la edad en días hábiles. «Según cartola» y «Dif.» no existen en Quillay y se ven como Sin dato. ${D.meta().split(' · ').pop()}.`,
      nSel,
      selWord: nSel === 1 ? 'seleccionado' : 'seleccionados',
      showBar: nSel > 0 && hayMine,
      clearSel: () => this.setState({ chk: {} }),
      doExport: aviso,
      openCmp: aviso,
      openTkSel: aviso,
      openTkOne: aviso,
      hasDrw: !!drw,
      drw,
      fullCls: s.full ? 'full' : '',
      toggleFull: () => this.setState({ full: !s.full }),
      closeAll: () => this.setState({ drw: null, full: false }),
      askProvider: aviso,
      cmp: false,
      cmpN: 0,
      cmpWin: '',
      cmpSub: '',
      cc: {},
      tk: false,
      tkId: '',
      tkTitle: '',
      tkBody: '',
      onTkTitle: VACIO,
      onTkBody: VACIO,
      tkScopes: [],
      tkN: 0,
      tkNoun: '',
      tkChips: [],
      tkP: { n: 'true', u: 'false' },
      tkPn: VACIO,
      tkPu: VACIO,
      tkErr: false,
      tkSend: aviso,
      hasToast: false,
      toast: '',
      toastUndo: false,
      toastLink: false,
      toastCls: '',
      undo: VACIO,
    }
  }
}

export default Component
