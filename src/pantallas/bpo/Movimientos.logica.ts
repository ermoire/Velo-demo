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
    this.state = { view: 'lista', per: D.MES, f: 'all', tipos: [], cli: 'all', cta: 'all', pills: true, sel: null, cls: 'aporte', hp: PARAMS_HIST }
  }

  renderVals() {
    const s = this.state
    const aviso = () => avisarAccion()
    const per = D.periodo(s.per)
    const todas = D.filas(per)
    const delAlcance = todas.filter((m) => (s.cli === 'all' || m.familiaId === s.cli) && (s.cta === 'all' || m.cuentaId === s.cta))
    const base = delAlcance.filter((m) => s.tipos.length === 0 || s.tipos.includes(m.tipoKey))
    const cuenta = {
      all: () => true,
      uncl: (m) => m.clave === 'uncl',
      q: (m) => m.clave === 'q',
      open: (m) => m.clave === 'open',
      big: (m) => m.big,
    }
    const de = (k) => delAlcance.filter(cuenta[k])
    const visibles = base.filter(cuenta[s.f])
    const set = (f) => () => this.setState({ f: s.f === f && s.view === 'lista' ? 'all' : f, view: 'lista', sel: null })
    const lista = s.view === 'lista'
    const groups = D.agrupadas(visibles).map((g) => ({
      ...g,
      net: g.net ? ` · neto ${g.net}` : '',
      rows: g.rows.map((r) => ({
        ...r,
        typeSub: r.clave === 'uncl' ? `varenne propone: ${r.proposal}` : r.typeSub,
        selStr: String(s.sel === r.id),
        pick: () => this.setState({ sel: s.sel === r.id ? null : r.id, cls: r.propTipo }),
      })),
    }))
    const m = s.sel ? D.filas(D.periodo(s.per)).find((x) => x.id === s.sel) : null
    const sel = m
      ? {
          ...m,
          isUncl: m.clave === 'uncl',
          isOpen: m.clave === 'open',
          isQ: m.clave === 'q',
          isPend: m.clave === 'pend',
          isDone: m.clave === 'done',
        }
      : null
    /* titular y fichas: cuentas y netos por moneda (suma decimal), nunca mezclando monedas */
    const n = delAlcance.length
    const phr = per.desde === per.hasta ? `el ${D.rangoTexto(per)}` : per.id === 'semana' ? `en los últimos 7 días` : `en ${per.nombre.replace('Mes del corte · ', '')}`
    const porTipo = (...t) => delAlcance.filter((x) => t.includes(x.tipoKey))
    const partes = [
      ['aportes', porTipo('aporte')],
      ['retiros', porTipo('retiro')],
      ['dividendos e intereses', porTipo('dividendo', 'cupon')],
      ['comisiones', porTipo('comision')],
    ]
    const clp = (fs) => D.netoMM(fs.filter((x) => x.moneda === 'CLP'))
    const lead = partes
      .map(([k, fs]) => [k, D.magnitudCLP(fs), clp(fs)])
      .filter((x) => x[1] > 0)
      .sort((a, b) => b[1] - a[1])[0]
    const headline =
      n === 0
        ? `No hay movimientos ${phr}.`
        : `${D.plural(n, 'movimiento', 'movimientos')} ${phr}, con un neto de ${D.netoCorto(delAlcance)}${lead ? `, ${lead[2].startsWith('+') ? 'impulsado por' : 'explicado por'} ${lead[0]} de ${lead[2]}` : ''}.`
    const clasif = delAlcance.filter((x) => x.clave !== 'uncl').length
    const meta = [
      D.plural(n, 'movimiento', 'movimientos'),
      D.rangoTexto(per),
      `${clasif} ${clasif === 1 ? 'clasificado' : 'clasificados'}`,
      D.plural(D.custodiosEn(delAlcance), 'custodio', 'custodios'),
      `corrida ${D.RUN_ID}`,
    ].join(' · ')
    const uncl = de('uncl')
    const opens = de('open')
    const pends = delAlcance.filter((x) => x.porLiquidar || x.clave === 'pend')
    const tAll = {
      t: D.plural(n, 'movimiento', 'movimientos'),
      s: n ? `En CLP: ${partes.map(([k, fs]) => `${clp(fs).replace(' MM CLP', '')} ${k}`).join(' · ')} (MM)` : `Ninguno ${phr}`,
    }
    const tUncl = {
      t: `${uncl.length} por clasificar${uncl.length ? ` · ${D.netoCorto(uncl, true)}` : ''}`,
      s: 'Se muestran aparte del flujo y de la rentabilidad del período',
    }
    const tQ = { t: `${de('q').length} en pregunta`, s: 'Con consulta abierta a la firma o al cliente' }
    const tOpen = {
      t: `${opens.length} ${opens.length === 1 ? 'no cuadra' : 'no cuadran'} con la cartola`,
      s: opens.length
        ? `Compra registrada sin su salida de caja en la cartola${pends.length ? ` · ${pends.length} liquidan después del corte` : ''}`
        : pends.length
          ? `${pends.length} liquidan después del corte`
          : 'Todo coincide con la cartola',
    }
    const tBig = { t: `${de('big').length} sobre el umbral de la firma`, s: `Más de ${D.UMBRAL_TEXTO}: firma otra persona. Es informativo.` }
    /* flujo de caja: el puente persistido del alcance (firma o familia), una sección por moneda */
    const vf = vistaFlujo({ mes: per.mes, familiaId: s.cli === 'all' ? TODOS : s.cli, cuentaId: s.cta === 'all' ? TODAS : s.cta })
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
      sizes: [25, 50, 100, 250].map((v) => ({ v, n: `${v} por página`, sel: v === hp.tamano })),
      pageTxt: h.paginaTxt,
      pgOf: h.paginaDe,
      noPrev: h.sinAnterior,
      noNext: h.sinSiguiente,
      first: () => setH({ pagina: 1 }),
      prev: () => setH({ pagina: Math.max(1, hp.pagina - 1) }),
      next: () => setH({ pagina: Math.min(h.paginas, hp.pagina + 1) }),
      last: () => setH({ pagina: h.paginas }),
    }
    const hist = s.view === 'hist'
    return {
      headline: hist ? h.titular : headline,
      meta: hist ? h.meta : meta,
      vLista: lista,
      vFlujo: s.view === 'flujo',
      vHist: hist,
      goLista: () => this.setState({ view: 'lista', sel: null }),
      goFlujo: () => this.setState({ view: 'flujo', sel: null }),
      goHist: () => this.setState({ view: 'hist', sel: null }),
      notHist: !hist,
      sinVista: '',
      isLista: lista,
      isFlujo: s.view === 'flujo',
      isHist: hist,
      ht,
      fl,
      pers: D.PERIODOS.map((p) => ({ v: p.id, name: p.nombre, sel: p.id === per.id })),
      onPer: (e) => this.setState({ per: e.target.value, sel: null }),
      clients: [{ v: 'all', name: 'Cliente: todos', sel: s.cli === 'all' }, ...D.opcionesFamilia().map((o) => ({ ...o, sel: s.cli === o.v }))],
      accts: [{ v: 'all', name: 'Cuenta: todas', sel: s.cta === 'all' }, ...D.opcionesCuenta(s.cli).map((o) => ({ ...o, sel: s.cta === o.v }))],
      onClient: (e) => this.setState({ cli: e.target.value, cta: 'all', sel: null }),
      onAcct: (e) => this.setState({ cta: e.target.value, sel: null }),
      pills: !hist && s.pills,
      pillsLabel: s.pills ? 'Ocultar indicadores' : 'Mostrar indicadores',
      togglePills: () => this.setState({ pills: !s.pills }),
      f: { all: s.f === 'all', uncl: s.f === 'uncl', q: s.f === 'q', open: s.f === 'open', big: s.f === 'big' },
      fAll: () => this.setState({ f: 'all', view: 'lista', sel: null }),
      fUncl: set('uncl'),
      fQ: set('q'),
      fOpen: set('open'),
      fBig: set('big'),
      tAll,
      tUncl,
      tQ,
      tOpen,
      tBig,
      umbralTxt: D.UMBRAL_TEXTO,
      typesAll: () => this.setState({ tipos: [] }),
      typesAllOn: String(s.tipos.length === 0),
      types: D.tiposPresentes(todas).map((t) => ({
        name: t.nombre,
        onStr: String(s.tipos.includes(t.key)),
        toggle: () => this.setState({ tipos: s.tipos.includes(t.key) ? s.tipos.filter((x) => x !== t.key) : [...s.tipos, t.key] }),
      })),
      groups,
      empty: lista && visibles.length === 0,
      emptyMsg: delAlcance.length === 0 ? `No hay movimientos ${phr}${s.cli !== 'all' || s.cta !== 'all' ? ' para este cliente o cuenta' : ''}.` : 'Ningún movimiento coincide con estos filtros.',
      emptyClear: delAlcance.length > 0 || s.cli !== 'all' || s.cta !== 'all',
      clearFilters: () => this.setState({ f: 'all', tipos: [], cli: 'all', cta: 'all' }),
      hasSel: lista && !!sel,
      sel,
      close: () => this.setState({ sel: null }),
      clsOpts: D.opcionesRegistro().map((o) => ({ ...o, sel: o.v === s.cls })),
      onCls: (e) => this.setState({ cls: e.target.value }),
      register: aviso,
      ask: aviso,
      markPend: aviso,
      notify: aviso,
      remind: aviso,
      hasToast: false,
      toast: '',
      toastUndo: false,
      undo: () => {},
      rangeShort: per.id === per.mes ? vf.rango : `${vf.rango} · el flujo de caja se cierra por mes`,
    }
  }
}

export default Component
