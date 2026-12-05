// @ts-nocheck
// Flujo de ingesta · estado de la interfaz. Los archivos esperados salen de ./Flujo.datos (entregas de Quillay Patrimonial
// y archivos de precios de @/datos/ingesta). Los hitos (inicio, límite, corte) salen de @/datos/ventanas, la única fuente
// de ventanas de entrega. La conciliación vive en su propia pantalla.
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import { fecha, numero } from '@/varenne/formato'
import { REGLAS_EQUIVALENCIA, duracionPaso } from '@/datos/operacion'
import { duracionControlPrecio } from '@/datos/ingesta'
import { DIA_VENTANA, FECHA_ENTREGA, ROTULO_VENTANAS } from '@/datos/ventanas'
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

const IR_A_FLUJO = { cli: 'all', cus: 'all', sf: 'all', sel: null, sec: '', dper: 0 }
/** Eje de la línea de tiempo: de 06:00 a 12:00 (solo escala de dibujo). */
const EJE_INICIO = 360
const EJE_LARGO = 360
const px = (min) => Math.max(0, Math.min(100, ((min - EJE_INICIO) / EJE_LARGO) * 100))
const aMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
/** Hitos de la ventana del archivo; «—» si no está declarada. */
const hitos = (a) => (a.ventana ? { ...a.ventana } : { ini: '—', lim: '—', cor: '—' })
/** Hora de llegada; con la fecha si llegó otro día que el esperado. */
const horaLlegada = (a) => (a.dia && a.hora ? (a.dia === FECHA_ENTREGA ? a.hora : `${fecha(a.dia).slice(0, 5)} ${a.hora}`) : '—')
const hh = (n) => String(n).padStart(2, '0') + ':00'
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const mesDe = (iso) => `${MESES[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`
const ddmm = (iso) => fecha(iso).slice(0, 5)
const REC_PASADA = { a_tiempo: 'ok', tarde: 'late', faltante: 'miss' }
/** Segundos de un texto de duración «4 s». */
const seg = (d) => Number(String(d).replace(/[^0-9]/g, '')) || 1
const durDe = (a, qc) => (a.fl === 'pre' ? (duracionControlPrecio(qc) ?? duracionPaso(qc)) : duracionPaso(qc))
/** Distancia de la llegada a la hora límite o al corte, en minutos. */
function deltaLlegada(v, min) {
  if (!v || min === null) return ''
  const lim = aMin(v.lim)
  const cor = aMin(v.cor)
  if (min <= lim) return `${lim - min} min antes de la hora límite`
  if (min <= cor) return `${min - lim} min después de la hora límite`
  return `${min - cor} min después de la hora de corte`
}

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
      dper: 0,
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
    if (go === 'precios') this.state.fl = 'pre'
    if (go === 'validaciones') {
      // el primer archivo con un control con falla, abierto en su pestaña de validaciones
      const a = ARCHIVOS.find((x) => x.proc === 'err')
      if (a) Object.assign(this.state, { fl: a.fl, sel: a.id, dtab: 'val' })
    }
  }

  /* texto de la fila de la línea de tiempo cuando el archivo no llegó ese día */
  sinMarcador(a) {
    if (a.rec === 'miss') return 'No llegó'
    if (a.dia === null) return '—'
    return `Llegó el ${llegada(a)}`
  }

  /* bitácora de ejecución de un archivo recibido: recepción, cada control y el cierre del procesamiento */
  eventos(a) {
    if (a.archivo === null || a.min === null) return []
    const ref = (n) => `AUD-${(a.dia ?? '').slice(5).replace('-', '')}-${a.id}-${String(n).padStart(2, '0')}`
    let t = a.min * 60
    const hora = () => {
      const m = Math.floor(t / 60)
      return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
    }
    const ev = []
    let n = 0
    ev.push({
      t: hora(),
      stage: 'Recepción registrada',
      cls: 'c-ok',
      lbl: 'Correcto',
      dur: duracionPaso('recepcion'),
      note: `${a.archivo} · versión v${a.version} guardada con su huella (${numero(String(a.filas))} filas). No se modifica.`,
      who: 'Automatización · recepción',
      ref: ref(++n),
    })
    t += seg(duracionPaso('recepcion'))
    a.controles.forEach((c) => {
      const aplica = c.resultado === 'pasa' || c.resultado === 'falla'
      const d = aplica ? durDe(a, c.qc) : '—'
      ev.push({
        t: hora(),
        stage: `${c.qc} · ${c.nombre}`,
        cls: c.resultado === 'falla' ? 'c-err' : aplica ? 'c-ok' : 'c-pend',
        lbl: c.resultado === 'falla' ? 'Error' : aplica ? 'Correcto' : resultadoControl[c.resultado].l,
        dur: d,
        note: c.detalle,
        who: 'Automatización · validaciones',
        ref: ref(++n),
      })
      if (aplica) t += seg(d)
    })
    const falla = a.proc === 'err'
    ev.push({
      t: hora(),
      stage: 'Procesamiento finalizado',
      cls: falla ? 'c-err' : 'c-ok',
      lbl: falla ? 'Error' : 'Correcto',
      dur: '—',
      note: falla ? `Detenido: el control con falla pasa a casuísticas${a.itemId ? ` (caso ${a.itemId})` : ''}.` : 'Publicado para el cierre.',
      who: 'Automatización · motor de ingesta',
      ref: ref(++n),
    })
    return ev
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
    const diaEsperado = s.date === FECHA_ENTREGA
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
      const v = a.ventana
      const enDia = a.dia === s.date && a.min !== null
      const delta = a.dia === FECHA_ENTREGA ? deltaLlegada(v, a.min) : ''
      const sub = a.archivo !== null ? (delta || `llegó el ${llegada(a)}`) : a.rec === 'miss' ? 'sin archivo al corte' : ''
      const ctlOk = a.controles.filter((c) => c.resultado === 'pasa' || c.resultado === 'falla')
      const ex = { has: false, none: false, at: '', segs: [], cap: '', capCls: '', capTip: '', note: '' }
      if (a.archivo === null) {
        ex.none = true
        ex.note = 'Sin archivo no hay ejecución; no se generó ninguna cifra'
      } else if (!enDia) {
        ex.none = true
        ex.note = self.sinMarcador(a)
      } else {
        ex.has = true
        ex.at = a.hora
        const pasos = [{ qc: 'Recepción', d: duracionPaso('recepcion'), cls: 'ok', tip: `Recepción: ${duracionPaso('recepcion')} · ${r.l}` }].concat(
          ctlOk.map((c) => {
            const d = durDe(a, c.qc)
            return {
              qc: c.qc,
              d,
              cls: c.resultado === 'falla' ? 'err' : 'ok',
              tip: `${c.qc} · ${c.nombre}: ${d} · ${resultadoControl[c.resultado].l}. ${c.detalle}`,
            }
          }),
        )
        ex.segs = pasos.map((x, k) => ({ cls: x.cls, w: 84 + Math.min(seg(x.d), 8) * 4, t: `${x.qc} ${x.d}`, tip: x.tip, i: k }))
        ex.cap = a.proc === 'ok' ? '✓' : '×'
        ex.capCls = a.proc === 'ok' ? 'ok' : 'err'
        ex.capTip = p.l
        ex.note = a.proc === 'ok' ? 'Publicado' : 'Detenido en un control'
      }
      // marcador: la llegada si fue ese día; en el día esperado, un archivo que no llegó se marca en la hora de corte
      let mk = null
      if (enDia) mk = { x: px(a.min).toFixed(2), cls: a.rec, tip: `${a.cus} · ${a.nombre}: llegó a las ${a.hora} · ${r.l}` }
      else if (diaEsperado && a.rec === 'miss' && v) mk = { x: px(aMin(v.cor)).toFixed(2), cls: 'miss', tip: `${a.cus} · ${a.nombre}: no llegó antes de la hora de corte (${v.cor})` }
      const bandas = diaEsperado && v
      return {
        i,
        id: a.id,
        name: `${a.cus} · ${a.nombre}`,
        sub: `${a.cli} · ${a.fmt === '—' ? 'sin archivo' : a.fmt} por ${a.canal}`,
        cli: a.cli,
        ...hitos(a),
        arrT: horaLlegada(a),
        isRec,
        isEx: !isRec,
        trCls: isRec ? '' : 'x',
        bandas: !!bandas,
        pl: bandas ? { x: px(aMin(v.ini)).toFixed(2), w: (px(aMin(v.lim)) - px(aMin(v.ini))).toFixed(2), tip: `Ventana de recepción: de ${v.ini} a ${v.lim}` } : null,
        gr: bandas ? { x: px(aMin(v.lim)).toFixed(2), w: (px(aMin(v.cor)) - px(aMin(v.lim))).toFixed(2), tip: `Tolerancia: de ${v.lim} a ${v.cor} · después se declara no recibido` } : null,
        cut: bandas ? px(aMin(v.cor)).toFixed(2) : '',
        mk,
        sinMk: self.sinMarcador(a),
        otro: !mk && bandas ? { x: (px(aMin(v.cor)) + 1.5).toFixed(2), t: self.sinMarcador(a) } : null,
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
        openAny: () => self.setState({ sel: a.id, sec: '', dtab: 'det', dper: 0 }),
        openW: () => self.setState({ sel: a.id, sec: 'w', dtab: 'det', dper: 0 }),
        openA: () => self.setState({ sel: a.id, sec: 'a', dtab: 'det', dper: 0 }),
        openE: () => self.setState({ sel: a.id, sec: 'e', dtab: 'det', dper: 0 }),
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
      ventanaLeyenda: `Inicio, Límite y Corte: ventana de cada fuente, ${DIA_VENTANA} (${fecha(FECHA_ENTREGA)}). ${ROTULO_VENTANAS}`,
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
      cliVal: s.cli,
      cusVal: s.cus,
      onCli: (e) => self.setState({ cli: e.target.value }),
      onCus: (e) => self.setState({ cus: e.target.value }),
      clearF: () => self.setState({ cli: 'all', cus: 'all', sf: 'all' }),
      heroSub:
        s.date && DIAS.length
          ? `${diaEsperado ? 'Día de entrega' : 'Llegadas'} del ${fecha(s.date)} · ${numero(String(filtrados.length))} archivos de ${FLUJO_NOMBRE[s.fl]}${isRec ? (diaEsperado ? ' · ventanas de recepción y llegadas' : ' · llegadas fuera del día de entrega') : ' · recepción y controles de cada llegada'}`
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
      bandasB: isRec && diaEsperado,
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
      close: () => self.setState({ sel: null, sec: '', dper: 0 }),
    }

    const a = s.sel ? ARCHIVOS.find((x) => x.id === s.sel) : null
    if (a) {
      const p = PRC_ETIQUETA[a.proc]
      const dt = s.dtab || 'det'
      const v = a.ventana
      // períodos navegables: el corte vigente (0) y los cierres anteriores (1…n)
      const per = [{ cierre: CORTE, fecha: FECHA_ENTREGA, rec: a.rec, hora: a.dia === FECHA_ENTREGA ? a.hora : null, otroDia: a.dia && a.dia !== FECHA_ENTREGA ? llegada(a) : '' }].concat(
        a.historial.map((h) => ({ cierre: h.cierre, fecha: h.fecha, rec: REC_PASADA[h.recepcion], hora: h.hora, otroDia: '' })),
      )
      const ip = Math.min(Math.max(s.dper || 0, 0), per.length - 1)
      const cur = per[ip]
      const pasado = ip > 0
      const r = REC_ETIQUETA[cur.rec]
      const sinArchivo = pasado ? cur.rec === 'miss' : a.archivo === null
      const curMin = cur.hora ? aMin(cur.hora) : null
      const fallas = a.controles.filter((c) => c.resultado === 'falla')
      const val = a.controles.map((c, k) => {
        const aplica = c.resultado === 'pasa' || c.resultado === 'falla'
        return {
          id: c.qc,
          n: c.nombre,
          q: c.detalle,
          st: resultadoControl[c.resultado].l,
          cls: resultadoControl[c.resultado].c,
          det: c.resultado === 'pasa' ? 'Sin hallazgos' : c.resultado === 'falla' ? c.detalle : resultadoControl[c.resultado].l,
          sol: c.solucion ?? '—',
          solCls: c.resultado === 'falla' ? 'fl-solp' : '',
          ref: aplica && a.dia ? `QC-${a.dia.replace(/-/g, '')}-${a.id}-${String(k + 1).padStart(2, '0')}` : '—',
        }
      })
      const reglas =
        a.fl === 'mov' && a.archivo !== null && a.proc !== 'err'
          ? (() => {
              const rs = REGLAS_EQUIVALENCIA.filter((x) => x.custodioId === a.custodioId)
              return rs.length
                ? [
                    {
                      t: 'Equivalencias homologadas solas',
                      d: `Los códigos ya conocidos de ${a.cus} se tradujeron a su tipo en varenne sin intervención (${rs
                        .slice(0, 3)
                        .map((x) => `«${x.clave}»`)
                        .join(', ')}${rs.length > 3 ? '…' : ''}).`,
                      k: `${rs.length} reglas vigentes`,
                    },
                  ]
                : []
            })()
          : []
      const malos = per.filter((x) => x.rec === 'miss').map((x) => mesDe(x.cierre))
      const tardes = per.filter((x) => x.rec === 'late').length
      const evs = self.eventos(a)
      V.hasSel = true
      V.d = {
        title: `${a.cus} · ${a.nombre}`,
        meta: `${a.cli}${a.archivo ? ' · ' + a.fmt : ''} por ${a.canal} · período ${a.periodo} · corte ${fecha(CORTE)}`,
        cli: a.cli,
        recCls: r.c,
        recLbl: r.l,
        prcCls: p.c,
        prcLbl: p.l,
        showPrc: !pasado,
        // navegación por cierres
        perOpts: per.map((x, k) => ({ v: String(k), l: `Cierre de ${mesDe(x.cierre)}`, sel: k === ip })),
        perVal: String(ip),
        dLbl: `entrega esperada el ${fecha(cur.fecha)}`,
        isPast: pasado,
        dPrevOff: ip >= per.length - 1,
        dNextOff: ip === 0,
        dPrev: () => self.setState({ dper: Math.min(ip + 1, per.length - 1) }),
        dNext: () => self.setState({ dper: Math.max(ip - 1, 0) }),
        dSet: (e) => self.setState({ dper: Number(e.target.value) || 0 }),
        dToday: () => self.setState({ dper: 0 }),
        indep: pasado
          ? `Cierre de ${mesDe(cur.cierre)}: ${cur.rec === 'miss' ? 'el archivo no llegó antes de la hora de corte.' : `el archivo llegó el ${fecha(cur.fecha)} a las ${cur.hora} (${r.l.toLowerCase()}).`} Los controles y la bitácora de ese cierre quedan en su registro; aquí se ve la recepción.`
          : sinArchivo
            ? `El archivo no llegó antes de la hora de corte. Sin archivo no hay controles ni cifras: varenne no completa saldos con valores inventados${a.itemId ? `; el caso ${a.itemId} sigue abierto en la cola` : ''}.`
            : `La recepción y los controles se evalúan por separado. Este archivo llegó el ${llegada(a)} (${r.l.toLowerCase()}) y ${a.proc === 'ok' ? 'sus controles pasan' : 'tiene un control con falla'}.`,
        dayLong: fecha(cur.fecha),
        hlW: s.sec === 'w' ? 'hl' : '',
        hlA: s.sec === 'a' ? 'hl' : '',
        hlE: s.sec === 'e' ? 'hl' : '',
        ...hitos(a),
        hasMt: !!v,
        pl: v ? { x: px(aMin(v.ini)).toFixed(2), w: (px(aMin(v.lim)) - px(aMin(v.ini))).toFixed(2), tip: `Ventana de recepción: de ${v.ini} a ${v.lim}` } : {},
        gr: v ? { x: px(aMin(v.lim)).toFixed(2), w: (px(aMin(v.cor)) - px(aMin(v.lim))).toFixed(2), tip: `Tolerancia: de ${v.lim} a ${v.cor}` } : {},
        cut: v ? px(aMin(v.cor)).toFixed(2) : '0',
        mk:
          curMin !== null
            ? { x: px(curMin).toFixed(2), cls: cur.rec, tip: `Llegó a las ${cur.hora} · ${r.l}` }
            : v && cur.rec === 'miss'
              ? { x: px(aMin(v.cor)).toFixed(2), cls: 'miss', tip: r.l }
              : null,
        limNote: 'después de esta hora ya no es oportuno',
        corNote: 'sin archivo a esta hora se declara no recibido',
        iniNote: 'desde esta hora se espera el archivo',
        arrT: cur.hora ?? (cur.otroDia || 'Sin llegada'),
        arrNote:
          cur.hora !== null
            ? deltaLlegada(v, curMin) || r.l.toLowerCase()
            : cur.otroDia
              ? `fuera del día de entrega · ${r.l.toLowerCase()}`
              : 'no llegó al corte',
        art: a.entregaId,
        cuenta: a.cuentaRef,
        periodo: pasado ? cur.cierre.slice(0, 7) : a.periodo,
        ver: a.version === null ? '—' : `v${a.version}${a.version > 1 ? ' · reemplaza a la v1' : ' · original'}`,
        rows: a.filas === null ? '—' : numero(String(a.filas)),
        fmt: `${a.fmt} · ${a.canal}`,
        sha: a.sha === null ? '—' : `${a.sha.slice(0, 12)}…${a.sha.slice(-6)}`,
        who: a.archivo === null ? '—' : 'Automatización · recepción',
        calendario: a.calendario,
        archivoNombre: a.archivo ?? '—',
        events: evs,
        noEvents: evs.length === 0,
        noEventsMsg: 'No hay eventos: el archivo no llegó, así que no hubo recepción ni controles. El caso queda en la cola.',
        evSub: evs.length ? `${evs.length} eventos · ingesta automática` : 'sin eventos',
        hist: per
          .map((x, k) => ({
            cls: x.rec,
            d: ddmm(x.fecha),
            tip: `Cierre de ${mesDe(x.cierre)}, entrega del ${fecha(x.fecha)}: ${REC_ETIQUETA[x.rec].l}${x.hora ? ' · ' + x.hora : ''} · clic para ver ese cierre`,
            cur: k === ip ? 'cur' : '',
            pick: () => self.setState({ dper: k }),
          }))
          .reverse(),
        histN: per.length - 1,
        histNote:
          (malos.length
            ? `Sin llegar al corte: ${malos.join(', ')}. Cada incumplimiento se conserva aunque el archivo se haya procesado después. `
            : 'Ningún incumplimiento del corte en estos cierres. ') +
          (tardes ? `${tardes} ${tardes > 1 ? 'llegadas' : 'llegada'} después de la hora límite.` : ''),
        pie: `Corte ${fecha(CORTE)}. Todo evento queda en la bitácora con su fecha, su autor o automatización y su referencia.`,
        tDet: String(dt === 'det'),
        tVal: String(dt === 'val'),
        isDet: dt === 'det',
        isVal: dt === 'val',
        isDetCur: dt === 'det' && !pasado,
        goDet: () => self.setState({ dtab: 'det' }),
        goVal: () => self.setState({ dtab: 'val', dper: 0 }),
        val,
        noVal: val.length === 0,
        noValMsg: a.archivo === null ? 'Sin archivo no se ejecutan controles.' : '—',
        valN: String(fallas.length),
        valSub: a.archivo === null ? 'no se ejecutan sin archivo' : `${val.filter((x) => x.cls === 'c-ok').length} de ${val.length} pasan`,
        valLead:
          a.archivo === null
            ? 'Sin archivo no hay controles: varenne no completa cifras con valores inventados.'
            : 'Los controles que corrieron sobre este archivo: qué revisa cada uno, qué resolvió una regla y qué pasa a una persona.',
        rules: reglas,
        noRules: reglas.length === 0,
        toCase: fallas.length
          ? `${fallas.length} ${fallas.length === 1 ? 'control con falla pasa' : 'controles con falla pasan'} a casuísticas`
          : 'Nada pasa a casuísticas',
        toCaseSub: fallas.length
          ? (fallas[0].solucion ?? '—') + (a.itemId ? ` · caso ${a.itemId}` : '')
          : a.archivo === null
            ? `El archivo no llegó${a.itemId ? `; caso ${a.itemId}` : ''}.`
            : 'El archivo pasó todos los controles que le aplican.',
      }
    }
    return V
  }
}

export default Component
