// @ts-nocheck
// Origen: CierreSLA.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { fb: { scope: 'firma', mon: '2026-09' }, fbOpen: null, fbQ: '', sel: {} }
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
    const MONS = {
      '2026-09': {
        name: 'Septiembre 2026',
        sub: 'al día 22, en curso',
        lower: 'septiembre',
        mi: 7,
        dow0: 1,
        n: 30,
        hol: { 18: 'Feriado' },
        today: 22,
        sp: { 4: 'obs', 8: 'late', 15: 'obs', 21: 'obs' },
        auto: 97.2,
        k: 1,
      },
      '2026-08': {
        name: 'Agosto 2026',
        sub: 'mes cerrado',
        lower: 'agosto',
        mi: 6,
        dow0: 5,
        n: 31,
        hol: {},
        today: 99,
        sp: { 12: 'obs', 19: 'late' },
        auto: 97.9,
        k: 0.8,
      },
      '2026-07': {
        name: 'Julio 2026',
        sub: 'mes cerrado',
        lower: 'julio',
        mi: 5,
        dow0: 2,
        n: 31,
        hol: { 16: 'Feriado' },
        today: 99,
        sp: { 9: 'obs', 23: 'obs' },
        auto: 98.4,
        k: 0.6,
      },
    }
    const M = MONS[s.fb.mon],
      isSep = s.fb.mon === '2026-09'
    const ent = D.E[s.fb.scope],
      nC = ent.level === 'firma' ? 40 : ent.children.length,
      famId = ent.level === 'firma' ? null : ent.id
    const hh = function (m) {
      const h = Math.floor(m / 60),
        r = m % 60
      return (h < 10 ? '0' : '') + h + ':' + (r < 10 ? '0' : '') + r
    }
    /* un día: estado y hora de publicación */
    const dayOf = function (d) {
      const dow = (M.dow0 + d - 1) % 7
      if (dow > 4) return { d: d, kind: 'we' }
      if (M.hol[d]) return { d: d, kind: 'hol' }
      if (d > M.today) return { d: d, kind: 'fut' }
      if (d === M.today) return { d: d, kind: 'run' }
      const st = M.sp[d] || 'ok'
      return {
        d: d,
        kind: st,
        min: st === 'late' ? 642 : 542 + ((d * 7) % 24) + (st === 'obs' ? 4 : 0),
      }
    }
    const days = []
    for (let d = 1; d <= M.n; d++) days.push(dayOf(d))
    const closed = days.filter(function (x) {
        return x.min
      }),
      onTime = closed.filter(function (x) {
        return x.kind !== 'late'
      })
    const pct = (onTime.length / closed.length) * 100
    const avg = Math.round(
      closed.reduce(function (a, x) {
        return a + x.min
      }, 0) / closed.length,
    )
    const lateDay = closed.filter(function (x) {
      return x.kind === 'late'
    })[0]
    const selD = s.sel[s.fb.mon] || (isSep ? 22 : closed[closed.length - 1].d)
    const cells = []
    for (let i = 0; i < M.dow0; i++)
      cells.push({ btn: false, flat: true, cls: 'out', n: '', s: '' })
    days.forEach(function (x) {
      const flat = x.kind === 'we' || x.kind === 'hol' || x.kind === 'fut'
      cells.push({
        btn: !flat,
        flat: flat,
        n: String(x.d),
        cls: flat ? (x.kind === 'fut' ? 'fut' : 'off') : x.kind,
        onStr: String(x.d === selD),
        t: x.kind === 'run' ? 'En curso' : x.min ? hh(x.min) : '',
        s:
          x.kind === 'hol'
            ? 'Feriado'
            : x.kind === 'run'
              ? '5 de 7 pasos'
              : x.kind === 'late'
                ? '1 h 12 min tarde'
                : x.kind === 'obs'
                  ? 'con observación'
                  : x.kind === 'ok'
                    ? nC + ' de ' + nC + ' carteras'
                    : '',
        pick: function () {
          const o = Object.assign({}, self.state.sel)
          o[s.fb.mon] = x.d
          self.setState({ sel: o })
        },
      })
    })
    while (cells.length % 7) cells.push({ btn: false, flat: true, cls: 'out', n: '', s: '' })
    /* detalle del día elegido */
    const x = days[selD - 1]
    const mv = 150 + ((selD * 37) % 120),
      man = selD % 4
    const pub = x.min ? hh(x.min) : ''
    const steps = [
      [
        '06:10',
        'Recepción de cartolas de los custodios',
        'BTG Pactual 06:05 · Credicorp Capital 06:20 · MBI 06:48',
        'automático',
      ],
      [
        '07:15',
        'Carga y validación de precios',
        '1.284 precios cargados · ninguno desfasado',
        'CF',
      ],
      [
        '07:50',
        'Conciliación de posiciones',
        nC + ' de ' + nC + ' carteras cuadran con su custodio',
        'JT',
      ],
      [
        '08:20',
        'Conciliación de caja y movimientos',
        mv + ' movimientos · todos calzados con la cartola',
        'JT',
      ],
      [
        '08:40',
        'Clasificación de movimientos',
        mv - man + ' automáticos · ' + man + ' revisados a mano',
        'CF',
      ],
      [
        '08:55',
        'Cálculo de rentabilidad y control de calidad',
        'TWR recalculado · ninguna variación fuera de rango',
        'RS',
      ],
      [pub, 'Publicación del cierre', 'Publicado para las 12 familias', 'RS, revisor'],
    ].map(function (p) {
      return { h: p[0], name: p[1], d: p[2], who: p[3], cls: 'ok' }
    })
    let open = [],
      tag = 'A tiempo y completo',
      tagCls = ''
    const set = function (i, cls, d, h) {
      steps[i].cls = cls
      steps[i].d = d
      if (h != null) steps[i].h = h
    }
    if (isSep && selD === 4) {
      tag = 'A tiempo, con observación'
      set(
        5,
        'obs',
        'Un reproceso: cupón del BTU mal fechado en Fundación Lirquén. Corregido antes de publicar.',
      )
      open = [
        {
          fam: 'lirquen',
          t: 'Reproceso por cupón mal fechado',
          d: 'El custodio informó el cupón del Bono BTU con fecha del día siguiente. varenne lo corrigió a las 09:21, antes de publicar.',
          tag: 'Resuelto',
          cls: '',
          href: '/cliente/movimientos',
        },
      ]
    } else if (x.kind === 'late') {
      tag = 'Publicado tarde'
      tagCls = 'w'
      set(
        0,
        'late',
        'MBI envió su cartola a las 09:55; el compromiso del custodio es 07:00.',
        '09:55',
      )
      set(2, 'late', 'Las carteras de MBI se conciliaron al llegar la cartola.', '10:20')
      set(
        6,
        'late',
        'Parcial a las 09:30 para 9 de 12 familias; completo a las 10:42, 1 h 12 min tarde.',
      )
      open = [
        {
          fam: null,
          t: 'Cartola de MBI con 2 h 55 min de atraso',
          d: 'Origen: custodio. varenne publicó parcial a la hora comprometida y completó al recibirla. Se abrió un reclamo a MBI.',
          tag: 'Origen custodio',
          cls: 'w',
          href: '/cliente/cliestado',
        },
      ]
    } else if (isSep && selD === 15) {
      tag = 'A tiempo, con observación'
      set(
        1,
        'obs',
        '3 precios desfasados: FIP CHL Infraestructura, Fondo Inmobiliario Rentas IV y Bono BCU-0300-01-28.',
      )
      open = [
        {
          fam: 'rojas',
          t: 'Precio del FIP CHL Infraestructura con 3 días',
          d: 'El administrador publica una vez por semana. Se valorizó con el último precio y quedó marcado. Ticket SUP-0417, en curso.',
          tag: 'En curso',
          cls: '',
          href: '/cliente/clisolic',
        },
      ]
    } else if (x.kind === 'obs') {
      tag = 'A tiempo, con observación'
      set(
        2,
        'obs',
        nC - Math.min(3, nC) + ' de ' + nC + ' carteras cuadran · el resto queda con diferencia',
      )
      if (isSep) {
        set(
          6,
          'obs',
          'Publicado para 9 de 12 familias; 3 quedan fuera hasta explicar su diferencia.',
        )
        open = [
          {
            fam: 'aliaga',
            t: 'Familia Aliaga · diferencia de −1,2 M CLP',
            d: 'Movimiento sin clasificar del 16 sep. Ticket VAL-0205: espera tu respuesta, vence hoy a las 18:00.',
            tag: 'Espera tu respuesta',
            cls: 'w',
            href: '/cliente/clivalidar',
          },
          {
            fam: 'pehuen',
            t: 'Inversiones Pehuén · diferencia de +0,7 M CLP',
            d: 'Dos movimientos con la misma referencia. Ticket VAL-0206: espera tu respuesta, vence mañana.',
            tag: 'Espera tu respuesta',
            cls: 'w',
            href: '/cliente/clivalidar',
          },
          {
            fam: 'lirquen',
            t: 'Fundación Lirquén · diferencia de −4,4 M CLP',
            d: 'varenne la investiga con Credicorp Capital; no necesita nada de ti por ahora.',
            tag: 'La trabaja varenne',
            cls: '',
            href: '/cliente/main',
          },
        ]
      } else {
        open = [
          {
            fam: null,
            t: 'Diferencia menor resuelta al día siguiente',
            d: 'Precio de un fondo publicado tarde por la administradora. Sin efecto en el cierre mensual.',
            tag: 'Resuelto',
            cls: '',
            href: '/cliente/precios',
          },
        ]
      }
    } else if (x.kind === 'run') {
      tag = 'En curso'
      tagCls = 'a'
      set(2, 'obs', '37 de 40 carteras cuadran · 3 siguen con la diferencia de ayer')
      set(5, 'run', 'En curso · termina cerca de las 10:55', '10:40')
      set(
        6,
        'pend',
        'Parcial publicado a las 09:30 para 9 de 12 familias. El completo espera dos respuestas tuyas.',
        '—',
      )
      open = [
        {
          fam: 'aliaga',
          t: 'Familia Aliaga · responder el ticket VAL-0205',
          d: 'Sin tu respuesta antes de las 18:00 la familia queda fuera del cierre de hoy.',
          tag: 'Vence hoy 18:00',
          cls: 'e',
          href: '/cliente/clivalidar',
        },
        {
          fam: 'pehuen',
          t: 'Inversiones Pehuén · responder el ticket VAL-0206',
          d: 'Vence mañana a las 18:00; mientras tanto la diferencia queda sin explicar.',
          tag: 'Espera tu respuesta',
          cls: 'w',
          href: '/cliente/clivalidar',
        },
        {
          fam: 'lirquen',
          t: 'Fundación Lirquén · diferencia de −4,4 M CLP',
          d: 'varenne espera el detalle de Credicorp Capital, comprometido para hoy a las 15:00.',
          tag: 'La trabaja varenne',
          cls: '',
          href: '/cliente/main',
        },
      ]
    }
    if (famId)
      open = open.filter(function (o) {
        return !o.fam || o.fam === famId
      })
    const dn = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes'][(M.dow0 + selD - 1) % 7]
    const day = {
      title:
        x.kind === 'run'
          ? 'Hoy, ' + dn + ' ' + selD + ': van 5 de 7 pasos y falta publicar el cierre completo.'
          : 'El ' +
            dn +
            ' ' +
            selD +
            ' de ' +
            M.lower +
            ' el cierre se publicó a las ' +
            pub +
            (x.kind === 'late' ? ', tarde.' : '.'),
      sub: 'Paso a paso, con la hora y quién lo hizo · compromiso de publicación 09:30',
      tag: tag,
      tagCls: tagCls,
      steps: steps,
      open: open,
      clean: open.length === 0,
      openLbl: x.kind === 'run' ? 'Lo que falta hoy' : 'Lo que no se hizo o quedó abierto',
    }
    /* compromisos: serie de ocho meses (feb a sep); se muestran los seis que terminan en el mes elegido */
    const SL = [
      [
        'Cierre diario publicado antes de las 09:30',
        'cada día hábil',
        95,
        [100, 95.5, 100, 95.2, 100, 100, 95.2, 92.9],
        {
          7: 'El 8 sep MBI entregó su cartola a las 09:55.',
          6: 'El 19 ago un custodio entregó tarde.',
        },
      ],
      [
        'Precios cargados antes de las 08:00',
        'cada día hábil',
        98,
        [100, 100, 100, 95.5, 100, 100, 100, 100],
        { 7: 'Sin atrasos. Tres instrumentos ilíquidos tienen precio semanal.' },
      ],
      [
        'Cartolas de custodios procesadas en menos de 2 horas',
        'desde que llegan',
        95,
        [98.1, 97.4, 99.0, 96.8, 98.2, 98.8, 97.1, 97.6],
        {},
      ],
      [
        'Cartola mensual entregada al día hábil 5',
        'mes anterior, por familia',
        95,
        [100, 100, 100, 97, 100, 100, 96, 94],
        { 7: 'Lirquén y Aliaga cerraron agosto tarde por diferencias sin respuesta.' },
      ],
      [
        'Primera respuesta a tus solicitudes en menos de 4 horas',
        'horas hábiles',
        90,
        [94, 92, 97, 95, 93, 98, 95, 96],
        {},
      ],
      [
        'Diferencias resueltas en menos de 3 días hábiles',
        'desde que se detectan',
        90,
        [93, 95, 91, 94, 92, 95, 91, 86],
        { 7: 'Tres casos esperaron más de dos días una respuesta de Pondera.' },
      ],
    ]
    const slas = SL.map(function (r, ri) {
      const win = r[3].slice(M.mi - 5, M.mi + 1)
      const v = ri === 0 ? pct : win[5]
      win[5] = v
      const ok = v >= r[2]
      return {
        name: r[0],
        sub: r[1],
        meta: r[2] + ' %',
        res: self.vxN(v, 1) + ' %',
        det: ri === 0 ? onTime.length + ' de ' + closed.length + ' días' : '',
        cls: ok ? '' : 'vx-warn',
        tag: ok ? 'Cumple' : 'Bajo la meta',
        tagCls: ok ? '' : 'w',
        why:
          r[4][M.mi] || (ok ? 'Sin incidencias en el mes.' : 'Bajo la meta por un caso puntual.'),
        trLbl:
          'Últimos seis meses: ' +
          win
            .map(function (w) {
              return self.vxN(w, 0) + ' %'
            })
            .join(', '),
        tr: win.map(function (w, i) {
          return {
            h: Math.max(4, ((w - 80) / 20) * 26).toFixed(0) + 'px',
            cls: (i === 5 ? 'cur' : '') + (w < r[2] ? ' lo' : ''),
          }
        }),
      }
    })
    const nLow = slas.filter(function (r) {
      return r.tag !== 'Cumple'
    }).length
    const CA = [
      ['Precio desfasado', 'instrumentos ilíquidos sin precio del día', 9, 'Mercado', 8, 'q'],
      [
        'Movimiento sin clasificar',
        'glosa del custodio que varenne no reconoce',
        6,
        'Cliente',
        4,
        'w',
      ],
      ['Cartola tardía o incompleta', 'el custodio entrega fuera de hora', 3, 'Custodio', 3, 'q'],
      ['Evento corporativo mal fechado', 'cupones, dividendos y canjes', 2, 'Custodio', 2, 'q'],
      ['Error de carga', 'archivo procesado dos veces por varenne', 1, 'varenne', 1, 'e'],
    ].map(function (c) {
      const n = Math.max(1, Math.round(c[2] * M.k))
      return {
        name: c[0],
        sub: c[1],
        nn: n,
        n: String(n),
        src: c[3],
        dn: isSep ? c[4] : n,
        barCls: c[5],
      }
    })
    const nCa = CA.reduce(function (a, c) {
        return a + c.nn
      }, 0),
      nDone = CA.reduce(function (a, c) {
        return a + c.dn
      }, 0)
    CA.forEach(function (c) {
      c.bar = ((c.nn / CA[0].nn) * 100).toFixed(0) + '%'
      c.done = c.dn + ' de ' + c.nn
    })
    const cd = nC * closed.length
    return Object.assign(this.fbCommon(), {
      fb: this.fbBuild([
        {
          id: 'scope',
          label: 'Alcance',
          search: true,
          groups: [
            {
              label: '',
              items: [{ id: 'firma', name: 'Toda la firma', sub: '12 familias · 40 carteras' }],
            },
            {
              label: 'Familias',
              items: D.fams.map(function (f) {
                return { id: f.key, name: f.name, sub: f.sub }
              }),
            },
          ],
        },
        {
          id: 'mon',
          label: 'Período',
          groups: [
            {
              label: '',
              items: Object.keys(MONS).map(function (k) {
                return { id: k, name: MONS[k].name, sub: MONS[k].sub }
              }),
            },
          ],
        },
      ]),
      headline:
        'varenne Ops publicó a tiempo ' +
        onTime.length +
        ' de ' +
        closed.length +
        ' cierres de ' +
        M.lower +
        (pct < 95
          ? ': ' + self.vxN(pct, 1) + ' %, bajo la meta de 95 %.'
          : ': ' + self.vxN(pct, 1) + ' %, sobre la meta de 95 %.'),
      meta:
        (ent.level === 'firma' ? 'Toda la firma' : ent.name) +
        ' · ' +
        nC +
        (nC === 1 ? ' cartera' : ' carteras') +
        ' · 3 custodios · ' +
        M.name.toLowerCase() +
        ', ' +
        M.sub +
        ' · datos de ejemplo',
      perName: M.name.toLowerCase(),
      kpis: [
        {
          l: 'Cierres publicados a tiempo',
          v: onTime.length + ' de ' + closed.length,
          u: '',
          s: self.vxN(pct, 1) + ' % · meta 95 %',
          cls: pct < 95 ? 'vx-warn' : '',
        },
        {
          l: 'Hora media de publicación',
          v: hh(avg),
          u: '',
          s: 'compromiso 09:30' + (lateDay ? ' · el más tardío, 10:42 el día ' + lateDay.d : ''),
          cls: '',
        },
        {
          l: 'Conciliación sin intervención',
          v: self.vxN(M.auto, 1) + ' %',
          u: '',
          s:
            self.vxN((cd * M.auto) / 100, 0) +
            ' de ' +
            self.vxN(cd, 0) +
            ' carteras-día cuadraron solas',
          cls: '',
        },
        {
          l: isSep ? 'Diferencias abiertas hoy' : 'Diferencias abiertas al cierre',
          v: isSep ? '3' : '0',
          u: isSep ? 'carteras' : '',
          s: isSep ? '6,3 M CLP · 2 esperan tu respuesta' : 'todas se resolvieron dentro del mes',
          cls: isSep ? 'vx-warn' : '',
        },
        {
          l: 'Tickets hacia tu equipo',
          v: isSep ? '4' : '0',
          u: 'abiertos',
          s: isSep
            ? '1 vence hoy · respondes en 1,4 días'
            : Math.round((11 * M.k) / 0.8) + ' respondidos en el mes',
          cls: '',
        },
      ],
      calTitle:
        (lateDay
          ? 'Un solo cierre salió tarde, el día ' + lateDay.d + '; '
          : 'Ningún cierre salió tarde; ') +
        closed.filter(function (d) {
          return d.kind === 'obs'
        }).length +
        ' salieron a tiempo con observaciones.',
      cells: cells,
      day: day,
      slaTitle:
        nLow === 0
          ? 'Los seis compromisos del servicio se cumplen.'
          : 6 -
            nLow +
            ' de 6 compromisos se cumplen; ' +
            nLow +
            (nLow === 1 ? ' va' : ' van') +
            ' bajo su meta.',
      slaCols: 'minmax(260px,2.4fr) 64px 110px 120px 80px minmax(220px,2.2fr)',
      slas: slas,
      qTitle:
        'De ' +
        nCa +
        ' diferencias de ' +
        M.lower +
        ', 1 fue error de varenne; ' +
        nDone +
        ' ya están resueltas.',
      qNote:
        'Origen dice dónde nace la diferencia, no quién la resuelve: varenne las trabaja todas. Las que nacen en el cliente necesitan una respuesta tuya por ticket.',
      causes: CA,
    })
  }
}

export default Component
