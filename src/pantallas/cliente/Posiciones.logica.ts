// @ts-nocheck
// Origen: Posiciones.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = {
      fb: { scope: 'f:rojas', per: 'ytd', cur: 'clp', cls: 'all', cust: 'all' },
      fbOpen: null,
      fbQ: '',
      view: 'corte',
      grp: 'clase',
      cols: 'res',
      metric: 'v',
      q: '',
      open: null,
      toast: '',
    }
  }
  /* ===== vx · formato, filtro único y motor de datos de ejemplo (compartido por las pantallas nuevas) ===== */
  vxN(x, d) {
    d = d == null ? 1 : d
    const r = Math.abs(x).toFixed(d)
    const neg = x < 0 && Number(r) !== 0
    const s = r.split('.')
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    return (neg ? '−' : '') + s.join(',')
  }
  vxS(x, d) {
    const t = this.vxN(x, d)
    return t.charAt(0) === '−' || /^[0,.]+$/.test(t) ? t : '+' + t
  }
  vxP(x, d) {
    return this.vxS(x, d == null ? 2 : d) + ' %'
  }
  vxCum(a) {
    return (
      (a.reduce(function (v, x) {
        return v * (1 + x / 100)
      }, 1) -
        1) *
      100
    )
  }
  vxCurs() {
    return {
      clp: { f: 1, u: 'M CLP', d: 1, name: 'CLP' },
      usd: { f: 1 / 934.18, u: 'M USD', d: 2, name: 'USD' },
      uf: { f: 1 / 39.4, u: 'miles de UF', d: 1, name: 'UF' },
    }
  }
  vxPers() {
    return {
      mes: { a: 8, b: 9, name: 'Septiembre 2026', short: 'sep 2026', sub: '1 al 21 sep', days: 21 },
      q3: {
        a: 6,
        b: 9,
        name: 'Tercer trimestre 2026',
        short: '3T 2026',
        sub: '1 jul al 21 sep',
        days: 83,
      },
      ytd: { a: 0, b: 9, name: '2026 al 21 sep', short: '2026', sub: '1 ene al 21 sep', days: 264 },
    }
  }
  fbBuild(defs) {
    const self = this,
      s = this.state
    return defs.map(function (d) {
      const open = s.fbOpen === d.id
      const q = open && d.search ? (s.fbQ || '').toLowerCase() : ''
      const cur = s.fb[d.id]
      let curName = ''
      const groups = d.groups
        .map(function (g) {
          return {
            label: g.label,
            items: g.items
              .filter(function (o) {
                if (o.id === cur) curName = o.short || o.name
                return !q || (o.name + ' ' + (o.sub || '')).toLowerCase().indexOf(q) >= 0
              })
              .map(function (o) {
                return {
                  name: o.name,
                  sub: o.sub || '',
                  meta: o.meta || '',
                  lvl: o.lvl || '',
                  onStr: String(o.id === cur),
                  pick: function () {
                    const fb = Object.assign({}, self.state.fb)
                    fb[d.id] = o.id
                    self.setState(Object.assign({ fb: fb, fbOpen: null, fbQ: '' }, d.reset || {}))
                  },
                }
              }),
          }
        })
        .filter(function (g) {
          return g.items.length > 0
        })
      return {
        label: d.label,
        value: curName,
        open: open,
        openStr: String(open),
        search: !!d.search,
        empty: groups.length === 0,
        groups: groups,
        toggle: function () {
          self.setState({ fbOpen: open ? null : d.id, fbQ: '' })
        },
      }
    })
  }
  fbCommon() {
    const self = this
    return {
      fbQ: this.state.fbQ || '',
      fbOnQ: function (e) {
        self.setState({ fbQ: e.target.value })
      },
      fbClose: function () {
        self.setState({ fbOpen: null, fbQ: '' })
      },
    }
  }
  fbOpts(o) {
    return Object.keys(o).map(function (k) {
      return { id: k, name: o[k].name, sub: o[k].sub || '' }
    })
  }
  vxData() {
    if (this._vx) return this._vx
    const self = this
    const PR = {
      c: {
        name: 'Conservador',
        w: [68, 14, 8, 10],
        b: [0.4, 0.3, 0.5, 0.1, 0.4, 0.4, 0.3, 0.4, 0.3],
        bps: 45,
        band: [
          [55, 80],
          [5, 20],
          [0, 10],
          [2, 15],
        ],
      },
      m: {
        name: 'Moderado',
        w: [50, 32, 12, 6],
        b: [0.9, 0.8, 1.0, -0.8, 1.1, 0.9, 0.9, 1.0, 0.82],
        bps: 62,
        band: [
          [35, 60],
          [20, 40],
          [5, 15],
          [2, 10],
        ],
      },
      a: {
        name: 'Agresivo',
        w: [30, 50, 15, 5],
        b: [1.8, -1.2, 2.0, -1.4, 1.9, 1.0, 0.6, 1.4, 0.9],
        bps: 78,
        band: [
          [15, 40],
          [40, 65],
          [5, 20],
          [1, 10],
        ],
      },
    }
    const OFF = [0.1, -0.05, 0.2, -0.1, 0.15, 0.05, -0.15, 0.1, 0.0]
    /* id, nombre, cuenta, perfil, patrimonio M CLP, banquero, aportes 2026, retiros 2026, flujo neto sep, carteras, retornos mensuales, pesos, estado del cierre, meses como cliente en 2026 */
    const raw = [
      [
        'rojas',
        'Familia Rojas',
        'ACC-1180',
        'm',
        9519.4,
        'ce',
        320,
        85,
        120,
        5,
        [1.3, 0.6, 1.6, -0.9, 2.0, 1.2, 0.5, 0.67, 0.9],
        [48, 30, 16, 6],
        'stale',
        1,
      ],
      [
        'lirquen',
        'Fundación Lirquén',
        'ACC-2210',
        'c',
        7102.8,
        'tv',
        40,
        120,
        0,
        9,
        [0.5, 0.4, 0.7, 0.2, 0.6, 0.5, 0.4, 0.5, 0.3],
        null,
        'err',
        1,
      ],
      [
        'aliaga',
        'Familia Aliaga',
        'ACC-4471',
        'a',
        6480.2,
        'is',
        150,
        371.2,
        -310,
        6,
        [2.1, -1.8, 2.4, -2.6, 1.2, 0.4, -1.1, 0.9, 0.6],
        null,
        'wait',
        1,
      ],
      [
        'pehuen',
        'Inversiones Pehuén',
        'ACC-3310',
        'm',
        5214.0,
        'pr',
        245,
        60,
        45,
        4,
        null,
        null,
        'resp',
        1,
      ],
      [
        'bravo',
        'Familia Bravo Contreras',
        'ACC-2850',
        'm',
        3890.6,
        'ce',
        90,
        40,
        0,
        3,
        null,
        null,
        'stale',
        1,
      ],
      [
        'nahuel',
        'Agrícola Nahuelbuta',
        'ACC-3720',
        'c',
        3412.3,
        'tv',
        260,
        35,
        200,
        2,
        null,
        null,
        'proc',
        1,
      ],
      [
        'undurraga',
        'Familia Undurraga',
        'ACC-5120',
        'a',
        2980.0,
        'is',
        680,
        30,
        500,
        3,
        [2.3, -0.9, 2.6, -1.2, 2.2, 1.4, 1.0, 1.6, 1.3],
        [17, 71, 9, 3],
        'proc',
        1,
      ],
      ['montt', 'Familia Montt', 'ACC-6040', 'm', 2641.5, 'ce', 0, 20, 0, 2, null, null, 'ok', 1],
      [
        'lagos',
        'Sucesión Lagos',
        'ACC-6410',
        'c',
        1985.0,
        'tv',
        0,
        65,
        -25,
        2,
        null,
        null,
        'ok',
        1,
      ],
      [
        'rioclaro',
        'Fundación Río Claro',
        'ACC-7030',
        'c',
        1720.0,
        'tv',
        30,
        0,
        0,
        2,
        null,
        null,
        'ok',
        1,
      ],
      [
        'echeverria',
        'Familia Echeverría',
        'ACC-7550',
        'm',
        1900.0,
        'ce',
        1900,
        0,
        1900,
        1,
        null,
        null,
        'pend',
        0.07,
      ],
      [
        'cuncumen',
        'Inmobiliaria Cuncumén',
        'ACC-8120',
        'a',
        1367.8,
        'is',
        0,
        0,
        0,
        1,
        null,
        null,
        'pend',
        1,
      ],
    ]
    const SH = [40, 22, 14, 9, 6, 4, 2.5, 1.5, 1]
    const CU = [
      'BTG Pactual',
      'Credicorp Capital',
      'MBI',
      'BTG Pactual',
      'Credicorp Capital',
      'BTG Pactual',
      'MBI',
      'Credicorp Capital',
      'BTG Pactual',
    ]
    const CN = [
      'Cartera principal',
      'Renta fija local',
      'Internacional USD',
      'Alternativos',
      'Caja disponible',
      'Sociedad de inversión',
      'APV',
      'Fondo de reserva',
      'Donaciones',
    ]
    const TL = [
      [0, 0, 0, 0],
      [26, -20, -4, -2],
      [-22, 28, -4, -2],
      [-28, -18, 48, -2],
      [-40, -26, -8, 74],
      [4, -2, -2, 0],
      [-6, 8, -2, 0],
      [18, -12, -4, -2],
      [10, -8, -2, 0],
    ]
    const norm = function (w) {
      const c = w.map(function (x) {
        return Math.max(0, x)
      })
      const t = c.reduce(function (a, b) {
        return a + b
      }, 0)
      return c.map(function (x) {
        return (x / t) * 100
      })
    }
    const E = {}
    const fams = []
    raw.forEach(function (r, ix) {
      const p = PR[r[3]]
      const m =
        r[10] ||
        p.b.map(function (x, i) {
          return +(x + OFF[(i + ix * 2) % 9]).toFixed(2)
        })
      const f = {
        key: 'f:' + r[0],
        id: r[0],
        name: r[1],
        acc: r[2],
        level: 'familia',
        prof: r[3],
        profName: p.name,
        aum: r[4],
        banker: r[5],
        ap: r[6],
        re: r[7],
        sep: r[8],
        m: m,
        b: p.b,
        w: norm(
          r[11] ||
            p.w.map(function (x, i) {
              return x + [1, -2, 1.5, -0.5][i] * ((ix % 3) - 1)
            }),
        ),
        bw: p.w,
        band: p.band,
        bps: p.bps,
        close: r[12],
        ten: r[13],
        children: [],
        parent: 'firma',
      }
      f.sub =
        r[2] + ' · ' + r[9] + (r[9] === 1 ? ' cartera' : ' carteras') + ' · ' + p.name.toLowerCase()
      const sh = SH.slice(0, r[9])
      const st = sh.reduce(function (a, b) {
        return a + b
      }, 0)
      sh.forEach(function (s0, k) {
        const c = {
          key: 'c:' + r[0] + ':' + (k + 1),
          id: r[0] + (k + 1),
          name: r[2] + '-0' + (k + 1) + ' · ' + CN[k],
          short: r[2] + '-0' + (k + 1),
          acc: r[2] + '-0' + (k + 1),
          level: 'cartera',
          prof: r[3],
          profName: p.name,
          aum: (f.aum * s0) / st,
          banker: f.banker,
          ap: (f.ap * s0) / st,
          re: (f.re * s0) / st,
          sep: (f.sep * s0) / st,
          m: m.map(function (x, i) {
            return +(x + (k === 0 ? 0 : (((i + k) % 3) - 1) * 0.12)).toFixed(2)
          }),
          b: p.b,
          w: norm(
            f.w.map(function (x, i) {
              return x + TL[k][i]
            }),
          ),
          bw: p.w,
          band: p.band,
          bps: p.bps,
          close: f.close,
          ten: f.ten,
          cust: CU[(k + ix) % 9],
          children: [],
          parent: f.key,
          sub: CU[(k + ix) % 9] + ' · ' + CN[k].toLowerCase(),
        }
        E[c.key] = c
        f.children.push(c.key)
      })
      E[f.key] = f
      fams.push(f)
    })
    const agg = function (key, name, sub, level, list, parent) {
      const A = list.reduce(function (a, f) {
        return a + f.aum
      }, 0)
      const wa = function (fn) {
        return (
          list.reduce(function (a, f) {
            return a + fn(f) * f.aum
          }, 0) / A
        )
      }
      const arr = function (get, n) {
        const o = []
        for (let i = 0; i < n; i++)
          o.push(
            wa(function (f) {
              return get(f)[i]
            }),
          )
        return o
      }
      const g = {
        key: key,
        name: name,
        sub: sub,
        level: level,
        aum: A,
        ap: list.reduce(function (a, f) {
          return a + f.ap
        }, 0),
        re: list.reduce(function (a, f) {
          return a + f.re
        }, 0),
        sep: list.reduce(function (a, f) {
          return a + f.sep
        }, 0),
        m: arr(function (f) {
          return f.m
        }, 9),
        b: arr(function (f) {
          return f.b
        }, 9),
        w: arr(function (f) {
          return f.w
        }, 4),
        bw: arr(function (f) {
          return f.bw
        }, 4),
        band: null,
        bps: wa(function (f) {
          return f.bps
        }),
        profName: 'Mixto',
        children: list.map(function (f) {
          return f.key
        }),
        parent: parent,
        fams: list,
      }
      E[key] = g
      return g
    }
    const byId = function (ids) {
      return ids.map(function (i) {
        return E['f:' + i]
      })
    }
    const groups = [
      ['g:rojasbravo', 'Grupo Rojas Bravo', ['rojas', 'bravo']],
      ['g:fundaciones', 'Fundaciones', ['lirquen', 'rioclaro']],
      ['g:aliaga', 'Grupo Aliaga Cuncumén', ['aliaga', 'cuncumen']],
    ].map(function (g) {
      const o = agg(g[0], g[1], g[2].length + ' familias', 'grupo', byId(g[2]), 'firma')
      g[2].forEach(function (i) {
        E['f:' + i].parent = g[0]
      })
      return o
    })
    const firma = agg(
      'firma',
      'Pondera · toda la firma',
      '12 familias · 40 carteras',
      'firma',
      fams,
      null,
    )
    firma.children = groups
      .map(function (g) {
        return g.key
      })
      .concat(
        fams
          .filter(function (f) {
            return f.parent === 'firma'
          })
          .map(function (f) {
            return f.key
          }),
      )
    const BK = {
      ce: 'Catalina Errázuriz',
      tv: 'Tomás Valdivieso',
      is: 'Ignacio Subercaseaux',
      pr: 'Paula Recabarren',
    }
    const CLS = ['Renta fija', 'Renta variable', 'Alternativos', 'Caja']
    /* nombre, identificador, moneda, parte de la clase, retorno base 2026, no realizado %, realizado %, renta %, precio, días del precio, TIR, duración, vencimiento */
    const INS = [
      [
        [
          'Bono BTU-0190-0933',
          'BTU0190933',
          'UF',
          0.26,
          4.6,
          3.1,
          0.2,
          1.4,
          41250,
          0,
          'UF + 2,61 %',
          '6,2',
          'sep 2033',
        ],
        [
          'Bono BCU-0300-01-28',
          'BCU0300128',
          'UF',
          0.22,
          3.9,
          1.8,
          0.0,
          2.2,
          40180,
          1,
          'UF + 2,12 %',
          '1,3',
          'ene 2028',
        ],
        [
          'DP Banco de Chile 90 d',
          'DPF-BCH-90',
          'CLP',
          0.18,
          3.4,
          0.9,
          1.1,
          2.4,
          1000000,
          0,
          '5,10 %',
          '0,2',
          'nov 2026',
        ],
        [
          'FM BTG Renta Local',
          'CFMBTGRL-A',
          'CLP',
          0.2,
          4.4,
          5.2,
          0.4,
          0,
          2184.6,
          0,
          '5,60 %',
          '2,8',
          '—',
        ],
        [
          'Bono corp. CMPC 2031',
          'USP3712NAK1',
          'USD',
          0.14,
          5.8,
          -1.6,
          0.0,
          3.3,
          928400,
          0,
          '5,35 %',
          '4,1',
          'abr 2031',
        ],
      ],
      [
        ['ETF iShares MSCI ACWI', 'US4642882579', 'USD', 0.3, 13.2, 21.4, 1.2, 1.1, 118930, 0],
        ['ETF SPDR S&P 500', 'US78462F1030', 'USD', 0.22, 14.1, 27.9, 0.6, 0.9, 561200, 0],
        ['SQM-B', 'CLP8716X1082', 'CLP', 0.14, -6.4, -12.3, -0.8, 0.4, 36480, 0],
        ['Banco de Chile', 'CLP0939W1081', 'CLP', 0.16, 12.0, 16.8, 0.5, 4.6, 128.4, 0],
        ['FM Credicorp Acciones Chile', 'CFMCCACH-I', 'CLP', 0.18, 9.1, 11.0, 0.0, 0, 3412.8, 0],
      ],
      [
        ['FIP CHL Infraestructura', 'CFIPCHLINF', 'CLP', 0.45, 6.2, 9.4, 0.0, 2.8, 31240, 3],
        ['Fondo Inmobiliario Rentas IV', 'CFIRENTAS4', 'CLP', 0.35, 3.1, 2.2, 0.0, 3.6, 28715, 3],
        ['FI Moneda Deuda Privada', 'CFIMDP-USD', 'USD', 0.2, 7.4, 6.0, 0.3, 5.1, 104300, 0],
      ],
      [
        ['Caja CLP', 'CLP', 'CLP', 0.7, 3.2, 0, 0, 3.2, 1, 0],
        ['Caja USD', 'USD', 'USD', 0.3, 1.1, -3.5, 0, 0.9, 934.18, 0],
      ],
    ]
    /* análisis de un alcance en un período: rentabilidad, atribución Brinson por clase e instrumentos. Todo cuadra con el total. */
    const an = function (e, per) {
      const m = e.m.slice(per.a, per.b),
        b = e.b.slice(per.a, per.b)
      const ty = self.vxCum(m),
        by = self.vxCum(b)
      const frac = (per.b - per.a) / 9
      const base = [4.2, 11.5, 6.0, 3.1],
        dev = [0.3, 1.2, -0.8, 0.0]
      const sb = e.bw.reduce(function (a, w, i) {
        return a + (w / 100) * base[i]
      }, 0)
      const rb = base.map(function (x) {
        return (x * by) / sb
      })
      const k =
        (ty -
          e.w.reduce(function (a, w, i) {
            return a + (w / 100) * rb[i]
          }, 0)) /
        e.w.reduce(function (a, w, i) {
          return a + (w / 100) * dev[i]
        }, 0)
      const rp = rb.map(function (x, i) {
        return x + k * dev[i]
      })
      const ins = []
      const cls = CLS.map(function (n, i) {
        const dw = (e.w[i] - e.bw[i]) / 100
        const nq = INS[i].reduce(function (a, x) {
          return a + x[3] * x[4]
        }, 0)
        INS[i].forEach(function (x) {
          const v = ((e.aum * e.w[i]) / 100) * x[3]
          const r = (x[4] * rp[i]) / nq
          const cost = v / (1 + x[5] / 100)
          ins.push({
            name: x[0],
            isin: x[1],
            cur: x[2],
            cls: n,
            ci: i,
            v: v,
            w: e.w[i] * x[3],
            r: r,
            contrib: (e.w[i] / 100) * x[3] * r,
            cost: cost,
            un: v - cost,
            unp: x[5],
            rz: ((v * x[6]) / 100) * frac,
            inc: ((v * x[7]) / 100) * 0.72 * frac,
            px: x[8],
            age: x[9],
            qty: (v * 1e6) / x[8],
            fx: x[2] === 'USD' ? -3.51 * frac : x[2] === 'UF' ? 2.9 * frac : 0,
            tir: x[10] || '',
            dur: x[11] || '',
            vto: x[12] || '',
          })
        })
        return {
          name: n,
          i: i,
          w: e.w[i],
          bw: e.bw[i],
          rp: rp[i],
          rb: rb[i],
          alloc: dw * (rb[i] - by),
          sel: (e.bw[i] / 100) * (rp[i] - rb[i]),
          inter: dw * (rp[i] - rb[i]),
          contrib: (e.w[i] / 100) * rp[i],
          band: e.band ? e.band[i] : null,
          out: e.band ? e.w[i] < e.band[i][0] - 0.05 || e.w[i] > e.band[i][1] + 0.05 : false,
          v: (e.aum * e.w[i]) / 100,
        }
      })
      cls.forEach(function (c) {
        c.tot = c.alloc + c.sel + c.inter
      })
      const fl =
        per.a === 0
          ? { ap: e.ap, re: e.re }
          : per.a === 8
            ? { ap: Math.max(e.sep, 0), re: Math.max(-e.sep, 0) }
            : {
                ap: Math.max(e.sep, 0) + (e.ap - Math.max(e.sep, 0)) * 0.3,
                re: Math.max(-e.sep, 0) + (e.re - Math.max(-e.sep, 0)) * 0.3,
              }
      const fees =
        ((e.aum * e.bps) / 1e4) *
        (per.days / 365) *
        (e.ten == null ? 1 : Math.min(1, (e.ten * 9) / (per.b - per.a) || 1))
      const inc = ins.reduce(function (a, x) {
        return a + x.inc
      }, 0)
      const ini = (e.aum - fl.ap + fl.re) / (1 + ty / 100)
      const sd = function (a) {
        const mu =
          a.reduce(function (x, y) {
            return x + y
          }, 0) / a.length
        return Math.sqrt(
          a.reduce(function (x, y) {
            return x + (y - mu) * (y - mu)
          }, 0) / Math.max(1, a.length - 1),
        )
      }
      let pk = 100,
        v = 100,
        dd = 0
      e.m.forEach(function (x) {
        v = v * (1 + x / 100)
        pk = Math.max(pk, v)
        dd = Math.min(dd, (v / pk - 1) * 100)
      })
      const ex = e.m.map(function (x, i) {
        return x - e.b[i]
      })
      return {
        e: e,
        ty: ty,
        by: by,
        gap: ty - by,
        cls: cls,
        ins: ins,
        ap: fl.ap,
        re: fl.re,
        fees: fees,
        inc: inc,
        ini: ini,
        pl: e.aum - ini - fl.ap + fl.re + fees - inc,
        vol: sd(e.m) * Math.sqrt(12),
        bvol: sd(e.b) * Math.sqrt(12),
        dd: dd,
        te: sd(ex) * Math.sqrt(12),
        neg: e.m.filter(function (x) {
          return x < 0
        }).length,
      }
    }
    this._vx = {
      E: E,
      fams: fams,
      groups: groups,
      firma: firma,
      PR: PR,
      BK: BK,
      CLS: CLS,
      an: an,
      mons: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep'],
    }
    return this._vx
  }
  /* opciones del filtro Alcance: firma, grupos, familias y carteras, con sangría por nivel */
  vxScopeGroups(deep) {
    const D = this.vxData(),
      self = this
    const it = function (e, lvl) {
      return {
        id: e.key,
        name: e.level === 'cartera' ? e.acc + ' · ' + e.sub : e.name,
        short: e.level === 'cartera' ? e.acc : e.name,
        sub: e.level === 'cartera' ? '' : e.sub,
        meta: self.vxN(e.aum, 0) + ' M',
        lvl: lvl,
      }
    }
    const fams = []
    D.fams.forEach(function (f) {
      fams.push(it(f, ''))
      if (deep)
        f.children.forEach(function (k) {
          fams.push(it(D.E[k], 'l1'))
        })
    })
    return [
      { label: '', items: [it(D.firma, '')] },
      {
        label: 'Grupos',
        items: D.groups.map(function (g) {
          return it(g, '')
        }),
      },
      { label: deep ? 'Familias y sus carteras' : 'Familias', items: fams },
    ]
  }
  vxPath(key) {
    const D = this.vxData()
    const p = []
    let e = D.E[key]
    while (e) {
      p.unshift(e)
      e = e.parent ? D.E[e.parent] : null
    }
    return p
  }

  renderVals() {
    const self = this,
      s = this.state,
      D = this.vxData()
    const cur = this.vxCurs()[s.fb.cur],
      PERS = this.vxPers(),
      per = PERS[s.fb.per]
    const $ = function (x) {
        return self.vxN(x * cur.f, cur.d)
      },
      $s = function (x) {
        return self.vxS(x * cur.f, cur.d)
      }
    const P = function (x) {
        return self.vxP(x)
      },
      pts = function (x) {
        return self.vxS(x, 2)
      },
      pc = function (x) {
        return self.vxN(x, 1) + ' %'
      }
    const neg = function (x) {
      return x < -0.004 ? 'vx-neg' : ''
    }
    const e = D.E[s.fb.scope] || D.E['f:rojas']
    const A = D.an(e, per),
      AY = D.an(e, PERS.ytd)
    const here = e.level === 'cartera' ? e.acc : e.level === 'firma' ? 'Pondera' : e.name
    const CUS = ['BTG Pactual', 'Credicorp Capital', 'MBI']
    const all = A.ins.map(function (x, j) {
      return Object.assign({}, x, {
        j: j,
        cust: CUS[(x.ci + j) % 3],
        curName: x.cur === 'CLP' ? 'Pesos (CLP)' : x.cur === 'UF' ? 'UF' : 'Dólares (USD)',
        tot: (x.un * (per.b - per.a)) / 9 + x.rz + x.inc,
      })
    })
    const q = s.q.trim().toLowerCase()
    const list = all.filter(function (x) {
      return (
        (s.fb.cls === 'all' || x.cls === s.fb.cls) &&
        (s.fb.cust === 'all' || x.cust === s.fb.cust) &&
        (!q || (x.name + ' ' + x.isin).toLowerCase().indexOf(q) >= 0)
      )
    })
    const sum = function (l, k) {
      return l.reduce(function (a, x) {
        return a + x[k]
      }, 0)
    }
    const cell = function (v, c) {
        return { v: v, cls: c || '' }
      },
      blank = cell('')
    const qty = function (x) {
      return x.name.indexOf('Caja') === 0 ? '—' : self.vxN(x.qty, 0)
    }
    const px = function (x) {
      return x.name.indexOf('Caja') === 0 ? '—' : self.vxN(x.px, x.px < 10000 ? 2 : 0)
    }
    /* columnas: cada una sabe pintar una fila y su subtotal */
    const C = {
      qty: [
        'Cantidad',
        'nominales o cuotas',
        function (x) {
          return cell(qty(x))
        },
        null,
      ],
      px: [
        'Precio',
        'CLP por unidad',
        function (x) {
          return cell(px(x))
        },
        null,
      ],
      pxd: [
        'Fecha del precio',
        '',
        function (x) {
          return cell(
            x.age ? 21 - x.age + ' sep · ' + x.age + (x.age === 1 ? ' día' : ' días') : '21 sep',
            x.age ? 'vx-warn' : '',
          )
        },
        null,
      ],
      v: [
        'Valor de mercado',
        cur.u,
        function (x) {
          return cell($(x.v))
        },
        function (l) {
          return cell($(sum(l, 'v')))
        },
      ],
      w: [
        'Peso',
        '% del alcance',
        function (x) {
          return cell(pc((x.v / e.aum) * 100))
        },
        function (l) {
          return cell(pc((sum(l, 'v') / e.aum) * 100))
        },
      ],
      cost: [
        'Costo',
        cur.u,
        function (x) {
          return cell($(x.cost))
        },
        function (l) {
          return cell($(sum(l, 'cost')))
        },
      ],
      cpx: [
        'Costo medio',
        'CLP por unidad',
        function (x) {
          return cell(
            x.name.indexOf('Caja') === 0
              ? '—'
              : self.vxN(x.px / (1 + x.unp / 100), x.px < 10000 ? 2 : 0),
          )
        },
        null,
      ],
      un: [
        'No realizado',
        cur.u,
        function (x) {
          return cell($s(x.un), neg(x.un))
        },
        function (l) {
          return cell($s(sum(l, 'un')), neg(sum(l, 'un')))
        },
      ],
      unp: [
        'No realizado',
        '% sobre el costo',
        function (x) {
          return cell(P(x.unp), neg(x.unp))
        },
        function (l) {
          const c = sum(l, 'cost')
          return cell(c ? P((sum(l, 'un') / c) * 100) : '', neg(sum(l, 'un')))
        },
      ],
      rz: [
        'Realizado',
        'en el período',
        function (x) {
          return cell($s(x.rz), neg(x.rz))
        },
        function (l) {
          return cell($s(sum(l, 'rz')), neg(sum(l, 'rz')))
        },
      ],
      inc: [
        'Dividendos e intereses',
        'en el período',
        function (x) {
          return cell($s(x.inc))
        },
        function (l) {
          return cell($s(sum(l, 'inc')))
        },
      ],
      tot: [
        'Resultado total',
        'en el período',
        function (x) {
          return cell($s(x.tot), neg(x.tot))
        },
        function (l) {
          return cell($s(sum(l, 'tot')), neg(sum(l, 'tot')))
        },
      ],
      r: [
        'Rentabilidad',
        'TWR del período',
        function (x) {
          return cell(P(x.r), neg(x.r))
        },
        function (l) {
          const v = sum(l, 'v')
          return cell(
            v
              ? P(
                  l.reduce(function (a, x) {
                    return a + x.r * x.v
                  }, 0) / v,
                )
              : '',
          )
        },
      ],
      ctr: [
        'Contribución',
        'puntos',
        function (x) {
          return cell(pts(x.contrib), neg(x.contrib))
        },
        function (l) {
          return cell(pts(sum(l, 'contrib')), neg(sum(l, 'contrib')))
        },
      ],
      fx: [
        'Efecto de la moneda',
        'dentro de la rentabilidad',
        function (x) {
          return cell(x.fx ? P(x.fx) : '—', neg(x.fx))
        },
        null,
      ],
      loc: [
        'Rentabilidad local',
        'sin efecto de moneda',
        function (x) {
          return cell(P(x.r - x.fx), neg(x.r - x.fx))
        },
        null,
      ],
      tir: [
        'TIR de mercado',
        '',
        function (x) {
          return cell(x.tir || '—')
        },
        null,
      ],
      dur: [
        'Duración',
        'años',
        function (x) {
          return cell(x.dur || '—')
        },
        function (l) {
          const f = l.filter(function (x) {
            return x.dur
          })
          const v = sum(f, 'v')
          return cell(
            v
              ? self.vxN(
                  f.reduce(function (a, x) {
                    return a + parseFloat(x.dur.replace(',', '.')) * x.v
                  }, 0) / v,
                  1,
                )
              : '',
          )
        },
      ],
      vto: [
        'Vencimiento',
        '',
        function (x) {
          return cell(x.vto || '—')
        },
        null,
      ],
    }
    const SETS = {
      val: ['qty', 'px', 'pxd', 'v', 'w'],
      res: ['v', 'cost', 'cpx', 'un', 'unp', 'rz', 'inc', 'tot'],
      ren: ['v', 'w', 'r', 'loc', 'fx', 'ctr'],
      rf: ['v', 'tir', 'dur', 'vto', 'inc'],
      all: [
        'qty',
        'px',
        'pxd',
        'v',
        'w',
        'cost',
        'cpx',
        'un',
        'unp',
        'rz',
        'inc',
        'tot',
        'r',
        'fx',
        'ctr',
        'tir',
        'dur',
        'vto',
      ],
    }
    /* vista por mes: una serie por posición, hacia atrás desde el corte */
    const ratio = Math.abs(AY.ty) > 0.2 ? 1 / AY.ty : 0
    const yr = {}
    AY.ins.forEach(function (x) {
      yr[x.name] = x.r
    })
    const series = function (x) {
      const out = []
      let v = x.v
      const step = x.j % 3 === 0 ? ((x.j * 2) % 7) + 1 : -1
      for (let k = 8; k >= 0; k--) {
        const rm = ratio ? e.m[k] * yr[x.name] * ratio : e.m[k]
        const f = k < step ? 0.82 : 1
        out[k] = {
          v: v * f,
          qty: x.qty * f,
          un: v * f - x.cost * f * (1 - (8 - k) * 0.004),
          rm: rm,
          chg: k === step,
        }
        v = v / (1 + rm / 100)
      }
      return out
    }
    const months = []
    for (let k = per.a; k < per.b; k++) months.push(k)
    const MET = {
      v: [
        'Valor de mercado',
        function (p) {
          return cell($(p.v))
        },
      ],
      qty: [
        'Cantidad',
        function (p, x) {
          return cell(
            x.name.indexOf('Caja') === 0 ? '—' : self.vxN(p.qty, 0),
            p.chg ? 'ps-chg' : '',
          )
        },
      ],
      un: [
        'No realizado',
        function (p) {
          return cell($s(p.un), neg(p.un))
        },
      ],
      rm: [
        'Rentabilidad del mes',
        function (p) {
          return cell(P(p.rm), neg(p.rm))
        },
      ],
    }
    const isMes = s.view === 'mes'
    const keys = isMes ? [] : SETS[s.cols]
    const head = isMes
      ? months.map(function (k) {
          return { l: D.mons[k] + ' 2026', s: k === 8 ? 'al día 21' : 'cierre de mes' }
        })
      : keys.map(function (k) {
          return { l: C[k][0], s: C[k][1] }
        })
    const rowCells = function (x) {
      if (!isMes)
        return keys.map(function (k) {
          return C[k][2](x)
        })
      const se = series(x)
      return months.map(function (k) {
        return MET[s.metric][1](se[k], x)
      })
    }
    const subCells = function (l) {
      if (!isMes)
        return keys.map(function (k) {
          return C[k][3] ? C[k][3](l) : blank
        })
      const ss = l.map(series)
      return months.map(function (k) {
        if (s.metric === 'qty') return blank
        if (s.metric === 'rm') {
          const v = ss.reduce(function (a, se) {
            return a + se[k].v
          }, 0)
          return cell(
            v
              ? P(
                  ss.reduce(function (a, se) {
                    return a + se[k].rm * se[k].v
                  }, 0) / v,
                )
              : '',
          )
        }
        const t = ss.reduce(function (a, se) {
          return a + se[k][s.metric]
        }, 0)
        return cell(s.metric === 'un' ? $s(t) : $(t), s.metric === 'un' ? neg(t) : '')
      })
    }
    /* detalle de una posición: por hijo del alcance o por lote de compra */
    const kidWord =
      e.level === 'cartera'
        ? 'lote de compra'
        : e.level === 'familia'
          ? 'cartera'
          : e.level === 'grupo'
            ? 'familia'
            : 'grupo o familia'
    const detOf = function (x) {
      if (e.children.length)
        return e.children
          .map(function (k) {
            const c = D.E[k]
            const i = D.an(c, per).ins[x.j]
            return {
              name: c.level === 'cartera' ? c.acc : c.name,
              sub: c.sub,
              v: $(i.v),
              p: pc((i.v / x.v) * 100),
              cost: $(i.cost),
              un: $s(i.un),
              uCls: neg(i.un),
              r: P(i.r),
              rCls: neg(i.r),
              raw: i.v,
            }
          })
          .sort(function (a, b) {
            return b.raw - a.raw
          })
          .slice(0, 9)
      return [
        ['12 mar 2024', 0.5, 1.6],
        ['3 feb 2025', 0.3, 1.0],
        ['18 jun 2026', 0.2, 0.3],
      ].map(function (l) {
        const v = x.v * l[1],
          un = (x.un * l[1] * l[2]) / 1.16
        return {
          name: 'Compra del ' + l[0],
          sub: e.cust || '',
          v: $(v),
          p: pc(l[1] * 100),
          cost: $(v - un),
          un: $s(un),
          uCls: neg(un),
          r: P(x.r * (0.8 + l[2] * 0.2)),
          rCls: neg(x.r),
        }
      })
    }
    const GK = { clase: 'cls', moneda: 'curName', custodio: 'cust' }
    const order = []
    const by = {}
    list.forEach(function (x) {
      const g = s.grp === 'none' ? 'Todas' : x[GK[s.grp]]
      if (!by[g]) {
        by[g] = []
        order.push(g)
      }
      by[g].push(x)
    })
    const groups = order.map(function (g) {
      const l = by[g].slice().sort(function (a, b) {
        return b.v - a.v
      })
      return {
        name: g,
        sub: l.length + (l.length === 1 ? ' posición' : ' posiciones'),
        show: s.grp !== 'none',
        c: subCells(l),
        rows: l.map(function (x) {
          const open = s.open === x.name
          return {
            name: x.name,
            sub: x.isin + ' · ' + x.cur + ' · ' + x.cust,
            cls: open ? 'on' : '',
            open: open,
            openStr: String(open),
            c: rowCells(x),
            toggle: function () {
              self.setState({ open: open ? null : x.name })
            },
            det: open ? detOf(x) : [],
            detLbl: x.name + ', abierta por ' + kidWord,
            detFirst: e.children.length ? 'Dónde está' : 'Lote',
          }
        }),
      }
    })
    const V = sum(list, 'v'),
      Co = sum(list, 'cost'),
      Un = sum(list, 'un'),
      Rz = sum(list, 'rz'),
      In = sum(list, 'inc')
    const rr = V
      ? list.reduce(function (a, x) {
          return a + x.r * x.v
        }, 0) / V
      : 0
    const stale = list.filter(function (x) {
      return x.age
    }).length
    const n = isMes ? months.length : keys.length
    const go = function (key) {
      self.setState({ fb: Object.assign({}, self.state.fb, { scope: key }), open: null })
    }
    const tabs = function (key, opts) {
      return opts.map(function (t) {
        return {
          name: t[1],
          onStr: String(s[key] === t[0]),
          pick: function () {
            const o = {}
            o[key] = t[0]
            self.setState(o)
          },
        }
      })
    }
    return Object.assign(this.fbCommon(), {
      fb: this.fbBuild([
        {
          id: 'scope',
          label: 'Alcance',
          search: true,
          groups: this.vxScopeGroups(true),
          reset: { open: null },
        },
        { id: 'per', label: 'Período', groups: [{ label: '', items: this.fbOpts(PERS) }] },
        { id: 'cur', label: 'Moneda', groups: [{ label: '', items: this.fbOpts(this.vxCurs()) }] },
        {
          id: 'cls',
          label: 'Clase',
          groups: [
            {
              label: '',
              items: [{ id: 'all', name: 'Todas' }].concat(
                D.CLS.map(function (c) {
                  return { id: c, name: c }
                }),
              ),
            },
          ],
        },
        {
          id: 'cust',
          label: 'Custodio',
          groups: [
            {
              label: '',
              items: [{ id: 'all', name: 'Todos' }].concat(
                CUS.map(function (c) {
                  return { id: c, name: c }
                }),
              ),
            },
          ],
        },
      ]),
      here: here,
      kidWord: kidWord,
      path: this.vxPath(e.key)
        .slice(0, -1)
        .map(function (p) {
          return {
            name: p.level === 'firma' ? 'Pondera' : p.name,
            go: function () {
              go(p.key)
            },
          }
        }),
      headline:
        here +
        ' tiene ' +
        list.length +
        ' posiciones por ' +
        $(V) +
        ' ' +
        cur.u +
        ': ' +
        $s(Un) +
        ' sin realizar y ' +
        $s(Rz) +
        ' realizado en ' +
        per.short +
        '.',
      meta:
        e.name +
        ' · ' +
        e.sub +
        ' · ' +
        per.sub +
        ' 2026 · ' +
        cur.name +
        ' · corrida 2026-09-21-B · datos de ejemplo',
      kpis: [
        {
          l: 'Valor de mercado',
          v: $(V),
          u: cur.u,
          s: pc((V / e.aum) * 100) + ' del alcance',
          cls: '',
        },
        { l: 'Costo', v: $(Co), u: cur.u, s: 'precio medio ponderado', cls: '' },
        {
          l: 'No realizado',
          v: $s(Un),
          u: cur.u,
          s: (Co ? P((Un / Co) * 100) : '') + ' sobre el costo',
          cls: neg(Un),
        },
        {
          l: 'Realizado, ' + per.short,
          v: $s(Rz),
          u: cur.u,
          s: 'ventas y vencimientos',
          cls: neg(Rz),
        },
        { l: 'Dividendos e intereses', v: $s(In), u: cur.u, s: per.sub, cls: '' },
        {
          l: 'Rentabilidad, ' + per.short,
          v: P(rr),
          u: '',
          s: stale
            ? stale + (stale === 1 ? ' precio no es del día' : ' precios no son del día')
            : 'todos los precios son del día',
          cls: neg(rr),
        },
      ],
      tblTitle: isMes
        ? MET[s.metric][0] + ' de cada posición, mes a mes.'
        : 'Posiciones al 21 sep 2026, con ' +
          {
            val: 'su valorización',
            res: 'su resultado',
            ren: 'su rentabilidad',
            rf: 'sus datos de renta fija',
            all: 'todas las columnas',
          }[s.cols] +
          '.',
      tblSub: isMes
        ? 'Los meses siguen al filtro de período · el punto azul marca el mes en que cambió la cantidad'
        : 'Subtotales por grupo · los precios que no son del día van en ámbar',
      q: s.q,
      onQ: function (ev) {
        self.setState({ q: ev.target.value })
      },
      viewTabs: tabs('view', [
        ['corte', 'Al corte'],
        ['mes', 'Por mes'],
      ]),
      grpTabs: tabs('grp', [
        ['clase', 'Clase'],
        ['moneda', 'Moneda'],
        ['custodio', 'Custodio'],
        ['none', 'Sin agrupar'],
      ]),
      setLbl: isMes ? 'Métrica' : 'Columnas',
      setTabs: isMes
        ? tabs('metric', [
            ['v', 'Valor'],
            ['qty', 'Cantidad'],
            ['un', 'No realizado'],
            ['rm', 'Rentabilidad'],
          ])
        : tabs('cols', [
            ['val', 'Valorización'],
            ['res', 'Resultado'],
            ['ren', 'Rentabilidad'],
            ['rf', 'Renta fija'],
            ['all', 'Todas'],
          ]),
      gc: 'minmax(250px,2.4fr) repeat(' + n + ',minmax(104px,1fr))',
      minW: 270 + n * 118 + 'px',
      head: head,
      groups: groups,
      none: list.length === 0,
      tot: subCells(list),
      totSub: list.length + ' de ' + all.length + ' posiciones',
      exportXls: function () {
        self.setState({ toast: 'Posiciones de ' + here + ' exportadas con las columnas visibles.' })
      },
      hasToast: !!s.toast,
      toast: s.toast,
      toastOff: function () {
        self.setState({ toast: '' })
      },
    })
  }
}

export default Component
