// @ts-nocheck
// Mecánica de la pantalla (filtros, selección, panel, pregunta a la firma, libro de exportación). Multi-cliente: las
// cifras salen de ./Conciliacion.datos y ./Conciliacion.posiciones sobre las firmas visibles (selector «Cliente»).
// Filtros desde la URL: ?cliente=ORG-EJ-02&familia=F03&cuenta=CTA-012 (lo que manda «Abrir en Conciliación» del
// Monitor). Si la cuenta no cuadra, se abre su diferencia. Los filtros se reflejan en la URL al cambiarlos.
import { DCLogic } from '@/comp/dc'
import { fecha } from '@/varenne/formato'
import { claveGlobal, leerClaveGlobal } from '@/datos/firmas'
import { ctxsBpo } from '@/datos/bpo-contexto'
import { HEAD_ID } from '@/datos/vistas-bpo'
import * as D from './Conciliacion.datos'
import * as P from './Conciliacion.posiciones'
import { PREGUNTAS_CONCILIACION, filtrosDeUrl, urlDeFiltros } from './Conciliacion.filtros'

const ddmm = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7)
const MIN_PREGUNTA = 15

class Component extends DCLogic {
  constructor(props) {
    super(props)
    const f = filtrosDeUrl(props && props.busqueda)
    this.state = { rs: 'all', cli: f.familia || 'all', cus: 'all', cta: f.cuenta || 'all', chkc: {}, ln: null, askOpen: false, askTxt: '', askErr: '', abrirCuenta: f.cuenta || null }
  }

  /* refleja los filtros en la URL (sin recargar) para que el enlace se pueda compartir */
  filtrar(cambio) {
    this.setState(cambio, () => {
      if (typeof window === 'undefined') return
      const s = this.state
      const url = urlDeFiltros(window.location.pathname, this.props.elegido, s.cli, s.cta)
      window.history.replaceState(window.history.state, '', url)
    })
  }

  guardarPregunta(ln, clave) {
    const txt = (this.state.askTxt || '').trim()
    if (txt.length < MIN_PREGUNTA) return this.setState({ askErr: 'Escribe la pregunta para la firma (al menos ' + MIN_PREGUNTA + ' caracteres).' })
    PREGUNTAS_CONCILIACION.hacer(clave, { texto: txt, personaId: HEAD_ID, en: Date.now() }, 'Pregunta preparada para ' + ln.firma, { detalle: ln.title + ' · queda en borrador junto a la diferencia.' })
    this.setState({ askOpen: false, askTxt: '', askErr: '' })
  }

