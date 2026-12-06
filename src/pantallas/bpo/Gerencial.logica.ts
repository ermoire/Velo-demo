// @ts-nocheck
// Mecánica de la pantalla (vistas, paneles, filtros). Todas las cifras salen de ./Gerencial.datos (Quillay Patrimonial).
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import { DATOS } from '@/varenne/lectura'
import { fecha, fechaHora, numero } from '@/varenne/formato'
import * as D from './Gerencial.datos'
import { duracionPaso, formatoArchivoDe, historialCuentaDia, liquidacionDe, causaAjuste, saldoCartolaTexto, saldoLibroTexto, diferenciaConEstado } from '@/datos/operacion'
import { DIA_VENTANA, FECHA_ENTREGA, ROTULO_VENTANAS, textoVentana, ventanaDe } from '@/datos/ventanas'
import {
  ETIQUETA_RECEPCION,
  ETIQUETA_TIPO_ARCHIVO,
  ETIQUETA_VEREDICTO,
  SIN_DATO,
  cuadra,
  cuentasDia,
  diferenciaTexto,
  etiquetaCuenta,
  hora,
  listaCustodios,
  listaFamilias,
  nombreCartera,
  nombreCustodio,
  precioDeInstrumento,
  toleranciaTexto,
} from '@/datos/vistas-bpo'

const sqOf = (c) => ({ ok: 'ok', warn: 'wait', err: 'err', run: 'proc' })[c] || 'none'
const barOf = (c) => ({ ok: 'o', warn: 'w', err: 'e', run: 'f' })[c] || ''
const n = (x) => numero(String(x))

