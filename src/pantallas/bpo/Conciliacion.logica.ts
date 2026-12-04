// @ts-nocheck
// Mecánica de la pantalla (filtros, selección, panel). Las cifras salen de ./Conciliacion.datos (Quillay Patrimonial).
import { DCLogic } from '@/comp/dc'
import { DATOS } from '@/varenne/lectura'
import { fecha } from '@/varenne/formato'
import * as D from './Conciliacion.datos'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { rs: 'all', cli: 'all', cus: 'all', chk: {}, ln: null }
  }

  renderVals() {
    const s = this.state
    const todas = D.filas()
    const pasa = (r) => (s.cli === 'all' || r.cliId === s.cli) && (s.cus === 'all' || r.cusId === s.cus)
    const base = todas.filter(pasa)
    /* mismos grupos que conteoCuadre(): Cuadran = sin ajuste + con ajuste; Por revisar = no cuadran + sin evaluar */
    const cuenta = (g) => base.filter((r) => g.includes(r.grupo)).length
    const grupos = { all: ['sin', 'toque', 'ok'], J: ['sin'], C: ['ok', 'toque'], A: ['toque'] }
    const visibles = base.filter((r) => grupos[s.rs].includes(r.grupo))
    const nSel = visibles.filter((r) => s.chk[r.id]).length
    const lines = visibles.map((r) => ({
      ...r,
      dmCls: r.dmNeg ? 'neg' : '',
      chkStr: s.chk[r.id] ? 'true' : 'false',
      toggle: () => this.setState({ chk: Object.assign({}, s.chk, { [r.id]: !s.chk[r.id] }) }),
      open: () => this.setState({ ln: r.id }),
    }))
    const ctl = D.controles()
      .filter((c) => c.cuentaDiaId === null || todas.some((r) => r.id === c.cuentaDiaId && pasa(r)))
      .map((c) => ({
        ...c,
        asofTxt: '',
        canView: c.cuentaDiaId !== null,
        viewLbl: 'Ver la cuenta',
        view: () => this.setState({ ln: c.cuentaDiaId }),
      }))
    const T = D.titular()
    const det = s.ln ? D.detalle(s.ln) : null
    const fila = s.ln ? todas.find((r) => r.id === s.ln) : null
    const sel = (v, cur) => (v === cur ? 'true' : undefined)
    const ev = (e) => (e && e.target ? e.target.value : e)
    const snap = DATOS.snapshot
    const vacio = []
    return {
      meta: 'Corte ' + fecha(DATOS.firma.corte) + ' · hora de Santiago · cómo cuadra cada cuenta contra el custodio y qué impide cerrar · dato de ejemplo',
      live: { cls: 'wait', txt: 'Corrida ' + snap.runId + ' · preliminar, no aprobada' },
      sum: T.sum,
      sumSub: T.sub,
      hasFilters: false,
      isFlow: false,
      isCon: true,
      ctl,
      noCtl: ctl.length === 0,
      hasLines: true,
      lines,
      noLines: lines.length === 0,
      tblSub: lines.length + ' de ' + todas.length + ' cuentas · primero las que no cuadran · corte ' + fecha(DATOS.firma.corte) + (nSel ? ' · ' + nSel + ' seleccionadas' : ''),
      cn: { all: base.length, J: cuenta(grupos.J), C: cuenta(grupos.C), A: cuenta(grupos.A) },
      rsAll: s.rs === 'all',
      rsJ: s.rs === 'J',
      rsC: s.rs === 'C',
      rsA: s.rs === 'A',
      rsSetAll: () => this.setState({ rs: 'all' }),
      rsSetJ: () => this.setState({ rs: 'J' }),
      rsSetC: () => this.setState({ rs: 'C' }),
      rsSetA: () => this.setState({ rs: 'A' }),
      cliOpts: [{ v: 'all', l: 'Cliente: todos', sel: sel('all', s.cli) }].concat(D.opcionesFamilia().map((f) => ({ v: f.id, l: f.nombre, sel: sel(f.id, s.cli) }))),
      cusOpts: [{ v: 'all', l: 'Custodio: todos', sel: sel('all', s.cus) }].concat(D.opcionesCustodio().map((c) => ({ v: c.id, l: c.nombre, sel: sel(c.id, s.cus) }))),
      onCli: (e) => this.setState({ cli: ev(e) }),
      onCus: (e) => this.setState({ cus: ev(e) }),
      clearF: () => this.setState({ cli: 'all', cus: 'all', rs: 'all' }),
      allChk: visibles.length && nSel === visibles.length ? 'true' : nSel ? 'mixed' : 'false',
      toggleAll: () => {
        const todo = nSel === visibles.length
        const c2 = Object.assign({}, s.chk)
        visibles.forEach((r) => {
          c2[r.id] = !todo
        })
        this.setState({ chk: c2 })
      },
      hasLn: !!det,
      ln: det ? { ...det, hasCode: true, hasExpl: !!det.expl, hasRuleNote: false, ruleNote: '', hasNote: !!det.note, noMov: det.mov.length === 0, noMovMsg: 'Sin movimientos de la cuenta en el período.', noPx: det.px.length === 0, noPxMsg: 'La cuenta-día no tiene precios retenidos.', noFiles: det.files.length === 0, noRep: false, noRepMsg: '' } : null,
      closeLn: () => this.setState({ ln: null }),
      hasAskV: false,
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
