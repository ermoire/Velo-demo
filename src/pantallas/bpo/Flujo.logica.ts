// @ts-nocheck
// Origen: Flujo.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = {
      dtOpen: false,
      mode: 'd',
      per: 'hoy',
      date: '2026-09-22',
      from: '2026-09-01',
      to: '2026-09-22',
      calY: 2026,
      calM: 8,
      fl: 'mov',
      view: 'rec',
      cli: 'all',
      cus: 'all',
      sf: 'all',
      sel: null,
      sec: '',
      rs: 'all',
      chkc: {},
      ln: null,
    }
    /* entrar directo a la conciliación desde las fichas de Mi día */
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
    if (go === 'validaciones') {
      this.state.fl = 'mov'
      this.state.sel = 'M4'
      this.state.dtab = 'val'
    }
  }

  dtVals(cfg) {
    const s = this.state,
      self = this
    const o = {
      dtOpen: !!s.dtOpen,
      dtToggle: function () {
        self.setState({ dtOpen: !s.dtOpen })
      },
      dateLabel: cfg.label,
      dtTitle: cfg.title || 'Período',
      dtNote: cfg.note || '',
      dtCustom: !!cfg.custom,
      dtMax: cfg.max || '',
      dtMin: cfg.min || '',
      dtFrom: s.from,
      dtTo: s.to,
      dtOnFrom: function (e) {
        self.setState({ from: e.target.value })
      },
      dtOnTo: function (e) {
        self.setState({ to: e.target.value })
      },
      dtApply: function () {
        self.setState({ per: 'propio', dtOpen: false })
      },
      dtModes: !!cfg.modes,
      dtM: { d: String(s.mode === 'd'), p: String(s.mode === 'p') },
      dtMd: function () {
        self.setState({ mode: 'd' })
      },
      dtMp: function () {
        self.setState({ mode: 'p' })
      },
      dtPresets: (cfg.presets || [])
        .filter(function (p) {
          return !(cfg.modes && p.m && p.m !== s.mode)
        })
        .map(function (p) {
          return {
            name: p.name,
            range: p.range,
            onStr: String(s.per === p.id),
            pick: function () {
              self.setState(Object.assign({ per: p.id, dtOpen: false }, p.set || {}))
            },
          }
        }),
      dtCal: !!cfg.cal && !(cfg.modes && s.mode === 'p'),
    }
    if (cfg.cal) {
      const y = s.calY,
        m = s.calM,
        first = new Date(y, m, 1),
        startDow = (first.getDay() + 6) % 7,
        nDays = new Date(y, m + 1, 0).getDate()
      const mn = [
        'enero',
        'febrero',
        'marzo',
        'abril',
        'mayo',
        'junio',
        'julio',
        'agosto',
        'septiembre',
        'octubre',
        'noviembre',
        'diciembre',
      ]
      const cells = []
      const rows = Math.ceil((startDow + nDays) / 7)
      for (let i = 0; i < rows * 7; i++) {
        const d = i - startDow + 1
        if (d < 1 || d > nDays) {
          cells.push({ d: '', cls: 'out', onStr: 'false', pick: function () {} })
          continue
        }
        const iso = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0')
        const dow = (startDow + d - 1) % 7,
          off = iso > cfg.maxIso || iso < cfg.minIso
        cells.push({
          d: d,
          cls: (dow > 4 ? 'wk ' : '') + (off ? 'off ' : '') + (iso === cfg.maxIso ? 'hoy' : ''),
          onStr: String(iso === s.date),
          pick: (function (iso2) {
            return function () {
              self.setState({ date: iso2, per: 'dia', dtOpen: false })
            }
          })(iso),
        })
      }
      o.calCells = cells
      o.calTitle = mn[m] + ' ' + y
      o.calPrev = function () {
        const d = new Date(y, m - 1, 1)
        self.setState({ calY: d.getFullYear(), calM: d.getMonth() })
      }
      o.calNext = function () {
        const d = new Date(y, m + 1, 1)
        self.setState({ calY: d.getFullYear(), calM: d.getMonth() })
      }
    } else {
      o.calCells = []
      o.calTitle = ''
      o.calPrev = function () {}
      o.calNext = function () {}
    }
    return o
  }

  /* ---------- fechas: "hoy" es fija (22 sep 2026) y el cálculo es solo de calendario ---------- */
  dn(iso) {
    const p = iso.split('-')
    return Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000
  }
  di(n) {
    return new Date(n * 86400000).toISOString().slice(0, 10)
  }
  isBd(n) {
    const w = (n + 4) % 7
    return w > 0 && w < 6
  }
  WD() {
    return ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
  }
  MN() {
    return [
      'enero',
      'febrero',
      'marzo',
      'abril',
      'mayo',
      'junio',
      'julio',
      'agosto',
      'septiembre',
      'octubre',
      'noviembre',
      'diciembre',
    ]
  }
  dparts(iso) {
    const n = this.dn(iso),
      p = iso.split('-')
    return { wd: this.WD()[(n + 4) % 7], d: +p[2], m: this.MN()[+p[1] - 1], y: p[0] }
  }
  dShort(iso) {
    const q = this.dparts(iso)
    return q.wd.slice(0, 3) + ' ' + q.d + ' ' + q.m.slice(0, 3)
  }
  dLong(iso) {
    const q = this.dparts(iso)
    return q.wd.charAt(0).toUpperCase() + q.wd.slice(1) + ' ' + q.d + ' de ' + q.m
  }
  HOL() {
    return {
      '2026-06-29': 'San Pedro y San Pablo',
      '2026-07-16': 'Virgen del Carmen',
      '2026-08-15': 'Asunción de la Virgen',
      '2026-09-18': 'Fiestas Patrias',
      '2026-09-19': 'Día de las Glorias del Ejército',
    }
  }
  info(iso) {
    const n = this.dn(iso),
      hol = this.HOL()[iso] || '',
      bd = this.isBd(n)
    return { iso: iso, n: n, hol: hol, bd: bd, expected: bd && !hol, today: iso === '2026-09-22' }
  }
  nextBd(iso) {
    let n = this.dn(iso) + 1
    for (let i = 0; i < 40; i++, n++) {
      const q = this.info(this.di(n))
      if (q.expected) return q.iso
    }
    return iso
  }
  prevBd(iso) {
    let n = this.dn(iso) - 1
    for (let i = 0; i < 40; i++, n--) {
      const q = this.info(this.di(n))
      if (q.expected) return q.iso
    }
    return iso
  }
  hs(s) {
    let h = 2166136261
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
    return h >>> 0
  }
  mm(s) {
    const p = s.split(':')
    return +p[0] * 60 + +p[1]
  }
  hm(n) {
    const h = Math.floor(n / 60),
      m = n % 60
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m
  }
  /* ---------- contratos de entrega: archivo, cliente, fuente, canal y los tres hitos (configuración de ejemplo) ---------- */
  FILES() {
    return [
      {
        fl: 'mov',
        id: 'M1',
        cli: 'Pondera',
        cus: 'BTG Pactual',
        name: 'Movimientos de caja',
        fmt: 'CSV',
        via: 'SFTP',
        ini: '07:00',
        lim: '07:30',
        cor: '08:30',
      },
      {
        fl: 'mov',
        id: 'M2',
        cli: 'Pondera',
        cus: 'BTG Pactual',
        name: 'Movimientos de valores',
        fmt: 'CSV',
        via: 'SFTP',
        ini: '07:00',
        lim: '07:30',
        cor: '08:30',
      },
      {
        fl: 'mov',
        id: 'M3',
        cli: 'Pondera',
        cus: 'Credicorp',
        name: 'Movimientos',
        fmt: 'XLSX',
        via: 'correo',
        ini: '07:30',
        lim: '08:15',
        cor: '09:15',
      },
      {
        fl: 'mov',
        id: 'M4',
        cli: 'Ameris',
        cus: 'MBI',
        name: 'Movimientos',
        fmt: 'CSV',
        via: 'SFTP',
        ini: '08:00',
        lim: '08:30',
        cor: '09:30',
      },
      {
        fl: 'sal',
        id: 'S1',
        cli: 'Pondera',
        cus: 'BTG Pactual',
        name: 'Posiciones',
        fmt: 'CSV',
        via: 'SFTP',
        ini: '06:30',
        lim: '07:00',
        cor: '08:00',
      },
      {
        fl: 'sal',
        id: 'S2',
        cli: 'Pondera',
        cus: 'BTG Pactual',
        name: 'Saldos de caja',
        fmt: 'CSV',
        via: 'SFTP',
        ini: '06:30',
        lim: '07:00',
        cor: '08:00',
      },
      {
        fl: 'sal',
        id: 'S3',
        cli: 'Pondera',
        cus: 'Credicorp',
        name: 'Posiciones y saldos',
        fmt: 'XLSX',
        via: 'correo',
        ini: '07:00',
        lim: '08:00',
        cor: '09:00',
      },
      {
        fl: 'sal',
        id: 'S4',
        cli: 'Ameris',
        cus: 'MBI',
        name: 'Posiciones y saldos',
        fmt: 'CSV',
        via: 'SFTP',
        ini: '07:30',
        lim: '08:30',
        cor: '09:30',
      },
      {
        fl: 'pre',
        id: 'P1',
        cli: 'Fuente común',
        cus: 'Banco Central',
        name: 'Dólar observado y UF',
        fmt: 'JSON',
        via: 'API',
        ini: '10:00',
        lim: '10:30',
        cor: '11:30',
      },
      {
        fl: 'pre',
        id: 'P2',
        cli: 'Fuente común',
        cus: 'CMF',
        name: 'Valor cuota de fondos mutuos',
        fmt: 'CSV',
        via: 'descarga',
        ini: '09:30',
        lim: '10:00',
        cor: '11:00',
      },
      {
        fl: 'pre',
        id: 'P3',
        cli: 'Fuente común',
        cus: 'Bolsa de Santiago',
        name: 'Cierre de renta variable',
        fmt: 'CSV',
        via: 'SFTP',
        ini: '07:30',
        lim: '08:00',
        cor: '09:00',
      },
      {
        fl: 'pre',
        id: 'P4',
        cli: 'Pondera',
        cus: 'BTG Pactual',
        name: 'Precios que informa el custodio',
        fmt: 'CSV',
        via: 'SFTP',
        ini: '07:00',
        lim: '07:30',
        cor: '08:30',
      },
      {
        fl: 'pre',
        id: 'P5',
        cli: 'Fuente común',
        cus: 'Proveedor de precios',
        name: 'Curvas y precios de renta fija',
        fmt: 'JSON',
        via: 'API',
        ini: '10:30',
        lim: '11:00',
        cor: '12:00',
      },
    ]
  }
  /* llegadas reales de algunos días (el resto se genera con una regla fija, solo para poder navegar) */
  SEED() {
    return {
      '2026-09-22': {
        M1: ['07:12', 'ok'],
        M2: ['07:48', 'ok'],
        M3: [null],
        M4: ['08:21', 'warn'],
        S1: ['06:48', 'ok'],
        S2: ['06:55', 'err'],
        S3: ['08:41', 'empty'],
        S4: ['08:14', 'ok'],
        P1: [null],
        P2: [null],
        P3: ['07:55', 'ok', 2, '08:40'],
        P4: ['07:20', 'ok'],
        P5: [null],
      },
      '2026-09-21': {
        M1: ['07:05', 'ok'],
        M2: ['07:09', 'ok'],
        M3: ['07:58', 'ok'],
        M4: ['08:52', 'ok'],
        S1: ['06:41', 'ok'],
        S2: ['06:44', 'ok'],
        S3: ['07:36', 'ok'],
        S4: ['08:02', 'ok'],
        P1: ['10:07', 'ok'],
        P2: ['09:41', 'ok'],
        P3: ['07:44', 'ok'],
        P4: ['07:11', 'ok'],
        P5: ['10:52', 'ok'],
      },
      '2026-09-17': {
        M1: ['07:18', 'ok'],
        M2: ['07:24', 'ok'],
        M3: ['09:48', 'ok'],
        M4: ['08:12', 'warn'],
        S1: ['06:52', 'ok'],
        S2: ['06:58', 'ok'],
        S3: [null],
        S4: ['08:19', 'ok'],
        P1: ['10:21', 'ok'],
        P2: ['10:26', 'ok'],
        P3: ['07:50', 'ok'],
        P4: ['07:25', 'ok'],
        P5: ['11:20', 'ok'],
      },
    }
  }
  arrFor(iso, f) {
    const X = this.SEED()[iso]
    if (X && X[f.id]) {
      const a = X[f.id]
      return {
        arr: a[0] ? this.mm(a[0]) : null,
        proc: a[1] || 'ok',
        ver: a[2] || 1,
        vat: a[3] || '',
      }
    }
    const h = this.hs(iso + f.id),
      r1 = h % 100,
      ini = this.mm(f.ini),
      lim = this.mm(f.lim),
      cor = this.mm(f.cor)
    let arr
    if (r1 < 4) arr = null
    else if (r1 < 8) arr = cor + 6 + ((h >> 4) % 36)
    else if (r1 < 24) arr = lim + 1 + ((h >> 4) % Math.max(cor - lim - 1, 1))
    else arr = ini + 3 + ((h >> 4) % Math.max(lim - ini - 3, 1))
    const r2 = (h >> 9) % 100,
      proc = arr == null ? 'none' : r2 < 4 ? 'err' : r2 < 12 ? 'warn' : r2 < 14 ? 'empty' : 'ok'
    return { arr: arr, proc: proc, ver: 1, vat: '' }
  }
  /* estado de recepción: depende solo de los hitos y de la llegada, nunca del resultado del procesamiento */
  recOf(f, arr, now) {
    const ini = this.mm(f.ini),
      lim = this.mm(f.lim),
      cor = this.mm(f.cor)
    if (arr != null) return arr <= lim ? 'ok' : arr <= cor ? 'late' : 'after'
    if (now == null) return 'miss'
    return now < ini ? 'pend' : now <= lim ? 'win' : now <= cor ? 'delay' : 'miss'
  }
  REC() {
    return {
      pend: { l: 'Pendiente de ventana', c: 'c-pend' },
      win: { l: 'En ventana de recepción', c: 'c-proc' },
      delay: { l: 'Atrasado', c: 'c-wait' },
      miss: { l: 'No recibido al corte', c: 'c-err' },
      ok: { l: 'Recibido oportunamente', c: 'c-ok' },
      late: { l: 'Recibido con retraso', c: 'c-wait' },
      after: { l: 'Recibido después del corte', c: 'c-err' },
    }
  }
  PRC() {
    return {
      ok: { l: 'Finalizado', c: 'c-ok' },
      warn: { l: 'Finalizado con advertencias', c: 'c-stale' },
      err: { l: 'Con error', c: 'c-err' },
      empty: { l: 'Rechazado · archivo vacío', c: 'c-err' },
      none: { l: 'Sin ejecución', c: 'c-pend' },
    }
  }
  evalOne(f, iso) {
    const q = this.info(iso),
      now = q.today ? 642 : null,
      a = this.arrFor(iso, f)
    const arr = a.arr,
      rec = this.recOf(f, arr, now),
      proc = arr == null ? 'none' : a.proc
    return { f: f, iso: iso, arr: arr, rec: rec, proc: proc, ver: a.ver, vat: a.vat, now: now }
  }
  evalDay(iso, flow) {
    const self = this
    return this.FILES()
      .filter(function (f) {
        return !flow || f.fl === flow
      })
      .map(function (f) {
        return self.evalOne(f, iso)
      })
  }
  isProb(x) {
    return (
      x.rec === 'late' ||
      x.rec === 'after' ||
      x.rec === 'miss' ||
      x.rec === 'delay' ||
      x.proc === 'err' ||
      x.proc === 'warn' ||
      x.proc === 'empty'
    )
  }
  isWait(x) {
    return x.rec === 'pend' || x.rec === 'win'
  }
  /* eventos de ejecución de un archivo recibido */
  events(x) {
    const f = x.f,
      h = this.hs(x.iso + f.id),
      ev = [],
      t0 = x.arr,
      ref = function (n) {
        return 'AUD-' + x.iso.slice(5).replace('-', '') + '-' + f.id + '-' + (n < 10 ? '0' : '') + n
      }
    if (t0 == null) return ev
    const q = 1 + (h % 3),
      pd = 1 + ((h >> 3) % 3),
      vd = 1 + ((h >> 6) % 4),
      rows = 400 + (h % 2400)
    let n = 0
    ev.push({
      t: t0 - 1,
      st: 'ok',
      stage: 'Archivo detectado',
      dur: null,
      note:
        'Se encontró ' +
        f.fmt +
        ' en ' +
        (f.via === 'correo'
          ? 'el buzón de ingesta'
          : f.via === 'API'
            ? 'la respuesta de la API'
            : f.via === 'descarga'
              ? 'la descarga programada'
              : 'el SFTP') +
        '.',
      who: 'Automatización · detector',
      ref: ref(++n),
    })
    ev.push({
      t: t0,
      st: 'ok',
      stage: 'Recepción registrada',
      dur: null,
      note: 'Versión v' + x.ver + ' guardada con su huella. No se modifica.',
      who: 'Automatización · recepción',
      ref: ref(++n),
    })
    if (x.ver > 1)
      ev.push({
        t: this.mm(x.vat),
        st: 'warn',
        stage: 'Recepción registrada',
        dur: null,
        note:
          'Llegó la v' +
          x.ver +
          ' y reemplaza a la v1. Ambas se conservan; se procesa la v' +
          x.ver +
          '.',
        who: 'Automatización · recepción',
        ref: ref(++n),
      })
    const s0 = t0 + q
    ev.push({
      t: s0,
      st: 'ok',
      stage: 'Inicio de procesamiento',
      dur: q,
      note: 'Esperó ' + q + ' min en la cola.',
      who: 'Automatización · motor de ingesta',
      ref: ref(++n),
    })
    if (x.proc === 'empty') {
      ev.push({
        t: s0 + pd,
        st: 'err',
        stage: 'Lectura y normalización',
        dur: pd,
        note: 'El archivo no trae filas. No se genera ningún saldo ni movimiento para compensar.',
        who: 'Automatización · motor de ingesta',
        ref: ref(++n),
      })
      ev.push({
        t: s0 + pd,
        st: 'err',
        stage: 'Error o advertencia',
        dur: null,
        note: 'Archivo recibido vacío: es distinto de un archivo que no llegó.',
        who: 'Automatización · motor de ingesta',
        ref: ref(++n),
      })
      ev.push({
        t: s0 + pd + 1,
        st: 'err',
        stage: 'Procesamiento finalizado',
        dur: null,
        note: 'Rechazado. Se pidió reenvío a la fuente.',
        who: 'Automatización · motor de ingesta',
        ref: ref(++n),
      })
      return ev
    }
    ev.push({
      t: s0 + pd,
      st: 'ok',
      stage: 'Lectura y normalización',
      dur: pd,
      note: this.fx(rows) + ' filas leídas y llevadas al formato de varenne.',
      who: 'Automatización · motor de ingesta',
      ref: ref(++n),
    })
    const sv = s0 + pd
    if (x.proc === 'err') {
      ev.push({
        t: sv + vd,
        st: 'err',
        stage: 'Validaciones',
        dur: vd,
        note: 'QC-03 · caja: el total del archivo no coincide con la suma del detalle.',
        who: 'Automatización · validaciones',
        ref: ref(++n),
      })
      ev.push({
        t: sv + vd,
        st: 'err',
        stage: 'Error o advertencia',
        dur: null,
        note: 'Diferencia de 1.250 CLP entre el total y el detalle. No se publica.',
        who: 'Automatización · validaciones',
        ref: ref(++n),
      })
      ev.push({
        t: sv + vd + 1,
        st: 'warn',
        stage: 'Reintento o reproceso',
        dur: null,
        note:
          x.now != null
            ? 'Reintento 1 programado para las 10:30.'
            : 'Se reprocesó con la corrección de la fuente.',
        who: 'Automatización · motor de ingesta',
        ref: ref(++n),
      })
      return ev
    }
    if (x.proc === 'warn') {
      ev.push({
        t: sv + vd,
        st: 'warn',
        stage: 'Validaciones',
        dur: vd,
        note: 'Todas las reglas corrieron; 2 hallazgos que no detienen el proceso.',
        who: 'Automatización · validaciones',
        ref: ref(++n),
      })
      ev.push({
        t: sv + vd,
        st: 'warn',
        stage: 'Error o advertencia',
        dur: null,
        note: 'MOV-F03 · 2 instrumentos sin equivalencia: pasan a la cola de homologación.',
        who: 'Automatización · validaciones',
        ref: ref(++n),
      })
    } else
      ev.push({
        t: sv + vd,
        st: 'ok',
        stage: 'Validaciones',
        dur: vd,
        note: 'Todas las reglas corrieron sin hallazgos.',
        who: 'Automatización · validaciones',
        ref: ref(++n),
      })
    ev.push({
      t: sv + vd + 1,
      st: x.proc === 'warn' ? 'warn' : 'ok',
      stage: 'Procesamiento finalizado',
      dur: null,
      note: x.proc === 'warn' ? 'Publicado con 2 advertencias abiertas.' : 'Publicado para el PMS.',
      who: 'Automatización · motor de ingesta',
      ref: ref(++n),
    })
    return ev
  }
  fx(x) {
    return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }
  px(m) {
    return Math.max(0, Math.min(100, ((m - 360) / 360) * 100))
  }
  lst(a) {
    return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]
  }
  cap(s) {
    return s.charAt(0).toUpperCase() + s.slice(1)
  }
  /* la frase que resume el día */
  sumFor(base, q, flow) {
    const self = this,
      nm = function (x) {
        return x.f.name + ' de ' + x.f.cus
      }
    const day = q.today ? 'hoy' : 'el ' + this.dLong(q.iso).toLowerCase()
    const n = base.length,
      got = base.filter(function (x) {
        return x.arr != null
      }).length
    const g = function (k) {
      return base.filter(function (x) {
        return x.rec === k
      })
    }
    const miss = g('miss'),
      dly = g('delay'),
      aft = g('after'),
      lat = g('late'),
      wt = base.filter(function (x) {
        return self.isWait(x)
      })
    const pe = base.filter(function (x) {
      return x.proc === 'err' || x.proc === 'empty'
    })
    let s =
      'Llegaron ' + got + ' de ' + n + ' archivos esperados' + (q.today ? ' hasta ahora' : '') + '.'
    const parts = []
    if (miss.length)
      parts.push(
        this.lst(miss.map(nm)) + (miss.length > 1 ? ' no llegaron' : ' no llegó') + ' al corte',
      )
    if (dly.length)
      parts.push(this.lst(dly.map(nm)) + (dly.length > 1 ? ' van atrasados' : ' va atrasado'))
    if (aft.length)
      parts.push(
        this.lst(aft.map(nm)) + (aft.length > 1 ? ' llegaron' : ' llegó') + ' después del corte',
      )
    if (lat.length)
      parts.push(lat.length + (lat.length > 1 ? ' llegaron con retraso' : ' llegó con retraso'))
    if (pe.length)
      parts.push(
        pe.length + (pe.length > 1 ? ' se detuvieron al procesar' : ' se detuvo al procesar'),
      )
    if (parts.length) s += ' ' + this.cap(parts.join('; ')) + '.'
    else s += ' Todo llegó dentro del plazo y se procesó sin problemas.'
    let sub = ''
    if (wt.length)
      sub =
        wt.length +
        (wt.length > 1 ? ' archivos todavía están en plazo.' : ' archivo todavía está en plazo.') +
        ' '
    sub += q.today
      ? 'La hora actual de ejemplo es 10:42.'
      : 'Es un día cerrado: se muestra lo que ocurrió, sin hora actual.'
    return { s: s, sub: sub }
  }
  openSel(id, sec) {
    return function () {
      this.setState({ sel: id, sec: sec })
    }
  }

  /* ---------- conciliación (MEJ-003): datos de ejemplo, catálogo de glosas y modelo de la pestaña ---------- */
  CONC() {
    return {
      '2026-09-22': {
        asof: '2026-09-21',
        runs: [
          {
            cus: 'MBI',
            cli: 'Ameris',
            asof: '2026-09-21',
            state: 'fin',
            run: 'CONC-20260922-749',
            snap: 'SNP-20260921-7D59',
            files: [
              ['Movimientos', 'v1', '22/09 08:21', 'fac066d97c1f…'],
              ['Posiciones y saldos', 'v1', '22/09 08:14', '82e8f7bd6bbe…'],
              [
                'Cierre de renta variable · Bolsa de Santiago',
                'v2',
                '22/09 07:55',
                '771d61f0f7ee…',
              ],
              ['Dólar observado y UF · Banco Central', 'v1', '22/09 10:07', '9aadd101ad27…'],
            ],
            lines: [
              {
                res: 'J',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-1',
                asset: 'BCI',
                name: 'Banco BCI',
                ccy: 'CLP',
                qC: '12.000',
                qV: '12.000',
                dq: '0',
                pC: '34.888,2100',
                pV: '34.675,3900',
                dp: '+212,8200',
                mC: '418.658.520,00',
                mV: '416.104.680,00',
                dm: '+2.553.840,00',
                code: 'JUS-001',
                glosa:
                  'Precio desfasado. Varenne utiliza el precio del 17/09 y el custodio informa el del 21/09.',
                rule: 'JUS-001',
                key: 'MBIBCI',
                det: {
                  px: [
                    ['varenne', '34.675,3900', '17/09', 'Bolsa de Santiago · cierre'],
                    ['Custodio', '34.888,2100', '21/09', 'MBI · cierre'],
                  ],
                  evid: [
                    ['Fecha de posición requerida', '21/09'],
                    ['Precio de varenne', '34.675,3900 CLP · del 17/09'],
                    ['Precio del custodio', '34.888,2100 CLP · del 21/09'],
                    ['Cantidad', '12.000 en ambos lados'],
                    ['Diferencia de precio', '+212,8200'],
                    [
                      'Causa del desfase',
                      'El precio de BCI del 21/09 llegó en la v2 del cierre de renta variable (08:40); la posición se calculó con la v1, que no lo traía, y varenne mantuvo el último valor disponible, del 17/09.',
                    ],
                  ],
                  note: 'Un precio que no está desfasado no justifica una diferencia por sí mismo; aquí las dos fechas son distintas y la diferencia cuadra con ese desfase.',
                  head: 'Precio desfasado. Varenne utiliza el precio del 17/09 y el custodio informa el del 21/09.',
                  expl: 'La diferencia de +2.553.840,00 CLP (12.000 × +212,8200) se explica completa por la fecha del precio. Diferencia sin explicar: 0,00.',
                },
                hist: [
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                  ['21/09', 'J'],
                ],
              },
              {
                res: 'J',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-1',
                asset: 'CMPC',
                name: 'Empresas CMPC',
                ccy: 'CLP',
                qC: '30.550',
                qV: '30.500',
                dq: '+50',
                pC: '1.483,4000',
                pV: '1.483,4000',
                dp: '0,0000',
                mC: '45.317.870,00',
                mV: '45.243.700,00',
                dm: '+74.170,00',
                code: 'JUS-002',
                glosa:
                  'Movimiento no informado. Diferencia de 50 unidades entre la posición calculada y la informada por el custodio.',
                rule: 'JUS-002',
                key: 'MBICMPC',
                det: {
                  evid: [
                    ['Posición de varenne', '30.500 unidades al 21/09'],
                    ['Posición del custodio', '30.550 unidades al 21/09'],
                    ['Movimientos registrados desde el último cuadre', 'Ninguno'],
                    [
                      'Otras causas revisadas',
                      'Precio sin diferencia · sin evento corporativo · sin liquidación pendiente · equivalencia vigente',
                    ],
                    ['Diferencia de cantidad', '+50 unidades'],
                  ],
                  note: 'El movimiento aún no fue localizado. Se pidió confirmación al custodio; si llega, el período afectado se reprocesa y esta línea cambia.',
                  head: 'Movimiento no informado. Diferencia de 50 unidades entre la posición calculada y la informada por el custodio.',
                  expl: 'La glosa describe la ausencia de un movimiento; no confirma que exista una transacción. Valor de la diferencia: +74.170,00 CLP (50 × 1.483,4000).',
                },
                hist: [
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                  ['21/09', 'J'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-1',
                asset: 'ENELCHILE',
                name: 'Enel Chile',
                ccy: 'CLP',
                qC: '410.000',
                qV: '410.000',
                dq: '0',
                pC: '62,7200',
                pV: '62,7200',
                dp: '0,0000',
                mC: '25.715.200,00',
                mV: '25.715.200,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'MBIENELCHILE',
                det: {},
                hist: [
                  ['11/09', 'J'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                  ['21/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-1',
                asset: 'BONO BCH-29',
                name: 'Bono Banco de Chile 2029',
                ccy: 'CLP',
                qC: '800',
                qV: '800',
                dq: '0',
                pC: '981.960,2500',
                pV: '981.960,2500',
                dp: '0,0000',
                mC: '785.568.200,00',
                mV: '785.568.200,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'MBIBONO BCH-29',
                det: {},
                hist: [
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'J'],
                  ['21/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-1',
                asset: 'CAJA CLP',
                name: 'Caja en pesos',
                ccy: 'CLP',
                qC: '52.310.000',
                qV: '52.310.000',
                dq: '0',
                pC: '1,0000',
                pV: '1,0000',
                dp: '0,0000',
                mC: '52.310.000,00',
                mV: '52.310.000,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-03',
                key: 'MBICAJA CLP',
                det: {},
                hist: [
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                  ['21/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio B · …1032-2',
                asset: 'VOO',
                name: 'ETF S&P 500',
                ccy: 'CLP',
                qC: '85',
                qV: '85',
                dq: '0',
                pC: '505.419,7032',
                pV: '505.419,7020',
                dp: '+0,0012',
                mC: '42.960.674,77',
                mV: '42.960.674,67',
                dm: '+0,10',
                code: '',
                glosa: 'Dentro de tolerancia (±0,50 CLP por línea)',
                rule: 'QC-02',
                key: 'MBIVOO',
                det: {},
                hist: [
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'J'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                  ['21/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio B · …1032-2',
                asset: 'QQQ',
                name: 'ETF Nasdaq 100',
                ccy: 'CLP',
                qC: '40',
                qV: '40',
                dq: '0',
                pC: '446.238,9860',
                pV: '446.238,9860',
                dp: '0,0000',
                mC: '17.849.559,44',
                mV: '17.849.559,44',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'MBIQQQ',
                det: {},
                hist: [
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                  ['21/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio B · …1032-2',
                asset: 'CAJA CLP',
                name: 'Caja en pesos',
                ccy: 'CLP',
                qC: '8.120.500',
                qV: '8.120.500',
                dq: '0',
                pC: '1,0000',
                pV: '1,0000',
                dp: '0,0000',
                mC: '8.120.500,00',
                mV: '8.120.500,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-03',
                key: 'MBICAJA CLP',
                det: {},
                hist: [
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                  ['21/09', 'C'],
                ],
              },
            ],
            n: 8,
            nj: 2,
            nc: 6,
          },
        ],
      },
      '2026-09-21': {
        asof: '2026-09-17',
        runs: [
          {
            cus: 'BTG Pactual',
            cli: 'Pondera',
            asof: '2026-09-17',
            state: 'fin',
            run: 'CONC-20260921-C1E',
            snap: 'SNP-20260917-EB7D',
            files: [
              ['Movimientos de caja', 'v1', '21/09 07:05', 'df27cb8938be…'],
              ['Movimientos de valores', 'v1', '21/09 07:09', 'b1220157d822…'],
              ['Posiciones', 'v1', '21/09 06:41', '8f6df98ea776…'],
              ['Saldos de caja', 'v1', '21/09 06:44', '754efeb83b8b…'],
              ['Precios que informa el custodio', 'v1', '21/09 07:11', 'd49b68f09262…'],
              [
                'Cierre de renta variable · Bolsa de Santiago',
                'v1',
                '21/09 07:44',
                '548b2f26e836…',
              ],
              ['Dólar observado y UF · Banco Central', 'v1', '21/09 10:07', '7a4bd6d05bd6…'],
            ],
            lines: [
              {
                res: 'J',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Moderada · …4471-02',
                asset: 'SQM-B',
                name: 'SQM serie B',
                ccy: 'CLP',
                qC: '4.200',
                qV: '4.200',
                dq: '0',
                pC: '37.922,6000',
                pV: '37.691,2700',
                dp: '+231,3300',
                mC: '159.274.920,00',
                mV: '158.303.334,00',
                dm: '+971.586,00',
                code: 'JUS-001',
                glosa:
                  'Precio desfasado. Varenne utiliza el precio del 16/09 y el custodio informa el del 17/09.',
                rule: 'JUS-001',
                key: 'BTG PactualSQM-B',
                det: {
                  px: [
                    ['varenne', '37.691,2700', '16/09', 'Bolsa de Santiago · cierre'],
                    ['Custodio', '37.922,6000', '17/09', 'BTG Pactual · cierre'],
                  ],
                  evid: [
                    ['Fecha de posición requerida', '17/09'],
                    ['Precio de varenne', '37.691,2700 CLP · del 16/09'],
                    ['Precio del custodio', '37.922,6000 CLP · del 17/09'],
                    ['Cantidad', '4.200 en ambos lados'],
                    ['Diferencia de precio', '+231,3300'],
                    [
                      'Causa del desfase',
                      'El precio del 17/09 de la fuente de varenne no estaba cargado al calcular la posición; se usó el último valor disponible, del 16/09.',
                    ],
                  ],
                  note: 'Un precio que no está desfasado no justifica una diferencia por sí mismo; aquí las dos fechas son distintas y la diferencia cuadra con ese desfase.',
                  head: 'Precio desfasado. Varenne utiliza el precio del 16/09 y el custodio informa el del 17/09.',
                  expl: 'La diferencia de +971.586,00 CLP (4.200 × +231,3300) se explica completa por la fecha del precio. Diferencia sin explicar: 0,00.',
                },
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'J'],
                ],
              },
              {
                res: 'J',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Moderada · …4471-02',
                asset: 'COPEC',
                name: 'Empresas Copec',
                ccy: 'CLP',
                qC: '2.850',
                qV: '4.850',
                dq: '−2.000',
                pC: '6.173,9900',
                pV: '6.173,9900',
                dp: '0,0000',
                mC: '17.595.871,50',
                mV: '29.943.851,50',
                dm: '−12.347.980,00',
                code: 'JUS-007',
                glosa:
                  'Movimiento pendiente de liquidación. Compra de 2.000 del 17/09 que liquida el 22/09.',
                rule: 'JUS-007',
                key: 'BTG PactualCOPEC',
                det: {
                  mov: [['17/09', 'Compra', '+2.000', 'TRD-B85680', 'Liquida 22/09']],
                  evid: [
                    ['Operación', 'Compra de 2.000 · 17/09'],
                    [
                      'Ciclo de liquidación',
                      'T+2 hábiles (Chile; parámetro por mercado con vigencia)',
                    ],
                    ['Liquida el', '22/09'],
                    ['Posición de varenne', '4.850 (a fecha de operación)'],
                    ['Posición del custodio', '2.850 (a fecha de liquidación)'],
                  ],
                  note: 'La línea queda como está hasta la liquidación; ese día debería cuadrar.',
                  head: 'Movimiento pendiente de liquidación. Compra de 2.000 del 17/09 que liquida el 22/09.',
                  expl: 'varenne registra la compra a la fecha de operación y el custodio la suma al liquidar. Diferencia de −2.000 unidades (−12.347.980,00 CLP); sin explicar: 0.',
                },
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'J'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'J'],
                ],
              },
              {
                res: 'C',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Moderada · …4471-02',
                asset: 'FALABELLA',
                name: 'Falabella',
                ccy: 'CLP',
                qC: '18.400',
                qV: '18.400',
                dq: '0',
                pC: '2.999,4600',
                pV: '2.999,4600',
                dp: '0,0000',
                mC: '55.190.064,00',
                mV: '55.190.064,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'BTG PactualFALABELLA',
                det: {},
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'J'],
                  ['17/09', 'C'],
                ],
              },
              {
                res: 'J',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Moderada · …4471-02',
                asset: 'CENCOSUD',
                name: 'Cencosud',
                ccy: 'CLP',
                qC: '18.000',
                qV: '21.000',
                dq: '−3.000',
                pC: '1.480,5900',
                pV: '1.480,5900',
                dp: '0,0000',
                mC: '26.650.620,00',
                mV: '31.092.390,00',
                dm: '−4.441.770,00',
                code: 'JUS-003',
                glosa:
                  'Movimiento informado con retraso. Venta de 3.000 del 15/09 que el custodio informó el 21/09.',
                rule: 'JUS-003',
                key: 'BTG PactualCENCOSUD',
                det: {
                  mov: [['15/09', 'Venta', '−3.000', 'TRD-0C9454', 'Recibido 21/09 07:09']],
                  rep: [
                    [
                      'Corrida original',
                      '17/09 18:40',
                      'Justificado · JUS-002 Movimiento no informado',
                      'Se conserva',
                    ],
                    [
                      'Reproceso',
                      '21/09 09:12',
                      'En cola',
                      'Al publicarse con el movimiento, la línea debería cuadrar. Si queda un residual, no se cierra sola.',
                    ],
                  ],
                  evid: [
                    [
                      'Movimiento',
                      'Venta de 3.000 · fecha de operación 15/09 · fecha de liquidación 17/09',
                    ],
                    ['Recibido el', '21/09 07:09 · Movimientos de valores v1'],
                    [
                      'Posición de varenne',
                      'Calculada el 17/09 18:40, antes de que llegara el movimiento',
                    ],
                    [
                      'Validación',
                      'Identidad del instrumento, fechas, cantidad y signo coinciden con la posición del custodio',
                    ],
                  ],
                  note: 'El resultado anterior y el nuevo quedan guardados. No se cierra automáticamente si el reproceso deja diferencias sin explicar.',
                  head: 'Movimiento informado con retraso. Venta de 3.000 del 15/09 que el custodio informó el 21/09.',
                  expl: 'La diferencia de −3.000 unidades (−4.441.770,00 CLP) coincide con el movimiento recibido tarde. Diferencia sin explicar: 0.',
                },
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'J'],
                  ['16/09', 'C'],
                  ['17/09', 'J'],
                ],
              },
              {
                res: 'C',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Moderada · …4471-02',
                asset: 'FM-RLA',
                name: 'FM Renta Local serie A',
                ccy: 'CLP',
                qC: '1.254,3210',
                qV: '1.254,3210',
                dq: '0,0000',
                pC: '2.223,8697',
                pV: '2.223,8697',
                dp: '0,0000',
                mC: '2.789.446,47',
                mV: '2.789.446,47',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'BTG PactualFM-RLA',
                det: {},
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Moderada · …4471-02',
                asset: 'CAJA CLP',
                name: 'Caja en pesos',
                ccy: 'CLP',
                qC: '12.845.120',
                qV: '12.845.120',
                dq: '0',
                pC: '1,0000',
                pV: '1,0000',
                dp: '0,0000',
                mC: '12.845.120,00',
                mV: '12.845.120,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-03',
                key: 'BTG PactualCAJA CLP',
                det: {},
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'J'],
                  ['17/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Global USD · …4471-07',
                asset: 'VOO',
                name: 'ETF S&P 500',
                ccy: 'USD',
                qC: '130',
                qV: '130',
                dq: '0',
                pC: '537,9600',
                pV: '537,9600',
                dp: '0,0000',
                mC: '69.934,80',
                mV: '69.934,80',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'BTG PactualVOO',
                det: {},
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Global USD · …4471-07',
                asset: 'AAPL',
                name: 'Apple',
                ccy: 'USD',
                qC: '210',
                qV: '210',
                dq: '0',
                pC: '233,2900',
                pV: '233,2900',
                dp: '0,0000',
                mC: '48.990,90',
                mV: '48.990,90',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'BTG PactualAAPL',
                det: {},
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'J'],
                  ['17/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Global USD · …4471-07',
                asset: 'MSFT',
                name: 'Microsoft',
                ccy: 'USD',
                qC: '95',
                qV: '95',
                dq: '0',
                pC: '430,2512',
                pV: '430,2500',
                dp: '+0,0012',
                mC: '40.873,86',
                mV: '40.873,75',
                dm: '+0,11',
                code: '',
                glosa: 'Dentro de tolerancia (±0,50 USD por línea)',
                rule: 'QC-02',
                key: 'BTG PactualMSFT',
                det: {},
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Global USD · …4471-07',
                asset: 'CAJA USD',
                name: 'Caja en dólares',
                ccy: 'USD',
                qC: '28.410,5500',
                qV: '28.410,5500',
                dq: '0,0000',
                pC: '1,0000',
                pV: '1,0000',
                dp: '0,0000',
                mC: '28.410,55',
                mV: '28.410,55',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-03',
                key: 'BTG PactualCAJA USD',
                det: {},
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                ],
              },
            ],
            n: 10,
            nj: 3,
            nc: 7,
          },
          {
            cus: 'Credicorp',
            cli: 'Pondera',
            asof: '2026-09-17',
            state: 'diff',
            run: 'CONC-20260921-B1B',
            snap: 'SNP-20260917-EAFF',
            files: [
              ['Movimientos', 'v1', '21/09 07:58', 'a7787e681e3a…'],
              ['Posiciones y saldos', 'v1', '21/09 07:36', '332ffc674670…'],
            ],
            lines: [],
            n: 5,
            incident: {
              asset: 'EPU',
              port: 'Perú USD · …88120-3',
              ccy: 'USD',
              pC: '36,2100',
              pV: '35,9080',
              dp: '+0,3020',
              dm: '+181,20',
              pct: '0,84 %',
              q: '600',
              mC: '21.726,00',
              mV: '21.544,80',
              txt: 'Precio del custodio 36,2100 y de varenne 35,9080 USD, ambos del 17/09 y de la misma fuente. Ninguna regla de las 11 glosas explica la diferencia de +0,3020 (0,84 %).',
            },
            nj: 0,
            nc: 0,
          },
          {
            cus: 'MBI',
            cli: 'Ameris',
            asof: '2026-09-17',
            state: 'fin',
            run: 'CONC-20260921-749',
            snap: 'SNP-20260917-BC15',
            files: [
              ['Movimientos', 'v1', '21/09 08:52', 'fb1f67bc3046…'],
              ['Posiciones y saldos', 'v1', '21/09 08:02', '187bee8fd84a…'],
              [
                'Cierre de renta variable · Bolsa de Santiago',
                'v1',
                '21/09 07:44',
                '5870a0a3ec8f…',
              ],
              ['Dólar observado y UF · Banco Central', 'v1', '21/09 10:07', '217ee4a2a301…'],
            ],
            lines: [
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-1',
                asset: 'BCI',
                name: 'Banco BCI',
                ccy: 'CLP',
                qC: '12.000',
                qV: '12.000',
                dq: '0',
                pC: '35.218,3400',
                pV: '35.218,3400',
                dp: '0,0000',
                mC: '422.620.080,00',
                mV: '422.620.080,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'MBIBCI',
                det: {},
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-1',
                asset: 'CMPC',
                name: 'Empresas CMPC',
                ccy: 'CLP',
                qC: '30.500',
                qV: '30.500',
                dq: '0',
                pC: '1.479,8500',
                pV: '1.479,8500',
                dp: '0,0000',
                mC: '45.135.425,00',
                mV: '45.135.425,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'MBICMPC',
                det: {},
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-1',
                asset: 'ENELCHILE',
                name: 'Enel Chile',
                ccy: 'CLP',
                qC: '410.000',
                qV: '410.000',
                dq: '0',
                pC: '62,8200',
                pV: '62,8200',
                dp: '0,0000',
                mC: '25.756.200,00',
                mV: '25.756.200,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'MBIENELCHILE',
                det: {},
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'J'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                ],
              },
              {
                res: 'J',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-1',
                asset: 'BONO BCH-29',
                name: 'Bono Banco de Chile 2029',
                ccy: 'CLP',
                qC: '800',
                qV: '800',
                dq: '0',
                pC: '981.098,9500',
                pV: '979.498,9500',
                dp: '+1.600,0000',
                mC: '784.879.160,00',
                mV: '783.599.160,00',
                dm: '+1.280.000,00',
                code: 'JUS-008',
                glosa:
                  'Diferencia por intereses devengados. El custodio valoriza con precio sucio y varenne con precio limpio.',
                rule: 'JUS-008',
                key: 'MBIBONO BCH-29',
                det: {
                  px: [
                    ['varenne', '979.498,9500', '17/09', 'Proveedor de precios · limpio'],
                    ['Custodio', '981.098,9500', '17/09', 'MBI · sucio'],
                  ],
                  evid: [
                    ['Precio limpio (varenne)', '979.498,9500 CLP'],
                    ['Precio sucio (custodio)', '981.098,9500 CLP'],
                    ['Cupón', '4,80 % anual · base 30/360 (dato de ejemplo)'],
                    ['Días devengados', '12'],
                    ['Devengo por título', '1.600,00 CLP'],
                  ],
                  head: 'Diferencia por intereses devengados. El custodio valoriza con precio sucio y varenne con precio limpio.',
                  expl: 'Devengo por título: 1.000.000 × 4,80 % × 12/360 = 1.600,00 CLP. × 800 títulos = +1.280.000,00 CLP. Sin explicar: 0,00.',
                },
                hist: [
                  ['10/09', 'J'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'J'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-1',
                asset: 'CAJA CLP',
                name: 'Caja en pesos',
                ccy: 'CLP',
                qC: '52.310.000',
                qV: '52.310.000',
                dq: '0',
                pC: '1,0000',
                pV: '1,0000',
                dp: '0,0000',
                mC: '52.310.000,00',
                mV: '52.310.000,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-03',
                key: 'MBICAJA CLP',
                det: {},
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                ],
              },
              {
                res: 'J',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio B · …1032-2',
                asset: 'VOO',
                name: 'ETF S&P 500',
                ccy: 'CLP',
                qC: '85',
                qV: '85',
                dq: '0',
                pC: '503.283,8160',
                pV: '502.554,6540',
                dp: '+729,1620',
                mC: '42.779.124,36',
                mV: '42.717.145,59',
                dm: '+61.978,77',
                code: 'JUS-004',
                glosa:
                  'Diferencia por tipo de cambio. Varenne convierte con 930,45 (dólar observado, 17/09) y el custodio con 931,80 (cierre propio, 17/09).',
                rule: 'JUS-004',
                key: 'MBIVOO',
                det: {
                  px: [
                    ['varenne', '540,12 USD', '17/09', 'Proveedor de precios · cierre'],
                    ['Custodio', '540,12 USD', '17/09', 'MBI · cierre'],
                  ],
                  fx: [
                    ['varenne', '930,45', '17/09', 'Banco Central · dólar observado'],
                    ['Custodio', '931,80', '17/09', 'MBI · cierre propio'],
                  ],
                  evid: [
                    ['Precio en dólares', '540,12 USD en ambos lados'],
                    ['Tipo de cambio de varenne', '930,45 · Banco Central, dólar observado, 17/09'],
                    ['Tipo de cambio del custodio', '931,80 · cierre propio de MBI, 17/09'],
                    [
                      'Regla de prioridad',
                      'Fuente oficial del mercado (parámetro de ejemplo con vigencia)',
                    ],
                    ['Diferencia de tipo de cambio', '+1,35 CLP por USD'],
                  ],
                  note: 'Las dos líneas del mismo portafolio con instrumentos en dólares comparten esta causa raíz.',
                  head: 'Diferencia por tipo de cambio. Varenne convierte con 930,45 (dólar observado, 17/09) y el custodio con 931,80 (cierre propio, 17/09).',
                  expl: 'La diferencia de +61.978,77 CLP (85 × 540,12 USD × +1,35) es el efecto del tipo de cambio. Diferencia sin explicar: 0,00.',
                },
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'J'],
                  ['16/09', 'C'],
                  ['17/09', 'J'],
                ],
              },
              {
                res: 'J',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio B · …1032-2',
                asset: 'QQQ',
                name: 'ETF Nasdaq 100',
                ccy: 'CLP',
                qC: '40',
                qV: '40',
                dq: '0',
                pC: '445.679,9400',
                pV: '445.034,2350',
                dp: '+645,7050',
                mC: '17.827.197,60',
                mV: '17.801.369,40',
                dm: '+25.828,20',
                code: 'JUS-004',
                glosa:
                  'Diferencia por tipo de cambio. Varenne convierte con 930,45 (dólar observado, 17/09) y el custodio con 931,80 (cierre propio, 17/09).',
                rule: 'JUS-004',
                key: 'MBIQQQ',
                det: {
                  px: [
                    ['varenne', '478,30 USD', '17/09', 'Proveedor de precios · cierre'],
                    ['Custodio', '478,30 USD', '17/09', 'MBI · cierre'],
                  ],
                  fx: [
                    ['varenne', '930,45', '17/09', 'Banco Central · dólar observado'],
                    ['Custodio', '931,80', '17/09', 'MBI · cierre propio'],
                  ],
                  evid: [
                    ['Precio en dólares', '478,30 USD en ambos lados'],
                    ['Tipo de cambio de varenne', '930,45 · Banco Central, dólar observado, 17/09'],
                    ['Tipo de cambio del custodio', '931,80 · cierre propio de MBI, 17/09'],
                    [
                      'Regla de prioridad',
                      'Fuente oficial del mercado (parámetro de ejemplo con vigencia)',
                    ],
                    ['Diferencia de tipo de cambio', '+1,35 CLP por USD'],
                  ],
                  note: 'Las dos líneas del mismo portafolio con instrumentos en dólares comparten esta causa raíz.',
                  head: 'Diferencia por tipo de cambio. Varenne convierte con 930,45 (dólar observado, 17/09) y el custodio con 931,80 (cierre propio, 17/09).',
                  expl: 'La diferencia de +25.828,20 CLP (40 × 478,30 USD × +1,35) es el efecto del tipo de cambio. Diferencia sin explicar: 0,00.',
                },
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'J'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio B · …1032-2',
                asset: 'CAJA CLP',
                name: 'Caja en pesos',
                ccy: 'CLP',
                qC: '8.120.500',
                qV: '8.120.500',
                dq: '0',
                pC: '1,0000',
                pV: '1,0000',
                dp: '0,0000',
                mC: '8.120.500,00',
                mV: '8.120.500,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-03',
                key: 'MBICAJA CLP',
                det: {},
                hist: [
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                  ['17/09', 'C'],
                ],
              },
            ],
            n: 8,
            nj: 3,
            nc: 5,
          },
        ],
      },
      '2026-09-17': {
        asof: '2026-09-16',
        runs: [
          {
            cus: 'BTG Pactual',
            cli: 'Pondera',
            asof: '2026-09-16',
            state: 'fin',
            run: 'CONC-20260917-C1E',
            snap: 'SNP-20260916-1DE5',
            files: [
              ['Movimientos de caja', 'v1', '17/09 07:18', '8047a6cc5efb…'],
              ['Movimientos de valores', 'v1', '17/09 07:24', 'f36542086e33…'],
              ['Posiciones', 'v1', '17/09 06:52', '1f462f4e5fd9…'],
              ['Saldos de caja', 'v1', '17/09 06:58', '4410d68bbc5a…'],
              ['Precios que informa el custodio', 'v1', '17/09 07:25', '309c7f7a9ed0…'],
              [
                'Cierre de renta variable · Bolsa de Santiago',
                'v1',
                '17/09 07:50',
                'd173226ab918…',
              ],
              ['Dólar observado y UF · Banco Central', 'v1', '17/09 10:21', '6efd6d69e500…'],
            ],
            lines: [
              {
                res: 'C',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Moderada · …4471-02',
                asset: 'SQM-B',
                name: 'SQM serie B',
                ccy: 'CLP',
                qC: '4.200',
                qV: '4.200',
                dq: '0',
                pC: '38.353,5800',
                pV: '38.353,5800',
                dp: '0,0000',
                mC: '161.085.036,00',
                mV: '161.085.036,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'BTG PactualSQM-B',
                det: {},
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Moderada · …4471-02',
                asset: 'COPEC',
                name: 'Empresas Copec',
                ccy: 'CLP',
                qC: '2.850',
                qV: '2.850',
                dq: '0',
                pC: '6.140,1600',
                pV: '6.140,1600',
                dp: '0,0000',
                mC: '17.499.456,00',
                mV: '17.499.456,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'BTG PactualCOPEC',
                det: {},
                hist: [
                  ['09/09', 'J'],
                  ['10/09', 'C'],
                  ['11/09', 'J'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                ],
              },
              {
                res: 'J',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Moderada · …4471-02',
                asset: 'FALABELLA',
                name: 'Falabella',
                ccy: 'CLP',
                qC: '18.400',
                qV: '0',
                dq: '+18.400',
                pC: '3.016,0700',
                pV: '3.016,0700',
                dp: '0,0000',
                mC: '55.495.688,00',
                mV: '0,00',
                dm: '+55.495.688,00',
                code: 'JUS-011',
                glosa:
                  'Equivalencia corregida. El instrumento estaba homologado al código «FALABELLA (equivalencia anterior)» y se corrigió el 15/09.',
                rule: 'JUS-011',
                key: 'BTG PactualFALABELLAe1',
                det: {
                  evid: [
                    ['Código del custodio', 'FALABELLA'],
                    ['Homologación anterior', 'FALABELLA (equivalencia anterior)'],
                    ['Corrección', '15/09 · aprobada por dos personas (cuatro ojos)'],
                    [
                      'Posiciones',
                      'Custodio 18.400 en «FALABELLA» · varenne 18.400 en «FALABELLA (equivalencia anterior)»',
                    ],
                  ],
                  note: 'Al reprocesar el período con la homologación corregida, las dos líneas pasan a una sola, cuadrada.',
                  head: 'Equivalencia corregida. El instrumento estaba homologado al código «FALABELLA (equivalencia anterior)» y se corrigió el 15/09.',
                  expl: 'La posición está completa, repartida entre el código correcto y el anterior (+18.400 y −18.400). Efecto neto: 0.',
                },
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'J'],
                ],
              },
              {
                res: 'J',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Moderada · …4471-02',
                asset: 'FALABELLA (equivalencia anterior)',
                name: 'Falabella',
                ccy: 'CLP',
                qC: '0',
                qV: '18.400',
                dq: '−18.400',
                pC: '3.016,0700',
                pV: '3.016,0700',
                dp: '0,0000',
                mC: '0,00',
                mV: '55.495.688,00',
                dm: '−55.495.688,00',
                code: 'JUS-011',
                glosa:
                  'Equivalencia corregida. El instrumento estaba homologado al código «FALABELLA (equivalencia anterior)» y se corrigió el 15/09.',
                rule: 'JUS-011',
                key: 'BTG PactualFALABELLAe2',
                det: {
                  evid: [
                    ['Código del custodio', 'FALABELLA'],
                    ['Homologación anterior', 'FALABELLA (equivalencia anterior)'],
                    ['Corrección', '15/09 · aprobada por dos personas (cuatro ojos)'],
                    [
                      'Posiciones',
                      'Custodio 18.400 en «FALABELLA» · varenne 18.400 en «FALABELLA (equivalencia anterior)»',
                    ],
                  ],
                  note: 'Al reprocesar el período con la homologación corregida, las dos líneas pasan a una sola, cuadrada.',
                  head: 'Equivalencia corregida. El instrumento estaba homologado al código «FALABELLA (equivalencia anterior)» y se corrigió el 15/09.',
                  expl: 'La posición está completa, repartida entre el código correcto y el anterior (+18.400 y −18.400). Efecto neto: 0.',
                },
                hist: [
                  ['09/09', 'J'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'J'],
                  ['15/09', 'C'],
                  ['16/09', 'J'],
                ],
              },
              {
                res: 'C',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Moderada · …4471-02',
                asset: 'CENCOSUD',
                name: 'Cencosud',
                ccy: 'CLP',
                qC: '21.000',
                qV: '21.000',
                dq: '0',
                pC: '1.489,7700',
                pV: '1.489,7700',
                dp: '0,0000',
                mC: '31.285.170,00',
                mV: '31.285.170,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'BTG PactualCENCOSUD',
                det: {},
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'J'],
                  ['16/09', 'C'],
                ],
              },
              {
                res: 'J',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Moderada · …4471-02',
                asset: 'FM-RLA',
                name: 'FM Renta Local serie A',
                ccy: 'CLP',
                qC: '1.254,3210',
                qV: '1.254,3210',
                dq: '0,0000',
                pC: '2.239,7100',
                pV: '2.239,7131',
                dp: '−0,0031',
                mC: '2.809.315,29',
                mV: '2.809.319,18',
                dm: '−3,89',
                code: 'JUS-005',
                glosa:
                  'Diferencia por redondeo. El custodio informa el precio con 2 decimales y varenne con 4.',
                rule: 'JUS-005',
                key: 'BTG PactualFM-RLA',
                det: {
                  px: [
                    ['varenne', '2.239,7131', '16/09', 'Proveedor de precios · cierre'],
                    ['Custodio', '2.239,7100', '16/09', 'BTG Pactual · cierre'],
                  ],
                  evid: [
                    ['Decimales del precio', 'Custodio 2 · varenne 4'],
                    ['Límite de redondeo', '1.254,3210 × 0,005 = 6,27 CLP'],
                    ['Diferencia observada', '−3,89 CLP (dentro del límite)'],
                    ['Cantidad', '1.254,3210 en ambos lados'],
                  ],
                  note: 'Una diferencia mayor que el límite calculado no se justifica por redondeo.',
                  head: 'Diferencia por redondeo. El custodio informa el precio con 2 decimales y varenne con 4.',
                  expl: 'La diferencia de −3,89 CLP no supera el límite de redondeo de 6,27 (cantidad × 0,5 × 10⁻² del precio del custodio).',
                },
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'J'],
                ],
              },
              {
                res: 'C',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Moderada · …4471-02',
                asset: 'CAJA CLP',
                name: 'Caja en pesos',
                ccy: 'CLP',
                qC: '12.845.120',
                qV: '12.845.120',
                dq: '0',
                pC: '1,0000',
                pV: '1,0000',
                dp: '0,0000',
                mC: '12.845.120,00',
                mV: '12.845.120,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-03',
                key: 'BTG PactualCAJA CLP',
                det: {},
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Global USD · …4471-07',
                asset: 'VOO',
                name: 'ETF S&P 500',
                ccy: 'USD',
                qC: '130',
                qV: '130',
                dq: '0',
                pC: '542,5500',
                pV: '542,5500',
                dp: '0,0000',
                mC: '70.531,50',
                mV: '70.531,50',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'BTG PactualVOO',
                det: {},
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                ],
              },
              {
                res: 'J',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Global USD · …4471-07',
                asset: 'AAPL',
                name: 'Apple',
                ccy: 'USD',
                qC: '210',
                qV: '210',
                dq: '0',
                pC: '233,0500',
                pV: '232,9800',
                dp: '+0,0700',
                mC: '48.940,50',
                mV: '48.925,80',
                dm: '+14,70',
                code: 'JUS-006',
                glosa:
                  'Fuente de precio distinta. Varenne usa «Proveedor de precios» y el custodio «BTG Pactual · feed propio»; ambos del 16/09.',
                rule: 'JUS-006',
                key: 'BTG PactualAAPL',
                det: {
                  px: [
                    ['varenne', '232,9800', '16/09', 'Proveedor de precios · cierre'],
                    ['Custodio', '233,0500', '16/09', 'BTG Pactual · feed propio'],
                  ],
                  evid: [
                    ['Fuente seleccionada por varenne', 'Proveedor de precios · cierre'],
                    ['Fuente del custodio', 'BTG Pactual · feed propio'],
                    [
                      'Regla de prioridad',
                      'Cierre oficial antes que feed del custodio (parámetro de ejemplo)',
                    ],
                    ['Fecha de ambos precios', '16/09'],
                    ['Diferencia de precio', '+0,0700 USD'],
                  ],
                  note: 'Cuando las dos fuentes son oficiales y difieren, la prioridad la define la política de la organización.',
                  head: 'Fuente de precio distinta. Varenne usa «Proveedor de precios» y el custodio «BTG Pactual · feed propio»; ambos del 16/09.',
                  expl: 'La diferencia de +14,70 USD (210 × +0,0700) proviene de dos cotizaciones del mismo día.',
                },
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'J'],
                ],
              },
              {
                res: 'C',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Global USD · …4471-07',
                asset: 'MSFT',
                name: 'Microsoft',
                ccy: 'USD',
                qC: '95',
                qV: '95',
                dq: '0',
                pC: '434,3912',
                pV: '434,3900',
                dp: '+0,0012',
                mC: '41.267,16',
                mV: '41.267,05',
                dm: '+0,11',
                code: '',
                glosa: 'Dentro de tolerancia (±0,50 USD por línea)',
                rule: 'QC-02',
                key: 'BTG PactualMSFT',
                det: {},
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Pondera',
                cus: 'BTG Pactual',
                port: 'Global USD · …4471-07',
                asset: 'CAJA USD',
                name: 'Caja en dólares',
                ccy: 'USD',
                qC: '28.410,5500',
                qV: '28.410,5500',
                dq: '0,0000',
                pC: '1,0000',
                pV: '1,0000',
                dp: '0,0000',
                mC: '28.410,55',
                mV: '28.410,55',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-03',
                key: 'BTG PactualCAJA USD',
                det: {},
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                ],
              },
            ],
            n: 11,
            nj: 4,
            nc: 7,
          },
          {
            cus: 'MBI',
            cli: 'Ameris',
            asof: '2026-09-16',
            state: 'fin',
            run: 'CONC-20260917-749',
            snap: 'SNP-20260916-03D1',
            files: [
              ['Movimientos', 'v1', '17/09 08:12', '449046ffac70…'],
              ['Posiciones y saldos', 'v1', '17/09 08:19', 'd80a7f222156…'],
              [
                'Cierre de renta variable · Bolsa de Santiago',
                'v1',
                '17/09 07:50',
                '19547d2fa6f7…',
              ],
              ['Dólar observado y UF · Banco Central', 'v1', '17/09 10:21', '46cc7f643d5e…'],
            ],
            lines: [
              {
                res: 'J',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-1',
                asset: 'BCI',
                name: 'Banco BCI',
                ccy: 'CLP',
                qC: '0',
                qV: '12.000',
                dq: '−12.000',
                pC: '34.849,5800',
                pV: '34.849,5800',
                dp: '0,0000',
                mC: '0,00',
                mV: '418.194.960,00',
                dm: '−418.194.960,00',
                code: 'JUS-010',
                glosa:
                  'Cambio de cuenta. El custodio traspasó la posición de la cuenta …1032-1 a la …1032-3 el 15/09.',
                rule: 'JUS-010',
                key: 'MBIBCIx1',
                det: {
                  evid: [
                    ['Cuenta de origen', 'Fondo propio A · …1032-1 · custodio 0 · varenne 12.000'],
                    ['Cuenta de destino', 'Fondo propio A · …1032-3 · custodio 12.000 · varenne 0'],
                    ['Fecha del traspaso', '15/09'],
                    ['Pareja', 'Esta línea y la de la otra cuenta se justifican juntas'],
                  ],
                  note: 'Varenne mantiene la posición en la cuenta anterior hasta que la organización apruebe el cambio de cuenta.',
                  head: 'Cambio de cuenta. El custodio traspasó la posición de la cuenta …1032-1 a la …1032-3 el 15/09.',
                  expl: 'Las dos líneas se compensan: −12.000 en la cuenta de origen y +12.000 en la de destino. Efecto neto: 0.',
                },
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'J'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'J'],
                ],
              },
              {
                res: 'J',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-3',
                asset: 'BCI',
                name: 'Banco BCI',
                ccy: 'CLP',
                qC: '12.000',
                qV: '0',
                dq: '+12.000',
                pC: '34.849,5800',
                pV: '34.849,5800',
                dp: '0,0000',
                mC: '418.194.960,00',
                mV: '0,00',
                dm: '+418.194.960,00',
                code: 'JUS-010',
                glosa:
                  'Cambio de cuenta. El custodio traspasó la posición de la cuenta …1032-1 a la …1032-3 el 15/09.',
                rule: 'JUS-010',
                key: 'MBIBCIx2',
                det: {
                  evid: [
                    ['Cuenta de origen', 'Fondo propio A · …1032-1 · custodio 0 · varenne 12.000'],
                    ['Cuenta de destino', 'Fondo propio A · …1032-3 · custodio 12.000 · varenne 0'],
                    ['Fecha del traspaso', '15/09'],
                    ['Pareja', 'Esta línea y la de la otra cuenta se justifican juntas'],
                  ],
                  note: 'Varenne mantiene la posición en la cuenta anterior hasta que la organización apruebe el cambio de cuenta.',
                  head: 'Cambio de cuenta. El custodio traspasó la posición de la cuenta …1032-1 a la …1032-3 el 15/09.',
                  expl: 'Las dos líneas se compensan: −12.000 en la cuenta de origen y +12.000 en la de destino. Efecto neto: 0.',
                },
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'J'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-1',
                asset: 'CMPC',
                name: 'Empresas CMPC',
                ccy: 'CLP',
                qC: '30.500',
                qV: '30.500',
                dq: '0',
                pC: '1.484,5900',
                pV: '1.484,5900',
                dp: '0,0000',
                mC: '45.279.995,00',
                mV: '45.279.995,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'MBICMPC',
                det: {},
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                ],
              },
              {
                res: 'J',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-1',
                asset: 'ENELCHILE',
                name: 'Enel Chile',
                ccy: 'CLP',
                qC: '430.500',
                qV: '410.000',
                dq: '+20.500',
                pC: '62,8100',
                pV: '62,8100',
                dp: '0,0000',
                mC: '27.039.705,00',
                mV: '25.752.100,00',
                dm: '+1.287.605,00',
                code: 'JUS-009',
                glosa:
                  'Diferencia por evento corporativo. Liberación de acciones 1 por 20 con fecha ex del 15/09; varenne aún no la registra.',
                rule: 'JUS-009',
                key: 'MBIENELCHILE',
                det: {
                  mov: [
                    [
                      '15/09',
                      'Liberación de acciones',
                      '+20.500',
                      'EVC-445EF7',
                      'En cola de eventos corporativos',
                    ],
                  ],
                  evid: [
                    ['Evento', 'Liberación de acciones 1 por 20'],
                    ['Fecha ex', '15/09'],
                    ['Fuente del aviso', 'Bolsa de Santiago · hechos esenciales'],
                    ['Posición de varenne', '410.000 (sin el evento)'],
                    ['Posición del custodio', '430.500'],
                  ],
                  note: 'El evento está en la cola de eventos corporativos; al registrarse, la línea cuadra.',
                  head: 'Diferencia por evento corporativo. Liberación de acciones 1 por 20 con fecha ex del 15/09; varenne aún no la registra.',
                  expl: '410.000 ÷ 20 = 20.500 acciones liberadas (+1.287.605,00 CLP al precio vigente). Sin explicar: 0.',
                },
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'J'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'J'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-1',
                asset: 'BONO BCH-29',
                name: 'Bono Banco de Chile 2029',
                ccy: 'CLP',
                qC: '800',
                qV: '800',
                dq: '0',
                pC: '978.612,8800',
                pV: '978.612,8800',
                dp: '0,0000',
                mC: '782.890.304,00',
                mV: '782.890.304,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'MBIBONO BCH-29',
                det: {},
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'J'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio A · …1032-1',
                asset: 'CAJA CLP',
                name: 'Caja en pesos',
                ccy: 'CLP',
                qC: '52.310.000',
                qV: '52.310.000',
                dq: '0',
                pC: '1,0000',
                pV: '1,0000',
                dp: '0,0000',
                mC: '52.310.000,00',
                mV: '52.310.000,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-03',
                key: 'MBICAJA CLP',
                det: {},
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio B · …1032-2',
                asset: 'VOO',
                name: 'ETF S&P 500',
                ccy: 'CLP',
                qC: '85',
                qV: '85',
                dq: '0',
                pC: '504.462,9912',
                pV: '504.462,9900',
                dp: '+0,0012',
                mC: '42.879.354,25',
                mV: '42.879.354,15',
                dm: '+0,10',
                code: '',
                glosa: 'Dentro de tolerancia (±0,50 CLP por línea)',
                rule: 'QC-02',
                key: 'MBIVOO',
                det: {},
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'J'],
                  ['16/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio B · …1032-2',
                asset: 'QQQ',
                name: 'ETF Nasdaq 100',
                ccy: 'CLP',
                qC: '40',
                qV: '40',
                dq: '0',
                pC: '441.785,1720',
                pV: '441.785,1720',
                dp: '0,0000',
                mC: '17.671.406,88',
                mV: '17.671.406,88',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-02',
                key: 'MBIQQQ',
                det: {},
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                ],
              },
              {
                res: 'C',
                cli: 'Ameris',
                cus: 'MBI',
                port: 'Fondo propio B · …1032-2',
                asset: 'CAJA CLP',
                name: 'Caja en pesos',
                ccy: 'CLP',
                qC: '8.120.500',
                qV: '8.120.500',
                dq: '0',
                pC: '1,0000',
                pV: '1,0000',
                dp: '0,0000',
                mC: '8.120.500,00',
                mV: '8.120.500,00',
                dm: '0,00',
                code: '',
                glosa: 'Sin diferencias',
                rule: 'QC-03',
                key: 'MBICAJA CLP',
                det: {},
                hist: [
                  ['09/09', 'C'],
                  ['10/09', 'C'],
                  ['11/09', 'C'],
                  ['14/09', 'C'],
                  ['15/09', 'C'],
                  ['16/09', 'C'],
                ],
              },
            ],
            n: 9,
            nj: 3,
            nc: 6,
          },
        ],
      },
    }
  }
  /* catálogo de presentación (JUS-xxx): no sustituye a los identificadores técnicos */
  GL() {
    return {
      'JUS-001': 'Precio desfasado',
      'JUS-002': 'Movimiento no informado',
      'JUS-003': 'Movimiento informado con retraso',
      'JUS-004': 'Diferencia por tipo de cambio',
      'JUS-005': 'Diferencia por redondeo',
      'JUS-006': 'Fuente de precio distinta',
      'JUS-007': 'Movimiento pendiente de liquidación',
      'JUS-008': 'Diferencia por intereses devengados',
      'JUS-009': 'Diferencia por evento corporativo',
      'JUS-010': 'Cambio de cuenta o moneda',
      'JUS-011': 'Equivalencia corregida',
    }
  }
  /* reglas técnicas que el documento nombra para cada familia; el mapeo exacto está por confirmar */
  CAND() {
    return {
      'JUS-001': 'PRE-01 a PRE-04',
      'JUS-002': 'MOV-F01',
      'JUS-003': 'MOV-F02',
      'JUS-005': 'PRE-01 a PRE-04',
      'JUS-006': 'PRE-01 a PRE-04',
      'JUS-010': 'SAL-01 / SAL-02',
      'JUS-011': 'MOV-F03 / F04 / F05',
    }
  }
  fd(iso) {
    return iso.slice(8, 10) + '/' + iso.slice(5, 7)
  }
  stamp() {
    const d = new Date(),
      p = function (n) {
        return (n < 10 ? '0' : '') + n
      }
    return (
      p(d.getDate()) +
      '/' +
      p(d.getMonth() + 1) +
      '/' +
      d.getFullYear() +
      ' ' +
      p(d.getHours()) +
      ':' +
      p(d.getMinutes()) +
      ' (hora de este navegador)'
    )
  }
  conModel(s, q, deps) {
    const self = this,
      GL = this.GL(),
      CAND = this.CAND(),
      day = q.expected ? this.CONC()[s.date] : null,
      runs = day ? day.runs : []
    const neg = function (v) {
      return String(v).charAt(0) === '−' ? 'neg' : ''
    }
    const same = function (v) {
      return /^[+−]?0(,0+)?$/.test(String(v))
    }
    const pairs = [
      ['BTG Pactual', 'Pondera'],
      ['Credicorp', 'Pondera'],
      ['MBI', 'Ameris'],
    ]
    const goTable = function () {
      setTimeout(function () {
        try {
          const e = document.querySelector('[data-vk-w="cn-t"]')
          if (e) e.scrollIntoView({ block: 'start', behavior: 'smooth' })
        } catch (x) {}
      }, 60)
    }
    // control del proceso: lo que impide cerrar vive acá y nunca como una fila de resultados
    const ctl = q.expected
      ? pairs.map(function (pr) {
          const dep = deps.filter(function (d) {
              return d.name === pr[0] && d.cli === pr[1]
            })[0],
            run = runs.filter(function (r) {
              return r.cus === pr[0] && r.cli === pr[1]
            })[0]
          const o = {
            name: pr[0],
            cli: pr[1],
            asofTxt: '',
            why: '',
            lbl: '',
            cls: '',
            canView: false,
            view: null,
            viewLbl: '',
            kind: '',
            run: run || null,
          }
          if (dep && dep.blocked) {
            o.kind = 'file'
            o.lbl = 'Bloqueada por archivo'
            o.cls = 'c-err'
            o.why = dep.why + ' La conciliación no se declara completa.'
          } else if (run && run.state === 'diff') {
            o.kind = 'diff'
            o.lbl = 'No finalizada · sin sustento'
            o.cls = 'c-err'
            o.asofTxt = ' · posiciones al ' + self.fd(run.asof)
            o.why =
              run.incident.txt +
              ' No se asigna una glosa ni se marca la línea como justificada: la conciliación no se finaliza.'
            o.canView = true
            o.viewLbl = 'Ver diferencia'
            o.view = function () {
              self.setState({ ln: 'inc|' + run.cus })
            }
          } else if (run) {
            o.kind = 'fin'
            o.lbl = 'Finalizada'
            o.cls = 'c-ok'
            o.asofTxt = ' · posiciones al ' + self.fd(run.asof)
            o.why =
              run.n +
              ' posiciones: ' +
              run.nc +
              (run.nc === 1 ? ' cuadrada' : ' cuadradas') +
              ' y ' +
              run.nj +
              (run.nj === 1 ? ' justificada' : ' justificadas') +
              '. Queda conciliada; aprobar y publicar son pasos aparte.'
            o.canView = true
            o.viewLbl = 'Ver posiciones'
            o.view = function () {
              self.setState({ cli: run.cli, cus: run.cus, rs: 'all' })
              goTable()
            }
          } else {
            o.kind = 'none'
            o.lbl = 'Sin corrida de ejemplo'
            o.cls = 'c-pend'
            o.why =
              'Tiene sus archivos, pero el piloto trae corridas de ejemplo solo para el 17, 21 y 22 de septiembre.'
          }
          return o
        })
      : []
    // posiciones de las conciliaciones finalizadas
    const lines0 = []
    runs.forEach(function (run) {
      if (run.state !== 'fin') return
      run.lines.forEach(function (l) {
        lines0.push({ l: l, run: run, k: s.date + '|' + run.cus + '|' + l.port + '|' + l.asset })
      })
    })
    const scoped = lines0.filter(function (z) {
      return (s.cli === 'all' || z.l.cli === s.cli) && (s.cus === 'all' || z.l.cus === s.cus)
    })
    const cn = {
      all: scoped.length,
      J: scoped.filter(function (z) {
        return z.l.res === 'J'
      }).length,
      C: scoped.filter(function (z) {
        return z.l.res === 'C'
      }).length,
    }
    const shown = scoped.filter(function (z) {
      return s.rs === 'all' || z.l.res === s.rs
    })
    const ordered = shown
      .filter(function (z) {
        return z.l.res === 'J'
      })
      .concat(
        shown.filter(function (z) {
          return z.l.res === 'C'
        }),
      )
    const rows = ordered.map(function (z) {
      const l = z.l,
        j = l.res === 'J',
        pc = l.glosa.indexOf(' ('),
        dot = l.glosa.indexOf('. ')
      let gt, gs
      if (j) {
        gt = GL[l.code]
        gs = dot > 0 ? l.glosa.slice(dot + 2) : ''
      } else if (pc > 0) {
        gt = l.glosa.slice(0, pc)
        gs = l.glosa.slice(pc + 2, -1)
      } else {
        gt = l.glosa
        gs = ''
      }
      return {
        k: z.k,
        chkStr: String(!!s.chkc[z.k]),
        toggle: function () {
          const c = Object.assign({}, self.state.chkc)
          c[z.k] = !c[z.k]
          self.setState({ chkc: c })
        },
        resCls: j ? 'c-stale' : 'c-ok',
        resLbl: j ? 'Justificado' : 'Cuadrado',
        cli: l.cli,
        cus: l.cus,
        port: l.port,
        asset: l.asset,
        name: l.name,
        ccy: l.ccy,
        qC: l.qC,
        qV: l.qV,
        dq: l.dq,
        dqCls: neg(l.dq),
        pC: l.pC,
        pV: l.pV,
        dp: l.dp,
        dpCls: neg(l.dp),
        mC: l.mC,
        mV: l.mV,
        dm: l.dm,
        dmCls: neg(l.dm),
        gType: gt,
        gSub: gs,
        rule: j ? l.code : l.rule,
        ruleSub: j
          ? CAND[l.code]
            ? 'candidata ' + CAND[l.code]
            : 'regla por confirmar'
          : l.rule === 'QC-02'
            ? 'posiciones'
            : 'caja',
        open: function () {
          self.setState({ ln: z.k })
        },
      }
    })
    const nSel = rows.filter(function (r) {
      return r.chkStr === 'true'
    }).length
    const allVis = rows.length > 0 && nSel === rows.length
    const toggleAll = function () {
      const c = Object.assign({}, self.state.chkc)
      if (allVis)
        rows.forEach(function (r) {
          delete c[r.k]
        })
      else
        rows.forEach(function (r) {
          c[r.k] = true
        })
      self.setState({ chkc: c })
    }
    // frase de cabecera
    const nFin = ctl.filter(function (c) {
        return c.kind === 'fin'
      }),
      nFile = ctl.filter(function (c) {
        return c.kind === 'file'
      }),
      nDiff = ctl.filter(function (c) {
        return c.kind === 'diff'
      })
    const sumN = nFin.reduce(function (a, c) {
        return a + c.run.n
      }, 0),
      sumC = nFin.reduce(function (a, c) {
        return a + c.run.nc
      }, 0),
      sumJ = nFin.reduce(function (a, c) {
        return a + c.run.nj
      }, 0)
    let sm
    if (!q.expected) sm = null
    else if (!day)
      sm = {
        s: this.depSum(deps, q),
        sub: 'Este día no tiene corridas de ejemplo: el piloto trae resultados de conciliación solo para el 17, 21 y 22 de septiembre. Datos de ejemplo.',
      }
    else {
      let t =
        'Se conciliaron ' +
        nFin.length +
        ' de ' +
        ctl.length +
        (ctl.length === 1 ? ' custodio' : ' custodios')
      t += nFin.length
        ? ': ' +
          sumN +
          ' posiciones, ' +
          sumC +
          (sumC === 1 ? ' cuadrada' : ' cuadradas') +
          ' y ' +
          sumJ +
          (sumJ === 1 ? ' justificada.' : ' justificadas.')
        : '.'
      if (nFile.length)
        t +=
          ' ' +
          this.lst(
            nFile.map(function (c) {
              return c.name
            }),
          ) +
          (nFile.length > 1 ? ' no pueden cerrarse' : ' no puede cerrarse') +
          ': falta un archivo procesado.'
      if (nDiff.length)
        t +=
          ' ' +
          this.lst(
            nDiff.map(function (c) {
              return c.name
            }),
          ) +
          (nDiff.length > 1 ? ' no pueden cerrarse' : ' no puede cerrarse') +
          ': una diferencia de precio no tiene causa sustentada.'
      sm = {
        s: t,
        sub: 'Delta = custodio − varenne. «Justificado» quiere decir que la diferencia tiene causa y evidencia; no que se haya hecho un ajuste. Datos de ejemplo.',
      }
    }
    // detalle de una posición o de una incidencia
    const cmpRow = function (k, c, v, d) {
      return { k: k, c: c, v: v, d: d, cls: neg(d) }
    }
    const incOf = function (run) {
      const i = run.incident,
        asofL = self.fd(run.asof),
        ck = function (k, v) {
          return { k: k, v: v }
        }
      return {
        cli: run.cli,
        resCls: 'c-err',
        resLbl: 'Sin sustento',
        hasCode: false,
        code: '',
        title: i.asset + ' · diferencia sin causa sustentada',
        meta: run.cus + ' · ' + i.port + ' · posiciones al ' + asofL + ' · corrida ' + run.run,
        lead:
          'La conciliación de ' +
          run.cus +
          ' no se finaliza. Ninguna de las 11 causas del catálogo se sustenta con evidencia, así que no se asigna una glosa ni se marca la línea como justificada. Este caso se resuelve en el control del proceso y nunca aparece como una fila de resultados.',
        cmp: [
          cmpRow('Cantidad', i.q, i.q, '0'),
          cmpRow('Precio, ' + i.ccy, i.pC, i.pV, i.dp),
          cmpRow('Valor de mercado, ' + i.ccy, i.mC, i.mV, i.dm),
          cmpRow('Fecha del precio', asofL, asofL, 'igual'),
          cmpRow('Fuente del precio', 'La misma', 'La misma', 'igual'),
        ],
        head: 'Diferencia de precio sin causa sustentada.',
        hasExpl: true,
        expl: i.txt + ' Diferencia sin explicar: ' + i.dm + ' ' + i.ccy + ' (' + i.pct + ').',
        rule: 'Ninguna regla de diagnóstico se sustenta',
        hasRuleNote: true,
        ruleNote:
          'Se revisaron las causas del catálogo y ninguna explica la diferencia; por eso no hay glosa.',
        evid: [
          ck('Fechas de precio', 'Iguales · ' + asofL + ' en ambos lados'),
          ck('Fuente de precio', 'La misma en ambos lados'),
          ck('Redondeo', 'No aplica · ambos con 4 decimales'),
          ck('Tipo de cambio', 'No aplica · ambos en ' + i.ccy),
          ck('Movimientos asociados', 'Ninguno'),
          ck('Evento corporativo', 'Ninguno'),
          ck('Cuenta o equivalencia', 'Sin cambios'),
        ],
        hasAsk: true,
        hasNote: true,
        note: 'Qué sigue: aclarar el precio con el custodio. Cuando llegue la corrección se reprocesa; se crea una versión nueva y esta se conserva.',
        kv: [
          ck('Corrida', run.run),
          ck('Snapshot', run.snap),
          ck('Fecha de posición', self.dLong(run.asof) + ' de ' + self.dparts(run.asof).y),
          ck('Fecha de la corrida', self.dLong(s.date) + ' de ' + self.dparts(s.date).y),
          ck('Tolerancia', '±0,50 ' + i.ccy + ' por línea · valor de ejemplo'),
          ck('Estado del dato', 'Provisional · no se concilia'),
        ],
        movSub: 'ninguno',
        mov: [],
        noMov: true,
        noMovMsg: 'No hay movimientos asociados a esta posición.',
        pxSub: 'precio de ambos lados',
        px: [
          { k: 'Precio', side: 'varenne', v: i.pV + ' ' + i.ccy, d: asofL, src: 'La misma fuente' },
          {
            k: 'Precio',
            side: 'Custodio',
            v: i.pC + ' ' + i.ccy,
            d: asofL,
            src: 'La misma fuente',
          },
        ],
        noPx: false,
        noPxMsg: '',
        filesSub: 'los que alimentaron la corrida ' + run.run,
        files: run.files.map(function (f) {
          return { n: f[0], v: f[1], r: f[2], h: f[3] }
        }),
        noFiles: false,
        hist: [
          {
            d: asofL,
            cls: 'n',
            cur: 'cur',
            tip: asofL + ': sin resultado, la conciliación no se finalizó',
          },
        ],
        rep: [],
        noRep: true,
        noRepMsg: 'Todavía no hay reprocesos de esta línea.',
      }
    }
    const lnOf = function (z) {
      const l = z.l,
        run = z.run,
        j = l.res === 'J',
        det = l.det || {},
        asofL = self.fd(run.asof),
        px = det.px || [],
        fx = det.fx || [],
        mov = det.mov || [],
        ck = function (k, v) {
          return { k: k, v: v }
        }
      const cmp = [
        cmpRow('Cantidad', l.qC, l.qV, l.dq),
        cmpRow('Precio, ' + l.ccy, l.pC, l.pV, l.dp),
        cmpRow('Valor de mercado, ' + l.ccy, l.mC, l.mV, l.dm),
      ]
      if (px.length === 2) {
        cmp.push(
          cmpRow(
            'Fecha del precio',
            px[1][2],
            px[0][2],
            px[0][2] === px[1][2] ? 'igual' : 'distinta',
          ),
        )
        cmp.push(
          cmpRow(
            'Fuente del precio',
            px[1][3],
            px[0][3],
            px[0][3] === px[1][3] ? 'igual' : 'distinta',
          ),
        )
      } else cmp.push(cmpRow('Fecha del precio', asofL, asofL, 'igual'))
      if (fx.length === 2)
        cmp.push(
          cmpRow(
            'Tipo de cambio',
            fx[1][1],
            fx[0][1],
            fx[0][1] === fx[1][1] ? 'igual' : 'distinto',
          ),
        )
      const inTol = !j && l.glosa.indexOf('Dentro de tolerancia') === 0
      const lead = j
        ? 'Justificado: la diferencia tiene una causa con evidencia. No se hizo ningún ajuste y la diferencia sigue visible. Delta = custodio − varenne.'
        : inTol
          ? 'Cuadrado dentro de la tolerancia. La diferencia real se muestra y no se redondea a cero. Delta = custodio − varenne.'
          : 'Cuadrado: cantidad, precio y valor de mercado coinciden entre el custodio y varenne.'
      const evid = j
        ? (det.evid || []).map(function (e) {
            return ck(e[0], e[1])
          })
        : [
            ck('Cantidad', same(l.dq) ? 'Igual en ambos lados' : 'Distinta'),
            ck(
              'Precio',
              same(l.dp)
                ? 'Igual en ambos lados'
                : 'Diferencia de ' + l.dp + ' dentro de la tolerancia',
            ),
            ck(
              'Valor de mercado',
              same(l.dm)
                ? 'Igual en ambos lados'
                : 'Diferencia de ' + l.dm + ' ' + l.ccy + ' dentro de la tolerancia',
            ),
            ck('Tolerancia aplicada', '±0,50 ' + l.ccy + ' por línea · valor de ejemplo'),
          ]
      const pxr = px
        .map(function (p) {
          return {
            k: 'Precio',
            side: p[0],
            v: /[A-Z]{3}$/.test(p[1]) ? p[1] : p[1] + ' ' + l.ccy,
            d: p[2],
            src: p[3],
          }
        })
        .concat(
          fx.map(function (p) {
            return { k: 'Tipo de cambio', side: p[0], v: p[1], d: p[2], src: p[3] }
          }),
        )
      return {
        cli: l.cli,
        resCls: j ? 'c-stale' : 'c-ok',
        resLbl: j ? 'Justificado' : 'Cuadrado',
        hasCode: j,
        code: l.code,
        title: l.asset + ' · ' + l.name,
        meta: l.cus + ' · ' + l.port + ' · posiciones al ' + asofL + ' · corrida ' + run.run,
        lead: lead,
        cmp: cmp,
        head: j ? det.head || l.glosa : l.glosa,
        hasExpl: !!det.expl,
        expl: det.expl || '',
        rule: j
          ? l.code + ' · ' + GL[l.code]
          : l.rule + ' · ' + (l.rule === 'QC-02' ? 'posiciones' : 'caja'),
        hasRuleNote: j,
        ruleNote: j
          ? 'El código JUS es de presentación. Regla técnica ' +
            (CAND[l.code] ? 'candidata: ' + CAND[l.code] + ' · por confirmar' : 'por confirmar') +
            '. No reemplaza al identificador técnico.'
          : '',
        evid: evid,
        hasNote: !!det.note,
        note: det.note || '',
        kv: [
          ck('Corrida', run.run),
          ck('Snapshot', run.snap),
          ck('Fecha de posición', self.dLong(run.asof) + ' de ' + self.dparts(run.asof).y),
          ck('Fecha de la corrida', self.dLong(s.date) + ' de ' + self.dparts(s.date).y),
          ck(
            'Tolerancia',
            '±0,50 ' + l.ccy + ' por línea · valor de ejemplo, sale del contrato del custodio',
          ),
          ck('Estado del dato', 'Conciliado · todavía no aprobado ni publicado'),
        ],
        movSub: mov.length
          ? mov.length + (mov.length === 1 ? ' movimiento' : ' movimientos')
          : 'ninguno',
        mov: mov.map(function (m) {
          return { f: m[0], t: m[1], q: m[2], ref: m[3], e: m[4] }
        }),
        noMov: mov.length === 0,
        noMovMsg:
          l.code === 'JUS-002'
            ? 'No se encontró ningún movimiento que explique la diferencia. La glosa describe esa ausencia; no confirma una transacción.'
            : j
              ? 'Esta causa no depende de movimientos.'
              : 'Sin diferencia que explicar: no hay movimientos asociados.',
        pxSub: 'precio y tipo de cambio de ambos lados',
        px: pxr,
        noPx: pxr.length === 0,
        noPxMsg:
          'Ambos lados usan el precio de la fecha de posición (' +
          asofL +
          '); no hay otra fecha ni fuente que comparar.',
        filesSub: 'los que alimentaron la corrida ' + run.run,
        files: run.files.map(function (f) {
          return { n: f[0], v: f[1], r: f[2], h: f[3] }
        }),
        noFiles: run.files.length === 0,
        hist: (l.hist || []).map(function (h, i, a) {
          return {
            d: h[0],
            cls: h[1] === 'J' ? 'j' : '',
            cur: i === a.length - 1 ? 'cur' : '',
            tip: h[0] + ': ' + (h[1] === 'J' ? 'Justificado' : 'Cuadrado'),
          }
        }),
        rep: (det.rep || []).map(function (r) {
          return { k: r[0] + ' · ' + r[1], v: r[2] + '. ' + r[3] }
        }),
        noRep: !det.rep,
        noRepMsg:
          'No hay reprocesos de esta posición. Si llega un archivo corregido, se crea una versión nueva y esta se conserva.',
      }
    }
    let ln = null
    if (q.expected && s.ln) {
      if (String(s.ln).indexOf('inc|') === 0) {
        const r0 = runs.filter(function (r) {
          return r.state === 'diff' && r.cus === String(s.ln).slice(4)
        })[0]
        if (r0) ln = incOf(r0)
      } else {
        const z0 = lines0.filter(function (z) {
          return z.k === s.ln
        })[0]
        if (z0) ln = lnOf(z0)
      }
    }
    // libro «Flujo completo» de la conciliación: todo el día, sin los filtros de pantalla
    const bookCn = {
      info: function () {
        return {
          names: [
            'Resumen',
            'Posiciones cuadradas',
            'Posiciones justificadas',
            'Diferencias y glosas',
            'Reglas y evidencia',
            'Contexto',
          ],
          note: 'todo el día, sin filtros',
        }
      },
      build: function () {
        const PC = [
          { name: 'Cliente' },
          { name: 'Custodio' },
          { name: 'Portafolio y cuenta' },
          { name: 'Activo' },
          { name: 'Nombre del activo' },
          { name: 'Moneda' },
          { name: 'Cantidad custodio', num: true },
          { name: 'Cantidad varenne', num: true },
          { name: 'Delta cantidad', num: true },
          { name: 'Precio custodio', num: true },
          { name: 'Precio varenne', num: true },
          { name: 'Delta precio', num: true },
          { name: 'Valor de mercado custodio', num: true },
          { name: 'Valor de mercado varenne', num: true },
          { name: 'Delta monetario', num: true },
          { name: 'Regla aplicada' },
        ]
        const prow = function (l) {
          return [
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
            l.res === 'J' ? l.code : l.rule,
          ]
        }
        const cuad = lines0.filter(function (z) {
            return z.l.res === 'C'
          }),
          just = lines0.filter(function (z) {
            return z.l.res === 'J'
          })
        const gOf = function (l) {
          const dot = l.glosa.indexOf('. ')
          return l.res === 'J'
            ? { t: GL[l.code], d: dot > 0 ? l.glosa.slice(dot + 2) : '' }
            : { t: l.glosa, d: '' }
        }
        const kvs = function (a) {
          return (a || [])
            .map(function (e) {
              return e[0] + ': ' + e[1]
            })
            .join(' | ')
        }
        const resumen = ctl.map(function (c) {
          const r = c.run,
            st =
              c.kind === 'fin'
                ? 'Finalizada'
                : c.kind === 'diff'
                  ? 'No finalizada · sin sustento'
                  : c.kind === 'file'
                    ? 'Bloqueada por archivo'
                    : 'Sin corrida de ejemplo'
          return [
            c.cli,
            c.name,
            st,
            r ? self.fd(r.asof) + '/' + self.dparts(r.asof).y : '',
            c.kind === 'fin' ? String(r.n) : '',
            c.kind === 'fin' ? String(r.nc) : '',
            c.kind === 'fin' ? String(r.nj) : '',
            r ? r.run : '',
            r ? r.snap : '',
            c.why,
          ]
        })
        return {
          file: 'varenne-conciliacion-' + s.date,
          sheets: [
            {
              name: 'Resumen',
              cols: [
                { name: 'Cliente' },
                { name: 'Custodio' },
                { name: 'Estado' },
                { name: 'Fecha de posición' },
                { name: 'Posiciones', num: true },
                { name: 'Cuadradas', num: true },
                { name: 'Justificadas', num: true },
                { name: 'Corrida' },
                { name: 'Snapshot' },
                { name: 'Observación' },
              ],
              rows: resumen,
            },
            {
              name: 'Posiciones cuadradas',
              cols: PC.concat([{ name: 'Observación' }]),
              rows: cuad.map(function (z) {
                return prow(z.l).concat([z.l.glosa])
              }),
            },
            {
              name: 'Posiciones justificadas',
              cols: PC.concat([{ name: 'Glosa' }]),
              rows: just.map(function (z) {
                return prow(z.l).concat([z.l.glosa])
              }),
            },
            {
              name: 'Diferencias y glosas',
              cols: [
                { name: 'Cliente' },
                { name: 'Custodio' },
                { name: 'Portafolio y cuenta' },
                { name: 'Activo' },
                { name: 'Moneda' },
                { name: 'Código' },
                { name: 'Glosa' },
                { name: 'Detalle de la glosa' },
                { name: 'Delta cantidad', num: true },
                { name: 'Delta precio', num: true },
                { name: 'Delta monetario', num: true },
                { name: 'Explicación' },
              ],
              rows: just.map(function (z) {
                const l = z.l,
                  g = gOf(l)
                return [
                  l.cli,
                  l.cus,
                  l.port,
                  l.asset,
                  l.ccy,
                  l.code,
                  g.t,
                  g.d,
                  l.dq,
                  l.dp,
                  l.dm,
                  (l.det && l.det.expl) || '',
                ]
              }),
            },
            {
              name: 'Reglas y evidencia',
              cols: [
                { name: 'Código' },
                { name: 'Glosa' },
                { name: 'Regla técnica candidata' },
                { name: 'Estado del mapeo' },
                { name: 'Custodio' },
                { name: 'Activo' },
                { name: 'Evidencia' },
                { name: 'Movimientos relacionados' },
                { name: 'Archivos originales (huella)' },
                { name: 'Corrida' },
                { name: 'Snapshot' },
              ],
              rows: just.map(function (z) {
                const l = z.l,
                  d = l.det || {}
                return [
                  l.code,
                  GL[l.code],
                  CAND[l.code] || 'sin regla nombrada',
                  'Por confirmar',
                  l.cus,
                  l.asset,
                  kvs(d.evid),
                  (d.mov || [])
                    .map(function (m) {
                      return m[0] + ' ' + m[1] + ' ' + m[2] + ' (' + m[3] + ')'
                    })
                    .join(' | '),
                  z.run.files
                    .map(function (f) {
                      return f[0] + ' ' + f[1] + ' (' + f[3] + ')'
                    })
                    .join(' | '),
                  z.run.run,
                  z.run.snap,
                ]
              }),
            },
            {
              name: 'Contexto',
              cols: [{ name: 'Dato' }, { name: 'Valor' }],
              rows: [
                ['Generado', self.stamp()],
                ['Día de la corrida', self.dLong(s.date) + ' de ' + self.dparts(s.date).y],
                ['Alcance', 'Conciliación completa del día, sin los filtros de pantalla'],
                ['Convención', 'Delta = custodio − varenne'],
                ['Tolerancia', '±0,50 por línea, en la moneda de la línea · valor de ejemplo'],
                ['Orden', 'Las posiciones justificadas van primero en pantalla'],
                ['Origen', 'Datos de ejemplo del piloto. No son resultados de un cliente.'],
              ],
            },
          ],
        }
      },
    }
    return {
      sm: sm,
      nBlocked: nFile.length + nDiff.length,
      book: bookCn,
      v: {
        ctl: ctl.map(function (c) {
          return {
            name: c.name,
            cli: c.cli,
            asofTxt: c.asofTxt,
            why: c.why,
            lbl: c.lbl,
            cls: c.cls,
            canView: c.canView,
            view: c.view,
            viewLbl: c.viewLbl,
          }
        }),
        noCtl: !q.expected,
        hasLines: lines0.length > 0,
        noLines: rows.length === 0,
        lines: rows,
        cn: cn,
        tblSub:
          shown.length +
          ' de ' +
          lines0.length +
          ' posiciones · al ' +
          (day ? self.fd(day.asof) : '') +
          ' · primero las justificadas',
        rsAll: String(s.rs === 'all'),
        rsJ: String(s.rs === 'J'),
        rsC: String(s.rs === 'C'),
        rsSetAll: function () {
          self.setState({ rs: 'all' })
        },
        rsSetJ: function () {
          self.setState({ rs: 'J' })
        },
        rsSetC: function () {
          self.setState({ rs: 'C' })
        },
        allChk: allVis ? 'true' : nSel > 0 ? 'mixed' : 'false',
        toggleAll: toggleAll,
        hasLn: s.fl === 'con' && !!ln,
        ln: ln || {},
        hasAskV: !!(ln && ln.hasAsk),
        closeLn: function () {
          self.setState({ ln: null })
        },
      },
    }
  }
  /* libro «Flujo completo» de las pestañas de recepción: recepción y ejecución real de todo el día, sin filtros */
  flowBook(s, q, base) {
    const self = this,
      REC = this.REC(),
      PRC = this.PRC(),
      tabName = { mov: 'movimientos', sal: 'saldos-y-posiciones', pre: 'precios' }[s.fl]
    return {
      info: function () {
        return {
          names: ['Recepción', 'Ejecución real', 'Contexto'],
          note: 'todo el día, sin filtros',
        }
      },
      build: function () {
        const rec = base.map(function (x) {
          const f = x.f,
            lim = self.mm(f.lim),
            cor = self.mm(f.cor)
          const det =
            x.arr == null
              ? x.rec === 'miss'
                ? 'No llegó antes del corte'
                : 'Sin llegada todavía'
              : x.arr <= lim
                ? lim - x.arr + ' min antes del límite'
                : x.arr <= cor
                  ? x.arr - lim + ' min después del límite'
                  : x.arr - cor + ' min después del corte'
          return [
            f.cus + ' · ' + f.name,
            f.cli,
            f.cus,
            f.fmt,
            f.via,
            f.ini,
            f.lim,
            f.cor,
            x.arr != null ? self.hm(x.arr) : '',
            REC[x.rec].l,
            det,
            x.arr != null ? 'v' + x.ver : '',
          ]
        })
        const ex = []
        base.forEach(function (x) {
          const evs = self.events(x),
            nm = x.f.cus + ' · ' + x.f.name
          if (!evs.length)
            ex.push([
              nm,
              x.f.cli,
              '',
              'Sin ejecución',
              '',
              '',
              'Sin archivo no hay ejecución; no se generó ninguna cifra.',
              '',
              '',
            ])
          evs.forEach(function (e) {
            ex.push([
              nm,
              x.f.cli,
              self.hm(e.t),
              e.stage,
              e.st === 'ok' ? 'Correcto' : e.st === 'warn' ? 'Advertencia' : 'Error',
              e.dur ? String(e.dur) : '',
              e.note,
              e.who,
              e.ref,
            ])
          })
        })
        return {
          file: 'varenne-flujo-' + tabName + '-' + s.date,
          sheets: [
            {
              name: 'Recepción',
              cols: [
                { name: 'Archivo' },
                { name: 'Cliente' },
                { name: 'Fuente' },
                { name: 'Formato' },
                { name: 'Canal' },
                { name: 'Inicio de ventana' },
                { name: 'Hora límite' },
                { name: 'Hora de corte' },
                { name: 'Llegada' },
                { name: 'Estado de recepción' },
                { name: 'Detalle de recepción' },
                { name: 'Versión' },
              ],
              rows: rec,
            },
            {
              name: 'Ejecución real',
              cols: [
                { name: 'Archivo' },
                { name: 'Cliente' },
                { name: 'Hora' },
                { name: 'Etapa' },
                { name: 'Estado' },
                { name: 'Duración (min)', num: true },
                { name: 'Detalle' },
                { name: 'Responsable' },
                { name: 'Referencia de auditoría' },
              ],
              rows: ex,
            },
            {
              name: 'Contexto',
              cols: [{ name: 'Dato' }, { name: 'Valor' }],
              rows: [
                ['Generado', self.stamp()],
                ['Día', self.dLong(s.date) + ' de ' + self.dparts(s.date).y],
                [
                  'Pestaña',
                  { mov: 'Movimientos', sal: 'Saldos y posiciones', pre: 'Precios' }[s.fl],
                ],
                ['Alcance', 'Todos los archivos esperados del día, sin los filtros de pantalla'],
                [
                  'Nota',
                  'Las etapas de coherencia y equivalencias se suman cuando el motor las entregue.',
                ],
                ['Origen', 'Datos de ejemplo del piloto. No son resultados de un cliente.'],
              ],
            },
          ],
        }
      },
    }
  }

  renderVals() {
    const s = this.state,
      self = this,
      q = this.info(s.date),
      REC = this.REC(),
      PRC = this.PRC()
    const dayAll = q.expected ? this.evalDay(s.date, null) : []
    const flowBase = q.expected && s.fl !== 'con' ? this.evalDay(s.date, s.fl) : []
    // filtros
    const passCli = function (x) {
        return s.cli === 'all' || x.f.cli === s.cli
      },
      passCus = function (x) {
        return s.cus === 'all' || x.f.cus === s.cus
      }
    const scoped = flowBase.filter(function (x) {
      return passCli(x) && passCus(x)
    })
    const cnt = {
      all: scoped.length,
      prob: scoped.filter(function (x) {
        return self.isProb(x)
      }).length,
      wait: scoped.filter(function (x) {
        return self.isWait(x)
      }).length,
      ok: scoped.filter(function (x) {
        return x.rec === 'ok' && x.proc === 'ok'
      }).length,
    }
    const passSf = function (x) {
      return (
        s.sf === 'all' ||
        (s.sf === 'prob' && self.isProb(x)) ||
        (s.sf === 'wait' && self.isWait(x)) ||
        (s.sf === 'ok' && x.rec === 'ok' && x.proc === 'ok')
      )
    }
    const shown = scoped.filter(passSf)
    const isRec = s.view === 'rec'
    // pestañas
    const tab = function (k) {
      const b = q.expected && k !== 'con' ? self.evalDay(s.date, k) : [],
        n = b.filter(function (x) {
          return self.isProb(x)
        }).length
      return { on: String(s.fl === k), has: k === 'con' ? false : n > 0, n: n }
    }
    const deps = this.depsFor(dayAll, q)
    const CM = this.conModel(s, q, deps)
    const t = {
      mov: tab('mov'),
      sal: tab('sal'),
      pre: tab('pre'),
      con: { on: String(s.fl === 'con'), has: q.expected && CM.nBlocked > 0, n: CM.nBlocked },
    }
    // filas
    const rows = shown.map(function (x, i) {
      const f = x.f,
        ini = self.mm(f.ini),
        lim = self.mm(f.lim),
        cor = self.mm(f.cor),
        r = REC[x.rec],
        p = PRC[x.proc]
      const plx = self.px(ini),
        glx = self.px(lim),
        cx = self.px(cor)
      let mkx = self.px(
        x.arr == null ? (x.rec === 'miss' ? cor : x.rec === 'pend' ? ini : x.now || cor) : x.arr,
      )
      const tip =
        f.cus +
        ' · ' +
        f.name +
        ': ' +
        (x.arr != null
          ? 'llegó a las ' + self.hm(x.arr)
          : x.rec === 'miss'
            ? 'no llegó antes del corte de las ' + f.cor
            : 'sin llegada todavía') +
        ' · ' +
        r.l
      const arrDelta =
        x.arr == null
          ? ''
          : x.arr <= lim
            ? lim - x.arr + ' min antes del límite'
            : x.arr <= cor
              ? x.arr - lim + ' min después del límite'
              : x.arr - cor + ' min después del corte'
      let recSub =
        x.arr != null
          ? arrDelta
          : x.rec === 'delay'
            ? x.now - lim + ' min sobre el límite'
            : x.rec === 'win'
              ? 'quedan ' + (lim - x.now) + ' min para el límite'
              : x.rec === 'pend'
                ? 'la ventana abre a las ' + f.ini
                : x.rec === 'miss'
                  ? 'corte a las ' + f.cor
                  : ''
      // ejecución real: etapas encadenadas
      const ex = {
        has: false,
        none: false,
        at: '',
        segs: [],
        cap: '',
        capCls: '',
        capTip: '',
        note: '',
      }
      if (x.arr == null) {
        ex.none = true
        ex.note =
          x.rec === 'pend' || x.rec === 'win' || x.rec === 'delay'
            ? 'Todavía no hay archivo que procesar'
            : 'Sin archivo no hay ejecución; no se generó ninguna cifra'
      } else {
        const ev = self.events(x),
          st = function (nm) {
            const e = ev.filter(function (z) {
              return z.stage === nm
            })[0]
            return e || null
          }
        const e1 = st('Inicio de procesamiento'),
          e2 = st('Lectura y normalización'),
          e3 = st('Validaciones')
        const mk = function (e, lbl, i) {
          return e
            ? {
                cls: e.st,
                w: 112 + Math.min(e.dur || 1, 6) * 6,
                t: lbl + ' ' + e.dur + ' min',
                tip: lbl + ': ' + e.dur + ' min · ' + e.note,
                i: i,
              }
            : null
        }
        ex.has = true
        ex.at = self.hm(x.arr)
        ex.segs = [mk(e1, 'Cola', 0), mk(e2, 'Lectura', 1), mk(e3, 'Validación', 2)].filter(Boolean)
        ex.cap = x.proc === 'ok' ? '✓' : x.proc === 'warn' ? '!' : '×'
        ex.capCls = x.proc === 'ok' ? 'ok' : x.proc === 'warn' ? 'warn' : 'err'
        ex.capTip = p.l
        ex.note =
          x.proc === 'ok'
            ? 'Publicado'
            : x.proc === 'warn'
              ? '2 advertencias abiertas'
              : x.proc === 'empty'
                ? 'Rechazado: sin filas'
                : x.now != null
                  ? 'Reintento a las 10:30'
                  : 'Reprocesado'
      }
      const mkCls = x.rec
      return {
        i: i,
        id: f.id,
        name: f.cus + ' · ' + f.name,
        sub: f.cli + ' · ' + f.fmt + ' por ' + f.via,
        cli: f.cli,
        ini: f.ini,
        lim: f.lim,
        cor: f.cor,
        arrT: x.arr != null ? self.hm(x.arr) : '—',
        isRec: isRec,
        isEx: !isRec,
        trCls: isRec ? '' : 'x',
        pl: {
          x: plx.toFixed(2),
          w: (glx - plx).toFixed(2),
          tip: 'Ventana de recepción: de ' + f.ini + ' a ' + f.lim,
        },
        gr: {
          x: glx.toFixed(2),
          w: (cx - glx).toFixed(2),
          tip: 'Tolerancia: de ' + f.lim + ' a ' + f.cor + ' · después se declara no recibido',
        },
        cut: cx.toFixed(2),
        mk: { x: mkx.toFixed(2), cls: mkCls, tip: tip },
        ex: ex,
        chipCls: isRec ? r.c : p.c,
        chipLbl: isRec ? r.l : p.l,
        chipSub: isRec
          ? recSub
          : x.arr == null
            ? ''
            : x.proc === 'err'
              ? 'detalle en el panel'
              : x.ver > 1
                ? 'v' + x.ver + ' reemplaza a la v1'
                : '',
        stLbl: (function () {
          const B = {
            pend: 'Por recibir',
            win: 'En ventana',
            delay: 'Atrasado',
            miss: 'No recibido',
            ok: 'Recibido',
            late: 'Recibido con retraso',
            after: 'Recibido fuera de corte',
          }[x.rec]
          if (x.arr == null) return B
          if (x.proc === 'err')
            return x.rec === 'ok' ? 'Recibido con errores' : B + ' y con errores'
          if (x.proc === 'empty') return 'Recibido vacío'
          if (x.proc === 'warn')
            return x.rec === 'ok' ? 'Recibido con observaciones' : B + ' y con observaciones'
          return B
        })(),
        stCls:
          x.arr != null && (x.proc === 'err' || x.proc === 'empty')
            ? 'c-err'
            : x.arr != null && x.proc === 'warn' && x.rec === 'ok'
              ? 'c-wait'
              : r.c,
        stSub:
          x.arr != null && x.proc === 'err'
            ? recSub + ' · ' + (x.now != null ? 'reintento 10:30' : 'reprocesado')
            : x.arr != null && x.proc === 'warn'
              ? recSub + ' · 2 hallazgos'
              : x.arr != null && x.proc === 'empty'
                ? recSub + ' · sin filas'
                : recSub,
        stTip: 'Recepción: ' + r.l + (x.arr != null ? ' · Procesamiento: ' + p.l : ''),
        recCls: r.c,
        recLbl: r.l,
        recSub: recSub,
        prcCls: p.c,
        prcLbl: p.l,
        prcSub:
          x.arr == null
            ? ''
            : x.proc === 'err'
              ? x.now != null
                ? 'reintento 10:30'
                : 'reprocesado'
              : x.proc === 'warn'
                ? '2 hallazgos'
                : x.proc === 'empty'
                  ? 'sin filas'
                  : '',
        ver: x.arr == null ? '—' : 'v' + x.ver,
        verSub: x.ver > 1 ? 'reemplaza a la v1' : x.arr == null ? '' : 'original',
        canEsc: x.rec === 'miss' && !(self.state.esc || {})[f.id + '|' + (x.iso || '')],
        escd: x.rec === 'miss' && !!(self.state.esc || {})[f.id + '|' + (x.iso || '')],
        escT: (self.state.esc || {})[f.id + '|' + (x.iso || '')] || '',
        esc: function (e) {
          if (e && e.stopPropagation) e.stopPropagation()
          const m = Object.assign({}, self.state.esc || {})
          m[f.id + '|' + (x.iso || '')] = x.now != null ? self.hm(x.now) : 'hoy'
          self.setState({ esc: m })
        },
        openAny: function () {
          self.setState({ ddate: null, sel: f.id, sec: '' })
        },
        openW: function () {
          self.setState({ ddate: null, sel: f.id, sec: 'w' })
        },
        openA: function () {
          self.setState({ ddate: null, sel: f.id, sec: 'a' })
        },
        openE: function () {
          self.setState({ ddate: null, sel: f.id, sec: 'e' })
        },
      }
    })
    // cabecera
    const sm = q.expected
      ? s.fl === 'con'
        ? CM.sm
        : this.sumFor(flowBase, q, s.fl)
      : {
          s: q.hol
            ? this.dLong(q.iso) + ' es feriado (' + q.hol + '): no se esperaba ningún archivo.'
            : this.dLong(q.iso) + ' no es día hábil: no se esperaba ningún archivo.',
          sub: 'Un día sin entregas esperadas no cuenta como atraso ni como archivo faltante.',
        }
    const hours = [0, 1, 2, 3, 4, 5, 6].map(function (i) {
        return { x: ((i / 6) * 100).toFixed(2), t: self.hm(360 + i * 60) }
      }),
      hoursRec = isRec ? hours : []
    const live = q.today
      ? { cls: 'proc', txt: 'En vivo · hoy 10:42' }
      : {
          cls: 'none',
          txt: q.expected ? 'Día pasado · sin hora actual' : q.hol ? 'Feriado' : 'Fin de semana',
        }
    const cliList = []
    const cusList = []
    this.FILES()
      .filter(function (f) {
        return f.fl === (s.fl === 'con' ? 'sal' : s.fl)
      })
      .forEach(function (f) {
        if (cliList.indexOf(f.cli) < 0) cliList.push(f.cli)
        if (cusList.indexOf(f.cus) < 0) cusList.push(f.cus)
      })
    const flowName = {
      mov: 'movimientos',
      sal: 'saldos y posiciones',
      pre: 'precios',
      con: 'conciliación',
    }[s.fl]
    const V = {
      meta: 'Hoy 22 sep 2026 · hora de Santiago · lo que llegó, lo que falta y cómo se procesó cada archivo · datos de ejemplo',
      live: live,
      sum: sm.s,
      sumSub: sm.sub,
      t: t,
      isFlow: s.fl !== 'con',
      isCon: s.fl === 'con',
      hasFilters: s.fl !== 'con' && q.expected,
      goMov: function () {
        self.setState({ fl: 'mov', cli: 'all', cus: 'all', sf: 'all', ln: null })
      },
      goSal: function () {
        self.setState({ fl: 'sal', cli: 'all', cus: 'all', sf: 'all', ln: null })
      },
      goPre: function () {
        self.setState({ fl: 'pre', cli: 'all', cus: 'all', sf: 'all', ln: null })
      },
      goCon: function () {
        self.setState({
          fl: 'con',
          cli: 'all',
          cus: 'all',
          rs: 'all',
          ln: null,
          sel: null,
          sec: '',
        })
      },
      sf: {
        all: String(s.sf === 'all'),
        prob: String(s.sf === 'prob'),
        wait: String(s.sf === 'wait'),
        ok: String(s.sf === 'ok'),
      },
      cnt: cnt,
      sfAll: function () {
        self.setState({ sf: 'all' })
      },
      sfProb: function () {
        self.setState({ sf: 'prob' })
      },
      sfWait: function () {
        self.setState({ sf: 'wait' })
      },
      sfOk: function () {
        self.setState({ sf: 'ok' })
      },
      cliOpts: [{ v: 'all', l: 'Cliente: todos', sel: s.cli === 'all' }].concat(
        cliList.map(function (c) {
          return { v: c, l: c, sel: s.cli === c }
        }),
      ),
      cusOpts: [
        { v: 'all', l: s.fl === 'con' ? 'Custodio: todos' : 'Fuente: todas', sel: s.cus === 'all' },
      ].concat(
        cusList.map(function (c) {
          return { v: c, l: c, sel: s.cus === c }
        }),
      ),
      onCli: function (e) {
        self.setState({ cli: e.target.value })
      },
      onCus: function (e) {
        self.setState({ cus: e.target.value })
      },
      clearF: function () {
        self.setState({ cli: 'all', cus: 'all', sf: 'all', rs: 'all' })
      },
      heroSub: q.expected
        ? self.dLong(q.iso) +
          ' · ' +
          scoped.length +
          ' archivos de ' +
          flowName +
          (isRec
            ? ' · ventanas de recepción y llegadas'
            : ' · etapas de procesamiento de cada llegada')
        : self.dLong(q.iso),
      dayShort: this.dShort(s.date),
      prevOff: s.date <= '2026-06-01',
      nextOff: s.date >= '2026-09-22',
      prevDay: function () {
        self.setState({ date: self.di(self.dn(s.date) - 1), per: 'dia', mode: 'd' })
      },
      nextDay: function () {
        self.setState({ date: self.di(self.dn(s.date) + 1), per: 'dia', mode: 'd' })
      },
      vRec: String(isRec),
      vEx: String(!isRec),
      vRecB: isRec,
      vExB: !isRec,
      goRec: function () {
        self.setState({ view: 'rec' })
      },
      goEx: function () {
        self.setState({ view: 'ex' })
      },
      expected: q.expected && s.fl !== 'con',
      noExpected: !q.expected,
      hours: isRec ? hours : [],
      stateHead: isRec ? 'Estado de recepción' : 'Estado de procesamiento',
      showNow: q.today && isRec,
      nowX: this.px(642).toFixed(2),
      nowT: 'ahora 10:42',
      rows: rows,
      noRows: q.expected && rows.length === 0,
      emptyT: q.hol ? 'Feriado: ' + q.hol : 'Fin de semana',
      emptyD:
        'No se esperaban archivos este día, así que no hay ventanas ni llegadas que mostrar. No cuenta como atraso ni como archivo faltante.',
      lastBd: function () {
        self.setState({ date: self.prevBd(s.date), per: 'dia', mode: 'd' })
      },
      deps: deps.map(function (d) {
        return { name: d.name, cli: d.cli, why: d.why, lbl: d.lbl, cls: d.cls }
      }),
      hoursAll: hours,
      hasSel: false,
      d: {},
      close: function () {
        self.setState({ sel: null, sec: '' })
      },
    }
    // panel lateral
    const dDate = s.ddate || s.date
    const selX = s.sel
      ? this.evalDay(dDate, null).filter(function (x) {
          return x.f.id === s.sel
        })[0]
      : null
    if (selX) {
      const x = selX,
        f = x.f,
        r = REC[x.rec],
        p = PRC[x.proc],
        ini = this.mm(f.ini),
        lim = this.mm(f.lim),
        cor = this.mm(f.cor),
        plx = this.px(ini),
        glx = this.px(lim),
        cx = this.px(cor)
      const evs = this.events(x),
        h = this.hs(x.iso + f.id)
      const hex = function (k) {
        let t = ''
        for (let i = 0; i < 8; i++) t += ((self.hs(x.iso + f.id + k + i) >>> 0) % 16).toString(16)
        return t
      }
      const indep =
        x.arr == null
          ? x.rec === 'miss'
            ? 'El archivo no llegó antes del corte. Sin archivo no hay procesamiento ni cifras: varenne no completa los saldos con valores inventados, y las conciliaciones que dependen de él no se declaran completas.'
            : 'Todavía no hay archivo. La ventana, la tolerancia y el corte se evalúan solos; el procesamiento empieza cuando llegue.'
          : 'La recepción y el procesamiento se evalúan por separado. Este archivo ' +
            (x.rec === 'ok'
              ? 'llegó a tiempo'
              : x.rec === 'late'
                ? 'llegó con retraso'
                : 'llegó después del corte') +
            ' y ' +
            (x.proc === 'ok'
              ? 'se procesó sin problemas'
              : x.proc === 'warn'
                ? 'se procesó con advertencias'
                : x.proc === 'empty'
                  ? 'fue rechazado por venir vacío'
                  : 'terminó con error') +
            '.' +
            (x.rec === 'after'
              ? ' El incumplimiento del corte queda en el historial aunque el archivo se haya procesado bien.'
              : '')
      // historial: últimos días hábiles
      const hist = []
      let iso = x.iso
      for (let k = 0; k < 10; k++) {
        iso = this.prevBd(iso)
        const xx = this.evalOne(f, iso)
        hist.unshift({
          cls: xx.rec,
          d: this.dShort(iso).split(' ').slice(1).join(' '),
          tip:
            this.dLong(iso) +
            ': ' +
            REC[xx.rec].l +
            (xx.arr != null ? ' · ' + this.hm(xx.arr) : ''),
          cur: '',
          rec: xx.rec,
          iso: iso,
        })
      }
      hist.push({
        cls: x.rec,
        d: this.dShort(x.iso).split(' ').slice(1).join(' '),
        tip: this.dLong(x.iso) + ': ' + r.l,
        cur: 'cur',
        rec: x.rec,
        iso: x.iso,
      })
      hist.forEach(function (h) {
        h.pick = function () {
          self.setState({ ddate: h.iso })
        }
      })
      const bad = hist
        .filter(function (z) {
          return z.rec === 'after' || z.rec === 'miss'
        })
        .map(function (z) {
          return z.d
        })
      const lateN = hist.filter(function (z) {
        return z.rec === 'late'
      }).length
      V.hasSel = true
      V.d = {
        title: f.cus + ' · ' + f.name,
        meta:
          f.cli +
          ' · ' +
          f.fmt +
          ' por ' +
          f.via +
          ' · ' +
          this.dLong(x.iso) +
          ' de ' +
          this.dparts(x.iso).y,
        cli: f.cli,
        recCls: r.c,
        recLbl: r.l,
        prcCls: p.c,
        prcLbl: p.l,
        indep: indep,
        dayLong: this.dShort(x.iso),
        hlW: s.sec === 'w' ? 'hl' : '',
        hlA: s.sec === 'a' ? 'hl' : '',
        hlE: s.sec === 'e' ? 'hl' : '',
        pl: {
          x: plx.toFixed(2),
          w: (glx - plx).toFixed(2),
          tip: 'Ventana de recepción: de ' + f.ini + ' a ' + f.lim,
        },
        gr: {
          x: glx.toFixed(2),
          w: (cx - glx).toFixed(2),
          tip: 'Tolerancia: de ' + f.lim + ' a ' + f.cor,
        },
        cut: cx.toFixed(2),
        mk: {
          x: this.px(
            x.arr == null
              ? x.rec === 'miss'
                ? cor
                : x.rec === 'pend'
                  ? ini
                  : x.now || cor
              : x.arr,
          ).toFixed(2),
          cls: x.rec,
          tip: r.l,
        },
        ini: f.ini,
        lim: f.lim,
        cor: f.cor,
        arrT: x.arr != null ? this.hm(x.arr) : 'Sin llegada',
        limNote: 'después de esta hora ya no es oportuno',
        corNote: 'sin archivo a esta hora se declara no recibido',
        arrNote:
          x.arr == null
            ? x.rec === 'miss'
              ? 'no llegó al corte'
              : 'todavía en espera'
            : x.arr <= lim
              ? lim - x.arr + ' min antes del límite'
              : x.arr <= cor
                ? x.arr - lim + ' min después del límite'
                : x.arr - cor + ' min después del corte',
        art: x.arr == null ? '—' : 'ART-' + (40000 + (h % 9999)),
        ver:
          x.arr == null ? '—' : 'v' + x.ver + (x.ver > 1 ? ' · reemplaza a la v1' : ' · original'),
        rows: x.arr == null ? '—' : x.proc === 'empty' ? '0' : this.fx(400 + (h % 2400)),
        fmt: f.fmt + ' · ' + f.via,
        sha: x.arr == null ? '—' : hex('a') + '…' + hex('b').slice(0, 6),
        who: x.arr == null ? '—' : 'Automatización · recepción',
        events: evs.map(function (e) {
          const rr =
            e.st === 'ok'
              ? { l: 'Correcto', c: 'c-ok' }
              : e.st === 'warn'
                ? { l: 'Advertencia', c: 'c-stale' }
                : { l: 'Error', c: 'c-err' }
          return {
            t: self.hm(e.t),
            stage: e.stage,
            cls: rr.c,
            lbl: rr.l,
            dur: e.dur ? e.dur + ' min' : '—',
            note: e.note,
            who: e.who,
            ref: e.ref,
          }
        }),
        noEvents: evs.length === 0,
        noEventsMsg:
          'No hay eventos: el archivo no llegó, así que no hubo detección, recepción ni procesamiento.',
        evSub: evs.length ? evs.length + ' eventos' : 'sin eventos',
        hist: hist,
        histN: hist.length - 1,
        histNote:
          (bad.length
            ? 'Después del corte o sin llegar: ' +
              this.lst(bad) +
              '. Cada incumplimiento se conserva aunque el archivo se haya procesado después. '
            : 'Ningún incumplimiento del corte en estos días. ') +
          (lateN ? lateN + (lateN > 1 ? ' llegadas con retraso.' : ' llegada con retraso.') : ''),
      }
      {
        const dt = self.state.dtab || 'det'
        const today = s.date,
          cur0 = s.ddate || s.date,
          isToday = cur0 === today
        V.d.dLbl = this.dLong(cur0)
        V.d.isPast = !isToday
        V.d.dIso = cur0
        V.d.dMax = today
        V.d.dPrev = function () {
          self.setState({ ddate: self.prevBd(cur0) })
        }
        V.d.dNext = function () {
          const n = self.nextBd(cur0)
          self.setState({ ddate: n > today ? today : n })
        }
        V.d.dNextOff = isToday
        V.d.dToday = function () {
          self.setState({ ddate: null })
        }
        V.d.dSet = function (e) {
          const v = e && e.target ? e.target.value : e
          if (v && v <= today) self.setState({ ddate: v })
        }
        const QC =
          {
            mov: [
              ['QC-F', 'Formato y esquema', 'columnas, tipos y codificación del archivo'],
              [
                'QC-01',
                'Totales del documento',
                'la suma del detalle cuadra con el total informado',
              ],
              ['QC-05', 'Duplicados', 'el mismo movimiento no viene dos veces'],
              ['QC-06', 'Equivalencias', 'cada código del custodio tiene su tipo en varenne'],
              ['QC-07', 'Fecha valor', 'dentro del período y en día hábil'],
              ['QC-08', 'Signo de caja', 'abonos y cargos con el signo correcto'],
            ],
            sal: [
              ['QC-F', 'Formato y esquema', 'columnas, tipos y codificación del archivo'],
              [
                'QC-01',
                'Totales del documento',
                'la suma del detalle cuadra con el total informado',
              ],
              ['QC-02', 'Cuadratura de posiciones', 'inicial + movimientos = final, por activo'],
              ['QC-03', 'Cuadratura de caja', 'inicial + flujos = final, por moneda'],
              ['QC-04', 'Cantidades negativas', 'solo caja con sobregiro autorizado'],
              ['QC-06', 'Activos en el maestro', 'cada instrumento existe y está clasificado'],
            ],
            pre: [
              ['QC-F', 'Formato y esquema', 'columnas, tipos y codificación del archivo'],
              ['QC-09', 'Cantidad × precio', 'el valor informado cuadra con cantidad por precio'],
              ['QC-10', 'Variación de precio', 'dentro de la banda del tipo de activo'],
              ['QC-11', 'Precio faltante', 'activos con posición y sin precio del día'],
              ['QC-12', 'Moneda del precio', 'coincide con la moneda del activo'],
            ],
          }[f.fl] || []
        const nofile = x.arr == null,
          pr = x.proc
        const val = QC.map(function (q, i) {
          let st = 'OK',
            cls = 'c-ok',
            det = 'Sin hallazgos',
            sol = '—'
          if (nofile) {
            st = 'Sin archivo'
            cls = 'c-pend'
            det = x.rec === 'miss' ? 'El archivo no llegó al corte' : 'El archivo aún no llega'
            sol =
              x.rec === 'miss'
                ? 'Escalar desde la columna Acción; se ejecuta al recibirlo'
                : 'Se ejecuta al llegar el archivo'
          } else if (pr === 'err') {
            if (i === 0) {
              st = 'Error'
              cls = 'c-err'
              det = 'No se pudo leer: columnas distintas a las acordadas'
              sol =
                x.now != null
                  ? 'Reintento automático 10:30; si falla, pedir reenvío al custodio'
                  : 'Reprocesado con el archivo reenviado por el custodio'
            } else {
              st = 'No ejecutado'
              cls = 'c-pend'
              det = 'Espera que el archivo se pueda leer'
              sol = 'Se ejecuta al leer el archivo'
            }
          } else if (pr === 'empty') {
            if (i === 1) {
              st = 'Error'
              cls = 'c-err'
              det = 'El archivo llegó sin filas'
              sol = 'Confirmar con el custodio si no hubo movimientos o reenviar'
            } else if (i > 1) {
              st = 'No ejecutado'
              cls = 'c-pend'
              det = 'No hay filas que revisar'
              sol = '—'
            }
          } else if (pr === 'warn' && (i === 2 || i === 3)) {
            st = 'Con hallazgo'
            cls = 'c-wait'
            const H =
              f.fl === 'mov'
                ? i === 3
                  ? f.cli === 'Ameris'
                    ? ['Código TRF-EXT de Ameris sin equivalencia: 1 movimiento (ACC-7615)', 'eq3']
                    : ['Código X29 de Sura sin equivalencia: 1 movimiento (ACC-1031)', 'eq1']
                  : [
                      '1 movimiento repetido en el archivo',
                      null,
                      'Regla automática de duplicados: se dejó uno',
                    ]
                : f.fl === 'sal'
                  ? i === 2
                    ? ['CFIRENTAPRIV-B: 1.250 cuotas sin origen (ACC-1031)', 'an1']
                    : ['Caja ACC-6050: +450 CLP sin explicar', 'mf2']
                  : i === 2
                    ? ['CFINRENTA +7,1 % en el día', null, 'Pasa a QA de precios (QA-P01)']
                    : [
                        '1 activo sin precio del día',
                        null,
                        'Regla automática: último precio disponible',
                      ]
            const HOW = {
              ok: 'Aprobado en Proceso del día',
              prop: 'Propuesta en Proceso del día · espera aprobación (cuatro ojos)',
              cli: 'Preguntado al cliente desde Proceso del día · espera respuesta',
              task: 'Tarea interna creada desde Proceso del día',
              esc: 'Escalado al supervisor desde Proceso del día',
            }
            const past = x.iso && x.iso < s.date
            det = H[0]
            if (!H[1]) {
              sol = H[2]
              if (/regla/i.test(H[2])) {
                st = 'Resuelto por regla'
                cls = 'c-ok'
              }
            } else if (past) {
              sol = 'Justificado en Proceso del día del ' + self.dShort(x.iso) + ' · Analista 03'
              st = 'Resuelto'
              cls = 'c-ok'
            } else {
              const rs = (function () {
                try {
                  return JSON.parse(window.localStorage.getItem('vk-proc-res') || '{}')
                } catch (e) {
                  return {}
                }
              })()[H[1]]
              sol = rs ? HOW[rs] + ' · Analista 03' : 'Pendiente · caso abierto en Proceso del día'
              if (rs === 'ok' || rs === 'prop') {
                st = 'Resuelto'
                cls = 'c-ok'
              }
            }
          } else if (pr === 'proc') {
            st = i === 0 ? 'OK' : 'En curso'
            cls = i === 0 ? 'c-ok' : 'c-proc'
            det = i === 0 ? 'Sin hallazgos' : 'Procesando'
          }
          const ref =
            cls === 'c-pend'
              ? '—'
              : 'QC-' +
                String(x.iso || '').replace(/-/g, '') +
                '-' +
                f.id +
                '-' +
                q[0].replace('QC-', '')
          return {
            id: q[0],
            n: q[1],
            q: q[2],
            st: st,
            cls: cls,
            det: det,
            sol: sol,
            solCls: /^Pendiente/.test(sol) ? 'fl-solp' : '',
            ref: ref,
          }
        })
        const hall = val.filter(function (v) {
          return v.cls === 'c-wait' || v.cls === 'c-err'
        }).length
        const rules =
          nofile || pr === 'err' || pr === 'empty'
            ? []
            : {
                mov: [
                  {
                    t: 'Equivalencias homologadas solas',
                    d: 'Códigos ya conocidos del custodio se tradujeron a su tipo en varenne sin intervención.',
                    k: (f.id === 'M2' ? '42' : f.id === 'M4' ? '18' : '27') + ' movimientos',
                  },
                ],
                sal: [
                  {
                    t: 'Redondeo de caja',
                    d: 'Diferencias de hasta 1 CLP por redondeo del custodio se ajustan solas y quedan registradas.',
                    k: '3 cuentas',
                  },
                ],
                pre: [
                  {
                    t: 'Precio del día faltante: último precio disponible',
                    d: 'FIPASEATTLE (último 17-09), CFINRENTA-A y BCU-0530 (21-09). La política de vigencia sigue pendiente (PRE-004).',
                    k: '3 activos',
                  },
                  {
                    t: 'Cascada de precios por cliente',
                    d: 'Para cada activo se usa la primera fuente con precio válido según el orden que definió el cliente.',
                    k: '1.188 · 14 · 2',
                  },
                ],
              }[f.fl] || []
        V.d.tDet = String(dt === 'det')
        V.d.tVal = String(dt === 'val')
        V.d.isDet = dt === 'det'
        V.d.isVal = dt === 'val'
        V.d.goDet = function () {
          self.setState({ dtab: 'det' })
        }
        V.d.goVal = function () {
          self.setState({ dtab: 'val' })
        }
        V.d.val = val
        V.d.valN = String(hall || 0)
        V.d.rules = rules
        V.d.noRules = rules.length === 0
        V.d.valSub = nofile
          ? 'no se ejecutan sin archivo'
          : val.filter(function (v) {
              return v.cls === 'c-ok'
            }).length +
            ' de ' +
            val.length +
            ' sin hallazgos'
        V.d.valLead = nofile
          ? 'Sin archivo no hay validaciones: varenne no completa cifras con valores inventados.'
          : 'Lo mismo que el paso Coherencia automática del Proceso del día, pero solo para este archivo: qué se revisó, qué resolvió una regla y qué pasa a una persona.'
        V.d.toCase = hall
          ? hall + (hall === 1 ? ' hallazgo pasa' : ' hallazgos pasan') + ' a casuísticas'
          : 'Nada pasa a casuísticas'
        V.d.toCaseSub = hall
          ? 'Se resuelven en el paso 3 del Proceso del día, con la propuesta de varenne.'
          : 'El archivo pasó todas las validaciones o todavía no se procesa.'
      }
    }
    Object.assign(V, CM.v)
    // libros «Flujo completo» para el menú de exportación del kit de tablas
    if (typeof window !== 'undefined') {
      window.__vkBooks = window.__vkBooks || {}
      delete window.__vkBooks['cn-t']
      delete window.__vkBooks['fl-t']
      if (q.expected && s.fl === 'con' && CM.v.hasLines) window.__vkBooks['cn-t'] = CM.book
      else if (q.expected && s.fl !== 'con')
        window.__vkBooks['fl-t'] = this.flowBook(s, q, this.evalDay(s.date, s.fl))
    }
    return Object.assign(
      V,
      this.dtVals({
        label: q.today ? 'Hoy · mar 22 sep' : this.dShort(s.date),
        title: 'Día de la línea de tiempo',
        note: 'Elige el día que quieres revisar. En un día pasado no hay hora actual: se ve lo que ocurrió. Datos de ejemplo.',
        cal: true,
        custom: false,
        modes: false,
        minIso: '2026-06-01',
        maxIso: '2026-09-22',
        presets: [
          { id: 'hoy', name: 'Hoy', range: 'mar 22 sep', set: { date: '2026-09-22' } },
          { id: 'ayer', name: 'Ayer', range: 'lun 21 sep', set: { date: '2026-09-21' } },
          { id: 'jue', name: 'Jueves anterior', range: 'jue 17 sep', set: { date: '2026-09-17' } },
          {
            id: 'fer',
            name: 'Feriado de ejemplo',
            range: 'vie 18 sep',
            set: { date: '2026-09-18' },
          },
        ],
      }),
    )
  }
  /* conciliaciones que dependen de los archivos del día */
  depsFor(all, q) {
    const self = this,
      out = []
    if (!q.expected) return out
    const pairs = [
      ['BTG Pactual', 'Pondera'],
      ['Credicorp', 'Pondera'],
      ['MBI', 'Ameris'],
    ]
    pairs.forEach(function (pr) {
      const need = all.filter(function (x) {
        return x.f.cus === pr[0] && x.f.cli === pr[1]
      })
      const bad = need.filter(function (x) {
        return x.arr == null || x.proc === 'err' || x.proc === 'empty'
      })
      const nm = function (x) {
        return x.f.name.toLowerCase()
      }
      let why, lbl, cls
      if (!bad.length) {
        why = 'Tiene los ' + need.length + ' archivos que necesita, recibidos y procesados.'
        lbl = 'Puede cerrarse'
        cls = 'c-ok'
      } else {
        const parts = bad.map(function (x) {
          return (
            self.cap(nm(x)) +
            (x.arr == null
              ? x.rec === 'miss'
                ? ' no llegó al corte'
                : ' todavía no llega'
              : x.proc === 'empty'
                ? ' llegó vacío'
                : ' terminó con error')
          )
        })
        why = parts.join('. ') + '.'
        lbl = 'Bloqueada'
        cls = 'c-err'
      }
      out.push({ name: pr[0], cli: pr[1], why: why, lbl: lbl, cls: cls, blocked: bad.length > 0 })
    })
    return out
  }
  depSum(deps, q) {
    const b = deps.filter(function (d) {
      return d.blocked
    })
    if (!b.length)
      return (
        'Las ' +
        deps.length +
        ' conciliaciones del día tienen todos sus archivos y pueden cerrarse.'
      )
    return (
      b.length +
      ' de ' +
      deps.length +
      ' conciliaciones no pueden declararse completas: ' +
      this.lst(
        b.map(function (d) {
          return d.name + ' · ' + d.cli
        }),
      ) +
      '.'
    )
  }
}

export default Component
