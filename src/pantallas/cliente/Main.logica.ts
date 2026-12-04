// @ts-nocheck
// Origen: Main.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = {
      filter: 'todos',
      mon: '2026-09',
      qi: 0,
      dtOpen: false,
      per: 'hoy',
      date: '2026-09-22',
      from: '2026-09-01',
      to: '2026-09-22',
      calY: 2026,
      calM: 8,
      mode: 'd',
      dr: null,
      full: false,
      sel: null,
      resolved: {},
      replying: false,
      reply: '',
      toast: '',
      last: null,
    }
  }
  data() {
    return [
      {
        id: 'lirquen',
        name: 'Fundación Lirquén',
        acc: 'ACC-2210',
        st: 'err',
        accounts: '7 de 9',
        diffs: 2,
        amount: '−4,4',
        aum: '7.102,8',
        prices: 'al día',
        updated: 'hoy 09:12',
        ev: { 18: 'err', 19: 'err', 21: 'err' },
        c: {
          title:
            'La cartola de Credicorp trae 200 unidades más del bono BCU-0300-01-28 que la de BTG.',
          text: 'varenne encontró la diferencia al cuadrar las posiciones del 18 sep. La causa probable es una transferencia entre custodios que BTG aún no refleja. varenne preparó la pregunta; la decisión es tuya.',
          before: '1.284,6',
          beforeK: 'Según BTG · 18 sep',
          delta: '−4,4',
          after: '1.289,0',
          afterK: 'Según Credicorp · 18 sep',
          ev: [
            { name: 'Cartola Credicorp · 18 sep · posiciones', hash: 'sha256 9f3a…c1e4' },
            { name: 'Cartola BTG · 18 sep · posiciones', hash: 'sha256 71bd…08a2' },
            { name: 'Corrida 2026-09-22-A · línea 1.482', hash: 'varenne' },
          ],
          q: '¿Hubo una transferencia de 200 unidades de BCU-0300-01-28 desde BTG a Credicorp el 18 sep? Si sí, adjunta la instrucción.',
          qState: 'Por responder',
          qCls: 'c-wait',
          qb: 'qb-wait',
        },
      },
      {
        id: 'pehuen',
        name: 'Inversiones Pehuén',
        acc: 'ACC-3310',
        st: 'resp',
        accounts: '3 de 4',
        diffs: 1,
        amount: '+0,7',
        aum: '5.214,0',
        prices: 'al día',
        updated: 'hoy 08:40',
        ev: { 19: 'err', 21: 'resp' },
        c: {
          title: 'Respondiste el 20 sep, pero la cuenta sigue descuadrada en +0,7 M CLP.',
          text: 'Registraste el dividendo de SQM-B como propuso varenne. Al reprocesar, la diferencia no cerró: la cartola de MBI trae el pago dos veces (líneas 7 y 9). varenne preparó una segunda pregunta; la decisión es tuya.',
          before: '5.213,3',
          beforeK: 'Valorizado tras tu respuesta · 21 sep',
          delta: '+0,7',
          after: '5.214,0',
          afterK: 'Según MBI · 19 sep',
          ev: [
            { name: 'Cartola MBI · 19 sep · movimientos · líneas 7 y 9', hash: 'sha256 2a90…77fe' },
            { name: 'Tu respuesta · 20 sep 17:42 · registrar dividendo', hash: 'MV' },
            { name: 'Circular 660 · Formulario N°1 · SQM-B', hash: 'pendiente' },
          ],
          q: '¿La línea 9 de la cartola de MBI es un duplicado del dividendo de SQM-B? Si sí, pidamos a MBI la corrección.',
          qState: 'Respondida · sigue descuadrado',
          qCls: 'c-resp',
          qb: 'qb-resp',
        },
      },
      {
        id: 'aliaga',
        name: 'Familia Aliaga',
        acc: 'ACC-4471',
        st: 'wait',
        accounts: '5 de 6',
        diffs: 1,
        amount: '−1,2',
        aum: '6.480,2',
        prices: 'al día',
        updated: 'ayer 17:05',
        ev: { 19: 'wait', 21: 'wait' },
        c: {
          title:
            'Hay un rescate de 1,2 M CLP del 19 sep que no está en el mandato de la familia Aliaga.',
          text: 'La cartola de BTG trae un rescate del Fondo Moneda Renta CLP sin instrucción adjunta. varenne preguntó a la firma el 19 sep y espera respuesta.',
          before: '6.481,4',
          beforeK: 'Según mandato',
          delta: '−1,2',
          after: '6.480,2',
          afterK: 'Según BTG · 19 sep',
          ev: [{ name: 'Cartola BTG · 19 sep · movimientos · línea 14', hash: 'sha256 4c21…9e7d' }],
          q: '¿El rescate de 1,2 M CLP del 19 sep fue una instrucción directa de la familia? Si sí, adjunta el correo.',
          qState: 'Por responder',
          qCls: 'c-wait',
          qb: 'qb-wait',
        },
      },
      {
        id: 'rojas',
        name: 'Familia Rojas',
        acc: 'ACC-1180',
        st: 'stale',
        accounts: '5 de 5',
        diffs: 0,
        amount: '0,0',
        aum: '9.519,4',
        prices: '2 activos · 3 días',
        updated: 'hoy 07:30',
        ev: { 18: 'stale', 19: 'stale', 21: 'stale' },
      },
      {
        id: 'bravo',
        name: 'Familia Bravo Contreras',
        acc: 'ACC-2905',
        st: 'stale',
        accounts: '3 de 3',
        diffs: 0,
        amount: '0,0',
        aum: '3.890,6',
        prices: '1 activo · 1 día',
        updated: 'hoy 07:30',
        ev: { 19: 'stale', 21: 'stale' },
      },
      {
        id: 'nahuel',
        name: 'Agrícola Nahuelbuta',
        acc: 'ACC-3721',
        st: 'proc',
        accounts: '2 de 4',
        diffs: 0,
        amount: '0,0',
        aum: '3.412,3',
        prices: 'al día',
        updated: 'hoy 09:30',
        ev: { 17: 'proc', 18: 'proc', 19: 'proc', 21: 'proc' },
      },
      {
        id: 'undurraga',
        name: 'Familia Undurraga',
        acc: 'ACC-4102',
        st: 'proc',
        accounts: '1 de 3',
        diffs: 0,
        amount: '0,0',
        aum: '2.980,0',
        prices: 'al día',
        updated: 'hoy 09:28',
        ev: { 16: 'proc', 17: 'proc', 18: 'proc', 19: 'proc', 21: 'proc' },
      },
      {
        id: 'lagos',
        name: 'Sucesión Lagos',
        acc: 'ACC-1512',
        st: 'ok',
        accounts: '2 de 2',
        diffs: 0,
        amount: '0,0',
        aum: '1.985,0',
        prices: 'al día',
        updated: 'hoy 08:05',
        ev: { 21: 'ok' },
      },
      {
        id: 'montt',
        name: 'Familia Montt',
        acc: 'ACC-2044',
        st: 'ok',
        accounts: '4 de 4',
        diffs: 0,
        amount: '0,0',
        aum: '2.641,5',
        prices: 'al día',
        updated: 'hoy 08:02',
        ev: { 21: 'ok' },
      },
      {
        id: 'rioclaro',
        name: 'Fundación Río Claro',
        acc: 'ACC-3390',
        st: 'ok',
        accounts: '3 de 3',
        diffs: 0,
        amount: '0,0',
        aum: '1.720,0',
        prices: 'al día',
        updated: 'hoy 07:58',
        ev: { 21: 'ok' },
      },
      {
        id: 'echeverria',
        name: 'Familia Echeverría',
        acc: 'ACC-5001',
        st: 'pend',
        accounts: '0 de 2',
        diffs: 0,
        amount: '0,0',
        aum: '1.900,0',
        prices: 'sin cartola',
        updated: 'esperando BTG',
        ev: { 17: 'pend', 18: 'pend', 19: 'pend', 21: 'pend' },
      },
      {
        id: 'cuncumen',
        name: 'Inmobiliaria Cuncumén',
        acc: 'ACC-4480',
        st: 'pend',
        accounts: '0 de 1',
        diffs: 0,
        amount: '0,0',
        aum: '1.367,8',
        prices: 'sin cartola',
        updated: 'esperando MBI',
        ev: { 18: 'pend', 19: 'pend', 21: 'pend' },
      },
    ]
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

  renderVals() {
    const s = this.state,
      self = this
    const L = {
      err: 'Con diferencias',
      resp: 'Respondida · sigue descuadrado',
      wait: 'Esperan respuesta',
      stale: 'Precio desfasado',
      proc: 'En proceso',
      ok: 'Conciliado',
      pend: 'Pendiente',
    }
    const C = {
      err: 'c-err',
      resp: 'c-resp',
      wait: 'c-wait',
      stale: 'c-stale',
      proc: 'c-proc',
      ok: 'c-ok',
      pend: 'c-pend',
    }
    const PD = {
      err: 'ok2',
      resp: 'ok2',
      wait: 'ok2',
      stale: 'stale',
      proc: 'ok2',
      ok: 'ok2',
      pend: 'pend',
    }
    const ORD = { err: 0, resp: 1, wait: 2, stale: 3, proc: 4, pend: 5, ok: 6 }
    const DT = {
      ok: 'conciliado el mismo día',
      ok2: 'conciliado',
      stale: 'conciliado · precio desfasado',
      proc: 'en proceso',
      wait: 'esperan respuesta',
      resp: 'respondida · sigue descuadrado',
      err: 'con diferencias',
      pend: 'pendiente · sin cartola',
      none: 'sin dato',
      fut: 'aún no llega',
    }
    const WD = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'],
      MN = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
    const TODAY = '2026-09-22'
    /* datos de ejemplo por cliente: cartolas esperadas por custodio [BTG, Credicorp, MBI, Santander AM] (suman 23, 15, 10 y 6 = 54), entrega de agosto e informe mensual */
    const EX = {
      lirquen: {
        cart: [4, 5, 0, 2],
        del: ['wait', 'Tarde · 2 días', '12 sep · plazo 10 sep'],
        rep: ['ok', 'Entregado'],
      },
      pehuen: {
        cart: [0, 0, 5, 0],
        del: ['ok', 'A tiempo', '9 sep · plazo 10 sep'],
        rep: ['ok', 'Entregado'],
      },
      aliaga: {
        cart: [5, 2, 0, 0],
        del: ['wait', 'Tarde · 1 día', '11 sep · plazo 10 sep'],
        rep: ['ok', 'Entregado'],
      },
      rojas: {
        cart: [3, 3, 0, 0],
        del: ['ok', 'A tiempo', '8 sep · plazo 10 sep'],
        rep: ['pend', 'Espera firma'],
      },
      bravo: {
        cart: [0, 2, 0, 1],
        del: ['ok', 'A tiempo', '8 sep · plazo 10 sep'],
        rep: ['ok', 'Entregado'],
      },
      nahuel: {
        cart: [0, 0, 4, 1],
        del: ['ok', 'A tiempo', '9 sep · plazo 10 sep'],
        rep: ['ok', 'Entregado'],
      },
      undurraga: {
        cart: [1, 2, 0, 0],
        del: ['ok', 'A tiempo', '8 sep · plazo 10 sep'],
        rep: ['ok', 'Entregado'],
      },
      lagos: {
        cart: [0, 0, 0, 2],
        del: ['ok', 'A tiempo', '9 sep · plazo 10 sep'],
        rep: ['ok', 'Entregado'],
      },
      montt: {
        cart: [4, 1, 0, 0],
        del: ['ok', 'A tiempo', '8 sep · plazo 10 sep'],
        rep: ['ok', 'Entregado'],
      },
      rioclaro: {
        cart: [4, 0, 0, 0],
        del: ['ok', 'A tiempo', '9 sep · plazo 10 sep'],
        rep: ['ok', 'Entregado'],
      },
      echeverria: {
        cart: [2, 0, 0, 0],
        del: ['pend', 'Sin cartola completa', 'fuera del análisis'],
        rep: ['pend', 'No aplica'],
      },
      cuncumen: {
        cart: [0, 0, 1, 0],
        del: ['pend', 'Sin cartola completa', 'fuera del análisis'],
        rep: ['pend', 'No aplica'],
      },
    }
    const CUN = ['BTG Pactual', 'Credicorp', 'MBI', 'Santander AM'],
      CUS = ['BTG', 'Credicorp', 'MBI', 'Santander AM'],
      CUL = ['09:05', '07:30', '08:48', '07:12'],
      SN = { echeverria: 'Echeverría', cuncumen: 'Cuncumén' }
    const all0 = this.data()
    const resolveEv = function (c) {
      const o = {}
      Object.keys(c.ev).forEach(function (k) {
        const v = c.ev[k]
        o[k] = v === 'err' || v === 'wait' || v === 'resp' ? 'proc' : v
      })
      return o
    }
    const all = all0.map(function (c) {
      return s.resolved[c.id] ? Object.assign({}, c, { st: 'proc', c: null, ev: resolveEv(c) }) : c
    })
    const isAction = function (c) {
      return c.st === 'err' || c.st === 'wait' || c.st === 'resp'
    }
    const nAction = all.filter(isAction).length,
      nProceso = all.filter(function (c) {
        return c.st === 'proc' || c.st === 'stale'
      }).length,
      nOk = all.filter(function (c) {
        return c.st === 'ok'
      }).length
    const cellState = function (c, y, m, d) {
      const iso = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0')
      const we = (new Date(y, m, d).getDay() + 6) % 7 >= 5
      if (iso >= TODAY) return we ? 'none' : 'fut'
      if (y === 2026 && m === 8 && c.ev[d]) return c.ev[d]
      if (y === 2026 && m === 7 && d >= 26 && (c.id === 'echeverria' || c.id === 'cuncumen'))
        return we ? 'none' : 'pend'
      return we ? 'none' : 'ok2'
    }
    /* ---- mes ---- */
    const MONS = {
      '2026-06': [2026, 5, 'jun', 'junio', 30, 'cerrado el 10 jul'],
      '2026-07': [2026, 6, 'jul', 'julio', 31, 'cerrado el 11 ago'],
      '2026-08': [2026, 7, 'ago', 'agosto', 31, 'cerrado el 10 sep'],
      '2026-09': [2026, 8, 'sep', 'septiembre', 30, ''],
    }
    const mk = MONS[s.mon],
      my = mk[0],
      mm = mk[1],
      mn = mk[4]
    const sorted = all.slice().sort(function (a, b) {
      return ORD[a.st] - ORD[b.st] || a.name.localeCompare(b.name)
    })
    const isSep = s.mon === '2026-09'
    const nDone = all.filter(function (c) {
      return c.st === 'ok' || c.st === 'stale'
    }).length
    const dayHead = []
    for (let d = 1; d <= mn; d++) {
      const dow = (new Date(my, mm, d).getDay() + 6) % 7
      dayHead.push({ n: d, cls: (dow >= 5 ? 'we ' : '') + (isSep && d === 22 ? 'now' : '') })
    }
    const grid = sorted.map(function (c) {
      const cells = []
      for (let d = 1; d <= mn; d++) {
        const st = cellState(c, my, mm, d)
        cells.push({ cls: st, title: d + ' ' + mk[2] + ' · ' + c.name + ' · ' + DT[st] })
      }
      return {
        name: c.name,
        cells: cells,
        pick: function () {
          self.setState({ dr: 'case', sel: c.id, replying: false, full: false })
        },
      }
    })
    const months = Object.keys(MONS).map(function (k) {
      const v = MONS[k]
      return {
        name: v[3].charAt(0).toUpperCase() + v[3].slice(1),
        sub:
          k === '2026-09'
            ? nDone + ' de 12 al día'
            : (k === '2026-08' ? '10 de 12 · ' : '12 de 12 · ') + v[5],
        onStr: String(s.mon === k),
        pick: function () {
          self.setState({ mon: k })
        },
      }
    })
    /* ---- día ---- */
    const pb = (function () {
      const p = s.date.split('-').map(Number)
      const dt = new Date(p[0], p[1] - 1, p[2])
      dt.setDate(dt.getDate() - 1)
      while ((dt.getDay() + 6) % 7 >= 5) dt.setDate(dt.getDate() - 1)
      return dt
    })()
    const vy = pb.getFullYear(),
      vm = pb.getMonth(),
      vd = pb.getDate(),
      vdl = WD[pb.getDay()] + ' ' + vd + ' ' + MN[vm]
    const dp = s.date.split('-').map(Number),
      dd = new Date(dp[0], dp[1] - 1, dp[2]),
      isToday = s.date === TODAY
    const dayState = {}
    all.forEach(function (c) {
      dayState[c.id] = cellState(c, vy, vm, vd)
    })
    const missN = function (id) {
      return dayState[id] === 'pend'
        ? EX[id].cart.reduce(function (a, n) {
            return a + n
          }, 0)
        : 0
    }
    const cuT = [0, 0, 0, 0],
      cuM = [0, 0, 0, 0],
      cuW = [[], [], [], []]
    all.forEach(function (c) {
      EX[c.id].cart.forEach(function (n, i) {
        cuT[i] += n
        if (n && dayState[c.id] === 'pend') {
          cuM[i] += n
          cuW[i].push(SN[c.id] || c.name)
        }
      })
    })
    const custs = CUN.map(function (nm, i) {
      const tt = cuT[i],
        m = cuM[i],
        sq = []
      for (let k = 0; k < tt; k++) sq.push({ cls: k < tt - m ? 'ok' : 'pend' })
      return {
        name: nm,
        sub: m
          ? 'faltan ' + m + ' · ' + cuW[i].join(', ')
          : isToday
            ? 'completo · última ' + CUL[i]
            : 'completo',
        lk: m > 0,
        noLk: m === 0,
        sq: sq,
        cnt: tt - m + ' de ' + tt,
      }
    })
    const arrived = cuT.reduce(function (a, n, i) {
        return a + n - cuM[i]
      }, 0),
      expected = cuT.reduce(function (a, n) {
        return a + n
      }, 0)
    const cnt = {}
    Object.keys(DT).forEach(function (k) {
      cnt[k] = 0
    })
    all.forEach(function (c) {
      cnt[dayState[c.id]]++
    })
    const legend = [
      ['ok', 'Conciliado el mismo día'],
      ['ok2', 'Conciliado'],
      ['stale', 'Precio desfasado'],
      ['proc', 'En proceso'],
      ['wait', 'Esperan respuesta'],
      ['resp', 'Respondida · sigue descuadrado'],
      ['err', 'Con diferencias'],
      ['pend', 'Pendiente · sin cartola'],
    ].map(function (g) {
      return { cls: g[0], label: g[1], n: String(cnt[g[0]]) }
    })
    legend.push(
      { cls: 'none', label: 'Sin dato · fin de semana', n: '' },
      { cls: 'fut', label: 'Aún no llega', n: '' },
    )
    /* ---- preguntas ---- */
    const open = function (id) {
      return !s.resolved[id]
    }
    const qsAll = [
      {
        id: 'aliaga',
        who: 'Familia Aliaga · ACC-4471',
        state: 'Por responder',
        chipCls: 'c-wait',
        due: 'Vence hoy 18:00',
        meta: 'Fondo Moneda Renta CLP · −1,2 M CLP · 19 sep',
        text: 'El custodio informa un rescate el 19 sep que no está en el mandato. ¿Lo confirmas o fue una instrucción directa de la familia?',
        done: 'Respondida · reprocesando',
        open: true,
      },
      {
        id: 'lirquen',
        who: 'Fundación Lirquén · ACC-2210',
        state: 'Por responder',
        chipCls: 'c-wait',
        due: 'Vence 24 sep',
        meta: 'Bono BCU-0300-01-28 · 1.200 vs 1.000 unidades · 18 sep',
        text: 'La cartola de Credicorp muestra 1.200 unidades y la de BTG 1.000. ¿Hubo una transferencia entre custodios?',
        done: 'Respondida · reprocesando',
        open: true,
      },
      {
        id: 'pehuen',
        who: 'Inversiones Pehuén · ACC-3310',
        state: 'Respondida · sigue descuadrado',
        chipCls: 'c-resp',
        due: 'Respondida 20 sep',
        meta: 'Dividendo SQM-B · +0,7 M CLP · tú respondiste',
        text: 'Registraste el dividendo, pero la cuenta sigue +0,7 M CLP arriba: MBI trae el pago dos veces. varenne preparó una segunda pregunta.',
        done: 'Respondida · reprocesando',
        open: false,
      },
      {
        id: 'echeverria',
        who: 'Familia Echeverría · ACC-5001',
        state: 'Esperan respuesta',
        chipCls: 'c-wait',
        due: 'Enviada a BTG 21 sep',
        meta: 'Cartolas del 17 al 21 sep · 2 cuentas',
        text: 'No llegaron las cartolas de BTG de esta semana. varenne pidió el reenvío y espera la respuesta del custodio.',
        done: '',
        open: false,
      },
      {
        id: 'nahuel',
        who: 'Agrícola Nahuelbuta · ACC-3721',
        state: 'Respondida · cuadró',
        chipCls: 'c-ok',
        due: 'Respondida 21 sep',
        meta: 'Aporte 0,3 M CLP · 14 sep',
        text: 'Confirmaste que el aporte del 14 sep era el mensual. Al reprocesar la cuenta cuadró; quedan dos cuentas por conciliar.',
        done: '',
        open: false,
      },
    ]
    const qs = qsAll.map(function (q) {
      const res = s.resolved[q.id] && q.done
      return Object.assign({}, q, {
        state: res ? q.done : q.state,
        chipCls: res ? 'c-proc' : q.chipCls,
        due: res ? 'Respondida ahora' : q.due,
        tint: 't-' + (res ? 'proc' : q.chipCls.replace('c-', '')),
        pick: function () {
          self.setState({ dr: 'case', sel: q.id, replying: q.open && open(q.id), full: false })
        },
      })
    })
    const nQ = qs.filter(function (q) {
      return q.state === 'Por responder'
    }).length
    const qMax = qs.length - 3,
      qi = Math.min(s.qi, qMax)
    /* ---- tabla ---- */
    const nFalta = all.filter(function (c) {
      return missN(c.id) > 0
    }).length
    let rows = all.filter(function (c) {
      return (
        s.filter === 'todos' ||
        (s.filter === 'accion' && isAction(c)) ||
        (s.filter === 'faltan' && missN(c.id) > 0) ||
        (s.filter === 'proceso' && (c.st === 'proc' || c.st === 'stale')) ||
        (s.filter === 'ok' && c.st === 'ok')
      )
    })
    rows = rows.slice().sort(function (a, b) {
      return ORD[a.st] - ORD[b.st] || a.name.localeCompare(b.name)
    })
    const sel = all.filter(function (c) {
      return c.id === s.sel
    })[0]
    const sk = function (k, v) {
      const o = {}
      o[k] = v
      return o
    }
    const markResolved = function (msg) {
      if (!sel) return
      const r = Object.assign({}, s.resolved, sk(sel.id, true))
      self.setState({ resolved: r, last: sel.id, replying: false, reply: '', dr: null, toast: msg })
    }
    return Object.assign(
      {
        headline:
          nAction === 0
            ? 'Nada requiere tu atención. ' +
              nProceso +
              ' cierres en proceso y ' +
              nOk +
              ' conciliados.'
            : nAction +
              (nAction === 1 ? ' cierre requiere' : ' cierres requieren') +
              ' tu acción y ' +
              nQ +
              (nQ === 1 ? ' pregunta espera' : ' preguntas esperan') +
              ' respuesta.',
        monTitle: 'Cierre de ' + mk[3],
        monSub: isSep
          ? nDone +
            ' de 12 clientes al día · cada cuadrado es un cliente en un día · hasta el ' +
            21 +
            ' sep'
          : s.mon === '2026-08'
            ? 'Cerrado: 10 de 12 clientes · ' +
              mk[5] +
              ' · Echeverría y Cuncumén sin cartola completa, fuera del análisis · datos de ejemplo'
            : 'Cerrado: 12 de 12 clientes · ' + mk[5] + ' · datos de ejemplo',
        months: months,
        mgCls: mn === 31 ? 'mg31' : 'mg30',
        dayHead: dayHead,
        grid: grid,
        dayTitle: isToday
          ? 'Cierre de hoy'
          : 'Cierre del ' + WD[dd.getDay()] + ' ' + dp[2] + ' ' + MN[dp[1] - 1],
        daySub:
          'Cartolas del ' +
          vdl +
          ' · recibidas ' +
          (isToday
            ? 'hoy hasta las 09:30'
            : 'el ' + WD[dd.getDay()] + ' ' + dp[2] + ' ' + MN[dp[1] - 1]),
        custs: custs,
        cartTot: arrived + ' de ' + expected + ' cartolas',
        cliLine: cnt.ok + cnt.ok2 + cnt.stale + ' de 12 clientes al día',
        tblSub:
          arrived +
          ' de ' +
          expected +
          ' cartolas ' +
          (isToday ? 'de hoy' : 'del ' + vdl) +
          ' · ' +
          (cnt.ok + cnt.ok2 + cnt.stale) +
          ' de 12 al día · ' +
          nAction +
          (nAction === 1 ? ' requiere' : ' requieren') +
          ' acción',
        goFaltan: function () {
          self.setState({ filter: 'faltan' })
          setTimeout(function () {
            const el = document.getElementById('clientes')
            if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }, 80)
        },
        goClientes: function () {
          setTimeout(function () {
            const el = document.getElementById('clientes')
            if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }, 20)
        },
        legendDay: 'Estado al ' + vdl + ':',
        legend: legend,
        qs: qs,
        qSub:
          nQ +
          (nQ === 1 ? ' espera' : ' esperan') +
          ' tu respuesta · 1 respondida sigue descuadrada',
        qPos: 'qs-p' + qi,
        qRange: qi + 1 + '–' + (qi + 3) + ' de ' + qs.length,
        qPrev: function () {
          self.setState({ qi: Math.max(0, qi - 1) })
        },
        qNext: function () {
          self.setState({ qi: Math.min(qMax, qi + 1) })
        },
        qPrevOff: qi === 0,
        qNextOff: qi === qMax,
        nAction: nAction,
        nProceso: nProceso,
        nOk: nOk,
        nFalta: nFalta,
        f: {
          faltan: String(s.filter === 'faltan'),
          accion: String(s.filter === 'accion'),
          proceso: String(s.filter === 'proceso'),
          ok: String(s.filter === 'ok'),
          todos: String(s.filter === 'todos'),
        },
        fFaltan: function () {
          self.setState({ filter: 'faltan' })
        },
        fAccion: function () {
          self.setState({ filter: 'accion' })
        },
        fProceso: function () {
          self.setState({ filter: 'proceso' })
        },
        fOk: function () {
          self.setState({ filter: 'ok' })
        },
        fTodos: function () {
          self.setState({ filter: 'todos' })
        },
        empty: rows.length === 0,
        emptyMsg:
          s.filter === 'faltan'
            ? 'Todas las cartolas llegaron.'
            : 'Nada requiere tu atención en este filtro. Verificado contra la corrida 2026-09-22-A.',
        rows: rows.map(function (c) {
          const x = EX[c.id],
            mn = missN(c.id),
            tot = x.cart.reduce(function (a, n) {
              return a + n
            }, 0),
            who = x.cart
              .map(function (n, i) {
                return n ? CUS[i] : ''
              })
              .filter(Boolean)
              .join(' y ')
          return {
            name: c.name,
            acc: c.acc,
            aum: c.aum,
            label: L[c.st],
            chipCls: C[c.st],
            accounts: c.accounts,
            diffs: c.diffs,
            amount: c.amount,
            amtCls: c.amount.charAt(0) === '−' ? 'neg' : '',
            prices: c.prices,
            pdot: PD[c.st],
            updated: c.updated,
            cartDot: mn ? 'pend' : 'ok2',
            cartLabel: mn ? 'Faltan' : 'Completas',
            cartSub: mn ? '0 de ' + tot + ' · ' + who : tot + ' de ' + tot,
            delCls: 'c-' + x.del[0],
            delLabel: x.del[1],
            delSub: x.del[2],
            repCls: 'c-' + x.rep[0],
            repLabel: x.rep[1],
            selStr: String(c.id === s.sel && s.dr === 'case'),
            pick: function () {
              self.setState({ dr: 'case', sel: c.id, replying: false, full: false })
            },
          }
        }),
        hasDr: !!s.dr,
        fullCls: s.full ? 'full' : '',
        drTag: sel ? sel.acc : '',
        drTitle: sel
          ? sel.c
            ? sel.c.title
            : sel.st === 'pend'
              ? 'Sin cartola todavía: el cierre no empezó.'
              : sel.st === 'stale'
                ? 'Cuadró y está valorizado, pero con un precio que no es del día.'
                : sel.st === 'proc'
                  ? 'La conciliación está en curso y no tiene diferencias abiertas.'
                  : 'Nada requiere tu atención. Verificado contra la corrida 2026-09-22-A.'
          : '',
        drMeta: sel ? sel.name + ' · cierre sep 2026 · ' + sel.updated : '',
        closeDr: function () {
          self.setState({ dr: null, full: false })
        },
        toggleFull: function () {
          self.setState({ full: !s.full })
        },
        hasCase: !!(sel && sel.c),
        noCase: !!(sel && !sel.c),
        sel: sel
          ? {
              label: L[sel.st],
              chipCls: C[sel.st],
              case: sel.c || {},
              accounts: sel.accounts,
              aum: sel.aum,
              prices: sel.prices,
              noText:
                sel.st === 'stale'
                  ? 'El recálculo es automático cuando llega el precio y la marca se cierra sola. Las cifras publicadas llevan la marca amarilla mientras tanto.'
                  : sel.st === 'pend'
                    ? 'varenne avisa cuando el custodio entregue. ' + sel.updated + '.'
                    : 'Diferencia residual: 0,00. ' + sel.accounts + ' cuentas conciliadas.',
            }
          : { case: {} },
        replying: s.replying,
        reply: s.reply,
        replyLabel: s.replying ? 'Cerrar respuesta' : 'Responder con información',
        onReply: function (e) {
          self.setState({ reply: e.target.value })
        },
        toggleReply: function () {
          self.setState({ replying: !s.replying })
        },
        confirmSel: function () {
          markResolved(sel.name + ' · confirmado · el cierre vuelve a En proceso')
        },
        confirmClient: function () {
          markResolved(sel.name + ' · confirmado por el cliente · el cierre vuelve a En proceso')
        },
        sendClient: function () {
          markResolved(
            'Pregunta enviada al canal de ' + sel.name + ' en Mensajes · el caso espera respuesta',
          )
        },
        drCrumb: sel ? 'Clientes › ' + sel.name : '',
        hasToast: !!s.toast,
        toast: s.toast,
        undo: function () {
          const r = Object.assign({}, s.resolved)
          delete r[s.last]
          self.setState({ resolved: r, toast: '' })
        },
      },
      this.dtVals({
        label: isToday ? 'Hoy · mar 22 sep' : WD[dd.getDay()] + ' ' + dp[2] + ' ' + MN[dp[1] - 1],
        title: 'Fecha del cierre diario',
        note: 'Los cuadraditos del mes no cambian: la fecha elige qué día de cartolas ves en «Cierre de hoy». Datos de ejemplo, corte 21 sep.',
        cal: true,
        custom: false,
        modes: false,
        minIso: '2026-06-01',
        maxIso: '2026-09-22',
        presets: [
          { id: 'hoy', name: 'Hoy', range: 'mar 22 sep', set: { date: '2026-09-22' } },
          { id: 'ayer', name: 'Ayer', range: 'lun 21 sep', set: { date: '2026-09-21' } },
          { id: 'sem', name: 'Hace una semana', range: 'mar 15 sep', set: { date: '2026-09-15' } },
        ],
      }),
    )
  }
}

export default Component
