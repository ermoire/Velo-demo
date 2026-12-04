// @ts-nocheck
// Origen: Cubo.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = {
      cur: 'CLP',
      mode: 'val',
      rd: 'clase',
      cd: 'custodio',
      sr: 'bonos',
      sc: 'BTG',
      extra: [],
      mn: false,
      dr: false,
      full: false,
      saved: false,
      rep: false,
      toast: '',
      canUndo: false,
      undoK: '',
      dtOpen: false,
      per: 'sep',
      from: '2026-08-31',
      to: '2026-09-21',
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

  RO() {
    return [
      {
        k: 'bonos',
        l: 'Bonos Chile (UF y CLP)',
        short: 'Bonos Chile',
        v: [6812.4, 2904.1, 1102.0, 188.3],
        var: 1.4,
        dur: 4.8,
        sqlw: "sub_class = 'BONOS_CL'",
        pool: [
          'BCU-0300-01-28',
          'BTP-0600-03-27',
          'BTU-0300-07-29',
          'BCP-0600-02-30',
          'BCU-0200-05-26',
          'BTP-0450-10-28',
          'BTU-0350-04-31',
          'BCP-0500-09-27',
        ],
      },
      {
        k: 'fm',
        l: 'Fondos mutuos de deuda',
        short: 'Fondos mutuos de deuda',
        v: [4120.7, 1980.3, 1410.9, 96.0],
        var: 0.6,
        dur: 0.3,
        sqlw: "sub_class = 'FM_DEUDA'",
        pool: [
          'Fondo Moneda Renta CLP',
          'Fondo Deuda Corporativa Chile',
          'Fondo Liquidez CLP',
          'Fondo Deuda Corto Plazo',
          'Fondo Bonos Chile UF',
        ],
      },
      {
        k: 'dpf',
        l: 'Depósitos a plazo',
        short: 'Depósitos a plazo',
        v: [2150.0, 640.5, 0, 0],
        var: 2.1,
        dur: 0.2,
        sqlw: "sub_class = 'DPF'",
        pool: ['DPF BTG 90 d', 'DPF Credicorp 180 d', 'DPF BTG 360 d', 'DPF Credicorp 90 d'],
      },
      {
        k: 'latam',
        l: 'Deuda Latam USD',
        short: 'Deuda Latam USD',
        v: [1412.8, 510.2, 0, 42.7],
        var: -0.8,
        dur: 5.1,
        sqlw: "sub_class = 'DEUDA_LATAM'",
        pool: [
          'Bono corp. Perú 2031 USD',
          'Bono corp. Colombia 2030 USD',
          'Bono soberano México 2032 USD',
          'Bono corp. Brasil 2029 USD',
        ],
      },
      {
        k: 'priv',
        l: 'Deuda privada',
        short: 'Deuda privada',
        v: [0, 0, 0, 1203.6],
        var: 0.0,
        dur: 3.6,
        sqlw: "sub_class = 'DEUDA_PRIV'",
        pool: [
          'Deuda privada Infraestructura I',
          'Deuda privada Pyme II',
          'Deuda privada Inmobiliaria III',
        ],
      },
    ]
  }
  CD() {
    return {
      custodio: {
        l: 'Custodio',
        col: 'custodian',
        cols: [
          { k: 'BTG', l: 'BTG' },
          { k: 'Credicorp', l: 'Credicorp' },
          { k: 'MBI', l: 'MBI' },
          { k: 'Otros', l: 'Otros' },
        ],
        off: [0.5, -0.9, -0.4, -1.5],
      },
      moneda: {
        l: 'Moneda',
        col: 'currency',
        cols: [
          { k: 'CLP', l: 'CLP' },
          { k: 'UF', l: 'UF' },
          { k: 'USD', l: 'USD' },
        ],
        off: [0, 0.3, -0.6],
        w: {
          bonos: [0.38, 0.62, 0],
          fm: [0.7, 0.18, 0.12],
          dpf: [0.84, 0.16, 0],
          latam: [0, 0, 1],
          priv: [0.6, 0.4, 0],
        },
      },
      perfil: {
        l: 'Perfil de riesgo',
        col: 'risk_profile',
        cols: [
          { k: 'Conservador', l: 'Conservador' },
          { k: 'Moderado', l: 'Moderado' },
          { k: 'Crecimiento', l: 'Crecimiento' },
        ],
        off: [-0.2, 0.1, 0.5],
        w: {
          bonos: [0.52, 0.36, 0.12],
          fm: [0.4, 0.38, 0.22],
          dpf: [0.78, 0.2, 0.02],
          latam: [0.1, 0.38, 0.52],
          priv: [0.12, 0.3, 0.58],
        },
      },
      concil: {
        l: 'Estado de conciliación',
        col: 'recon_status',
        cols: [
          { k: 'Conciliado', l: 'Conciliado' },
          { k: 'En proceso', l: 'En proceso' },
          { k: 'Con diferencias', l: 'Con diferencias' },
        ],
        off: [0.1, 0, -0.7],
        w: {
          bonos: [0.86, 0.11, 0.03],
          fm: [0.9, 0.08, 0.02],
          dpf: [0.96, 0.04, 0],
          latam: [0.8, 0.14, 0.06],
          priv: [0.93, 0.07, 0],
        },
      },
    }
  }
  RD() {
    return {
      cliente: {
        l: 'Cliente',
        sub: 'cliente',
        rows: [
          {
            k: 'rojas',
            l: 'Familia Rojas',
            short: 'Familia Rojas',
            w: 0.31,
            var: 1.1,
            dur: 3.1,
            sqlw: "client = 'Familia Rojas'",
          },
          {
            k: 'lirquen',
            l: 'Fundación Lirquén',
            short: 'Fundación Lirquén',
            w: 0.22,
            var: 1.3,
            dur: 2.8,
            sqlw: "client = 'Fundación Lirquén'",
          },
          {
            k: 'pehuen',
            l: 'Inversiones Pehuén',
            short: 'Inversiones Pehuén',
            w: 0.15,
            var: 0.7,
            dur: 3.4,
            sqlw: "client = 'Inversiones Pehuén'",
          },
          {
            k: 'aliaga',
            l: 'Familia Aliaga',
            short: 'Familia Aliaga',
            w: 0.11,
            var: 1.6,
            dur: 2.2,
            sqlw: "client = 'Familia Aliaga'",
          },
          {
            k: 'bravo',
            l: 'Familia Bravo Contreras',
            short: 'Familia Bravo Contreras',
            w: 0.08,
            var: 0.9,
            dur: 3.0,
            sqlw: "client = 'Familia Bravo Contreras'",
          },
          {
            k: 'otros',
            l: 'Otros 7 clientes',
            short: 'Otros 7 clientes',
            w: 0.13,
            var: 1.0,
            dur: 2.6,
            sqlw: 'client not in (los 5 anteriores)',
          },
        ],
      },
      cuenta: {
        l: 'Cuenta',
        sub: 'cuenta',
        rows: [
          {
            k: 'a1180',
            l: 'ACC-1180 · Familia Rojas',
            short: 'ACC-1180',
            w: 0.2,
            var: 1.2,
            dur: 3.0,
            sqlw: "account_id = 'ACC-1180'",
          },
          {
            k: 'a2210',
            l: 'ACC-2210 · Fundación Lirquén',
            short: 'ACC-2210',
            w: 0.15,
            var: 1.4,
            dur: 2.9,
            sqlw: "account_id = 'ACC-2210'",
          },
          {
            k: 'a3310',
            l: 'ACC-3310 · Inversiones Pehuén',
            short: 'ACC-3310',
            w: 0.12,
            var: 0.8,
            dur: 3.3,
            sqlw: "account_id = 'ACC-3310'",
          },
          {
            k: 'a4471',
            l: 'ACC-4471 · Familia Aliaga',
            short: 'ACC-4471',
            w: 0.11,
            var: 1.5,
            dur: 2.4,
            sqlw: "account_id = 'ACC-4471'",
          },
          {
            k: 'a2905',
            l: 'ACC-2905 · Familia Bravo Contreras',
            short: 'ACC-2905',
            w: 0.09,
            var: 0.9,
            dur: 3.1,
            sqlw: "account_id = 'ACC-2905'",
          },
          {
            k: 'a3721',
            l: 'ACC-3721 · Agrícola Nahuelbuta',
            short: 'ACC-3721',
            w: 0.07,
            var: 0.7,
            dur: 2.7,
            sqlw: "account_id = 'ACC-3721'",
          },
          {
            k: 'a4102',
            l: 'ACC-4102 · Familia Undurraga',
            short: 'ACC-4102',
            w: 0.05,
            var: 1.1,
            dur: 2.5,
            sqlw: "account_id = 'ACC-4102'",
          },
          {
            k: 'aotras',
            l: 'Otras cuentas',
            short: 'Otras cuentas',
            w: 0.21,
            var: 1.0,
            dur: 2.8,
            sqlw: 'account_id not in (las 7 anteriores)',
          },
        ],
      },
      instrumento: {
        l: 'Instrumento',
        sub: 'instrumento',
        rows: [
          {
            k: 'i1',
            l: 'BCU-0300-01-28',
            short: 'BCU-0300-01-28',
            w: 0.13,
            var: 1.4,
            dur: 4.2,
            sqlw: "instrument = 'BCU-0300-01-28'",
          },
          {
            k: 'i2',
            l: 'BTP-0600-03-27',
            short: 'BTP-0600-03-27',
            w: 0.1,
            var: 1.0,
            dur: 3.9,
            sqlw: "instrument = 'BTP-0600-03-27'",
          },
          {
            k: 'i3',
            l: 'Fondo Moneda Renta CLP',
            short: 'Fondo Moneda Renta CLP',
            w: 0.09,
            var: 0.6,
            dur: 0.2,
            sqlw: "instrument = 'Fondo Moneda Renta CLP'",
          },
          {
            k: 'i4',
            l: 'Fondo Deuda Corporativa Chile',
            short: 'Fondo Deuda Corporativa Chile',
            w: 0.08,
            var: 0.7,
            dur: 2.1,
            sqlw: "instrument = 'Fondo Deuda Corporativa Chile'",
          },
          {
            k: 'i5',
            l: 'DPF BTG 360 d',
            short: 'DPF BTG 360 d',
            w: 0.06,
            var: 2.1,
            dur: 0.9,
            sqlw: "instrument = 'DPF BTG 360 d'",
          },
          {
            k: 'i6',
            l: 'BTU-0300-07-29',
            short: 'BTU-0300-07-29',
            w: 0.06,
            var: 1.6,
            dur: 5.6,
            sqlw: "instrument = 'BTU-0300-07-29'",
          },
          {
            k: 'i7',
            l: 'Bono corp. Perú 2031 USD',
            short: 'Bono corp. Perú 2031 USD',
            w: 0.05,
            var: -0.8,
            dur: 5.1,
            sqlw: "instrument = 'Bono corp. Perú 2031 USD'",
          },
          {
            k: 'i8',
            l: 'Otros instrumentos',
            short: 'Otros instrumentos',
            w: 0.43,
            var: 0.9,
            dur: 3.0,
            sqlw: 'instrument not in (los 7 anteriores)',
          },
        ],
      },
    }
  }
  CLI() {
    return [
      ['Familia Rojas', 'ACC-1180'],
      ['Fundación Lirquén', 'ACC-2210'],
      ['Inversiones Pehuén', 'ACC-3310'],
      ['Familia Aliaga', 'ACC-4471'],
      ['Familia Bravo Contreras', 'ACC-2905'],
      ['Agrícola Nahuelbuta', 'ACC-3721'],
      ['Familia Undurraga', 'ACC-4102'],
    ]
  }
  sum(a) {
    return a.reduce(function (x, y) {
      return x + y
    }, 0)
  }
  fmt(n, d) {
    const neg = n < 0 && Number(Math.abs(n).toFixed(d)) !== 0
    const p = Math.abs(n).toFixed(d).split('.')
    const i = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    return (neg ? '−' : '') + (p[1] ? i + ',' + p[1] : i)
  }
  sgn(n, d) {
    const z = Number(Math.abs(n).toFixed(d)) === 0
    return z ? this.fmt(0, d) : (n < 0 ? '−' : '+') + this.fmt(Math.abs(n), d)
  }
  dayN(iso) {
    const p = iso.split('-')
    return Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000
  }
  MN() {
    return ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  }
  dm(iso) {
    const p = iso.split('-')
    return parseInt(p[2], 10) + ' ' + this.MN()[parseInt(p[1], 10) - 1]
  }
  dmy(iso) {
    return this.dm(iso) + ' ' + iso.slice(0, 4)
  }
  ref(S) {
    return S === '2026-08-31'
      ? 'cierre de ago'
      : S.slice(0, 4) === '2026'
        ? this.dm(S)
        : this.dmy(S)
  }
  period() {
    const s = this.state,
      P = {
        sep: ['2026-08-31', '2026-09-21'],
        trim: ['2026-06-30', '2026-09-21'],
        ytd: ['2025-12-31', '2026-09-21'],
        '12m': ['2025-09-21', '2026-09-21'],
        agosto: ['2026-07-31', '2026-08-31'],
      }
    if (s.per === 'propio') {
      let a = s.from || '2025-09-21',
        b = s.to || '2026-09-21'
      if (a > b) {
        const t = a
        a = b
        b = t
      }
      if (a < '2025-09-21') a = '2025-09-21'
      if (a > '2026-09-21') a = '2026-09-21'
      if (b > '2026-09-21') b = '2026-09-21'
      if (b < a) b = a
      return { S: a, E: b }
    }
    const p = P[s.per] || P.sep
    return { S: p[0], E: p[1] }
  }
  calc(rd, cd) {
    const self = this,
      RO = this.RO(),
      C = this.CD()[cd],
      pr = this.period()
    const dE = Math.max(0, this.dayN('2026-09-21') - this.dayN(pr.E)),
      D = Math.max(1, this.dayN(pr.E) - this.dayN(pr.S))
    const sc = function (v, d) {
      return d <= 0 ? 0 : v * Math.pow(d / 21, 0.6)
    }
    const claseM = RO.map(function (r) {
      if (cd === 'custodio') return r.v.slice()
      const t = self.sum(r.v)
      return C.w[r.k].map(function (w) {
        return t * w
      })
    })
    const RF = this.sum(
      claseM.map(function (r) {
        return self.sum(r)
      }),
    )
    let defs, M
    if (rd === 'clase') {
      defs = RO
      M = claseM
    } else {
      defs = this.RD()[rd].rows
      const cs = C.cols.map(function (c, ci) {
        return (
          claseM.reduce(function (a, r) {
            return a + r[ci]
          }, 0) / RF
        )
      })
      M = defs.map(function (r, ri) {
        const u = cs.map(function (x, ci) {
          return x * (1 + (((ri * 7 + ci * 5) % 5) - 2) * 0.06)
        })
        const su = self.sum(u)
        return u.map(function (x) {
          return (RF * r.w * x) / su
        })
      })
    }
    const rows = defs.map(function (r, ri) {
      const v21 = M[ri],
        tot = self.sum(v21)
      const m =
        tot > 0
          ? v21.reduce(function (a, x, ci) {
              return a + x * C.off[ci]
            }, 0) / tot
          : 0
      const cells = v21.map(function (x, ci) {
        if (x <= 0) return { vE: 0, vS: 0, n: 0 }
        const cv = r.var + C.off[ci] - m,
          vE = x / (1 + sc(cv, dE) / 100),
          vS = vE / (1 + sc(cv, D) / 100)
        return { vE: vE, vS: vS, n: Math.max(1, Math.round(vE / 162.2)) }
      })
      return {
        k: r.k,
        l: r.l,
        short: r.short,
        sqlw: r.sqlw,
        dur: r.dur,
        pool: r.pool,
        cells: cells,
        totE: self.sum(
          cells.map(function (c) {
            return c.vE
          }),
        ),
        totS: self.sum(
          cells.map(function (c) {
            return c.vS
          }),
        ),
        pos: self.sum(
          cells.map(function (c) {
            return c.n
          }),
        ),
      }
    })
    const colsE = C.cols.map(function (c, ci) {
      return self.sum(
        rows.map(function (r) {
          return r.cells[ci].vE
        }),
      )
    })
    const colsS = C.cols.map(function (c, ci) {
      return self.sum(
        rows.map(function (r) {
          return r.cells[ci].vS
        }),
      )
    })
    const grandE = self.sum(colsE),
      grandS = self.sum(colsS)
    const aum = 48213.6 / (1 + 0.018 * Math.pow(dE / 21, 0.6))
    return {
      rows: rows,
      cols: C.cols,
      colsE: colsE,
      colsS: colsS,
      grandE: grandE,
      grandS: grandS,
      aum: aum,
      pr: pr,
      C: C,
      pos: this.sum(
        rows.map(function (r) {
          return r.pos
        }),
      ),
    }
  }
  toastObj(msg, k) {
    const self = this
    if (this._tt) clearTimeout(this._tt)
    this._tt = setTimeout(function () {
      self.setState({ toast: '', canUndo: false })
    }, 7000)
    return { toast: msg, canUndo: !!k, undoK: k || '' }
  }
  firstRow(rd) {
    return rd === 'clase' ? 'bonos' : this.RD()[rd].rows[0].k
  }
  recs(row, ci, rd, vE, n) {
    const CLI = this.CLI(),
      RO = this.RO()
    const pool =
      row.pool ||
      [].concat.apply(
        [],
        RO.map(function (r) {
          return r.pool.slice(0, 2)
        }),
      )
    const ws = []
    let w = 1,
      sw = 0
    for (let i = 0; i < n; i++) {
      ws.push(w)
      sw += w
      w *= 0.8
    }
    const cliRow =
      rd === 'cliente' && row.k !== 'otros'
        ? CLI[['rojas', 'lirquen', 'pehuen', 'aliaga', 'bravo'].indexOf(row.k)]
        : rd === 'cuenta' && row.k !== 'aotras'
          ? CLI[['a1180', 'a2210', 'a3310', 'a4471', 'a2905', 'a3721', 'a4102'].indexOf(row.k)]
          : null
    return ws.map(function (x, i) {
      const c = cliRow || CLI[(i * 2 + 1) % CLI.length]
      return {
        inst: rd === 'instrumento' ? row.l + ' · lote ' + (i + 1) : pool[i % pool.length],
        cli: c[0] + ' · ' + c[1],
        val: (vE * x) / sw,
      }
    })
  }
  setRd(k) {
    this.setState({
      rd: k,
      sr: this.firstRow(k),
      sc: this.CD()[this.state.cd].cols[0].k,
      dr: false,
    })
  }
  setCd(k) {
    this.setState({
      cd: k,
      sr: this.firstRow(this.state.rd),
      sc: this.CD()[k].cols[0].k,
      dr: false,
    })
  }
  renderVals() {
    const s = this.state,
      self = this,
      R = this.calc(s.rd, s.cd),
      pr = R.pr,
      usd = s.cur === 'USD'
    const conv = usd ? 1 / 934.18 : 1,
      dec = usd ? 2 : 1,
      unit = usd ? 'M USD' : 'M CLP',
      mode = s.mode
    const H = this.calc('clase', 'custodio'),
      rfPct = (H.grandE / H.aum) * 100,
      btgPct = (H.colsE[0] / H.grandE) * 100
    const when =
      s.per === 'sep' ? 'en septiembre' : s.per === 'agosto' ? 'en agosto' : 'al ' + this.dmy(pr.E)
    const ref = this.ref(pr.S),
      varLbl = pr.S === '2026-08-31' ? 'Var. vs ago' : 'Var. vs ' + ref
    const vp = function (vE, vS) {
      return vS > 0 ? (vE / vS - 1) * 100 : 0
    }
    const isNeg = function (v) {
      return Math.round(v * 10) / 10 < 0 ? 'neg' : ''
    }
    const fv = function (vE, vS) {
      if (mode === 'val') return self.fmt(vE * conv, dec)
      if (mode === 'pct') return self.fmt(R.grandE > 0 ? (vE / R.grandE) * 100 : 0, 1) + ' %'
      return self.sgn(vp(vE, vS), 1) + ' %'
    }
    const fn = function (vE, vS) {
      return mode === 'var' ? isNeg(vp(vE, vS)) : ''
    }
    const ex = s.extra,
      nC = R.cols.length,
      maxTot = Math.max.apply(
        null,
        R.rows.map(function (r) {
          return r.totE
        }),
      )
    const XL = { pos: 'Posiciones', dur: 'Duración, años' }
    const rows = R.rows.map(function (r) {
      const sel = r.k === s.sr
      const cells = r.cells.map(function (c, ci) {
        return {
          txt: fv(c.vE, c.vS),
          neg: fn(c.vE, c.vS),
          cls: sel && s.sc === R.cols[ci].k ? 'cell-sel' : '',
          title: r.short + ' · ' + R.cols[ci].l,
          hasBar: false,
          bw: 0,
          pick: function () {
            self.setState({ sr: r.k, sc: R.cols[ci].k })
          },
        }
      })
      cells.push({
        txt: fv(r.totE, r.totS),
        neg: fn(r.totE, r.totS),
        cls: sel && s.sc === 'total' ? 'cell-sel' : '',
        title: r.short + ' · Total',
        hasBar: mode !== 'var',
        bw: Math.round(maxTot > 0 ? (r.totE / maxTot) * 56 : 0),
        pick: function () {
          self.setState({ sr: r.k, sc: 'total' })
        },
      })
      const v = vp(r.totE, r.totS)
      const rest = [
        { txt: self.fmt(R.grandE > 0 ? (r.totE / R.grandE) * 100 : 0, 1) + ' %', neg: '' },
        { txt: self.sgn(v, 1) + ' %', neg: isNeg(v) },
      ]
      if (ex.indexOf('pos') >= 0) rest.push({ txt: String(r.pos), neg: '' })
      if (ex.indexOf('dur') >= 0) rest.push({ txt: self.fmt(r.dur, 1), neg: '' })
      return {
        l: r.l,
        cls: sel ? 'olap-sel' : '',
        cells: cells,
        rest: rest,
        pickRow: function () {
          self.setState({ sr: r.k, sc: 'total' })
        },
      }
    })
    const heads = R.cols
      .map(function (c) {
        return { l: c.l }
      })
      .concat([{ l: 'Total' }, { l: 'Peso en RF' }, { l: varLbl }])
      .concat(
        ex.map(function (k) {
          return { l: XL[k] }
        }),
      )
    const tv = vp(R.grandE, R.grandS)
    const foot = R.cols
      .map(function (c, ci) {
        return { txt: fv(R.colsE[ci], R.colsS[ci]), neg: fn(R.colsE[ci], R.colsS[ci]) }
      })
      .concat([
        { txt: fv(R.grandE, R.grandS), neg: fn(R.grandE, R.grandS) },
        { txt: '100 %', neg: '' },
        { txt: this.sgn(tv, 1) + ' %', neg: isNeg(tv) },
      ])
    if (ex.indexOf('pos') >= 0) foot.push({ txt: String(R.pos), neg: '' })
    if (ex.indexOf('dur') >= 0)
      foot.push({
        txt: this.fmt(
          this.sum(
            R.rows.map(function (r) {
              return r.dur * r.totE
            }),
          ) / R.grandE,
          1,
        ),
        neg: '',
      })
    // celda seleccionada
    const row =
      R.rows.filter(function (r) {
        return r.k === s.sr
      })[0] || R.rows[0]
    let ci = R.cols
      .map(function (c) {
        return c.k
      })
      .indexOf(s.sc)
    if (ci < 0 && s.sc !== 'total') ci = 0
    const cell = ci >= 0 ? row.cells[ci] : { vE: row.totE, vS: row.totS, n: row.pos }
    const colLbl = ci >= 0 ? R.cols[ci].l : 'Total',
      vr = vp(cell.vE, cell.vS),
      pct = row.totE > 0 ? (cell.vE / row.totE) * 100 : 0
    let comp, compTtl
    if (s.rd === 'clase') {
      let h = 0
      const key = row.k + '|' + colLbl
      for (let i = 0; i < key.length; i++) h += key.charCodeAt(i)
      h = (h % 11) - 5
      if (key === 'bonos|BTG') h = 0
      const w0 = 38 + h,
        w1 = 27 - Math.trunc(h / 2),
        w2 = 19 + (h % 3),
        w3 = 100 - w0 - w1 - w2
      comp = [
        ['Rojas', w0],
        ['Lirquén', w1],
        ['Pehuén', w2],
        ['Otros 9', w3],
      ]
      compTtl = 'Qué la compone, por cliente'
    } else {
      const Hc = this.calc('clase', s.cd),
        cols =
          ci >= 0
            ? Hc.rows.map(function (r) {
                return r.cells[ci].vE
              })
            : Hc.rows.map(function (r) {
                return r.totE
              }),
        tt = this.sum(cols) || 1
      const p = cols.map(function (x) {
        return Math.round((x / tt) * 100)
      })
      comp = [
        ['Bonos Chile', p[0]],
        ['Fondos mutuos', p[1]],
        ['Depósitos a plazo', p[2]],
        ['Otros 2', Math.max(0, 100 - p[0] - p[1] - p[2])],
      ]
      compTtl = 'Qué la compone, por clase'
    }
    const asof = pr.E === '2026-09-21' ? "run_id = '2026-09-21-B'" : "as_of = '" + pr.E + "'"
    const sql =
      'select ' +
      R.C.col +
      ', sum(value_clp)\nfrom snapshot.position\nwhere ' +
      asof +
      "\n  and asset_class = 'RF' and " +
      row.sqlw +
      '\ngroup by ' +
      R.C.col
    const n = cell.n || 0
    const sd = {
      name: row.short + ' · ' + colLbl,
      val: this.fmt(cell.vE * conv, dec),
      valCap:
        unit + ' · ' + this.dmy(pr.E) + (pr.E === '2026-09-21' ? ' · corrida 2026-09-21-B' : ''),
      pct: this.fmt(pct, 1) + ' %',
      pctCap: 'de ' + row.short,
      var: this.sgn(vr, 1) + ' %',
      varNeg: isNeg(vr),
      varCap: 'frente al ' + ref,
      compTtl: compTtl,
      comp: comp.map(function (c, i) {
        return { l: c[0], w: c[1], v: c[1] + ' %', cls: 'f' + i }
      }),
      hasRecs: n > 0,
      recsLbl: 'Ver registros (' + n + (n === 1 ? ' línea)' : ' líneas)'),
      sql: sql,
    }
    let rc = {
      title: '',
      meta: '',
      n: '0',
      valK: '',
      val: '',
      cut: '',
      lines: [],
      hasMore: false,
      moreTxt: '',
      moreVal: '',
    }
    if (s.dr && n > 0) {
      const all = this.recs(row, ci, s.rd, cell.vE, n),
        top = all.slice(0, 10),
        rest = all.slice(10)
      rc = {
        title: sd.name + ': ' + n + (n === 1 ? ' línea' : ' líneas'),
        meta: 'Corte ' + this.dmy(pr.E) + ' · ' + unit + ' · datos de ejemplo',
        n: String(n),
        valK: 'Valor, ' + unit,
        val: sd.val,
        cut: this.dm(pr.E),
        lines: top.map(function (l) {
          return { inst: l.inst, cli: l.cli, val: self.fmt(l.val * conv, dec) }
        }),
        hasMore: rest.length > 0,
        moreTxt: 'y ' + rest.length + (rest.length === 1 ? ' línea más' : ' líneas más'),
        moreVal: this.fmt(
          this.sum(
            rest.map(function (l) {
              return l.val
            }),
          ) * conv,
          dec,
        ),
      }
    }
    const DIMS = [
      ['clase', 'Clase de activo', 'r'],
      ['custodio', 'Custodio', 'c'],
      ['cliente', 'Cliente', 'r'],
      ['cuenta', 'Cuenta', 'r'],
      ['moneda', 'Moneda', 'c'],
      ['perfil', 'Perfil de riesgo', 'c'],
      ['instrumento', 'Instrumento', 'r'],
      ['concil', 'Estado de conciliación', 'c'],
      ['tiempo', 'Tiempo', 't'],
    ]
    const dims = DIMS.map(function (d) {
      const on = d[0] === s.rd || d[0] === s.cd,
        suf = d[0] === s.rd ? 'filas' : d[0] === s.cd ? 'columnas' : ''
      return {
        l: d[1],
        on: String(on),
        hasSuf: on,
        suf: suf,
        isTime: d[2] === 't',
        title:
          d[2] === 'r'
            ? 'Poner ' + d[1] + ' en filas'
            : d[2] === 'c'
              ? 'Poner ' + d[1] + ' en columnas'
              : 'Elegir el período arriba a la derecha',
        pick: function () {
          if (d[2] === 'r') self.setRd(d[0])
          else if (d[2] === 'c') self.setCd(d[0])
          else self.setState({ dtOpen: true })
        },
      }
    })
    const addAll = ['pos', 'dur'],
      addOpts = addAll.filter(function (k) {
        return ex.indexOf(k) < 0
      })
    const rdL = s.rd === 'clase' ? 'Clase de activo' : this.RD()[s.rd].l,
      cdL = R.C.l,
      sub = s.rd === 'clase' ? 'subclase' : this.RD()[s.rd].sub
    const cubeName =
      s.rd === 'clase'
        ? 'Renta fija por ' + cdL.toLowerCase()
        : 'Renta fija por ' + rdL.toLowerCase() + ' y ' + cdL.toLowerCase()
    const plbl = {
      sep: 'Sep a la fecha',
      trim: 'Último trimestre',
      ytd: 'Año a la fecha',
      '12m': 'Últimos 12 meses',
      agosto: 'Agosto',
    }
    return Object.assign(
      {
        headline:
          'La renta fija pesa ' +
          Math.round(rfPct) +
          ' % del total ' +
          when +
          ' y BTG custodia ' +
          Math.round(btgPct) +
          ' % de ella.',
        subline:
          'Punto de vista: corte ' +
          this.dmy(pr.E) +
          ' · ' +
          s.cur +
          ' · ' +
          (pr.E === '2026-09-21' ? 'corrida 2026-09-21-B · ' : '') +
          'variación frente al ' +
          ref +
          ' · cierre publicado de ago para lo histórico · consulta en 0,4 s · datos de ejemplo',
        curLbl: s.cur,
        curAria: 'Moneda: ' + s.cur + '. Cambiar a ' + (usd ? 'CLP' : 'USD'),
        toggleCur: function () {
          self.setState({ cur: usd ? 'CLP' : 'USD' })
        },
        m: {
          val: String(mode === 'val'),
          pct: String(mode === 'pct'),
          var: String(mode === 'var'),
        },
        varBtn: varLbl,
        setVal: function () {
          self.setState({ mode: 'val' })
        },
        setPct: function () {
          self.setState({ mode: 'pct' })
        },
        setVar: function () {
          self.setState({ mode: 'var' })
        },
        savedStr: String(s.saved),
        saveLbl: s.saved ? 'Cubo guardado' : 'Guardar cubo',
        repStr: String(s.rep),
        repLbl: s.rep ? 'Reporte en borrador' : 'Convertir en reporte',
        doSave: function () {
          if (s.saved) return
          self.setState(
            Object.assign(
              { saved: true },
              self.toastObj('Cubo guardado: «' + cubeName + '»', 'save'),
            ),
          )
        },
        doRep: function () {
          if (s.rep) return
          self.setState(
            Object.assign(
              { rep: true },
              self.toastObj(
                'Borrador de reporte creado con las cifras de este cubo · lo encuentras en Reporting',
                'rep',
              ),
            ),
          )
        },
        dims: dims,
        rdLbl: rdL,
        cdLbl: cdL,
        crumb: s.rd === 'clase' ? 'Todas › Renta fija › nivel 2' : 'Todas › Renta fija',
        valTag: 'Valor, ' + unit,
        extraTags: ex.map(function (k) {
          return {
            l: XL[k],
            rm: function () {
              self.setState({
                extra: ex.filter(function (x) {
                  return x !== k
                }),
                mn: false,
              })
            },
          }
        }),
        canAdd: addOpts.length > 0,
        mnOpen: s.mn && addOpts.length > 0,
        mnStr: String(s.mn),
        toggleMn: function () {
          self.setState({ mn: !s.mn })
        },
        addOpts: addOpts.map(function (k) {
          return {
            l: XL[k],
            pick: function () {
              self.setState({ extra: ex.concat([k]), mn: false })
            },
          }
        }),
        gcls: 'og-' + nC + '-' + ex.length,
        rowHead: 'Renta fija › ' + sub,
        heads: heads,
        rows: rows,
        footL: 'Renta fija',
        foot: foot,
        sd: sd,
        clientLbl: s.rd === 'cliente' ? 'Volver a clase de activo' : 'Llevar cliente a filas',
        toggleClient: function () {
          self.setRd(s.rd === 'cliente' ? 'clase' : 'cliente')
        },
        openRecs: function () {
          self.setState({ dr: true, full: false })
        },
        closeRecs: function () {
          self.setState({ dr: false, full: false })
        },
        toggleFull: function () {
          self.setState({ full: !s.full })
        },
        dr: !!s.dr && n > 0,
        fullCls: s.full ? 'full' : '',
        curCode: usd ? 'USD' : 'CLP',
        rc: rc,
        hasToast: !!s.toast,
        toast: s.toast,
        canUndo: s.canUndo,
        undo: function () {
          if (self._tt) clearTimeout(self._tt)
          self.setState(
            s.undoK === 'save'
              ? { saved: false, toast: '', canUndo: false }
              : s.undoK === 'rep'
                ? { rep: false, toast: '', canUndo: false }
                : { toast: '', canUndo: false },
          )
        },
      },
      this.dtVals({
        label: s.per === 'propio' ? this.dm(pr.S) + ' – ' + this.dm(pr.E) : plbl[s.per],
        title: 'Período del cubo',
        note: 'El valor es al cierre del período y la variación es contra su inicio. Datos de ejemplo.',
        custom: true,
        modes: false,
        cal: false,
        min: '2025-09-21',
        max: '2026-09-21',
        presets: [
          { id: 'sep', name: 'Septiembre a la fecha', range: '31 ago – 21 sep' },
          { id: 'trim', name: 'Último trimestre', range: '30 jun – 21 sep' },
          { id: 'ytd', name: 'Año a la fecha', range: '31 dic – 21 sep' },
          { id: '12m', name: 'Últimos 12 meses', range: '21 sep 2025 – 21 sep' },
          { id: 'agosto', name: 'Agosto', range: '31 jul – 31 ago' },
        ],
      }),
    )
  }
}

export default Component
