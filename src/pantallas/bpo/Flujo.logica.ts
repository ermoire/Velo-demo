// @ts-nocheck
// Flujo de ingesta · estado de la interfaz. Los archivos esperados salen de ./Flujo.datos (entregas de Quillay Patrimonial).
// Los hitos (inicio, límite, corte) salen de @/datos/ventanas, la única fuente de ventanas de entrega. La conciliación vive en su propia pantalla.
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import { fecha, numero } from '@/varenne/formato'
import { duracionPaso } from '@/datos/operacion'
import { DIA_VENTANA, FECHA_ENTREGA, ROTULO_VENTANAS, ventanaDe } from '@/datos/ventanas'
import {
  ARCHIVOS,
  CORTE,
  DIAS,
  FLUJO_NOMBRE,
  PRC_ETIQUETA,
  REC_ETIQUETA,
  esAlDia,
  esEspera,
  esRevisar,
  estadoFila,
  llegada,
  resultadoControl,
  resumenFlujo,
} from './Flujo.datos'

const IR_A_FLUJO = { cli: 'all', cus: 'all', sf: 'all', sel: null, sec: '' }
/** Eje de la línea de tiempo: de 06:00 a 12:00 (solo escala de dibujo). */
const EJE_INICIO = 360
const EJE_LARGO = 360
const px = (min) => Math.max(0, Math.min(100, ((min - EJE_INICIO) / EJE_LARGO) * 100))
/** Hitos de la ventana del custodio; «—» si no está declarada. */
const hitos = (a) => {
  const v = ventanaDe(a.custodioId)
  return v ? { ini: v.desde, lim: v.hasta, cor: v.corte } : { ini: '—', lim: '—', cor: '—' }
}
/** Hora de llegada; con la fecha si llegó otro día que el esperado. */
const horaLlegada = (a) => (a.dia && a.hora ? (a.dia === FECHA_ENTREGA ? a.hora : `${fecha(a.dia).slice(0, 5)} ${a.hora}`) : '—')
const hh = (n) => String(n).padStart(2, '0') + ':00'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = {
      date: DIAS[0] ?? CORTE,
      fl: 'mov',
      view: 'rec',
      cli: 'all',
      cus: 'all',
      sf: 'all',
      sel: null,
      sec: '',
      dtab: 'det',
    }
    /* entrar directo desde las fichas de Mi día */
    let go = ''
    try {
      go = window.__vkGo || (window.location.hash || '').replace('#', '')
    } catch (e) {}
    try {
      const g = window.sessionStorage.getItem('vk-go')
      if (g) {
        go = go || g
        window.sessionStorage.removeItem('vk-go')
      }
    } catch (e) {}
    if (go === 'saldos') this.state.fl = 'sal'
  }

  /* texto de la fila de la línea de tiempo cuando el archivo no llegó ese día */
  sinMarcador(a) {
    if (a.rec === 'miss') return 'No llegó'
    if (a.dia === null) return '—'
    return `Llegó el ${llegada(a)}`
  }

  renderVals() {
    const s = this.state
    const self = this
    const base = ARCHIVOS.filter((a) => a.fl === s.fl)
    const filtrados = base.filter(
      (a) => (s.cli === 'all' || a.cli === s.cli) && (s.cus === 'all' || a.cus === s.cus),
    )
    const cnt = {
      all: filtrados.length,
      prob: filtrados.filter(esRevisar).length,
      wait: filtrados.filter(esEspera).length,
      ok: filtrados.filter(esAlDia).length,
    }
    const shown = filtrados.filter(
      (a) =>
        s.sf === 'all' ||
        (s.sf === 'prob' && esRevisar(a)) ||
        (s.sf === 'wait' && esEspera(a)) ||
        (s.sf === 'ok' && esAlDia(a)),
    )
    const isRec = s.view === 'rec'
    const tab = (k) => {
      const n = ARCHIVOS.filter((a) => a.fl === k && esRevisar(a)).length
      return { on: String(s.fl === k), has: n > 0, n }
    }
    const t = { mov: tab('mov'), sal: tab('sal'), pre: tab('pre') }
    const hayFiltros = s.cli !== 'all' || s.cus !== 'all' || s.sf !== 'all'

    const rows = shown.map((a, i) => {
      const r = REC_ETIQUETA[a.rec]
      const p = PRC_ETIQUETA[a.proc]
      const est = estadoFila(a)
      const enDia = a.dia === s.date && a.min !== null
      const sub = a.archivo !== null ? `recibido el ${llegada(a)}` : a.rec === 'miss' ? 'sin archivo al corte' : ''
      const ctlOk = a.controles.filter((c) => c.resultado === 'pasa' || c.resultado === 'falla')
      const ex = { has: false, none: false, at: '', segs: [], cap: '', capCls: '', capTip: '', note: '' }
      if (a.archivo === null) {
        ex.none = true
        ex.note = 'Sin archivo no hay ejecución'
      } else if (!enDia) {
        ex.none = true
        ex.note = self.sinMarcador(a)
      } else {
        ex.has = true
        ex.at = a.hora
        ex.segs = ctlOk.map((c, k) => ({
          cls: c.resultado === 'falla' ? 'err' : 'ok',
          w: 84,
          t: c.qc,
          tip: `${c.qc} · ${c.nombre}: ${resultadoControl[c.resultado].l}. ${c.detalle}`,
          i: k,
        }))
        ex.cap = a.proc === 'ok' ? '✓' : '×'
        ex.capCls = a.proc === 'ok' ? 'ok' : 'err'
        ex.capTip = p.l
        ex.note = a.proc === 'ok' ? 'Controles sin falla' : 'Control con falla'
      }
      return {
        i,
        id: a.id,
        name: `${a.cus} · ${a.nombre}`,
        sub: a.archivo ? `${a.cli} · ${a.fmt} · ${a.archivo}` : `${a.cli} · sin archivo`,
        cli: a.cli,
        ...hitos(a),
        arrT: horaLlegada(a),
        isRec,
        isEx: !isRec,
        trCls: isRec ? '' : 'x',
        mk: enDia
          ? { x: px(a.min).toFixed(2), cls: a.rec, tip: `${a.cus} · ${a.nombre}: llegó a las ${a.hora} · ${r.l}` }
          : null,
        sinMk: self.sinMarcador(a),
        ex,
        chipCls: isRec ? r.c : p.c,
        chipLbl: isRec ? r.l : p.l,
        chipSub: isRec ? sub : a.archivo === null ? '' : a.proc === 'err' ? 'detalle en el panel' : '',
        stLbl: est.lbl,
        stCls: est.cls,
        stSub: a.proc === 'err' ? `${sub} · control con falla` : sub,
        stTip: `Recepción: ${r.l}${a.archivo ? ' · Controles: ' + p.l : ''}`,
        ver: a.version === null ? '—' : `v${a.version}`,
        verSub: a.version === null ? '' : a.version > 1 ? 'reemplaza a la v1' : 'original',
        canEsc: a.rec === 'miss',
        esc: (e) => {
          if (e && e.stopPropagation) e.stopPropagation()
          avisarAccion()
        },
        openAny: () => self.setState({ sel: a.id, sec: '', dtab: 'det' }),
        openW: () => self.setState({ sel: a.id, sec: 'w' }),
        openA: () => self.setState({ sel: a.id, sec: 'a' }),
        openE: () => self.setState({ sel: a.id, sec: 'e' }),
      }
    })

    const clientes = []
    const custodios = []
    base.forEach((a) => {
      if (!clientes.includes(a.cli)) clientes.push(a.cli)
      if (!custodios.includes(a.cus)) custodios.push(a.cus)
    })
    const sm = resumenFlujo(base, s.fl)
    const horas = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ x: ((i / 6) * 100).toFixed(2), t: hh(6 + i) }))
    const idxDia = DIAS.indexOf(s.date)
    const irTab = (fl) => () => self.setState({ fl, ...IR_A_FLUJO })

    const V = {
      meta: `Corte ${fecha(CORTE)} · lo que llegó, lo que falta y cómo se revisó cada archivo`,
      live: { cls: 'none', txt: 'Corte' },
      sum: sm.s,
      sumSub: sm.sub,
      ventanaLeyenda: `Inicio, Límite y Corte: ventana de cada custodio, ${DIA_VENTANA} (${fecha(FECHA_ENTREGA)}). ${ROTULO_VENTANAS}`,
      t,
      hasFilters: base.length > 0,
      goMov: irTab('mov'),
      goSal: irTab('sal'),
      goPre: irTab('pre'),
      sf: {
        all: String(s.sf === 'all'),
        prob: String(s.sf === 'prob'),
        wait: String(s.sf === 'wait'),
        ok: String(s.sf === 'ok'),
      },
      cnt,
      sfAll: () => self.setState({ sf: 'all' }),
      sfProb: () => self.setState({ sf: 'prob' }),
      sfWait: () => self.setState({ sf: 'wait' }),
      sfOk: () => self.setState({ sf: 'ok' }),
      cliOpts: [{ v: 'all', l: 'Cliente: todos', sel: s.cli === 'all' }].concat(
        clientes.map((c) => ({ v: c, l: c, sel: s.cli === c })),
      ),
      cusOpts: [{ v: 'all', l: 'Fuente: todas', sel: s.cus === 'all' }].concat(
        custodios.map((c) => ({ v: c, l: c, sel: s.cus === c })),
      ),
      onCli: (e) => self.setState({ cli: e.target.value }),
      onCus: (e) => self.setState({ cus: e.target.value }),
      clearF: () => self.setState({ cli: 'all', cus: 'all', sf: 'all' }),
      heroSub:
        s.date && DIAS.length
          ? `Llegadas del ${fecha(s.date)} · ${numero(String(filtrados.length))} archivos de ${FLUJO_NOMBRE[s.fl]}${isRec ? ' · hora de llegada de cada archivo' : ' · controles de cada archivo recibido'}`
          : '—',
      dayShort: DIAS.length ? fecha(s.date) : '—',
      prevOff: idxDia <= 0,
      nextOff: idxDia < 0 || idxDia >= DIAS.length - 1,
      prevDay: () => idxDia > 0 && self.setState({ date: DIAS[idxDia - 1] }),
      nextDay: () => idxDia < DIAS.length - 1 && self.setState({ date: DIAS[idxDia + 1] }),
      vRec: String(isRec),
      vEx: String(!isRec),
      vRecB: isRec,
      vExB: !isRec,
      goRec: () => self.setState({ view: 'rec' }),
      goEx: () => self.setState({ view: 'ex' }),
      expected: true,
      hours: isRec ? horas : [],
      hoursAll: horas,
      stateHead: isRec ? 'Estado de recepción' : 'Estado de los controles',
      rows,
      noRows: rows.length === 0,
      noRowsAction: base.length > 0 && hayFiltros,
      noRowsMsg:
        base.length === 0
          ? `No hay archivos de ${FLUJO_NOMBRE[s.fl]} en este corte.`
          : 'Ningún archivo cumple los filtros.',
      emptyT: '',
      emptyD: '',
      hasSel: false,
      d: {},
      close: () => self.setState({ sel: null, sec: '' }),
    }

    const a = s.sel ? ARCHIVOS.find((x) => x.id === s.sel) : null
    if (a) {
      const r = REC_ETIQUETA[a.rec]
      const p = PRC_ETIQUETA[a.proc]
      const dt = s.dtab || 'det'
      const sinArchivo = a.archivo === null
      const fallas = a.controles.filter((c) => c.resultado === 'falla')
      const val = a.controles.map((c) => ({
        id: c.qc,
        n: c.nombre,
        st: resultadoControl[c.resultado].l,
        cls: resultadoControl[c.resultado].c,
        det: c.detalle,
        sol: c.solucion ?? '—',
        solCls: c.resultado === 'falla' ? 'fl-solp' : '',
      }))
      V.hasSel = true
      V.d = {
        title: `${a.cus} · ${a.nombre}`,
        meta: `${a.cli}${sinArchivo ? '' : ' · ' + a.fmt} · período ${a.periodo} · corte ${fecha(CORTE)}`,
        cli: a.cli,
        recCls: r.c,
        recLbl: r.l,
        prcCls: p.c,
        prcLbl: p.l,
        indep: sinArchivo
          ? `El archivo no llegó. Sin archivo no hay controles ni cifras${a.itemId ? `; el caso ${a.itemId} sigue abierto en la cola` : ''}.`
          : `La recepción y los controles se evalúan por separado. Este archivo llegó el ${llegada(a)} (${r.l.toLowerCase()}) y ${a.proc === 'ok' ? 'sus controles pasan' : 'tiene un control con falla'}.`,
        dayLong: a.dia ? fecha(a.dia) : '—',
        hlW: s.sec === 'w' ? 'hl' : '',
        hlA: s.sec === 'a' ? 'hl' : '',
        hlE: s.sec === 'e' ? 'hl' : '',
        ...hitos(a),
        vNote: `${DIA_VENTANA} (${fecha(FECHA_ENTREGA)}) · ${ROTULO_VENTANAS}`,
        arrT: llegada(a),
        arrNote: sinArchivo ? (a.rec === 'miss' ? 'no llegó' : '—') : `estado según la fuente: ${r.l.toLowerCase()}`,
        art: a.id,
        cuenta: a.cuentaRef,
        periodo: a.periodo,
        ver: a.version === null ? '—' : `v${a.version}${a.version > 1 ? ' · reemplaza a la v1' : ' · original'}`,
        rows: a.filas === null ? '—' : numero(String(a.filas)),
        fmt: a.fmt,
        sha: a.sha === null ? '—' : `${a.sha.slice(0, 12)}…${a.sha.slice(-6)}`,
        evs: sinArchivo
          ? []
          : [
              { k: `${a.hora ?? '—'} · Recepción`, v: `${duracionPaso('recepcion')} · ${r.l}` },
              ...a.controles.map((c) => ({ k: `${c.qc} · ${c.nombre}`, v: c.resultado === 'no_aplica' ? 'No aplica' : `${duracionPaso(c.qc)} · ${resultadoControl[c.resultado].l}` })),
            ],
        hasEvs: !sinArchivo,
        noEventsMsg: 'El archivo no llegó: no hay etapas que registrar. El caso queda en la cola.',
        evSub: sinArchivo ? 'sin archivo' : `${a.controles.length + 1} etapas · ingesta automática`,
        pie: `Corte ${fecha(CORTE)}.`,
        tDet: String(dt === 'det'),
        tVal: String(dt === 'val'),
        isDet: dt === 'det',
        isVal: dt === 'val',
        goDet: () => self.setState({ dtab: 'det' }),
        goVal: () => self.setState({ dtab: 'val' }),
        val,
        noVal: val.length === 0,
        noValMsg: sinArchivo ? 'Sin archivo no se ejecutan controles.' : '—',
        valN: String(fallas.length),
        valSub: sinArchivo ? 'no se ejecutan sin archivo' : `${val.filter((v) => v.cls === 'c-ok').length} de ${val.length} pasan`,
        valLead: sinArchivo
          ? 'Sin archivo no hay controles: varenne no completa cifras con valores inventados.'
          : 'Los controles que corrieron sobre este archivo, con su resultado y la solución propuesta.',
        toCase: fallas.length
          ? `${fallas.length} ${fallas.length === 1 ? 'control con falla pasa' : 'controles con falla pasan'} a casuísticas`
          : 'Nada pasa a casuísticas',
        toCaseSub: fallas.length
          ? (fallas[0].solucion ?? '—') + (a.itemId ? ` · caso ${a.itemId}` : '')
          : sinArchivo
            ? `El archivo no llegó${a.itemId ? `; caso ${a.itemId}` : ''}.`
            : 'El archivo pasó todos los controles que le aplican.',
      }
    }
    return V
  }
}

export default Component
