// @ts-nocheck
// Mecánica de la pantalla (vistas, filtros, selección, panel). Las cifras salen de ./Precios.datos (Quillay Patrimonial).
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import * as D from './Precios.datos'
import { fecha, numero } from '@/varenne/formato'
import { RESUMEN_MES } from '@/datos/precios-extra'
import {
  COLUMNAS,
  FECHA_MAX,
  FECHA_MIN,
  INSTRUMENTOS_HISTORICO,
  MONEDAS_HISTORICO,
  PARES,
  celdaHistorico,
  consultarHistorico,
} from '@/datos/vistas-precios'

const VACIO = () => {}
const TAMANOS = [25, 50, 100, 250]
const HIST0 = { serie: 'precios', desde: FECHA_MIN, hasta: FECHA_MAX, instrumento: 'all', moneda: 'all', par: 'all', q: '', orden: 'fecha', dir: 'desc' }

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { view: 'mine', filter: 'todos', type: 'all', pills: true, chk: {}, drw: null, full: false, hs: HIST0, tam: 50, pag: 1 }
  }

  /** Vista Histórico: cierres mensuales de precios y tipos de cambio (mismos registros que cliente/Precios). */
  historico() {
    const s = this.state
    const h = s.hs
    const set = (cambio) => this.setState({ hs: Object.assign({}, h, cambio), pag: 1 })
    const regs = consultarHistorico(h)
    const total = regs.length
    const paginas = Math.max(1, Math.ceil(total / s.tam))
    const pag = Math.min(s.pag, paginas)
    const i0 = (pag - 1) * s.tam
    const cols = COLUMNAS[h.serie]
    const esP = h.serie === 'precios'
    const hayFiltros = h.desde !== FECHA_MIN || h.hasta !== FECHA_MAX || h.instrumento !== 'all' || h.moneda !== 'all' || h.par !== 'all' || h.q !== ''
    const sel = (label, valor, opciones, clave) => ({
      label,
      value: valor,
      on: (e) => set({ [clave]: e.target.value }),
      opts: opciones.map((o) => ({ v: o.v, n: o.n, sel: o.v === valor })),
    })
    const activa = cols.find((c) => c.k === h.orden)
    const orden =
      h.orden === 'fecha'
        ? h.dir === 'desc'
          ? 'del más nuevo al más antiguo'
          : 'del más antiguo al más nuevo'
        : `ordenado por ${(activa?.label ?? '').toLowerCase()}${activa?.num ? (h.dir === 'desc' ? ', de mayor a menor' : ', de menor a mayor') : h.dir === 'desc' ? ', de la Z a la A' : ', de la A a la Z'}`
    return {
      title: esP ? 'Histórico de precios' : 'Histórico de tipos de cambio',
      sub: esP ? 'Precio al cierre de cada mes, en la moneda del instrumento.' : 'Dólar observado y UF al cierre de cada mes.',
      hasClear: hayFiltros,
      clear: () => this.setState({ hs: Object.assign({}, HIST0, { serie: h.serie, orden: h.orden, dir: h.dir }), pag: 1 }),
      exp: () => avisarAccion(),
      hasDates: true,
      from: h.desde,
      to: h.hasta,
      min: FECHA_MIN,
      max: FECHA_MAX,
      onFrom: (e) => set({ desde: e.target.value || FECHA_MIN }),
      onTo: (e) => set({ hasta: e.target.value || FECHA_MAX }),
      sels: [
        sel('Serie', h.serie, [{ v: 'precios', n: 'Precios' }, { v: 'cambio', n: 'Tipos de cambio' }], 'serie'),
        ...(esP
          ? [
              sel('Instrumento', h.instrumento, [{ v: 'all', n: 'Todos' }, ...INSTRUMENTOS_HISTORICO.map((i) => ({ v: i.id, n: i.nombre }))], 'instrumento'),
              sel('Moneda', h.moneda, [{ v: 'all', n: 'Todas' }, ...MONEDAS_HISTORICO.map((m) => ({ v: m, n: m }))], 'moneda'),
            ]
          : [sel('Par', h.par, [{ v: 'all', n: 'Todos' }, ...PARES.map((m) => ({ v: m, n: m }))], 'par')]),
      ],
      hasQ: true,
      q: h.q,
      qph: esP ? 'Nombre, ISIN o nemotécnico' : 'Par o fuente',
      onQ: (e) => set({ q: e.target.value }),
      count: `${numero(String(total))} ${esP ? (total === 1 ? 'precio' : 'precios') : total === 1 ? 'tipo de cambio' : 'tipos de cambio'}`,
      order: orden,
      cols: cols.map((c) => {
        const on = h.orden === c.k
        return {
          cls: `hx-c ${c.w}${c.num ? ' n' : ''}`,
          aria: on ? (h.dir === 'desc' ? 'descending' : 'ascending') : 'none',
          title: on ? 'Invertir el orden' : `Ordenar por ${c.label.toLowerCase()}`,
          sort: () =>
            on ? set({ dir: h.dir === 'desc' ? 'asc' : 'desc' }) : set({ orden: c.k, dir: c.num || c.k === 'fecha' ? 'desc' : 'asc' }),
          label: c.label,
          ar: on ? (h.dir === 'desc' ? '↓' : '↑') : '',
        }
      }),
      rows: regs.slice(i0, i0 + s.tam).map((r) => ({
        cls: '',
        c: cols.map((c) => {
          const x = celdaHistorico(r, c.k)
          return { cls: `hx-c ${c.w}${c.num ? ' n' : ''}`, isChip: false, isTxt: true, t: x.t || '—', hasS: !!x.s, s: x.s }
        }),
      })),
      empty: total === 0,
      sizes: TAMANOS.map((n) => ({ v: String(n), n: String(n), sel: n === s.tam })),
      size: String(s.tam),
      onSize: (e) => this.setState({ tam: Number(e.target.value), pag: 1 }),
      pageTxt: total === 0 ? '0 de 0' : `${numero(String(i0 + 1))}–${numero(String(Math.min(i0 + s.tam, total)))} de ${numero(String(total))}`,
      pgOf: `página ${numero(String(pag))} de ${numero(String(paginas))}`,
      noPrev: pag <= 1,
      noNext: pag >= paginas,
      first: () => this.setState({ pag: 1 }),
      prev: () => this.setState({ pag: Math.max(1, pag - 1) }),
      next: () => this.setState({ pag: Math.min(paginas, pag + 1) }),
      last: () => this.setState({ pag: paginas }),
    }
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
      iSpark: f.ins.spark,
      iVarCls: f.ins.sparkCls,
      iVar: f.varMes,
      iVol: f.ins.vol,
      iLag: f.ins.lag,
      iDays: f.ins.days,
      iDaysCls: f.ins.daysCls,
      disc: f.ins.disc,
      discSq: f.ins.discSq,
      jump: f.ins.jump,
      jumpCls: f.ins.jumpCls,
      cells: f.ins.cells,
      heatLbl: `Estado de cada día hábil del mes de ${f.nombre}`,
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
            others: fi.otras,
            cart: `${fila.cartola} (${fila.cartolaDe})`,
            dif: fila.dif,
            note: fi.nota,
            histTitle: fi.histTitle,
            hist: fi.hist,
          }
        : null
    const hayMine = s.view === 'mine'
    const esIns = s.view === 'ins'
    const esHist = s.view === 'hist'
    const ht = esHist ? this.historico() : {}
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
      pills: s.pills && !esHist,
      pillsLabel: s.pills ? 'Ocultar indicadores' : 'Mostrar indicadores',
      togglePills: () => this.setState({ pills: !s.pills }),
      pillList,
      types,
      notHist: !esHist,
      lgStale: 'más viejo que lo que permite la política',
      lgNote: 'El desfase se mide en días hábiles del calendario del mercado del instrumento.',
      refTxt: D.meta().split(' · ').pop(),
      perTxt: '',
      isMineD: hayMine,
      isMineP: false,
      isIns: esIns,
      isHist: esHist,
      sinVista: '',
      ih: {
        trend: 'Últimos 12 cierres',
        var: 'Var. mes',
        vol: 'Vol. 3 años',
        heat: `${RESUMEN_MES.dias} días hábiles`,
        heatNote: `Cada cuadro es un día hábil del mes del corte (${RESUMEN_MES.dias} días). Rezago medio de la firma: ${numero(RESUMEN_MES.rezagoMedio, 1)} d hábiles.`,
      },
      insWin: `${RESUMEN_MES.dias} días hábiles al ${fecha(FECHA_MAX)}`,
      ht,
      rows,
      empty: !esHist && rows.length === 0,
      clearFilters: () => this.setState({ filter: 'todos', type: 'all' }),
      allChk: allVis ? 'true' : marcadas.length ? 'mixed' : 'false',
      toggleAll: () => {
        const c = Object.assign({}, s.chk)
        visibles.forEach((f) => (c[f.id] = !allVis))
        this.setState({ chk: c })
      },
      foot: `Cada instrumento muestra el precio vigente al corte, su fecha y la edad en días hábiles. «Según cartola» es el precio que informa la cartola del custodio principal y «Dif.» su diferencia con el precio de la firma (informativa). ${D.meta().split(' · ').pop()}.`,
      nSel,
      selWord: nSel === 1 ? 'seleccionado' : 'seleccionados',
      showBar: nSel > 0 && !esHist,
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
