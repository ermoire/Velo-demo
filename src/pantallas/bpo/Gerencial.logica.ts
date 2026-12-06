// @ts-nocheck
// Mecánica de la pantalla (vistas, paneles, filtros, acciones). Multi-cliente: las cifras salen de ./Gerencial.datos
// sobre las firmas visibles (selector «Cliente» del BPO). Las acciones escriben en la sesión (DECISIONES_COLA,
// ASIGNACIONES_COLA, CARTERAS_REASIGNADAS) con «Deshacer»; el .tsx pasa por props lo que la sesión ya tiene.
import { DCLogic } from '@/comp/dc'
import { fecha, numero } from '@/varenne/formato'
import { ASIGNACIONES_COLA, DECISIONES_COLA } from '@/comp/sesion'
import { exportarCSV, exportarXLSX, hojaContexto } from '@/comp/exportar'
import { ctxDeClave } from '@/datos/bpo-contexto'
import { firmaActiva } from '@/datos/firma-seleccion'
import { HEAD_ID } from '@/datos/vistas-bpo'
import * as D from './Gerencial.datos'

const sqOf = (c) => ({ ok: 'ok', warn: 'wait', err: 'err', run: 'proc' })[c] || 'none'
const barOf = (c) => ({ ok: 'o', warn: 'w', err: 'e', run: 'f' })[c] || ''
const n = (x) => numero(String(x))
const MIN_INSTRUCCION = 10

class Component extends DCLogic {
  /* ===== acciones (escriben en la sesión; el aviso trae «Deshacer») ===== */
  tomar(c) {
    ASIGNACIONES_COLA.hacer(c.id, { personaId: HEAD_ID, porId: HEAD_ID, en: Date.now() }, 'Tomaste el caso ' + c.codigo, { detalle: c.top + ' · ' + c.cliN })
  }
  reasignar(c, personaId) {
    if (!personaId) return this.setState({ reaErr: 'Elige a quién se lo pasas.' })
    const quien = D.personasEquipo().find((p) => p.id === personaId)
    ASIGNACIONES_COLA.hacer(c.id, { personaId, porId: HEAD_ID, en: Date.now() }, 'Caso ' + c.codigo + ' reasignado a ' + (quien ? quien.nombre : personaId), { detalle: c.top + ' · ' + c.cliN })
    this.setState({ reaOpen: false, reaErr: '' })
  }
  aprobar(e) {
    const txt = (this.state.respTxt || '').trim()
    DECISIONES_COLA.hacer(e.id, { estado: 'Aprobada', personaId: HEAD_ID, en: Date.now(), ...(txt ? { instruccion: txt } : {}) }, 'Propuesta aprobada · ' + e.codigo, { detalle: 'El caso se cierra con la propuesta de varenne.' })
    this.setState({ respTxt: '', respErr: '' })
  }
  devolver(e) {
    const txt = (this.state.respTxt || '').trim()
    if (txt.length < MIN_INSTRUCCION) return this.setState({ respErr: 'Escribe la instrucción para el analista (al menos ' + MIN_INSTRUCCION + ' caracteres).' })
    DECISIONES_COLA.hacer(e.id, { estado: 'Devuelta', instruccion: txt, personaId: HEAD_ID, en: Date.now() }, 'Devuelto con instrucción · ' + e.codigo, { detalle: 'Vuelve a ' + e.from.split(' · ')[0] + '.' })
    this.setState({ respTxt: '', respErr: '' })
  }
  reasignarCartera(personas) {
    const fam = this.state.rcFam
    const per = this.state.rcPer
    if (!fam || !per) return this.setState({ rcErr: 'Elige la familia y la persona del equipo.' })
    const k = ctxDeClave(fam)
    const quien = personas.find((p) => p.id === per)
    D.CARTERAS_REASIGNADAS.hacer(fam, { personaId: per, en: Date.now() }, 'Cartera reasignada a ' + (quien ? quien.nombre : per), { detalle: k ? k.ctx.nombreFamilia(k.id) + ' · ' + k.ctx.firma.nombre + ' · sus casos abiertos pasan a ' + (quien ? quien.nombre : per) : '' })
    this.setState({ rcOpen: false, rcErr: '', rcFam: '', rcPer: '' })
  }
  descargarFicha(a, ref) {
    if (!a) return
    exportarCSV(
      'Ficha ' + a.nombre,
      [
        { titulo: 'Archivo', valor: () => a.nombre },
        { titulo: 'Versión', valor: () => 'v' + a.version },
        { titulo: 'SHA-256', valor: () => a.sha },
        { titulo: 'Recibido', valor: () => a.recibido },
        { titulo: 'Custodio', valor: () => a.custodio },
        { titulo: 'Cuenta', valor: () => a.cuenta },
        { titulo: 'Caso', valor: () => ref },
        { titulo: 'Control', valor: (c) => c.qc + ' · ' + c.nombre },
        { titulo: 'Resultado', valor: (c) => c.resultado },
        { titulo: 'Detalle', valor: (c) => c.detalle },
      ],
      a.controles,
    )
  }