class Component extends DCLogic {
  renderVals() {
    const dias = D.diasConLlegadas()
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
      },
      this.state || {},
    )
    const C = D.clientes()
    const IT = D.casos()
    const F = D.etapas()
    const E = D.escalados()
    const CT = D.filasCuenta()
    const cN = (id) => (C.find((c) => c.id === id) || { n: SIN_DATO }).n
    const flow = F[st.type] || F.m
    const allNodes = F.m.concat(F.s, F.p)
    const nd0 = allNodes.find((x) => x.id === st.node) || flow[0] || F.m[0]
    const openItem = (x) => () => this.setState({ open: true, kind: 'item', item: x.id, from: st.open ? st.kind : 'node' })
    const nodes = flow.map((s, i) => ({
      ...s,
      link: i < flow.length - 1,
      sel: st.open && st.kind === 'node' && st.node === s.id,
      pick: () => this.setState({ open: true, kind: 'node', node: s.id, ntab: 'cli' }),
    }))
    const ndItems = IT.filter((x) => x.nodes.indexOf(nd0.id) >= 0).map((x) => ({ ...x, cliN: cN(x.cli), pick: openItem(x) }))
    const nd = {
      ...nd0,
      items: ndItems,
      hasItems: ndItems.length > 0,
      noItems: ndItems.length === 0,
      cli: nd0.cli.map((c) => ({
        ...c,
        k: IT.filter((x) => x.cli === c.id && x.nodes.indexOf(nd0.id) >= 0).length,
        pick: () => (c.id === 'px' ? this.setState({ ntab: 'reg' }) : this.setState({ kind: 'cli', cli: c.id })),
      })),
    }
    const ntabs = [
      { lbl: 'Por cliente', n: nd.cli.length, on: st.ntab === 'cli', pick: () => this.setState({ ntab: 'cli' }) },
      { lbl: 'Registros', n: ndItems.length, on: st.ntab === 'reg', pick: () => this.setState({ ntab: 'reg' }) },
    ]
    const cli = C.find((c) => c.id === st.cli) || C.find((c) => c.risk) || C[0]
    const ix = C.indexOf(cli)
    const cell = (s) => {
      const r = s.cli[ix] || s.cli[0]
      return { v: r.v, c: r.c }
    }
    const clItems = IT.filter((x) => x.cli === cli.id).map((x) => ({ ...x, pick: openItem(x) }))
    const sinAplica = { v: 'No aplica', c: '' }
    const cl = {
      nItems: clItems.length,
      items: clItems,
      flow: [
        { t: 'Movimientos', x: [cell(F.m[0]), cell(F.m[1]), cell(F.m[2]), sinAplica, cell(F.m[4])] },
        { t: 'Saldos y posiciones', x: [cell(F.s[0]), cell(F.s[1]), cell(F.s[2]), cell(F.s[3]), cell(F.s[4])] },
        { t: 'Precios (comunes)', x: [{ v: F.p[0].v + ' de ' + F.p[0].b, c: F.p[0].cls }, { v: F.p[1].v + ' de ' + F.p[1].b, c: F.p[1].cls }, sinAplica, sinAplica, { v: F.p[4].v + ' de ' + F.p[4].b, c: F.p[4].cls }] },
      ],
    }
    const it = IT.find((x) => x.id === st.item) || IT[0]
    const es = E.find((e) => e.id === st.esc) || E[0]
    const escs = E.map((e) => ({
      ...e,
      selCls: st.open && st.kind === 'esc' && st.esc === e.id ? 'sel' : '',
      pick: () => this.setState({ open: true, kind: 'esc', esc: e.id }),
    }))
    const kpis = D.indicadores().map((k) => ({
      ...k,
      on: st.kpi === k.id,
      pick: () => {
        if (!k.go) return
        const g = k.go
        this.setState(g.node ? { kpi: k.id, view: g.view, type: g.type, open: true, kind: 'node', node: g.node, ntab: 'reg' } : { kpi: k.id, view: g.view })
      },
    }))
    const V = [['flow', 'Flujo'], ['cli', 'Por cliente'], ['cart', 'Por cuenta'], ['cust', 'Por custodio']]
    const views = V.map((v) => ({ lbl: v[1], on: st.view === v[0], pick: () => this.setState({ view: v[0] }) }))
    const openCart = (id) => () => this.setState({ open: true, kind: 'cart', cart: id })
    const cartRows = CT.map((r) => ({
      ...r,
      pCls: r.p === 1 ? 'p1' : '',
      selCls: st.open && st.kind === 'cart' && st.cart === r.id ? 'sel' : '',
      pick: openCart(r.id),
    }))
    const cartPorCuenta = (cuentaId) => (CT.find((r) => r.cuentaId === cuentaId) || CT[0]).id
    const cartPorCartera = (carteraId) => (CT.find((r) => r.cid === carteraId) || CT[0]).id
    const itemCuenta = DATOS.cola.find((i) => i.codigo === it.id)
    const itCart = openCart(itemCuenta && itemCuenta.cuentaId ? cartPorCuenta(itemCuenta.cuentaId) : CT[0].id)
    const esCart = openCart(es && es.cuenta ? cartPorCuenta(es.cuenta) : es && es.cartera ? cartPorCartera(es.cartera) : CT[0].id)
    const jt = D.justificaciones()
    const hAfter = D.siguientes(es ? es.id : undefined).map((a) => ({
      n: a.n,
      t: a.t,
      s: a.s,
      go: () => this.setState({ open: true, kind: 'item', item: a.codigo, from: 'node' }),
    }))
    const TY = [['m', 'Movimientos'], ['s', 'Saldos y posiciones'], ['p', 'Precios'], ['c', 'Conciliación']]
    const types = TY.map((t) => ({ lbl: t[1], on: st.type === t[0], pick: () => this.setState({ type: t[0] }) }))
    const clis = (st.kpi === 'd0' ? C.filter((c) => c.risk) : C).map((c) => ({
      ...c,
      selCls: st.open && st.kind === 'cli' && st.cli === c.id ? 'sel' : '',
      pick: () => this.setState({ open: true, kind: 'cli', cli: c.id }),
    }))
    const cust = D.porCustodio()

    /* ===== filtros de la página ===== */
    const fCli = st.fCli || 'all',
      fCus = st.fCus || 'all',
      fCcy = st.fCcy || 'all',
      fGl = st.fGl || 'all'
    const hasF = fCli !== 'all' || fCus !== 'all' || fCcy !== 'all' || fGl !== 'all'
    const val = (e) => (e && e.target ? e.target.value : e)
    const fNote = hasF
      ? 'Filtros activos: ' + [fCli !== 'all' ? fCli : '', fCus !== 'all' ? fCus : '', fCcy !== 'all' ? fCcy : '', fGl !== 'all' ? fGl : ''].filter(Boolean).join(' · ') + '. Se conservan al abrir y cerrar paneles.'
      : 'Los filtros se conservan al abrir y cerrar los paneles.'

    /* ===== recepción de archivos por día · ventanas de entrega desde @/datos/ventanas (única fuente) ===== */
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
    /* ventana pactada (inicio → límite), tolerancia (límite → corte) y hora de corte de cada custodio */
    const bandas = (f) => {
      const v = ventanaDe(f.cusId)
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
    const passF = (f) => (fCus === 'all' || f.cus === fCus) && (fCli === 'all' || f.cli.indexOf(fCli) >= 0)
    const openFile = (id) => () => this.setState({ open: true, kind: 'file', file: id, day: dayIso })
    const tlAll = D.archivosDelDia(dayIso).map((f, i) => {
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
    const tl = {
      day: fecha(dayIso),
      dayLong: fecha(dayIso),
      dayIso,
      hours: HRS,
      rows: tlRows,
      noRows: tlRows.length === 0,
      sub: '06:00 a 12:00 · hora de recepción registrada en la fuente. ' + ROTULO_VENTANAS + ', ' + DIA_VENTANA + ' (' + fecha(FECHA_ENTREGA) + ')' + '.',
      vent: 'Ventana de entrega, ' + DIA_VENTANA + ': ' + listaCustodios().map((c) => c.nombre + ' ' + textoVentana(c.id)).join(' · ') + '. ' + ROTULO_VENTANAS + '.',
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
    const frEv = fr
      ? [
          { t: fr.arrT, stage: 'Recepción registrada', st: fr.rs === 'ok' ? 'ok' : fr.rs === 'late' ? 'warn' : 'err', dur: duracionPaso('recepcion'), note: fr.chipLbl + ' · ' + fr.chipSub, who: 'Automatización · ingesta', ref: fr.id },
          ...fr.f.controles.map((c) => ({
            t: fr.arrT,
            stage: c.qc + ' · ' + c.nombre,
            st: c.resultado === 'falla' ? 'warn' : c.resultado === 'pasa' ? 'ok' : 'none',
            dur: duracionPaso(c.qc),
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
      const f = fr ? D.archivosDelDia(d).find((x) => x.id === fr.id) : null
      return { d: fecha(d), cur: d === dayIso ? 'cur' : '', cls: f ? RSC[f.rs][1] : 'pend', tip: fecha(d) + ' · ' + (f ? f.estado : 'sin archivo') }
    })
    const fv = fr ? ventanaDe(fr.f.cusId) : undefined
    const fd = {
      dayLong: fecha(dayIso),
      ini: fv ? fv.desde : SIN_DATO,
      lim: fv ? fv.hasta : SIN_DATO,
      cor: fv ? fv.corte : SIN_DATO,
      arrT: fr && fr.f.arr ? fr.f.arr : 'Sin llegada',
      limNote: fv ? DIA_VENTANA + ' (' + fecha(FECHA_ENTREGA) + ')' : '—',
      corNote: fv ? 'pactada con ' + fr.f.cus + ' · ' + fv.canal : '—',
      arrNote: fr ? fr.chipSub : SIN_DATO,
      mk: fr ? fr.mk : { show: false, cls: 'pend', x: '0', tip: '' },
      win: fr ? fr.win : false,
      pl: fr ? fr.pl : { x: '0', w: '0', tip: '' },
      gr: fr ? fr.gr : { x: '0', w: '0', tip: '' },
      cut: fr ? fr.cut : '0',
      art: fr ? fr.id : SIN_DATO,
      ver: fr && fr.f.arr ? 'v1' : '—',
      rowsN: fr ? n(fr.f.n) + ' archivos' : SIN_DATO,
      fmt: fr ? formatoArchivoDe(fr.f.cusId) : '—',
      cal: fr ? (DATOS.custodios.find((c) => c.nombre === fr.f.cus)?.calendario ?? SIN_DATO) : SIN_DATO,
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
    const passCli = (c) => fCli === 'all' || c.n === fCli || c.id === 'px'
    const flowRows = (fl[0] ? fl[0].cli : [])
      .map((c, k) => ({
        n: c.n,
        an: c.an,
        id: c.id,
        cells: fl.map((s) => {
          const r = s.cli[k] || s.cli[0]
          return { v: r.v, st: r.st, sq: sqOf(r.c) }
        }),
        pick: () => (c.id === 'px' ? this.setState({ open: true, kind: 'node', node: fl[1] ? fl[1].id : fl[0].id, ntab: 'reg' }) : this.setState({ open: true, kind: 'cli', cli: c.id })),
      }))
      .filter(passCli)
    const ampItems = IT.filter((x) => x.nodes.some((id) => fl.some((s) => s.id === id)))
      .filter((x) => fCli === 'all' || cN(x.cli) === fCli)
      .map((x) => ({ ...x, cliN: cN(x.cli), pick: openItem(x) }))
    const ampFiles = tlAll.filter((r) => r.f.ft === (st.type === 'c' ? 's' : st.type) && passF(r.f))
    const exportFlow = () => avisarAccion()

    /* ===== conciliación por cuenta-día ===== */
    const LN = D.lineasConciliacion()
    const ctl = D.controlesConciliacion()
      .filter((c) => fCli === 'all' || c.cli.indexOf(fCli) === 0)
      .map((c) => ({ ...c, go: openCart(c.cuenta ? cartPorCuenta(c.cuenta) : cartPorCartera(c.cartera)) }))
    const rs = st.rs || 'all',
      sel = st.sel || {}
    const openCon = (id) => () => this.setState({ open: true, kind: 'con', con: id })
    const passL = (l) => (fCli === 'all' || l.cli === fCli) && (fCus === 'all' || l.cus === fCus) && (fCcy === 'all' || l.ccy === fCcy) && (fGl === 'all' || l.r === fGl)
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
    const cdDia = cuentasDia().find((c) => c.id === st.con) || cuentasDia().find((c) => cuadra(c.veredicto)) || cuentasDia()[0]
    const l0 = LN.find((l) => l.id === cdDia.id) || LN[0]
    const movs = DATOS.movimientos.filter((m) => m.cuentaId === cdDia.cuentaId && m.fecha.startsWith(DATOS.firma.periodo))
    const ents = DATOS.entregas.filter((e) => e.cuentaId === cdDia.cuentaId)
    const recMov = (ents.find((e) => e.tipoArchivo === 'movimientos') || {}).recibidoEn || null
    const cd = {
      asset: 'Caja',
      acc: etiquetaCuenta(cdDia.cuentaId),
      cus: nombreCustodio(cdDia.custodioId),
      tol: toleranciaTexto(cdDia),
      gT: ETIQUETA_VEREDICTO[cdDia.veredicto],
      code: cdDia.id,
      rule: 'Control del cuadre de caja (QC-03) contra la tolerancia del contrato',
      map: cdDia.itemIds.some((id) => /^INC-/.test(id) && DATOS.cola.some((i) => i.codigo === id && (i.tipo === 'mapping_required' || i.tipo === 'mapping_ambiguous') && i.estado !== 'resuelto')) ? 'Con equivalencias por resolver' : 'Equivalencias al día',
      g: l0 ? l0.g : cuadra(cdDia.veredicto) ? 'Cuadra con un ajuste del equipo: ' + (causaAjuste(cdDia) ?? 'ajuste manual').toLowerCase() + '.' : 'Dentro de la tolerancia del contrato.',
      gNote: cuadra(cdDia.veredicto) ? 'Un ajuste del equipo no borra la diferencia: sigue ahí, con su causa y su evidencia.' : '',
      cmp: [{ k: 'Saldo de caja (' + cdDia.moneda + ')', c: saldoCartolaTexto(cdDia), v: saldoLibroTexto(cdDia), d: diferenciaConEstado(cdDia), dCls: diferenciaConEstado(cdDia).charAt(0) === '−' ? 'neg' : '' }],
      ev: [`Etapa del proceso: ${cdDia.etapa}.`, `Estado del dato: ${cdDia.estadoDato === 'reconciled' ? 'definitivo' : 'provisional'}.`, `Tolerancia del contrato: ${toleranciaTexto(cdDia)}.`],
      mov: movs.slice(0, 6).map((m) => ({ op: fecha(m.fecha), t: m.glosaOrigen, q: numero(m.monto, m.moneda === 'CLP' ? 0 : 2, true) + ' ' + m.moneda, ref: m.id, rec: recMov ? fechaHora(recMov) : 'Archivo no recibido', liq: fecha(liquidacionDe(m.id, m.fecha)) })),
      noMov: movs.length === 0,
      noMovMsg: 'Sin movimientos de la cuenta en el período.',
      px: cdDia.preciosRetenidos.map((id) => {
        const p = precioDeInstrumento(id)
        return { k: 'Precio retenido', side: 'varenne', v: p ? numero(p.precio, 4) + ' ' + p.moneda : SIN_DATO, d: p ? fecha(p.fecha) : SIN_DATO, src: p ? p.fuente + ' · ' + p.categoria : SIN_DATO }
      }),
      noPx: cdDia.preciosRetenidos.length === 0,
      noPxMsg: 'Sin precios retenidos: la cuenta se concilia por su saldo de caja en ' + cdDia.moneda + '.',
      fInfo: fecha(cdDia.corte),
      fx: 'No aplica: la cuenta está en ' + cdDia.moneda + '.',
      run: DATOS.snapshot.runId,
      dver: 'Cierre ' + fecha(DATOS.snapshot.corte) + ' · ' + DATOS.snapshot.estado,
      files: ents.filter((e) => e.archivo).map((e) => ({ t: e.archivo.nombre + ' · v' + e.archivo.version, at: e.recibidoEn ? fechaHora(e.recibidoEn) : SIN_DATO })),
      hist: historialCuentaDia(cdDia)
        .map((h) => ({ d: fecha(h.corte), cls: h.veredicto === 'CUADRA_SIN_TOQUE' ? '' : 'j', cur: '', tip: ETIQUETA_VEREDICTO[h.veredicto] }))
        .concat([{ d: fecha(cdDia.corte), cls: cuadra(cdDia.veredicto) && cdDia.veredicto === 'CUADRA_CON_TOQUE' ? 'j' : '', cur: 'cur', tip: ETIQUETA_VEREDICTO[cdDia.veredicto] }]),
      rep: [{ t: DATOS.snapshot.runId + ' · ' + DATOS.snapshot.motor, at: fechaHora(DATOS.snapshot.generadoEn) }],
    }

    /* ===== encabezado del panel ===== */
    let hd,
      crumbs = [],
      canBack = false,
      back = () => {}
    const nodeType = (id) => (id[0] === 'm' ? 'Movimientos' : id[0] === 's' ? 'Saldos y posiciones' : 'Precios')
    const fromAmp = st.from === 'amp'
    if (st.kind === 'amp') {
      hd = { chip: 'chip-info', st: 'Vista ampliada', sub: 'Toda la operación' + (hasF ? ' · ' + fNote : '') + ' · las etapas abren su detalle aquí mismo', title: TYN[st.type] + ' · vista ampliada del flujo' }
      crumbs = [{ t: 'Motor de ingesta' }]
    } else if (st.kind === 'node') {
      canBack = fromAmp
      back = () => this.setState({ kind: 'amp' })
      hd = {
        chip: nd.cls === 'err' ? 'chip-err' : nd.cls === 'warn' ? 'chip-warn' : nd.cls === 'run' ? 'chip-info' : 'chip-ok',
        st: nd.st,
        sub: nodeType(nd.id) + ' · toda la operación',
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
      hd = { chip: it.esc ? 'chip-warn' : 'chip-info', st: it.estado, sub: cN(it.cli) + ' · ' + it.bottom + ' · ' + it.regla, title: it.causa + ' en ' + it.top + '.' }
      crumbs = [{ t: 'Registro' }]
    } else if (st.kind === 'file') {
      hd = {
        chip: { ok: 'chip-ok', late: 'chip-warn', miss: 'chip-err', none: 'chip-plain' }[fr ? fr.rs : 'none'],
        st: fr ? fr.chipLbl : SIN_DATO,
        sub: fr ? fr.f.cus + ' · ' + fr.f.type + ' · ' + fr.f.cli + ' · ' + fecha(dayIso) : SIN_DATO,
        title: fr ? fr.name + ': ' + fr.chipLbl.toLowerCase() + ' · procesamiento ' + fr.prcLbl.toLowerCase() + '.' : SIN_DATO,
      }
      crumbs = [{ t: 'Línea de tiempo' }]
    } else if (st.kind === 'con') {
      hd = { chip: cuadra(cdDia.veredicto) ? 'chip-ok' : 'chip-err', st: ETIQUETA_VEREDICTO[cdDia.veredicto], sub: nombreCartera(cdDia.carteraId) + ' · ' + cd.cus + ' · ' + cd.acc + ' · corte ' + fecha(cdDia.corte), title: 'Caja ' + cd.acc + ' · ' + ETIQUETA_VEREDICTO[cdDia.veredicto] + '.' }
      crumbs = [{ t: 'Conciliación' }]
    } else {
      hd = es ? { chip: es.chip, st: es.prio, sub: es.bottom + ' · ' + es.ago, title: es.title } : { chip: 'chip-plain', st: 'Sin escalamientos', sub: '', title: 'Nada escalado' }
      crumbs = [{ t: 'Escalados a ti' }]
    }
    const typesN = { m: F.m.filter((s) => s.cls !== 'ok').length, s: F.s.filter((s) => s.cls !== 'ok').length, p: F.p.filter((s) => s.cls !== 'ok').length, c: ctl.length }
    const types2 = types.map((t, k) => ({ ...t, n: String(typesN[['m', 's', 'p', 'c'][k]]), pick: () => this.setState({ type: ['m', 's', 'p', 'c'][k], node: null }) }))
    const nd2 = {
      ...nd,
      cli: nd.cli.filter(passCli).map((c) => ({ ...c, sq: sqOf(c.c) })),
      items: nd.items.filter((x) => fCli === 'all' || x.cliN === fCli),
    }
    nd2.hasItems = nd2.items.length > 0
    nd2.noItems = nd2.items.length === 0
    nd2.isEq = nd.id === 'm-eq' || nd.id === 's-hom'
    const cl2 = { ...cl, flow: cl.flow.map((f) => ({ ...f, x: f.x.map((x) => ({ ...x, sq: sqOf(x.c) })) })) }
    const clis2 = clis.filter((c) => fCli === 'all' || c.n === fCli).map((c) => ({ ...c, mSq: sqOf(c.mc), sSq: sqOf(c.sc), pSq: sqOf(c.pc), eSq: sqOf(c.ec) }))
    const cust2 = cust.filter((r) => fCus === 'all' || r.c === fCus)
    const cartSel = CT.find((r) => r.id === st.cart) || CT[0]
    const nba = es
    const nbaGo = nba ? () => this.setState({ open: true, kind: 'esc', esc: nba.id }) : () => {}
    return {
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
      nbaCart: esCart,
      isCart: st.open && st.kind === 'cart',
      notCart: st.kind !== 'cart',
      cartId: cartSel.id,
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
      exportFlow,
      openAmp: () => this.setState({ open: true, kind: 'amp', from: 'page' }),
      isAmp: st.kind === 'amp',
      ampItems,
      ampItemsN: String(ampItems.length),
      ampFiles,
      clis: clis2,
      cliNote: st.kpi === 'd0' ? 'Filtrado por cuentas sin cuadrar · ' + n(clis2.length) + ' de ' + n(C.length) + ' clientes' : n(clis2.length) + ' clientes · ordenados por riesgo',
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
      team: D.equipo(),
      open: st.open,
      isNode: st.kind === 'node',
      isCli: st.kind === 'cli',
      isItem: st.kind === 'item',
      isEsc: st.kind === 'esc',
      nd: nd2,
      ntabs,
      nCli: st.ntab === 'cli',
      nReg: st.ntab === 'reg',
      cl: cl2,
      it,
      es,
      hd,
      crumbs,
      canBack,
      back,
      full: st.full,
      notFull: !st.full,
      drCls: st.full ? 'full' : '',
      fullLbl: st.full ? 'Reducir a panel' : 'Abrir a pantalla completa',
      toggleFull: () => this.setState({ full: !st.full }),
      close: () => this.setState({ open: false, full: false, kpi: null }),
      aviso: () => avisarAccion(),
      txt: {
        titular: D.titular(),
        encabezado: D.encabezado(),
        corte: fecha(DATOS.firma.corte),
        custodios: listaCustodios(),
        familias: listaFamilias(),
        resumenFlujo: n(DATOS.entregas.length) + ' archivos esperados en el período ' + DATOS.firma.periodo,
        nEntregas: n(DATOS.entregas.length),
      },
    }
  }
}

export default Component
