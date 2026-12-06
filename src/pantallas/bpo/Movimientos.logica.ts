// @ts-nocheck
// Mecánica de la pantalla (vistas, filtros, panel, acciones). Las cifras salen de ./Movimientos.datos (las 4 firmas).
// Props (desde Movimientos.tsx): firmas visibles según el selector «Cliente», decisiones y seguimientos de la sesión,
// la hora (`ahora`) y `elegirCliente` para bajar del bosque a un cliente.
import { DCLogic } from '@/comp/dc'
import { DECISIONES_MOVIMIENTO, SEGUIMIENTOS_MOVIMIENTO, haceCuanto } from '@/comp/sesion'
import { exportarCSV } from '@/comp/exportar'
import { ANALISTA_ID } from '@/datos/vistas-bpo'
import { FIRMAS, nombreFirma } from '@/datos/firmas'
import { nombrePersona } from '@/varenne/lectura'
import { fecha } from '@/varenne/formato'
import * as D from './Movimientos.datos'

const YO = ANALISTA_ID

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { view: 'lista', per: D.MES, f: 'all', tipos: [], cli: 'all', cta: 'all', pills: true, sel: null, cls: 'aporte', hp: D.PARAMS_HIST, ask: null }
  }

  renderVals() {
    const s = this.state
    const P = this.props
    const firmas = P.firmas && P.firmas.length ? P.firmas : D.ID_FIRMAS
    const varias = firmas.length > 1
    const perimetro = (FIRMAS.find((x) => x.id === firmas[0]) || { perimetro: { singular: 'familia' } }).perimetro.singular
    const decisiones = P.decisiones || {}
    const seguimientos = P.seguimientos || {}
    const ahora = P.ahora || Date.now()
    const enFirmas = (k) => k === 'all' || firmas.includes(k.split('/')[0])
    const cli = enFirmas(s.cli) ? s.cli : 'all'
    const cta = enFirmas(s.cta) ? s.cta : 'all'
    const per = D.periodo(s.per)
    const todas = D.filas(per, firmas).map((f) => D.conDecision(f, decisiones[f.clave_], ahora))
    const delAlcance = todas.filter((m) => (cli === 'all' || m.famKey === cli) && (cta === 'all' || m.ctaKey === cta))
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
    const set = (f) => () => this.setState({ f: s.f === f && s.view === 'lista' ? 'all' : f, view: 'lista', sel: null, ask: null })
    const lista = s.view === 'lista'
    const groups = D.agrupadas(visibles).map((g) => ({
      ...g,
      net: g.net ? ` · neto ${g.net}` : '',
      rows: g.rows.map((r) => ({
        ...r,
        typeSub: r.clave === 'uncl' ? `varenne propone: ${r.proposal}` : r.typeSub,
        selStr: String(s.sel === r.clave_),
        pick: () => this.setState({ sel: s.sel === r.clave_ ? null : r.clave_, cls: r.propTipo, ask: null }),
      })),
    }))

    /* panel de detalle: la fila con la decisión de la sesión superpuesta */
    const f0 = s.sel ? D.filaPorClave(s.sel) : null
    const m = f0 ? D.conDecision(f0, decisiones[f0.clave_], ahora) : null
    const seg = (tipo) => (m ? seguimientos[`${m.clave_}:${tipo}`] : undefined)
    const rec = seg('recordatorio')
    const avi = seg('aviso')
    const sel = m
      ? {
          ...m,
          isUncl: m.clave === 'uncl',
          isOpen: m.clave === 'open',
          isQ: m.clave === 'q',
          isPend: m.clave === 'pend',
          isDone: m.clave === 'done',
          firmaNombre: nombreFirma(m.firmaId),
          hecho: m.decision ? `${m.state} · ${haceCuanto(m.decision.en, ahora)}` : '',
          hechoQuien: m.decision ? `${nombrePersona(m.decision.personaId)}` : '',
          canUndo: !!m.decision,
          recTxt: rec ? `Recordatorio enviado · ${haceCuanto(rec.en, ahora)}` : '',
          aviTxt: avi ? `Te avisamos si no llega · ${haceCuanto(avi.en, ahora)}` : '',
          noRec: !rec,
          noAvi: !avi,
        }
      : null

    /* acciones: cada una escribe en la sesión (Deshacer en el aviso) */
    const register = () => {
      if (!m) return
      const tl = D.ETIQUETA_TIPO[s.cls] ?? s.cls
      DECISIONES_MOVIMIENTO.hacer(
        m.clave_,
        { accion: 'registrado', tipo: s.cls, personaId: YO, en: Date.now() },
        `${m.inst} · registrado como ${tl.toLowerCase()}`,
        { detalle: `${nombreFirma(m.firmaId)} · ${m.acc}. Queda en la bitácora y entra a la corrida siguiente.` },
      )
    }
    const markPend = () => {
      if (!m) return
      DECISIONES_MOVIMIENTO.hacer(m.clave_, { accion: 'por_liquidar', personaId: YO, en: Date.now() }, `${m.inst} · marcado por liquidar`, {
        detalle: 'varenne lo vuelve a revisar con la cartola siguiente.',
      })
    }
    const ask = (destino) => () => {
      if (!m) return
      const texto =
        destino === 'custodio'
          ? `La cartola de ${m.cust} del ${fecha(m.fecha)} no trae la salida de caja de ${m.inst} (${m.amt} ${m.ccy}, cuenta ${m.acc}). ¿Cuándo liquida?`
          : `¿Qué es el movimiento de ${m.amt} ${m.ccy} del ${fecha(m.fecha)} en la cuenta ${m.acc}? varenne propone: ${m.proposal}.`
      this.setState({ ask: { destino, texto } })
    }
    const askTxt = s.ask ? String(s.ask.texto || '') : ''
    const sendAsk = () => {
      if (!m || !s.ask || askTxt.trim().length < 10) return
      DECISIONES_MOVIMIENTO.hacer(
        m.clave_,
        { accion: 'pregunta', destino: s.ask.destino, texto: askTxt.trim(), personaId: YO, en: Date.now() },
        s.ask.destino === 'custodio' ? `Pregunta enviada a ${m.cust}` : `Pregunta enviada a ${nombreFirma(m.firmaId)}`,
        { detalle: `${m.inst} · ${m.acc}. Queda «En pregunta» hasta que respondan.` },
      )
      this.setState({ ask: null })
    }
    const remind = () => {
      if (!m) return
      SEGUIMIENTOS_MOVIMIENTO.hacer(`${m.clave_}:recordatorio`, { tipo: 'recordatorio', personaId: YO, en: Date.now() }, `Recordatorio enviado a ${nombreFirma(m.firmaId)}`, {
        detalle: `${m.inst} · ${m.acc}`,
      })
    }
    const notify = () => {
      if (!m) return
      SEGUIMIENTOS_MOVIMIENTO.hacer(`${m.clave_}:aviso`, { tipo: 'aviso', personaId: YO, en: Date.now() }, `Te avisamos si la caja no llega el ${m.vdate}`, {
        detalle: `${m.inst} · ${m.acc} · ${m.cust}`,
      })
    }
    const undoDecision = () => {
      if (!m || !m.decision) return
      DECISIONES_MOVIMIENTO.hacer(m.clave_, undefined, `${m.inst} · vuelve a «${f0.state}»`)
    }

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
    const quien = varias ? `de ${firmas.length} clientes ` : `de ${nombreFirma(firmas[0])} `
    const headline =
      n === 0
        ? `No hay movimientos ${quien}${phr}.`
        : `${D.plural(n, 'movimiento', 'movimientos')} ${quien}${phr}, con un neto de ${D.netoCorto(delAlcance)}${lead ? `, ${lead[2].startsWith('+') ? 'impulsado por' : 'explicado por'} ${lead[0]} de ${lead[2]}` : ''}.`
    const clasif = delAlcance.filter((x) => x.clave !== 'uncl').length
    const meta = [
      D.plural(n, 'movimiento', 'movimientos'),
      D.rangoTexto(per),
      `${clasif} ${clasif === 1 ? 'clasificado' : 'clasificados'}`,
      D.plural(D.custodiosEn(delAlcance), 'custodio', 'custodios'),
      D.corridas(firmas),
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
    const tQ = { t: `${de('q').length} en pregunta`, s: 'Con consulta abierta a la firma o al custodio' }
    const tOpen = {
      t: `${opens.length} ${opens.length === 1 ? 'no cuadra' : 'no cuadran'} con la cartola`,
      s: opens.length
        ? `Compra registrada sin su salida de caja en la cartola${pends.length ? ` · ${pends.length} liquidan después del corte` : ''}`
        : pends.length
          ? `${pends.length} liquidan después del corte`
          : 'Todo coincide con la cartola',
    }
    const umbral = D.textoUmbrales(firmas)
    const tBig = { t: `${de('big').length} sobre el umbral de la firma`, s: `Más de ${umbral}: firma otra persona. Es informativo.` }

    /* bosque: una ficha por cliente (solo con «Todos los clientes») */
    const bosque = varias
      ? D.porCliente(todas, firmas).map((c) => ({ ...c, pick: () => P.elegirCliente && P.elegirCliente(c.id), alert: c.uncl + c.q + c.open > 0 }))
      : []

    /* flujo de caja: el puente persistido del alcance de cada firma, sumado por moneda */
    const vf = D.vistaFlujo(per.mes, firmas, cli, cta)
    const fl = { title: vf.titulo, rows: vf.filas, note: vf.nota, prox: D.proximos30(firmas) }

    /* histórico: todos los movimientos, con filtros, orden y páginas */
    const hp = Object.assign({}, s.hp, { familia: enFirmas(s.hp.familia) ? s.hp.familia : 'all', cuenta: enFirmas(s.hp.cuenta) ? s.hp.cuenta : 'all' })
    const hist = s.view === 'hist'
    const h = hist ? D.vistaHistorico(hp, firmas, decisiones, ahora) : null
    const setH = (patch) => this.setState({ hp: Object.assign({}, hp, patch) })
    const exportar = () => {
      const filasExp = D.filasHistorico(hp, firmas, decisiones, Date.now())
      exportarCSV(`Movimientos ${varias ? 'todos los clientes' : nombreFirma(firmas[0])} corte ${fecha(D.CORTE)}`, D.COLUMNAS_EXPORTAR, filasExp)
    }
    const ht = h
      ? {
          title: h.titulo,
          sub: h.sub,
          hasClear: h.hayFiltros,
          clear: () => this.setState({ hp: Object.assign({}, D.PARAMS_HIST, { orden: hp.orden, dir: hp.dir, tamano: hp.tamano }) }),
          exp: exportar,
          hasDates: true,
          from: hp.desde || h.min,
          to: hp.hasta || h.max,
          min: h.min,
          max: h.max,
          onFrom: (e) => setH({ desde: e.target.value, pagina: 1 }),
          onTo: (e) => setH({ hasta: e.target.value, pagina: 1 }),
          sels: h.selectores.map((x) => ({
            label: x.label,
            on: (e) => setH(x.clave === 'familia' ? { familia: e.target.value, cuenta: 'all', pagina: 1 } : { [x.clave]: e.target.value, pagina: 1 }),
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
          rows: h.celdas.map((r) => ({ cls: '', c: r.map((c) => ({ cls: c.cls, isChip: !!c.chip, chip: c.chip, isTxt: !c.chip, t: c.t, hasS: !!c.s, s: c.s })) })),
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
      : null
    return {
      headline: hist ? h.titular : headline,
      meta: hist ? h.meta : meta,
      vLista: lista,
      vFlujo: s.view === 'flujo',
      vHist: hist,
      goLista: () => this.setState({ view: 'lista', sel: null, ask: null }),
      goFlujo: () => this.setState({ view: 'flujo', sel: null, ask: null }),
      goHist: () => this.setState({ view: 'hist', sel: null, ask: null }),
      notHist: !hist,
      sinVista: '',
      isLista: lista,
      isFlujo: s.view === 'flujo',
      isHist: hist,
      ht,
      fl,
      bosque,
      hasBosque: lista && varias,
      pers: D.PERIODOS.map((p) => ({ v: p.id, name: p.nombre, sel: p.id === per.id })),
      onPer: (e) => this.setState({ per: e.target.value, sel: null, ask: null }),
      clients: [{ v: 'all', name: varias ? 'Familia o cliente: todos' : `${perimetro.charAt(0).toUpperCase()}${perimetro.slice(1)}: todas`.replace('Cliente: todas', 'Cliente: todos'), sel: cli === 'all' }, ...D.opcionesFamilia(firmas).map((o) => ({ ...o, sel: cli === o.v }))],
      accts: [{ v: 'all', name: 'Cuenta: todas', sel: cta === 'all' }, ...D.opcionesCuenta(firmas, cli).map((o) => ({ ...o, sel: cta === o.v }))],
      onClient: (e) => this.setState({ cli: e.target.value, cta: 'all', sel: null, ask: null }),
      onAcct: (e) => this.setState({ cta: e.target.value, sel: null, ask: null }),
      pills: !hist && s.pills,
      pillsLabel: s.pills ? 'Ocultar indicadores' : 'Mostrar indicadores',
      togglePills: () => this.setState({ pills: !s.pills }),
      f: { all: s.f === 'all', uncl: s.f === 'uncl', q: s.f === 'q', open: s.f === 'open', big: s.f === 'big' },
      fAll: () => this.setState({ f: 'all', view: 'lista', sel: null, ask: null }),
      fUncl: set('uncl'),
      fQ: set('q'),
      fOpen: set('open'),
      fBig: set('big'),
      tAll,
      tUncl,
      tQ,
      tOpen,
      tBig,
      umbralTxt: umbral,
      typesAll: () => this.setState({ tipos: [] }),
      typesAllOn: String(s.tipos.length === 0),
      types: D.tiposPresentes(todas).map((t) => ({
        name: t.nombre,
        onStr: String(s.tipos.includes(t.key)),
        toggle: () => this.setState({ tipos: s.tipos.includes(t.key) ? s.tipos.filter((x) => x !== t.key) : [...s.tipos, t.key] }),
      })),
      groups,
      empty: lista && visibles.length === 0,
      emptyMsg: delAlcance.length === 0 ? `No hay movimientos ${phr}${cli !== 'all' || cta !== 'all' ? ' para esta familia o cuenta' : ''}.` : 'Ningún movimiento coincide con estos filtros.',
      emptyClear: delAlcance.length > 0 || cli !== 'all' || cta !== 'all',
      clearFilters: () => this.setState({ f: 'all', tipos: [], cli: 'all', cta: 'all' }),
      hasSel: lista && !!sel,
      sel,
      close: () => this.setState({ sel: null, ask: null }),
      clsOpts: D.opcionesRegistro().map((o) => ({ ...o, sel: o.v === s.cls })),
      onCls: (e) => this.setState({ cls: e.target.value }),
      register,
      askCli: ask('cliente'),
      askCus: ask('custodio'),
      asking: !!s.ask,
      askTo: s.ask ? (s.ask.destino === 'custodio' ? `Pregunta a ${m ? m.cust : 'el custodio'}` : `Pregunta a ${m ? nombreFirma(m.firmaId) : 'la firma'}`) : '',
      askTxt,
      onAskTxt: (e) => this.setState({ ask: Object.assign({}, s.ask, { texto: e.target.value }) }),
      askOff: askTxt.trim().length < 10,
      askErr: s.ask && askTxt.trim().length < 10 ? 'Escribe la pregunta (al menos 10 caracteres).' : '',
      sendAsk,
      cancelAsk: () => this.setState({ ask: null }),
      markPend,
      notify,
      remind,
      undoDecision,
      rangeShort: per.id === per.mes ? vf.rango : `${vf.rango} · el flujo de caja se cierra por mes`,
    }
  }
}

export default Component