  renderVals() {
    const P = this.props || {}
    const sesion = P.sesion || {}
    const firmas = P.firmas || []
    const elegirCliente = P.elegirCliente || (() => {})
    const V = D.vista(firmas, sesion)
    const dias = D.diasConLlegadas(V)
    const st = Object.assign(
      {
        view: 'flow',
        type: 'm',
        node: null,
        kpi: null,
        open: false,
        kind: 'node',
        cli: null,
        item: null,
        esc: null,
        ntab: 'cli',
        from: 'node',
        full: false,
        tlv: 'rec',
        day: dias[dias.length - 1],
        file: null,
        con: null,
        rs: 'all',
        sel: {},
        cart: null,
        fCli: 'all',
        fCus: 'all',
        fCcy: 'all',
        fGl: 'all',
        respTxt: '',
        respErr: '',
        reaOpen: false,
        reaPer: '',
        reaErr: '',
        prevOpen: false,
        rcOpen: false,
        rcFam: '',
        rcPer: '',
        rcErr: '',
      },
      this.state || {},
    )
    const C = D.clientes(V)
    const IT = D.casos(V)
    const F = D.etapas(V)
    const E = D.escalados(V)
    const CT = D.filasCuenta(V)
    const personas = D.personasEquipo()
    const flow = F[st.type] || F.m
    const allNodes = F.m.concat(F.s, F.p)
    const nd0 = allNodes.find((x) => x.id === st.node) || flow[0] || F.m[0]
    const openItem = (x) => () => this.setState({ open: true, kind: 'item', item: x.id, from: st.open ? st.kind : 'node', reaOpen: false, prevOpen: false })
    /* fila de firma → elegir ese cliente (del bosque al árbol); fila de familia → panel del cliente */
    const pickAmbito = (id) => (id === 'px' ? this.setState({ open: true, kind: 'node', ntab: 'reg' }) : id.indexOf('/') < 0 ? elegirCliente(id) : this.setState({ open: true, kind: 'cli', cli: id }))
    const nodes = flow.map((s, i) => ({
      ...s,
      link: i < flow.length - 1,
      sel: st.open && st.kind === 'node' && st.node === s.id,
      pick: () => this.setState({ open: true, kind: 'node', node: s.id, ntab: 'cli' }),
    }))
    const ndItems = IT.filter((x) => x.nodes.indexOf(nd0.id) >= 0).map((x) => ({ ...x, pick: openItem(x) }))
    const nd = {
      ...nd0,
      items: ndItems,
      hasItems: ndItems.length > 0,
      noItems: ndItems.length === 0,
      cli: nd0.cli.map((c) => ({
        ...c,
        k: IT.filter((x) => (x.cli === c.id || x.firmaId === c.id) && x.nodes.indexOf(nd0.id) >= 0).length,
        pick: () => (c.id === 'px' ? this.setState({ ntab: 'reg' }) : pickAmbito(c.id)),
      })),
    }
    const ntabs = [
      { lbl: V.varias ? 'Por cliente del BPO' : 'Por cliente', n: nd.cli.length, on: st.ntab === 'cli', pick: () => this.setState({ ntab: 'cli' }) },
      { lbl: 'Registros', n: ndItems.length, on: st.ntab === 'reg', pick: () => this.setState({ ntab: 'reg' }) },
    ]
    /* familia del panel «Cliente»: la elegida o la primera con algo que mirar */
    const famDefault = (() => {
      for (const x of V.xs) {
        const f = x.d.familias.find((y) => x.d.cuentasDia.some((c) => c.familiaId === y.id && !x.cuadra(c.veredicto))) || x.d.familias[0]
        if (f) return x.clave(f.id)
      }
      return ''
    })()
    const cli = (st.cli && D.clienteDe(V, st.cli)) || D.clienteDe(V, famDefault) || { id: '', n: '', an: '', p: 0, d0: '', chip: '', st: '' }
    const clItems = IT.filter((x) => x.cli === cli.id).map((x) => ({ ...x, pick: openItem(x) }))
    const cl = { nItems: clItems.length, items: clItems, flow: cli.id ? D.flujoFamilia(V, cli.id) : [] }
    const it = (st.item && D.casoDe(V, st.item)) || IT[0] || null
    const es = (st.esc && D.escaladoDe(V, st.esc)) || E[0] || null
    const escs = E.map((e) => ({
      ...e,
      selCls: st.open && st.kind === 'esc' && st.esc === e.id ? 'sel' : '',
      pick: () => this.setState({ open: true, kind: 'esc', esc: e.id, respErr: '', prevOpen: false }),
    }))
    const kpis = D.indicadores(V).map((k) => ({
      ...k,
      on: st.kpi === k.id,
      pick: () => {
        if (!k.go) return
        const g = k.go
        this.setState(g.node ? { kpi: k.id, view: g.view, type: g.type, open: true, kind: 'node', node: g.node, ntab: 'reg' } : { kpi: k.id, view: g.view })
      },
    }))
    const VW = [['flow', 'Flujo'], ['cli', V.varias ? 'Por cliente del BPO' : 'Por cliente'], ['cart', 'Por cuenta'], ['cust', 'Por custodio']]
    const views = VW.map((v) => ({ lbl: v[1], on: st.view === v[0], pick: () => this.setState({ view: v[0] }) }))
    /* la cartola completa vive en /bpo/cartola (firma activa); para otra firma se abre el detalle de la cuenta-día */
    const activa = firmaActiva()
    const openCart = (id) => () => {
      const k = ctxDeClave(id)
      if (k && k.ctx.firmaId === activa) this.setState({ open: true, kind: 'cart', cart: id })
      else this.setState({ open: true, kind: 'con', con: id })
    }
    const cartRows = CT.map((r) => ({
      ...r,
      pCls: r.p === 1 ? 'p1' : '',
      selCls: st.open && (st.kind === 'cart' || st.kind === 'con') && (st.cart === r.id || st.con === r.id) ? 'sel' : '',
      pick: openCart(r.id),
    }))
    const cartPorCuenta = (firmaId, cuentaId) => (CT.find((r) => r.firmaId === firmaId && r.cuentaId === cuentaId) || CT[0] || {}).id
    const cartPorCartera = (firmaId, carteraId) => (CT.find((r) => r.firmaId === firmaId && r.cid === carteraId) || CT[0] || {}).id
    const itCart = it && it.cuentaId ? openCart(cartPorCuenta(it.firmaId, it.cuentaId)) : () => {}
    const esCart = es && es.cuenta ? openCart(cartPorCuenta(es.firmaId, es.cuenta)) : es && es.cartera ? openCart(cartPorCartera(es.firmaId, es.cartera)) : () => {}
    const jt = D.justificaciones(V)
    const hAfter = D.siguientes(V, es ? es.id : undefined).map((a) => ({
      n: a.n,
      t: a.t,
      s: a.s,
      go: () => this.setState({ open: true, kind: 'item', item: a.codigo, from: 'node', reaOpen: false, prevOpen: false }),
    }))
    const TY = [['m', 'Movimientos'], ['s', 'Saldos y posiciones'], ['p', 'Precios'], ['c', 'Conciliación']]
    const types = TY.map((t) => ({ lbl: t[1], on: st.type === t[0], pick: () => this.setState({ type: t[0] }) }))
    const clis = (st.kpi === 'd0' ? C.filter((c) => c.risk) : C).map((c) => ({
      ...c,
      selCls: st.open && st.kind === 'cli' && st.cli === c.id ? 'sel' : '',
      pick: () => (c.esFirma ? elegirCliente(c.firmaId) : this.setState({ open: true, kind: 'cli', cli: c.id })),
    }))
    const cust = D.porCustodio(V)

    /* ===== filtros de la página (familia por clave global; custodio por nombre) ===== */
    const famOk = (k) => k === 'all' || firmas.some((f) => k.indexOf(f + '/') === 0)
    const fCli = famOk(st.fCli || 'all') ? st.fCli || 'all' : 'all',
      fCus = st.fCus || 'all',
      fCcy = st.fCcy || 'all',
      fGl = st.fGl || 'all'
    const fCliN = (() => {
      if (fCli === 'all') return ''
      const k = ctxDeClave(fCli)
      return k ? k.ctx.nombreFamilia(k.id) + (V.varias ? ' · ' + k.ctx.firma.corto : '') : ''
    })()
    const hasF = fCli !== 'all' || fCus !== 'all' || fCcy !== 'all' || fGl !== 'all'
    const val = (e) => (e && e.target ? e.target.value : e)
    const fNote = hasF
      ? 'Filtros activos: ' + [fCliN, fCus !== 'all' ? fCus : '', fCcy !== 'all' ? fCcy : '', fGl !== 'all' ? (fGl === 'J' ? 'Cuadra con ajuste' : 'Cuadra') : ''].filter(Boolean).join(' · ') + '. Se conservan al abrir y cerrar paneles.'
      : 'Los filtros se conservan al abrir y cerrar los paneles.'
    const enFam = (clave) => fCli === 'all' || clave === fCli

    /* ===== recepción de archivos por día · ventanas de cada firma (src/datos/extra/…/ventanas.json) ===== */
    const dayIso = dias.indexOf(st.day) >= 0 ? st.day : dias[dias.length - 1]
    const di = dias.indexOf(dayIso)
    const RSC = { ok: ['c-ok', 'ok'], late: ['c-wait', 'late'], miss: ['c-err', 'miss'], none: ['c-pend', 'pend'] }
    const T0 = 360,
      SPAN = 360
    const mm = (t) => {
      const p = t.split(':')
      return +p[0] * 60 + +p[1]
    }
    const xp = (m) => Math.max(0, Math.min(100, ((m - T0) / SPAN) * 100)).toFixed(2)
    const bandas = (f) => {
      const v = D.ventanaCustodio(V, f.cusId).ventana
      if (!v) return { win: false, ini: '—', lim: '—', cor: '—', pl: { x: '0', w: '0', tip: '' }, gr: { x: '0', w: '0', tip: '' }, cut: '0' }
      const a = mm(v.desde),
        b = mm(v.hasta),
        c = mm(v.corte)
      return {
        win: true,
        ini: v.desde,
        lim: v.hasta,
        cor: v.corte,
        pl: { x: xp(a), w: (+xp(b) - +xp(a)).toFixed(2), tip: `${f.name} · ventana de recepción ${v.desde} a ${v.hasta} · ${v.canal}` },
        gr: { x: xp(b), w: (+xp(c) - +xp(b)).toFixed(2), tip: `${f.name} · tolerancia hasta el corte de las ${v.corte}` },
        cut: xp(c),
      }
    }
    const passF = (f) => (fCus === 'all' || f.cus === fCus) && (fCli === 'all' || f.familias.indexOf(fCli) >= 0)
    const openFile = (id) => () => this.setState({ open: true, kind: 'file', file: id, day: dayIso })
    const tlAll = D.archivosDelDia(V, dayIso).map((f, i) => {
      const R = RSC[f.rs]
      const falla = f.controles.filter((c) => c.resultado === 'falla').length
      const prc = f.rs === 'none' || f.rs === 'miss' ? ['Sin ejecución', 'c-none', '', ''] : falla > 0 ? ['Con advertencias', 'c-wait', 'warn', '!'] : ['Finalizado', 'c-ok', 'ok', '✓']
      const segs = f.controles
        .filter((c) => c.resultado !== 'no_aplica')
        .slice(0, 6)
        .map((c, k) => ({ i: k, cls: c.resultado === 'falla' ? 'warn' : 'ok', t: c.qc, w: 56, tip: `${c.qc} · ${c.nombre} · ${c.cuenta}: ${c.detalle}` }))
      return {
        id: f.id,
        f,
        i,
        rs: f.rs,
        name: f.name,
        sub: f.cli,
        type: f.type,
        cli: f.cli,
        arrT: f.arr || '—',
        ver: f.arr ? 'v1' : '—',
        chipCls: R[0],
        chipLbl: f.estado,
        chipSub: f.detalle,
        prcCls: prc[1],
        prcLbl: prc[0],
        trCls: '',
        mk: { show: !!f.arr, cls: R[1], x: f.arr ? xp(mm(f.arr)) : '0', tip: `${f.name} · ${f.estado} · ${f.detalle}` },
        ...bandas(f),
        ex: {
          has: f.controles.length > 0,
          none: f.controles.length === 0,
          at: f.arr || '',
          segs,
          capCls: prc[2],
          cap: prc[3],
          capTip: prc[0],
          note: f.controles.length > 0 ? (falla > 0 ? `${n(falla)} con falla` : 'Controles superados') : 'Sin archivo no hay ejecución; no se generó ninguna cifra para reemplazarlo.',
        },
        open: openFile(f.id),
      }
    })
    const tlRows = tlAll.filter((r) => passF(r.f))
    const HRS = [6, 7, 8, 9, 10, 11, 12].map((h) => ({ t: (h < 10 ? '0' : '') + h + ':00', x: (((h - 6) / 6) * 100).toFixed(2) }))
    const tlv = st.tlv === 'ex' ? 'ex' : 'rec'
    const x0 = V.xs[0]
    const tl = {
      day: fecha(dayIso),
      dayLong: fecha(dayIso),
      dayIso,
      hours: HRS,
      rows: tlRows,
      noRows: tlRows.length === 0,
      sub: '06:00 a 12:00 · hora de recepción registrada en la fuente. ' + (x0 ? x0.rotuloVentanas + ', ' + x0.diaVentana + ' (' + fecha(x0.fechaEntrega) + ')' : '') + '.',
      vent:
        'Ventana de entrega, ' +
        (x0 ? x0.diaVentana : '') +
        ': ' +
        D.opcionesCustodio(V)
          .map((c) => {
            const w = D.ventanaCustodio(V, c.id)
            return c.nombre + ' ' + (w.ctx ? w.ctx.textoVentana(c.id) : '')
          })
          .join(' · ') +
        '.',
      isRec: tlv === 'rec',
      isEx: tlv === 'ex',
      stateHead: tlv === 'rec' ? 'Recepción' : 'Procesamiento',
      goRec: () => this.setState({ tlv: 'rec' }),
      goEx: () => this.setState({ tlv: 'ex' }),
      prevOff: di <= 0,
      nextOff: di >= dias.length - 1,
      prev: () => this.setState({ day: dias[Math.max(0, di - 1)] }),
      next: () => this.setState({ day: dias[Math.min(dias.length - 1, di + 1)] }),
    }
    const fr = tlAll.find((r) => r.id === st.file) || tlAll[0]
    const frW = fr ? D.ventanaCustodio(V, fr.f.cusId) : { ctx: undefined, ventana: undefined }
    const frX = frW.ctx
    const frEv =
      fr && frX
        ? [
            { t: fr.arrT, stage: 'Recepción registrada', st: fr.rs === 'ok' ? 'ok' : fr.rs === 'late' ? 'warn' : 'err', dur: frX.duracionPaso('recepcion'), note: fr.chipLbl + ' · ' + fr.chipSub, who: 'Automatización · ingesta', ref: fr.id },
            ...fr.f.controles.map((c) => ({
              t: fr.arrT,
              stage: c.qc + ' · ' + c.nombre,
              st: c.resultado === 'falla' ? 'warn' : c.resultado === 'pasa' ? 'ok' : 'none',
              dur: frX.duracionPaso(c.qc),
              note: c.cuenta + ' · ' + c.detalle,
              who: 'Motor de reglas',
              ref: c.qc,
            })),
          ].map((e) => ({
            ...e,
            cls: e.st === 'ok' ? 'c-ok' : e.st === 'warn' ? 'c-wait' : e.st === 'err' ? 'c-err' : 'c-none',
            lbl: e.st === 'ok' ? 'Correcto' : e.st === 'warn' ? 'Advertencia' : e.st === 'err' ? 'Error' : 'No aplica',
          }))
        : []
    const histDays = dias.map((d) => {
      const f = fr ? D.archivosDelDia(V, d).find((x) => x.id === fr.id) : null
      return { d: fecha(d), cur: d === dayIso ? 'cur' : '', cls: f ? RSC[f.rs][1] : 'pend', tip: fecha(d) + ' · ' + (f ? f.estado : 'sin archivo') }
    })
    const fv = frW.ventana
    const fd = {
      dayLong: fecha(dayIso),
      ini: fv ? fv.desde : '—',
      lim: fv ? fv.hasta : '—',
      cor: fv ? fv.corte : '—',
      arrT: fr && fr.f.arr ? fr.f.arr : 'Sin llegada',
      limNote: fv && frX ? frX.diaVentana + ' (' + fecha(frX.fechaEntrega) + ')' : '—',
      corNote: fv ? 'pactada con ' + fr.f.cus + ' · ' + fv.canal : '—',
      arrNote: fr ? fr.chipSub : '—',
      mk: fr ? fr.mk : { show: false, cls: 'pend', x: '0', tip: '' },
      win: fr ? fr.win : false,
      pl: fr ? fr.pl : { x: '0', w: '0', tip: '' },
      gr: fr ? fr.gr : { x: '0', w: '0', tip: '' },
      cut: fr ? fr.cut : '0',
      art: fr ? fr.id : '—',
      ver: fr && fr.f.arr ? 'v1' : '—',
      rowsN: fr ? n(fr.f.n) + ' archivos' : '—',
      fmt: fr && frX ? frX.formatoArchivoDe(fr.f.cusId) : '—',
      cal: fr && frX ? (frX.d.custodios.find((c) => c.id === fr.f.cusId)?.calendario ?? '—') : '—',
      who: 'Automatización · ingesta',
      indep: fr ? 'Recepción y procesamiento son controles independientes. Este archivo: recepción «' + fr.chipLbl + '» y procesamiento «' + fr.prcLbl + '».' : '',
      events: frEv,
      noEvents: frEv.length === 0,
      noEventsMsg: 'Sin archivo no hay ejecución. La conciliación que depende de él no se declara finalizada y no se completa con saldo cero.',
      evSub: n(frEv.length) + ' eventos · etapa, estado, duración y referencia',
      hist: histDays,
    }

    /* ===== flujo de información ===== */
    const TYN = { m: 'Movimientos', s: 'Saldos y posiciones', p: 'Precios', c: 'Conciliación' }
    const nodes2 = nodes.map((s) => ({ ...s, sq: sqOf(s.cls), barCls: barOf(s.cls) }))
    const fl = st.type === 'c' ? F.m : flow
    const flowHead = fl.map((s) => s.k)
    const passCli = (c) => fCli === 'all' || c.id === 'px' || c.id === fCli || (c.id.indexOf('/') < 0 && fCli.indexOf(c.id + '/') === 0)
    const flowRows = (fl[0] ? fl[0].cli : [])
      .map((c, k) => ({
        n: c.n,
        an: c.an,
        id: c.id,
        cells: fl.map((s) => {
          const r = s.cli[k] || s.cli[0]
          return { v: r.v, st: r.st, sq: sqOf(r.c) }
        }),
        pick: () => (c.id === 'px' ? this.setState({ open: true, kind: 'node', node: fl[1] ? fl[1].id : fl[0].id, ntab: 'reg' }) : pickAmbito(c.id)),
      }))
      .filter(passCli)
    const ampItems = IT.filter((x) => x.nodes.some((id) => fl.some((s) => s.id === id)))
      .filter((x) => enFam(x.cli))
      .map((x) => ({ ...x, pick: openItem(x) }))
    const ampFiles = tlAll.filter((r) => r.f.ft === (st.type === 'c' ? 's' : st.type) && passF(r.f))
    const corteTxt = fecha(V.xs[0] ? V.xs[0].corte : '')
    const alcanceTxt = V.varias ? 'Todos los clientes del BPO (' + V.xs.map((x) => x.firma.nombre).join(', ') + ')' : V.xs[0] ? V.xs[0].firma.nombre : ''
    /* Exportar flujo completo: la vista por cliente y una hoja por etapa (todas las filas, con los filtros) */
    const exportFlow = () => {
      const cols = [{ titulo: V.varias ? 'Cliente del BPO' : 'Cliente', valor: (r) => r.n }, { titulo: V.varias ? 'Perímetro' : 'Ejecutivo', valor: (r) => r.an }].concat(
        flowHead.map((h, k) => ({ titulo: h, valor: (r) => r.cells[k].v + ' · ' + r.cells[k].st })),
      )
      const hojas = fl.map((s) => ({
        nombre: s.k,
        tabla: { encabezados: ['Cliente', 'Avance', 'Estado'], filas: s.cli.filter(passCli).map((c) => [c.n, c.v, c.st]) },
      }))
      exportarXLSX(TYN[st.type === 'c' ? 'm' : st.type] + ' · etapas por cliente', cols, flowRows, [
        ...hojas,
        hojaContexto([
          ['Pantalla', 'Monitor de la operación'],
          ['Alcance', alcanceTxt],
          ['Filtros', hasF ? fNote : 'Sin filtros'],
          ['Corte', corteTxt],
        ]),
      ])
    }

    /* ===== conciliación por cuenta-día ===== */
    const LN = D.lineasConciliacion(V)
    const ctl = D.controlesConciliacion(V)
      .filter((c) => enFam(c.familia))
      .map((c) => ({ ...c, go: () => this.setState({ open: true, kind: 'con', con: c.id }) }))
    const rs = st.rs || 'all',
      sel = st.sel || {}
    const openCon = (id) => () => this.setState({ open: true, kind: 'con', con: id })
    const passL = (l) => enFam(l.familia) && (fCus === 'all' || l.cus === fCus) && (fCcy === 'all' || l.ccy === fCcy) && (fGl === 'all' || l.r === fGl)
    const lnF = LN.filter(passL)
    const lnShow = lnF.filter((l) => rs === 'all' || l.r === rs)
    const nSel = lnShow.filter((l) => sel[l.id]).length
    const cnRows = lnShow.map((l) => ({
      ...l,
      res: l.r === 'J' ? 'CUADRA CON AJUSTE' : 'CUADRA',
      tag: l.r === 'J' ? 'j' : 'c',
      dmCls: l.dm.charAt(0) === '−' ? 'neg' : '',
      selStr: sel[l.id] ? 'true' : 'false',
      selCls: sel[l.id] ? 'sel' : '',
      toggle: () => this.setState({ sel: Object.assign({}, sel, { [l.id]: !sel[l.id] }) }),
      open: openCon(l.id),
    }))
    const cn = {
      nC: LN.filter((l) => l.r === 'C').length,
      nJ: LN.filter((l) => l.r === 'J').length,
      nBlk: ctl.length,
      ctl,
      rows: cnRows,
      none: cnRows.length === 0,
      sub: n(lnShow.length) + ' de ' + n(LN.length) + ' cuentas que cuadran · primero las que cuadran con ajuste' + (nSel ? ' · ' + n(nSel) + ' seleccionadas' : ''),
      pills: [['all', 'Todas', lnF.length], ['J', 'Con ajuste', lnF.filter((l) => l.r === 'J').length], ['C', 'Cuadradas', lnF.filter((l) => l.r === 'C').length]].map((p) => ({
        lbl: p[1],
        n: p[2],
        on: rs === p[0],
        pick: () => this.setState({ rs: p[0] }),
      })),
      allChk: lnShow.length && nSel === lnShow.length ? 'true' : nSel ? 'mixed' : 'false',
      toggleAll: () => {
        const all = nSel === lnShow.length
        const s2 = Object.assign({}, sel)
        lnShow.forEach((l) => {
          s2[l.id] = !all
        })
        this.setState({ sel: s2 })
      },
    }
    const conId = st.con || (LN[0] ? LN[0].id : CT[0] ? CT[0].id : '')
    const cd = D.detalleCuentaDia(conId) || {}

    /* ===== acciones del panel ===== */
    const yo = personas.find((p) => p.id === HEAD_ID)
    const decIt = it ? (sesion.decisiones || {})[it.id] : null
    const itAct = it
      ? {
          mine: it.whoId === HEAD_ID,
          notMine: it.whoId !== HEAD_ID,
          take: () => this.tomar(it),
          reaOpen: !!st.reaOpen,
          toggleRea: () => this.setState({ reaOpen: !st.reaOpen, reaErr: '', reaPer: '' }),
          personas: personas.filter((p) => p.id !== it.whoId && p.id !== HEAD_ID),
          reaPer: st.reaPer || '',
          setReaPer: (e) => this.setState({ reaPer: val(e), reaErr: '' }),
          doRea: () => this.reasignar(it, st.reaPer),
          reaErr: st.reaErr || '',
          hasConc: !!it.cuentaId,
          conc: it.cuentaId ? D.urlConciliacion(it.firmaId, it.familiaId, it.cuentaId) : '',
          hasFile: !!it.archivo,
          noFile: !it.archivo,
          archivo: it.archivo || { controles: [] },
          prevOpen: !!st.prevOpen,
          togglePrev: () => this.setState({ prevOpen: !st.prevOpen }),
          prevLbl: st.prevOpen ? 'Ocultar vista previa' : 'Previsualizar',
          descargar: () => this.descargarFicha(it.archivo, it.codigo),
          decided: !!decIt,
          decTxt: decIt ? (decIt.estado === 'Aprobada' ? 'Propuesta aprobada por ti' : 'Devuelto con instrucción: ' + decIt.instruccion) : '',
          decEn: decIt ? decIt.en : 0,
          yo: yo ? yo.nombre : 'Tú',
        }
      : { personas: [], archivo: { controles: [] } }
    const decEs = es ? (sesion.decisiones || {})[es.id] : null
    const esAct = es
      ? {
          resp: st.respTxt || '',
          setResp: (e) => this.setState({ respTxt: val(e), respErr: '' }),
          err: st.respErr || '',
          hasErr: !!st.respErr,
          approve: () => this.aprobar(es),
          devolver: () => this.devolver(es),
          decided: !!decEs,
          pending: !decEs,
          decLbl: decEs ? (decEs.estado === 'Aprobada' ? 'Aprobada' : 'Devuelta') : '',
          decCls: decEs ? (decEs.estado === 'Aprobada' ? 'c-ok' : 'c-resp') : '',
          decTxt: decEs ? (decEs.estado === 'Aprobada' ? 'Aprobaste la propuesta' + (decEs.instruccion ? ' · criterio: «' + decEs.instruccion + '»' : '') + '. El caso queda resuelto.' : 'Lo devolviste al analista: «' + decEs.instruccion + '».') : '',
          decEn: decEs ? decEs.en : 0,
          hasConc: !!es.cuenta,
          conc: es.cuenta ? D.urlConciliacion(es.firmaId, es.familia, es.cuenta) : '',
          hasFile: !!es.archivo,
          archivo: es.archivo || { controles: [] },
          prevOpen: !!st.prevOpen,
          togglePrev: () => this.setState({ prevOpen: !st.prevOpen }),
          prevLbl: st.prevOpen ? 'Ocultar el original' : 'Ver original',
          descargar: () => this.descargarFicha(es.archivo, es.codigo),
        }
      : { archivo: { controles: [] } }
    const rc = {
      open: !!st.rcOpen,
      toggle: () => this.setState({ rcOpen: !st.rcOpen, rcErr: '' }),
      fams: D.opcionesFamilia(V),
      fam: st.rcFam || '',
      setFam: (e) => this.setState({ rcFam: val(e), rcErr: '' }),
      per: st.rcPer || '',
      setPer: (e) => this.setState({ rcPer: val(e), rcErr: '' }),
      personas,
      save: () => this.reasignarCartera(personas),
      err: st.rcErr || '',
      lbl: st.rcOpen ? 'Cerrar' : 'Reasignar cartera',
    }

    /* ===== encabezado del panel ===== */
    let hd,
      crumbs = [],
      canBack = false,
      back = () => {}
    const nodeType = (id) => (id[0] === 'm' ? 'Movimientos' : id[0] === 's' ? 'Saldos y posiciones' : 'Precios')
    const fromAmp = st.from === 'amp'
    const ambitoTxt = V.varias ? 'todos los clientes del BPO' : 'toda la operación de ' + (V.xs[0] ? V.xs[0].firma.nombre : '')
    if (st.kind === 'amp') {
      hd = { chip: 'chip-info', st: 'Vista ampliada', sub: 'Toda la operación' + (hasF ? ' · ' + fNote : '') + ' · las etapas abren su detalle aquí mismo', title: TYN[st.type] + ' · vista ampliada del flujo' }
      crumbs = [{ t: 'Motor de ingesta' }]
    } else if (st.kind === 'node') {
      canBack = fromAmp
      back = () => this.setState({ kind: 'amp' })
      hd = {
        chip: nd.cls === 'err' ? 'chip-err' : nd.cls === 'warn' ? 'chip-warn' : nd.cls === 'run' ? 'chip-info' : 'chip-ok',
        st: nd.st,
        sub: nodeType(nd.id) + ' · ' + ambitoTxt,
        title: nd.k + ': ' + nd.v + ' de ' + nd.b + '.',
      }
      crumbs = [{ t: nodeType(nd.id) }]
    } else if (st.kind === 'cli') {
      hd = { chip: cli.chip, st: cli.st, sub: cli.an + ' · ' + n(cli.p) + ' carteras · cuentas que cuadran ' + cli.d0, title: cli.n + ': ' + cli.d0 + ' cuentas cuadran al corte.' }
      crumbs = [{ t: 'Cliente' }]
    } else if (st.kind === 'item') {
      const fromCli = st.from === 'cli'
      canBack = true
      back = () => this.setState({ kind: fromCli ? 'cli' : st.from === 'amp' ? 'amp' : 'node' })
      hd = it ? { chip: it.esc ? 'chip-warn' : 'chip-info', st: it.estado, sub: it.cliN + ' · ' + it.bottom + ' · ' + it.regla, title: it.causa + ' en ' + it.top + '.' } : { chip: 'chip-plain', st: 'Sin casos', sub: '', title: 'No hay casos abiertos' }
      crumbs = [{ t: 'Registro' }]
    } else if (st.kind === 'file') {
      hd = {
        chip: { ok: 'chip-ok', late: 'chip-warn', miss: 'chip-err', none: 'chip-plain' }[fr ? fr.rs : 'none'],
        st: fr ? fr.chipLbl : '—',
        sub: fr ? fr.f.cus + ' · ' + fr.f.type + ' · ' + fr.f.cli + ' · ' + fecha(dayIso) : '—',
        title: fr ? fr.name + ': ' + fr.chipLbl.toLowerCase() + ' · procesamiento ' + fr.prcLbl.toLowerCase() + '.' : 'Sin archivos',
      }
      crumbs = [{ t: 'Línea de tiempo' }]
    } else if (st.kind === 'con') {
      hd = { chip: cd.cuadra ? 'chip-ok' : 'chip-err', st: cd.veredicto, sub: cd.firma + ' · ' + cd.familia + ' · ' + cd.cartera + ' · ' + cd.cus + ' · corte ' + cd.fInfo, title: 'Caja ' + cd.acc + ' · ' + cd.veredicto + '.' }
      crumbs = [{ t: 'Conciliación' }]
    } else {
      hd = es ? { chip: decEs ? (decEs.estado === 'Aprobada' ? 'chip-ok' : 'chip-info') : es.chip, st: decEs ? (decEs.estado === 'Aprobada' ? 'Aprobada por ti' : 'Devuelta al analista') : es.prio, sub: es.bottom + ' · ' + es.ago, title: es.title } : { chip: 'chip-plain', st: 'Sin escalamientos', sub: '', title: 'Nada escalado' }
      crumbs = [{ t: 'Escalados a ti' }]
    }
    const typesN = { m: F.m.filter((s) => s.cls !== 'ok').length, s: F.s.filter((s) => s.cls !== 'ok').length, p: F.p.filter((s) => s.cls !== 'ok').length, c: ctl.length }
    const types2 = types.map((t, k) => ({ ...t, n: String(typesN[['m', 's', 'p', 'c'][k]]), pick: () => this.setState({ type: ['m', 's', 'p', 'c'][k], node: null }) }))
    const nd2 = {
      ...nd,
      cli: nd.cli.filter(passCli).map((c) => ({ ...c, sq: sqOf(c.c) })),
      items: nd.items.filter((x) => enFam(x.cli)),
    }
    nd2.hasItems = nd2.items.length > 0
    nd2.noItems = nd2.items.length === 0
    nd2.isEq = nd.id === 'm-eq' || nd.id === 's-hom'
    const cl2 = { ...cl, flow: cl.flow.map((f) => ({ ...f, x: f.x.map((x) => ({ ...x, sq: sqOf(x.c) })) })) }
    const clis2 = clis.filter((c) => passCli(c)).map((c) => ({ ...c, mSq: sqOf(c.mc), sSq: sqOf(c.sc), pSq: sqOf(c.pc), eSq: sqOf(c.ec) }))
    const cust2 = cust.filter((r) => fCus === 'all' || r.c === fCus)
    const cartSel = CT.find((r) => r.id === st.cart) || CT[0] || { cdId: '' }
    const nba = E[0] || null
    const nbaGo = nba ? () => this.setState({ open: true, kind: 'esc', esc: nba.id, respErr: '', prevOpen: false }) : () => {}
    const nbaCart = nba && nba.cuenta ? openCart(cartPorCuenta(nba.firmaId, nba.cuenta)) : nba && nba.cartera ? openCart(cartPorCartera(nba.firmaId, nba.cartera)) : () => {}

    /* ===== bosque: los clientes del BPO ===== */
    const tiles = D.firmasVisibles(V).map((t) => ({ ...t, sq: sqOf(t.tono), pick: () => elegirCliente(t.id) }))
    const tot = D.totalBosque(V)
    const bosque = {
      varias: V.varias,
      una: !V.varias,
      tiles,
      total: tot,
      verTodos: () => elegirCliente('todas'),
      lead: V.varias
        ? 'Las ' + n(tiles.length) + ' firmas que atiende el BPO, con ' + tot.familias + ' y ' + tot.patrimonio + ' al corte ' + corteTxt + '. Elige una para bajar a sus familias.'
        : 'Estás mirando ' + (tiles[0] ? tiles[0].nombre : '') + '. Todo el Monitor muestra solo este cliente.',
    }

    return {
      bosque,
      carts: cartRows.slice(0, 6),
      cartsAll: cartRows,
      nCartsAll: n(cartRows.length),
      jt,
      hAfter,
      vCart: st.view === 'cart',
      toCartView: () => this.setState({ view: 'cart' }),
      nba,
      hasNba: !!nba,
      nbaGo,
      nbaCart,
      isCart: st.open && st.kind === 'cart',
      notCart: st.kind !== 'cart',
      cartId: (ctxDeClave(st.cart || '') || {}).id || cartSel.cdId,
      itCart,
      esCart,
      views,
      vFlow: st.view === 'flow',
      vCli: st.view === 'cli',
      vCust: st.view === 'cust',
      kpis,
      types: types2,
      nodes: nodes2.map((s) => ({ ...s, pick: () => this.setState({ open: true, kind: 'node', node: s.id, ntab: 'cli', from: st.open && st.kind === 'amp' ? 'amp' : 'page' }) })),
      isPrecio: st.type === 'p',
      isConc: st.type === 'c',
      notConc: st.type !== 'c',
      flowHead,
      flowRows,
      flowCols: 'repeat(' + flowHead.length + ',minmax(0,1fr))',
      flowName: TYN[st.type === 'c' ? 'm' : st.type] + ' · etapas por cliente',
      flowCliHead: V.varias ? 'Cliente del BPO' : 'Cliente',
      exportFlow,
      openAmp: () => this.setState({ open: true, kind: 'amp', from: 'page' }),
      isAmp: st.kind === 'amp',
      ampItems,
      ampItemsN: String(ampItems.length),
      ampFiles,
      clis: clis2,
      cliNote: V.varias
        ? n(clis2.length) + ' clientes del BPO · clic en uno para ver sus familias'
        : st.kpi === 'd0'
          ? 'Filtrado por cuentas sin cuadrar · ' + n(clis2.length) + ' de ' + n(C.length) + ' clientes'
          : n(clis2.length) + ' clientes · ordenados por riesgo',
      cust: cust2,
      escs,
      tl,
      fd,
      isFile: st.kind === 'file',
      cn,
      cd,
      isCon: st.kind === 'con',
      fCli,
      fCus,
      fCcy,
      fGl,
      hasF,
      fNote,
      setCli: (e) => this.setState({ fCli: val(e) }),
      setCus: (e) => this.setState({ fCus: val(e) }),
      setCcy: (e) => this.setState({ fCcy: val(e) }),
      setGl: (e) => this.setState({ fGl: val(e) }),
      clearF: () => this.setState({ fCli: 'all', fCus: 'all', fCcy: 'all', fGl: 'all' }),
      team: D.equipo(V, P.carteras || {}),
      rc,
      open: st.open,
      isNode: st.kind === 'node',
      isCli: st.kind === 'cli',
      isItem: st.kind === 'item' && !!it,
      isEsc: st.kind === 'esc' && !!es,
      nd: nd2,
      ntabs,
      nCli: st.ntab === 'cli',
      nReg: st.ntab === 'reg',
      cl: cl2,
      it: it || {},
      itAct,
      es: es || {},
      esAct,
      hd,
      crumbs,
      canBack,
      back,
      full: st.full,
      notFull: !st.full,
      drCls: st.full ? 'full' : '',
      fullLbl: st.full ? 'Reducir a panel' : 'Abrir a pantalla completa',
      toggleFull: () => this.setState({ full: !st.full }),
      close: () => this.setState({ open: false, full: false, kpi: null, reaOpen: false, prevOpen: false }),
      txt: {
        titular: D.titular(V),
        encabezado: D.encabezado(V),
        corte: corteTxt,
        custodios: D.opcionesCustodio(V),
        familias: D.opcionesFamilia(V),
        nEntregas: n(V.xs.reduce((s, x) => s + x.d.entregas.length, 0)),
      },
    }
  }
}

export default Component
