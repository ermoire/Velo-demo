// @ts-nocheck
// Origen: Precios.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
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
      view: 'mine',
      filter: 'all',
      type: 'all',
      pills: true,
      chk: {},
      drw: 0,
      full: false,
      cmp: false,
      focus: 0,
      tk: false,
      tkIds: [],
      tkTitle: '',
      tkBody: '',
      tkScope: 'ids',
      tkPrio: 'Normal',
      tkErr: false,
      nextTk: 419,
      toast: '',
      toastId: 0,
      toastUndo: '',
      toastLink: false,
      prevChk: null,
      adj: (function () {
        try {
          return JSON.parse(localStorage.getItem('vk-pr-adj') || '[]')
        } catch (e) {
          return []
        }
      })(),
      adjF: null,
      lin: 0,
      qaCtx: null,
    }
    try {
      const g = JSON.parse(localStorage.getItem('vk-pr-goto') || 'null')
      if (g && g.nemo) {
        localStorage.removeItem('vk-pr-goto')
        const d = this.defs().filter(function (x) {
          return x.nemo === g.nemo
        })[0]
        if (d)
          Object.assign(this.state, {
            drw: d.id,
            dv: 'tb',
            lin: this.dn(g.day),
            qaCtx: g,
            full: true,
            adjF: {
              nv: g.nv || '',
              kind: g.kind || '',
              mot: 'Excepción ' + g.ctl + ' (' + g.ctlName + '): ' + g.res + '. ',
              ev: 'QA ' + g.ctl + ' · corrida ' + g.run + ' · ' + g.obs,
            },
          })
      }
    } catch (e) {}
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

  /* ---------- utilidades de fecha (días desde 1970, solo para cálculo; "hoy" es fija) ---------- */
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
  bdLe(n) {
    while (!this.isBd(n)) n--
    return n
  }
  bdLt(n) {
    return this.bdLe(n - 1)
  }
  bdBack(n, k) {
    n = this.bdLe(n)
    while (k > 0) {
      n = this.bdLt(n)
      k--
    }
    return n
  }
  bdays(a, b) {
    const o = []
    for (let n = a; n <= b; n++) if (this.isBd(n)) o.push(n)
    return o
  }
  fd(n) {
    const M = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
    const p = this.di(n).split('-')
    return +p[2] + ' ' + M[+p[1] - 1]
  }
  fdy(n) {
    return this.fd(n) + ' ' + this.di(n).slice(0, 4)
  }
  fx(x, d) {
    const neg = x < 0 && Math.abs(x).toFixed(d) !== (0).toFixed(d)
    const a = Math.abs(x).toFixed(d).split('.')
    a[0] = a[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    return (neg ? '−' : '') + a.join(',')
  }
  fp(x, d) {
    const v = x * 100,
      t = this.fx(Math.abs(v), d == null ? 2 : d)
    const z = Math.abs(v).toFixed(d == null ? 2 : d) === (0).toFixed(d == null ? 2 : d)
    return (z ? '' : v > 0 ? '+' : '−') + t + ' %'
  }
  pl(n, a, b) {
    return n === 1 ? a : b
  }
  rng(seed) {
    let a = seed >>> 0
    return function () {
      a = (a + 0x6d2b79f5) >>> 0
      let t = a
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  /* ---------- catálogo de ejemplo (13 instrumentos) ---------- */
  defs() {
    return [
      {
        id: 1,
        grp: 'fi',
        name: 'Fondo Inmobiliario Rentas IV · serie B',
        ids: 'CL0002189034 · FIRENTIV-B',
        nemo: 'FIRENTIV-B',
        src: 'CMF',
        dec: 4,
        px: 1284.6512,
        dv: 0.0012,
        vol: 0.001,
        drift: 0.00016,
        cr: 1,
        inPort: 4,
        end: '2026-09-18',
        skip: [
          '2026-06-03',
          '2026-06-04',
          '2026-06-05',
          '2026-06-22',
          '2026-06-23',
          '2026-07-08',
          '2026-07-09',
          '2026-07-10',
          '2026-07-20',
          '2026-07-21',
          '2026-08-05',
          '2026-08-06',
          '2026-08-24',
          '2026-08-25',
          '2026-08-26',
          '2026-09-09',
          '2026-09-10',
          '2026-09-11',
        ],
        others: [{ src: 'Custodio · BTG', r: 1 }],
        note: 'La CMF publica los fondos de inversión con rezago. El recálculo es automático al llegar el precio nuevo.',
        disc: 'ninguna',
        dk: 0,
      },
      {
        id: 2,
        grp: 'fi',
        name: 'FIP CHL Infraestructura · cuota',
        ids: 'CLFIP00871 · CHL-INFRA',
        nemo: 'CHL-INFRA',
        src: 'Administrador · Avenida',
        dec: 4,
        px: 10412.0,
        dv: 0,
        flat: true,
        steps: { '2026-06-30': 0.009, '2026-08-31': 0.0035 },
        cr: 1,
        inPort: 2,
        end: '2026-09-18',
        skip: ['2026-07-27', '2026-07-28'],
        others: [],
        note: 'Fondo privado: el administrador Avenida entrega el valor cuota con atraso (ticket TK-0139). Se mantiene el último valor aprobado hasta que llegue el siguiente.',
        disc: 'ninguna',
        dk: 0,
      },
      {
        id: 3,
        grp: 'rf',
        name: 'Bono BCU-0300-01-28',
        ids: 'CL0002331872 · BCU0300128',
        nemo: 'BCU0300128',
        src: 'Bloomberg',
        dec: 4,
        px: 98.412,
        dv: -0.0004,
        vol: 0.0021,
        drift: 0.00008,
        cr: 98.39 / 98.412,
        inPort: 6,
        end: '2026-09-18',
        skip: ['2026-06-12', '2026-07-10', '2026-08-14', '2026-09-04'],
        others: [
          { src: 'Custodio · Credicorp', r: 98.39 / 98.412 },
          { src: 'Custodio · BTG', r: 98.4 / 98.412 },
        ],
        note: 'Ningún proveedor publicó precio el 21 sep. Se usa el del 18 sep y la fila queda marcada como desfasada hasta que llegue uno nuevo.',
        disc: '+0,02 %',
        dk: 1,
      },
      {
        id: 4,
        grp: 'fm',
        name: 'Fondo Small Cap Chile · serie A',
        ids: 'CL0001920045 · SMALLCAP-A',
        nemo: 'SMALLCAP-A',
        src: 'CMF',
        dec: 4,
        px: 2118.3047,
        dv: -0.034,
        vol: 0.0125,
        cap: 0.027,
        drift: 0.0001,
        cr: 1,
        shift: 1,
        inPort: 5,
        jumps: { '2026-08-06': -0.031, '2026-07-14': 0.032 },
        others: [],
        note: 'Salto de −3,4 % frente al día anterior, sobre el umbral del 3 %. Precio confirmado por la CMF.',
        disc: 'ninguna',
        dk: 0,
      },
      {
        id: 5,
        grp: 'fm',
        name: 'Fondo Moneda Renta CLP · serie I',
        ids: 'CL0001877211 · MONRENTA-I',
        nemo: 'MONRENTA-I',
        src: 'CMF',
        dec: 4,
        px: 1052.7718,
        dv: 0.0002,
        vol: 0.0007,
        drift: 0.00022,
        cr: 1052.77 / 1052.7718,
        shift: 1,
        inPort: 9,
        others: [{ src: 'Custodio · BTG', r: 1052.77 / 1052.7718 }],
        note: 'BTG redondea a 4 decimales; la diferencia es de redondeo y no afecta la valorización.',
        disc: '+0,00 %',
        dk: 1,
      },
      {
        id: 6,
        grp: 'fm',
        name: 'Fondo Deuda Latam USD · serie B',
        ids: 'CL0001993302 · DEUDALAT-B',
        nemo: 'DEUDALAT-B',
        src: 'CMF',
        dec: 4,
        px: 11.2043,
        dv: 0.0009,
        vol: 0.0031,
        drift: 0.00016,
        cr: 11.201 / 11.2043,
        shift: 1,
        inPort: 7,
        end: '2026-09-18',
        others: [{ src: 'Custodio · MBI', r: 11.201 / 11.2043 }],
        note: 'El valor cuota llega con un día de rezago: es normal en fondos mutuos y no se marca como desfase. MBI usa en su cartola el valor del día anterior; la regla de la firma manda la CMF.',
        disc: '+0,03 % · siempre',
        dk: 1,
      },
      {
        id: 7,
        grp: 'acc',
        name: 'Vanguard Total Stock Market ETF',
        ids: 'US9229087690 · VTI',
        nemo: 'VTI',
        src: 'Bloomberg',
        dec: 2,
        px: 298.45,
        dv: 0.0061,
        vol: 0.01,
        drift: 0.00055,
        cr: 1,
        inPort: 8,
        others: [{ src: 'Custodio · Credicorp', r: 1 }],
        note: 'Precio de cierre NYSE Arca confirmado por Bloomberg y por el custodio.',
        disc: 'ninguna',
        dk: 0,
      },
      {
        id: 8,
        grp: 'acc',
        name: 'SQM-B · acción',
        ids: 'CL0000000423 · SQM-B',
        nemo: 'SQM-B',
        src: 'Bloomberg',
        dec: 2,
        px: 48310.0,
        dv: -0.0112,
        vol: 0.0175,
        cap: 0.028,
        drift: -0.0005,
        cr: 48250 / 48310,
        inPort: 4,
        jumps: { '2026-09-04': -0.052 },
        others: [{ src: 'Custodio · MBI', r: 48250 / 48310 }],
        note: 'MBI valoriza con el precio promedio del día; la regla de la firma usa el cierre.',
        disc: '+0,12 % · siempre',
        dk: 1,
      },
      {
        id: 9,
        grp: 'rf',
        name: 'Depósito a plazo Banco Estado 90 d',
        ids: 'DPF-BE-2026-0812',
        nemo: 'DPF-BE-0812',
        src: 'Custodio · BTG',
        dec: 4,
        px: 1.0063,
        accr: true,
        start: '2026-08-12',
        cr: 1,
        inPort: 5,
        others: [],
        note: 'Devengo diario calculado con la tasa del contrato; se calcula todos los días, incluidos los fines de semana.',
        disc: 'ninguna',
        dk: 0,
      },
      {
        id: 10,
        grp: 'rf',
        name: 'Bono BTP-0450-03-30',
        ids: 'CL0002430711 · BTP0450330',
        nemo: 'BTP0450330',
        src: 'Bloomberg',
        dec: 4,
        px: 101.227,
        dv: 0.0011,
        vol: 0.0018,
        drift: 0.00007,
        cr: 101.19 / 101.227,
        inPort: 4,
        skip: ['2026-07-15', '2026-08-11'],
        others: [{ src: 'Custodio · Credicorp', r: 101.19 / 101.227 }],
        note: 'Precio limpio distinto: el custodio usa la TIR de compra. La valorización usa el precio de mercado.',
        disc: '+0,04 %',
        dk: 1,
      },
      {
        id: 11,
        grp: 'acc',
        name: 'Banco de Chile · acción',
        ids: 'CL0000000019 · CHILE',
        nemo: 'CHILE',
        src: 'Bloomberg',
        dec: 2,
        px: 134.52,
        dv: 0.0086,
        vol: 0.012,
        cap: 0.028,
        drift: 0.0007,
        cr: 1,
        inPort: 3,
        jumps: { '2026-08-19': 0.031 },
        others: [],
        note: 'Sin diferencias con el custodio.',
        disc: 'ninguna',
        dk: 0,
      },
      {
        id: 12,
        grp: 'dir',
        name: 'Participación directa · Agrícola Los Robles',
        ids: 'VAR-002001 · directa',
        nemo: 'LOS-ROBLES',
        src: 'Política de inversión directa',
        dec: 1,
        unit: ' M',
        fixed: [
          ['2025-12-31', 600.0],
          ['2026-06-30', 640.0],
        ],
        cr: 1,
        nocart: true,
        inPort: 1,
        others: [],
        note: 'Valorización independiente semestral: el último valor aprobado es del 30 jun. Se marca como desfasada porque no hay un valor más nuevo.',
        disc: 'sin cartola',
        dk: 2,
      },
      {
        id: 14,
        grp: 'fi',
        name: 'Fondo de Inversión Renta Comercial · cuota',
        ids: 'CL0002017764 · CFINRENTA',
        nemo: 'CFINRENTA',
        src: 'Bolsa de Santiago',
        dec: 2,
        px: 1412.3,
        dv: 1412.3 / 1318.55 - 1,
        vol: 0.004,
        cap: 0.012,
        drift: 0.0002,
        cr: 1,
        inPort: 2,
        others: [],
        note: 'Sube +7,1 % el 21 sep, sobre la banda de ±2 % de fondos (QA-P01). Causa probable: reinversión de un dividendo repartido el 20 sep.',
        disc: 'ninguna',
        dk: 0,
      },
      {
        id: 15,
        grp: 'rf',
        name: 'Bono BTP-0600-03-30',
        ids: 'CL0002430844 · BTP0600330',
        nemo: 'BTP0600330',
        src: 'RiskAmerica',
        dec: 4,
        px: 101.84,
        dv: 0.0004,
        vol: 0.0016,
        drift: 0.00006,
        cr: 1,
        inPort: 1,
        others: [{ src: 'Bloomberg', r: 101.21 / 101.84 }],
        note: 'RiskAmerica y Bloomberg difieren 0,62 %, sobre el umbral de ±0,5 % (QA-P03). Bloomberg cerró con la tasa del día anterior.',
        disc: '−0,62 % vs. Bloomberg',
        dk: 1,
      },
      {
        id: 16,
        grp: 'fi',
        name: 'FIP Seattle · cuota',
        ids: 'VAR-FIP-0415 · FIP-SEATTLE',
        nemo: 'FIP-SEATTLE',
        src: 'Administradora',
        dec: 2,
        px: 1084.2,
        dv: 0,
        flat: true,
        steps: { '2026-08-14': 0.004 },
        end: '2026-09-15',
        cr: 1,
        inPort: 1,
        others: [],
        note: 'La administradora publica valor cuota semanal; último del 15 sep (QA-P02).',
        disc: 'ninguna',
        dk: 0,
      },
      {
        id: 17,
        grp: 'fi',
        name: 'Fondo privado Renta Privada · serie B',
        ids: 'VAR-002114 · CFIRENTAPRIV-B',
        nemo: 'CFIRENTAPRIV-B',
        src: 'Administradora',
        dec: 4,
        nopx: true,
        start: '2026-09-21',
        cr: 1,
        inPort: 1,
        others: [],
        note: 'Activo dado de alta hoy, aún sin fuente de precio asignada (QA-P04). Se pidió el valor cuota a la administradora.',
        disc: 'sin cartola',
        dk: 2,
      },
      {
        id: 13,
        grp: 'fi',
        name: 'Fondo Inmobiliario Andes Oficinas II · serie A',
        ids: 'CL0002290418 · ANDESOF2-A',
        nemo: 'ANDESOF2-A',
        src: 'CMF',
        dec: 4,
        nopx: true,
        start: '2026-09-21',
        cr: 1,
        inPort: 1,
        others: [],
        note: 'Alta en el maestro el 21 sep. La CMF aún no publica la primera valorización; mientras tanto la posición se valoriza al costo de compra. varenne no inventa un precio.',
        disc: 'sin cartola',
        dk: 2,
      },
    ]
  }

  /* ---------- series diarias deterministas ---------- */
  build() {
    if (this._m) return this._m
    const self = this,
      N0 = this.dn('2026-03-02')
    this._CUT = this.dn('2026-09-21')
    this._m = this.defs().map(function (d) {
      const r = self.rng(d.id * 7919 + 101),
        skip = {},
        jumps = {}
      ;(d.skip || []).forEach(function (s) {
        skip[self.dn(s)] = 1
      })
      Object.keys(d.jumps || {}).forEach(function (k) {
        jumps[self.dn(k)] = d.jumps[k]
      })
      const startN = self.dn(d.start || '2026-01-01'),
        endN = self.dn(d.end || '2026-09-21')
      let ds = [],
        px = []
      if (d.fixed) {
        d.fixed.forEach(function (f) {
          ds.push(self.dn(f[0]))
          px.push(f[1])
        })
      } else if (!d.nopx) {
        for (let n = N0; n <= endN; n++) {
          if (n < startN) continue
          if (!d.accr && !self.isBd(n)) continue
          if (skip[n]) continue
          ds.push(n)
        }
        const last = ds.length - 1
        let rets = [0]
        for (let k = 1; k <= last; k++) {
          let x
          if (jumps[ds[k]] != null) x = jumps[ds[k]]
          else if (d.flat) x = (d.steps && d.steps[self.di(ds[k])]) || 0
          else {
            const u1 = r() || 1e-9,
              u2 = r()
            let z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(6.283185307 * u2)
            z = Math.max(-2.2, Math.min(2.2, z))
            x = (d.drift || 0) + (d.vol || 0) * z
            const c = d.cap || 0.026
            x = Math.max(-c, Math.min(c, x))
          }
          rets.push(x)
        }
        if (d.accr) {
          const n0 = startN
          px = ds.map(function (n) {
            return 1 + ((n - n0) * 0.0063) / 40
          })
          const sh = d.px / px[last]
          px = px.map(function (v) {
            return v * sh
          })
          rets = px.map(function (v, k) {
            return k ? v / px[k - 1] - 1 : 0
          })
        } else {
          rets[last] = d.dv
          px = new Array(ds.length)
          px[last] = d.px
          for (let k = last; k >= 1; k--) px[k - 1] = px[k] / (1 + rets[k])
        }
        d._r = rets
      }
      if (d.fixed) {
        d._r = px.map(function (v, k) {
          return k ? v / px[k - 1] - 1 : 0
        })
      }
      return { d: d, ds: ds, px: px, r: d._r || [], startN: startN }
    })
    return this._m
  }
  idx(m, n) {
    const a = m.ds
    let lo = 0,
      hi = a.length - 1,
      r = -1
    while (lo <= hi) {
      const mid = (lo + hi) >> 1
      if (a[mid] <= n) {
        r = mid
        lo = mid + 1
      } else hi = mid - 1
    }
    return r
  }
  val(m, n) {
    const i = this.idx(m, n)
    return i < 0 ? null : m.px[i]
  }
  /* estado del instrumento en una fecha pedida D (se valoriza con el último cierre disponible: corte 21 sep) */
  at(m, D) {
    const ref = Math.min(D, this._CUT),
      E = this.bdBack(ref, m.d.shift || 0),
      i = this.idx(m, ref)
    if (ref < m.startN) return { i: -1, st: 'pend', pre: true, E: E }
    if (i < 0) return { i: -1, st: 'pend', pre: false, E: E }
    const pn = m.ds[i],
      lag = Math.max(0, E - pn)
    return {
      i: i,
      pn: pn,
      p: m.px[i],
      lag: lag,
      E: E,
      st: lag > 0 ? 'stale' : m.d.cr !== 1 ? 'dif' : 'ok',
      prev: i > 0 ? m.px[i - 1] : null,
      gap: i > 0 ? pn - m.ds[i - 1] : 99,
      r: m.r[i],
    }
  }
  /* métricas sobre una ventana [a,b] de fechas */
  metrics(m, a, b) {
    const days = this.bdays(a, b),
      base = this.bdLt(a)
    let lagSum = 0,
      lagN = 0,
      lagDays = 0,
      lagMax = 0
    const cells = []
    for (let k = 0; k < days.length; k++) {
      const n = days[k]
      if (n < m.startN) {
        cells.push({ c: 'none', t: this.fd(n) + ' · aún no existía' })
        continue
      }
      const x = this.at(m, n)
      if (x.i < 0) {
        cells.push({ c: 'pend', t: this.fd(n) + ' · sin precio' })
        continue
      }
      lagSum += x.lag
      lagN++
      if (x.lag > 0) {
        lagDays++
        lagMax = Math.max(lagMax, x.lag)
        cells.push({ c: 'stale', t: this.fd(n) + ' · precio desfasado ' + x.lag + ' d' })
      } else cells.push({ c: 'ok', t: this.fd(n) + ' · al día' })
    }
    const last = days.length ? days[days.length - 1] : b
    const rets = []
    let jump = 0
    for (let k = 1; k < m.ds.length; k++)
      if (m.ds[k] > base && m.ds[k] <= last && m.ds[k] - m.ds[k - 1] <= 6) {
        rets.push(m.r[k])
        if (Math.abs(m.r[k]) > Math.abs(jump)) jump = m.r[k]
      }
    let vol = null
    if (rets.length >= 5 && !m.d.accr && !m.d.fixed) {
      const mu =
        rets.reduce(function (s, x) {
          return s + x
        }, 0) / rets.length
      const v =
        rets.reduce(function (s, x) {
          return s + (x - mu) * (x - mu)
        }, 0) /
        (rets.length - 1)
      vol = Math.sqrt(v) * Math.sqrt(250)
    }
    if (m.d.accr) vol = 0.001
    let ini = this.val(m, base),
      iniN = base
    if (ini == null) {
      const j = days
        .map(function (n) {
          return n
        })
        .filter(function (n) {
          return n >= m.startN
        })
      if (j.length && this.val(m, j[0]) != null) {
        ini = this.val(m, j[0])
        iniN = j[0]
      }
    }
    const fin = this.val(m, last),
      pts = []
    ;[base].concat(days).forEach(function (n) {
      const v = this.val(m, n)
      if (v != null && n >= m.startN) pts.push({ n: n, v: v })
    }, this)
    return {
      days: days,
      base: base,
      last: last,
      cells: cells,
      lagMean: lagN ? lagSum / lagN : 0,
      lagDays: lagDays,
      lagMax: lagMax,
      lagN: lagN,
      jump: jump,
      vol: vol,
      ini: ini,
      iniN: iniN,
      fin: fin,
      varP: ini != null && fin != null && ini !== 0 ? fin / ini - 1 : null,
      pts: pts,
    }
  }
  spark(pts) {
    if (pts.length < 2) return 'M0 12 L90 12'
    let lo = Infinity,
      hi = -Infinity
    pts.forEach(function (p) {
      lo = Math.min(lo, p.v)
      hi = Math.max(hi, p.v)
    })
    const t0 = pts[0].n,
      t1 = pts[pts.length - 1].n,
      span = Math.max(1, t1 - t0)
    return pts
      .map(function (p, i) {
        const x = ((p.n - t0) / span) * 90,
          y = hi === lo ? 12 : 22 - ((p.v - lo) / (hi - lo)) * 20
        return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)
      })
      .join(' ')
  }
  weekCells(m, ref, nWeeks) {
    const out = [],
      mon = ref - ((ref + 3) % 7)
    for (let k = nWeeks - 1; k >= 0; k--) {
      const w0 = mon - 7 * k,
        st = []
      for (let n = w0; n <= Math.min(w0 + 4, ref); n++) {
        if (n < m.startN) {
          st.push('none')
          continue
        }
        const x = this.at(m, n)
        st.push(x.i < 0 ? 'pend' : x.lag > 0 ? 'stale' : 'ok')
      }
      const w =
        st.indexOf('stale') >= 0
          ? 'stale'
          : st.indexOf('pend') >= 0
            ? 'pend'
            : st.indexOf('ok') >= 0
              ? 'ok'
              : 'none'
      const t = {
        stale: 'con precio desfasado',
        pend: 'sin precio',
        ok: 'al día',
        none: 'aún no existía',
      }[w]
      out.push({ c: w, t: 'Semana del ' + this.fd(w0) + ' · ' + t })
    }
    return out
  }
  groupCells(m, days) {
    const g = {},
      order = []
    days.forEach(function (n) {
      const k = Math.floor((n + 3) / 7)
      if (!g[k]) {
        g[k] = []
        order.push(k)
      }
      g[k].push(n)
    })
    const self = this
    return order.map(function (k) {
      const st = g[k].map(function (n) {
        if (n < m.startN) return 'none'
        const x = self.at(m, n)
        return x.i < 0 ? 'pend' : x.lag > 0 ? 'stale' : 'ok'
      })
      const w =
        st.indexOf('stale') >= 0
          ? 'stale'
          : st.indexOf('pend') >= 0
            ? 'pend'
            : st.indexOf('ok') >= 0
              ? 'ok'
              : 'none'
      return {
        c: w,
        t:
          'Semana del ' +
          self.fd(g[k][0]) +
          ' · ' +
          {
            stale: 'con precio desfasado',
            pend: 'sin precio',
            ok: 'al día',
            none: 'aún no existía',
          }[w],
      }
    })
  }

  presets() {
    return [
      {
        id: 'hoy',
        m: 'd',
        name: 'Hoy',
        range: '22 sep',
        set: { date: '2026-09-22', calY: 2026, calM: 8 },
      },
      {
        id: 'ayer',
        m: 'd',
        name: 'Ayer',
        range: '21 sep',
        set: { date: '2026-09-21', calY: 2026, calM: 8 },
      },
      {
        id: 'cago',
        m: 'd',
        name: 'Cierre de agosto',
        range: '31 ago',
        set: { date: '2026-08-31', calY: 2026, calM: 7 },
      },
      {
        id: 'cjul',
        m: 'd',
        name: 'Cierre de julio',
        range: '31 jul',
        set: { date: '2026-07-31', calY: 2026, calM: 6 },
      },
      {
        id: 'sem',
        m: 'p',
        name: 'Esta semana',
        range: '21–22 sep',
        set: { from: '2026-09-21', to: '2026-09-22' },
      },
      {
        id: 's7',
        m: 'p',
        name: 'Últimos 7 días',
        range: '16–22 sep',
        set: { from: '2026-09-16', to: '2026-09-22' },
      },
      {
        id: 'mes',
        m: 'p',
        name: 'Mes en curso',
        range: '1–22 sep',
        set: { from: '2026-09-01', to: '2026-09-22' },
      },
      {
        id: 'ago',
        m: 'p',
        name: 'Agosto',
        range: '1–31 ago',
        set: { from: '2026-08-01', to: '2026-08-31' },
      },
      {
        id: 'm3',
        m: 'p',
        name: 'Últimos 3 meses',
        range: '22 jun–22 sep',
        set: { from: '2026-06-22', to: '2026-09-22' },
      },
    ]
  }

  /* ---------- modelo de la vista según fecha/período + filtros ---------- */
  model() {
    const s = this.state,
      self = this,
      ms = this.build(),
      CUT = this._CUT,
      TODAY = this.dn('2026-09-22')
    const P = this.presets(),
      mode = s.mode
    const info = { mode: mode }
    if (mode === 'd') {
      const D = this.dn(s.date)
      info.D = D
      info.ref = Math.min(D, CUT)
    } else {
      let a, b
      const pr = P.filter(function (p) {
        return p.id === s.per && p.m === 'p'
      })[0]
      if (pr && s.per !== 'propio') {
        a = this.dn(pr.set.from)
        b = this.dn(pr.set.to)
      } else {
        a = this.dn(s.from)
        b = this.dn(s.to)
      }
      if (a > b) {
        const t = a
        a = b
        b = t
      }
      const mn = this.dn('2026-06-01'),
        mx = this.dn('2026-09-22')
      a = Math.max(mn, Math.min(a, mx))
      b = Math.max(mn, Math.min(b, mx))
      info.a = a
      info.b = b
      const bEff = this.bdLe(Math.min(b, CUT))
      info.bEff = bEff
      info.aEff = Math.min(a, bEff)
      info.name = pr ? pr.name : 'Rango propio'
    }
    const items = ms.map(function (m) {
      const d = m.d,
        it = { m: m, id: d.id }
      if (mode === 'd') {
        const x = self.at(m, info.D)
        it.x = x
        it.st = x.st
        it.lag = x.lag || 0
        it.pre = !!x.pre
        it.mt = self.metrics(m, info.ref - 89, info.ref)
        it.m30 = self.metrics(m, info.ref - 29, info.ref)
      } else {
        const mt = self.metrics(m, info.aEff, info.bEff)
        it.mt = mt
        it.m30 = mt
        const xe = self.at(m, info.bEff)
        it.x = xe
        it.pre = !!xe.pre
        if (xe.i < 0) it.st = 'pend'
        else if (mt.lagMax > 0) it.st = 'stale'
        else it.st = d.cr !== 1 ? 'dif' : 'ok'
        it.lag = mt.lagMax
      }
      return it
    })
    return { info: info, items: items }
  }

  visible(items) {
    const s = this.state,
      G = { acc: 1, rf: 1, fm: 1, fi: 1, dir: 1 }
    const insFlags = this.insFlags(items)
    return items.filter(function (it) {
      if (s.type !== 'all' && it.m.d.grp !== s.type) return false
      const f = s.filter
      if (f === 'all') return true
      if (f === 'ok') return it.st === 'ok' || it.st === 'dif'
      if (f === 'stale') return it.st === 'stale'
      if (f === 'dif') return it.st === 'dif'
      if (f === 'pend') return it.st === 'pend' && !it.pre
      if (f === 'chronic') return insFlags[it.id].chronic
      if (f === 'disc') return it.m.d.dk === 1
      if (f === 'jump') return insFlags[it.id].jump
      return true
    })
  }
  insFlags(items) {
    const o = {}
    items.forEach(function (it) {
      const mt = it.mt
      o[it.id] = {
        chronic: mt.lagN > 0 && mt.lagDays / mt.lagN >= 0.15 && mt.lagDays >= 3,
        jump: Math.abs(mt.jump) > 0.03,
      }
    })
    return o
  }

  /* ---------- gráficos ---------- */
  nice(lo, hi, n) {
    const span = Math.max(hi - lo, 1e-9),
      raw = span / n,
      p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10))
    let step = p
    ;[1, 2, 2.5, 5, 10].some(function (f) {
      step = f * p
      return step >= raw
    })
    const t0 = Math.floor(lo / step) * step,
      out = []
    for (let v = t0; v <= hi + step * 0.001; v += step) out.push(+v.toFixed(8))
    return out
  }
  priceChart(it, info) {
    const m = it.m,
      d = m.d
    let a, b
    if (info.mode === 'd') {
      a = info.ref - 89
      b = info.ref
    } else {
      a = info.aEff
      b = info.bEff
    }
    const days = this.bdays(a, b),
      base = this.bdLt(a),
      pts = []
    ;[base].concat(days).forEach(function (n) {
      const v = this.val(m, n)
      if (v != null && n >= m.startN) pts.push({ n: n, v: v, c: v * d.cr })
    }, this)
    const o = {
      grid: [],
      area: '',
      path: '',
      srcPath: '',
      dots: [],
      ext: [],
      hasLast: false,
      lx: 0,
      ly: 0,
      ltx: 0,
      lty: 0,
      lt: '',
      x0: this.fd(base),
      x1: this.fd(b),
      hasAt: false,
      atX: 0,
    }
    if (!pts.length) return o
    let lo = Infinity,
      hi = -Infinity
    pts.forEach(function (p) {
      lo = Math.min(lo, p.v, p.c)
      hi = Math.max(hi, p.v, p.c)
    })
    if (hi - lo < Math.abs(hi) * 0.002) {
      const mid = (hi + lo) / 2,
        pad = Math.abs(mid) * 0.003 || 0.01
      lo = mid - pad
      hi = mid + pad
    } else {
      const pad = (hi - lo) * 0.12
      lo -= pad
      hi += pad
    }
    const X0 = 58,
      X1 = 746,
      Y0 = 18,
      Y1 = 170,
      t0 = base,
      t1 = b,
      span = Math.max(1, t1 - t0)
    const X = function (n) {
        return X0 + ((n - t0) / span) * (X1 - X0)
      },
      Y = function (v) {
        return Y1 - ((v - lo) / (hi - lo)) * (Y1 - Y0)
      }
    const dec = d.dec > 2 && hi > 100 ? 2 : d.dec
    this.nice(lo, hi, 3)
      .filter(function (v) {
        return v >= lo && v <= hi
      })
      .forEach(function (v) {
        o.grid.push({ y: Y(v).toFixed(1), ty: (Y(v) + 4).toFixed(1), l: this.fx(v, dec) })
      }, this)
    if (!o.grid.length) {
      o.grid.push({
        y: Y((lo + hi) / 2).toFixed(1),
        ty: (Y((lo + hi) / 2) + 4).toFixed(1),
        l: this.fx((lo + hi) / 2, dec),
      })
    }
    const line = function (k) {
      return pts
        .map(function (p, i) {
          return (i ? 'L' : 'M') + X(p.n).toFixed(1) + ' ' + Y(p[k]).toFixed(1)
        })
        .join(' ')
    }
    o.path = line('v')
    o.srcPath = d.cr === 1 ? '' : line('c')
    o.area =
      o.path +
      ' L' +
      X(pts[pts.length - 1].n).toFixed(1) +
      ' ' +
      Y1 +
      ' L' +
      X(pts[0].n).toFixed(1) +
      ' ' +
      Y1 +
      ' Z'
    if (d.cr === 1) o.srcPath = 'M0 0'
    const self2 = this,
      fmt = function (v) {
        return self2.fx(v, d.dec) + (d.unit || '')
      }
    o.dots = pts.map(function (p) {
      return {
        x: X(p.n).toFixed(1),
        y: Y(p.v).toFixed(1),
        r: pts.length <= 46 ? '2.4' : '0',
        t: (function () {
          const on = m.ds[self2.idx(m, p.n)]
          return (
            self2.fdy(p.n) +
            ' · ' +
            fmt(p.v) +
            ' · ' +
            d.src +
            (on !== p.n ? ' · precio del ' + self2.fd(on) + ' (desfasado)' : '')
          )
        })(),
      }
    })
    const lp = pts[pts.length - 1],
      lx = X(lp.n),
      ly = Y(lp.v)
    o.hasLast = true
    o.lx = lx.toFixed(1)
    o.ly = ly.toFixed(1)
    o.ltx = (lx - 8).toFixed(1)
    o.lty = (ly < 40 ? ly + 22 : ly - 12).toFixed(1)
    const lon = m.ds[this.idx(m, lp.n)]
    o.ltxp = ((lx - 8) / 7.6).toFixed(2)
    o.ltyp = ((ly < 110 ? ly + 12 : ly - 28) / 2.1).toFixed(2)
    o.lt =
      'último ' +
      fmt(lp.v) +
      ' · ' +
      this.fdy(lon) +
      (lon !== lp.n ? ' (vigente al ' + this.fd(lp.n) + ')' : '')
    let mxp = pts[0],
      mnp = pts[0]
    pts.forEach(function (p) {
      if (p.v > mxp.v) mxp = p
      if (p.v < mnp.v) mnp = p
    })
    o.ext = (
      mxp.v === mnp.v
        ? []
        : [
            [mxp, 'máx'],
            [mnp, 'mín'],
          ]
    )
      .filter(function (e) {
        return e[0] !== lp
      })
      .map(function (e) {
        const ex = X(e[0].n),
          ey = Y(e[0].v),
          up = e[1] === 'máx'
        return {
          x: ex.toFixed(1),
          y: ey.toFixed(1),
          tx: Math.min(Math.max(ex, 120), 640).toFixed(1),
          ty: (up ? Math.max(ey - 8, 12) : Math.min(ey + 16, 166)).toFixed(1),
          txp: (Math.min(Math.max(ex, 120), 640) / 7.6).toFixed(2),
          typ: ((up ? Math.max(ey - 22, 2) : Math.min(ey + 6, 160)) / 2.1).toFixed(2),
          t: e[1] + ' ' + fmt(e[0].v) + ' · ' + self2.fd(e[0].n),
        }
      })
    if (info.mode === 'd') {
      o.hasAt = true
      o.atX = X(Math.min(info.ref, t1)).toFixed(1)
    }
    return o
  }
  /* ---------- ajustes manuales con linaje: nada se sobrescribe; cada ajuste es una versión nueva ---------- */
  adjSave(list, extra) {
    try {
      localStorage.setItem('vk-pr-adj', JSON.stringify(list))
    } catch (e) {}
    this.setState(Object.assign({ adj: list }, extra || {}))
  }
  adjOf(ids, n) {
    return (this.state.adj || [])
      .filter(function (a) {
        return a.ids === ids && a.dn === n
      })
      .sort(function (a, b) {
        return a.v - b.v
      })
  }
  adjEff(ids, n) {
    const l = this.adjOf(ids, n).filter(function (a) {
      return a.st === 'apr'
    })
    return l.length ? l[l.length - 1] : null
  }
  adjPend(ids, n) {
    return (
      this.adjOf(ids, n).filter(function (a) {
        return a.st === 'p'
      })[0] || null
    )
  }
  nowTxt() {
    const d = new Date()
    const z = function (x) {
      return (x < 10 ? '0' : '') + x
    }
    return this.fdy(this.dn('2026-09-22')) + ' · ' + z(d.getHours()) + ':' + z(d.getMinutes())
  }
  pnum(t) {
    const v = parseFloat(
      String(t || '')
        .trim()
        .replace(/\./g, '')
        .replace(',', '.'),
    )
    return isNaN(v) ? null : v
  }
  lineage(it, info) {
    const self = this,
      s = this.state,
      m = it.m,
      d = m.d,
      ME = 'Analista 03',
      HEAD = 'Head del BPO'
    const fmt = function (v) {
      return v == null ? '—' : self.fx(v, d.dec) + (d.unit || '')
    }
    const days = this.bdays(Math.max(m.startN, this._CUT - 40), this._CUT)
    const n = s.lin && s.lin >= m.startN ? s.lin : days[days.length - 1]
    const x = this.at(m, n),
      has = x.i >= 0 && x.pn === n,
      recv = has ? x.p : null
    const vers = this.adjOf(d.ids, n),
      eff = this.adjEff(d.ids, n),
      pend = this.adjPend(d.ids, n)
    const cur = eff ? eff.nv : x.i >= 0 ? x.p : null
    const ev = []
    ev.push(
      has
        ? {
            k: 'Recibido',
            c: 'ln-in',
            t: fmt(recv) + ' · ' + d.src,
            d:
              'Precio del ' +
              this.fdy(n) +
              ' · cargado ' +
              this.fdy(n) +
              ' 19:40 por el proceso automático «carga de precios» (regla de la firma)' +
              (d.nocart ? '' : ' · la cartola del custodio informó ' + fmt(recv * d.cr)) +
              '. Valor original: nunca se modifica.',
          }
        : {
            k: 'Sin dato recibido',
            c: 'ln-none',
            t: 'No llegó precio de ' + d.src + ' para el ' + this.fdy(n),
            d:
              x.i >= 0
                ? 'Se valorizaba con el último disponible: ' +
                  fmt(x.p) +
                  ' del ' +
                  this.fdy(x.pn) +
                  ' (' +
                  x.lag +
                  ' d de rezago).'
                : 'El instrumento no tenía serie de precios ese día.',
          },
    )
    vers.forEach(function (a) {
      ev.push({
        k: 'Ajuste manual v' + a.v + ' · ' + a.kind,
        c: 'ln-adj',
        t:
          fmt(a.prev) +
          ' → ' +
          fmt(a.nv) +
          (a.prev ? ' (' + self.fp(a.nv / a.prev - 1, 2) + ')' : ''),
        d:
          'Propuesto por ' + a.by + ' el ' + a.at + ' · motivo: ' + a.mot + ' · evidencia: ' + a.ev,
      })
      if (a.qa)
        ev.push({
          k: 'Origen',
          c: 'ln-in',
          t: 'Excepción ' + a.qa.ctl + ' de QA',
          d: 'El ajuste se abrió desde QA de precios; al aprobarse, la excepción se marca corregida citando esta versión.',
        })
      if (a.st === 'apr')
        ev.push({
          k: 'Aprobado',
          c: 'ln-ok',
          t: 'por ' + a.apBy + ' el ' + a.apAt,
          d:
            'Desde aquí el precio vigente del día es ' +
            fmt(a.nv) +
            '. Valorización, NAV y rentabilidad del día se recalculan citando este ajuste.',
        })
      if (a.st === 'rej')
        ev.push({
          k: 'Rechazado',
          c: 'ln-rej',
          t: 'por ' + a.apBy + ' el ' + a.apAt,
          d: 'Motivo: ' + a.rjMot + '. El precio vigente no cambió.',
        })
      if (a.st === 'p')
        ev.push({
          k: 'Por aprobar',
          c: 'ln-wait',
          t: 'cuatro ojos',
          d: 'Mientras no lo apruebe otra persona, se sigue usando ' + fmt(a.prev) + '.',
        })
    })
    ev.push({
      k: 'Vigente',
      c: 'ln-now',
      t:
        cur == null
          ? 'sin precio'
          : fmt(cur) +
            ' · ' +
            (eff
              ? 'ajuste manual v' + eff.v + ' de ' + eff.by + ', aprobado por ' + eff.apBy
              : has
                ? d.src
                : 'último precio disponible, del ' +
                  this.fdy(x.pn) +
                  ' (' +
                  x.lag +
                  ' d de rezago)'),
      d: '',
    })
    const F = s.adjF
    const nv = F ? this.pnum(F.nv) : null,
      base = cur != null ? cur : x.i >= 0 ? x.p : null
    const dev = nv != null && base ? nv / base - 1 : null
    const fOk =
      F &&
      nv != null &&
      nv > 0 &&
      String(F.mot || '').trim().length >= 10 &&
      String(F.ev || '').trim().length > 0 &&
      (base == null || Math.abs(nv - base) > 1e-12)
    const setF = function (k) {
      return function (e) {
        const o = Object.assign({}, s.adjF)
        o[k] = e.target.value
        self.setState({ adjF: o })
      }
    }
    const kinds =
      has || eff
        ? [
            'Corrección de precio',
            'Precio de la cartola del custodio',
            'Valorización interna (modelo)',
            'Reversión al precio recibido',
          ]
        : ['Precio faltante', 'Precio de la cartola del custodio', 'Valorización interna (modelo)']
    const kind = F && F.kind ? F.kind : kinds[0]
    const qaBack = function (a, st2) {
      if (!a.qa || st2 !== 'apr') return
      try {
        const m2 = JSON.parse(localStorage.getItem('vk-qa-fix') || '{}')
        m2[a.qa.id] = {
          s: 'fix',
          by: HEAD,
          t:
            'Corregida con ajuste manual v' +
            a.v +
            ' en Precios (' +
            fmt(a.prev) +
            ' → ' +
            fmt(a.nv) +
            '), propuesto por ' +
            a.by +
            ' y aprobado por ' +
            HEAD +
            '. Control re-ejecutado: dentro del umbral.',
        }
        localStorage.setItem('vk-qa-fix', JSON.stringify(m2))
      } catch (e) {}
    }
    const decide = function (st2, extra) {
      qaBack(pend, st2)
      const l = (s.adj || []).map(function (a) {
        return a.id === pend.id
          ? Object.assign({}, a, { st: st2, apBy: HEAD, apAt: self.nowTxt() }, extra || {})
          : a
      })
      self.adjSave(l, { rjOn: false, rjMot: '' })
      self.flash(
        st2 === 'apr'
          ? 'Ajuste aprobado · ' + d.ids + ' · ' + self.fdy(n) + ' · queda en el linaje del dato'
          : 'Ajuste rechazado · el precio vigente no cambió',
      )
    }
    return {
      hasQa: !!(s.qaCtx && s.qaCtx.nemo === d.nemo),
      qa: s.qaCtx || {},
      qaTxt: s.qaCtx
        ? 'Vienes de QA · ' +
          s.qaCtx.ctl +
          ' · ' +
          s.qaCtx.ctlName +
          ' · ' +
          s.qaCtx.obs +
          '. Al aprobarse el ajuste, la excepción queda «Corregida» en QA citando este ajuste y el control se vuelve a ejecutar.'
        : '',
      n: n,
      date: this.di(n),
      fdate: this.fdy(n),
      events: ev,
      cur: fmt(cur),
      hasPend: !!pend,
      noPend: !pend,
      showBtn: !pend && !F,
      nVers: vers.length,
      pick: function (e) {
        self.setState({ lin: self.dn(e.target.value), adjF: null })
      },
      min: this.di(Math.max(m.startN, this.dn('2025-01-02'))),
      max: this.di(this._CUT),
      btnL: has || eff ? 'Ajustar este precio' : 'Crear precio manual',
      open: function () {
        self.setState({
          adjF: { nv: cur != null ? self.fx(cur, d.dec) : '', kind: '', mot: '', ev: '' },
        })
      },
      revert: function () {
        self.setState({
          adjF: {
            nv: self.fx(recv, d.dec),
            kind: 'Reversión al precio recibido',
            mot: 'Se vuelve al precio recibido de ' + d.src + '.',
            ev: '',
          },
        })
      },
      canRevert: !!(eff && has && !pend),
      fOpen: !!F,
      f: F || {},
      kinds: kinds.map(function (k) {
        return { v: k, sel: k === kind }
      }),
      setNv: setF('nv'),
      setKind: setF('kind'),
      setMot: setF('mot'),
      setEv: setF('ev'),
      prevTxt:
        base == null
          ? 'No hay precio previo: este será el primer precio del día.'
          : 'Precio actual ' +
            fmt(base) +
            (nv != null ? ' → nuevo ' + fmt(nv) + ' (' + self.fp(dev, 2) + ')' : ''),
      warn:
        dev != null && Math.abs(dev) > 0.05
          ? 'Desvío mayor a 5 % respecto del precio actual: adjunta evidencia del valor (cartola, confirmación del proveedor o cálculo).'
          : '',
      hasWarn: dev != null && Math.abs(dev) > 0.05,
      fOff: !fOk,
      cancel: function () {
        self.setState({ adjF: null })
      },
      submit: function () {
        if (!fOk) return
        const v = vers.length + 1
        const a = {
          id: d.ids + ':' + n + ':' + v,
          ids: d.ids,
          dn: n,
          v: v,
          prev: base,
          recv: recv,
          src: d.src,
          nv: nv,
          kind: kind,
          mot: String(F.mot).trim(),
          ev: String(F.ev).trim(),
          by: ME,
          at: self.nowTxt(),
          st: 'p',
          qa: s.qaCtx && s.qaCtx.nemo === d.nemo ? { id: s.qaCtx.id, ctl: s.qaCtx.ctl } : null,
        }
        self.adjSave((s.adj || []).concat([a]), { adjF: null })
        self.flash(
          'Ajuste propuesto · ' + d.ids + ' · ' + self.fdy(n) + ' · lo aprueba otra persona',
        )
      },
      pend: pend
        ? {
            who: pend.by,
            txt:
              'Ajuste v' +
              pend.v +
              ' de ' +
              pend.by +
              ' por aprobar. Quien propone no aprueba: lo decide el Head del BPO.',
          }
        : { who: '', txt: '' },
      approve: function () {
        decide('apr')
      },
      rjOn: !!s.rjOn,
      rjMot: s.rjMot || '',
      setRj: function (e) {
        self.setState({ rjMot: e.target.value })
      },
      rjOpen: function () {
        self.setState({ rjOn: true })
      },
      rjOff: String(s.rjMot || '').trim().length < 10,
      reject: function () {
        if (String(s.rjMot || '').trim().length < 10) return
        decide('rej', { rjMot: String(s.rjMot).trim() })
      },
    }
  }
  priceTable(it, info) {
    const self = this,
      s = this.state,
      m = it.m,
      d = m.d
    let a, b
    if (info.mode === 'd') {
      a = info.ref - 89
      b = info.ref
    } else {
      a = info.aEff
      b = info.bEff
    }
    const minI = this.di(Math.max(m.startN, this.dn('2025-01-02'))),
      maxI = this.di(this._CUT)
    const fI = s.pf || this.di(Math.max(a, m.startN)),
      tI = s.pt || this.di(Math.min(b, this._CUT))
    const fN = this.dn(fI),
      tN = this.dn(tI)
    const fmt = function (v) {
      return v == null ? '—' : self.fx(v, d.dec) + (d.unit || '')
    }
    const srcs = [
      ['all', 'Todas las fuentes'],
      ['rule', 'Regla de la firma · ' + d.src],
    ]
      .concat(d.nocart ? [] : [['cart', 'Cartola del custodio']])
      .concat(
        (d.others || []).map(function (o, k) {
          return ['o' + k, o.src]
        }),
      )
    const sf = s.psrc || 'all'
    const days = this.bdays(Math.min(fN, tN), Math.max(fN, tN))
      .filter(function (n) {
        return n >= m.startN
      })
      .reverse()
    const rows = days.map(function (n) {
      const x = self.at(m, n),
        ea = self.adjEff(d.ids, n),
        pa = self.adjPend(d.ids, n)
      const isSel = s.lin === n,
        go = function () {
          self.setState({ lin: isSel ? 0 : n, adjF: null, rjOn: false })
        },
        lnL = isSel ? 'Ocultar linaje' : ea || pa ? 'Linaje · ajustado' : 'Ver linaje',
        sel = String(isSel)
      if (ea && sf !== 'cart' && sf.charAt(0) !== 'o')
        return {
          n: n,
          go: go,
          lnL: lnL,
          sel: sel,
          isSel: isSel,
          f: self.fdy(n),
          p: fmt(ea.nv),
          src: 'Ajuste manual v' + ea.v + ' · ' + ea.by,
          pd: 'recibido ' + (ea.recv == null ? 'sin dato' : fmt(ea.recv)) + ' · ' + ea.src,
          var: '—',
          vCls: '',
          c: x.i < 0 || d.nocart ? '—' : fmt(x.p * d.cr),
          dif: '—',
          oth: 'aprobado por ' + ea.apBy,
          st: 'Ajuste manual',
          stC: 'c-wait',
        }
      if (x.i < 0)
        return {
          n: n,
          go: go,
          lnL: lnL,
          sel: sel,
          isSel: isSel,
          f: self.fdy(n),
          p: '—',
          pd: '—',
          src: d.src,
          var: '—',
          vCls: '',
          c: '—',
          dif: '—',
          oth: '—',
          st: pa ? 'Ajuste por aprobar' : 'Sin precio',
          stC: pa ? 'c-proc' : 'c-pend',
        }
      const v = x.p,
        pv = x.prev,
        cart = d.nocart ? null : v * d.cr
      const rv = pv != null && x.pn === n ? v / pv - 1 : null
      const oth = (d.others || []).map(function (o, k) {
        return { k: 'o' + k, t: o.src + ': ' + fmt(v * o.r) }
      })
      const othT =
        sf === 'all'
          ? oth.length
            ? oth
                .map(function (o) {
                  return o.t
                })
                .join(' · ')
            : 'sin otras fuentes'
          : sf.charAt(0) === 'o'
            ? (
                oth.filter(function (o) {
                  return o.k === sf
                })[0] || { t: '—' }
              ).t
            : '—'
      return {
        f: self.fdy(n),
        p: sf === 'cart' ? fmt(cart) : fmt(v),
        pd: self.fdy(x.pn) + (x.lag > 0 ? ' · ' + x.lag + ' d de rezago' : ''),
        src:
          sf === 'cart'
            ? 'Cartola del custodio'
            : sf.charAt(0) === 'o'
              ? srcs.filter(function (q) {
                  return q[0] === sf
                })[0][1]
              : d.src,
        var: rv == null ? '—' : self.fp(rv, 2),
        vCls: rv != null && rv < 0 ? 'neg' : '',
        c: fmt(cart),
        dif: cart == null ? '—' : self.fp(v / cart - 1, 2),
        oth: othT,
        st: pa
          ? 'Ajuste por aprobar'
          : x.lag > 0
            ? 'Desfasado'
            : d.cr !== 1
              ? 'Difiere de cartola'
              : 'Al día',
        stC: pa ? 'c-proc' : x.lag > 0 ? 'c-stale' : d.cr !== 1 ? 'c-dif' : 'c-ok',
        n: n,
        go: go,
        lnL: lnL,
        sel: sel,
        isSel: isSel,
      }
    })
    const set = function (k) {
      return function (e) {
        const o = {}
        o[k] = e.target.value
        self.setState(o)
      }
    }
    return {
      from: fI,
      to: tI,
      min: minI,
      max: maxI,
      onFrom: set('pf'),
      onTo: set('pt'),
      onSrc: set('psrc'),
      srcs: srcs.map(function (q) {
        return { v: q[0], n: q[1], sel: q[0] === sf }
      }),
      rows: rows.slice(0, 120),
      n: rows.length,
      count:
        rows.length +
        ' ' +
        this.pl(rows.length, 'día hábil', 'días hábiles') +
        ' · del más nuevo al más antiguo' +
        (rows.length > 120 ? ' · se muestran los 120 más nuevos; exporta para ver todo' : ''),
      empty: rows.length === 0,
      reset: function () {
        self.setState({ pf: '', pt: '', psrc: 'all' })
      },
      hasReset: !!(s.pf || s.pt || (s.psrc && s.psrc !== 'all')),
      exp: function () {
        self.flash(
          'Exportación lista · ' +
            d.ids +
            ' · ' +
            rows.length +
            ' días · ' +
            self.fdy(Math.min(fN, tN)) +
            ' a ' +
            self.fdy(Math.max(fN, tN)) +
            ' · datos de ejemplo',
        )
      },
    }
  }
  cmpChart(items, info, focus) {
    let a, b
    if (info.mode === 'd') {
      a = info.ref - 29
      b = info.ref
    } else {
      a = info.aEff
      b = info.bEff
    }
    const days = this.bdays(a, b),
      base = this.bdLt(a),
      self = this
    const series = items.map(function (it, k) {
      const m = it.m,
        pts = []
      let b0 = null
      ;[base].concat(days).forEach(function (n) {
        const v = self.val(m, n)
        if (v == null || n < m.startN) return
        if (b0 == null) b0 = v
        pts.push({ n: n, v: (v / b0) * 100, raw: v })
      })
      return {
        it: it,
        k: k,
        pts: pts,
        ini: pts.length ? pts[0].raw : null,
        fin: pts.length ? pts[pts.length - 1].raw : null,
      }
    })
    let lo = Infinity,
      hi = -Infinity
    series.forEach(function (s) {
      s.pts.forEach(function (p) {
        lo = Math.min(lo, p.v)
        hi = Math.max(hi, p.v)
      })
    })
    if (!isFinite(lo)) {
      lo = 99
      hi = 101
    }
    if (hi - lo < 0.4) {
      lo = 99.8
      hi = 100.2
    } else {
      const pad = (hi - lo) * 0.1
      lo -= pad
      hi += pad
    }
    const X0 = 50,
      X1 = 640,
      Y0 = 14,
      Y1 = 276,
      t0 = base,
      span = Math.max(1, b - base)
    const X = function (n) {
        return X0 + ((n - t0) / span) * (X1 - X0)
      },
      Y = function (v) {
        return Y1 - ((v - lo) / (hi - lo)) * (Y1 - Y0)
      }
    const grid = this.nice(lo, hi, 4)
      .filter(function (v) {
        return v >= lo && v <= hi
      })
      .map(function (v) {
        const dd = hi - lo < 2 ? 2 : hi - lo < 8 ? 1 : 0
        return { y: Y(v).toFixed(1), ty: (Y(v) + 4).toFixed(1), l: self.fx(v, dd) }
      })
    const sty = function (k, on) {
      const f = focus ? (focus === on ? 'foc' : 'dim') : ''
      return 'c' + (k % 3) + ' d' + (Math.floor(k / 3) % 4) + (f ? ' ' + f : '')
    }
    const lines = series.map(function (s) {
      return {
        cls: sty(s.k, s.it.id),
        d: s.pts
          .map(function (p, i) {
            return (i ? 'L' : 'M') + X(p.n).toFixed(1) + ' ' + Y(p.v).toFixed(1)
          })
          .join(' '),
      }
    })
    const lab = series
      .filter(function (s) {
        return s.pts.length
      })
      .map(function (s) {
        return {
          y: Y(s.pts[s.pts.length - 1].v) + 4,
          nemo: s.it.m.d.nemo,
          cls: focus ? (focus === s.it.id ? 'foc' : 'dim') : '',
          id: s.it.id,
        }
      })
      .sort(function (p, q) {
        return p.y - q.y
      })
    for (let i = 1; i < lab.length; i++)
      if (lab[i].y < lab[i - 1].y + 12) lab[i].y = lab[i - 1].y + 12
    if (lab.length && lab[lab.length - 1].y > 292) {
      lab[lab.length - 1].y = 292
      for (let i = lab.length - 2; i >= 0; i--)
        if (lab[i].y > lab[i + 1].y - 12) lab[i].y = lab[i + 1].y - 12
    }
    return {
      grid: grid,
      lines: lines,
      labels: lab.map(function (l) {
        return { y: l.y.toFixed(1), nemo: l.nemo, cls: l.cls }
      }),
      x0: this.fd(base),
      x1: this.fd(b),
      series: series,
      lagWin: { a: a, b: b },
    }
  }

  flash(text, o) {
    o = o || {}
    const id = (this.state.toastId || 0) + 1,
      self = this
    this.setState({ toast: text, toastId: id, toastUndo: o.undo || '', toastLink: !!o.link })
    setTimeout(function () {
      if (self.state.toastId === id) self.setState({ toast: '' })
    }, 8000)
  }
  ids() {
    return Object.keys(this.state.chk)
      .filter(function (k) {
        return this.state.chk[k]
      }, this)
      .map(Number)
  }

  /* ---------- histórico: todo el historial, del más nuevo al más antiguo, con filtros, orden por columna y páginas ---------- */
  hxS() {
    return this.state.hx || {}
  }
  hxSet(p) {
    this.setState({ hx: Object.assign({}, this.state.hx || {}, p) })
  }
  hxDn(iso) {
    const p = String(iso).split('-')
    return Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000
  }
  hxIso(n) {
    return new Date(n * 86400000).toISOString().slice(0, 10)
  }
  hxFd(n) {
    const M = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
    const p = this.hxIso(n).split('-')
    return +p[2] + ' ' + M[+p[1] - 1] + ' ' + p[0]
  }
  hxNum(x, d) {
    if (x == null || isNaN(x)) return '—'
    const neg = x < 0 && Math.abs(x).toFixed(d) !== (0).toFixed(d)
    const a = Math.abs(x).toFixed(d).split('.')
    a[0] = a[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    return (neg ? '−' : '') + a.join(',')
  }
  hxSg(x, d) {
    if (x == null || isNaN(x)) return '—'
    const z = Math.abs(x).toFixed(d) === (0).toFixed(d)
    return (z ? '' : x > 0 ? '+' : '−') + this.hxNum(Math.abs(x), d)
  }
  hxStub() {
    const no = function () {}
    return {
      title: '',
      sub: '',
      from: '',
      to: '',
      min: '',
      max: '',
      hasDates: false,
      hasQ: false,
      q: '',
      qph: '',
      onFrom: no,
      onTo: no,
      onQ: no,
      sels: [],
      cols: [],
      rows: [],
      empty: false,
      count: '',
      order: '',
      hasClear: false,
      clear: no,
      pageTxt: '',
      pgOf: '',
      noPrev: true,
      noNext: true,
      first: no,
      prev: no,
      next: no,
      last: no,
      sizes: [],
      onSize: no,
      exp: no,
      n: 0,
      list: [],
    }
  }
  hxTable(cfg) {
    const self = this,
      H = this.hxS(),
      f = H.f || {},
      size = H.size || 50
    const sk = H.sort || 'dn',
      dir = H.dir || 'desc'
    const fromIso = H.from || cfg.minIso,
      toIso = H.to || cfg.maxIso
    let lo = this.hxDn(fromIso),
      hi = this.hxDn(toIso)
    if (lo > hi) {
      const t = lo
      lo = hi
      hi = t
    }
    const q = cfg.noQ ? '' : (H.q || '').trim().toLowerCase()
    const rs = cfg.recs.filter(function (r) {
      if (!cfg.noDates && (r.dn < lo || r.dn > hi)) return false
      for (let i = 0; i < cfg.sels.length; i++) {
        const k = cfg.sels[i].k,
          v = f[k]
        if (v && v !== 'all' && String(r[k]) !== v) return false
      }
      if (q && cfg.q(r).toLowerCase().indexOf(q) < 0) return false
      return true
    })
    const sg = dir === 'desc' ? -1 : 1
    rs.sort(function (x, y) {
      const a = x[sk],
        b = y[sk]
      let r = 0
      if (a == null && b != null) return 1
      if (b == null && a != null) return -1
      if (a != null && b != null)
        r =
          typeof a === 'number' && typeof b === 'number'
            ? a - b
            : String(a).localeCompare(String(b), 'es', { numeric: true, sensitivity: 'base' })
      if (r) return r * sg
      return y.dn - x.dn || (x.ord || 0) - (y.ord || 0)
    })
    const n = rs.length,
      pages = Math.max(1, Math.ceil(n / size)),
      pg = Math.min(Math.max(1, H.page || 1), pages),
      i0 = (pg - 1) * size
    const cls = function (c, extra) {
      return 'hx-c ' + (c.w || 'w2') + (c.num ? ' n' : '') + (extra ? ' ' + extra : '')
    }
    const cols = cfg.cols.map(function (c) {
      const on = c.k === sk
      return {
        label: c.label,
        cls: cls(c),
        aria: on ? (dir === 'desc' ? 'descending' : 'ascending') : 'none',
        ar: on ? (dir === 'desc' ? '↓' : '↑') : '',
        title: on
          ? 'Invertir el orden'
          : 'Ordenar por ' + c.label.charAt(0).toLowerCase() + c.label.slice(1),
        sort: function () {
          if (on) self.hxSet({ dir: dir === 'desc' ? 'asc' : 'desc', page: 1 })
          else self.hxSet({ sort: c.k, dir: c.num ? 'desc' : 'asc', page: 1 })
        },
      }
    })
    const rows = rs.slice(i0, i0 + size).map(function (r) {
      return {
        cls: r.rowCls || '',
        c: cfg.cols.map(function (c) {
          const x = c.cell(r) || {}
          return {
            cls: cls(c, x.cls),
            t: x.t == null || x.t === '' ? '—' : x.t,
            s: x.s || '',
            hasS: !!x.s,
            chip: x.chip || '',
            isChip: !!x.chip,
            isTxt: !x.chip,
          }
        }),
      }
    })
    const sels = cfg.sels.map(function (sx) {
      const cur = f[sx.k] || 'all'
      return {
        label: sx.label,
        opts: [{ v: 'all', n: sx.all || 'Todos', sel: cur === 'all' }].concat(
          sx.opts.map(function (o) {
            return { v: String(o[0]), n: o[1], sel: String(o[0]) === cur }
          }),
        ),
        on: function (e) {
          const nf = Object.assign({}, f)
          nf[sx.k] = e.target.value
          self.hxSet({ f: nf, page: 1 })
        },
      }
    })
    const nAct =
      Object.keys(f).filter(function (k) {
        return f[k] && f[k] !== 'all'
      }).length +
      (q ? 1 : 0) +
      (!cfg.noDates && (H.from || H.to) ? 1 : 0)
    const sc = cfg.cols.filter(function (c) {
      return c.k === sk
    })[0]
    let order
    if (sk === 'dn')
      order = dir === 'desc' ? 'del más nuevo al más antiguo' : 'del más antiguo al más nuevo'
    else
      order =
        'ordenado por ' +
        (sc ? sc.label.charAt(0).toLowerCase() + sc.label.slice(1) : sk) +
        (sc && sc.num
          ? dir === 'desc'
            ? ', de mayor a menor'
            : ', de menor a mayor'
          : dir === 'desc'
            ? ', de la Z a la A'
            : ', de la A a la Z')
    const N = function (x) {
      return self.hxNum(x, 0)
    }
    const unit = cfg.unit || ['registro', 'registros']
    return {
      title: cfg.title,
      sub: cfg.sub,
      from: fromIso,
      to: toIso,
      min: cfg.minIso,
      max: cfg.maxIso,
      hasDates: !cfg.noDates,
      hasQ: !cfg.noQ,
      q: H.q || '',
      qph: cfg.qph || 'Buscar',
      onFrom: function (e) {
        self.hxSet({ from: e.target.value || '', page: 1 })
      },
      onTo: function (e) {
        self.hxSet({ to: e.target.value || '', page: 1 })
      },
      onQ: function (e) {
        self.hxSet({ q: e.target.value, page: 1 })
      },
      sels: sels,
      cols: cols,
      rows: rows,
      empty: n === 0,
      count: N(n) + ' ' + (n === 1 ? unit[0] : unit[1]),
      order: order + (n !== cfg.recs.length ? ' · de ' + N(cfg.recs.length) + ' en total' : ''),
      hasClear: nAct > 0,
      clear: function () {
        self.setState({ hx: { sort: H.sort, dir: H.dir, size: H.size } })
      },
      pageTxt: n ? N(i0 + 1) + '–' + N(Math.min(n, i0 + size)) + ' de ' + N(n) : '0 de 0',
      pgOf: 'página ' + pg + ' de ' + N(pages),
      noPrev: pg <= 1,
      noNext: pg >= pages,
      first: function () {
        self.hxSet({ page: 1 })
      },
      prev: function () {
        self.hxSet({ page: pg - 1 })
      },
      next: function () {
        self.hxSet({ page: pg + 1 })
      },
      last: function () {
        self.hxSet({ page: pages })
      },
      sizes: [25, 50, 100, 250].map(function (z) {
        return { v: String(z), n: z + ' por página', sel: z === size }
      }),
      onSize: function (e) {
        self.hxSet({ size: +e.target.value, page: 1 })
      },
      rangeTxt: cfg.noDates ? '' : this.hxFd(lo) + ' al ' + this.hxFd(hi),
      exp: function () {},
      n: n,
      list: rs,
    }
  }

  /* histórico de precios: cada precio recibido desde el 2 ene 2025 (la serie de 2026 es la misma de las otras vistas; antes se extiende hacia atrás) */
  hxRecs() {
    if (this._hxr) return this._hxr
    const self = this,
      ms = this.build(),
      N1 = this.dn('2025-01-02'),
      out = []
    const GN = {
      acc: 'Acciones y ETF',
      rf: 'Bonos y depósitos',
      fm: 'Fondos mutuos',
      fi: 'FIP e inmobiliarios',
      dir: 'Inversión directa',
    }
    const STN = {
      hueco: 'Llegó con hueco',
      salto: 'Salto sobre 3 %',
      dif: 'Difiere de cartola',
      ok: 'Al día',
    }
    ms.forEach(function (m) {
      const d = m.d
      let ds = m.ds.slice(),
        px = m.px.slice()
      if (!d.fixed && !d.nopx && !d.accr && !d.start && ds.length && ds[0] > N1) {
        const r = self.rng(d.id * 104729 + 17),
          pre = []
        for (let n = N1; n < ds[0]; n++) {
          if (!self.isBd(n)) continue
          if (d.grp === 'fi' && r() < 0.12) continue
          if (d.grp === 'rf' && r() < 0.03) continue
          pre.push(n)
        }
        const all = pre.concat([ds[0]]),
          pp = new Array(pre.length)
        let cur = px[0]
        for (let k = pre.length - 1; k >= 0; k--) {
          let x
          if (d.flat) {
            const a = self.di(all[k]).slice(5, 7),
              b = self.di(all[k + 1]).slice(5, 7)
            x = a !== b && ['01', '04', '07', '10'].indexOf(b) >= 0 ? 0.006 : 0
          } else {
            const u1 = r() || 1e-9,
              u2 = r()
            let z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(6.283185307 * u2)
            z = Math.max(-2.2, Math.min(2.2, z))
            const c = d.cap || 0.026
            x = Math.max(-c, Math.min(c, (d.drift || 0) + (d.vol || 0) * z))
          }
          cur = cur / (1 + x)
          pp[k] = cur
        }
        ds = pre.concat(ds)
        px = pp.concat(px)
      }
      for (let k = 0; k < ds.length; k++) {
        const n = ds[k],
          prev = k ? px[k - 1] : null,
          ret = prev ? px[k] / prev - 1 : null
        let gap = 0
        if (k && !d.accr && !d.fixed)
          for (let j = ds[k - 1] + 1; j < n; j++) if (self.isBd(j)) gap++
        const st =
          gap > 0
            ? 'hueco'
            : ret != null && Math.abs(ret) > 0.03 && !d.fixed
              ? 'salto'
              : d.cr !== 1
                ? 'dif'
                : 'ok'
        out.push({
          dn: n,
          ord: d.id,
          d: d,
          nemo: d.nemo,
          name: d.name,
          grp: d.grp,
          grpN: GN[d.grp],
          src: d.src,
          px: px[k],
          ret: ret,
          cust: d.nocart ? null : px[k] * d.cr,
          dif: d.nocart ? null : 1 / d.cr - 1,
          gap: gap,
          st: st,
          stN: STN[st],
        })
      }
    })
    this._hxr = out
    return out
  }
  hxView() {
    const s = this.state,
      self = this,
      isH = s.view === 'hist'
    const o = {
      isHist: isH,
      notHist: !isH,
      ht: this.hxStub(),
      vHist: function () {
        self.setState({ view: 'hist', filter: 'all', drw: 0, cmp: false, tk: false, full: false })
      },
      v: { mine: String(s.view === 'mine'), ins: String(s.view === 'ins'), hist: String(isH) },
    }
    if (!isH) return o
    const recs = this.hxRecs(),
      CH = { hueco: 'warn', salto: 'wait', dif: 'dif', ok: 'ok' }
    const uniq = function (k, n) {
      const m = {}
      recs.forEach(function (r) {
        m[r[k]] = r[n || k]
      })
      return Object.keys(m)
        .sort(function (a, b) {
          return String(m[a]).localeCompare(String(m[b]), 'es')
        })
        .map(function (x) {
          return [x, m[x]]
        })
    }
    const ht = this.hxTable({
      recs: recs,
      minIso: '2025-01-02',
      maxIso: '2026-09-21',
      unit: ['precio', 'precios'],
      qph: 'Nemotécnico, ISIN o nombre',
      title: 'Histórico de precios',
      sub: 'Cada precio recibido desde el 2 ene 2025, del más nuevo al más antiguo. «Días sin precio antes» cuenta los días hábiles en que la fuente no publicó. Este rango es propio: el selector de fecha de la barra no se aplica aquí.',
      q: function (r) {
        return r.nemo + ' ' + r.name + ' ' + r.d.ids + ' ' + r.src
      },
      sels: [
        { k: 'nemo', label: 'Instrumento', opts: uniq('nemo') },
        { k: 'grp', label: 'Tipo', opts: uniq('grp', 'grpN') },
        { k: 'src', label: 'Fuente', all: 'Todas', opts: uniq('src') },
        { k: 'stN', label: 'Estado', opts: uniq('stN') },
      ],
      cols: [
        {
          k: 'dn',
          label: 'Fecha del precio',
          num: true,
          w: 'w2',
          cell: function (r) {
            return { t: self.hxFd(r.dn) }
          },
        },
        {
          k: 'nemo',
          label: 'Instrumento',
          w: 'w5',
          cell: function (r) {
            return { t: r.nemo, s: r.name, cls: 'b' }
          },
        },
        {
          k: 'grpN',
          label: 'Tipo',
          w: 'w2',
          cell: function (r) {
            return { t: r.grpN }
          },
        },
        {
          k: 'src',
          label: 'Fuente',
          w: 'w2',
          cell: function (r) {
            return { t: r.src }
          },
        },
        {
          k: 'px',
          label: 'Precio',
          num: true,
          w: 'w2',
          cell: function (r) {
            return { t: self.fx(r.px, r.d.dec) + (r.d.unit || ''), cls: 'b' }
          },
        },
        {
          k: 'ret',
          label: 'Var. vs anterior',
          num: true,
          w: 'w2',
          cell: function (r) {
            return {
              t: r.ret == null ? '—' : self.fp(r.ret, 2),
              cls: r.ret != null && r.ret < -0.00005 ? 'neg' : '',
            }
          },
        },
        {
          k: 'cust',
          label: 'Según cartola',
          num: true,
          w: 'w2',
          cell: function (r) {
            return {
              t: r.cust == null ? '—' : self.fx(r.cust, r.d.dec) + (r.d.unit || ''),
              cls: r.cust == null ? 'mut' : '',
            }
          },
        },
        {
          k: 'dif',
          label: 'Dif.',
          num: true,
          w: 'w1',
          cell: function (r) {
            return { t: r.dif == null ? '—' : self.fp(r.dif, 2), cls: r.dif == null ? 'mut' : '' }
          },
        },
        {
          k: 'gap',
          label: 'Días sin precio antes',
          num: true,
          w: 'w2',
          cell: function (r) {
            return { t: r.gap ? r.gap + ' d' : '—', cls: r.gap ? '' : 'mut' }
          },
        },
        {
          k: 'stN',
          label: 'Estado',
          w: 'w3',
          cell: function (r) {
            return { t: r.stN, chip: CH[r.st] }
          },
        },
      ],
    })
    ht.exp = function () {
      self.flash(
        'Exportación lista · ' +
          ht.count +
          ' · ' +
          ht.rangeTxt +
          ' · ' +
          ht.order +
          ' · datos de ejemplo',
      )
    }
    const nIns = {}
    recs.forEach(function (r) {
      nIns[r.nemo] = 1
    })
    return Object.assign(o, {
      ht: ht,
      isMineD: false,
      isMineP: false,
      isIns: false,
      pills: false,
      hasNote: false,
      showBar: false,
      hasDrw: false,
      cmp: false,
      tk: false,
      pgCls: '',
      headline:
        'Histórico de precios: ' +
        this.hxNum(recs.length, 0) +
        ' precios recibidos de ' +
        Object.keys(nIns).length +
        ' instrumentos desde el 2 ene 2025.',
      meta: 'Del más nuevo al más antiguo · filtra por fecha, instrumento, tipo, fuente o estado · ordena con un clic en cada columna · datos de ejemplo con corte al 21 sep 2026',
    })
  }

  renderVals() {
    const s = this.state,
      self = this,
      mdl = this.model(),
      info = mdl.info,
      items = mdl.items,
      mode = info.mode,
      CUT = this._CUT,
      TODAY = this.dn('2026-09-22')
    const rowsIt = this.visible(items),
      nSel = this.ids().length
    const ST = {
      ok: ['c-ok', 'Al día'],
      dif: ['c-dif', 'Difiere de cartola'],
      stale: ['c-stale', 'Precio desfasado'],
      pend: ['c-pend', 'Sin precio'],
    }
    const cnt = { ok: 0, dif: 0, stale: 0, pend: 0, pre: 0 }
    items.forEach(function (it) {
      if (it.pre) cnt.pre++
      else cnt[it.st]++
    })
    const nEx = items.length - cnt.pre
    const typeFilterItems = items.filter(function (it) {
      return s.type === 'all' || it.m.d.grp === s.type
    })
    const perTxt =
      mode === 'd' ? 'al ' + this.fd(info.ref) : this.fd(info.aEff) + ' al ' + this.fd(info.bEff)
    const refTxt = mode === 'd' ? this.fd(info.D) : this.fd(info.bEff)
    const flags = this.insFlags(items)
    const isIns = s.view === 'ins'
    const lgStale =
      mode === 'd'
        ? 'más viejo que la fecha pedida'
        : 'tuvo un precio más viejo que el día, en algún momento del período'
    const lgNote =
      mode === 'd'
        ? 'El desfase se mide en días corridos contra el último día hábil de la fecha pedida: un fin de semana sin mercado no cuenta como atraso, y el valor cuota del día anterior en fondos mutuos tampoco.'
        : 'En período, el desfase máximo es el peor día de la ventana.'

    /* encabezado dinámico */
    let headline
    const insHead = function () {
      const a = items.filter(function (it) {
          return flags[it.id].chronic
        }).length,
        b = items.filter(function (it) {
          return flags[it.id].jump
        }).length
      return (
        a +
        ' ' +
        self.pl(a, 'instrumento con rezago crónico', 'instrumentos con rezago crónico') +
        ' y ' +
        b +
        ' ' +
        self.pl(b, 'con un salto', 'con saltos') +
        ' sobre el 3 %.'
      )
    }
    if (mode === 'd') {
      const when = info.D === TODAY ? 'Hoy' : 'Al ' + this.fd(info.D),
        vb = info.D === TODAY ? 'hay' : 'había'
      headline =
        cnt.stale === 0
          ? when +
            ' todos los precios están al día' +
            (cnt.dif
              ? ' y ' +
                cnt.dif +
                ' ' +
                this.pl(cnt.dif, 'difiere', 'difieren') +
                ' de la cartola del custodio.'
              : '.')
          : when +
            ' ' +
            vb +
            ' ' +
            cnt.stale +
            ' ' +
            this.pl(cnt.stale, 'instrumento', 'instrumentos') +
            ' con precio desfasado y ' +
            cnt.dif +
            ' que ' +
            this.pl(cnt.dif, 'difiere', 'difieren') +
            ' de la cartola del custodio' +
            (cnt.pend ? '; ' + cnt.pend + ' sin precio.' : '.')
      if (isIns) headline = 'Mirando 90 días hasta el ' + this.fd(info.ref) + ': ' + insHead()
    } else {
      const mx = items.slice().sort(function (p, q) {
        return q.lag - p.lag
      })[0]
      const PH = {
          sem: 'Esta semana',
          s7: 'En los últimos 7 días',
          mes: 'En el mes en curso',
          ago: 'En agosto',
          m3: 'En los últimos 3 meses',
        },
        ph = PH[s.per] || 'En el rango elegido'
      headline =
        cnt.stale === 0
          ? ph + ' (' + perTxt + ') todos los precios llegaron al día.'
          : ph +
            ' ' +
            cnt.stale +
            ' ' +
            this.pl(cnt.stale, 'instrumento tuvo', 'instrumentos tuvieron') +
            ' precio desfasado; el mayor desfase fue de ' +
            mx.lag +
            ' días (' +
            mx.m.d.nemo +
            ').'
      if (isIns) headline = 'Mirando ' + perTxt + ': ' + insHead()
    }
    const meta =
      this.defs().length +
      ' instrumentos de ejemplo (de 148 en cartera) · regla de precios de la firma: Bloomberg, CMF, custodio · histórico desde ene 2025 · datos de ejemplo con corte al 21 sep 2026'

    /* pastillas */
    const mk = function (k) {
      return function () {
        self.setState({ filter: s.filter === k ? 'all' : k, drw: 0 })
      }
    }
    const maxLagIt = items
      .filter(function (it) {
        return it.st === 'stale'
      })
      .sort(function (p, q) {
        return q.lag - p.lag
      })[0]
    const lag3 = items.filter(function (it) {
      return it.st === 'stale' && it.lag === 3
    }).length
    let pillList
    if (!isIns) {
      pillList = [
        {
          k: 'ok',
          sq: 'ok',
          t: cnt.ok + cnt.dif + ' con precio al día',
          s:
            'de ' +
            nEx +
            ' instrumentos' +
            (cnt.pre ? ' (' + cnt.pre + ' aún no existía)' : '') +
            ' · ' +
            (mode === 'd'
              ? 'precio vigente a esa fecha'
              : 'sin desfase en el período, al cierre del ' + this.fd(info.bEff)),
        },
        {
          k: 'stale',
          sq: 'stale',
          t: cnt.stale + ' con precio desfasado',
          s: cnt.stale
            ? mode === 'd'
              ? (maxLagIt.lag > 30
                  ? 'el mayor lleva ' + maxLagIt.lag + ' días · ' + lag3 + ' llevan 3 días'
                  : 'el mayor lleva ' + maxLagIt.lag + ' días') + ' · se recalculan solos al llegar'
              : 'el mayor desfase fue de ' + maxLagIt.lag + ' días · se recalculan solos al llegar'
            : mode === 'd'
              ? 'nada más viejo que la fecha pedida'
              : 'ningún día más viejo que su fecha',
        },
        {
          k: 'dif',
          sq: 'dif',
          t: cnt.dif + ' difieren de la cartola',
          s: 'el custodio trae otro precio · manda la regla de la firma',
        },
        {
          k: 'pend',
          sq: 'pend',
          t: cnt.pend + ' sin precio',
          s: cnt.pend
            ? 'no hay ningún precio a esa fecha'
            : 'todos los que existían tienen un precio vigente',
        },
      ]
    } else {
      const lagIts = items.filter(function (it) {
          return !it.m.d.fixed && !it.pre
        }),
        lagAll =
          lagIts.reduce(function (a, it) {
            return a + it.mt.lagMean
          }, 0) / lagIts.length
      const gm = function (g) {
        const x = items.filter(function (it) {
          return it.m.d.grp === g && !it.pre
        })
        return x.length
          ? x.reduce(function (a, it) {
              return a + it.mt.lagMean
            }, 0) / x.length
          : 0
      }
      const nCh = items.filter(function (it) {
          return flags[it.id].chronic
        }).length,
        nDi = items.filter(function (it) {
          return it.m.d.dk === 1
        }).length,
        nJu = items.filter(function (it) {
          return flags[it.id].jump
        }).length
      pillList = [
        {
          k: 'all',
          sq: 'ok',
          t: 'Rezago medio ' + this.fx(lagAll, 1) + ' días',
          s:
            (mode === 'd' ? '90 días hasta el ' + this.fd(info.ref) : perTxt) +
            ' · FIP e inmobiliarios ' +
            this.fx(gm('fi'), 1) +
            ' d · acciones y ETF ' +
            this.fx(gm('acc'), 1) +
            ' d · sin inversión directa',
        },
        {
          k: 'chronic',
          sq: 'stale',
          t: nCh + ' con rezago crónico',
          s: 'más del 15 % de los días hábiles con precio desfasado',
        },
        {
          k: 'disc',
          sq: 'dif',
          t: nDi + ' con fuentes que discrepan',
          s: 'custodio vs regla de la firma, siempre en la misma dirección',
        },
        {
          k: 'jump',
          sq: 'proc',
          t: nJu + ' con saltos sobre el 3 %',
          s: 'variación diaria mayor al 3 % dentro de la ventana',
        },
      ]
    }
    pillList = pillList.map(function (p) {
      return {
        sq: p.sq,
        t: p.t,
        s: p.s,
        onStr: String(s.filter === p.k || (p.k === 'ok' && false)),
        pick:
          p.k === 'all'
            ? function () {
                self.setState({ filter: 'all' })
              }
            : mk(p.k),
      }
    })
    if (!isIns) pillList[0].onStr = String(s.filter === 'ok')
    else pillList[0].onStr = String(s.filter === 'all')

    /* chips de tipo */
    const TY = [
      ['all', 'Todos'],
      ['acc', 'Acciones y ETF'],
      ['rf', 'Bonos y depósitos'],
      ['fm', 'Fondos mutuos'],
      ['fi', 'FIP e inmobiliarios'],
      ['dir', 'Inversión directa'],
    ]
    const types = TY.map(function (t) {
      return {
        name: t[1],
        n: items.filter(function (it) {
          return t[0] === 'all' || it.m.d.grp === t[0]
        }).length,
        onStr: String(s.type === t[0]),
        pick: function () {
          self.setState({ type: t[0] })
        },
      }
    })

    /* filas */
    const sel = this.state.chk
    const rows = rowsIt.map(function (it) {
      const d = it.m.d,
        m = it.m,
        x = it.x,
        mt = it.mt,
        st = it.st
      const fmtp = function (v) {
        return v == null ? '—' : self.fx(v, d.dec) + (d.unit || '')
      }
      const r = {
        id: d.id,
        name: d.name,
        ids: d.ids,
        src: d.src,
        inPort: d.inPort,
        chip: ST[st][0],
        stText: ST[st][1],
        cls: st === 'stale' ? 'stale' : '',
        chkStr: String(!!sel[d.id]),
        toggle: function () {
          const c = Object.assign({}, self.state.chk)
          c[d.id] = !c[d.id]
          self.setState({ chk: c })
        },
        open: function () {
          self.setState({
            drw: d.id,
            full: false,
            cmp: false,
            tk: false,
            dv: 'ch',
            pf: '',
            pt: '',
            psrc: 'all',
          })
        },
      }
      if (mode === 'd') {
        if (x.i < 0) {
          Object.assign(r, {
            price: '—',
            pdate: '—',
            pnote: x.pre ? 'aún no existía' : d.nopx ? 'alta ' + self.fd(m.startN) : '',
            lagTxt: '—',
            lagCls: '',
            cart: '—',
            dif: '—',
            var: '—',
            varCls: '',
            stTitle: x.pre
              ? 'El instrumento aún no existía en esa fecha.'
              : 'Todavía no hay ningún precio publicado para este instrumento.',
          })
          if (x.pre) r.stText = 'Aún no existía'
        } else {
          const nocart = d.nocart
          const cartV = nocart ? null : x.p * d.cr
          const difv = nocart ? null : x.p / cartV - 1
          const vd = x.prev != null && x.gap <= 4 ? x.r : null
          const note =
            x.lag > 0
              ? ''
              : d.shift && x.pn < self.bdLe(Math.min(info.D, CUT))
                ? 'día anterior · normal'
                : ''
          Object.assign(r, {
            price: fmtp(x.p),
            pdate: self.fdy(x.pn),
            pnote: note,
            lagTxt: x.lag > 0 ? x.lag + ' d' : '—',
            lagCls: x.lag > 0 ? 'pr-lag' : '',
            cart: nocart ? '—' : fmtp(cartV),
            dif: nocart ? '—' : self.fp(difv, 2),
            var: vd == null ? '—' : self.fp(vd, 2),
            varCls: vd != null && vd < -0.00005 ? 'neg' : '',
            stTitle:
              x.lag > 0
                ? 'Precio del ' +
                  self.fd(x.pn) +
                  ', ' +
                  x.lag +
                  ' días más viejo que el ' +
                  self.fd(x.E) +
                  '.'
                : st === 'dif'
                  ? 'El custodio trae otro precio; manda la regla de la firma.'
                  : 'Precio vigente a la fecha pedida.',
          })
        }
      } else {
        const lg = mt.lagMax
        Object.assign(r, {
          ini: fmtp(mt.ini),
          iniNote: mt.ini == null ? '' : 'al ' + self.fd(mt.iniN),
          fin: fmtp(mt.fin),
          finNote: mt.fin == null ? '' : 'al ' + self.fd(x.pn || mt.last),
          varP: mt.varP == null ? '—' : self.fp(mt.varP, 2),
          varPCls: mt.varP != null && mt.varP < -0.00005 ? 'neg' : '',
          lagTxt: lg > 0 ? lg + ' d' : x.i < 0 ? '—' : '0 d',
          lagCls: lg > 0 ? 'pr-lag' : '',
          spark: self.spark(mt.pts),
          stTitle:
            st === 'stale'
              ? 'Tuvo precio desfasado en ' +
                mt.lagDays +
                ' ' +
                self.pl(mt.lagDays, 'día', 'días') +
                ' del período; el mayor desfase fue de ' +
                lg +
                ' días.'
              : st === 'pend'
                ? 'No hay precio al cierre del período.'
                : 'Sin desfase en el período.',
        })
        if (st === 'stale') r.stText = 'Desfasado en el período'
        if (x.i < 0) {
          r.finNote = ''
          r.stText = ST.pend[1]
        }
      }
      /* insights */
      const m30 = it.m30
      const jmp = mt.jump
      const dis = d.dk === 0 ? 'ninguna' : d.disc
      Object.assign(r, {
        iSpark: self.spark(m30.pts),
        iVar: m30.varP == null ? '—' : self.fp(m30.varP, 1),
        iVarCls: m30.varP != null && m30.varP < -0.00005 ? 'neg' : '',
        iVol: mt.vol == null ? '—' : self.fx(mt.vol * 100, 1) + ' %',
        iLag: self.fx(mt.lagMean, 1) + ' d',
        iDays: mt.lagDays + (mt.lagN ? ' de ' + mt.lagN : ''),
        iDaysCls: mt.lagDays > 0 ? 'pr-lag' : '',
        disc: dis,
        discSq: d.dk === 0 ? 'ok' : d.dk === 1 ? 'dif' : 'none',
        jump: Math.abs(jmp) < 0.00005 ? '—' : self.fp(jmp, 1),
        jumpCls: jmp < -0.00005 ? 'neg' : '',
      })
      r.cells =
        mode === 'd'
          ? self.weekCells(m, info.ref, 12)
          : mt.days.length <= 23
            ? mt.cells
            : self.groupCells(m, mt.days)
      r.heatLbl = 'Estado de cada ' + (mode === 'd' || mt.days.length > 23 ? 'semana' : 'día hábil')
      return r
    })
    const ih =
      mode === 'd'
        ? {
            trend: 'Tendencia 30 d',
            var: 'Var. 30 d',
            vol: 'Vol. 90 d',
            heat: 'Últimas 12 semanas',
            heatNote: 'Cada celda es una semana hasta el ' + this.fd(info.ref) + '.',
          }
        : {
            trend: 'Tendencia',
            var: 'Var. período',
            vol: 'Volatilidad',
            heat:
              rows.length && rows[0].cells.length && this.bdays(info.aEff, info.bEff).length <= 23
                ? 'Días hábiles del período'
                : 'Semanas del período',
            heatNote:
              'Cada celda es un ' +
              (this.bdays(info.aEff, info.bEff).length <= 23 ? 'día hábil' : 'semana') +
              ' del período.',
          }
    const insWin = mode === 'd' ? '90 días hasta el ' + this.fd(info.ref) : perTxt

    /* selección */
    const allVis =
      rowsIt.length > 0 &&
      rowsIt.every(function (it) {
        return !!sel[it.id]
      })
    const someVis = rowsIt.some(function (it) {
      return !!sel[it.id]
    })
    const toggleAll = function () {
      const c = Object.assign({}, self.state.chk)
      if (allVis)
        rowsIt.forEach(function (it) {
          delete c[it.id]
        })
      else
        rowsIt.forEach(function (it) {
          c[it.id] = true
        })
      self.setState({ chk: c })
    }
    const doExport = function () {
      if (window.__vkTables && window.__vkTables.exportActive('xlsx', true)) return
      const ids = self.ids(),
        n = ids.length || rowsIt.length
      self.flash(
        'Exportación lista · ' +
          n +
          ' ' +
          self.pl(n, 'instrumento', 'instrumentos') +
          ' · ' +
          perTxt +
          ' · datos de ejemplo',
      )
    }
    const clearSel = function () {
      const prev = Object.assign({}, self.state.chk)
      self.setState({ chk: {}, prevChk: prev })
      self.flash('Selección quitada', { undo: 'sel' })
    }

    /* cajón de precio */
    const dit = items.filter(function (it) {
      return it.id === s.drw
    })[0]
    let drw = {
      grid: [],
      dots: [],
      cells: [],
      others: [],
      hist: [],
      ext: [],
      vw: [],
      tb: { rows: [], srcs: [] },
    }
    if (dit) {
      const d = dit.m.d,
        mt = dit.mt,
        x = dit.x,
        ch = this.priceChart(dit, info)
      const stx = ST[dit.st],
        fmtp = function (v) {
          return v == null ? '—' : self.fx(v, d.dec) + (d.unit || '')
        }
      const win = mode === 'd' ? '90 días hasta el ' + this.fd(info.ref) : perTxt
      const upd =
        x.i < 0 ? 'sin precio vigente' : 'último precio ' + fmtp(x.p) + ' el ' + this.fdy(x.pn)
      const vw = mt.varP == null ? null : mt.varP
      drw = {
        ids: d.ids,
        name: d.name,
        chip: stx[0],
        stText: dit.st === 'stale' && mode === 'p' ? 'Desfasado en el período' : stx[1],
        line:
          d.src +
          ' · ' +
          upd +
          ' · en ' +
          d.inPort +
          ' ' +
          this.pl(d.inPort, 'cartera', 'carteras'),
        chartTitle:
          vw == null
            ? 'Todavía no hay serie de precios para este instrumento.'
            : (vw >= 0 ? 'Sube ' : 'Baja ') +
              this.fx(Math.abs(vw) * 100, 1) +
              ' % en la ventana; ' +
              (mt.lagDays
                ? mt.lagDays + ' ' + this.pl(mt.lagDays, 'día', 'días') + ' con precio desfasado.'
                : 'sin días desfasados.'),
        chartSub:
          win +
          ' · precio de la regla en azul' +
          (d.cr !== 1 ? ' · custodio punteado' : '') +
          (mode === 'd' ? ' · línea punteada negra = fecha pedida' : ''),
        grid: ch.grid,
        area: ch.area,
        path: ch.path,
        srcPath: ch.srcPath,
        dots: ch.dots,
        hasAt: ch.hasAt,
        atX: ch.atX,
        x0: ch.x0,
        x1: ch.x1,
        ext: ch.ext,
        gl: ch.grid.map(function (g) {
          return { l: g.l, tp: ((+g.y - 8) / 2.1).toFixed(2) }
        }),
        ltxp: ch.ltxp,
        ltyp: ch.ltyp,
        hasLast: ch.hasLast,
        lx: ch.lx,
        ly: ch.ly,
        ltx: ch.ltx,
        lty: ch.lty,
        lt: ch.lt,
        isCh: (s.dv || 'ch') === 'ch',
        isTb: s.dv === 'tb',
        vw: [
          ['ch', 'Gráfico'],
          ['tb', 'Tabla histórica'],
        ].map(function (q) {
          return {
            l: q[1],
            on: String((s.dv || 'ch') === q[0]),
            pick: function () {
              self.setState({ dv: q[0] })
            },
          }
        }),
        tb: this.priceTable(dit, info),
        ln: this.lineage(dit, info),
        goAdj: function () {
          self.setState({ dv: 'tb', lin: self._CUT, adjF: null, pf: '', pt: '' })
        },
        cells: mt.cells,
        cellsNote: 'Cada celda es un día hábil de la ventana.',
        obsTitle:
          mode === 'd'
            ? 'Precios observados el ' + this.fd(info.ref)
            : 'Precios al cierre del ' + this.fd(info.bEff),
        src: d.src,
        price:
          x.i < 0
            ? '—'
            : fmtp(x.p) +
              ' · ' +
              this.fdy(x.pn) +
              (x.lag > 0 ? ' (' + x.lag + ' d de rezago)' : ''),
        cart: d.nocart || x.i < 0 ? '—' : fmtp(x.p * d.cr),
        dif: d.nocart || x.i < 0 ? '—' : this.fp(x.p / (x.p * d.cr) - 1, 2),
        others:
          d.others.length && x.i >= 0
            ? d.others.map(function (o) {
                return { src: o.src, price: fmtp(x.p * o.r) + ' · ' + self.fdy(x.pn) }
              })
            : [{ src: 'Sin otras fuentes', price: '—' }],
        note:
          (x.i >= 0 && x.lag > 0
            ? 'Lleva ' + x.lag + ' ' + this.pl(x.lag, 'día', 'días') + ' sin precio nuevo. '
            : '') + d.note,
        histTitle: 'De la ventana · ' + (mode === 'd' ? '90 días' : 'período'),
        hist: [
          { k: 'Variación de la ventana', v: vw == null ? '—' : this.fp(vw, 1) },
          {
            k: 'Volatilidad anualizada',
            v: mt.vol == null ? '—' : this.fx(mt.vol * 100, 1) + ' %',
          },
          { k: 'Días con precio desfasado', v: mt.lagDays + ' de ' + mt.lagN },
          { k: 'Desfase máximo', v: mt.lagMax ? mt.lagMax + ' días' : '0 días' },
          { k: 'Mayor salto diario', v: Math.abs(mt.jump) < 0.00005 ? '—' : this.fp(mt.jump, 1) },
          { k: 'Discrepancia custodio vs regla', v: d.dk === 0 ? 'ninguna' : d.disc },
        ],
      }
    }

    /* comparar */
    const selIts = items.filter(function (it) {
      return !!sel[it.id]
    })
    let cc = {
      grid: [],
      lines: [],
      labels: [],
      rows: [],
      x0: '',
      x1: '',
      hIni: 'Precio inicial',
      hFin: 'Precio final',
    }
    let cmpWin = '',
      cmpSub = ''
    if (s.cmp && selIts.length) {
      const c = this.cmpChart(selIts, info, s.focus)
      cmpWin = mode === 'd' ? '30 días hasta el ' + this.fd(info.ref) : perTxt
      cmpSub =
        (mode === 'd'
          ? 'Fecha ' +
            (info.D === TODAY ? 'de hoy (22 sep, con precios al cierre del 21)' : this.fd(info.D)) +
            ': se comparan los 30 días anteriores. '
          : 'Período activo: ' + perTxt + '. ') +
        'Cada línea parte de 100 en ' +
        c.x0 +
        '.'
      cc = {
        grid: c.grid,
        lines: c.lines,
        labels: c.labels,
        x0: c.x0,
        x1: c.x1,
        hIni: 'Inicial · ' + c.x0,
        hFin: 'Final · ' + c.x1,
        rows: c.series.map(function (sr) {
          const it = sr.it,
            d = it.m.d,
            v = sr.pts.length ? sr.pts[sr.pts.length - 1].v / 100 - 1 : null
          const mt = self.metrics(it.m, c.lagWin.a, c.lagWin.b)
          return {
            name: d.name,
            ids: d.nemo + ' · ' + d.src,
            cls:
              'c' +
              (sr.k % 3) +
              ' d' +
              (Math.floor(sr.k / 3) % 4) +
              (s.focus === it.id ? ' foc' : ''),
            ini: sr.ini == null ? '—' : self.fx(sr.ini, d.dec) + (d.unit || ''),
            fin: sr.fin == null ? '—' : self.fx(sr.fin, d.dec) + (d.unit || ''),
            var: v == null ? '—' : self.fp(v, 2),
            varCls: v != null && v < -0.00005 ? 'neg' : '',
            lag: mt.lagMax > 0 ? mt.lagMax + ' d' : '0 d',
            lagCls: mt.lagMax > 0 ? 'pr-lag' : '',
            onStr: String(s.focus === it.id),
            pick: function () {
              self.setState({ focus: self.state.focus === it.id ? 0 : it.id })
            },
          }
        }),
      }
    }

    /* ticket */
    const tkIds = s.tkIds.length ? s.tkIds : []
    const tkIts = items.filter(function (it) {
      return tkIds.indexOf(it.id) >= 0
    })
    const staleIts = items.filter(function (it) {
        return it.st === 'stale'
      }),
      fiIts = items.filter(function (it) {
        return it.m.d.grp === 'fi'
      })
    const sc = s.tkScope
    const tkScopes = [
      {
        id: 'ids',
        label:
          tkIts.length === 1
            ? 'El instrumento elegido'
            : 'Los ' + tkIts.length + ' instrumentos elegidos',
        count:
          tkIts
            .slice(0, 4)
            .map(function (it) {
              return it.m.d.nemo
            })
            .join(', ') + (tkIts.length > 4 ? ' y ' + (tkIts.length - 4) + ' más' : ''),
      },
      {
        id: 'stale',
        label:
          'Todos los precios desfasados ' +
          (mode === 'd' ? 'al ' + this.fd(info.ref) : '(' + perTxt + ')'),
        count: staleIts.length + ' ' + this.pl(staleIts.length, 'instrumento', 'instrumentos'),
      },
      { id: 'fi', label: 'Todos los FIP e inmobiliarios', count: fiIts.length + ' instrumentos' },
      {
        id: 'otro',
        label: 'Otro alcance',
        count: 'lo describes abajo; varenne lo cuenta y te confirma',
      },
    ].map(function (o) {
      return {
        label: o.label,
        count: o.count,
        onStr: String(sc === o.id),
        pick: function () {
          self.setState({ tkScope: o.id, tkErr: false })
        },
      }
    })
    const tkSet = sc === 'ids' ? tkIts : sc === 'stale' ? staleIts : sc === 'fi' ? fiIts : []
    const tkId = 'SUP-0' + s.nextTk

    const hasDrw = !!dit && !s.cmp && !s.tk
    const anyDr = hasDrw || (s.cmp && selIts.length > 0) || s.tk
    const showBar = nSel > 0 && !anyDr
    const mkTk = function (ids) {
      return function () {
        const its = items.filter(function (it) {
          return ids().indexOf(it.id) >= 0
        })
        const title =
          its.length === 1
            ? 'Revisar el precio de ' + its[0].m.d.nemo
            : its.length
              ? 'Revisar los precios de ' + its.length + ' instrumentos'
              : ''
        self.setState({
          tk: true,
          cmp: false,
          drw: 0,
          tkIds: ids(),
          tkTitle: title,
          tkBody: '',
          tkScope: 'ids',
          tkPrio: 'Normal',
          tkErr: false,
          full: false,
        })
      }
    }

    const v = {
      pgCls: showBar ? 'pr-bar-pad' : '',
      headline: headline,
      meta: meta,
      hasNote: mode === 'd' && info.D > CUT,
      note: 'Hoy es 22 sep y el cierre de hoy aún no llega: varenne valoriza con el último cierre disponible (21 sep). Los precios del 22 entran mañana en la corrida.',
      v: { mine: String(!isIns), ins: String(isIns) },
      vMine: function () {
        self.setState({ view: 'mine', filter: 'all' })
      },
      vIns: function () {
        self.setState({ view: 'ins', filter: 'all' })
      },
      pills: s.pills,
      pillsLabel: s.pills ? 'Ocultar indicadores' : 'Mostrar indicadores',
      togglePills: function () {
        self.setState({ pills: !s.pills })
      },
      pillList: pillList,
      types: types,
      lgStale: lgStale,
      lgNote: lgNote,
      refTxt: refTxt,
      perTxt: perTxt,
      isMineD: !isIns && mode === 'd',
      isMineP: !isIns && mode === 'p',
      isIns: isIns,
      ih: ih,
      insWin: insWin,
      rows: rows,
      empty: rows.length === 0,
      clearFilters: function () {
        self.setState({ filter: 'all', type: 'all' })
      },
      allChk: allVis ? 'true' : someVis ? 'mixed' : 'false',
      toggleAll: toggleAll,
      foot:
        mode === 'd'
          ? 'Cada instrumento muestra el precio vigente a la fecha pedida, su fecha de origen y el desfase en días corridos. Si la fecha es hoy (22 sep) se usa el cierre del 21, el último disponible. Todo es dato de ejemplo con corte al 21 sep 2026.'
          : 'En período se muestra el precio del día hábil anterior al inicio, el precio final, la variación y el mayor desfase dentro del período. Todo es dato de ejemplo con corte al 21 sep 2026.',
      nSel: nSel,
      selWord: this.pl(nSel, 'seleccionado', 'seleccionados'),
      showBar: showBar,
      clearSel: clearSel,
      doExport: doExport,
      openCmp: function () {
        self.setState({ cmp: true, drw: 0, tk: false, full: false, focus: 0 })
      },
      openTkSel: mkTk(function () {
        return self.ids()
      }),
      openTkOne: mkTk(function () {
        return [s.drw]
      }),
      hasDrw: hasDrw,
      drw: drw,
      fullCls: s.full ? 'full' : '',
      toggleFull: function () {
        self.setState({ full: !s.full })
      },
      closeAll: function () {
        self.setState({ drw: 0, cmp: false, tk: false, full: false })
      },
      askProvider: function () {
        if (!dit) return
        self.flash(
          'Pedido enviado a ' +
            dit.m.d.src +
            ' · ' +
            dit.m.d.nemo +
            ' · llega en la próxima corrida',
        )
      },
      cmp: !!s.cmp && selIts.length > 0,
      cmpN: selIts.length,
      cmpWin: cmpWin,
      cmpSub: cmpSub,
      cc: cc,
      tk: !!s.tk,
      tkId: tkId,
      tkTitle: s.tkTitle,
      tkBody: s.tkBody,
      onTkTitle: function (e) {
        self.setState({ tkTitle: e.target.value, tkErr: false })
      },
      onTkBody: function (e) {
        self.setState({ tkBody: e.target.value, tkErr: false })
      },
      tkScopes: tkScopes,
      tkN: sc === 'otro' ? 'los' : tkSet.length,
      tkNoun:
        sc === 'otro'
          ? 'instrumentos que describas'
          : this.pl(tkSet.length, 'instrumento', 'instrumentos'),
      tkChips: tkSet
        .slice(0, 6)
        .map(function (it) {
          return { n: it.m.d.nemo }
        })
        .concat(tkSet.length > 6 ? [{ n: 'y ' + (tkSet.length - 6) + ' más' }] : []),
      tkP: { n: String(s.tkPrio === 'Normal'), u: String(s.tkPrio === 'Urgente') },
      tkPn: function () {
        self.setState({ tkPrio: 'Normal' })
      },
      tkPu: function () {
        self.setState({ tkPrio: 'Urgente' })
      },
      tkErr: !!s.tkErr,
      tkSend: function () {
        if (!(s.tkBody || '').trim()) {
          self.setState({ tkErr: true })
          return
        }
        const id = 'SUP-0' + s.nextTk
        self.setState({ tk: false, nextTk: s.nextTk + 1 })
        self.flash(
          'Ticket ' +
            id +
            ' enviado a varenne · ' +
            (s.tkPrio === 'Urgente' ? 'urgente · ' : '') +
            tkSet.length +
            ' ' +
            self.pl(tkSet.length, 'instrumento', 'instrumentos'),
          { link: true },
        )
      },
      hasToast: !!s.toast,
      toast: s.toast,
      toastUndo: s.toastUndo === 'sel',
      toastLink: !!s.toastLink,
      toastCls: showBar ? 'up' : '',
      undo: function () {
        if (s.toastUndo === 'sel') self.setState({ chk: s.prevChk || {}, toast: '' })
      },
    }

    /* filtro de fecha de la barra */
    const P = this.presets(),
      dPer = P.filter(function (p) {
        return p.m === 'd'
      }),
      pPer = P.filter(function (p) {
        return p.m === 'p'
      })
    const matchD = function () {
      const f = dPer.filter(function (p) {
        return p.set.date === s.date
      })[0]
      return f ? f.id : 'dia'
    }
    const matchP = function () {
      const f = pPer.filter(function (p) {
        return p.set.from === s.from && p.set.to === s.to
      })[0]
      return f ? f.id : 'propio'
    }
    let label
    if (mode === 'd')
      label =
        s.per === 'hoy'
          ? 'Hoy · 22 sep'
          : this.fd(this.dn(s.date)) +
            (s.per === 'cago' ? ' · cierre' : s.per === 'cjul' ? ' · cierre' : '')
    else {
      const pr = P.filter(function (p) {
        return p.id === s.per && p.m === 'p'
      })[0]
      label = pr ? pr.name + ' · ' + pr.range : this.fd(info.a) + ' – ' + this.fd(info.b)
    }
    const dt = this.dtVals({
      label: label,
      title: 'Fecha o período',
      note: 'Datos de ejemplo con corte al 21 sep 2026. Hoy (22 sep) se valoriza con el último cierre disponible.',
      presets: P,
      custom: mode === 'p',
      min: '2026-06-01',
      max: '2026-09-22',
      modes: true,
      cal: true,
      minIso: '2026-06-01',
      maxIso: '2026-09-22',
    })
    dt.dtMd = function () {
      self.setState({ mode: 'd', per: matchD(), dtOpen: true })
    }
    dt.dtMp = function () {
      self.setState({ mode: 'p', per: matchP(), dtOpen: true })
    }
    return Object.assign(v, dt, this.hxView())
  }
}

export default Component