  /* libro «Flujo completo» de la conciliación: todo el corte de las firmas visibles, sin los filtros de pantalla */
  book(todas, ctl, xs) {
    const corte = xs[0] ? xs[0].corte : ''
    return {
      info: () => ({
        names: ['Resumen', 'Posiciones cuadradas', 'Posiciones justificadas', 'Diferencias y glosas', 'Contexto'],
        note: 'todo el corte, sin filtros',
      }),
      build: () => {
        const PC = ['Cliente', 'Custodio', 'Portafolio y cuenta', 'Activo', 'Nombre del activo', 'Moneda']
          .map((name) => ({ name }))
          .concat(
            ['Cantidad custodio', 'Cantidad varenne', 'Delta cantidad', 'Precio custodio', 'Precio varenne', 'Delta precio', 'Valor de mercado custodio', 'Valor de mercado varenne', 'Delta monetario'].map((name) => ({ name, num: true })),
            [{ name: 'Regla aplicada' }],
          )
        const prow = (l) => [l.cli, l.cus, l.port, l.asset, l.name, l.ccy, l.qC, l.qV, l.dq, l.pC, l.pV, l.dp, l.mC, l.mV, l.dm, l.rule]
        const cuad = todas.filter((l) => l.res === 'C')
        const just = todas.filter((l) => l.res === 'J')
        return {
          file: 'varenne-conciliacion-' + corte,
          sheets: [
            { name: 'Resumen', cols: [{ name: 'Control' }, { name: 'Detalle' }, { name: 'Estado' }, { name: 'Observación' }], rows: ctl.map((c) => [c.name, c.cli, c.lbl, c.why]) },
            { name: 'Posiciones cuadradas', cols: PC.concat([{ name: 'Observación' }]), rows: cuad.map((l) => prow(l).concat([l.gType])) },
            { name: 'Posiciones justificadas', cols: PC.concat([{ name: 'Glosa' }]), rows: just.map((l) => prow(l).concat([l.gType + '. ' + l.gSub])) },
            {
              name: 'Diferencias y glosas',
              cols: [{ name: 'Cliente' }, { name: 'Custodio' }, { name: 'Activo' }, { name: 'Moneda' }, { name: 'Código' }, { name: 'Glosa' }, { name: 'Detalle de la glosa' }, { name: 'Regla técnica candidata' }, { name: 'Delta monetario', num: true }],
              rows: just.map((l) => [l.cli, l.cus, l.asset, l.ccy, l.code, l.gType, l.gSub, P.CANDIDATAS[l.code] || 'por confirmar', l.dm]),
            },
            {
              name: 'Contexto',
              cols: [{ name: 'Dato' }, { name: 'Valor' }],
              rows: [
                ['Clientes del BPO', xs.map((x) => x.firma.nombre).join(', ')],
                ['Fecha de posición', fecha(corte)],
                ['Corridas', xs.map((x) => x.firma.corto + ' ' + x.d.snapshot.runId).join(' · ')],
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
    const props = this.props || {}
    const xs = ctxsBpo(props.firmas || [])
    const preguntas = props.preguntas || {}
    const varias = xs.length > 1
    /* filtros que no son de las firmas visibles no aplican (p. ej. al cambiar de cliente) */
    const deVisibles = (k) => {
      if (k === 'all') return 'all'
      const g = leerClaveGlobal(k)
      return g && xs.some((x) => x.firmaId === g.firmaId) ? k : 'all'
    }
    const cli = deVisibles(s.cli)
    const cta = deVisibles(s.cta)
    const todas = P.lineas(xs)
    const scoped = todas.filter((l) => (cli === 'all' || l.cliId === cli) && (s.cus === 'all' || l.cusId === s.cus) && (cta === 'all' || claveGlobal(l.firmaId, l.cuentaId) === cta))
    const cn = { all: scoped.length, J: scoped.filter((l) => l.res === 'J').length, C: scoped.filter((l) => l.res === 'C').length }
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
      open: () => self.setState({ ln: l.id, askOpen: false }),
    }))
    const nSel = lines.filter((r) => r.chkStr === 'true').length
    const allVis = lines.length > 0 && nSel === lines.length
    const goTable = () =>
      setTimeout(() => {
        const e = document.querySelector('[data-vk-w="cn-t"]')
        if (e) e.scrollIntoView({ block: 'start', behavior: 'smooth' })
      }, 60)
    const ctlRaw = D.controles(xs)
    /* la cuenta pedida por URL que no cuadra: se abre su diferencia una vez */
    const auto = s.abrirCuenta && !s.ln ? ctlRaw.find((y) => y.clave && claveGlobal(y.firmaId, y.cuentaId) === s.abrirCuenta) : null
    const lnSel = s.ln || (auto ? 'inc|' + auto.clave : null)
    const ctl = ctlRaw
      .filter((c) => (c.cuentaDiaId === null ? s.cus === 'all' || c.custodioId === s.cus : (cli === 'all' || c.familia === cli) && (cta === 'all' || claveGlobal(c.firmaId, c.cuentaId) === cta) && (s.cus === 'all' || c.custodioId === s.cus)))
      .map((c) => {
        const q = c.clave ? preguntas[c.clave] : null
        return {
          name: c.name,
          cli: c.cli,
          asofTxt: q ? ' · pregunta preparada para la firma' : '',
          why: c.why,
          lbl: c.lbl,
          cls: c.cls,
          canView: true,
          viewLbl: c.cuentaDiaId ? 'Ver diferencia' : 'Ver posiciones',
          view: c.cuentaDiaId
            ? () => self.setState({ ln: 'inc|' + c.clave, askOpen: false })
            : () => {
                self.filtrar({ cus: c.custodioId, cli: 'all', cta: 'all', rs: 'all' })
                goTable()
              },
        }
      })
    const T = D.titular(xs)
    let ln = null
    let lnClave = null
    if (lnSel && String(lnSel).indexOf('inc|') === 0) {
      lnClave = String(lnSel).slice(4)
      ln = D.detalle(lnClave)
    } else if (lnSel) ln = P.detalleLinea(lnSel)
    const sel = (v, cur) => (v === cur ? 'true' : undefined)
    const ev = (e) => (e && e.target ? e.target.value : e)
    const corte = xs[0] ? xs[0].corte : ''
    const vacio = []
    if (typeof window !== 'undefined') {
      window.__vkBooks = window.__vkBooks || {}
      window.__vkBooks['cn-t'] = this.book(todas, ctlRaw, xs)
    }
    const q = lnClave ? preguntas[lnClave] : null
    const ctaNom = cta === 'all' ? '' : (D.opcionesCuenta(xs, null).find((o) => o.id === cta) || {}).nombre || ''
    const famNom = cli === 'all' ? '' : D.opcionesFamilia(xs).flatMap((g) => g.familias).find((f) => f.id === cli)?.nombre || ''
    return {
      meta: 'Corte ' + fecha(corte) + ' · hora de Santiago · ' + (varias ? n(xs.length) + ' clientes del BPO · ' : (xs[0] ? xs[0].firma.nombre + ' · ' : '')) + 'cómo cuadra cada posición contra el custodio y qué impide cerrar',
      live: { cls: 'wait', txt: varias ? 'Corridas del ' + fecha(corte) + ' · preliminares, no aprobadas' : 'Corrida ' + (xs[0] ? xs[0].d.snapshot.runId : '') + ' · preliminar, no aprobada' },
      sum: T.sum,
      sumSub: T.sub,
      varias,
      bosque: D.resumenPorFirma(xs).map((f) => ({ ...f, pick: () => props.elegirCliente && props.elegirCliente(f.id) })),
      hasFilters: false,
      isFlow: false,
      isCon: true,
      ctl,
      noCtl: ctl.length === 0,
      hasLines: todas.length > 0,
      lines,
      noLines: lines.length === 0,
      tblSub: shown.length + ' de ' + todas.length + ' posiciones · al ' + ddmm(corte) + ' · primero las justificadas' + (nSel ? ' · ' + nSel + (nSel === 1 ? ' seleccionada' : ' seleccionadas') : ''),
      cn,
      rsAll: String(s.rs === 'all'),
      rsJ: String(s.rs === 'J'),
      rsC: String(s.rs === 'C'),
      rsSetAll: () => this.setState({ rs: 'all' }),
      rsSetJ: () => this.setState({ rs: 'J' }),
      rsSetC: () => this.setState({ rs: 'C' }),
      famGroups: D.opcionesFamilia(xs),
      cliOpts: [{ v: 'all', l: 'Familia: todas', sel: sel('all', cli) }],
      cusOpts: [{ v: 'all', l: 'Custodio: todos', sel: sel('all', s.cus) }].concat(D.opcionesCustodio(xs).map((c) => ({ v: c.id, l: c.nombre, sel: sel(c.id, s.cus) }))),
      ctaOpts: [{ v: 'all', l: 'Cuenta: todas' }].concat(D.opcionesCuenta(xs, cli === 'all' ? null : cli).map((c) => ({ v: c.id, l: c.nombre }))),
      cliVal: cli,
      cusVal: s.cus,
      ctaVal: cta,
      hasCta: cta !== 'all',
      ctaNom,
      hasFam: cli !== 'all',
      famNom,
      onCli: (e) => this.filtrar({ cli: ev(e), cta: 'all' }),
      onCus: (e) => this.setState({ cus: ev(e) }),
      onCta: (e) => this.filtrar({ cta: ev(e) }),
      quitarCta: () => this.filtrar({ cta: 'all' }),
      quitarFam: () => this.filtrar({ cli: 'all', cta: 'all' }),
      clearF: () => this.filtrar({ cli: 'all', cus: 'all', cta: 'all', rs: 'all' }),
      allChk: allVis ? 'true' : nSel ? 'mixed' : 'false',
      toggleAll: () => {
        const c = Object.assign({}, self.state.chkc)
        if (allVis) lines.forEach((r) => delete c[r.id])
        else lines.forEach((r) => (c[r.id] = true))
        self.setState({ chkc: c })
      },
      hasLn: !!ln,
      ln: ln || {},
      hasAskV: !!(ln && ln.hasAsk) && !q,
      askV: () => this.setState({ askOpen: !s.askOpen, askErr: '', askTxt: s.askTxt || (ln ? 'Sobre ' + ln.title + ': ¿pueden confirmar el saldo de caja informado por el custodio al ' + ddmm(corte) + ' y enviarnos el respaldo del movimiento que falta?' : '') }),
      askLbl: s.askOpen ? 'Cerrar la pregunta' : 'Preparar una pregunta al cliente',
      ask: {
        open: !!s.askOpen && !q,
        txt: s.askTxt || '',
        setTxt: (e) => this.setState({ askTxt: ev(e), askErr: '' }),
        err: s.askErr || '',
        save: () => this.guardarPregunta(ln, lnClave),
        hecha: !!q,
        texto: q ? q.texto : '',
        en: q ? q.en : 0,
        retirar: () => PREGUNTAS_CONCILIACION.hacer(lnClave, undefined, 'Pregunta retirada', { detalle: ln ? ln.title : '' }),
      },
      closeLn: () => this.setState({ ln: null, askOpen: false, abrirCuenta: null }),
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
      dayShort: fecha(corte),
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
      close: () => this.setState({ ln: null, abrirCuenta: null }),
    }
  }
}
const n = (x) => String(x)

export default Component
