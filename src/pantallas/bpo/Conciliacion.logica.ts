// @ts-nocheck
// Mecánica de la pantalla (filtros, selección, panel, libro de exportación). Las cifras salen de ./Conciliacion.datos
// y ./Conciliacion.posiciones (Quillay Patrimonial).
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import { DATOS } from '@/varenne/lectura'
import { fecha } from '@/varenne/formato'
import * as D from './Conciliacion.datos'
import * as P from './Conciliacion.posiciones'

const ddmm = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7)

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { rs: 'all', cli: 'all', cus: 'all', chkc: {}, ln: null }
  }

  /* libro «Flujo completo» de la conciliación: todo el corte, sin los filtros de pantalla */
  book(todas, ctl) {
    return {
      info: () => ({
        names: [
          'Resumen',
          'Posiciones cuadradas',
          'Posiciones justificadas',
          'Diferencias y glosas',
          'Contexto',
        ],
        note: 'todo el corte, sin filtros',
      }),
      build: () => {
        const PC = [
          'Cliente',
          'Custodio',
          'Portafolio y cuenta',
          'Activo',
          'Nombre del activo',
          'Moneda',
        ]
          .map((name) => ({ name }))
          .concat(
            [
              'Cantidad custodio',
              'Cantidad varenne',
              'Delta cantidad',
              'Precio custodio',
              'Precio varenne',
              'Delta precio',
              'Valor de mercado custodio',
              'Valor de mercado varenne',
              'Delta monetario',
            ].map((name) => ({ name, num: true })),
            [{ name: 'Regla aplicada' }],
          )
        const prow = (l) => [
          l.cli,
          l.cus,
          l.port,
          l.asset,
          l.name,
          l.ccy,
          l.qC,
          l.qV,
          l.dq,
          l.pC,
          l.pV,
          l.dp,
          l.mC,
          l.mV,
          l.dm,
          l.rule,
        ]
        const cuad = todas.filter((l) => l.res === 'C')
        const just = todas.filter((l) => l.res === 'J')
        return {
          file: 'varenne-conciliacion-' + DATOS.firma.corte,
          sheets: [
            {
              name: 'Resumen',
              cols: [
                { name: 'Control' },
                { name: 'Detalle' },
                { name: 'Estado' },
                { name: 'Observación' },
              ],
              rows: ctl.map((c) => [c.name, c.cli, c.lbl, c.why]),
            },
            {
              name: 'Posiciones cuadradas',
              cols: PC.concat([{ name: 'Observación' }]),
              rows: cuad.map((l) => prow(l).concat([l.gType])),
            },
            {
              name: 'Posiciones justificadas',
              cols: PC.concat([{ name: 'Glosa' }]),
              rows: just.map((l) => prow(l).concat([l.gType + '. ' + l.gSub])),
            },
            {
              name: 'Diferencias y glosas',
              cols: [
                { name: 'Cliente' },
                { name: 'Custodio' },
                { name: 'Activo' },
                { name: 'Moneda' },
                { name: 'Código' },
                { name: 'Glosa' },
                { name: 'Detalle de la glosa' },
                { name: 'Regla técnica candidata' },
                { name: 'Delta monetario', num: true },
              ],
              rows: just.map((l) => [
                l.cli,
                l.cus,
                l.asset,
                l.ccy,
                l.code,
                l.gType,
                l.gSub,
                P.CANDIDATAS[l.code] || 'por confirmar',
                l.dm,
              ]),
            },
            {
              name: 'Contexto',
              cols: [{ name: 'Dato' }, { name: 'Valor' }],
              rows: [
                ['Fecha de posición', fecha(DATOS.firma.corte)],
                ['Corrida', DATOS.snapshot.runId],
                ['Snapshot', DATOS.snapshot.id],
                ['Alcance', 'Conciliación completa del corte, sin los filtros de pantalla'],
                ['Convención', 'Delta = custodio − varenne'],
                ['Orden', 'Las posiciones justificadas van primero en pantalla'],
              ],
            },
          ],
        }
      },
    }
  }

  renderVals() {
    const s = this.state
    const self = this
    const todas = P.lineas()
    const scoped = todas.filter(
      (l) => (s.cli === 'all' || l.cliId === s.cli) && (s.cus === 'all' || l.cusId === s.cus),
    )
    const cn = {
      all: scoped.length,
      J: scoped.filter((l) => l.res === 'J').length,
      C: scoped.filter((l) => l.res === 'C').length,
    }
    const shown = scoped.filter((l) => s.rs === 'all' || l.res === s.rs)
    const lines = shown.map((l) => ({
      ...l,
      resCls: l.res === 'J' ? 'c-stale' : 'c-ok',
      resLbl: l.res === 'J' ? 'Justificado' : 'Cuadrado',
      dqCls: l.dq.startsWith('−') ? 'neg' : '',
      dpCls: l.dp.startsWith('−') ? 'neg' : '',
      dmCls: l.dm.startsWith('−') ? 'neg' : '',
      chkStr: String(!!s.chkc[l.id]),
      toggle: () => {
        const c = Object.assign({}, self.state.chkc)
        c[l.id] = !c[l.id]
        self.setState({ chkc: c })
      },
      open: () => self.setState({ ln: l.id }),
    }))
    const nSel = lines.filter((r) => r.chkStr === 'true').length
    const allVis = lines.length > 0 && nSel === lines.length
    const goTable = () =>
      setTimeout(() => {
        const e = document.querySelector('[data-vk-w="cn-t"]')
        if (e) e.scrollIntoView({ block: 'start', behavior: 'smooth' })
      }, 60)
    const ctlRaw = D.controles()
    const ctl = ctlRaw
      .filter((c) => (c.cuentaDiaId === null ? s.cus === 'all' || c.custodioId === s.cus : true))
      .map((c) => ({
        name: c.name,
        cli: c.cli,
        asofTxt: '',
        why: c.why,
        lbl: c.lbl,
        cls: c.cls,
        canView: true,
        viewLbl: c.cuentaDiaId ? 'Ver diferencia' : 'Ver posiciones',
        view: c.cuentaDiaId
          ? () => self.setState({ ln: 'inc|' + c.cuentaDiaId })
          : () => {
              self.setState({ cus: c.custodioId, cli: 'all', rs: 'all' })
              goTable()
            },
      }))
    const T = D.titular()
    let ln = null
    if (s.ln && String(s.ln).indexOf('inc|') === 0) ln = D.detalle(String(s.ln).slice(4))
    else if (s.ln) ln = P.detalleLinea(s.ln)
    const sel = (v, cur) => (v === cur ? 'true' : undefined)
    const ev = (e) => (e && e.target ? e.target.value : e)
    const snap = DATOS.snapshot
    const vacio = []
    if (typeof window !== 'undefined') {
      window.__vkBooks = window.__vkBooks || {}
      window.__vkBooks['cn-t'] = this.book(todas, ctlRaw)
    }
    return {
      meta:
        'Corte ' +
        fecha(DATOS.firma.corte) +
        ' · hora de Santiago · cómo cuadra cada posición contra el custodio y qué impide cerrar',
      live: { cls: 'wait', txt: 'Corrida ' + snap.runId + ' · preliminar, no aprobada' },
      sum: T.sum,
      sumSub: T.sub,
      hasFilters: false,
      isFlow: false,
      isCon: true,
      ctl,
      noCtl: ctl.length === 0,
      hasLines: todas.length > 0,
      lines,
      noLines: lines.length === 0,
      tblSub:
        shown.length +
        ' de ' +
        todas.length +
        ' posiciones · al ' +
        ddmm(DATOS.firma.corte) +
        ' · primero las justificadas' +
        (nSel ? ' · ' + nSel + (nSel === 1 ? ' seleccionada' : ' seleccionadas') : ''),
      cn,
      rsAll: String(s.rs === 'all'),
      rsJ: String(s.rs === 'J'),
      rsC: String(s.rs === 'C'),
      rsSetAll: () => this.setState({ rs: 'all' }),
      rsSetJ: () => this.setState({ rs: 'J' }),
      rsSetC: () => this.setState({ rs: 'C' }),
      cliOpts: [{ v: 'all', l: 'Cliente: todos', sel: sel('all', s.cli) }].concat(
        D.opcionesFamilia().map((f) => ({ v: f.id, l: f.nombre, sel: sel(f.id, s.cli) })),
      ),
      cusOpts: [{ v: 'all', l: 'Custodio: todos', sel: sel('all', s.cus) }].concat(
        D.opcionesCustodio().map((c) => ({ v: c.id, l: c.nombre, sel: sel(c.id, s.cus) })),
      ),
      cliVal: s.cli,
      cusVal: s.cus,
      onCli: (e) => this.setState({ cli: ev(e) }),
      onCus: (e) => this.setState({ cus: ev(e) }),
      clearF: () => this.setState({ cli: 'all', cus: 'all', rs: 'all' }),
      allChk: allVis ? 'true' : nSel ? 'mixed' : 'false',
      toggleAll: () => {
        const c = Object.assign({}, self.state.chkc)
        if (allVis) lines.forEach((r) => delete c[r.id])
        else lines.forEach((r) => (c[r.id] = true))
        self.setState({ chkc: c })
      },
      hasLn: !!ln,
      ln: ln || {},
      hasAskV: !!(ln && ln.hasAsk),
      askV: () => avisarAccion(),
      closeLn: () => this.setState({ ln: null }),
      // modo de recepción de archivos: vive en /bpo/flujo; aquí no se usa
      hasSel: false,
      d: null,
      cnt: { all: 0, prob: 0, wait: 0, ok: 0 },
      sf: {},
      expected: false,
      noExpected: false,
      rows: vacio,
      noRows: false,
      hours: vacio,
      hoursAll: vacio,
      showNow: false,
      vRec: true,
      vEx: false,
      vRecB: true,
      vExB: false,
      goRec: () => {},
      goEx: () => {},
      prevDay: () => {},
      nextDay: () => {},
      prevOff: true,
      nextOff: true,
      dayShort: fecha(DATOS.firma.corte),
      heroSub: '',
      stateHead: '',
      nowX: '0',
      nowT: '',
      emptyT: '',
      emptyD: '',
      lastBd: () => {},
      sfAll: () => {},
      sfProb: () => {},
      sfWait: () => {},
      sfOk: () => {},
      close: () => this.setState({ ln: null }),
    }
  }
}

export default Component
