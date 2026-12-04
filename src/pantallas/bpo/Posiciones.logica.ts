// @ts-nocheck
// Origen: Posiciones.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = {
      lvl: 'port',
      cli: 'all',
      ports: { 'ACC-1180': true },
      acOff: {},
      pq: '',
      aq: '',
      per: 'mes',
      from: '2026-09-01',
      to: '2026-09-21',
      view: 'dia',
      metric: 'val',
      type: 'all',
      ccy: 'all',
      cust: 'all',
      q: '',
      dpg: 0,
      ms: 'unit',
      mdir: 'desc',
      hx: {},
      toast: '',
      toastId: 0,
    }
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

  isBd(n) {
    const w = (n + 4) % 7
    return w > 0 && w < 6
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
  hs(str) {
    let h = 2166136261
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
    return h >>> 0
  }
  fds(n) {
    const M = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
    const p = this.hxIso(n).split('-')
    return +p[2] + ' ' + M[+p[1] - 1]
  }
  dow(n) {
    return ['jue', 'vie', 'sáb', 'dom', 'lun', 'mar', 'mié'][((n % 7) + 7) % 7]
  }
  flash(text) {
    const id = (this.state.toastId || 0) + 1,
      self = this
    this.setState({ toast: text, toastId: id })
    setTimeout(function () {
      if (self.state.toastId === id) self.setState({ toast: '' })
    }, 8000)
  }

  /* ---------- libro de ejemplo: 6 portafolios, 13 cuentas, posiciones diarias desde el 2 ene 2025 ---------- */
  book() {
    if (this._b) return this._b
    const self = this,
      N1 = this.hxDn('2025-01-02'),
      N2 = this.hxDn('2026-09-21')
    const days = []
    for (let n = N1; n <= N2; n++) if (this.isBd(n)) days.push(n)
    const L = days.length,
      di = {}
    days.forEach(function (n, i) {
      di[n] = i
    })
    const G = {
      acc: 'Acción y ETF',
      fm: 'Fondo mutuo',
      fi: 'FIP e inmobiliario',
      rf: 'Renta fija',
      caja: 'Caja',
    }
    const INS = [
      {
        k: 'VTI',
        name: 'Vanguard Total Stock Market ETF',
        grp: 'acc',
        ccy: 'USD',
        end: 298.45,
        vol: 0.01,
        drift: 0.0005,
        dec: 2,
        qd: 0,
      },
      {
        k: 'CHILE',
        name: 'Banco de Chile · acción',
        grp: 'acc',
        ccy: 'CLP',
        end: 134.52,
        vol: 0.012,
        drift: 0.0006,
        dec: 2,
        qd: 0,
      },
      {
        k: 'SQM-B',
        name: 'SQM-B · acción',
        grp: 'acc',
        ccy: 'CLP',
        end: 48310,
        vol: 0.0175,
        drift: -0.0003,
        dec: 2,
        qd: 0,
        cap: 0.028,
      },
      {
        k: 'MONRENTA-I',
        name: 'Fondo Moneda Renta CLP · serie I',
        grp: 'fm',
        ccy: 'CLP',
        end: 1052.7718,
        vol: 0.0007,
        drift: 0.00022,
        dec: 4,
        qd: 4,
      },
      {
        k: 'SMALLCAP-A',
        name: 'Fondo Small Cap Chile · serie A',
        grp: 'fm',
        ccy: 'CLP',
        end: 2118.3047,
        vol: 0.0125,
        drift: 0.0001,
        dec: 4,
        qd: 4,
      },
      {
        k: 'DEUDALAT-B',
        name: 'Fondo Deuda Latam USD · serie B',
        grp: 'fm',
        ccy: 'USD',
        end: 11.2043,
        vol: 0.0031,
        drift: 0.00016,
        dec: 4,
        qd: 4,
      },
      {
        k: 'FIRENTIV-B',
        name: 'Fondo Inmobiliario Rentas IV · serie B',
        grp: 'fi',
        ccy: 'CLP',
        end: 1284.6512,
        vol: 0.001,
        drift: 0.00016,
        dec: 4,
        qd: 4,
      },
      {
        k: 'BCU0300128',
        name: 'Bono BCU-0300-01-28',
        grp: 'rf',
        ccy: 'UF',
        end: 98.412,
        vol: 0.0021,
        drift: 0.00008,
        dec: 4,
        qd: 0,
        f: 0.01,
      },
      {
        k: 'BTP0450330',
        name: 'Bono BTP-0450-03-30',
        grp: 'rf',
        ccy: 'CLP',
        end: 101.227,
        vol: 0.0018,
        drift: 0.00007,
        dec: 4,
        qd: 0,
        f: 1000,
      },
      {
        k: 'DPF-BE-0812',
        name: 'Depósito a plazo Banco Estado 90 d',
        grp: 'rf',
        ccy: 'CLP',
        accr: '2026-08-12',
        dec: 4,
        qd: 0,
      },
      { k: 'CAJA-CLP', name: 'Caja CLP', grp: 'caja', ccy: 'CLP', cash: true, dec: 0, qd: 0 },
      { k: 'CAJA-USD', name: 'Caja USD', grp: 'caja', ccy: 'USD', cash: true, dec: 2, qd: 2 },
    ]
    const byK = {}
    const walk = function (seed, end, vol, drift, cap) {
      const r = self.rng(seed),
        px = new Array(L)
      px[L - 1] = end
      for (let k = L - 1; k >= 1; k--) {
        const u1 = r() || 1e-9,
          u2 = r()
        let z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(6.283185307 * u2)
        z = Math.max(-2.2, Math.min(2.2, z))
        const x = Math.max(-cap, Math.min(cap, drift + vol * z))
        px[k - 1] = px[k] / (1 + x)
      }
      return px
    }
    INS.forEach(function (it, i) {
      it.gn = G[it.grp]
      it.f = it.f || 1
      byK[it.k] = it
      if (it.cash)
        it.px = days.map(function () {
          return 1
        })
      else if (it.accr) {
        const n0 = self.hxDn(it.accr)
        it.px = days.map(function (n) {
          return n < n0 ? null : 1 + ((n - n0) * 0.0063) / 40
        })
      } else it.px = walk(i * 7919 + 31, it.end, it.vol, it.drift, it.cap || 0.026)
    })
    const FX = walk(4242, 934.18, 0.0055, 0.0001, 0.02)
    const UF = days.map(function (n) {
      return 39540.12 * Math.pow(1.035, (n - N2) / 365)
    })
    const PORTS = [
      {
        id: 'ACC-1180',
        firm: 'Pondera',
        name: 'Familia Rojas',
        accts: [
          {
            id: '1180-01',
            cust: 'BTG',
            ccy: 'CLP',
            pos: { 'MONRENTA-I': 1210400, 'FIRENTIV-B': 520000, 'CAJA-CLP': 85000000 },
          },
          {
            id: '1180-02',
            cust: 'Credicorp',
            ccy: 'USD',
            pos: { VTI: 4120, 'DEUDALAT-B': 210000, 'CAJA-USD': 180000 },
          },
          { id: '1180-03', cust: 'MBI', ccy: 'CLP', pos: { CHILE: 2970000 } },
        ],
      },
      {
        id: 'ACC-2210',
        firm: 'Pondera',
        name: 'Fundación Lirquén',
        accts: [
          {
            id: '2210-01',
            cust: 'BTG',
            ccy: 'CLP',
            pos: { 'MONRENTA-I': 486900, 'DPF-BE-0812': 1500000000, 'CAJA-CLP': 140000000 },
          },
          {
            id: '2210-02',
            cust: 'Credicorp',
            ccy: 'CLP',
            pos: { BCU0300128: 30000, BTP0450330: 200 },
          },
        ],
      },
      {
        id: 'ACC-4471',
        firm: 'Pondera',
        name: 'Familia Aliaga',
        accts: [
          {
            id: '4471-01',
            cust: 'BTG',
            ccy: 'CLP',
            pos: { 'MONRENTA-I': 980000, 'CAJA-CLP': 60000000 },
          },
          { id: '4471-02', cust: 'Credicorp', ccy: 'USD', pos: { VTI: 3800, 'CAJA-USD': 95000 } },
        ],
      },
      {
        id: 'ACC-3310',
        firm: 'Ameris',
        name: 'Inversiones Pehuén',
        accts: [
          {
            id: '3310-01',
            cust: 'BTG',
            ccy: 'CLP',
            pos: { 'SMALLCAP-A': 19800, 'MONRENTA-I': 150000, 'SQM-B': 0, 'CAJA-CLP': 42000000 },
          },
          { id: '3310-02', cust: 'MBI', ccy: 'CLP', pos: { 'SQM-B': 4100 } },
        ],
      },
      {
        id: 'ACC-4102',
        firm: 'Ameris',
        name: 'Familia Undurraga',
        accts: [
          { id: '4102-01', cust: 'MBI', ccy: 'CLP', pos: { CHILE: 6400000, 'SQM-B': 0 } },
          { id: '4102-02', cust: 'Credicorp', ccy: 'USD', pos: { VTI: 960 } },
        ],
      },
      {
        id: 'ACC-2905',
        firm: 'Ameris',
        name: 'Familia Bravo Contreras',
        accts: [
          { id: '2905-01', cust: 'Credicorp', ccy: 'USD', pos: { VTI: 90, 'CAJA-USD': 52000 } },
          { id: '2905-02', cust: 'BTG', ccy: 'CLP', pos: { 'FIRENTIV-B': 300000 } },
        ],
      },
    ]
    /* movimientos que cambian cantidades (fecha de operación) */
    const EV = [
      ['2210-01', 'DPF-BE-0812', '2026-08-12', 1500000000],
      ['2210-01', 'CAJA-CLP', '2026-08-12', -1500000000],
      ['2210-02', 'BTP0450330', '2026-09-17', 200],
      ['3310-01', 'SMALLCAP-A', '2026-09-11', 19800],
      ['3310-01', 'CAJA-CLP', '2026-09-11', -42000000],
      ['3310-02', 'SQM-B', '2026-09-16', 4100],
      ['3310-01', 'SQM-B', '2026-09-16', -4100],
      ['4102-01', 'SQM-B', '2026-09-03', -350],
      ['2905-01', 'VTI', '2026-09-07', 90],
      ['2905-01', 'CAJA-USD', '2026-09-07', -26200],
      ['1180-02', 'VTI', '2026-09-18', 120],
      ['1180-02', 'CAJA-USD', '2026-09-18', -35616],
      ['4471-01', 'CAJA-CLP', '2026-09-15', -310000000],
      ['4471-01', 'CAJA-CLP', '2026-08-27', -120000000],
    ].map(function (e) {
      return { a: e[0], k: e[1], i: di[self.hxDn(e[2])], dq: e[3] }
    })
    const fixed = {}
    EV.forEach(function (e) {
      fixed[e.a + '|' + e.k] = 1
    })
    for (let i = 1; i < L; i++) {
      if (
        new Date(days[i] * 86400000).getUTCMonth() !==
        new Date(days[i - 1] * 86400000).getUTCMonth()
      ) {
        EV.push({ a: '1180-01', k: 'MONRENTA-I', i: i, dq: 20000 })
        EV.push({ a: '1180-01', k: 'CAJA-CLP', i: i, dq: -21000000 })
      }
    }
    fixed['1180-01|MONRENTA-I'] = 1
    PORTS.forEach(function (p) {
      p.accts.forEach(function (a) {
        a.port = p
        a.label = a.id + ' · ' + a.cust + ' · ' + a.ccy
        Object.keys(a.pos).forEach(function (k) {
          const it = byK[k]
          if (it.cash || it.accr || fixed[a.id + '|' + k] || !a.pos[k]) return
          const r = self.rng(self.hs(a.id + k))
          for (let e = 0; e < 3; e++) {
            const i = 30 + Math.floor(r() * (L - 60))
            const dq =
              Math.round(a.pos[k] * (r() * 0.1 - 0.04) * Math.pow(10, it.qd)) / Math.pow(10, it.qd)
            if (dq) EV.push({ a: a.id, k: k, i: i, dq: dq })
          }
        })
        a.q = {}
        Object.keys(a.pos).forEach(function (k) {
          const arr = new Array(L),
            evs = EV.filter(function (e) {
              return e.a === a.id && e.k === k
            })
          let q = a.pos[k]
          for (let i = L - 1; i >= 0; i--) {
            arr[i] = Math.max(0, Math.round(q * 1e4) / 1e4)
            evs.forEach(function (e) {
              if (e.i === i) q -= e.dq
            })
          }
          a.q[k] = arr
        })
      })
    })
    const ACCTS = []
    PORTS.forEach(function (p) {
      p.accts.forEach(function (a) {
        ACCTS.push(a)
      })
    })
    this._b = {
      days: days,
      di: di,
      L: L,
      INS: INS,
      byK: byK,
      FX: FX,
      UF: UF,
      PORTS: PORTS,
      ACCTS: ACCTS,
      N1: N1,
      N2: N2,
    }
    return this._b
  }
  /* valor de una posición en un día: en la moneda del instrumento, de la cuenta y en CLP (USD y UF del día) */
  val(B, a, k, i) {
    const it = B.byK[k],
      q = a.q[k][i],
      px = it.px[i]
    if (!q || px == null) return { q: q || 0, px: px, vIns: 0, vAcc: 0, vClp: 0 }
    const vIns = q * px * it.f,
      vClp = vIns * (it.ccy === 'USD' ? B.FX[i] : it.ccy === 'UF' ? B.UF[i] : 1)
    const vAcc = a.ccy === 'USD' ? (it.ccy === 'USD' ? vIns : vClp / B.FX[i]) : vClp
    return { q: q, px: px, vIns: vIns, vAcc: vAcc, vClp: vClp }
  }

  renderVals() {
    const s = this.state,
      self = this,
      B = this.book(),
      lvlP = s.lvl === 'port'
    const N = function (x, d) {
      return self.hxNum(x, d)
    }
    /* rango */
    let lo = this.hxDn(s.from || '2025-01-02'),
      hi = this.hxDn(s.to || '2026-09-21')
    if (lo > hi) {
      const t = lo
      lo = hi
      hi = t
    }
    lo = Math.max(lo, B.N1)
    hi = Math.min(hi, B.N2)
    const idx = []
    for (let i = 0; i < B.L; i++) if (B.days[i] >= lo && B.days[i] <= hi) idx.push(i)
    const iLast = idx.length ? idx[idx.length - 1] : -1,
      iFirst = idx.length ? idx[0] : -1
    /* selección */
    const acOff = s.acOff || {}
    const accts = B.ACCTS.filter(function (a) {
      return (
        !!s.ports[a.port.id] &&
        (s.cli === 'all' || a.port.firm === s.cli) &&
        (lvlP || !acOff[a.id]) &&
        (s.cust === 'all' || a.cust === s.cust)
      )
    })
    const okIns = function (it) {
      return (
        (s.type === 'all' || it.grp === s.type) &&
        (s.ccy === 'all' || it.ccy === s.ccy) &&
        (!s.q || (it.k + ' ' + it.name).toLowerCase().indexOf(s.q.toLowerCase()) >= 0)
      )
    }
    /* líneas: una por instrumento en cada portafolio (consolidado en CLP) o en cada cuenta (en su moneda) */
    const lines = [],
      lmap = {}
    accts.forEach(function (a) {
      Object.keys(a.q).forEach(function (k) {
        const it = B.byK[k]
        if (!okIns(it)) return
        const key = (lvlP ? a.port.id : a.id) + '|' + k
        let ln = lmap[key]
        if (!ln) {
          ln = lmap[key] = {
            key: key,
            unit: lvlP ? a.port.id : a.id,
            unitName: lvlP ? a.port.name : a.label,
            unitSub: lvlP ? a.port.id : a.port.name,
            it: it,
            accts: [],
            ccy: lvlP ? 'CLP' : a.ccy,
          }
          lines.push(ln)
        }
        ln.accts.push(a)
      })
    })
    const cell = function (ln, i) {
      let q = 0,
        vClp = 0,
        vAcc = 0,
        px = ln.it.px[i]
      ln.accts.forEach(function (a) {
        const v = self.val(B, a, ln.it.k, i)
        q += v.q
        vClp += v.vClp
        vAcc += v.vAcc
      })
      return { q: q, px: px, vClp: vClp, vAcc: lvlP ? vClp : vAcc }
    }
    const live = lines.filter(function (ln) {
      return idx.some(function (i) {
        return cell(ln, i).q > 0
      })
    })
    const unitTot = {},
      selTot = {}
    idx.forEach(function (i) {
      selTot[i] = 0
    })
    live.forEach(function (ln) {
      idx.forEach(function (i) {
        const c = cell(ln, i)
        ln['c' + i] = c
        unitTot[ln.unit + '|' + i] = (unitTot[ln.unit + '|' + i] || 0) + c.vClp
        selTot[i] += c.vClp
      })
    })
    const prevQ = function (ln, i) {
      if (i <= 0) return null
      let q = 0
      ln.accts.forEach(function (a) {
        q += a.q[ln.it.k][i - 1] || 0
      })
      return q
    }

    /* encabezado y fichas */
    const units = {}
    live.forEach(function (ln) {
      units[ln.unit] = ln.unitName
    })
    const nU = Object.keys(units).length,
      nAcc = {}
    live.forEach(function (ln) {
      ln.accts.forEach(function (a) {
        if (iLast >= 0 && a.q[ln.it.k][iLast] > 0) nAcc[a.id] = 1
      })
    })
    const nPos =
      iLast < 0
        ? 0
        : live.filter(function (ln) {
            return ln['c' + iLast].q > 0
          }).length
    const totL = iLast < 0 ? 0 : selTot[iLast],
      totF = iFirst < 0 ? 0 : selTot[iFirst]
    const who =
      nU === 1
        ? units[Object.keys(units)[0]]
        : nU + (lvlP ? ' portafolios' : ' cuentas') + ' elegidos'.replace('os', lvlP ? 'os' : 'as')
    const headline = !accts.length
      ? 'Elige al menos ' + (lvlP ? 'un portafolio' : 'una cuenta') + ' para ver sus posiciones.'
      : !idx.length
        ? 'No hay días hábiles en el rango elegido.'
        : who +
          ': ' +
          nPos +
          ' ' +
          (nPos === 1 ? 'posición' : 'posiciones') +
          (lvlP
            ? ' en ' +
              Object.keys(nAcc).length +
              ' ' +
              (Object.keys(nAcc).length === 1 ? 'cuenta' : 'cuentas')
            : '') +
          (nPos === 1 ? ' vale ' : ' valen ') +
          N(totL / 1e6, 1) +
          ' M CLP al ' +
          this.hxFd(B.days[iLast]) +
          '.'
    const tiles = [
      {
        k: 'Valor al ' + (iLast < 0 ? '—' : this.fds(B.days[iLast])),
        v: N(totL / 1e6, 1),
        u: 'M CLP',
        s: 'USD y UF del día · USD ' + (iLast < 0 ? '—' : N(B.FX[iLast], 2)),
      },
      {
        k: 'Cambio en el rango',
        v: totF ? this.hxSg((totL / totF - 1) * 100, 1) : '—',
        u: '%',
        s: 'incluye aportes, retiros y compras: no es rentabilidad',
      },
      {
        k: 'Posiciones',
        v: String(nPos),
        u: '',
        s:
          'en ' +
          Object.keys(nAcc).length +
          ' ' +
          (Object.keys(nAcc).length === 1 ? 'cuenta' : 'cuentas') +
          ' · ' +
          live.length +
          ' en el rango',
      },
      {
        k: 'Días hábiles',
        v: N(idx.length, 0),
        u: '',
        s: idx.length ? this.hxFd(B.days[iFirst]) + ' al ' + this.hxFd(B.days[iLast]) : '—',
      },
    ]

    /* gráfico: valor total de la selección, día a día */
    const ch = { path: '', area: '', grid: [], x0: '', x1: '', xm: '', has: idx.length > 1 }
    if (idx.length > 1) {
      const vs = idx.map(function (i) {
        return selTot[i] / 1e6
      })
      let mn = Math.min.apply(null, vs),
        mx = Math.max.apply(null, vs)
      if (mx - mn < Math.abs(mx) * 0.004) {
        mn -= Math.abs(mx) * 0.004 + 0.1
        mx += Math.abs(mx) * 0.004 + 0.1
      } else {
        const pd = (mx - mn) * 0.12
        mn -= pd
        mx += pd
      }
      const X0 = 64,
        X1 = 1180,
        Y0 = 12,
        Y1 = 150,
        X = function (j) {
          return X0 + (j / (idx.length - 1)) * (X1 - X0)
        },
        Y = function (v) {
          return Y1 - ((v - mn) / (mx - mn)) * (Y1 - Y0)
        }
      ch.path = vs
        .map(function (v, j) {
          return (j ? 'L' : 'M') + X(j).toFixed(1) + ' ' + Y(v).toFixed(1)
        })
        .join(' ')
      ch.area = ch.path + ' L' + X1 + ' ' + Y1 + ' L' + X0 + ' ' + Y1 + ' Z'
      ch.grid = [0, 0.5, 1].map(function (f) {
        const v = mn + (mx - mn) * (0.1 + f * 0.8)
        return { y: Y(v).toFixed(1), pct: ((Y(v) / 172) * 100).toFixed(2), l: N(v, 1) }
      })
      ch.x0 = this.hxFd(B.days[iFirst])
      ch.x1 = this.hxFd(B.days[iLast])
      ch.xm = this.hxFd(B.days[idx[Math.floor(idx.length / 2)]])
    }

    /* día a día: posiciones × días (del más nuevo al más antiguo, 10 días por página) */
    const MET = {
      val: 'Valor M CLP',
      acc: 'Valor en moneda de la cuenta',
      qty: 'Cantidad',
      px: 'Precio',
      w: 'Peso',
    }
    const met = !lvlP || s.metric !== 'acc' ? s.metric : 'val'
    const fmt = function (ln, c) {
      if (!c || !c.q) return { t: '—', cls: 'mut' }
      if (met === 'val') return { t: N(c.vClp / 1e6, 1) }
      if (met === 'acc') return { t: ln.ccy === 'USD' ? N(c.vAcc / 1e3, 1) : N(c.vAcc / 1e6, 1) }
      if (met === 'qty') return { t: N(c.q, ln.it.qd) }
      if (met === 'px') return { t: c.px == null ? '—' : N(c.px, ln.it.dec) }
      return { t: N((c.vClp / (unitTot[ln.unit + '|' + c.i] || 1)) * 100, 1) + ' %' }
    }
    const DPP = 10,
      desc = idx.slice().reverse(),
      dPages = Math.max(1, Math.ceil(desc.length / DPP)),
      dpg = Math.min(s.dpg || 0, dPages - 1),
      pageIdx = desc.slice(dpg * DPP, dpg * DPP + DPP)
    const sortKey = s.ms,
      sg = s.mdir === 'desc' ? -1 : 1
    const sorted = live.slice().sort(function (x, y) {
      if (sortKey === 'name')
        return x.it.k.localeCompare(y.it.k, 'es') * sg || x.unitName.localeCompare(y.unitName, 'es')
      if (sortKey === 'unit') {
        const u = x.unitName.localeCompare(y.unitName, 'es')
        if (u) return u
        const a = iLast < 0 ? 0 : x['c' + iLast].vClp,
          b = iLast < 0 ? 0 : y['c' + iLast].vClp
        return b - a
      }
      const i = +sortKey.slice(2),
        a = x['c' + i] ? x['c' + i].vClp : 0,
        b = y['c' + i] ? y['c' + i].vClp : 0
      return (a - b) * sg
    })
    const mxCols = [
      {
        label: 'Posición',
        sub: lvlP ? 'consolidada en CLP' : 'en la moneda de la cuenta',
        cls: 'hx-c w4 stk',
        aria: sortKey === 'name' ? (s.mdir === 'desc' ? 'descending' : 'ascending') : 'none',
        ar: sortKey === 'name' ? (s.mdir === 'desc' ? '↓' : '↑') : '',
        sort: function () {
          self.setState({
            ms: 'name',
            mdir: sortKey === 'name' && s.mdir === 'asc' ? 'desc' : 'asc',
          })
        },
      },
      {
        label: lvlP ? 'Portafolio' : 'Cuenta',
        sub: lvlP ? 'cuentas que suma' : 'custodio · moneda',
        cls: 'hx-c w3',
        aria: sortKey === 'unit' ? 'ascending' : 'none',
        ar: sortKey === 'unit' ? '↑' : '',
        sort: function () {
          self.setState({ ms: 'unit', mdir: 'asc' })
        },
      },
    ].concat(
      pageIdx.map(function (i) {
        const on = sortKey === 'd:' + i
        return {
          label: self.fds(B.days[i]),
          sub: self.dow(B.days[i]) + (i === iLast ? ' · último' : ''),
          cls: 'hx-c wd n',
          aria: on ? (s.mdir === 'desc' ? 'descending' : 'ascending') : 'none',
          ar: on ? (s.mdir === 'desc' ? '↓' : '↑') : '',
          sort: function () {
            self.setState({ ms: 'd:' + i, mdir: on && s.mdir === 'desc' ? 'asc' : 'desc' })
          },
        }
      }),
    )
    const mxRows = sorted.map(function (ln) {
      const cs = pageIdx.map(function (i) {
        const c = Object.assign({ i: i }, ln['c' + i]),
          f = fmt(ln, c),
          pq = prevQ(ln, i),
          chg = c.q > 0 && pq != null && Math.abs(c.q - pq) > 1e-6
        const dq = chg ? c.q - pq : 0
        return {
          t: f.t,
          cls: 'hx-c wd n' + (f.cls ? ' ' + f.cls : '') + (chg ? ' chg' : ''),
          tip: chg ? 'La cantidad cambió ' + self.hxSg(dq, ln.it.qd) + ' ese día' : '',
        }
      })
      return {
        pos: ln.it.k,
        posSub: ln.it.name + ' · ' + ln.it.ccy,
        unit: ln.unitName,
        unitSub: lvlP
          ? ln.accts.length +
            ' ' +
            (ln.accts.length === 1 ? 'cuenta' : 'cuentas') +
            ' · ' +
            ln.accts
              .map(function (a) {
                return a.cust
              })
              .join(', ')
          : ln.unitSub,
        cs: cs,
      }
    })
    const totRow = pageIdx.map(function (i) {
      let t = '—'
      if (met === 'val') t = N(selTot[i] / 1e6, 1)
      else if (met === 'w') t = nU === 1 ? '100,0 %' : '—'
      return { t: t, cls: 'hx-c wd n b' }
    })
    const matrix = {
      cols: mxCols,
      rows: mxRows,
      tot: totRow,
      hasTot: met === 'val' || (met === 'w' && nU === 1),
      empty: mxRows.length === 0,
      pgTxt: desc.length
        ? this.hxFd(B.days[pageIdx[0]]) +
          ' al ' +
          this.hxFd(B.days[pageIdx[pageIdx.length - 1]]) +
          ' · días ' +
          (dpg * DPP + 1) +
          '–' +
          (dpg * DPP + pageIdx.length) +
          ' de ' +
          desc.length
        : 'sin días',
      noNew: dpg <= 0,
      noOld: dpg >= dPages - 1,
      newer: function () {
        self.setState({ dpg: dpg - 1 })
      },
      older: function () {
        self.setState({ dpg: dpg + 1 })
      },
      newest: function () {
        self.setState({ dpg: 0 })
      },
      oldest: function () {
        self.setState({ dpg: dPages - 1 })
      },
      unitNote:
        met === 'acc'
          ? 'Cuentas en CLP en M CLP; cuentas en USD en miles de USD.'
          : met === 'w'
            ? 'Peso de cada posición dentro de su ' + (lvlP ? 'portafolio' : 'cuenta') + ' ese día.'
            : met === 'val'
              ? 'Valor de cierre en M CLP con el USD y la UF del día.'
              : met === 'qty'
                ? 'Cuotas, acciones o nominal al cierre del día.'
                : 'Precio de cierre usado en la valorización.',
    }
    const metrics = ['val']
      .concat(lvlP ? [] : ['acc'])
      .concat(['qty', 'px', 'w'])
      .map(function (k) {
        return {
          n: MET[k],
          on: String(met === k),
          pick: function () {
            self.setState({ metric: k })
          },
        }
      })

    /* detalle: una fila por posición y día, con el motor del histórico (filtros de arriba ya aplicados) */
    let ht = this.hxStub()
    if (s.view === 'det') {
      const recs = []
      live.forEach(function (ln, li) {
        idx.forEach(function (i) {
          const c = ln['c' + i]
          if (!c || !c.q) return
          const pq = prevQ(ln, i)
          recs.push({
            dn: B.days[i],
            ord: li,
            unit: ln.unitName,
            unitSub: lvlP
              ? ln.accts.length + ' ' + (ln.accts.length === 1 ? 'cuenta' : 'cuentas')
              : ln.unitSub,
            nemo: ln.it.k,
            name: ln.it.name,
            gn: ln.it.gn,
            ccy: ln.it.ccy,
            q: c.q,
            qd: ln.it.qd,
            dq: pq == null ? null : c.q - pq,
            px: c.px,
            dec: ln.it.dec,
            vAcc: c.vAcc,
            accCcy: ln.ccy,
            vClp: c.vClp,
            w: c.vClp / (unitTot[ln.unit + '|' + i] || 1),
          })
        })
      })
      const uniq = function (k) {
        const m = {}
        recs.forEach(function (r) {
          m[r[k]] = 1
        })
        return Object.keys(m)
          .sort(function (a, b) {
            return a.localeCompare(b, 'es')
          })
          .map(function (x) {
            return [x, x]
          })
      }
      ht = this.hxTable({
        recs: recs,
        noDates: true,
        noQ: true,
        unit: ['fila', 'filas'],
        title: '',
        sub: '',
        sels: [
          { k: 'unit', label: lvlP ? 'Portafolio' : 'Cuenta', opts: uniq('unit') },
          { k: 'nemo', label: 'Instrumento', opts: uniq('nemo') },
          { k: 'gn', label: 'Tipo', opts: uniq('gn') },
        ],
        cols: [
          {
            k: 'dn',
            label: 'Fecha',
            num: true,
            w: 'w2',
            cell: function (r) {
              return { t: self.hxFd(r.dn) }
            },
          },
          {
            k: 'unit',
            label: lvlP ? 'Portafolio' : 'Cuenta',
            w: 'w4',
            cell: function (r) {
              return { t: r.unit, s: r.unitSub, cls: 'b' }
            },
          },
          {
            k: 'nemo',
            label: 'Instrumento',
            w: 'w4',
            cell: function (r) {
              return { t: r.nemo, s: r.name }
            },
          },
          {
            k: 'gn',
            label: 'Tipo',
            w: 'w2',
            cell: function (r) {
              return { t: r.gn }
            },
          },
          {
            k: 'ccy',
            label: 'Moneda',
            w: 'w1',
            cell: function (r) {
              return { t: r.ccy }
            },
          },
          {
            k: 'q',
            label: 'Cantidad',
            num: true,
            w: 'w2',
            cell: function (r) {
              return { t: N(r.q, r.qd) }
            },
          },
          {
            k: 'dq',
            label: 'Cambio vs día anterior',
            num: true,
            w: 'w2',
            cell: function (r) {
              return {
                t: r.dq ? self.hxSg(r.dq, r.qd) : '—',
                cls: r.dq ? (r.dq < 0 ? 'neg' : 'b') : 'mut',
              }
            },
          },
          {
            k: 'px',
            label: 'Precio',
            num: true,
            w: 'w2',
            cell: function (r) {
              return { t: N(r.px, r.dec) }
            },
          },
          {
            k: 'vAcc',
            label: 'Valor en la cuenta',
            num: true,
            w: 'w2',
            cell: function (r) {
              return {
                t: N(r.accCcy === 'USD' ? r.vAcc : r.vAcc / 1e6, r.accCcy === 'USD' ? 0 : 1),
                s: r.accCcy === 'USD' ? 'USD' : 'M CLP',
              }
            },
          },
          {
            k: 'vClp',
            label: 'Valor M CLP',
            num: true,
            w: 'w2',
            cell: function (r) {
              return { t: N(r.vClp / 1e6, 1), cls: 'b' }
            },
          },
          {
            k: 'w',
            label: 'Peso',
            num: true,
            w: 'w1',
            cell: function (r) {
              return { t: N(r.w * 100, 1) + ' %' }
            },
          },
        ],
      })
    }

    /* filtros */
    /* filtro de portafolios (uno o más) y, por cuenta, de cuentas dentro de esos portafolios */
    const rs = { dpg: 0, hx: Object.assign({}, s.hx, { page: 1 }) }
    const PS = B.PORTS.filter(function (p) {
      return s.cli === 'all' || p.firm === s.cli
    })
    const firms = ['all', 'Ameris', 'Pondera'].map(function (c) {
      return { v: c, n: c === 'all' ? 'Todos los clientes' : c, sel: (s.cli || 'all') === c }
    })
    const onFirm = function (e) {
      const c = e.target.value,
        o = {}
      B.PORTS.forEach(function (p) {
        if (c === 'all' ? s.ports[p.id] : p.firm === c) o[p.id] = true
      })
      self.setState(Object.assign({ cli: c, ports: o, acOff: {} }, rs))
    }
    const nP = PS.filter(function (p) {
      return s.ports[p.id]
    })
    const pq = (s.pq || '').toLowerCase(),
      aq = (s.aq || '').toLowerCase()
    const pf = {
      sum: !nP.length
        ? 'Ningún portafolio'
        : nP.length === PS.length
          ? 'Todos los portafolios · ' + nP.length
          : nP.length === 1
            ? nP[0].name
            : nP[0].name + ' y ' + (nP.length - 1) + ' más',
      q: s.pq || '',
      onQ: function (e) {
        self.setState({ pq: e.target.value })
      },
      opts: PS.filter(function (p) {
        return !pq || (p.name + ' ' + p.id).toLowerCase().indexOf(pq) >= 0
      }).map(function (p) {
        return {
          n: p.name,
          s: p.id + ' · ' + p.accts.length + ' cuentas · cliente ' + p.firm,
          on: String(!!s.ports[p.id]),
          pick: function () {
            const o = Object.assign({}, s.ports)
            if (o[p.id]) delete o[p.id]
            else o[p.id] = true
            self.setState(Object.assign({ ports: o }, rs))
          },
        }
      }),
      all: function () {
        const o = {}
        PS.forEach(function (p) {
          o[p.id] = true
        })
        self.setState(Object.assign({ ports: o }, rs))
      },
      none: function () {
        self.setState(Object.assign({ ports: {} }, rs))
      },
      tags: nP.map(function (p) {
        return {
          n: p.name,
          rm: function () {
            const o = Object.assign({}, s.ports)
            delete o[p.id]
            self.setState(Object.assign({ ports: o }, rs))
          },
        }
      }),
    }
    pf.empty = !pf.opts.length
    const inP = B.ACCTS.filter(function (a) {
        return s.ports[a.port.id] && (s.cli === 'all' || a.port.firm === s.cli)
      }),
      onA = inP.filter(function (a) {
        return !acOff[a.id]
      })
    const ac = {
      sum: !inP.length
        ? 'Sin portafolios elegidos'
        : onA.length === inP.length
          ? 'Todas las cuentas · ' + inP.length
          : onA.length
            ? onA.length + ' de ' + inP.length + ' cuentas'
            : 'Ninguna cuenta',
      q: s.aq || '',
      onQ: function (e) {
        self.setState({ aq: e.target.value })
      },
      opts: inP
        .filter(function (a) {
          return !aq || (a.label + ' ' + a.port.name).toLowerCase().indexOf(aq) >= 0
        })
        .map(function (a) {
          return {
            n: a.label,
            s: a.port.name,
            on: String(!acOff[a.id]),
            pick: function () {
              const o = Object.assign({}, acOff)
              if (o[a.id]) delete o[a.id]
              else o[a.id] = true
              self.setState(Object.assign({ acOff: o }, rs))
            },
          }
        }),
      all: function () {
        self.setState(Object.assign({ acOff: {} }, rs))
      },
      none: function () {
        const o = {}
        inP.forEach(function (a) {
          o[a.id] = true
        })
        self.setState(Object.assign({ acOff: o }, rs))
      },
    }
    ac.empty = !inP.length
    const PER = [
      ['d10', '10 días', '2026-09-08'],
      ['mes', 'Mes en curso', '2026-09-01'],
      ['m3', '3 meses', '2026-06-22'],
      ['ytd', 'Año 2026', '2026-01-02'],
      ['all', 'Todo', '2025-01-02'],
    ]
    const pers = PER.map(function (p) {
      return {
        n: p[1],
        on: String(s.per === p[0]),
        pick: function () {
          self.setState({
            per: p[0],
            from: p[2],
            to: '2026-09-21',
            dpg: 0,
            hx: Object.assign({}, s.hx, { page: 1 }),
          })
        },
      }
    })
    const opt = function (cur, list) {
      return list.map(function (o) {
        return { v: o[0], n: o[1], sel: cur === o[0] }
      })
    }
    const custs = {}
    B.ACCTS.forEach(function (a) {
      custs[a.cust] = 1
    })
    const exp = function () {
      const n = s.view === 'det' ? ht.n : mxRows.length * idx.length
      self.flash(
        'Exportación lista · ' +
          N(n, 0) +
          ' filas · ' +
          (idx.length ? self.hxFd(B.days[iFirst]) + ' al ' + self.hxFd(B.days[iLast]) : '') +
          ' · del más nuevo al más antiguo · datos de ejemplo',
      )
    }
    return {
      headline: headline,
      meta:
        (lvlP
          ? 'Por portafolio: cada instrumento sumado entre sus cuentas y consolidado en CLP'
          : 'Por cuenta: cada cuenta con su custodio y su propia moneda') +
        ' · cierre de cada día hábil · del más nuevo al más antiguo · datos de ejemplo con corte al 21 sep 2026',
      lv: { p: String(lvlP), c: String(!lvlP) },
      goPort: function () {
        self.setState({
          lvl: 'port',
          metric: s.metric === 'acc' ? 'val' : s.metric,
          dpg: 0,
          hx: {},
        })
      },
      goCta: function () {
        self.setState({ lvl: 'cta', dpg: 0, hx: {} })
      },
      pf: pf,
      ac: ac,
      isCta: !lvlP,
      firms: firms,
      onFirm: onFirm,
      pers: pers,
      from: s.from,
      to: s.to,
      onFrom: function (e) {
        self.setState({ from: e.target.value || '2025-01-02', per: 'propio', dpg: 0 })
      },
      onTo: function (e) {
        self.setState({ to: e.target.value || '2026-09-21', per: 'propio', dpg: 0 })
      },
      types: opt(s.type, [
        ['all', 'Todos'],
        ['acc', 'Acción y ETF'],
        ['fm', 'Fondo mutuo'],
        ['fi', 'FIP e inmobiliario'],
        ['rf', 'Renta fija'],
        ['caja', 'Caja'],
      ]),
      onType: function (e) {
        self.setState({ type: e.target.value, dpg: 0 })
      },
      ccys: opt(s.ccy, [
        ['all', 'Todas'],
        ['CLP', 'CLP'],
        ['USD', 'USD'],
        ['UF', 'UF'],
      ]),
      onCcy: function (e) {
        self.setState({ ccy: e.target.value })
      },
      custs: opt(
        s.cust,
        [['all', 'Todos']].concat(
          Object.keys(custs)
            .sort()
            .map(function (c) {
              return [c, c]
            }),
        ),
      ),
      onCust: function (e) {
        self.setState({ cust: e.target.value })
      },
      q: s.q,
      onQ: function (e) {
        self.setState({ q: e.target.value })
      },
      hasClear: s.type !== 'all' || s.ccy !== 'all' || s.cust !== 'all' || !!s.q,
      clear: function () {
        self.setState({ type: 'all', ccy: 'all', cust: 'all', q: '', hx: {} })
      },
      tiles: tiles,
      ch: ch,
      chTitle: 'Valor total de la selección, en M CLP',
      vw: { d: String(s.view === 'dia'), t: String(s.view === 'det') },
      goDia: function () {
        self.setState({ view: 'dia' })
      },
      goDet: function () {
        self.setState({ view: 'det' })
      },
      isDia: s.view === 'dia',
      isDet: s.view === 'det',
      metrics: metrics,
      mx: matrix,
      ht: ht,
      exp: exp,
      hasToast: !!s.toast,
      toast: s.toast,
    }
  }
}

export default Component
