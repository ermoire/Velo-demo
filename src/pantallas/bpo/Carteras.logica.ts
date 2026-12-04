// @ts-nocheck
// Origen: Carteras.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = {
      ids: this.data().all.slice(),
      asOpen: false,
      asClosing: false,
      asTab: 'q',
      asQ: '',
      draft: [],
      au: null,
      auClosing: false,
      pmBy: 'cartera',
      pmAll: false,
      pmFav: false,
      pmSort: 'aum',
      pmFo: false,
      pmFOut: false,
      pmDr: null,
      pmFtab: 'm',
      pmQ: '',
      pmFm: {},
      pmFc: {},
      pmFt: {},
      pmFs: 'all',
      pmFull: false,
      pmOpen: {},
      fav: { 'ACC-1180': true, 'ACC-2210': true, 'ACC-4471': true },
      undoFav: null,
      tab: 'expo',
      view: 'cls',
      all: false,
      dr: null,
      full: false,
      toast: '',
      hasUndo: false,
      dtOpen: false,
      xpOpen: false,
      xpMode: 'lote',
      xpOne: null,
      xpSel: null,
      xpQ: '',
      xpZip: true,
      per: 'ytd',
      from: '2026-01-01',
      to: '2026-08-31',
    }
    this.bindKeys()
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

  // ================= motor compartido: datos de ejemplo, cálculo, selector de alcance =================
  // Datos de ejemplo deterministas: 12 carteras x 32 meses (ene 2024 a ago 2026). Todo lo que se ve se deriva de acá.
  data() {
    if (this._D) return this._D
    const D = {
      months: 32,
      idx: {
        RFL: [
          0.19, 1.214, 0.81, 0.527, -0.056, 0.089, 0.836, 0.455, 0.626, 0.351, 0.602, 0.205, 0.758,
          1.284, 0.49, 0.3, 0.295, 0.266, -0.032, 0.306, 0.88, 0.713, 0.131, 0.076, 0.779, 1.072,
          1.065, 0.2, 0.206, 0.397, 0.153, 0.45,
        ],
        RFI: [
          0.339, -0.267, 0.326, -1.917, 0.221, 0.773, -0.501, -0.071, 1.957, 0.436, 2.0, 0.5,
          -0.578, -0.16, 0.27, 0.803, 1.368, 1.341, -0.105, 0.327, 0.137, 1.114, 0.527, -0.703,
          0.268, 0.206, 0.508, -0.1, 0.578, 0.646, 0.756, 0.2,
        ],
        RVL: [
          4.447, -3.332, -1.183, 6.281, 2.879, -0.736, 2.117, -6.192, 7.354, -1.493, 2.154, -4.072,
          4.645, -4.137, -3.028, -2.2, 4.525, -1.776, 1.795, 2.533, 8.184, 3.152, 10.536, -3.782,
          3.7, 0.99, 2.735, -4.1, 0.494, 6.279, -0.291, -0.8,
        ],
        RVI: [
          4.065, -0.581, -2.101, 7.109, 4.926, 3.633, -2.11, -4.111, 5.942, 2.596, -3.3, -0.759,
          4.263, -4.996, -0.116, -5.0, 1.57, 0.085, 3.473, 4.093, -1.61, 4.31, 5.716, 0.305, 4.511,
          2.599, -1.54, -3.3, 1.2, 3.581, 0.018, 0.9,
        ],
        ALT: [
          0.288, 1.13, 0.826, 0.117, 0.796, 0.226, -0.11, 1.276, 1.044, 0.511, 0.821, -0.127, 0.166,
          0.339, 1.233, 1.36, 0.557, -0.002, 0.456, 0.371, 0.609, 0.982, -0.287, 0.259, 0.86, 1.191,
          0.724, 0.217, 1.06, 0.453, 0.416, 0.55,
        ],
        CAJ: [
          0.466, 0.542, 0.478, 0.487, 0.535, 0.477, 0.469, 0.449, 0.466, 0.498, 0.512, 0.461, 0.394,
          0.457, 0.4, 0.409, 0.447, 0.451, 0.412, 0.429, 0.421, 0.454, 0.443, 0.362, 0.406, 0.365,
          0.335, 0.406, 0.339, 0.412, 0.367, 0.38,
        ],
      },
      mand: {
        C: {
          n: 'Pondera Conservador',
          w: [55, 15, 7, 8, 3, 12],
          lo: [45, 10, 0, 3, 0, 5],
          hi: [65, 20, 12, 12, 6, 20],
        },
        B: {
          n: 'Pondera Balanceado',
          w: [30, 14, 14, 24, 10, 8],
          lo: [22, 8, 8, 16, 5, 2],
          hi: [38, 20, 20, 30, 15, 12],
        },
        G: {
          n: 'Pondera Crecimiento',
          w: [12, 8, 22, 40, 12, 6],
          lo: [8, 3, 15, 30, 5, 2],
          hi: [20, 12, 30, 50, 20, 10],
        },
      },
      inst: [
        ['Depósito a plazo Banco Estado', 'Depósito', 0, 'CLP', 0.35, 0.3, 1],
        ['Bono BCU-0300-01-28', 'Bono soberano', 0, 'UF', 1.1, 0.0, 1],
        ['Bono BTP-0450-03-30', 'Bono soberano', 0, 'CLP', 1.0, 0.1, 1],
        ['Fondo Moneda Renta CLP · I', 'Fondo mutuo', 0, 'CLP', 0.9, 0.5, 0],
        ['Bono Banco Santander serie K 2029', 'Bono bancario', 0, 'UF', 1.05, 0.3, 1],
        ['Bono CMPC 2031', 'Bono corporativo', 0, 'UF', 1.2, 0.4, 1],
        ['Fondo Deuda Latam USD · B', 'Fondo mutuo', 1, 'USD', 1.0, 0.4, 0],
        ['iShares Core US Aggregate Bond ETF', 'ETF', 1, 'USD', 0.9, 0.0, 0],
        ['Bono Tesoro EE. UU. 2032', 'Bono soberano', 1, 'USD', 0.8, -0.1, 1],
        ['Banco de Chile · acción', 'Acción', 2, 'CLP', 1.15, 1.0, 1],
        ['SQM-B · acción', 'Acción', 2, 'CLP', 1.6, -2.0, 1],
        ['Falabella · acción', 'Acción', 2, 'CLP', 1.3, 0.5, 1],
        ['Copec · acción', 'Acción', 2, 'CLP', 0.9, 0.2, 1],
        ['Fondo Compass Acciones Chile · A', 'Fondo mutuo', 2, 'CLP', 1.0, 0.6, 0],
        ['Vanguard Total Stock Market ETF', 'ETF', 3, 'USD', 1.05, 0.5, 0],
        ['iShares Core MSCI EM', 'ETF', 3, 'USD', 1.1, -0.5, 0],
        ['iShares MSCI ACWI ETF', 'ETF', 3, 'USD', 1.0, 0.0, 0],
        ['Fondo Global Equities UCITS', 'Fondo mutuo', 3, 'EUR', 0.95, 0.8, 0],
        ['FIP CHL Infraestructura', 'Fondo privado', 4, 'CLP', 0.9, 1.5, 0],
        ['Fondo Inmobiliario Rentas IV · B', 'Fondo de inversión', 4, 'CLP', 1.1, 0.8, 0],
        ['Fondo Deuda Privada Chile II', 'Fondo privado', 4, 'CLP', 0.8, 1.2, 0],
        ['Fondo Private Equity Andino', 'Fondo privado', 4, 'USD', 1.2, 1.0, 0],
        ['Caja CLP', 'Caja', 5, 'CLP', 1.0, 0.0, 0],
        ['Caja USD', 'Caja', 5, 'USD', 1.0, 0.0, 0],
        ['Otras posiciones · renta fija local', 'Otras', 0, 'CLP', 1.0, 0.0, 0],
        ['Otras posiciones · renta fija internacional', 'Otras', 1, 'USD', 1.0, 0.0, 0],
        ['Otras posiciones · renta variable local', 'Otras', 2, 'CLP', 1.0, 0.0, 0],
        ['Otras posiciones · renta variable internacional', 'Otras', 3, 'USD', 1.0, 0.0, 0],
        ['Otras posiciones · alternativos', 'Otras', 4, 'CLP', 1.0, 0.0, 0],
        ['Otras posiciones · caja', 'Otras', 5, 'CLP', 1.0, 0.0, 0],
      ],
      p: [
        {
          id: 'ACC-2210',
          n: 'Fundación Lirquén',
          s: 'Lirquén',
          m: 'C',
          sep: 7102.8,
          acc: 9,
          cust: { BTG: 64, SAM: 36 },
          al: [62.5, 11.0, 3.9, 6.8, 1.6, 14.2],
          dr: [1.0, 0.2, 0.4, 0.8, 0.2, -2.6],
          a: [
            0.013, -0.026, -0.053, 0.082, -0.017, -0.189, 0.107, -0.05, -0.051, 0.014, 0.096, 0.093,
            -0.171, 0.228, 0.105, 0.196, 0.097, 0.165, 0.257, 0.054, 0.08, 0.091, 0.112, -0.057,
            0.048, 0.062, -0.007, 0.041, 0.04, 0.06, -0.035, 0.031,
          ],
          fl: [
            0.0, 0.0, 0.0, 0.0, 0.0, 120.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0,
            80.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 60.0, 0.0, 0.0, -40.0, 0.0, 0.0,
          ],
          aum: [
            5547.8, 5596.0, 5619.5, 5634.9, 5699.9, 5738.1, 5874.1, 5904.9, 5876.5, 5974.3, 6001.2,
            6043.2, 6042.4, 6095.4, 6112.9, 6129.9, 6131.0, 6190.9, 6298.7, 6342.1, 6395.3, 6465.5,
            6549.5, 6647.9, 6627.3, 6707.6, 6777.3, 6890.5, 6865.7, 6896.2, 6936.4, 6950.3, 6977.2,
          ],
          h: [
            [0, 0.32],
            [1, 0.28],
            [2, 0.18],
            [3, 0.12],
            [24, 0.1],
            [6, 0.55],
            [8, 0.25],
            [25, 0.2],
            [13, 0.5],
            [9, 0.3],
            [26, 0.2],
            [14, 0.6],
            [16, 0.3],
            [27, 0.1],
            [20, 0.7],
            [28, 0.3],
            [22, 0.8],
            [23, 0.2],
            [29, 0.0],
          ],
          fav: 1,
          mis: 1,
          cl: 31,
          tp: 'Fundación',
        },
        {
          id: 'ACC-3310',
          n: 'Inversiones Pehuén',
          s: 'Pehuén',
          m: 'B',
          sep: 5214.0,
          acc: 5,
          cust: { BTG: 58, CRE: 42 },
          al: [29.4, 13.2, 13.6, 24.6, 10.4, 8.8],
          dr: [-1.0, 0.4, 0.6, 0.7, 0.0, -0.7],
          a: [
            -0.284, 0.238, -0.111, -0.031, -0.053, 0.291, 0.318, -0.335, 0.167, 0.232, -0.223,
            0.095, -0.056, 0.166, -0.041, -0.154, 0.057, -0.348, -0.221, 0.215, -0.224, -0.076,
            0.063, -0.198, 0.19, 0.171, 0.079, -0.15, 0.059, -0.055, 0.032, 0.107,
          ],
          fl: [
            0.0, 0.0, 0.0, 150.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 210.0, 0.0, 0.0, 0.0,
            0.0, 0.0, 0.0, 0.0, 0.0, -90.0, 0.0, 0.0, 0.0, 0.0, 140.0, 0.0, 0.0, 120.0, 0.0,
          ],
          aum: [
            3615.4, 3669.1, 3673.3, 3659.7, 3901.0, 3966.1, 4015.9, 4028.5, 3952.1, 4079.6, 4116.4,
            4111.1, 4090.5, 4164.6, 4325.5, 4318.9, 4263.1, 4324.5, 4312.7, 4352.3, 4428.9, 4469.3,
            4554.4, 4602.4, 4571.3, 4671.0, 4737.9, 4765.5, 4838.0, 4871.5, 4967.5, 5098.4, 5121.8,
          ],
          h: [
            [3, 0.25],
            [1, 0.22],
            [4, 0.2],
            [2, 0.15],
            [24, 0.18],
            [6, 0.5],
            [7, 0.3],
            [25, 0.2],
            [9, 0.4],
            [13, 0.35],
            [26, 0.25],
            [14, 0.55],
            [15, 0.2],
            [16, 0.15],
            [27, 0.1],
            [18, 0.5],
            [19, 0.3],
            [28, 0.2],
            [22, 0.9],
            [23, 0.1],
            [29, 0.0],
          ],
          fav: 0,
          mis: 1,
          cl: 31,
          tp: 'Sociedad',
        },
        {
          id: 'ACC-4471',
          n: 'Familia Aliaga',
          s: 'Aliaga',
          m: 'G',
          sep: 6480.2,
          acc: 6,
          cust: { BTG: 47, CRE: 33, MBI: 20 },
          al: [14.2, 6.1, 20.4, 40.5, 12.2, 6.6],
          dr: [-1.2, 0.0, -0.5, 1.6, 0.4, -0.3],
          a: [
            0.444, -0.113, 0.556, 0.378, -0.36, 0.052, -0.13, -0.127, -0.076, -0.257, 0.121, 0.079,
            0.224, -0.051, 0.598, -0.225, -0.162, -0.334, 0.199, -0.121, -0.319, 0.036, -0.062,
            -0.377, 0.258, 0.584, 0.237, -0.9, 0.062, -0.35, -0.2, -0.55,
          ],
          fl: [
            0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 260.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, -150.0,
            0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, -210.0, 0.0, 0.0, 0.0, 0.0, -130.0, 0.0, -180.0,
          ],
          aum: [
            5187.2, 5351.2, 5309.1, 5293.5, 5534.7, 5666.6, 5750.0, 5985.1, 5811.2, 6061.3, 6098.9,
            6076.8, 6013.4, 6196.1, 6025.7, 6034.0, 5737.9, 5835.5, 5804.9, 5923.9, 6054.6, 6118.3,
            6288.0, 6576.8, 6505.6, 6498.5, 6638.4, 6671.4, 6467.6, 6523.8, 6566.2, 6559.2, 6365.6,
          ],
          h: [
            [3, 0.35],
            [1, 0.25],
            [5, 0.2],
            [24, 0.2],
            [6, 0.6],
            [7, 0.2],
            [25, 0.2],
            [9, 0.35],
            [10, 0.25],
            [12, 0.2],
            [26, 0.2],
            [14, 0.45],
            [15, 0.25],
            [16, 0.2],
            [27, 0.1],
            [18, 0.45],
            [19, 0.3],
            [21, 0.15],
            [28, 0.1],
            [22, 0.85],
            [23, 0.15],
            [29, 0.0],
          ],
          fav: 1,
          mis: 1,
          cl: 31,
          tp: 'Familia',
        },
        {
          id: 'ACC-1180',
          n: 'Familia Rojas',
          s: 'Rojas',
          m: 'B',
          sep: 9519.4,
          acc: 5,
          cust: { BTG: 52, CRE: 31, MBI: 17 },
          al: [28.9, 12.6, 12.8, 25.9, 15.6, 4.2],
          dr: [-1.5, 0.3, 0.0, 0.8, 1.2, -0.8],
          a: [
            -0.067, 0.193, 0.034, 0.261, 0.156, 0.047, 0.193, 0.059, 0.225, 0.014, -0.145, 0.008,
            -0.308, 0.128, 0.033, -0.009, -0.094, 0.247, -0.091, -0.071, -0.382, -0.103, 0.14,
            0.042, 0.065, 0.116, 0.017, 0.081, 0.165, 0.161, 0.193, 0.338,
          ],
          fl: [
            0.0, 0.0, 0.0, 0.0, 200.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 150.0, 0.0, 0.0, 0.0, 0.0,
            0.0, 250.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 180.0, 0.0, 0.0, 120.0, 0.0, 90.0,
          ],
          aum: [
            6478.3, 6588.5, 6593.1, 6578.2, 6761.5, 7088.5, 7160.2, 7173.8, 7065.9, 7298.0, 7348.0,
            7344.2, 7300.9, 7564.8, 7472.8, 7466.9, 7381.3, 7476.4, 7500.5, 7829.1, 7944.6, 8004.6,
            8154.8, 8408.2, 8371.6, 8543.6, 8661.3, 8886.3, 8781.1, 8851.1, 9164.7, 9199.5, 9353.0,
          ],
          h: [
            [3, 0.32],
            [1, 0.26],
            [2, 0.14],
            [24, 0.28],
            [6, 0.55],
            [7, 0.3],
            [25, 0.15],
            [9, 0.4],
            [13, 0.3],
            [12, 0.15],
            [26, 0.15],
            [14, 0.5],
            [16, 0.25],
            [15, 0.15],
            [27, 0.1],
            [18, 0.4],
            [19, 0.36],
            [20, 0.14],
            [28, 0.1],
            [22, 0.8],
            [23, 0.2],
            [29, 0.0],
          ],
          fav: 1,
          mis: 1,
          cl: 31,
          tp: 'Familia',
        },
        {
          id: 'ACC-2905',
          n: 'Familia Bravo Contreras',
          s: 'Bravo Contreras',
          m: 'B',
          sep: 3890.6,
          acc: 4,
          cust: { BTG: 44, SAM: 31, MBI: 25 },
          al: [31.2, 13.8, 13.1, 22.7, 9.6, 9.6],
          dr: [0.4, -0.2, 0.3, 0.1, -0.2, -0.4],
          a: [
            -0.157, -0.277, 0.121, -0.26, 0.098, 0.16, -0.157, 0.124, 0.007, 0.308, -0.348, -0.103,
            -0.474, -0.38, -0.151, -0.098, -0.188, 0.093, -0.018, -0.021, 0.138, 0.091, 0.213,
            0.288, -0.16, 0.067, -0.276, -0.203, 0.36, 0.36, -0.094, -0.329,
          ],
          fl: [
            0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, -80.0, 0.0, 0.0, 0.0, 0.0, 0.0,
            0.0, 0.0, 0.0, 120.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 90.0, 0.0, 0.0, 0.0,
          ],
          aum: [
            2879.6, 2926.0, 2914.3, 3010.3, 3078.5, 3134.5, 3169.8, 3164.7, 3119.1, 3214.8, 3246.3,
            3238.0, 3135.3, 3179.0, 3124.2, 3116.0, 3077.5, 3114.3, 3119.5, 3154.5, 3202.6, 3363.4,
            3433.1, 3542.2, 3535.5, 3600.2, 3648.1, 3656.3, 3602.6, 3728.4, 3817.4, 3820.9, 3821.8,
          ],
          h: [
            [3, 0.3],
            [2, 0.25],
            [4, 0.2],
            [1, 0.15],
            [24, 0.1],
            [6, 0.5],
            [8, 0.3],
            [25, 0.2],
            [9, 0.4],
            [11, 0.3],
            [13, 0.2],
            [26, 0.1],
            [14, 0.5],
            [17, 0.3],
            [15, 0.1],
            [27, 0.1],
            [19, 0.5],
            [20, 0.3],
            [28, 0.2],
            [22, 0.7],
            [23, 0.3],
            [29, 0.0],
          ],
          fav: 0,
          mis: 0,
          cl: 31,
          tp: 'Familia',
        },
        {
          id: 'ACC-3721',
          n: 'Agrícola Nahuelbuta',
          s: 'Nahuelbuta',
          m: 'G',
          sep: 3412.3,
          acc: 3,
          cust: { CRE: 71, MBI: 29 },
          al: [13.0, 6.6, 22.1, 39.3, 11.2, 7.8],
          dr: [0.6, 0.2, -0.6, 1.0, -0.4, -0.8],
          a: [
            -0.024, -0.152, 0.428, -0.252, -0.046, 0.3, -0.495, 0.375, 0.167, -0.078, -0.074, 0.374,
            0.137, 0.105, 0.49, 0.117, -0.132, 0.238, -0.148, -0.097, 0.832, 0.226, -0.519, 0.11,
            -0.184, -0.069, -0.367, 0.256, 0.173, 0.73, 0.121, 0.007,
          ],
          fl: [
            0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 90.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 140.0,
            0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, -60.0, 0.0, 0.0, 0.0, 0.0, 110.0, 0.0,
          ],
          aum: [
            2235.5, 2295.7, 2276.7, 2267.1, 2356.1, 2419.7, 2461.3, 2441.6, 2473.0, 2585.4, 2606.1,
            2591.5, 2572.1, 2648.1, 2579.4, 2580.1, 2526.5, 2710.2, 2711.5, 2757.7, 2819.2, 2881.3,
            2966.7, 3089.4, 3071.0, 3153.2, 3140.5, 3137.1, 3077.5, 3107.7, 3223.4, 3340.3, 3352.0,
          ],
          h: [
            [1, 0.35],
            [5, 0.3],
            [3, 0.2],
            [24, 0.15],
            [6, 0.6],
            [7, 0.25],
            [25, 0.15],
            [12, 0.4],
            [10, 0.25],
            [9, 0.2],
            [26, 0.15],
            [14, 0.5],
            [15, 0.3],
            [16, 0.1],
            [27, 0.1],
            [18, 0.5],
            [21, 0.3],
            [28, 0.2],
            [22, 0.9],
            [23, 0.1],
            [29, 0.0],
          ],
          fav: 0,
          mis: 0,
          cl: 31,
          tp: 'Sociedad',
        },
        {
          id: 'ACC-4102',
          n: 'Familia Undurraga',
          s: 'Undurraga',
          m: 'G',
          sep: 2980.0,
          acc: 3,
          cust: { BTG: 68, CRE: 32 },
          al: [9.8, 4.6, 33.1, 36.4, 6.9, 9.2],
          dr: [-2.2, -0.8, 5.5, 1.9, -1.0, -3.4],
          a: [
            -0.178, -0.277, 0.103, -0.117, -0.0, 0.238, 0.197, 0.161, 0.11, -0.045, 0.053, 0.174,
            0.074, 0.374, 0.151, 0.224, 0.127, 0.171, -0.083, -0.313, -0.472, -0.494, -0.136, 0.011,
            0.367, 0.475, -0.224, -0.057, 0.236, 0.22, 0.396, 0.103,
          ],
          fl: [
            0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 150.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0,
            0.0, 0.0, 200.0, 0.0, 0.0, 0.0, 0.0, 0.0, 180.0, 0.0, 0.0, 0.0, 320.0, 0.0, 0.0,
          ],
          aum: [
            1501.4, 1539.6, 1524.9, 1513.5, 1575.0, 1618.2, 1645.0, 1643.3, 1600.3, 1672.1, 1836.1,
            1828.1, 1810.8, 1863.1, 1819.8, 1814.2, 1778.4, 1813.8, 1813.4, 1845.5, 2082.7, 2101.4,
            2148.5, 2245.6, 2230.0, 2302.0, 2529.0, 2530.0, 2474.0, 2499.8, 2900.1, 2914.3, 2927.3,
          ],
          h: [
            [3, 0.4],
            [2, 0.3],
            [1, 0.2],
            [24, 0.1],
            [6, 0.6],
            [7, 0.2],
            [25, 0.2],
            [9, 0.72],
            [10, 0.2],
            [13, 0.05],
            [26, 0.03],
            [14, 0.4],
            [16, 0.3],
            [15, 0.2],
            [27, 0.1],
            [19, 0.55],
            [18, 0.3],
            [28, 0.15],
            [22, 0.9],
            [23, 0.1],
            [29, 0.0],
          ],
          fav: 0,
          mis: 1,
          cl: 31,
          tp: 'Familia',
        },
        {
          id: 'ACC-1512',
          n: 'Sucesión Lagos',
          s: 'Lagos',
          m: 'C',
          sep: 1985.0,
          acc: 2,
          cust: { BTG: 100 },
          al: [58.6, 13.2, 5.8, 7.4, 2.6, 12.4],
          dr: [0.8, -0.3, 0.2, 0.3, 0.1, -1.1],
          a: [
            0.064, 0.13, 0.074, 0.082, 0.035, 0.265, 0.08, 0.086, -0.035, 0.12, 0.221, 0.096, 0.125,
            0.193, -0.145, 0.056, 0.029, 0.143, -0.008, 0.099, 0.071, 0.178, 0.002, 0.017, -0.001,
            -0.17, 0.04, -0.01, 0.075, 0.264, -0.129, 0.027,
          ],
          fl: [
            0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, -50.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0,
            0.0, 0.0, 0.0, 0.0, 40.0, 0.0, 0.0, 0.0, 0.0, 0.0, -30.0, 0.0, 0.0, 0.0, 0.0,
          ],
          aum: [
            1634.8, 1649.9, 1659.4, 1666.0, 1685.3, 1697.4, 1709.9, 1718.4, 1712.4, 1691.2, 1700.6,
            1714.6, 1714.5, 1734.6, 1738.9, 1739.4, 1737.3, 1753.1, 1760.6, 1768.1, 1783.7, 1803.1,
            1868.1, 1894.1, 1889.7, 1911.6, 1927.1, 1943.1, 1905.1, 1914.2, 1940.4, 1942.5, 1949.9,
          ],
          h: [
            [0, 0.25],
            [1, 0.3],
            [2, 0.2],
            [3, 0.15],
            [24, 0.1],
            [6, 0.6],
            [8, 0.25],
            [25, 0.15],
            [9, 0.5],
            [13, 0.3],
            [26, 0.2],
            [14, 0.6],
            [16, 0.25],
            [27, 0.15],
            [20, 0.7],
            [28, 0.3],
            [22, 0.9],
            [23, 0.1],
            [29, 0.0],
          ],
          fav: 0,
          mis: 0,
          cl: 31,
          tp: 'Sucesión',
        },
        {
          id: 'ACC-2044',
          n: 'Familia Montt',
          s: 'Montt',
          m: 'B',
          sep: 2641.5,
          acc: 3,
          cust: { SAM: 62, MBI: 38 },
          al: [33.5, 7.1, 15.9, 23.8, 9.3, 10.4],
          dr: [1.6, -1.8, 0.6, 0.4, 0.2, -1.0],
          a: [
            0.176, -0.219, 0.141, 0.097, -0.101, 0.133, 0.245, 0.223, 0.285, 0.071, -0.183, -0.021,
            0.131, -0.167, -0.029, 0.056, -0.212, -0.251, -0.216, -0.038, -0.107, -0.071, 0.086,
            -0.095, 0.336, -0.091, -0.202, -0.076, 0.038, 0.201, 0.076, 0.532,
          ],
          fl: [
            0.0, 0.0, 0.0, 0.0, 0.0, 70.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 90.0, 0.0, 0.0,
            0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 60.0, 0.0, 0.0, 0.0, 0.0, -40.0, 0.0, 0.0, 50.0,
          ],
          aum: [
            1849.1, 1885.0, 1878.6, 1876.3, 1925.6, 1956.8, 2048.2, 2053.2, 2025.7, 2093.4, 2109.0,
            2107.1, 2094.1, 2135.9, 2103.6, 2190.7, 2167.0, 2192.3, 2188.5, 2208.7, 2242.0, 2265.1,
            2308.3, 2378.8, 2425.2, 2481.6, 2510.6, 2518.2, 2484.4, 2461.1, 2515.9, 2522.5, 2594.8,
          ],
          h: [
            [3, 0.3],
            [4, 0.25],
            [1, 0.2],
            [2, 0.15],
            [24, 0.1],
            [6, 0.6],
            [7, 0.25],
            [25, 0.15],
            [9, 0.35],
            [11, 0.3],
            [13, 0.25],
            [26, 0.1],
            [14, 0.45],
            [17, 0.3],
            [15, 0.15],
            [27, 0.1],
            [19, 0.45],
            [18, 0.35],
            [28, 0.2],
            [22, 0.8],
            [23, 0.2],
            [29, 0.0],
          ],
          fav: 0,
          mis: 0,
          cl: 31,
          tp: 'Familia',
        },
        {
          id: 'ACC-3390',
          n: 'Fundación Río Claro',
          s: 'Río Claro',
          m: 'C',
          sep: 1720.0,
          acc: 2,
          cust: { BTG: 55, SAM: 45 },
          al: [60.2, 12.4, 4.6, 6.9, 2.1, 13.8],
          dr: [0.6, 0.1, 0.2, 0.2, 0.0, -1.1],
          a: [
            -0.044, 0.065, -0.103, -0.054, -0.025, -0.058, 0.036, -0.251, -0.015, -0.242, -0.103,
            0.107, 0.173, 0.176, 0.058, 0.01, 0.386, 0.119, -0.038, 0.142, 0.056, 0.06, 0.036,
            0.019, 0.031, -0.06, 0.062, -0.074, 0.003, 0.062, -0.144, -0.07,
          ],
          fl: [
            0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 40.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0,
            0.0, 0.0, 0.0, 0.0, 0.0, 30.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, -20.0, 0.0,
          ],
          aum: [
            1361.5, 1372.6, 1379.6, 1382.7, 1396.8, 1406.0, 1411.8, 1418.2, 1408.5, 1432.4, 1435.2,
            1482.4, 1482.4, 1500.5, 1504.1, 1507.5, 1505.0, 1524.1, 1530.2, 1536.2, 1550.5, 1567.1,
            1587.0, 1639.6, 1635.8, 1655.3, 1670.5, 1684.8, 1676.8, 1683.6, 1703.2, 1684.8, 1689.6,
          ],
          h: [
            [0, 0.3],
            [1, 0.26],
            [2, 0.2],
            [3, 0.12],
            [24, 0.12],
            [6, 0.55],
            [7, 0.25],
            [25, 0.2],
            [13, 0.55],
            [9, 0.25],
            [26, 0.2],
            [14, 0.55],
            [16, 0.3],
            [27, 0.15],
            [20, 0.6],
            [28, 0.4],
            [22, 0.85],
            [23, 0.15],
            [29, 0.0],
          ],
          fav: 0,
          mis: 0,
          cl: 31,
          tp: 'Fundación',
        },
        {
          id: 'ACC-5001',
          n: 'Familia Echeverría',
          s: 'Echeverría',
          m: 'B',
          sep: 1900.0,
          acc: 2,
          cust: { CRE: 100 },
          al: [27.7, 15.1, 14.8, 25.6, 11.2, 5.6],
          dr: [-0.8, 0.5, 0.4, 0.2, 0.3, -0.6],
          a: [
            -0.084, 0.037, 0.128, -0.087, 0.214, 0.209, -0.057, 0.045, -0.126, 0.207, 0.208, 0.314,
            0.304, 0.115, 0.201, -0.108, -0.183, -0.065, 0.043, 0.126, -0.577, -0.052, 0.155, -0.31,
            -0.353, 0.082, 0.04, -0.008, 0.097, 0.162, 0.171, 0.14,
          ],
          fl: [
            0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 60.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0,
            -40.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 70.0, 0.0, 0.0, 0.0, 0.0, 0.0,
          ],
          aum: [
            1397.1, 1420.6, 1419.4, 1417.5, 1452.1, 1480.2, 1497.6, 1556.7, 1533.0, 1578.0, 1591.9,
            1596.7, 1592.2, 1626.7, 1606.7, 1608.2, 1588.1, 1607.2, 1567.3, 1585.9, 1612.4, 1621.4,
            1652.7, 1704.3, 1690.9, 1718.5, 1741.6, 1821.1, 1797.9, 1811.0, 1850.6, 1857.3, 1866.4,
          ],
          h: [
            [3, 0.3],
            [1, 0.25],
            [2, 0.2],
            [4, 0.15],
            [24, 0.1],
            [6, 0.5],
            [7, 0.3],
            [25, 0.2],
            [9, 0.4],
            [12, 0.25],
            [13, 0.2],
            [26, 0.15],
            [14, 0.5],
            [15, 0.22],
            [16, 0.18],
            [27, 0.1],
            [18, 0.42],
            [19, 0.38],
            [28, 0.2],
            [22, 0.8],
            [23, 0.2],
            [29, 0.0],
          ],
          fav: 0,
          mis: 0,
          cl: 30,
          tp: 'Familia',
        },
        {
          id: 'ACC-4480',
          n: 'Inmobiliaria Cuncumén',
          s: 'Cuncumén',
          m: 'G',
          sep: 1367.8,
          acc: 2,
          cust: { BTG: 60, CRE: 40 },
          al: [11.5, 7.4, 23.8, 36.1, 17.6, 3.6],
          dr: [0.2, 0.1, -0.3, 0.4, 0.9, -1.3],
          a: [
            -0.326, 0.449, 0.349, -0.315, -0.176, -0.051, 0.347, -0.752, -0.022, -0.053, 0.004,
            0.047, 0.212, -0.062, -0.217, 0.485, -0.409, 0.097, 0.355, -0.241, 0.592, -0.194, 0.134,
            -0.14, 0.399, 0.062, 0.388, 0.104, -0.179, -0.079, 0.507, -0.352,
          ],
          fl: [
            0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 50.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0,
            0.0, 0.0, 0.0, -30.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 60.0, 0.0, 0.0, 0.0, 0.0,
          ],
          aum: [
            944.7, 967.3, 965.1, 960.3, 997.4, 1023.0, 1037.0, 1037.4, 1000.8, 1094.4, 1103.4,
            1098.1, 1086.3, 1119.2, 1088.3, 1080.9, 1062.5, 1077.9, 1076.9, 1100.6, 1123.6, 1115.7,
            1144.0, 1198.8, 1188.7, 1227.4, 1247.4, 1255.5, 1289.8, 1297.9, 1335.7, 1343.7, 1343.6,
          ],
          h: [
            [1, 0.32],
            [5, 0.28],
            [3, 0.2],
            [24, 0.2],
            [6, 0.6],
            [7, 0.2],
            [25, 0.2],
            [9, 0.3],
            [10, 0.27],
            [11, 0.23],
            [26, 0.2],
            [14, 0.5],
            [15, 0.25],
            [16, 0.15],
            [27, 0.1],
            [19, 0.45],
            [18, 0.3],
            [21, 0.15],
            [28, 0.1],
            [22, 0.85],
            [23, 0.15],
            [29, 0.0],
          ],
          fav: 0,
          mis: 1,
          cl: 30,
          tp: 'Sociedad',
        },
      ],
    }
    D.CL = ['RFL', 'RFI', 'RVL', 'RVI', 'ALT', 'CAJ']
    D.cn = [
      'Renta fija local',
      'Renta fija internacional',
      'Renta variable local',
      'Renta variable internacional',
      'Alternativos',
      'Caja',
    ]
    D.cs = ['RF local', 'RF internacional', 'RV local', 'RV internacional', 'Alternativos', 'Caja']
    D.tone = ['var(--cl0)', 'var(--cl1)', 'var(--cl2)', 'var(--cl3)', 'var(--cl4)', 'var(--cl5)']
    D.toneFg = [
      'var(--cl0-fg)',
      'var(--cl1-fg)',
      'var(--cl2-fg)',
      'var(--cl3-fg)',
      'var(--cl4-fg)',
      'var(--cl5-fg)',
    ]
    D.mark = [
      'var(--cl0-mk)',
      'var(--cl1-mk)',
      'var(--cl2-mk)',
      'var(--cl3-mk)',
      'var(--cl4-mk)',
      'var(--cl5-mk)',
    ]
    D.mn = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
    D.cu = { BTG: 'BTG Pactual', CRE: 'Credicorp', MBI: 'MBI', SAM: 'Santander AM' }
    D.mandN = { C: 'conservador', B: 'balanceado', G: 'crecimiento' }
    D.bench = {}
    Object.keys(D.mand).forEach(function (k) {
      const w = D.mand[k].w
      D.bench[k] = []
      for (let m = 0; m < D.months; m++) {
        let v = 0
        for (let i = 0; i < 6; i++) v += (w[i] / 100) * D.idx[D.CL[i]][m]
        D.bench[k].push(v)
      }
    })
    D.map = {}
    D.p.forEach(function (p) {
      p.r = p.a.map(function (a, m) {
        return D.bench[p.m][m] + a
      })
      D.map[p.id] = p
    })
    const id = function (f) {
      return D.p.filter(f).map(function (p) {
        return p.id
      })
    }
    D.all = id(function () {
      return true
    })
    D.mine = id(function (p) {
      return p.mis
    })
    D.groups = [
      {
        id: 'fund',
        n: 'Fundaciones',
        ids: id(function (p) {
          return p.tp === 'Fundación'
        }),
      },
      {
        id: 'multi',
        n: 'Familias multi-custodio',
        ids: id(function (p) {
          return Object.keys(p.cust).length >= 3
        }),
      },
      {
        id: 'cons',
        n: 'Mandato conservador',
        ids: id(function (p) {
          return p.m === 'C'
        }),
      },
      {
        id: 'bal',
        n: 'Mandato balanceado',
        ids: id(function (p) {
          return p.m === 'B'
        }),
      },
      {
        id: 'gro',
        n: 'Mandato crecimiento',
        ids: id(function (p) {
          return p.m === 'G'
        }),
      },
      { id: 'sign', n: 'Por firmar', ids: ['ACC-1180', 'ACC-2044'] },
    ]
    D.fams = [
      { id: 'f1', n: 'Grupo familiar Rojas', ids: ['ACC-1180', 'ACC-4480'] },
      { id: 'f2', n: 'Grupo familiar Aliaga', ids: ['ACC-4471', 'ACC-3721'] },
      { id: 'f3', n: 'Grupo familiar Montt Echeverría', ids: ['ACC-2044', 'ACC-5001'] },
    ]
    this._D = D
    return D
  }
  // ---------- formato es-CL: miles con punto, decimales con coma, menos real ----------
  fm(x, d, sg) {
    if (x === null || x === undefined || isNaN(x)) return '—'
    const a = Math.abs(x).toFixed(d),
      z = Number(a) === 0,
      parts = a.split('.')
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    return (x < 0 && !z ? '−' : sg && !z ? '+' : '') + parts.join(',')
  }
  fp(x, d, sg) {
    return x === null || x === undefined || isNaN(x)
      ? '—'
      : this.fm(x, d === undefined ? 1 : d, sg) + ' %'
  }
  fpt(x, d) {
    return this.fm(x, d === undefined ? 1 : d, true) + ' pts'
  }
  mlab(i) {
    return this.data().mn[((i % 12) + 12) % 12] + ' ' + (2024 + Math.floor(i / 12))
  }
  mshort(i) {
    return this.data().mn[((i % 12) + 12) % 12] + ' ' + String(2024 + Math.floor(i / 12)).slice(2)
  }
  norm(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  }
  mi(iso) {
    return (parseInt(iso.slice(0, 4), 10) - 2024) * 12 + parseInt(iso.slice(5, 7), 10) - 1
  }
  lastDay(m) {
    const y = 2024 + Math.floor(m / 12),
      k = ((m % 12) + 12) % 12
    return k === 1 ? (y % 4 === 0 ? 29 : 28) : [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][k]
  }
  same(a, b) {
    return a.length === b.length && a.slice().sort().join() === b.slice().sort().join()
  }
  neg(x) {
    return x < 0 ? 'neg' : ''
  }
  // ---------- período (solo cerrado: el último cierre es ago 2026) ----------
  presets() {
    return [
      {
        id: 'ytd',
        name: 'Año a la fecha (al cierre de ago)',
        range: 'ene–ago 2026',
        set: { from: '2026-01-01', to: '2026-08-31' },
        m0: 24,
        m1: 31,
      },
      {
        id: 'ago',
        name: 'Agosto 2026',
        range: '1–31 ago',
        set: { from: '2026-08-01', to: '2026-08-31' },
        m0: 31,
        m1: 31,
      },
      {
        id: 'u12',
        name: 'Últimos 12 meses',
        range: 'sep 2025–ago 2026',
        set: { from: '2025-09-01', to: '2026-08-31' },
        m0: 20,
        m1: 31,
      },
      {
        id: 'a25',
        name: 'Año 2025',
        range: 'ene–dic 2025',
        set: { from: '2025-01-01', to: '2025-12-31' },
        m0: 12,
        m1: 23,
      },
    ]
  }
  period() {
    const s = this.state,
      pr = this.presets().filter(function (p) {
        return p.id === s.per
      })[0]
    let m0,
      m1,
      clip = ''
    if (pr) {
      m0 = pr.m0
      m1 = pr.m1
    } else {
      const f = /^\d{4}-\d{2}/.test(s.from || '') ? s.from : '2024-01-01',
        t = /^\d{4}-\d{2}/.test(s.to || '') ? s.to : '2026-08-31'
      m0 = this.mi(f)
      m1 = this.mi(t)
      if (m0 > m1) {
        const k = m0
        m0 = m1
        m1 = k
        clip = 'Las fechas venían al revés; las ordenamos.'
      }
      if (m1 > 31) {
        m1 = 31
        clip =
          'Elegiste un rango que llega más allá del último cierre. Solo se analiza lo cerrado, así que lo cortamos en agosto de 2026.'
      }
      if (m0 > 31) m0 = 31
      if (m0 < 0) {
        m0 = 0
        clip = 'El historial de ejemplo parte en enero de 2024; ajustamos el inicio.'
      }
      if (m1 < 0) m1 = 0
    }
    const D = this.data(),
      n = m1 - m0 + 1,
      y0 = 2024 + Math.floor(m0 / 12),
      y1 = 2024 + Math.floor(m1 / 12)
    const rangeTxt =
      '1 ' +
      D.mn[m0 % 12] +
      (y0 === y1 ? '' : ' ' + y0) +
      ' – ' +
      this.lastDay(m1) +
      ' ' +
      D.mn[m1 % 12] +
      ' ' +
      y1
    let name, lbl, phrase
    if (pr && pr.id === 'ytd') {
      name = 'Año a la fecha'
      lbl = 'Año a la fecha · ago 2026'
      phrase = 'en lo que va del año'
    } else if (pr && pr.id === 'ago') {
      name = 'Agosto 2026'
      lbl = 'Agosto 2026'
      phrase = 'en agosto'
    } else if (pr && pr.id === 'u12') {
      name = 'Últimos 12 meses'
      lbl = 'Últimos 12 meses · a ago 2026'
      phrase = 'en los últimos 12 meses'
    } else if (pr && pr.id === 'a25') {
      name = 'Año 2025'
      lbl = 'Año 2025'
      phrase = 'en 2025'
    } else {
      name = 'Período propio'
      lbl =
        m0 === m1
          ? this.mlab(m0)
          : y0 === y1
            ? D.mn[m0 % 12] + '–' + this.mlab(m1)
            : this.mlab(m0) + '–' + this.mlab(m1)
      phrase = m0 === m1 ? 'en ' + this.mlab(m0) : 'entre ' + this.mlab(m0) + ' y ' + this.mlab(m1)
    }
    return {
      m0: m0,
      m1: m1,
      n: n,
      name: name,
      lbl: lbl,
      phrase: phrase,
      rangeTxt: rangeTxt,
      clip: clip,
      id: pr ? pr.id : 'propio',
      endTxt: this.mlab(m1),
    }
  }
  dtCfg(per) {
    return {
      label: per.lbl,
      title: 'Período cerrado',
      note: 'Solo períodos cerrados: el último cierre es agosto de 2026 (cerrado el 10 sep). Septiembre se suma cuando cierre. El rango propio se ajusta a meses completos.',
      presets: this.presets(),
      custom: true,
      min: '2024-01-01',
      max: '2026-08-31',
      modes: false,
      cal: false,
    }
  }
  // ---------- alcance ----------
  favIds() {
    const f = this.state.fav || {}
    return this.data().all.filter(function (id) {
      return !!f[id]
    })
  }
  scopeOf(ids, m1) {
    const D = this.data(),
      idl = D.all.filter(function (x) {
        return ids.indexOf(x) >= 0
      })
    const inc = idl.filter(function (x) {
        return D.map[x].cl >= m1
      }),
      exc = idl.filter(function (x) {
        return D.map[x].cl < m1
      })
    let label,
      sub,
      kind = 'set',
      k,
      g,
      f
    if (this.same(idl, D.all)) {
      kind = 'firm'
      label = 'Toda la firma'
      sub = D.all.length + ' carteras'
    } else if (this.same(idl, D.mine)) {
      kind = 'mine'
      label = 'Mis carteras'
      sub = D.mine.length + ' de ' + D.all.length
    } else if (this.favIds().length > 1 && this.same(idl, this.favIds())) {
      kind = 'fav'
      label = 'Mis favoritas'
      sub = idl.length + ' carteras'
    } else if (
      (g = D.groups.filter(function (q) {
        return this.same(idl, q.ids)
      }, this)[0])
    ) {
      kind = 'group'
      label = g.n
      sub = g.ids.length + ' carteras'
    } else if (
      (f = D.fams.filter(function (q) {
        return this.same(idl, q.ids)
      }, this)[0])
    ) {
      kind = 'fam'
      label = f.n
      sub = f.ids.length + ' carteras'
    } else if (idl.length === 1) {
      kind = 'one'
      label = D.map[idl[0]].n
      sub = idl[0]
    } else {
      label = idl.length + ' carteras seleccionadas'
      sub = ''
    }
    return {
      ids: idl,
      inc: inc,
      exc: exc,
      kind: kind,
      label: label,
      sub: sub,
      pill: sub ? label + ' · ' + sub : label,
    }
  }
  // ---------- cálculo de series y métricas ----------
  cmp(r, a, z) {
    let p = 1
    for (let m = a; m <= z; m++) p *= 1 + r[m] / 100
    return (p - 1) * 100
  }
  cum(r, a, z) {
    const o = [0]
    let p = 1
    for (let m = a; m <= z; m++) {
      p *= 1 + r[m] / 100
      o.push((p - 1) * 100)
    }
    return o
  }
  std(a) {
    if (a.length < 2) return 0
    let s = 0
    a.forEach(function (v) {
      s += v
    })
    const mu = s / a.length
    let q = 0
    a.forEach(function (v) {
      q += (v - mu) * (v - mu)
    })
    return Math.sqrt(q / (a.length - 1))
  }
  allocAt(p, m) {
    const f = (31 - m) / 12,
      a = []
    for (let i = 0; i < 5; i++) a.push(Math.max(0.2, p.al[i] - p.dr[i] * f))
    let s = 0
    a.forEach(function (v) {
      s += v
    })
    a.push(Math.max(0.5, 100 - s))
    s += a[5]
    const q = a.map(function (v) {
        return (v * 100) / s
      }),
      fl = q.map(function (v) {
        return Math.floor(v * 10) / 10
      })
    let rest = Math.round(
      (100 -
        fl.reduce(function (x, y) {
          return x + y
        }, 0)) *
        10,
    )
    q.map(function (v, i) {
      return [i, v * 10 - Math.floor(v * 10)]
    })
      .sort(function (x, y) {
        return y[1] - x[1]
      })
      .forEach(function (o) {
        if (rest > 0) {
          fl[o[0]] += 0.1
          rest--
        }
      })
    return fl.map(function (v) {
      return Math.round(v * 10) / 10
    })
  }
  // asignación agregada al cierre del mes m (ponderada por patrimonio) con rangos de política y carteras fuera de rango
  expo(P, m) {
    const D = this.data(),
      a = [0, 0, 0, 0, 0, 0],
      lo = [0, 0, 0, 0, 0, 0],
      hi = [0, 0, 0, 0, 0, 0],
      tg = [0, 0, 0, 0, 0, 0],
      outs = []
    let W = 0
    P.forEach(function (p) {
      const w = p.aum[m + 1],
        al = this.allocAt(p, m),
        md = D.mand[p.m]
      W += w
      for (let i = 0; i < 6; i++) {
        a[i] += w * al[i]
        lo[i] += w * md.lo[i]
        hi[i] += w * md.hi[i]
        tg[i] += w * md.w[i]
        const dv = al[i] > md.hi[i] ? al[i] - md.hi[i] : al[i] < md.lo[i] ? al[i] - md.lo[i] : 0
        if (Math.abs(dv) >= 0.05)
          outs.push({
            id: p.id,
            n: p.n,
            s: p.s,
            i: i,
            a: al[i],
            lo: md.lo[i],
            hi: md.hi[i],
            dev: dv,
            mand: p.m,
          })
      }
    }, this)
    const o = { a: [], lo: [], hi: [], tg: [], outs: outs, W: W }
    for (let i = 0; i < 6; i++) {
      o.a.push(W ? a[i] / W : 0)
      o.lo.push(W ? lo[i] / W : 0)
      o.hi.push(W ? hi[i] / W : 0)
      o.tg.push(W ? tg[i] / W : 0)
    }
    return o
  }
  ccyAt(P, m, kind) {
    const D = this.data(),
      cats = kind === 'ccy' ? ['CLP', 'UF', 'USD', 'EUR'] : ['BTG', 'CRE', 'MBI', 'SAM'],
      v = [0, 0, 0, 0]
    let W = 0
    P.forEach(function (p) {
      const w = p.aum[m + 1],
        al = this.allocAt(p, m)
      W += w
      if (kind === 'ccy')
        p.h.forEach(function (h) {
          const ins = D.inst[h[0]]
          v[cats.indexOf(ins[3])] += (w * h[1] * al[ins[2]]) / 100
        })
      else
        Object.keys(p.cust).forEach(function (c) {
          v[cats.indexOf(c)] += w * p.cust[c]
        })
    }, this)
    return {
      cats: cats,
      v: v.map(function (x) {
        return W ? x / W : 0
      }),
      W: W,
    }
  }
  calc(inc, m0, m1) {
    const D = this.data(),
      P = inc.map(function (x) {
        return D.map[x]
      }),
      C = { P: P, m0: m0, m1: m1 }
    if (!P.length) return null
    const rA = [],
      rB = [],
      fA = [],
      aA = []
    for (let m = 0; m < D.months; m++) {
      let w = 0,
        sa = 0,
        sb = 0,
        fl = 0
      P.forEach(function (p) {
        const wt = p.aum[m]
        w += wt
        sa += wt * p.r[m]
        sb += wt * D.bench[p.m][m]
        fl += p.fl[m]
      })
      rA.push(w ? sa / w : 0)
      rB.push(w ? sb / w : 0)
      fA.push(fl)
    }
    for (let k = 0; k <= D.months; k++) {
      let w = 0
      P.forEach(function (p) {
        w += p.aum[k]
      })
      aA.push(w)
    }
    C.rA = rA
    C.rB = rB
    C.fA = fA
    C.aA = aA
    C.twr = this.cmp(rA, m0, m1)
    C.bench = this.cmp(rB, m0, m1)
    C.diff = C.twr - C.bench
    C.aum0 = aA[m0]
    C.aum1 = aA[m1 + 1]
    C.dAum = C.aum1 - C.aum0
    let ap = 0,
      rt = 0,
      nap = 0,
      nrt = 0
    P.forEach(function (p) {
      for (let m = m0; m <= m1; m++) {
        const v = p.fl[m]
        if (v > 0) {
          ap += v
          nap++
        } else if (v < 0) {
          rt += v
          nrt++
        }
      }
    })
    C.ap = ap
    C.rt = rt
    C.nap = nap
    C.nrt = nrt
    C.flow = ap + rt
    C.res = C.dAum - C.flow
    // riesgo: últimos 12 meses al cierre del período
    const w0 = Math.max(0, m1 - 11),
      win = rA.slice(w0, m1 + 1)
    C.volN = win.length
    C.vol = win.length >= 3 ? this.std(win) * Math.sqrt(12) : null
    let v = 100,
      pk = 100,
      dd = 0
    win.forEach(function (r) {
      v *= 1 + r / 100
      if (v > pk) pk = v
      const d = v / pk - 1
      if (d < dd) dd = d
    })
    C.mdd = win.length >= 3 ? dd * 100 : null
    // tabla por período, al cierre del período elegido
    const yS = Math.floor(m1 / 12) * 12,
      defs = [
        ['1 mes', this.mlab(m1), m1, m1],
        ['3 meses', this.mshort(m1 - 2) + ' – ' + this.mshort(m1), m1 - 2, m1],
        ['Año a la fecha', this.mshort(yS) + ' – ' + this.mshort(m1), yS, m1],
        ['12 meses', this.mshort(m1 - 11) + ' – ' + this.mshort(m1), m1 - 11, m1],
        ['Desde inicio', 'ene 24 – ' + this.mshort(m1), 0, m1],
      ]
    C.tbl = defs.map(function (d) {
      if (d[2] < 0) return { n: d[0], sub: d[1], ok: false }
      const a = this.cmp(rA, d[2], d[3]),
        b = this.cmp(rB, d[2], d[3]),
        k = d[3] - d[2] + 1
      const o = { n: d[0], sub: d[1], ok: true, a: a, b: b, d: a - b }
      if (d[0] === 'Desde inicio' && k >= 12) {
        o.an = (Math.pow(1 + a / 100, 12 / k) - 1) * 100
        o.anb = (Math.pow(1 + b / 100, 12 / k) - 1) * 100
      }
      return o
    }, this)
    // por cartera
    let wSum = 0
    P.forEach(function (p) {
      wSum += p.aum[m1 + 1]
    })
    C.byP = P.map(function (p) {
      const t = this.cmp(p.r, m0, m1),
        b = this.cmp(D.bench[p.m], m0, m1)
      let fl = 0,
        worst = null,
        best = null
      for (let m = m0; m <= m1; m++) {
        fl += p.fl[m]
        const d = p.r[m] - D.bench[p.m][m]
        if (!worst || d < worst.v) worst = { m: m, v: d }
        if (!best || d > best.v) best = { m: m, v: d }
      }
      return {
        id: p.id,
        n: p.n,
        s: p.s,
        mand: D.mand[p.m].n,
        aum: p.aum[m1 + 1],
        aum0: p.aum[m0],
        w: wSum ? (p.aum[m1 + 1] / wSum) * 100 : 0,
        twr: t,
        bench: b,
        diff: t - b,
        flow: fl,
        worst: worst,
        best: best,
      }
    }, this)
    // asignación al inicio y al cierre
    C.eS = this.expo(P, m0 - 1)
    C.eE = this.expo(P, m1)
    // atribución: asignación (carteras) + selección (residual)
    const Rc = D.CL.map(function (c) {
      return this.cmp(D.idx[c], m0, m1)
    }, this)
    let al = 0,
      wsum = 0
    P.forEach(function (p) {
      const aS = this.allocAt(p, m0 - 1),
        aE = this.allocAt(p, m1),
        md = D.mand[p.m],
        wa = (p.aum[m0] + p.aum[m1 + 1]) / 2
      let RB = 0
      for (let i = 0; i < 6; i++) RB += (md.w[i] / 100) * Rc[i]
      let x = 0
      for (let i = 0; i < 6; i++) x += (((aS[i] + aE[i]) / 2 - md.w[i]) / 100) * (Rc[i] - RB)
      al += x * wa
      wsum += wa
    }, this)
    C.attrA = wsum ? al / wsum : 0
    C.attrS = C.diff - C.attrA
    C.Rc = Rc
    return C
  }
  // posiciones: peso, rentabilidad y contribución (suman la rentabilidad del período)
  holdings(C) {
    const D = this.data(),
      n = C.m1 - C.m0 + 1,
      Rc = C.Rc,
      acc = {}
    let WA = 0,
      WE = 0
    C.P.forEach(function (p) {
      const aS = this.allocAt(p, C.m0 - 1),
        aE = this.allocAt(p, C.m1),
        wS = p.aum[C.m0],
        wE = p.aum[C.m1 + 1],
        wA = (wS + wE) / 2
      WA += wA
      WE += wE
      let raw = 0,
        sw = 0
      const rows = p.h.map(function (h) {
        const ins = D.inst[h[0]],
          ci = ins[2],
          ws = h[1] * aS[ci],
          we = h[1] * aE[ci],
          R = ins[4] * Rc[ci] + (ins[5] * n) / 12
        raw += ((ws + we) / 2 / 100) * R
        sw += (ws + we) / 2 / 100
        return { ii: h[0], we: we, wa: (ws + we) / 2, R: R }
      })
      const own = this.cmp(p.r, C.m0, C.m1),
        delta = sw ? (own - raw) / sw : 0,
        byP = {}
      rows.forEach(function (r) {
        const o = acc[r.ii] || (acc[r.ii] = { ii: r.ii, val: 0, wa: 0, c: 0, ps: {} })
        o.val += (r.we / 100) * wE
        o.wa += (r.wa / 100) * wA
        o.c += (((r.wa / 100) * (r.R + delta)) / 100) * wA
        o.ps[p.id] = { w: r.we, v: (r.we / 100) * wE, wa: r.wa, R: r.R + delta }
      })
    }, this)
    const all = Object.keys(acc).map(function (k) {
      const o = acc[k],
        ins = D.inst[o.ii]
      return {
        ii: o.ii,
        n: ins[0],
        t: ins[1],
        ci: ins[2],
        ccy: ins[3],
        sn: ins[6],
        other: ins[1] === 'Otras',
        val: o.val,
        w: (o.val / WE) * 100,
        wa: (o.wa / WA) * 100,
        c: (o.c / WA) * 100,
        ret: o.wa ? (o.c / o.wa) * 100 : 0,
        ps: o.ps,
      }
    })
    const real = all
      .filter(function (x) {
        return !x.other
      })
      .sort(function (a, b) {
        return b.val - a.val
      })
    const oth = all.filter(function (x) {
      return x.other
    })
    return { real: real, oth: oth, WE: WE, WA: WA }
  }
  // ---------- gráficos (coordenadas calculadas) ----------
  tick(lo, hi, want) {
    const raw = (hi - lo) / want,
      steps = [
        0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500,
        5000, 10000,
      ]
    let st = steps[steps.length - 1]
    for (let i = 0; i < steps.length; i++)
      if (steps[i] >= raw) {
        st = steps[i]
        break
      }
    const a = Math.floor(lo / st) * st,
      o = []
    for (let v = a; v <= hi + st * 0.001; v += st) o.push(Math.round(v / st) * st)
    return { st: st, v: o }
  }
  wig(m, f) {
    const x = Math.sin(m * 12.9898 + f * 78.233 + 3.1) * 43758.5453
    return x - Math.floor(x) - 0.5
  }
  // series acumuladas del período: mensuales (3 meses o más) o seguimiento semanal de ejemplo dentro del mes (1 o 2 meses)
  cumSeries(C, per) {
    const D = this.data(),
      self = this
    if (per.n >= 3) {
      const a = this.cum(C.rA, per.m0, per.m1),
        b = this.cum(C.rB, per.m0, per.m1)
      return {
        a: a,
        b: b,
        xl: a.map(function (_, k) {
          return self.mshort(per.m0 - 1 + k)
        }),
        weekly: false,
      }
    }
    const a = [0],
      b = [0],
      xl = [this.lastDay(per.m0 - 1) + ' ' + D.mn[(((per.m0 - 1) % 12) + 12) % 12]]
    let pa = 1,
      pb = 1
    for (let m = per.m0; m <= per.m1; m++) {
      const ra = C.rA[m],
        rb = C.rB[m]
      ;[0.25, 0.5, 0.75, 1].forEach(function (f, j) {
        const w = self.wig(m, f) * Math.sin(Math.PI * f) * (0.25 + 0.3 * Math.abs(ra))
        a.push((pa * (1 + (ra * f + w) / 100) - 1) * 100)
        b.push((pb * (1 + (rb * f + w * 0.7) / 100) - 1) * 100)
        xl.push((j === 3 ? self.lastDay(m) : [8, 15, 23][j]) + ' ' + D.mn[m % 12])
      })
      pa *= 1 + ra / 100
      pb *= 1 + rb / 100
    }
    return { a: a, b: b, xl: xl, weekly: true }
  }
  // barritas mensuales sin ejes (minigráfico)
  miniBars(rA, b0, m0, m1, W, H) {
    const n = m1 - b0 + 1,
      slot = W / n,
      bw = Math.min(26, slot * 0.66)
    let mx = 0.1
    for (let m = b0; m <= m1; m++) mx = Math.max(mx, Math.abs(rA[m]))
    const half = H / 2 - 4,
      y0 = H / 2,
      o = { y0: y0.toFixed(1), W: W, bars: [] }
    for (let m = b0; m <= m1; m++) {
      const v = rA[m],
        h = Math.max((Math.abs(v) / mx) * half, 1.5)
      o.bars.push({
        x: (slot * (m - b0 + 0.5) - bw / 2).toFixed(1),
        y: (v >= 0 ? y0 - h : y0).toFixed(1),
        w: bw.toFixed(1),
        h: h.toFixed(1),
        cls: v < 0 ? 'neg' : m >= m0 ? 'in' : 'out',
        tip: this.mlab(m) + ' \u00B7 ' + this.fp(v, 2, true),
      })
    }
    return o
  }
  // línea acumulada cartera vs benchmark. cumA/cumB en % desde la base; xl = etiquetas del eje; devuelve rutas SVG
  lineChart(cumA, cumB, xl, W, H, o) {
    o = o || {}
    const L = o.mini ? 4 : 46,
      R = o.right === undefined ? 112 : o.right,
      T = o.mini ? 8 : 14,
      B = o.mini ? 8 : 30,
      n = cumA.length,
      pw = W - L - R,
      ph = H - T - B
    const va = cumA.map(function (c) {
        return 100 + c
      }),
      vb = cumB.map(function (c) {
        return 100 + c
      })
    let lo = Math.min.apply(null, va.concat(vb)),
      hi = Math.max.apply(null, va.concat(vb))
    const pad = Math.max((hi - lo) * 0.12, 0.3)
    lo -= pad
    hi += pad
    const tk = this.tick(lo, hi, 4)
    lo = Math.min(lo, tk.v[0])
    hi = Math.max(hi, tk.v[tk.v.length - 1])
    const X = function (i) {
        return L + (n === 1 ? 0 : (i * pw) / (n - 1))
      },
      Y = function (v) {
        return T + ((hi - v) / (hi - lo)) * ph
      }
    const xs = [],
      ya = [],
      yb = []
    for (let i = 0; i < n; i++) {
      xs.push(X(i))
      ya.push(Y(va[i]))
      yb.push(Y(vb[i]))
    }
    const path = function (ys) {
      return ys
        .map(function (y, i) {
          return (i ? 'L' : 'M') + xs[i].toFixed(1) + ' ' + y.toFixed(1)
        })
        .join(' ')
    }
    const q = function (a, b) {
      return a.toFixed(1) + ' ' + b.toFixed(1)
    }
    let pos = '',
      ng = ''
    for (let i = 0; i < n - 1; i++) {
      const x0 = xs[i],
        x1 = xs[i + 1],
        a0 = ya[i],
        a1 = ya[i + 1],
        b0 = yb[i],
        b1 = yb[i + 1],
        d0 = b0 - a0,
        d1 = b1 - a1
      if (d0 >= 0 && d1 >= 0)
        pos += 'M' + q(x0, a0) + 'L' + q(x1, a1) + 'L' + q(x1, b1) + 'L' + q(x0, b0) + 'Z'
      else if (d0 <= 0 && d1 <= 0)
        ng += 'M' + q(x0, a0) + 'L' + q(x1, a1) + 'L' + q(x1, b1) + 'L' + q(x0, b0) + 'Z'
      else {
        const t = d0 / (d0 - d1),
          xc = x0 + (x1 - x0) * t,
          yc = a0 + (a1 - a0) * t
        if (d0 > 0) {
          pos += 'M' + q(x0, a0) + 'L' + q(xc, yc) + 'L' + q(x0, b0) + 'Z'
          ng += 'M' + q(xc, yc) + 'L' + q(x1, a1) + 'L' + q(x1, b1) + 'Z'
        } else {
          ng += 'M' + q(x0, a0) + 'L' + q(xc, yc) + 'L' + q(x0, b0) + 'Z'
          pos += 'M' + q(xc, yc) + 'L' + q(x1, a1) + 'L' + q(x1, b1) + 'Z'
        }
      }
    }
    const yt = tk.v
      .filter(function (v) {
        return v >= lo && v <= hi
      })
      .map(function (v) {
        return { y: Y(v).toFixed(1), l: this.fm(v, tk.st < 1 ? 1 : 0, false), base: v === 100 }
      }, this)
    const step = Math.max(1, Math.ceil(n / (o.maxX || 9))),
      xt = []
    for (let i = 0; i < n; i += step) xt.push({ x: xs[i].toFixed(1), l: xl[i] })
    if ((n - 1) % step !== 0 && n - 1 - Math.floor((n - 1) / step) * step > step / 2)
      xt.push({ x: xs[n - 1].toFixed(1), l: xl[n - 1] })
    const hit = [],
      bw = n > 1 ? pw / (n - 1) : pw
    for (let i = 0; i < n; i++)
      hit.push({
        x: (xs[i] - bw / 2).toFixed(1),
        w: bw.toFixed(1),
        tip:
          xl[i] +
          ' · cartera ' +
          this.fp(cumA[i], 2, true) +
          ' · benchmark ' +
          this.fp(cumB[i], 2, true) +
          ' · diferencia ' +
          this.fpt(cumA[i] - cumB[i], 2),
      })
    const ea = ya[n - 1],
      eb = yb[n - 1]
    let tA = ea + 4,
      tB = eb + 4
    if (Math.abs(tA - tB) < 17) {
      const mid = (tA + tB) / 2,
        up = tA <= tB
      tA = up ? mid - 9 : mid + 9
      tB = up ? mid + 9 : mid - 9
    }
    return {
      pa: path(ya),
      pb: path(yb),
      pos: pos,
      ng: ng,
      yt: yt,
      xt: xt,
      hit: hit,
      top: T,
      bot: (T + ph).toFixed(1),
      left: L,
      right: W - R + 8,
      ex: xs[n - 1].toFixed(1),
      ea: ea.toFixed(1),
      eb: eb.toFixed(1),
      eaT: tA.toFixed(1),
      ebT: tB.toFixed(1),
      lx: (xs[n - 1] + 10).toFixed(1),
    }
  }
  // barras de rentabilidad mensual (cartera) con marca del benchmark
  barChart(rA, rB, b0, m0, m1, W, H) {
    const L = 40,
      R = 8,
      T = 18,
      B = 26,
      n = m1 - b0 + 1,
      pw = W - L - R,
      ph = H - T - B,
      slot = pw / n,
      bw = Math.min(30, slot * 0.64)
    let mx = 0.2,
      mn = -0.2
    for (let m = b0; m <= m1; m++) {
      mx = Math.max(mx, rA[m], rB[m])
      mn = Math.min(mn, rA[m], rB[m])
    }
    const tk = this.tick(mn, mx, 4),
      top = Math.max(tk.v[tk.v.length - 1], mx),
      bot = Math.min(tk.v[0], mn)
    const Y = function (v) {
        return T + ((top - v) / (top - bot)) * ph
      },
      y0 = Y(0),
      o = { bars: [], yt: [], xt: [], y0: y0.toFixed(1), left: L, right: W - R, W: W }
    tk.v.forEach(function (v) {
      o.yt.push({ y: Y(v).toFixed(1), l: this.fm(v, tk.st < 1 ? 1 : 0, false), zero: v === 0 })
    }, this)
    for (let m = b0; m <= m1; m++) {
      const i = m - b0,
        cx = L + slot * (i + 0.5),
        v = rA[m],
        inn = m >= m0,
        yy = Y(v),
        h = Math.abs(yy - y0)
      o.bars.push({
        x: (cx - bw / 2).toFixed(1),
        y: (v >= 0 ? yy : y0).toFixed(1),
        w: bw.toFixed(1),
        h: Math.max(h, 1).toFixed(1),
        cls: v < 0 ? 'neg' : inn ? 'in' : 'out',
        tx: cx.toFixed(1),
        ty: (v >= 0 ? yy - 5 : yy + 13).toFixed(1),
        v: n <= 14 ? this.fm(v, 1, true) : '',
        bx: (cx - bw / 2 - 3).toFixed(1),
        by: (Y(rB[m]) - 1).toFixed(1),
        bw: (bw + 6).toFixed(1),
        tip:
          this.mlab(m) +
          ' · cartera ' +
          this.fp(v, 2, true) +
          ' · benchmark ' +
          this.fp(rB[m], 2, true),
      })
      if (n <= 14)
        o.xt.push({
          x: cx.toFixed(1),
          l:
            this.mshort(m).split(' ')[0] +
            (i === 0 || m % 12 === 0 ? ' ' + String(2024 + Math.floor(m / 12)).slice(2) : ''),
        })
      else if (m % 3 === 0) o.xt.push({ x: cx.toFixed(1), l: this.mshort(m) })
    }
    return o
  }
  // patrimonio (área) + aportes/retiros (barras) por mes
  aumChart(C, w0, W, H) {
    const D = this.data(),
      L = 56,
      R = 10,
      T = 12,
      n = C.m1 - w0 + 1,
      pw = W - L - R,
      hA = 130,
      gap = 26,
      hF = 58,
      B = 26,
      slot = pw / n
    const vals = []
    for (let m = w0; m <= C.m1; m++) vals.push(C.aA[m + 1])
    let lo = Math.min.apply(null, vals),
      hi = Math.max.apply(null, vals)
    const pad = (hi - lo) * 0.18 || hi * 0.02
    lo -= pad
    hi += pad
    const tk = this.tick(lo, hi, 3)
    lo = Math.min(lo, tk.v[0])
    hi = Math.max(hi, tk.v[tk.v.length - 1])
    const Y = function (v) {
        return T + ((hi - v) / (hi - lo)) * hA
      },
      X = function (i) {
        return L + slot * (i + 0.5)
      }
    const pts = vals.map(function (v, i) {
      return [X(i), Y(v)]
    })
    const ln = pts
      .map(function (p, i) {
        return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)
      })
      .join(' ')
    const area =
      ln +
      ' L' +
      pts[pts.length - 1][0].toFixed(1) +
      ' ' +
      (T + hA) +
      ' L' +
      pts[0][0].toFixed(1) +
      ' ' +
      (T + hA) +
      ' Z'
    let mf = 0
    for (let m = w0; m <= C.m1; m++) mf = Math.max(mf, Math.abs(C.fA[m]))
    mf = mf || 1
    const yF0 = T + hA + gap + hF / 2,
      o = {
        ln: ln,
        area: area,
        yt: [],
        bars: [],
        xt: [],
        dots: [],
        y0: yF0.toFixed(1),
        left: L,
        right: W - R,
        W: W,
        yA: (T + hA).toFixed(1),
        yFt: (T + hA + gap).toFixed(1),
        yFb: (T + hA + gap + hF).toFixed(1),
      }
    tk.v.forEach(function (v) {
      if (v >= lo && v <= hi) o.yt.push({ y: Y(v).toFixed(1), l: this.fm(v, 0, false) })
    }, this)
    for (let m = w0; m <= C.m1; m++) {
      const i = m - w0,
        f = C.fA[m],
        h = (Math.abs(f) / mf) * (hF / 2 - 4),
        inn = m >= C.m0
      o.bars.push({
        x: (X(i) - Math.min(slot * 0.32, 14)).toFixed(1),
        y: (f >= 0 ? yF0 - h : yF0).toFixed(1),
        w: Math.min(slot * 0.64, 28).toFixed(1),
        h: Math.max(h, f ? 1 : 0).toFixed(1),
        cls: f < 0 ? 'neg' : inn ? 'in' : 'out',
        tip:
          this.mlab(m) +
          ' · aporte neto ' +
          this.fm(f, 1, true) +
          ' M CLP · patrimonio ' +
          this.fm(vals[i], 1, false) +
          ' M CLP',
      })
      o.dots.push({
        x: X(i).toFixed(1),
        y: Y(vals[i]).toFixed(1),
        cls: inn ? 'in' : 'out',
        hx: (X(i) - slot / 2).toFixed(1),
        hw: slot.toFixed(1),
        tip: this.mlab(m) + ' · patrimonio ' + this.fm(vals[i], 1, false) + ' M CLP',
      })
      if (n <= 14 || m % 3 === 0) o.xt.push({ x: X(i).toFixed(1), l: this.mshort(m) })
    }
    o.H = H
    o.hx = T + hA + gap + hF + 16
    return o
  }
  // ---------- selector de alcance (compartido por Inicio y Carteras): panel lateral con cuatro pestañas ----------
  // Todo lo que se elige vive en un borrador (state.draft = ids). Rápido, grupos y familias eligen una opción; carteras suma y quita.
  asLists(nq) {
    const D = this.data(),
      self = this,
      hay = function (t) {
        return !nq || self.norm(t).indexOf(nq) >= 0
      }
    const names = function (ids) {
      return ids
        .map(function (id) {
          return D.map[id].n
        })
        .join(' ')
    }
    const mem = function (ids) {
      return ids
        .map(function (id) {
          return D.map[id].s
        })
        .join(' · ')
    }
    const fv = this.favIds()
    const q = [
      { name: 'Toda la firma', ids: D.all, sub: 'Las ' + D.all.length + ' carteras de la firma' },
      {
        name: 'Mis carteras',
        ids: D.mine,
        sub: D.mine.length + ' de ' + D.all.length + ' según tus permisos',
      },
    ]
      .concat(
        fv.length > 1
          ? [
              {
                name: 'Mis favoritas',
                ids: fv,
                sub: 'Las ' + fv.length + ' que marcaste con estrella',
              },
            ]
          : [],
      )
      .filter(function (x) {
        return hay(x.name + ' firma todas mis permisos favoritas estrella')
      })
    const g = D.groups
      .filter(function (x) {
        return hay(x.n + ' ' + names(x.ids))
      })
      .map(function (x) {
        return { name: x.n, ids: x.ids, sub: mem(x.ids) }
      })
    const f = D.fams
      .filter(function (x) {
        return hay(x.n + ' ' + names(x.ids))
      })
      .map(function (x) {
        return { name: x.n, ids: x.ids, sub: mem(x.ids) }
      })
    const c = D.p.filter(function (p) {
      return hay(
        p.n +
          ' ' +
          p.id +
          ' ' +
          p.s +
          ' ' +
          Object.keys(p.cust)
            .map(function (k) {
              return D.cu[k]
            })
            .join(' ') +
          ' mandato ' +
          D.mandN[p.m] +
          ' ' +
          p.tp,
      )
    })
    return { q: q, g: g, f: f, c: c }
  }
  asVals(per, side) {
    const s = this.state,
      self = this,
      D = this.data(),
      sc = this.scopeOf(s.ids, per.m1)
    const nq = this.norm(s.asQ || ''),
      hasQ = nq.length > 0,
      L = this.asLists(nq)
    const draft = (s.draft || []).filter(function (id) {
      return !!D.map[id]
    })
    const inD = function (id) {
      return draft.indexOf(id) >= 0
    }
    const tab = s.asTab || 'q',
      closing = !!s.asClosing
    const aumOf = function (ids) {
      return ids.reduce(function (a, id) {
        return a + D.map[id].aum[per.m1 + 1]
      }, 0)
    }
    const nTxt = function (n) {
      return n + (n === 1 ? ' cartera' : ' carteras')
    }
    const apply = function (ids) {
      self.setState({ ids: ids.slice() })
      self.asShut({ dr: null })
    }
    const kindTab = function (k) {
      return k === 'group' ? 'g' : k === 'fam' ? 'f' : k === 'one' || k === 'set' ? 'c' : 'q'
    }
    const tname = { q: 'Alcance rápido', g: 'Grupos', f: 'Familias', c: 'Carteras' }
    const cnt = { q: L.q.length, g: L.g.length, f: L.f.length, c: L.c.length }
    const o = {
      asOpen: !!s.asOpen,
      asOpenStr: String(!!s.asOpen),
      asOut: closing ? 'is-out' : '',
      asToggle: function () {
        if (s.asOpen) {
          self.asShut()
          return
        }
        self.setState({
          asOpen: true,
          asClosing: false,
          asQ: '',
          asTab: kindTab(sc.kind),
          draft: sc.ids.slice(),
        })
        self.asFocus()
      },
      asClose: function () {
        self.asShut()
      },
      asLabel: sc.label,
      asSub: sc.sub,
      asPill: sc.pill,
      asHasSub: !!sc.sub,
      asQ: s.asQ || '',
      asHasQ: hasQ,
      asOnQ: function (e) {
        const v = e.target.value,
          p = { asQ: v },
          n2 = self.norm(v)
        if (n2) {
          const c2 = self.asLists(n2)
          if (c2[tab].length === 0) {
            const first = ['q', 'g', 'f', 'c'].filter(function (k) {
              return c2[k].length > 0
            })[0]
            if (first) p.asTab = first
          }
        }
        self.setState(p)
      },
      asClearQ: function () {
        self.setState({ asQ: '' })
        self.asFocus()
      },
      asTab: tab,
      asTq: String(tab === 'q'),
      asTg: String(tab === 'g'),
      asTf: String(tab === 'f'),
      asTc: String(tab === 'c'),
      asNg: cnt.g,
      asNf: cnt.f,
      asNc: cnt.c,
      goQ: function () {
        self.setState({ asTab: 'q' })
      },
      goG: function () {
        self.setState({ asTab: 'g' })
      },
      goF: function () {
        self.setState({ asTab: 'f' })
      },
      goC: function () {
        self.setState({ asTab: 'c' })
      },
    }
    // si la pestaña actual no tiene coincidencias, ofrece las que sí
    o.asSug = ['q', 'g', 'f', 'c']
      .filter(function (k) {
        return k !== tab && cnt[k] > 0
      })
      .map(function (k) {
        return {
          label: 'Ver ' + cnt[k] + ' en ' + tname[k],
          go: function () {
            self.setState({ asTab: k })
          },
        }
      })
    // elegir una opción: rápido, grupos, familias
    const lead = {
      q: 'Los alcances de siempre: toda la firma o solo lo que tus permisos te dejan ver.',
      g: 'Carteras que comparten algo: el tipo de cliente, el mandato o el estado de firma.',
      f: 'Familias con varias carteras. Se miran juntas, como un solo patrimonio.',
    }
    o.asIsSingle = tab !== 'c'
    o.asIsC = tab === 'c'
    o.asLead = lead[tab] || ''
    o.asLeadName = tname[tab]
    o.asSingle = (tab === 'c' ? [] : L[tab].slice(0, 40)).map(function (x, i) {
      const on = draft.length > 0 && self.same(draft, x.ids)
      return {
        i: i,
        name: x.name,
        sub: x.sub,
        n: nTxt(x.ids.length),
        aum: self.fm(aumOf(x.ids), 1, false) + ' M',
        onStr: String(on),
        pick: function () {
          if (on) apply(x.ids)
          else self.setState({ draft: x.ids.slice() })
        },
      }
    })
    o.asHasSingle = o.asSingle.length > 0
    o.asNoSingle = o.asIsSingle && !o.asHasSingle
    // elegir varias: carteras (las favoritas van arriba)
    const all = L.c.slice().sort(function (a, b) {
      const fa = s.fav[a.id] ? 0 : 1,
        fb = s.fav[b.id] ? 0 : 1
      return fa - fb || a.n.localeCompare(b.n, 'es')
    })
    const cap = 40,
      rows = all.slice(0, cap),
      more = all.length - cap
    o.asRows = rows.map(function (p) {
      const open = p.cl < per.m1,
        fv = !!s.fav[p.id]
      return {
        name: p.n,
        sub:
          p.id +
          ' · mandato ' +
          D.mandN[p.m] +
          ' · ' +
          Object.keys(p.cust)
            .map(function (k) {
              return D.cu[k]
            })
            .join(', '),
        aum: self.fm(p.aum[per.m1 + 1], 1, false),
        ck: String(inD(p.id)),
        open: open,
        favStr: String(fv),
        toggle: function () {
          self.setState({
            draft: inD(p.id)
              ? draft.filter(function (x) {
                  return x !== p.id
                })
              : draft.concat([p.id]),
          })
        },
        only: function () {
          self.setState({ draft: [p.id] })
        },
        fav: function () {
          const f = Object.assign({}, s.fav),
            msg = fv ? p.s + ' salió de tus favoritas' : p.s + ' quedó en tus favoritas'
          f[p.id] = !fv
          self.setState({ fav: f, undoFav: s.fav, toast: msg, hasUndo: true })
          self.later(msg)
        },
      }
    })
    o.asHasRows = rows.length > 0
    o.asNoRows = o.asIsC && rows.length === 0
    o.asHasMore = more > 0
    o.asMore =
      more > 0
        ? hasQ
          ? 'y ' + more + ' coincidencias más, afina la búsqueda'
          : 'y ' + more + ' más, escribe para buscar entre las ' + D.p.length
        : ''
    o.asCanPick =
      rows.length > 0 &&
      !rows.every(function (p) {
        return inD(p.id)
      })
    o.asPickAllLbl =
      !hasQ && rows.length === D.p.length
        ? 'Elegir todas'
        : 'Elegir las ' + rows.length + ' visibles'
    o.asPickAll = function () {
      const ids = draft.slice()
      rows.forEach(function (p) {
        if (ids.indexOf(p.id) < 0) ids.push(p.id)
      })
      self.setState({ draft: ids })
    }
    o.asDraftN = draft.length
    o.asDraftWord = draft.length === 1 ? 'elegida' : 'elegidas'
    o.asHasDraft = draft.length > 0
    o.asClear = function () {
      self.setState({ draft: [] })
    }
    // resumen de lo que entra, antes de aplicar
    const has = draft.length > 0,
      dsc = has ? this.scopeOf(draft, per.m1) : null
    o.pvEmpty = !has
    o.pvHas = has
    o.pvDisStr = String(!has)
    o.asApplyLbl = has ? 'Aplicar · ' + nTxt(draft.length) : 'Elige una cartera'
    o.asApply = function () {
      if (has) apply(draft)
    }
    o.pvLabel = has ? dsc.label : 'Sin selección'
    o.pvCur = has && self.same(draft, s.ids)
    o.pvNn = draft.length
    o.pvNw = draft.length === 1 ? 'cartera' : 'carteras'
    o.pvEnd = per.endTxt
    o.pvAum = has ? self.fm(aumOf(draft), 1, false) : '0,0'
    // resumen corto del pie: el nombre ya dice cuántas carteras cuando es una selección suelta o una sola
    o.pvFoot = has
      ? (dsc.kind === 'set' || dsc.kind === 'one' ? '' : nTxt(draft.length) + ' · ') +
        o.pvAum +
        ' M'
      : ''
    const inc = has ? dsc.inc.length : 0,
      tot = draft.length
    o.pvClose = !has
      ? ''
      : inc === 0
        ? 'No entra ninguna'
        : inc === tot
          ? tot === 1
            ? 'Entra al cálculo'
            : 'Entran las ' + tot
          : 'Entran ' + inc + ' de ' + tot
    o.pvCloseSub = !has
      ? ''
      : 'con la cartola completa de ' +
        per.endTxt +
        '.' +
        (dsc.exc.length ? ' Quedan fuera por cierre abierto:' : '')
    o.pvExc = has
      ? dsc.exc.map(function (id) {
          return { name: D.map[id].n }
        })
      : []
    o.pvHasExc = o.pvExc.length > 0
    o.pvWarn = has && inc === 0
    const mc = { C: 0, B: 0, G: 0 }
    draft.forEach(function (id) {
      mc[D.map[id].m]++
    })
    o.pvMand = ['C', 'B', 'G']
      .filter(function (k) {
        return mc[k] > 0
      })
      .map(function (k) {
        return mc[k] + ' ' + D.mandN[k]
      })
      .join(' · ')
    const cc = {}
    draft.forEach(function (id) {
      Object.keys(D.map[id].cust).forEach(function (k) {
        cc[k] = (cc[k] || 0) + 1
      })
    })
    o.pvCust = Object.keys(cc)
      .sort(function (a, b) {
        return cc[b] - cc[a] || a.localeCompare(b)
      })
      .map(function (k) {
        return { name: D.cu[k], n: nTxt(cc[k]) }
      })
    const byAum = draft.slice().sort(function (a, b) {
      return D.map[b].aum[per.m1 + 1] - D.map[a].aum[per.m1 + 1]
    })
    o.pvItems = byAum.slice(0, 8).map(function (id) {
      return {
        name: D.map[id].n,
        aum: self.fm(D.map[id].aum[per.m1 + 1], 1, false),
        rm: function () {
          self.setState({
            draft: draft.filter(function (x) {
              return x !== id
            }),
          })
        },
      }
    })
    o.pvHasMore = byAum.length > 8
    o.pvMore = byAum.length > 8 ? 'y ' + (byAum.length - 8) + ' más' : ''
    return o
  }
  asFocus() {
    const self = this
    if (typeof setTimeout === 'undefined') return
    setTimeout(function () {
      try {
        const el = document.querySelector('.as-q')
        if (el && self.state.asOpen) el.focus()
      } catch (e) {}
    }, 60)
  }
  // cierra el panel con una salida corta y devuelve el foco al botón de alcance
  asShut(extra) {
    const self = this
    if (!this.state.asOpen || this.state.asClosing) return
    if (extra) this.setState(extra)
    const fin = function () {
      self.setState({ asOpen: false, asClosing: false, asQ: '', draft: [] })
      try {
        const b = document.querySelector('.as-pill')
        if (b) b.focus()
      } catch (e) {}
    }
    if (typeof setTimeout === 'undefined') {
      fin()
      return
    }
    this.setState({ asClosing: true })
    setTimeout(fin, 170)
  }
  later(msg) {
    const self = this
    if (typeof setTimeout === 'undefined') return
    setTimeout(function () {
      if (self.state.toast === msg) self.setState({ toast: '', hasUndo: false })
    }, 6000)
  }
  doUndo() {
    this.setState({ fav: this.state.undoFav || this.state.fav, toast: '', hasUndo: false })
  }
  bindKeys() {
    const self = this
    if (this._esc || typeof document === 'undefined') return
    this._esc = true
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return
      const s = self.state
      if (s.asOpen) self.asShut()
      else if (s.dr) self.setState({ dr: null, full: false })
    })
  }

  // ================= tablero «Mapa de política» + auditoría por posición (solo Carteras) =================
  // Todo es dato de ejemplo y determinista: el linaje se deriva de la cartera, la posición y el mes de cierre.
  // configuración de la firma (la fija el administrador): vista inicial del tablero
  pmCfg() {
    return { by: 'cartera', top: 8 }
  }
  pad2(n) {
    return (n < 10 ? '0' : '') + n
  }
  // redondeo por mayor resto: reparte `tot` en pasos de `st` respetando las proporciones de `v` (la suma da exacto)
  lrr(v, tot, st) {
    const k = Math.round(1 / st),
      sc = v.map(function (x) {
        return x * k
      }),
      fl = sc.map(Math.floor)
    let rest =
      Math.round(tot * k) -
      fl.reduce(function (a, b) {
        return a + b
      }, 0)
    sc.map(function (x, i) {
      return [i, x - Math.floor(x)]
    })
      .sort(function (a, b) {
        return b[1] - a[1]
      })
      .forEach(function (o) {
        if (rest > 0) {
          fl[o[0]]++
          rest--
        }
      })
    return fl.map(function (x) {
      return x / k
    })
  }
  hs(str) {
    let h = 2166136261
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
    return h >>> 0
  }
  hx(str, n) {
    let o = '',
      k = 0
    while (o.length < n) {
      o += this.hs(str + '#' + k++)
        .toString(16)
        .padStart(8, '0')
    }
    return o.slice(0, n)
  }
  rg(x) {
    return Math.abs(x - Math.round(x)) < 0.05 ? this.fm(x, 0, false) : this.fm(x, 1, false)
  }

  // ---------- tablero: filas, filtros, totales ----------
  // agrega varias carteras en una fila: pesos ponderados por patrimonio (redondeados para que sumen 100,0) y política ponderada
  pmAgg(list) {
    let W = 0
    const a = [0, 0, 0, 0, 0, 0],
      lo = [0, 0, 0, 0, 0, 0],
      hi = [0, 0, 0, 0, 0, 0]
    list.forEach(function (r) {
      W += r.aum
      for (let i = 0; i < 6; i++) {
        a[i] += r.aum * r.al[i]
        lo[i] += r.aum * r.lo[i]
        hi[i] += r.aum * r.hi[i]
      }
    })
    return {
      aum: W,
      al: this.lrr(
        a.map(function (v) {
          return v / W
        }),
        100,
        0.1,
      ),
      lo: lo.map(function (v) {
        return v / W
      }),
      hi: hi.map(function (v) {
        return v / W
      }),
    }
  }
  pmCells(al, lo, hi) {
    const self = this,
      D = this.data()
    let nOut = 0,
      sum = 0
    const cells = al.map(function (a, i) {
      sum += a
      const dv = a > hi[i] + 0.049 ? a - hi[i] : a < lo[i] - 0.049 ? a - lo[i] : 0
      if (dv) nOut++
      return { v: self.fm(a, 1, false), cls: dv ? 'o' : '', d: dv ? self.fm(dv, 1, true) : '' }
    })
    const tot = Math.round(sum * 10) / 10
    return { cells: cells, nOut: nOut, tot: self.fm(tot, 1, false), ok: Math.abs(tot - 100) < 0.05 }
  }
  pmBuild(C, per) {
    const s = this.state,
      self = this,
      D = this.data(),
      cfg = this.pmCfg(),
      V = {}
    const by = s.pmBy || cfg.by,
      full = !!s.pmFull
    const fm = s.pmFm || {},
      fc = s.pmFc || {},
      ft = s.pmFt || {},
      fs = s.pmFs || 'all',
      fav = s.fav || {},
      fq = (s.pmQ || '').trim()
    const nrm = function (x) {
      return String(x)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
    }
    const any = function (o) {
      return Object.keys(o).some(function (k) {
        return o[k]
      })
    }
    const base = C.P.map(function (p) {
      const al = self.allocAt(p, per.m1),
        md = D.mand[p.m],
        c = self.pmCells(al, md.lo, md.hi)
      return {
        id: p.id,
        n: p.n,
        aum: p.aum[per.m1 + 1],
        al: al,
        lo: md.lo,
        hi: md.hi,
        m: p.m,
        tp: p.tp,
        cust: Object.keys(p.cust),
        nOut: c.nOut,
        fav: !!fav[p.id],
        hay: nrm(
          [
            p.n,
            p.id,
            p.tp,
            Object.keys(p.cust)
              .map(function (k) {
                return D.cu[k]
              })
              .join(' '),
            D.fams
              .filter(function (f) {
                return f.ids.indexOf(p.id) >= 0
              })
              .map(function (f) {
                return f.n
              })
              .join(' '),
          ].join(' '),
        ),
      }
    })
    const passF = function (r, F, skip) {
      if (skip !== 'm' && any(F.m) && !F.m[r.m]) return false
      if (
        skip !== 'c' &&
        any(F.c) &&
        !r.cust.some(function (k) {
          return F.c[k]
        })
      )
        return false
      if (skip !== 't' && any(F.t) && !F.t[r.tp]) return false
      if (skip !== 's') {
        if (F.s === 'out' && !r.nOut) return false
        if (F.s === 'in' && r.nOut) return false
      }
      if (F.q && r.hay.indexOf(nrm(F.q)) < 0) return false
      if (F.fav && !r.fav) return false
      return true
    }
    const pass = function (r) {
      return passF(r, { m: fm, c: fc, t: ft, s: fs, q: fq, fav: !!s.pmFav })
    }
    const rows = base.filter(pass),
      mnm = function (m) {
        return D.mand[m].n.replace('Pondera ', '')
      }
    // unidades: carteras sueltas o grupos familiares (con sus carteras como filas hijas)
    let units
    if (by === 'familia') {
      const used = {}
      units = []
      D.fams.forEach(function (f) {
        const kids = rows.filter(function (r) {
          return f.ids.indexOf(r.id) >= 0
        })
        if (kids.length) {
          kids.forEach(function (k) {
            used[k.id] = 1
          })
          units.push({ key: f.id, n: f.n, kids: kids, fam: true })
        }
      })
      rows
        .filter(function (r) {
          return !used[r.id]
        })
        .forEach(function (r) {
          units.push({ key: r.id, n: r.n, kids: [r], fam: false, one: r })
        })
    } else
      units = rows.map(function (r) {
        return { key: r.id, n: r.n, kids: [r], fam: false, one: r }
      })
    units.forEach(function (u) {
      const a = u.fam
        ? self.pmAgg(u.kids)
        : { aum: u.one.aum, al: u.one.al, lo: u.one.lo, hi: u.one.hi }
      u.agg = a
      u.cells = self.pmCells(a.al, a.lo, a.hi)
      u.aum = a.aum
      u.nOut = u.cells.nOut
    })
    const sk = s.pmSort === undefined || s.pmSort === null ? 'aum' : s.pmSort
    units.sort(function (a, b) {
      if (sk === 'out') return b.nOut - a.nOut || b.aum - a.aum
      if (typeof sk === 'number') return b.agg.al[sk] - a.agg.al[sk] || b.aum - a.aum
      return b.aum - a.aum
    })
    const cap = full || s.pmAll ? units.length : cfg.top,
      shown = units.slice(0, cap)
    const open = s.pmOpen || {}
    const mk = function (u, kid, ex) {
      const one = u.one || u,
        c = u.cells
      const mand = u.fam
        ? Object.keys(
            u.kids.reduce(function (o, k) {
              o[mnm(k.m)] = 1
              return o
            }, {}),
          ).join(' + ')
        : mnm(one.m)
      const cu = Object.keys(
        u.kids.reduce(function (o, k) {
          k.cust.forEach(function (x) {
            o[x] = 1
          })
          return o
        }, {}),
      )
      return {
        key: u.key,
        n: u.n,
        sub: u.fam ? u.kids.length + (u.kids.length === 1 ? ' cartera' : ' carteras') : one.id,
        mnx: ' · ' + (u.fam ? mand.toLowerCase() : mand),
        isFam: !!u.fam,
        isOne: !u.fam,
        exp: String(!!open[u.key]),
        kidCls: kid ? 'kid' : '',
        chCls: open[u.key] ? 'on' : '',
        aum: self.fm(u.aum, 1, false),
        cells: c.cells,
        tot: c.tot,
        totOk: c.ok,
        totCls: c.ok ? '' : 'o',
        ckCls: c.ok ? '' : 'no',
        nOut: c.nOut ? String(c.nOut) : '·',
        outCls: c.nOut ? 'o' : 'z',
        mand: mand,
        cust: cu
          .map(function (k) {
            return k
          })
          .join(' · '),
        label:
          (u.fam
            ? open[u.key]
              ? 'Ocultar las carteras de '
              : 'Mostrar las carteras de '
            : 'Abrir la auditoría de ') + u.n,
        pick: u.fam
          ? function () {
              const o = Object.assign({}, open)
              o[u.key] = !o[u.key]
              self.setState({ pmOpen: o })
            }
          : function () {
              self.auOpen(one.id)
            },
      }
    }
    const out = []
    shown.forEach(function (u) {
      out.push(mk(u, false))
      if (u.fam && open[u.key])
        u.kids
          .slice()
          .sort(function (a, b) {
            return b.aum - a.aum
          })
          .forEach(function (r) {
            const ku = {
              key: r.id,
              n: r.n,
              kids: [r],
              fam: false,
              one: r,
              cells: self.pmCells(r.al, r.lo, r.hi),
              aum: r.aum,
            }
            out.push(mk(ku, true))
          })
    })
    V.pmRows = out
    V.pmHasRows = out.length > 0
    V.pmEmpty = out.length === 0
    // total del conjunto filtrado (todas las filas, no solo las visibles): ponderado por patrimonio, suma 100,0
    if (rows.length) {
      const t = self.pmAgg(rows),
        tc = self.pmCells(t.al, t.lo, t.hi)
      V.pmTot = {
        n: 'Total de ' + rows.length + (rows.length === 1 ? ' cartera' : ' carteras'),
        sub: 'ponderado',
        aum: self.fm(t.aum, 1, false),
        cells: tc.cells,
        tot: tc.tot,
        totOk: tc.ok,
        totCls: tc.ok ? '' : 'o',
        ckCls: tc.ok ? '' : 'no',
        nOut: tc.nOut ? String(tc.nOut) : '·',
        outCls: tc.nOut ? 'o' : 'z',
      }
    } else
      V.pmTot = {
        n: '',
        sub: '',
        aum: '',
        cells: [],
        tot: '',
        totOk: false,
        totCls: '',
        ckCls: 'no',
        nOut: '',
        outCls: '',
      }
    const allOk = out.every(function (r) {
      return r.totOk
    })
    V.pmOk = allOk
    V.pmOkTxt = allOk ? 'Cada fila suma 100,0 %' : 'Hay filas que no suman 100,0 %'
    V.pmOkCls = allOk ? '' : 'o'
    // encabezado ordenable: el punto azul marca por dónde está ordenado
    V.pmHead = [['aum', 'Patrimonio']]
      .concat(
        D.cs.map(function (n, i) {
          return [i, n]
        }),
      )
      .map(function (c) {
        return {
          n: c[1],
          on: String(sk === c[0]),
          sort: function () {
            self.setState({ pmSort: sk === c[0] ? 'aum' : c[0] })
          },
          lbl: 'Ordenar por ' + (c[0] === 'aum' ? 'patrimonio' : c[1]),
        }
      })
    V.pmSortOut = {
      on: String(sk === 'out'),
      sort: function () {
        self.setState({ pmSort: sk === 'out' ? 'aum' : 'out' })
      },
    }
    // barra superior
    const unitsN = units.length,
      word = by === 'familia' ? ['familia', 'familias'] : ['cartera', 'carteras']
    V.pmSub =
      'peso de cada clase al cierre de ' +
      per.endTxt +
      ' · patrimonio en M CLP · resaltado, lo que está fuera del rango de su política, con la desviación en puntos'
    V.pmBy = [
      ['cartera', 'Por cartera'],
      ['familia', 'Por familia'],
    ].map(function (b) {
      return {
        name: b[1],
        onStr: String(by === b[0]),
        pick: function () {
          self.setState({ pmBy: b[0], pmAll: false })
        },
      }
    })
    const favN = base.filter(function (r) {
      return r.fav
    }).length
    V.pmFavN = favN
    V.pmFavStr = String(!!s.pmFav)
    V.pmFavTog = function () {
      self.setState({ pmFav: !s.pmFav, pmAll: false })
    }
    const nF =
      Object.keys(fm).filter(function (k) {
        return fm[k]
      }).length +
      Object.keys(fc).filter(function (k) {
        return fc[k]
      }).length +
      Object.keys(ft).filter(function (k) {
        return ft[k]
      }).length +
      (fs !== 'all' ? 1 : 0) +
      (fq ? 1 : 0)
    V.pmFn = nF
    V.pmHasFn = nF > 0
    V.pmFfStr = String(nF > 0)
    V.pmFo = !!s.pmFo
    V.pmFoStr = String(!!s.pmFo)
    V.pmFoTog = function () {
      if (s.pmFo) self.pfShut(false)
      else self.pfOpen()
    }
    V.pmFoClose = function () {
      self.pfShut(false)
    }
    const tog = function (key, k) {
      return function () {
        const o = Object.assign({}, s[key] || {})
        o[k] = !o[k]
        const u = {}
        u[key] = o
        u.pmAll = false
        self.setState(u)
      }
    }
    const cnt = function (f) {
      return base.filter(f).length
    }
    // panel de filtros: la hoja de Alcance (borrador que se aplica o se cancela)
    const dr0 = s.pmDr || {
      m: Object.assign({}, fm),
      c: Object.assign({}, fc),
      t: Object.assign({}, ft),
      s: fs,
      q: fq,
    }
    const dF = { m: dr0.m, c: dr0.c, t: dr0.t, s: dr0.s, q: dr0.q, fav: !!s.pmFav }
    const dRows = base.filter(function (r) {
      return passF(r, dF)
    })
    const TD = [
      ['m', 'Mandato'],
      ['c', 'Custodio'],
      ['t', 'Tipo de cliente'],
      ['s', 'Política'],
    ]
    const OPT = {
      m: ['C', 'B', 'G'].map(function (m) {
        return {
          k: m,
          name: mnm(m),
          f: function (r) {
            return r.m === m
          },
        }
      }),
      c: Object.keys(D.cu).map(function (k) {
        return {
          k: k,
          name: D.cu[k],
          f: function (r) {
            return r.cust.indexOf(k) >= 0
          },
        }
      }),
      t: ['Familia', 'Sociedad', 'Fundación', 'Sucesión'].map(function (t) {
        return {
          k: t,
          name: t,
          f: function (r) {
            return r.tp === t
          },
        }
      }),
      s: [
        [
          'all',
          'Todas',
          function () {
            return true
          },
        ],
        [
          'out',
          'Con desvíos',
          function (r) {
            return r.nOut > 0
          },
        ],
        [
          'in',
          'Dentro de rango',
          function (r) {
            return r.nOut === 0
          },
        ],
      ].map(function (o) {
        return { k: o[0], name: o[1], f: o[2] }
      }),
    }
    const ptab = s.pmFtab || 'm'
    const dUpd = function (patch) {
      self.setState({ pmDr: Object.assign({}, dr0, patch) })
    }
    const dSel = function (d, k) {
      return d === 's' ? dr0.s === k : !!dr0[d][k]
    }
    const dN = function (d) {
      return d === 's'
        ? dr0.s !== 'all'
          ? 1
          : 0
        : Object.keys(dr0[d]).filter(function (k) {
            return dr0[d][k]
          }).length
    }
    const dPick = function (d, k) {
      return function () {
        if (d === 's') {
          dUpd({ s: k })
          return
        }
        const o = Object.assign({}, dr0[d])
        if (o[k]) delete o[k]
        else o[k] = true
        const u = {}
        u[d] = o
        dUpd(u)
      }
    }
    const dOnly = function (d, k) {
      return function () {
        if (d === 's') {
          dUpd({ s: k })
          return
        }
        const o = {}
        o[k] = true
        const u = {}
        u[d] = o
        dUpd(u)
      }
    }
    V.pfOpen = !!s.pmFo
    V.pfOut = s.pmFOut ? 'is-out' : ''
    V.pfShown = dRows.length
    V.pfTotal = base.length
    V.pfShownWord = dRows.length === 1 ? 'cartera' : 'carteras'
    V.pfQ = dr0.q || ''
    V.pfHasQ = !!dr0.q
    V.pfOnQ = function (e) {
      dUpd({ q: e.target.value })
    }
    V.pfClearQ = function () {
      dUpd({ q: '' })
    }
    V.pfTabs = TD.map(function (t) {
      const n = dN(t[0])
      return {
        name: t[1],
        onStr: String(ptab === t[0]),
        n: n ? String(n) : String(OPT[t[0]].length),
        nCls: n ? 'n on' : 'n',
        pick: function () {
          self.setState({ pmFtab: t[0] })
        },
      }
    })
    V.pfLead =
      ptab === 's'
        ? 'Elige una: todas las carteras, solo las que tienen desvíos o solo las que están dentro de su rango.'
        : 'Marca los que quieras ver. Sin marcar, entran todos.'
    V.pfIsMulti = ptab !== 's'
    V.pfRows = OPT[ptab].map(function (o) {
      const n = base.filter(function (r) {
          return passF(r, dF, ptab) && o.f(r)
        }).length,
        on = dSel(ptab, o.k)
      return {
        name: o.name,
        n: String(n),
        nWord: n === 1 ? ' cartera' : ' carteras',
        ck: String(on),
        role: ptab === 's' ? 'radio' : 'checkbox',
        zCls: n ? '' : 'z',
        pick: dPick(ptab, o.k),
        only: dOnly(ptab, o.k),
        hasOnly: ptab !== 's',
      }
    })
    const sN = dN(ptab)
    V.pfSelN = ptab === 's' ? '' : String(sN)
    V.pfSelWord = ptab === 's' ? '' : sN === 1 ? 'valor marcado' : 'valores marcados'
    V.pfHasSelBar = ptab !== 's'
    V.pfCanAll = ptab !== 's' && sN < OPT[ptab].length
    V.pfHasSel = ptab !== 's' && sN > 0
    V.pfAllLbl = 'Marcar todos'
    V.pfPickAll = function () {
      const o = {}
      OPT[ptab].forEach(function (x) {
        o[x.k] = true
      })
      const u = {}
      u[ptab] = o
      dUpd(u)
    }
    V.pfClearDim = function () {
      const u = {}
      u[ptab] = ptab === 's' ? 'all' : {}
      dUpd(u)
    }
    const sum = []
    if (dr0.q)
      sum.push({
        l: 'Búsqueda',
        v: '«' + dr0.q + '»',
        rm: function () {
          dUpd({ q: '' })
        },
      })
    TD.forEach(function (t) {
      const d = t[0]
      if (!dN(d)) return
      const names = OPT[d]
        .filter(function (o) {
          return dSel(d, o.k)
        })
        .map(function (o) {
          return o.name
        })
      sum.push({
        l: t[1],
        v: names.length <= 2 ? names.join(', ') : names.length + ' valores',
        rm: function () {
          const u = {}
          u[d] = d === 's' ? 'all' : {}
          dUpd(u)
        },
      })
    })
    V.pfSum = sum
    V.pfHasSum = sum.length > 0
    V.pfNoSum = sum.length === 0
    V.pfNoSumTxt = 'Sin filtros: ves las ' + base.length + ' carteras.'
    V.pfClearAll = function () {
      dUpd({ m: {}, c: {}, t: {}, s: 'all', q: '' })
    }
    V.pfApplyLbl = dRows.length
      ? 'Aplicar · ' + dRows.length + (dRows.length === 1 ? ' cartera' : ' carteras')
      : 'Aplicar · ninguna cartera'
    V.pfPl =
      dRows.length +
      ' de ' +
      base.length +
      ' carteras' +
      (sum.length ? ' · ' + sum.length + (sum.length === 1 ? ' filtro' : ' filtros') : '')
    V.pfCancel = function () {
      self.pfShut(false)
    }
    V.pfApply = function () {
      self.pfShut(true)
    }
    V.pfSub = 'Mapa de política'
    const clearF = function () {
      self.setState({
        pmFm: {},
        pmFc: {},
        pmFt: {},
        pmFs: 'all',
        pmQ: '',
        pmFav: false,
        pmAll: false,
      })
    }
    V.pmClear = clearF
    const act = []
    ;['C', 'B', 'G'].forEach(function (m) {
      if (fm[m]) act.push({ label: mnm(m), rm: tog('pmFm', m) })
    })
    Object.keys(D.cu).forEach(function (k) {
      if (fc[k]) act.push({ label: D.cu[k], rm: tog('pmFc', k) })
    })
    Object.keys(ft).forEach(function (t) {
      if (ft[t]) act.push({ label: t, rm: tog('pmFt', t) })
    })
    if (fs !== 'all')
      act.push({
        label: fs === 'out' ? 'Con desvíos' : 'Dentro de rango',
        rm: function () {
          self.setState({ pmFs: 'all' })
        },
      })
    if (fq)
      act.push({
        label: 'Búsqueda «' + fq + '»',
        rm: function () {
          self.setState({ pmQ: '' })
        },
      })
    if (s.pmFav)
      act.push({
        label: 'Solo favoritas',
        rm: function () {
          self.setState({ pmFav: false })
        },
      })
    V.pmAct = act
    V.pmHasAct = act.length > 0
    // pantalla completa
    V.pmIsFull = full
    V.pmNotFull = !full
    V.pmFullCls = full ? 'is-full' : ''
    V.pmNameHdr = by === 'familia' ? 'Familia' : 'Cartera'
    V.pmFullLbl = full ? 'Salir de pantalla completa' : 'Ver el tablero en pantalla completa'
    V.pmFullTog = function () {
      self.setState({ pmFull: !s.pmFull, pmFo: false })
    }
    // pie
    V.pmCount =
      rows.length === 0
        ? ''
        : 'Mostrando ' +
          shown.length +
          ' de ' +
          unitsN +
          ' ' +
          (unitsN === 1 ? word[0] : word[1]) +
          (sk === 'aum' ? ' · de mayor a menor patrimonio' : '')
    V.pmCanMore = !full && unitsN > cfg.top
    V.pmMoreLbl = s.pmAll ? 'Ver solo las ' + cfg.top + ' mayores' : 'Ver las ' + unitsN
    V.pmMore = function () {
      self.setState({ pmAll: !s.pmAll })
    }
    const dflt = by === cfg.by && !s.pmAll && !s.pmFav && nF === 0 && sk === 'aum' && !any(open)
    V.pmCfgNote =
      'Vista inicial de tu firma: por ' +
      cfg.by +
      ', las ' +
      cfg.top +
      ' mayores por patrimonio. La fija el administrador en Configuración.'
    V.pmCanReset = !dflt
    V.pmReset = function () {
      self.setState({
        pmBy: cfg.by,
        pmAll: false,
        pmFav: false,
        pmFm: {},
        pmFc: {},
        pmFt: {},
        pmFs: 'all',
        pmQ: '',
        pmSort: 'aum',
        pmOpen: {},
      })
    }
    V.pmEmptyMsg =
      s.pmFav && favN === 0
        ? 'No tienes carteras favoritas en este alcance. Márcalas con la estrella al elegir el alcance.'
        : 'Ninguna cartera cumple estos filtros.'
    V.pmEmptyBtn = s.pmFav && favN === 0 ? 'Ver todas' : 'Limpiar filtros'
    V.pmEmptyDo =
      s.pmFav && favN === 0
        ? function () {
            self.setState({ pmFav: false })
          }
        : clearF
    return V
  }

  // ---------- auditoría: posiciones de una cartera, sumando exacto ----------
  auPool() {
    return [
      [
        ['Bono Bancario BCI 2028 serie Q', 'Bono bancario', 'CLP'],
        ['Letra hipotecaria Scotiabank', 'Letra hipotecaria', 'UF'],
        ['Bono Colbún serie F', 'Bono corporativo', 'UF'],
        ['Depósito a plazo Itaú 90 d', 'Depósito', 'CLP'],
        ['Bono Enel Chile serie M', 'Bono corporativo', 'UF'],
      ],
      [
        ['Bono Corporativo Microsoft 2030', 'Bono corporativo', 'USD'],
        ['Bono Tesoro EE. UU. 2029', 'Bono soberano', 'USD'],
        ['Bono Gobierno México 2031', 'Bono soberano', 'USD'],
        ['Fondo Deuda Mercados Emergentes · C', 'Fondo mutuo', 'USD'],
      ],
      [
        ['Cencosud · acción', 'Acción', 'CLP'],
        ['CMPC · acción', 'Acción', 'CLP'],
        ['Parque Arauco · acción', 'Acción', 'CLP'],
        ['Colbún · acción', 'Acción', 'CLP'],
        ['Itaú Chile · acción', 'Acción', 'CLP'],
      ],
      [
        ['iShares MSCI Japan ETF', 'ETF', 'USD'],
        ['Vanguard FTSE Europe ETF', 'ETF', 'USD'],
        ['iShares MSCI India ETF', 'ETF', 'USD'],
        ['Fondo Global Small Caps UCITS', 'Fondo mutuo', 'EUR'],
      ],
      [
        ['Fondo Inmobiliario Rentas II', 'Fondo de inversión', 'CLP'],
        ['FIP Capital Privado Sur', 'Fondo privado', 'CLP'],
        ['Fondo Deuda Privada Andes III', 'Fondo privado', 'USD'],
      ],
      [
        ['Cuenta corriente en custodia', 'Caja', 'CLP'],
        ['Cuenta en dólares', 'Caja', 'USD'],
      ],
    ]
  }
  auGroups(p, aum, al, md) {
    const D = this.data(),
      self = this,
      pool = this.auPool(),
      groups = []
    const cv = this.lrr(
      al.map(function (a) {
        return (a / 100) * aum
      }),
      aum,
      0.1,
    )
    for (let ci = 0; ci < 6; ci++) {
      const items = []
      p.h.forEach(function (h) {
        const ins = D.inst[h[0]]
        if (ins[2] !== ci || h[1] <= 0) return
        if (ins[1] === 'Otras') {
          const pl = pool[ci],
            k = Math.min(pl.length, 3 + (self.hs(p.id + ci) % 3)),
            raw = []
          for (let j = 0; j < k; j++) raw.push(1 + (self.hs(p.id + ci + 'm' + j) % 100) / 50)
          const sr = raw.reduce(function (a, b) {
            return a + b
          }, 0)
          for (let j = 0; j < k; j++) {
            const q = pl[(self.hs(p.id + ci) + j) % pl.length]
            items.push({
              w: (h[1] * raw[j]) / sr,
              name: q[0],
              t: q[1],
              ccy: q[2],
              minor: true,
              ii: -1,
              hi: h[0],
              key: p.id + '|m' + ci + '|' + j,
            })
          }
        } else
          items.push({
            w: h[1],
            name: ins[0],
            t: ins[1],
            ccy: ins[3],
            minor: false,
            ii: h[0],
            hi: h[0],
            key: p.id + '|i' + h[0],
          })
      })
      // un mismo nombre no se repite dentro de la clase (las posiciones menores salen de un conjunto pequeño)
      const seen = {}
      const its = items.filter(function (x) {
        if (seen[x.name]) return false
        seen[x.name] = 1
        return true
      })
      const W = its.reduce(function (a, x) {
        return a + x.w
      }, 0)
      if (!W) continue
      its.sort(function (a, b) {
        return b.w - a.w
      })
      const vals = this.lrr(
          its.map(function (x) {
            return (x.w / W) * cv[ci]
          }),
          cv[ci],
          0.1,
        ),
        wts = this.lrr(
          its.map(function (x) {
            return (x.w / W) * al[ci]
          }),
          al[ci],
          0.01,
        )
      const dv =
        al[ci] > md.hi[ci] + 0.049
          ? al[ci] - md.hi[ci]
          : al[ci] < md.lo[ci] - 0.049
            ? al[ci] - md.lo[ci]
            : 0
      groups.push({
        ci: ci,
        name: D.cn[ci],
        w: al[ci],
        val: cv[ci],
        lo: md.lo[ci],
        hi: md.hi[ci],
        dv: dv,
        rows: its.map(function (x, i) {
          x.val = vals[i]
          x.wc = wts[i]
          return x
        }),
      })
    }
    // custodio de cada posición: se reparte de a una, de mayor a menor, hacia el custodio al que más le falta (aproxima los pesos por custodio de la cartera)
    const ck = Object.keys(p.cust),
      need = {}
    ck.forEach(function (k) {
      need[k] = (p.cust[k] / 100) * aum
    })
    const flat = []
    groups.forEach(function (g) {
      g.rows.forEach(function (r) {
        flat.push(r)
      })
    })
    flat
      .sort(function (a, b) {
        return b.val - a.val
      })
      .forEach(function (r) {
        let best = ck[0]
        ck.forEach(function (k) {
          if (need[k] > need[best]) best = k
        })
        r.cust = best
        need[best] -= r.val
      })
    return groups
  }
  // redondeo con signo: reparte `tot` en pasos de `st` y deja la diferencia en el valor de mayor tamaño (la suma da exacto)
  rsum(v, tot, st) {
    const k = Math.round(1 / st),
      q = v.map(function (x) {
        return Math.round(x * k)
      })
    let big = 0
    v.forEach(function (x, i) {
      if (Math.abs(x) > Math.abs(v[big])) big = i
    })
    q[big] +=
      Math.round(tot * k) -
      q.reduce(function (a, b) {
        return a + b
      }, 0)
    return q.map(function (x) {
      return x / k
    })
  }
  // rentabilidad y contribución de cada posición de una cartera. Mismo método que «Posiciones del alcance»:
  // contribución = peso promedio × rentabilidad de la posición, y la suma da la rentabilidad de la cartera en el período.
  auRet(p, per, G) {
    const D = this.data(),
      self = this,
      n = per.n
    const Rc = D.CL.map(function (c) {
      return self.cmp(D.idx[c], per.m0, per.m1)
    })
    const aS = this.allocAt(p, per.m0 - 1),
      aE = this.allocAt(p, per.m1),
      own = this.cmp(p.r, per.m0, per.m1)
    const rat = [0, 1, 2, 3, 4, 5].map(function (i) {
      return aE[i] > 0 ? (aS[i] + aE[i]) / (2 * aE[i]) : 1
    })
    const R0 = {}
    p.h.forEach(function (h) {
      const ins = D.inst[h[0]]
      R0[h[0]] = ins[4] * Rc[ins[2]] + (ins[5] * n) / 12
    })
    const rows = []
    G.forEach(function (g) {
      g.rows.forEach(function (r) {
        rows.push(r)
      })
    })
    const grp = {}
    rows.forEach(function (r) {
      r.wa = r.wc * rat[r.ci]
      r.R0 = R0[r.hi] || 0
      r.e = 0
      if (r.minor) (grp[r.hi] = grp[r.hi] || []).push(r)
    })
    // las posiciones menores de un mismo instrumento se diferencian entre sí sin mover el promedio
    Object.keys(grp).forEach(function (k) {
      const L = grp[k]
      L.forEach(function (r) {
        r.e = ((self.hs(r.key + 'e') % 2001) / 1000 - 1) * 1.6
      })
      const sw = L.reduce(function (a, r) {
          return a + r.wa
        }, 0),
        me = sw
          ? L.reduce(function (a, r) {
              return a + r.wa * r.e
            }, 0) / sw
          : 0
      L.forEach(function (r) {
        r.e -= me
      })
    })
    let raw = 0,
      sw = 0
    rows.forEach(function (r) {
      raw += (r.wa / 100) * (r.R0 + r.e)
      sw += r.wa / 100
    })
    const delta = sw ? (own - raw) / sw : 0
    rows.forEach(function (r) {
      r.R = r.R0 + r.e + delta
      r.c = (r.wa / 100) * r.R
    })
    const cd = this.rsum(
      rows.map(function (r) {
        return r.c
      }),
      own,
      0.01,
    )
    rows.forEach(function (r, i) {
      r.cd = cd[i]
    })
    return { own: own, rows: rows }
  }
  // cómo se llegó a la rentabilidad de una posición: precio, ingresos y tipo de cambio (los tres se componen)
  auRcalc(r, per, ty, price, ccyTxt) {
    const self = this,
      fx0 = this.auFx(r.ccy, per.m0 - 1),
      fx1 = this.auFx(r.ccy, per.m1),
      f = r.ccy === 'CLP' ? 0 : (fx1 / fx0 - 1) * 100
    const YLD = {
      'Bono soberano': 3.9,
      'Bono bancario': 5.1,
      'Bono corporativo': 5.6,
      'Letra hipotecaria': 4.8,
      Depósito: 5.4,
      Acción: 3.0,
      ETF: 1.4,
    }
    const incLbl = ty.cash
      ? 'Intereses'
      : r.t === 'Acción'
        ? 'Dividendos'
        : r.t === 'ETF'
          ? 'Distribuciones'
          : YLD[r.t]
            ? 'Cupones e intereses'
            : 'Ingresos'
    let inc, P
    if (ty.cash) {
      inc = ((1 + r.R / 100) / (1 + f / 100) - 1) * 100
      P = 0
    } else {
      inc = ((YLD[r.t] || 0) * per.n) / 12
      P = ((1 + r.R / 100) / (1 + f / 100) / (1 + inc / 100) - 1) * 100
    }
    const ptx = function (x) {
      return ty.pct ? self.fm(x, ty.pd, false) + ' % del par' : ccyTxt + self.fm(x, ty.pd, false)
    }
    const lines = []
    if (!ty.cash)
      lines.push({
        l: 'Precio',
        v: ptx(price / (1 + P / 100)) + ' → ' + ptx(price),
        d: this.fp(P, 2, true),
        dCls: this.neg(P),
      })
    lines.push({
      l: incLbl,
      v: inc ? 'devengados en el período' : 'sin ingresos en el período',
      d: this.fp(inc, 2, true),
      dCls: this.neg(inc),
    })
    if (r.ccy !== 'CLP')
      lines.push({
        l: 'Tipo de cambio',
        v: '$ ' + this.fm(fx0, 2, false) + ' → $ ' + this.fm(fx1, 2, false),
        d: this.fp(f, 2, true),
        dCls: this.neg(f),
      })
    const fac = function (x) {
      return '(1 ' + (x < 0 ? '−' : '+') + ' ' + self.fm(Math.abs(x), 2, false) + ' %)'
    }
    const parts = (ty.cash ? [] : [P]).concat([inc]).concat(r.ccy !== 'CLP' ? [f] : [])
    return {
      lines: lines,
      res: r.ccy === 'CLP' ? 'Rentabilidad' : 'Rentabilidad en pesos',
      resV: this.fp(r.R, 2, true),
      resCls: this.neg(r.R),
      formula: parts.map(fac).join(' × ') + ' − 1',
      wa: this.fp(r.wa, 2, false),
      ret: this.fp(r.R, 2, true),
      c: this.fm(r.cd, 2, true) + ' pts',
      per: per.rangeTxt,
    }
  }
  // fechas del cierre a partir del mes de corte
  auDates(per) {
    const D = this.data(),
      m1 = per.m1,
      y = 2024 + Math.floor(m1 / 12),
      k = m1 % 12,
      last = this.lastDay(m1)
    const nm = m1 + 1,
      ny = 2024 + Math.floor(nm / 12),
      nk = nm % 12,
      pm = m1 - 2,
      py = 2024 + Math.floor(pm / 12),
      pk = ((pm % 12) + 12) % 12
    const self = this
    return {
      asof: last + ' ' + D.mn[k] + ' ' + y,
      iso: y + '-' + this.pad2(k + 1) + '-' + last,
      mm: this.pad2(k + 1) + String(y).slice(2),
      mon: D.mn[k] + ' ' + y,
      at: function (d, h, mi) {
        return (
          d +
          ' ' +
          D.mn[nk] +
          (ny !== y ? ' ' + ny : '') +
          ' · ' +
          self.pad2(h) +
          ':' +
          self.pad2(mi)
        )
      },
      before: function (d, h, mi) {
        return (
          d +
          ' ' +
          D.mn[pk] +
          (py !== y ? ' ' + py : '') +
          ' · ' +
          self.pad2(h) +
          ':' +
          self.pad2(mi)
        )
      },
      m: m1,
    }
  }
  auFx(ccy, m) {
    const base = { CLP: 1, USD: 934.18, EUR: 1019.52, UF: 39462.87 },
      idx = { USD: 1, EUR: 2, UF: 3 }
    if (ccy === 'CLP') return 1
    return (
      base[ccy] *
      (1 + (this.wig(m, idx[ccy]) - this.wig(31, idx[ccy])) * (ccy === 'UF' ? 0.02 : 0.06))
    )
  }
  // cómo se valoriza cada tipo de instrumento: unidad, rango de precio y fuente
  auType(t) {
    const T = {
      ETF: {
        u: 'unidades',
        lo: 60,
        hi: 480,
        src: 'Cierre de bolsa del día',
        cls: 'ETF cotizado',
        pf: 1,
        pd: 4,
      },
      'Fondo mutuo': {
        u: 'cuotas',
        lo: 1200,
        hi: 4600,
        src: 'Valor cuota del día informado por la administradora',
        cls: 'Fondo mutuo',
        pf: 1,
        pd: 4,
      },
      Acción: {
        u: 'acciones',
        lo: 140,
        hi: 9400,
        src: 'Cierre de la Bolsa de Santiago',
        cls: 'Acción local',
        pf: 1,
        pd: 2,
      },
      'Bono soberano': {
        u: 'nominales',
        lo: 96,
        hi: 106,
        src: 'Precio del proveedor de precios (TIR de cierre)',
        cls: 'Bono soberano',
        pf: 0.01,
        pd: 4,
        pct: true,
      },
      'Bono bancario': {
        u: 'nominales',
        lo: 96,
        hi: 106,
        src: 'Precio del proveedor de precios (TIR de cierre)',
        cls: 'Bono bancario',
        pf: 0.01,
        pd: 4,
        pct: true,
      },
      'Bono corporativo': {
        u: 'nominales',
        lo: 96,
        hi: 106,
        src: 'Precio del proveedor de precios (TIR de cierre)',
        cls: 'Bono corporativo',
        pf: 0.01,
        pd: 4,
        pct: true,
      },
      'Letra hipotecaria': {
        u: 'nominales',
        lo: 98,
        hi: 108,
        src: 'Precio del proveedor de precios (TIR de cierre)',
        cls: 'Letra hipotecaria',
        pf: 0.01,
        pd: 4,
        pct: true,
      },
      Depósito: {
        u: 'nominales',
        lo: 100,
        hi: 101.8,
        src: 'Valor presente a la tasa del depósito, informado por el custodio',
        cls: 'Depósito a plazo',
        pf: 0.01,
        pd: 4,
        pct: true,
      },
      'Fondo de inversión': {
        u: 'cuotas',
        lo: 18000,
        hi: 52000,
        src: 'Último valor cuota informado por la administradora',
        cls: 'Fondo de inversión',
        pf: 1,
        pd: 2,
      },
      'Fondo privado': {
        u: 'cuotas',
        lo: 24000,
        hi: 98000,
        src: 'Último valor informado por la administradora (30 jun)',
        cls: 'Fondo privado',
        pf: 1,
        pd: 2,
        stale: true,
      },
      Caja: {
        u: 'saldo',
        lo: 1,
        hi: 1,
        src: 'Saldo informado por el custodio',
        cls: 'Caja',
        pf: 1,
        pd: 2,
        cash: true,
      },
    }
    return T[t] || T['Fondo mutuo']
  }
  // linaje de una posición (o del cierre completo de la cartera si no hay posición elegida)
  auLin(p, pos, per, aum, groups) {
    const D = this.data(),
      self = this,
      dt = this.auDates(per),
      acc = p.id.slice(4),
      V = {}
    V.rc = null
    const CF = {
      BTG: { ext: 'csv', via: 'SFTP' },
      CRE: { ext: 'xlsx', via: 'correo seguro' },
      MBI: { ext: 'csv', via: 'API' },
      SAM: { ext: 'xlsx', via: 'SFTP' },
    }
    const file = function (k) {
      return k + '_posiciones_' + dt.iso + '.' + CF[k].ext
    }
    const rowsOf = function (k) {
      return 400 + (self.hs(k + dt.iso) % 1500)
    }
    const art = function (k) {
      return 'ART-' + (40000 + (self.hs(k + dt.iso) % 9000))
    }
    const hashS = function (k) {
      const h = self.hx(file(k), 64)
      return { s: h.slice(0, 6) + '…' + h.slice(-4), f: h }
    }
    const evId = function (key, i) {
      return 'EVT-' + (88000 + (self.hs(key) % 800) + i * 7)
    }
    const corr = 'CORR-CIERRE-' + dt.iso.slice(0, 7)
    const evs = []
    const push = function (when, act, code, who, role, why, ev, ck) {
      evs.push({
        id: evId(pos ? pos.key : p.id, evs.length),
        when: when,
        act: act,
        code: code,
        who: who,
        human: who.indexOf('proc:') !== 0 && who !== 'sistema',
        role: role,
        why: why,
        ev: ev || '',
        hasEv: !!ev,
        ck: ck || '',
        hasCk: !!ck,
        last: false,
      })
    }
    const chk = 'Checker distinto del maker: aprobó M. Soto, preparó R. Ibarra'
    if (!pos) {
      // linaje del cierre completo
      V.files = Object.keys(p.cust).map(function (k) {
        const h = hashS(k)
        return {
          cust: D.cu[k],
          name: file(k),
          via: CF[k].via,
          at: dt.at(1, 6, self.hs(k + 'r') % 40),
          rows: self.fm(rowsOf(k), 0, false) + ' filas',
          id: art(k),
          hash: h.s,
          full: h.f,
          diff: 'diferencia 0,0 M',
        }
      })
      Object.keys(p.cust).forEach(function (k, i) {
        push(
          dt.at(1, 6, self.hs(k + 'r') % 40),
          'Archivo recibido',
          'receive',
          'proc:ingesta@v2',
          'proceso',
          file(k) + ' por ' + CF[k].via + '; huella verificada.',
        )
        push(
          dt.at(1, 7, 10 + i * 4),
          'Conciliado',
          'reconcile',
          'proc:conciliacion@v2',
          'proceso',
          'Posiciones y valor de ' + D.cu[k] + ' coinciden con su cartola · diferencia 0,0 M.',
        )
      })
      const nv = self.hs(p.id + dt.iso) % 3
      if (nv)
        push(
          dt.at(3, 11, 20),
          'Preguntas al cliente',
          'ask',
          'R. Ibarra',
          'maker',
          nv +
            (nv === 1 ? ' pregunta enviada y respondida' : ' preguntas enviadas y respondidas') +
            ' antes de cerrar.',
          'VAL-0' + (180 + (self.hs(p.id) % 40)),
          '',
        )
      push(
        dt.at(9, 16, 12),
        'Cierre aprobado',
        'approve',
        'M. Soto',
        'checker',
        'Aprobó el cierre de ' + p.n + ' al ' + dt.asof + '.',
        '',
        chk,
      )
      push(
        dt.at(10, 11, 2),
        'Publicado',
        'publish',
        'sistema',
        'sistema',
        'Cartola de ' + dt.mon + ' v1 publicada · ' + corr + '.',
      )
      V.nodes = []
      V.calc = null
    } else {
      const ty = this.auType(pos.t),
        cu = pos.cust,
        h = hashS(cu),
        tick =
          pos.name
            .replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ ]/g, ' ')
            .split(' ')
            .filter(function (w) {
              return w.length > 1 && w !== 'de' && w !== 'del'
            })
            .slice(0, 3)
            .map(function (w) {
              return w[0].toUpperCase()
            })
            .join('') +
          ((this.hs(pos.name) % 9) + 1)
      const fx = this.auFx(pos.ccy, per.m1),
        unit = (pos.val * 1e6) / fx
      const price0 = ty.lo + (ty.hi - ty.lo) * ((this.hs(pos.name + 'p') % 1000) / 1000)
      const qty = ty.cash
        ? Math.round(unit * 100) / 100
        : Math.max(1, Math.round(unit / (price0 * ty.pf)))
      const price = ty.cash
        ? 1
        : Math.round((unit / (qty * ty.pf)) * Math.pow(10, ty.pd)) / Math.pow(10, ty.pd)
      const sfx = this.pad2(10 + (this.hs(p.id + cu) % 80)),
        rowN = 50 + (this.hs(pos.key) % 1200),
        mapV = 3 + (this.hs(cu) % 2)
      const mapId = 'MAP-' + cu + '-POS@v4',
        srId =
          'SR-' +
          art(cu).slice(4) +
          '-' +
          this.pad2(Math.floor(rowN / 100)) +
          String(rowN % 100).padStart(2, '0')
      const factId = 'FACT-' + acc + '-' + tick + '-' + dt.mm,
        ccyTxt = pos.ccy === 'CLP' ? '' : { USD: 'US$ ', EUR: '€ ', UF: 'UF ' }[pos.ccy]
      const priceTxt = ty.cash
        ? '1'
        : ty.pct
          ? this.fm(price, ty.pd, false) + ' % del par'
          : ccyTxt + this.fm(price, ty.pd, false)
      const nm = pos.name,
        special = nm === 'iShares Core MSCI EM',
        stale = ty.stale
      const fxSrc =
        pos.ccy === 'USD'
          ? 'Dólar observado, último día hábil'
          : pos.ccy === 'EUR'
            ? 'Euro de referencia, último día hábil'
            : pos.ccy === 'UF'
              ? 'UF del día (CMF)'
              : ''
      V.nodes = [
        {
          k: '1 · Archivo original',
          t: file(cu),
          id: art(cu),
          cur: false,
          lines: [
            { l: 'Recibido', v: dt.at(1, 6, this.hs(cu + 'r') % 40) + ' · ' + CF[cu].via },
            { l: 'Filas', v: this.fm(rowsOf(cu), 0, false) },
            { l: 'Huella SHA-256', v: h.s, title: h.f },
            { l: 'Custodio', v: D.cu[cu] },
          ],
        },
        {
          k: '2 · Fila del archivo',
          t: 'Fila ' + this.fm(rowN, 0, false) + ' · cuenta ' + acc + '-' + sfx,
          id: srId,
          cur: false,
          lines: [
            { l: 'Nemotécnico', v: tick },
            { l: 'Cantidad', v: this.fm(qty, ty.cash ? 2 : 0, false) + ' ' + ty.u },
            { l: 'Precio', v: priceTxt },
            { l: 'Moneda', v: pos.ccy },
          ],
        },
        {
          k: '3 · Regla de conversión',
          t: ty.cls + ' → ' + D.cn[pos.ci || 0],
          id: mapId,
          cur: false,
          lines: [
            { l: 'Versión', v: 'v4 · vigente desde ' + dt.before(27, 9, 35).split(' · ')[0] },
            { l: 'Aprobada por', v: 'M. Soto' },
            { l: 'Precio', v: ty.src },
          ].concat(fxSrc ? [{ l: 'Tipo de cambio', v: fxSrc }] : []),
        },
        {
          k: '4 · Cifra publicada',
          t:
            this.fm(pos.val, 1, false) +
            ' M CLP · ' +
            this.fm(pos.wc, 2, false) +
            ' % de la cartera',
          id: factId + '@v1',
          cur: true,
          lines: [
            { l: 'Corte', v: dt.asof },
            {
              l: 'Estado',
              v: stale ? 'Conciliada · valor informado al 30 jun' : 'Conciliada con el custodio',
            },
            { l: 'Publicada', v: dt.at(10, 11, 2) },
            {
              l: 'Alimenta',
              v: 'mapa de política (' + D.cs[pos.ci || 0] + '), posiciones y exposición',
            },
          ],
        },
      ]
      V.calc = {
        qty: this.fm(qty, ty.cash ? 2 : 0, false),
        unit: ty.u,
        price: priceTxt,
        hasFx: pos.ccy !== 'CLP',
        fxLbl:
          { USD: 'dólar observado', EUR: 'euro', UF: 'valor de la UF' }[pos.ccy] ||
          'tipo de cambio',
        fx: '$ ' + this.fm(fx, 2, false),
        val: this.fm(pos.val, 1, false) + ' M CLP',
        note: pos.minor
          ? 'Posición menor: en las pantallas del cliente se agrupa en «Otras posiciones».'
          : '',
      }
      V.calc.hasNote = !!V.calc.note
      V.rc = this.auRcalc(pos, per, ty, price, ccyTxt)
      // eventos
      if (special) {
        push(
          dt.before(26, 15, 40),
          'Marcada para revisar',
          'flag',
          'proc:valorizacion@v3',
          'proceso',
          'El custodio la informa como «Fondo mutuo»; cotiza en bolsa y cambia la fuente de precio.',
          'VAL-0188',
        )
        push(
          dt.before(27, 9, 12),
          'Respondió el cliente',
          'answer',
          'Pondera (cliente)',
          'cliente',
          'Respondió «Valorizar como ETF».',
          'VAL-0188',
        )
        push(
          dt.before(27, 9, 35),
          'Reclasificada',
          'reclassify',
          'R. Ibarra',
          'maker',
          'Fondo mutuo → ETF cotizado. La regla v4 reemplaza a la v3.',
          'VAL-0188',
        )
        push(
          dt.before(27, 11, 0),
          'Cambio aprobado',
          'approve',
          'M. Soto',
          'checker',
          'Aprobó el cambio de clasificación (posición sobre 0,10 % de la cartera).',
          'VAL-0188',
          chk,
        )
      }
      push(
        dt.at(1, 6, this.hs(cu + 'r') % 40),
        'Archivo recibido',
        'receive',
        'proc:ingesta@v2',
        'proceso',
        file(cu) + ' por ' + CF[cu].via + '; huella ' + h.s + ' verificada.',
      )
      push(
        dt.at(1, 6, 45),
        'Fila leída',
        'parse',
        'proc:lector-' + cu.toLowerCase() + '@2.3',
        'proceso',
        'Fila ' +
          this.fm(rowN, 0, false) +
          ' → cuenta ' +
          acc +
          '-' +
          sfx +
          '. Ninguna fila rechazada en el archivo.',
      )
      push(
        dt.at(1, 7, 2),
        'Clasificada',
        'map',
        'proc:mapeo@v4',
        'proceso',
        ty.cls + ' → ' + D.cn[pos.ci || 0] + ' (' + mapId + ').',
      )
      push(
        dt.at(1, 7, 6),
        'Valorizada',
        'value',
        'proc:valorizacion@v3',
        'proceso',
        this.fm(qty, ty.cash ? 2 : 0, false) +
          ' ' +
          ty.u +
          ' × ' +
          priceTxt +
          (pos.ccy !== 'CLP' ? ' × $ ' + this.fm(fx, 2, false) : '') +
          ' = ' +
          this.fm(pos.val, 1, false) +
          ' M CLP.',
      )
      push(
        dt.at(1, 7, 14),
        'Conciliada',
        'reconcile',
        'proc:conciliacion@v2',
        'proceso',
        'Cantidad y valor coinciden con la cartola de ' + D.cu[cu] + ' · diferencia 0,0 M.',
      )
      if (stale) {
        const vid = 'VAL-0' + (200 + (this.hs(pos.key) % 60))
        push(
          dt.at(4, 10, 25),
          'Valor vigente aceptado',
          'accept_stale',
          'R. Ibarra',
          'maker',
          'La administradora no informó un valor posterior al 30 jun; se mantiene el último informado.',
          vid,
        )
        push(
          dt.at(4, 15, 40),
          'Cambio aprobado',
          'approve',
          'M. Soto',
          'checker',
          'Aprobó mantener el valor (posición sobre 0,10 % de la cartera).',
          vid,
          chk,
        )
      }
      push(
        dt.at(9, 16, 12),
        'Cierre aprobado',
        'approve',
        'M. Soto',
        'checker',
        'Aprobó el cierre de ' + p.n + ' al ' + dt.asof + '.',
        '',
        chk,
      )
      push(
        dt.at(10, 11, 2),
        'Publicado',
        'publish',
        'sistema',
        'sistema',
        'Cartola de ' + dt.mon + ' v1 publicada con ' + factId + ' · ' + corr + '.',
      )
      V.files = []
    }
    evs[evs.length - 1].last = true
    V.evs = evs
    V.corr = corr
    return V
  }
  auOpen(id, ci, key) {
    try {
      this._auFrom = document.activeElement
    } catch (e) {}
    const col = {}
    if (ci !== undefined && ci !== null) for (let i = 0; i < 6; i++) if (i !== ci) col[i] = true
    this.setState({
      au: { id: id, key: key || null, tab: 'd', col: col },
      auClosing: false,
      dr: null,
      full: false,
      pmFo: false,
    })
    if (typeof setTimeout !== 'undefined')
      setTimeout(function () {
        try {
          const b =
            document.querySelector('.au .au-r[aria-pressed="true"]') ||
            document.querySelector('.au .au-gh')
          if (b) {
            b.focus()
            if (b.scrollIntoView) b.scrollIntoView({ block: 'nearest' })
          }
        } catch (e) {}
      }, 80)
  }
  pfOpen() {
    const s = this.state
    if (s.pmFo) return
    try {
      this._pfFrom = document.activeElement
    } catch (e) {}
    this.setState({
      pmFo: true,
      pmFOut: false,
      pmFtab: s.pmFtab || 'm',
      pmDr: {
        m: Object.assign({}, s.pmFm || {}),
        c: Object.assign({}, s.pmFc || {}),
        t: Object.assign({}, s.pmFt || {}),
        s: s.pmFs || 'all',
        q: s.pmQ || '',
      },
    })
    if (typeof setTimeout !== 'undefined')
      setTimeout(function () {
        try {
          const b =
            document.querySelector('.pfd .asd-rb') ||
            document.querySelector('.pfd .tab[aria-selected="true"]')
          if (b) b.focus()
        } catch (e) {}
      }, 80)
  }
  pfShut(apply) {
    const s = this.state,
      self = this
    if (!s.pmFo || s.pmFOut) return
    const d = s.pmDr
    const fin = function () {
      const u = { pmFo: false, pmFOut: false, pmDr: null }
      if (apply && d) {
        u.pmFm = d.m
        u.pmFc = d.c
        u.pmFt = d.t
        u.pmFs = d.s
        u.pmQ = d.q
        u.pmAll = false
      }
      self.setState(u)
      try {
        const b = self._pfFrom
        if (b && b.focus && document.contains(b)) b.focus()
      } catch (e) {}
    }
    if (typeof setTimeout === 'undefined') {
      fin()
      return
    }
    this.setState({ pmFOut: true })
    setTimeout(fin, 170)
  }
  auToLin() {
    if (typeof setTimeout === 'undefined') return
    setTimeout(function () {
      try {
        if (window.innerWidth < 1200) {
          const e = document.querySelector('.au .au-rt')
          if (e && e.scrollIntoView) e.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      } catch (e) {}
    }, 60)
  }
  auShut() {
    const self = this
    if (!this.state.au || this.state.auClosing) return
    const fin = function () {
      self.setState({ au: null, auClosing: false })
      try {
        const b = self._auFrom
        if (b && b.focus && document.contains(b)) b.focus()
      } catch (e) {}
    }
    if (typeof setTimeout === 'undefined') {
      fin()
      return
    }
    this.setState({ auClosing: true })
    setTimeout(fin, 170)
  }
  // insights de una posición, según el SDD: lotes y costo (CAP-CALC-POS-01), precio/ingreso/moneda (CAP-CALC-PERF-01),
  // renta fija (CAP-CALC-FI-01), política (CAP-ADV-POL-01), control de precio (CAP-MD-PRC-CTL-01), conciliación (CAP-REC-POS-01),
  // eventos (CAP-CA-LFC-01) y señales (CAP-ADV-OPP-01). Datos de ejemplo, deterministas por posición.
  auIns(r, g, per) {
    const self = this,
      D = this.data(),
      ty = this.auType(r.t),
      fx1 = this.auFx(r.ccy, per.m1),
      fx0 = this.auFx(r.ccy, per.m0 - 1)
    const h = function (k, m) {
      return self.hs(r.name + '|' + k) % m
    }
    const unit = (r.val * 1e6) / fx1,
      price0 = ty.lo + (ty.hi - ty.lo) * ((this.hs(r.name + 'p') % 1000) / 1000)
    const qty = ty.cash
      ? Math.round(unit * 100) / 100
      : Math.max(1, Math.round(unit / (price0 * ty.pf)))
    const price = ty.cash
      ? 1
      : Math.round((unit / (qty * ty.pf)) * Math.pow(10, ty.pd)) / Math.pow(10, ty.pd)
    const ct = r.ccy === 'CLP' ? '' : { USD: 'US$ ', EUR: '€ ', UF: 'UF ' }[r.ccy] || ''
    const pt = function (x) {
      return ty.pct ? self.fm(x, 2, false) + ' %' : ct + self.fm(x, Math.min(ty.pd, 2), false)
    }
    const YLD = {
      'Bono soberano': 3.9,
      'Bono bancario': 5.1,
      'Bono corporativo': 5.6,
      'Letra hipotecaria': 4.8,
      Depósito: 5.4,
      Acción: 3.0,
      ETF: 1.4,
    }
    const f = r.ccy === 'CLP' ? 0 : (fx1 / fx0 - 1) * 100
    let inc, P
    if (ty.cash) {
      inc = ((1 + r.R / 100) / (1 + f / 100) - 1) * 100
      P = 0
    } else {
      inc = ((YLD[r.t] || 0) * per.n) / 12
      P = ((1 + r.R / 100) / (1 + f / 100) / (1 + inc / 100) - 1) * 100
    }
    const up = ty.cash ? 0 : h('u', 3200) / 100 - 8,
      cost = price / (1 + up / 100),
      unr = ty.cash ? 0 : r.val - r.val / (1 + up / 100),
      incM = (r.val * inc) / 100
    const fi = !!ty.pct,
      dep = r.t === 'Depósito'
    const MN = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
    const endY = 2024 + Math.floor(per.m1 / 12),
      endM = per.m1 % 12
    const dPlus = function (d) {
      const t = new Date(endY, endM + 1, 0)
      t.setDate(t.getDate() + d)
      return t.getDate() + ' ' + MN[t.getMonth()] + ' ' + t.getFullYear()
    }
    const o = {}
    const put = function (k, v, c) {
      o[k] = v
      o[k + 'Cls'] = c || ''
    }
    put('val', self.fm(r.val, 1, false))
    put('w', self.fm(r.wc, 2, false) + ' %')
    put('ret', self.fp(r.R, 1, true), self.neg(r.R))
    put('ctr', self.fm(r.cd, 2, true), self.neg(r.cd))
    put('qty', ty.cash ? '—' : self.fm(qty, 0, false), ty.cash ? 'mu' : '')
    put('px', ty.cash ? '—' : pt(price), ty.cash ? 'mu' : '')
    put('cost', ty.cash ? '—' : pt(cost), ty.cash ? 'mu' : '')
    put('unr', ty.cash ? '—' : self.fm(unr, 1, true), ty.cash ? 'mu' : self.neg(unr))
    put('unrp', ty.cash ? '—' : self.fp(up, 1, true), ty.cash ? 'mu' : self.neg(up))
    put('inc', self.fm(incM, 2, false), incM ? '' : 'mu')
    put('dP', ty.cash ? '—' : self.fp(P, 1, true), ty.cash ? 'mu' : self.neg(P))
    put('dI', self.fp(inc, 1, true), self.neg(inc))
    put('dF', r.ccy === 'CLP' ? '—' : self.fp(f, 1, true), r.ccy === 'CLP' ? 'mu' : self.neg(f))
    // renta fija
    const base = { CLP: 5.0, UF: 2.0, USD: 4.1, EUR: 3.0 }[r.ccy] || 5
    const ytm = fi
      ? base +
        ({
          'Bono soberano': 0,
          'Bono bancario': 0.5,
          'Bono corporativo': 0.9,
          'Letra hipotecaria': 0.7,
          Depósito: 0.4,
        }[r.t] || 0.5) +
        h('y', 60) / 100
      : null
    const dur = fi
      ? dep
        ? 0.1 + h('d', 80) / 100
        : { 'Bono soberano': 2 + h('d', 700) / 100, 'Letra hipotecaria': 3 + h('d', 400) / 100 }[
            r.t
          ] || 1.5 + h('d', 450) / 100
      : null
    const days = dep ? 12 + h('dd', 160) : 0
    const matTxt = !fi
      ? '—'
      : dep
        ? dPlus(days)
        : h('md', 28) + 1 + ' ' + MN[h('mm', 12)] + ' ' + (2027 + h('my', 12))
    put('ytm', fi ? self.fp(ytm, 2, false) : '—', fi ? '' : 'mu')
    put('dur', fi ? self.fm(dur, 2, false) : '—', fi ? '' : 'mu')
    put('dv01', fi ? self.fm(r.val * dur * 0.1, 1, false) : '—', fi ? '' : 'mu')
    put(
      'acc',
      fi ? self.fm((((r.val * ytm) / 100) * (10 + h('a', 170))) / 365, 2, false) : '—',
      fi ? '' : 'mu',
    )
    o.mat = matTxt
    o.cpn = fi && !dep ? (h('cd', 2) ? 1 : 15) + ' ' + MN[(endM + 1 + h('c', 6)) % 12] : '—'
    o.rat = fi
      ? r.ccy === 'USD'
        ? ['AA+', 'A', 'A−', 'BBB+'][h('r', 4)]
        : r.t === 'Bono soberano'
          ? 'AAA'
          : ['AA+', 'AA', 'AA−', 'A+'][h('r', 4)]
      : '—'
    o.ccy = r.ccy
    // política: peso del emisor contra el límite (10 %) y margen de alerta de 2 puntos
    const issuerW =
      fi && !dep && r.t !== 'Bono soberano'
        ? r.wc * (1.2 + h('iw', 100) / 100)
        : r.t === 'Acción'
          ? r.wc * (1 + h('iw', 60) / 100)
          : 0
    o.iss = issuerW ? self.fm(issuerW, 1, false) + ' % · límite 10 %' : '—'
    const pol = issuerW > 10 ? 'Incumple' : issuerW > 8 ? 'Alerta' : 'Cumple'
    put('pol', pol, pol === 'Incumple' ? 'err' : pol === 'Alerta' ? 'warn' : 'ok')
    o.liq =
      {
        ETF: 'T+2 · bolsa',
        Acción: 'T+2 · bolsa',
        'Fondo mutuo': 'Rescate en T+1',
        'Bono soberano': 'T+2 · alta',
        'Bono bancario': 'T+2',
        'Bono corporativo': 'T+2 · poca profundidad',
        'Letra hipotecaria': 'T+2 · poca profundidad',
        Depósito: 'Al vencimiento',
        'Fondo de inversión': 'Bolsa · baja liquidez',
        'Fondo privado': 'Sin rescate · ventana anual',
        Caja: 'Inmediata',
      }[r.t] || 'T+2'
    o.evt = dep
      ? 'Vence en ' + days + ' días'
      : fi
        ? 'Cupón · ' + o.cpn
        : r.t === 'Acción' && h('dv', 3) === 0
          ? 'Dividendo · 14 oct'
          : r.t === 'Fondo privado'
            ? 'Llamado de capital · nov'
            : r.t === 'ETF' && r.ccy === 'USD'
              ? 'Distribución · dic'
              : '—'
    o.cust = D.cu[r.cust]
    o.cls = g.name
    // calidad del dato: estado, fuente, antigüedad y conciliación
    const stale = !!ty.stale,
      back = !stale && !ty.cash && h('st', 13) === 0
    const age = stale
      ? 63
      : back
        ? 6
        : r.t === 'Fondo mutuo' || r.t === 'Fondo de inversión'
          ? 1
          : 0
    put('st', stale || back ? 'Provisional' : 'Valorizado', stale || back ? 'warn' : 'ok')
    const srcBase =
      {
        Acción: 'Bolsa de Santiago',
        ETF: r.ccy === 'USD' ? 'Bloomberg' : 'Bolsa de Santiago',
        'Fondo mutuo': 'Administradora · valor cuota',
        'Fondo de inversión': 'Bolsa de Santiago',
        'Fondo privado': 'Administradora · 30 jun',
        Depósito: 'Custodio · tasa pactada',
        Caja: 'Custodio',
      }[r.t] || (r.ccy === 'USD' ? 'Bloomberg' : 'RiskAmerica')
    o.src = srcBase + (back ? ' · respaldo' : ty.cash || stale ? '' : ' · primaria')
    o.age = ty.cash ? '—' : age === 0 ? 'Del cierre' : age + (age === 1 ? ' día' : ' días')
    const rc = ty.cash ? 9 : h('rc', 11)
    put(
      'rec',
      rc === 0
        ? 'Precio · dif. ' + self.fm(Math.max(0.01, r.val * 0.0004), 2, false) + ' M'
        : rc === 1
          ? 'Temporalidad · cuadra el 1 sep'
          : 'Cuadra con la cartola',
      rc === 0 ? 'warn' : rc === 1 ? 'mu' : 'ok',
    )
    const pld = !ty.cash && !stale && h('pl', 17) === 0
    put('pld', pld ? '40 %' : '—', pld ? '' : 'mu')
    const nl = ty.cash ? 0 : 1 + h('l', 4)
    o.lots = ty.cash
      ? '—'
      : nl +
        (nl === 1 ? ' lote' : ' lotes') +
        ' · desde ' +
        MN[h('lm', 12)] +
        ' ' +
        (2019 + h('ly', 7))
    // señal de varenne: una por posición, la de mayor prioridad
    let sig = ''
    if (pol === 'Incumple')
      sig = 'Emisor sobre el límite: ' + self.fm(issuerW, 1, false) + ' % contra 10 %.'
    else if (dep && days <= 60) sig = 'Vence en ' + days + ' días: decide la reinversión.'
    else if (stale) sig = 'Valor de hace ' + age + ' días: pide el NAV actualizado.'
    else if (back) sig = 'Precio de respaldo hace ' + age + ' días: revisa la fuente.'
    else if (rc === 0) sig = 'No cuadra con la cartola: diferencia de precio.'
    else if (up < -5) sig = 'Pérdida no realizada de ' + self.fp(up, 1, true) + ': revisa la tesis.'
    else if (pld) sig = 'El 40 % está en garantía: no está libre para vender.'
    else if (ty.cash && r.wc > 3) sig = 'Caja sobre 3 % de la cartera: evalúa invertirla.'
    else if (pol === 'Alerta')
      sig = 'Emisor cerca del límite: ' + self.fm(issuerW, 1, false) + ' % de 10 %.'
    o.sig = sig || '—'
    o.sigCls = sig ? 'on' : 'mu'
    o._ = {
      unr: unr,
      inc: incM,
      dv01: fi ? r.val * dur * 0.1 : 0,
      acc: fi ? (((r.val * ytm) / 100) * (10 + h('a', 170))) / 365 : 0,
      durV: fi ? dur * r.val : 0,
      fiV: fi ? r.val : 0,
      sig: !!sig,
    }
    return o
  }
  auGIns(g, rows, gx) {
    const self = this,
      o = {}
    const sum = function (k) {
      return rows.reduce(function (a, x) {
        return a + x.i._[k]
      }, 0)
    }
    const put = function (k, v, c) {
      o[k] = v
      o[k + 'Cls'] = c || ''
    }
    put('val', gx.val)
    put('w', gx.w)
    put('ret', gx.ret, gx.retCls)
    put('ctr', gx.c, gx.cCls)
    const unr = sum('unr'),
      inc = sum('inc'),
      dv = sum('dv01'),
      ac = sum('acc'),
      fv = sum('fiV')
    put('unr', unr ? self.fm(unr, 1, true) : '—', unr ? self.neg(unr) : 'mu')
    put('inc', inc ? self.fm(inc, 2, false) : '—', inc ? '' : 'mu')
    put('dv01', fv ? self.fm(dv, 1, false) : '—', fv ? '' : 'mu')
    put('acc', fv ? self.fm(ac, 2, false) : '—', fv ? '' : 'mu')
    put('dur', fv ? self.fm(sum('durV') / fv, 2, false) : '—', fv ? '' : 'mu')
    const ns = rows.filter(function (x) {
      return x.i._.sig
    }).length
    o.sig = ns ? ns + (ns === 1 ? ' señal' : ' señales') : '—'
    ;['qty', 'px', 'cost', 'unrp', 'dP', 'dI', 'dF', 'ytm', 'pld'].forEach(function (k) {
      put(k, '', 'mu')
    })
    ;[
      'mat',
      'cpn',
      'rat',
      'ccy',
      'iss',
      'pol',
      'liq',
      'evt',
      'cust',
      'cls',
      'st',
      'src',
      'age',
      'rec',
      'lots',
    ].forEach(function (k) {
      o[k] = ''
    })
    return o
  }
  auBuild(C, per) {
    const s = this.state,
      self = this,
      D = this.data(),
      au = s.au,
      V = {}
    V.hasAu = false
    V.auOut = s.auClosing ? 'is-out' : ''
    V.auClose = function () {
      self.auShut()
    }
    V.auGroups = []
    V.auNodes = []
    V.auEv = []
    V.auFiles = []
    V.auTitle = ''
    V.auHs = ''
    V.auKp = []
    V.auSel = false
    V.auNoSel = false
    V.auTabs = []
    V.auTD = false
    V.auTP = false
    V.auSelD = false
    V.auNoSelD = false
    V.auSelHead = ''
    V.auSelSub = ''
    V.auBack = function () {}
    V.auCalc = {
      qty: '',
      unit: '',
      price: '',
      hasFx: false,
      fxLbl: '',
      fx: '',
      val: '',
      note: '',
      hasNote: false,
    }
    V.auSumW = ''
    V.auSumV = ''
    V.auOkW = true
    V.auOkV = true
    V.auCorr = ''
    V.auExport = function () {}
    V.auSumCls = ''
    V.auFlat = []
    V.auHasRc = false
    V.auSumR = ''
    V.auSumC = ''
    V.auOkC = true
    V.auRc = {
      lines: [],
      res: '',
      resV: '',
      resCls: '',
      formula: '',
      wa: '',
      ret: '',
      c: '',
      per: '',
      sum: '',
    }
    if (!au || !D.map[au.id]) return V
    const p = D.map[au.id],
      aum = Math.round(p.aum[per.m1 + 1] * 10) / 10,
      al = this.allocAt(p, per.m1),
      md = D.mand[p.m]
    const G = this.auGroups(p, aum, al, md)
    let sel = null
    G.forEach(function (g) {
      g.rows.forEach(function (r) {
        if (r.key === au.key) sel = r
      })
    })
    if (sel)
      sel.ci = G.filter(function (g) {
        return g.rows.indexOf(sel) >= 0
      })[0].ci
    G.forEach(function (g) {
      g.rows.forEach(function (r) {
        r.ci = g.ci
      })
    })
    const upd = function (o) {
      self.setState({ au: Object.assign({}, au, o) })
    }
    let sumW = 0,
      sumV = 0,
      nPos = 0
    const RT = this.auRet(p, per, G)
    let sumC = 0
    V.auFlat = []
    G.forEach(function (g) {
      const open = !au.col[g.ci]
      let gc = 0,
        gcx = 0,
        gwa = 0
      g.rows.forEach(function (r) {
        sumW += r.wc
        sumV += r.val
        nPos++
        gc += r.cd
        gcx += r.c
        gwa += r.wa
      })
      sumC += gc
      const gr = gwa ? gcx / (gwa / 100) : 0
      g.rows.forEach(function (r) {
        r._ins = self.auIns(r, g, per)
      })
      const gRows = g.rows.map(function (r) {
        return { i: r._ins }
      })
      const gHead = {
        isG: true,
        isR: false,
        name: g.name,
        exp: String(open),
        w: self.fm(g.w, 2, false) + ' %',
        val: self.fm(g.val, 1, false),
        range:
          g.rows.length +
          ' pos. · política ' +
          self.fm(g.lo, 0, false) +
          '–' +
          self.fm(g.hi, 0, false) +
          ' %',
        chip: g.dv ? 'Fuera ' + self.fm(g.dv, 1, true) + ' pts' : 'En rango',
        stCls: g.dv ? 'err' : 'ok',
        ret: self.fp(gr, 1, true),
        retCls: self.neg(gr),
        c: self.fm(gc, 2, true),
        cCls: self.neg(gc),
        toggle: function () {
          const c = Object.assign({}, au.col)
          c[g.ci] = !c[g.ci]
          upd({ col: c })
        },
      }
      gHead.i = self.auGIns(g, gRows, gHead)
      V.auFlat.push(gHead)
      g.rows.forEach(function (r) {
        V.auFlat.push({
          isG: false,
          isR: true,
          hid: open ? '' : 'is-c',
          name: r.name,
          sub1: r.t + ' · ' + r.ccy,
          sub2: ' · ' + D.cu[r.cust],
          cust: D.cu[r.cust],
          cls: g.name,
          tip: r.name + (r.minor ? ' · posición menor' : ''),
          val: self.fm(r.val, 1, false),
          w: self.fm(r.wc, 2, false) + ' %',
          ret: self.fp(r.R, 1, true),
          retCls: self.neg(r.R),
          c: self.fm(r.cd, 2, true),
          cCls: self.neg(r.cd),
          on: String(!!sel && sel.key === r.key),
          pick: function () {
            upd({ key: sel && sel.key === r.key ? null : r.key })
            self.auToLin()
          },
          i: r._ins,
        })
      })
    })
    sumC = Math.round(sumC * 100) / 100
    const sw = Math.round(sumW * 100) / 100,
      sv = Math.round(sumV * 10) / 10
    V.auOkW = Math.abs(sw - 100) < 0.005
    V.auOkV = Math.abs(sv - aum) < 0.05
    V.auSumW = self.fm(sw, 2, false) + ' %'
    V.auSumV = self.fm(sv, 1, false)
    V.auSumCls = V.auOkW && V.auOkV ? '' : 'o'
    V.auOkC = Math.abs(sumC - Math.round(RT.own * 100) / 100) < 0.005
    V.auSumR = self.fp(RT.own, 2, true)
    V.auSumC = self.fm(sumC, 2, true) + ' pts'
    V.hasAu = true
    V.auTitle = p.n
    V.auHs = p.id + ' · mandato ' + D.mandN[p.m] + ' · cierre de ' + per.endTxt
    V.auKp = [
      { l: 'Patrimonio', v: self.fm(aum, 1, false) + ' M CLP' },
      { l: 'Posiciones', v: String(nPos) },
      { l: 'Rentabilidad del período', v: self.fp(RT.own, 2, true) },
      { l: 'Suma de pesos', v: self.fm(sw, 2, false) + ' %' },
      { l: 'Suma de valores', v: V.auOkV ? 'coincide con la cartola' : 'no coincide' },
    ]
    // linaje
    const L = this.auLin(p, sel, per, aum, G)
    V.auSel = !!sel
    V.auNoSel = !sel
    V.auTabs = [
      ['d', 'Del dato'],
      ['p', 'Del proceso'],
    ].map(function (t) {
      return {
        name: t[1],
        onStr: String((au.tab || 'd') === t[0]),
        pick: function () {
          upd({ tab: t[0] })
        },
      }
    })
    const tab = au.tab || 'd'
    V.auTD = tab === 'd'
    V.auTP = tab === 'p'
    V.auSelD = V.auSel && V.auTD
    V.auNoSelD = V.auNoSel && V.auTD
    V.auSelHead = sel ? sel.name : 'Cierre de la cartera'
    V.auSelSub = sel
      ? sel.t + ' · ' + sel.ccy + ' · ' + D.cn[sel.ci] + ' · ' + D.cu[sel.cust]
      : 'Elige una posición de la lista para ver su linaje. Acá ves el del cierre completo.'
    V.auBack = function () {
      upd({ key: null })
    }
    V.auNodes = L.nodes.map(function (n) {
      return {
        k: n.k,
        t: n.t,
        id: n.id,
        cls: n.cur ? 'cur' : '',
        lines: n.lines.map(function (l) {
          return { l: l.l, v: l.v, title: l.title || l.v }
        }),
      }
    })
    V.auCalc = L.calc || V.auCalc
    V.auHasRc = !!L.rc
    if (L.rc)
      V.auRc = Object.assign({}, L.rc, {
        sum:
          'Las ' +
          nPos +
          ' contribuciones suman ' +
          V.auSumC +
          ', igual a la rentabilidad de la cartera en el período (' +
          V.auSumR +
          ').',
      })
    V.auFiles = L.files
    V.auEv = L.evs.map(function (e) {
      return {
        id: e.id,
        when: e.when,
        act: e.act,
        code: e.code,
        who: e.human ? e.who : e.who.replace('proc:', ''),
        whoCls: e.human ? 'h' : 'p',
        role: e.human ? e.role : 'proceso automático',
        why: e.why,
        ev: e.ev,
        hasEv: e.hasEv,
        ck: e.ck,
        hasCk: e.hasCk,
        cls: e.last ? 'cur' : e.human ? 'h' : '',
      }
    })
    V.auCorr = L.corr
    V.auExport = function () {
      const msg =
        'Evidencia exportada · ' + p.n + (sel ? ' · ' + sel.name : '') + ' · datos de ejemplo'
      self.setState({ toast: msg, hasUndo: false })
      self.later(msg)
    }
    return V
  }
  bindKeys() {
    const self = this
    if (this._esc || typeof document === 'undefined') return
    this._esc = true
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return
      const s = self.state
      if (s.asOpen) self.asShut()
      else if (s.au) self.auShut()
      else if (s.pmFo) self.pfShut(false)
      else if (s.pmFull) self.setState({ pmFull: false })
      else if (s.dr) self.setState({ dr: null, full: false })
    })
  }

  renderVals() {
    const s = this.state,
      self = this,
      D = this.data(),
      per = this.period(),
      sc = this.scopeOf(s.ids, per.m1),
      C = this.calc(sc.inc, per.m0, per.m1)
    const V = Object.assign({}, this.asVals(per, ''), this.dtVals(this.dtCfg(per)))
    const mf = [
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
    const mesFull = mf[per.m1 % 12],
      yFull = 2024 + Math.floor(per.m1 / 12)
    const closeTxt =
      per.m1 === 31
        ? 'al cierre de agosto de 2026 · cerrado el 10 sep'
        : 'al cierre de ' + mesFull + ' de ' + yFull
    V.endTxt = per.endTxt
    V.perShort = per.phrase
    V.hasData = !!C
    V.noData = !C
    V.hasClip = !!per.clip
    V.clipNote = per.clip
    V.hasExc = sc.exc.length > 0 && sc.inc.length > 0
    const excNames = sc.exc.map(function (x) {
      return D.map[x].n
    })
    V.excNote =
      excNames.length +
      (excNames.length === 1
        ? ' cartera sin cartola completa de '
        : ' carteras sin cartola completa de ') +
      mesFull +
      ' queda fuera del cálculo: ' +
      excNames.join(' y ') +
      '.'
    if (excNames.length > 1)
      V.excNote =
        excNames.length +
        ' carteras sin cartola completa de ' +
        mesFull +
        ' quedan fuera del cálculo: ' +
        excNames.join(' y ') +
        '.'
    V.doExport = function () {
      self.setState({
        xpOpen: true,
        xpMode: sc.ids.length === 1 ? 'uno' : 'lote',
        xpOne: sc.ids[0],
        xpSel: sc.ids.slice(),
        xpQ: '',
      })
    }
    {
      const MN = { C: 'conservador', B: 'balanceado', G: 'crecimiento' }
      const ok = function (id) {
        return D.map[id].cl >= per.m1
      }
      const allIds = D.all.slice()
      const sel = s.xpSel || sc.ids.slice(),
        one = s.xpOne || sc.ids[0] || allIds[0]
      const mode = s.xpMode || 'lote'
      const ids =
        mode === 'uno'
          ? [one]
          : mode === 'all'
            ? allIds
            : allIds.filter(function (x) {
                return sel.indexOf(x) >= 0
              })
      const good = ids.filter(ok),
        bad = ids.filter(function (x) {
          return !ok(x)
        })
      const setSel = function (l) {
        self.setState({ xpSel: l })
      }
      const q = String(s.xpQ || '').toLowerCase()
      const lbl = function (id) {
        const x = D.map[id]
        return x.n + ' · ' + id
      }
      V.xp = {
        open: !!s.xpOpen,
        close: function () {
          self.setState({ xpOpen: false })
        },
        per: per.lbl,
        modes: [
          ['uno', 'Una cartera', 'uno a uno'],
          ['lote', 'Selección', 'lote personalizado'],
          ['all', 'Todas', 'masivo · ' + allIds.length + ' carteras'],
        ].map(function (m) {
          return {
            t: m[1],
            s: m[2],
            on: String(mode === m[0]),
            pick: function () {
              self.setState({ xpMode: m[0] })
            },
          }
        }),
        isUno: mode === 'uno',
        isLote: mode === 'lote',
        isAll: mode === 'all',
        multi: mode !== 'uno' && ids.length > 1,
        oneOpts: allIds.map(function (id) {
          return { v: id, t: lbl(id) + (ok(id) ? '' : ' · sin cartola completa'), sel: id === one }
        }),
        setOne: function (e) {
          self.setState({ xpOne: e && e.target ? e.target.value : e })
        },
        nSel: sel.length,
        nAll: allIds.length,
        q: s.xpQ || '',
        setQ: function (e) {
          self.setState({ xpQ: e && e.target ? e.target.value : e })
        },
        quick: [
          ['Alcance actual', sc.ids],
          [
            'Favoritas',
            allIds.filter(function (x) {
              return s.fav && s.fav[x]
            }),
          ],
          [
            'Mis carteras',
            allIds.filter(function (x) {
              return D.map[x].mis
            }),
          ],
          [
            'Conservadoras',
            allIds.filter(function (x) {
              return D.map[x].m === 'C'
            }),
          ],
          [
            'Balanceadas',
            allIds.filter(function (x) {
              return D.map[x].m === 'B'
            }),
          ],
          [
            'Crecimiento',
            allIds.filter(function (x) {
              return D.map[x].m === 'G'
            }),
          ],
          ['Todas', allIds],
          ['Ninguna', []],
        ].map(function (k) {
          return {
            t: k[0] + (k[0] === 'Ninguna' ? '' : ' · ' + k[1].length),
            go: function () {
              setSel(k[1].slice())
            },
          }
        }),
        list: allIds
          .filter(function (id) {
            const x = D.map[id]
            return (
              !q ||
              (x.n + ' ' + id + ' ' + (x.tp || '') + ' ' + MN[x.m]).toLowerCase().indexOf(q) >= 0
            )
          })
          .map(function (id) {
            const x = D.map[id],
              on = sel.indexOf(id) >= 0
            return {
              t: x.n,
              s:
                id +
                ' · ' +
                (x.tp ? x.tp + ' · ' : '') +
                'mandato ' +
                MN[x.m] +
                ' · ' +
                x.acc +
                (x.acc === 1 ? ' cuenta' : ' cuentas'),
              on: on,
              cls: ok(id) ? '' : 'off',
              flag: ok(id) ? '' : 'sin cartola completa',
              tog: function () {
                setSel(
                  on
                    ? sel.filter(function (y) {
                        return y !== id
                      })
                    : sel.concat([id]),
                )
              },
            }
          }),
        allNote: bad.length
          ? bad.length +
            (bad.length === 1 ? ' cartera no tiene' : ' carteras no tienen') +
            ' cartola completa del período y se omite' +
            (bad.length === 1 ? '' : 'n') +
            '.'
          : 'Todas tienen cartola completa del período.',
        zip: !!s.xpZip,
        one: !s.xpZip,
        setZip: function () {
          self.setState({ xpZip: true })
        },
        setOneFile: function () {
          self.setState({ xpZip: false })
        },
        summary: good.length
          ? (good.length === 1
              ? 'Se genera 1 PDF: ' + lbl(good[0]) + '.'
              : 'Se generan ' +
                good.length +
                ' cartolas' +
                (s.xpZip ? ', un PDF por cartera en un .zip' : ' en un solo PDF, una tras otra') +
                '.') +
            (bad.length
              ? ' Se omite' +
                (bad.length === 1 ? '' : 'n') +
                ' ' +
                bad.length +
                ' sin cartola completa: ' +
                bad
                  .map(function (x) {
                    return D.map[x].n
                  })
                  .join(', ') +
                '.'
              : '')
          : 'Elige al menos una cartera con cartola completa del período.',
        foot:
          mode === 'all' || good.length > 5
            ? 'Los lotes grandes se preparan en segundo plano y quedan en Descargas.'
            : 'Cada PDF lleva su huella y la corrida de origen.',
        off: good.length === 0,
        cta: good.length > 1 ? 'Exportar ' + good.length + ' cartolas' : 'Exportar PDF',
        go: function () {
          const msg =
            (good.length === 1
              ? 'PDF de la cartola listo · ' + lbl(good[0])
              : good.length +
                ' cartolas en preparación · ' +
                (s.xpZip ? 'un .zip con un PDF por cartera' : 'un PDF combinado')) +
            ' · ' +
            per.lbl +
            ' · datos de ejemplo'
          self.setState({ xpOpen: false, toast: msg, hasUndo: false })
          self.later(msg)
        },
      }
    }
    V.hasToast = !!s.toast
    V.hasUndo = !!s.hasUndo
    V.toast = s.toast
    V.undo = function () {
      self.doUndo()
    }
    V.noUndo = !s.hasUndo
    V.closeToast = function () {
      self.setState({ toast: '', hasUndo: false })
    }
    V.stScope = sc.pill
    V.stPer = per.name
    V.stPerSub = per.rangeTxt + ' · ' + per.n + (per.n === 1 ? ' mes' : ' meses')
    V.stCut = per.m1 === 31 ? 'Cierre de agosto 2026' : 'Cierre de ' + mesFull + ' ' + yFull
    V.stCutSub = per.m1 === 31 ? 'cerrado el 10 sep' : 'período cerrado'
    V.noteClose =
      (per.m1 === 31
        ? 'el último cierre es agosto de 2026, cerrado el 10 sep; septiembre sigue en curso y no se analiza.'
        : 'período cerrado en ' + mesFull + ' de ' + yFull + '.') +
      (sc.exc.length
        ? ' Quedaron fuera ' + excNames.join(' y ') + ' por no tener la cartola completa.'
        : '')
    V.noteCut =
      per.m1 === 31
        ? '31 ago 2026 (cierre cerrado el 10 sep)'
        : '31 ' + per.endTxt.slice(0, 3) + ' ' + yFull
    V.goFirm = function () {
      self.setState({ ids: D.all.slice() })
    }
    V.go25 = function () {
      self.setState({ per: 'a25', from: '2025-01-01', to: '2025-12-31' })
    }
    // ---- cierre del drawer
    V.closeDr = function () {
      self.setState({ dr: null, full: false })
    }
    V.toggleFull = function () {
      self.setState({ full: !s.full })
    }
    V.hasDr = false
    V.fullCls = s.full ? 'full' : ''
    if (!C) {
      V.headline = 'Sin cartolas cerradas para este alcance'
      V.metaLine = per.name + ' · ' + per.rangeTxt + ' · CLP · ' + closeTxt + ' · datos de ejemplo'
      V.emptyMsg =
        'Las carteras que elegiste todavía no tienen la cartola completa de ' +
        mesFull +
        ' de ' +
        yFull +
        ', y esta pantalla solo analiza lo cerrado. Elige otro alcance o un período anterior.'
      V.stScopeSub = 'sin cartola de ' + mesFull + ' completa'
      V.stBench = '—'
      V.stBenchSub = ''
      V.tabs = []
      Object.assign(V, this.auBuild(null, per), { pmNotFull: true, pmFullCls: '', pmIsFull: false })
      V.auCan = false
      V.auOpenOne = function () {}
      return V
    }
    const mset = {}
    sc.inc.forEach(function (x) {
      mset[D.map[x].m] = 1
    })
    const mk = Object.keys(mset)
    V.stBench = mk.length === 1 ? D.mand[mk[0]].n : 'Compuesto por mandato'
    V.stBenchSub =
      mk.length === 1
        ? 'compuesto · pesos objetivo de la política'
        : 'ponderado por patrimonio al inicio de cada mes'
    V.stScopeSub = sc.exc.length
      ? sc.inc.length + ' de ' + sc.ids.length + ' carteras incluidas'
      : sc.inc.length +
        (sc.inc.length === 1 ? ' cartera' : ' carteras') +
        ' · ' +
        this.fm(C.aum1, 1, false) +
        ' M CLP'
    const single = C.P.length === 1
    V.hasMany = !single
    // ---- titular: un solo mensaje con el sujeto del alcance
    const d = C.diff,
      cmpT =
        Math.abs(d) < 0.05
          ? 'en línea con su benchmark'
          : this.fm(Math.abs(d), 1, false) + ' pts ' + (d > 0 ? 'sobre' : 'bajo') + ' su benchmark'
    V.headline =
      (single ? D.map[sc.inc[0]].n : sc.label) +
      ': ' +
      this.fp(C.twr, 1, true) +
      ' ' +
      per.phrase +
      ', ' +
      cmpT +
      '.'
    V.metaLine =
      per.name + ' · ' + per.rangeTxt + ' (cerrado) · CLP · ' + closeTxt + ' · datos de ejemplo'
    // ---- KPI
    V.kPerShort =
      per.n === 1 ? this.mlab(per.m0) : per.id === 'ytd' ? 'ene–ago 2026' : per.n + ' meses'
    V.kAum = this.fm(C.aum1, 1, false)
    V.kAumS = this.fp(C.aum0 ? (C.dAum / C.aum0) * 100 : 0, 1, true) + ' en el período'
    V.kAumS2 =
      'aportes ' + this.fm(C.flow, 1, true) + ' M · mercado ' + this.fm(C.res, 1, true) + ' M'
    V.kTwr = this.fp(C.twr, 2, true)
    V.kBench = this.fp(C.bench, 2, true)
    V.kDiff = this.fpt(C.diff, 2)
    V.kDiffCls = this.neg(C.diff)
    V.kFlow = this.fm(C.flow, 1, true)
    V.kFlowS =
      C.nap +
      (C.nap === 1 ? ' aporte' : ' aportes') +
      ' · ' +
      C.nrt +
      (C.nrt === 1 ? ' retiro' : ' retiros')
    V.kFlowS2 =
      'aportes ' + this.fm(C.ap, 1, true) + ' M · retiros ' + this.fm(C.rt, 1, true) + ' M'
    V.kVol = C.vol === null ? '—' : this.fp(C.vol, 1, false)
    V.kMdd =
      C.mdd === null
        ? 'Se necesitan al menos 3 meses de historia'
        : 'Máxima caída ' +
          this.fp(C.mdd, 1, false) +
          (C.volN < 12 ? ' · ' + C.volN + ' meses disponibles' : '')
    // ---- pestañas
    V.tabs = [
      ['res', 'Resumen'],
      ['rent', 'Rentabilidad'],
      ['expo', 'Exposición'],
      ['pos', 'Posiciones'],
    ].map(function (t) {
      return {
        name: t[1],
        onStr: String(s.tab === t[0]),
        pick: function () {
          self.setState({ tab: t[0], dr: null })
        },
      }
    })
    V.tRes = s.tab === 'res'
    V.tRent = s.tab === 'rent'
    V.tExpo = s.tab === 'expo'
    V.tPos = s.tab === 'pos'
    V.showRet = V.tRes || V.tRent
    V.rowBCls = V.tRes ? 'ca-g2' : V.tExpo ? 'ca-g21' : 'ca-g1'
    V.showExpoCard = V.tRes || V.tExpo
    V.showHoldCard = V.tRes || V.tPos
    V.showSeg = V.tExpo
    V.showExLink = V.tRes
    V.holdCls = V.tPos ? 'ca-hw' : 'ca-hn'
    V.goExpo = function () {
      self.setState({ tab: 'expo' })
    }
    // ---- línea acumulada
    const cs = this.cumSeries(C, per),
      cumA = cs.a,
      cumB = cs.b,
      xl = cs.xl
    V.ln = this.lineChart(cumA, cumB, xl, 760, 290, { right: 110, maxX: 9 })
    V.lnEndA = this.fp(cumA[cumA.length - 1], 2, true)
    V.lnEndB = this.fp(cumB[cumB.length - 1], 2, true)
    V.lnSub = !cs.weekly
      ? 'base 100 al cierre de ' + xl[0] + ' · cierres mensuales'
      : 'base 100 al ' + xl[0] + ' · seguimiento semanal de ejemplo dentro del mes cerrado'
    V.lnAria =
      'Rentabilidad acumulada ' + per.phrase + ': cartera ' + V.lnEndA + ', benchmark ' + V.lnEndB
    // ---- barras mensuales
    const b0 = Math.min(per.m0, Math.max(0, per.m1 - 5))
    V.br = this.barChart(C.rA, C.rB, b0, per.m0, per.m1, 720, 230)
    V.br.yt = V.br.yt.map(function (y) {
      return Object.assign({}, y, { zc: y.zero ? 'z' : '' })
    })
    V.brSub =
      per.n >= 6
        ? 'TWR de cada mes, % · la marca negra es el benchmark del mes'
        : 'últimos 6 meses al cierre, % · el período elegido va más oscuro · la marca negra es el benchmark del mes'
    // ---- tabla por período
    V.ptRows = C.tbl.map(function (r) {
      if (!r.ok)
        return {
          n: r.n,
          sub: 'sin historia suficiente',
          a: '—',
          b: '—',
          d: '—',
          aCls: '',
          dCls: '',
        }
      return {
        n: r.n,
        sub: r.sub + (r.an !== undefined ? ' · anual. ' + self.fp(r.an, 1, true) : ''),
        a: self.fp(r.a, 2, true),
        b: self.fp(r.b, 2, true),
        d: self.fpt(r.d, 2),
        aCls: self.neg(r.a),
        dCls: self.neg(r.d),
      }
    })
    V.ptNote =
      'La diferencia es cartera menos benchmark, en puntos porcentuales.' +
      (per.n > 1
        ? ' El período elegido (' +
          per.rangeTxt +
          ') da ' +
          this.fp(C.twr, 2, true) +
          ' frente a ' +
          this.fp(C.bench, 2, true) +
          '.'
        : '')
    // ---- atribución
    const aMax = Math.max(Math.abs(C.attrA), Math.abs(C.attrS), Math.abs(C.diff), 0.2)
    const bar = function (v) {
      const h = (Math.abs(v) / aMax) * 50
      return {
        l: (v >= 0 ? 50 : 50 - h).toFixed(1),
        w: Math.max(h, 0.8).toFixed(1),
        bcls: v < 0 ? 'neg' : '',
      }
    }
    V.atSub = 'diferencia ' + this.fpt(C.diff, 2) + ' ' + per.phrase
    V.atRows = [
      ['Asignación', C.attrA, ''],
      ['Selección', C.attrS, ''],
      ['Total', C.diff, 't'],
    ].map(function (r) {
      const b = bar(r[1])
      return {
        n: r[0],
        v: self.fpt(r[1], 2),
        vcls: self.neg(r[1]),
        l: b.l,
        w: b.w,
        bcls: b.bcls,
        cls: r[2],
      }
    })
    // ---- matriz año x mes (solo Rentabilidad)
    const mx = [],
      y0 = 2024,
      y1 = 2024 + Math.floor(per.m1 / 12)
    for (let y = y1; y >= y0; y--) {
      const cells = []
      let mA = 12 * (y - 2024),
        mZ = Math.min(per.m1, mA + 11)
      for (let k = 0; k < 12; k++) {
        const m = mA + k
        if (m > per.m1) cells.push({ v: '—', cls: '' })
        else
          cells.push({
            v: this.fm(C.rA[m], 1, true),
            cls: (m >= per.m0 && m <= per.m1 ? 'in ' : '') + this.neg(C.rA[m]),
          })
      }
      const t = this.cmp(C.rA, mA, mZ),
        b = this.cmp(C.rB, mA, mZ)
      mx.push({
        y: y,
        cells: cells,
        tot: this.fm(t, 1, true),
        tCls: this.neg(t),
        bench: this.fm(b, 1, true),
        last: y === y0 ? 'last' : '',
      })
    }
    V.mx = mx
    // ---- por cartera (solo Rentabilidad, alcances con varias)
    V.byP = C.byP
      .slice()
      .sort(function (a, b) {
        return b.aum - a.aum
      })
      .map(function (r) {
        return {
          n: r.n,
          sub: r.id + ' · ' + r.mand,
          aum: self.fm(r.aum, 1, false),
          w: self.fp(r.w, 1, false),
          t: self.fp(r.twr, 2, true),
          tCls: self.neg(r.twr),
          b: self.fp(r.bench, 2, true),
          d: self.fpt(r.diff, 2),
          dCls: self.neg(r.diff),
          f: self.fm(r.flow, 1, true),
          fCls: self.neg(r.flow),
        }
      })
    V.byT = {
      aum: this.fm(C.aum1, 1, false),
      t: this.fp(C.twr, 2, true),
      tCls: this.neg(C.twr),
      b: this.fp(C.bench, 2, true),
      d: this.fpt(C.diff, 2),
      dCls: this.neg(C.diff),
      f: this.fm(C.flow, 1, true),
      fCls: this.neg(C.flow),
    }
    // ---- exposición
    const view = V.tExpo ? s.view : 'cls'
    V.views = [
      ['cls', 'Clase de activo'],
      ['ccy', 'Moneda'],
      ['cus', 'Custodio'],
    ].map(function (v) {
      return {
        name: v[1],
        onStr: String(view === v[0]),
        pick: function () {
          self.setState({ view: v[0] })
        },
      }
    })
    V.vCls = view === 'cls'
    V.vOth = !V.vCls
    const E = C.eE,
      E0 = C.eS,
      SC = 70
    const outsAll = E.outs.length
    V.exTitle =
      view === 'cls'
        ? 'Exposición por clase de activo'
        : view === 'ccy'
          ? 'Exposición por moneda'
          : 'Exposición por custodio'
    V.exSub =
      'al cierre de ' +
      per.endTxt +
      ' · ' +
      (view === 'cls'
        ? single
          ? 'frente al rango de su política (' + D.mand[C.P[0].m].n + ')'
          : 'frente al rango de política, promedio ponderado' +
            (outsAll
              ? ' · ' + outsAll + (outsAll === 1 ? ' desvío' : ' desvíos') + ' entre carteras'
              : '')
        : 'peso en el patrimonio · cambio frente al inicio del período')
    const seg = function (E_) {
      return E_.a.map(function (a, i) {
        return {
          w: a.toFixed(1),
          tone: D.tone[i],
          fg: D.toneFg[i],
          lbl: a >= 6 ? self.fm(a, 0, false) + ' %' : '',
          tip: D.cn[i] + ' ' + self.fp(a, 1, false),
        }
      })
    }
    V.stE = seg(E)
    V.stS = seg(E0)
    V.stSLbl = 'Al inicio · cierre de ' + this.mlab(per.m0 - 1)
    V.stELbl = 'Al cierre de ' + per.endTxt
    V.stLeg = D.cn.map(function (n, i) {
      return { name: n, tone: D.tone[i] }
    })
    V.stNote =
      'Los pesos pueden cambiar por flujos y por el efecto de mercado; el rebalanceo lo decide el asesor.'
    V.exRows = D.cn.map(function (nm, i) {
      const a = E.a[i],
        lo = E.lo[i],
        hi = E.hi[i],
        a0 = E0.a[i],
        outs = E.outs.filter(function (x) {
          return x.i === i
        })
      const dev = a > hi + 0.049 ? a - hi : a < lo - 0.049 ? a - lo : 0
      let sub, out
      if (single) {
        out = outs.length > 0
        const o = outs[0]
        sub =
          'política ' +
          self.fm(o ? o.lo : lo, 0, false) +
          '–' +
          self.fm(o ? o.hi : hi, 0, false) +
          ' %' +
          (o
            ? ' · ' + self.fpt(o.dev, 1) + (o.dev > 0 ? ' sobre el máximo' : ' bajo el mínimo')
            : ' · dentro de rango')
      } else {
        out = outs.length > 0
        sub =
          'política ' +
          self.fm(lo, 0, false) +
          '–' +
          self.fm(hi, 0, false) +
          ' %' +
          ' · ' +
          (outs.length
            ? outs.length +
              (outs.length === 1 ? ' cartera fuera de rango' : ' carteras fuera de rango')
            : 'todas dentro de rango')
      }
      const outA = a > hi + 0.049 || a < lo - 0.049
      return {
        name: nm,
        sub: sub,
        oCls: out ? 'o' : '',
        tone: D.tone[i],
        mk: D.mark[i],
        v: self.fm(a, 1, false) + ' %',
        vCls: outA ? 'neg' : '',
        d: self.fpt(a - a0, 1),
        fw: Math.min(100, (a / SC) * 100).toFixed(1),
        fCls: outA ? 'o' : '',
        bl: ((lo / SC) * 100).toFixed(1),
        bw: (((hi - lo) / SC) * 100).toFixed(1),
        last: i === 5 ? 'last' : '',
        title: 'Ver ' + nm.toLowerCase() + (single ? ' por instrumento' : ' por cartera'),
        pick: function () {
          self.setState({ dr: { t: 'cls', i: i }, full: false })
        },
      }
    })
    const cats = this.ccyAt(C.P, per.m1, view === 'ccy' ? 'ccy' : 'cus'),
      cats0 = this.ccyAt(C.P, per.m0 - 1, view === 'ccy' ? 'ccy' : 'cus')
    const catN =
      view === 'ccy'
        ? {
            CLP: 'Peso chileno (CLP)',
            UF: 'Unidad de fomento (UF)',
            USD: 'Dólar (USD)',
            EUR: 'Euro (EUR)',
          }
        : D.cu
    V.exRows2 = cats.cats.map(function (c, i) {
      return {
        name: catN[c],
        sub: self.fm((cats.v[i] / 100) * C.aum1, 1, false) + ' M CLP',
        tone: D.tone[Math.min(i, 3)],
        v: self.fm(cats.v[i], 1, false) + ' %',
        d: self.fpt(cats.v[i] - cats0.v[i], 1),
        fw: Math.min(100, cats.v[i]).toFixed(1),
        last: i === 3 ? 'last' : '',
      }
    })
    V.exNote =
      view === 'cls'
        ? 'Toca una clase para ver ' +
          (single
            ? 'los instrumentos que la componen.'
            : 'cómo está cada cartera frente a su rango.')
        : view === 'ccy'
          ? 'Las posiciones en UF son bonos reajustables; el dólar y el euro se convierten a CLP al tipo de cambio del cierre.'
          : 'Peso de cada custodio en el patrimonio del alcance, según las cartolas del cierre.'
    // mapa de política por cartera (tablero con filtros, favoritas y pantalla completa) y auditoría
    if (V.hasMany) Object.assign(V, this.pmBuild(C, per))
    V.auCan = single
    V.auOpenOne = function () {
      self.auOpen(C.P[0].id)
    }
    Object.assign(V, this.auBuild(C, per))
    // ---- posiciones
    const H = this.holdings(C),
      showAll = V.tPos && !!s.all,
      top = showAll ? H.real : H.real.slice(0, 10)
    const maxC = Math.max.apply(
      null,
      top
        .map(function (x) {
          return Math.abs(x.c)
        })
        .concat([0.01]),
    )
    V.hoTitle = V.tPos
      ? showAll
        ? 'Todas las posiciones'
        : 'Principales posiciones'
      : 'Principales posiciones'
    V.hoSub = 'al cierre de ' + per.endTxt + ' · ordenadas por valor · ' + per.phrase
    V.hoRows = top.map(function (x, k) {
      return {
        k: k + 1,
        name: x.n,
        sub: x.t + ' · ' + x.ccy + ' · ' + D.cs[x.ci],
        val: self.fm(x.val, 1, false),
        w: self.fp(x.w, 1, false),
        ret: self.fp(x.ret, 1, true),
        rCls: self.neg(x.ret),
        c: self.fm(x.c, 2, true),
        cCls: self.neg(x.c),
        cw: ((Math.abs(x.c) / maxC) * 100).toFixed(1),
        cBar: x.c < 0 ? 'neg' : '',
        pick: function () {
          self.setState({ dr: { t: 'pos', ii: x.ii }, full: false })
        },
      }
    })
    let sW = 0,
      sC = 0,
      sV = 0,
      sWa = 0
    top.forEach(function (x) {
      sW += x.w
      sC += x.c
      sV += x.val
      sWa += x.wa
    })
    const wOth = Math.max(0, 100 - sW),
      cOth = C.twr - sC,
      wOthA = Math.max(0.01, 100 - sWa)
    V.hoSubLbl = showAll
      ? 'Subtotal de las ' + top.length + ' posiciones'
      : 'Subtotal de las ' + top.length + ' mayores'
    const stat = function (val, w, c, ret) {
      return {
        val: self.fm(val, 1, false),
        w: self.fp(w, 1, false),
        c: self.fm(c, 2, true),
        cCls: self.neg(c),
        ret: self.fp(ret, 1, true),
        rCls: self.neg(ret),
      }
    }
    V.hoSub1 = stat(sV, sW, sC, sWa ? sC / (sWa / 100) : 0)
    V.hoOth = stat(C.aum1 - sV, wOth, cOth, cOth / (wOthA / 100))
    V.hoTot = {
      val: this.fm(C.aum1, 1, false),
      c: this.fm(C.twr, 2, true),
      cCls: this.neg(C.twr),
      ret: this.fp(C.twr, 1, true),
      rCls: this.neg(C.twr),
    }
    V.hoMoreLbl = V.tPos
      ? showAll
        ? 'Ver solo las 10 mayores'
        : 'Ver todas las posiciones (' + H.real.length + ')'
      : 'Ver todas las posiciones (' + H.real.length + ')'
    V.hoMore = function () {
      if (V.tPos) self.setState({ all: !s.all })
      else self.setState({ tab: 'pos', all: true })
    }
    const t5 = H.real.slice(0, 5).reduce(function (a, x) {
        return a + x.w
      }, 0),
      t10 = H.real.slice(0, 10).reduce(function (a, x) {
        return a + x.w
      }, 0)
    const sn = H.real
      .filter(function (x) {
        return x.sn
      })
      .sort(function (a, b) {
        return b.w - a.w
      })[0]
    V.cnTop5 = this.fp(t5, 1, false)
    V.cnTop10 = this.fp(t10, 1, false)
    V.cnName = sn ? this.fp(sn.w, 1, false) : '—'
    V.cnNameS = sn ? sn.n : ''
    V.cnN = String(H.real.length)
    // ---- patrimonio
    const w0 = Math.min(per.m0, Math.max(0, per.m1 - 11))
    V.au = this.aumChart(C, w0, 720, 262)
    V.auSub =
      'cierre de cada mes, M CLP · ' +
      (per.n >= 12 ? 'el período completo' : 'últimos 12 meses · el período elegido va más oscuro')
    const pc = function (x) {
      return C.aum0 ? self.fp((x / C.aum0) * 100, 1, true) : ''
    }
    V.brg = [
      {
        n: 'Valor inicial · cierre de ' + this.mlab(per.m0 - 1),
        v: this.fm(C.aum0, 1, false),
        vCls: '',
        p: '',
        cls: '',
      },
      { n: 'Aportes', v: this.fm(C.ap, 1, true), vCls: '', p: pc(C.ap), cls: '' },
      { n: 'Retiros', v: this.fm(C.rt, 1, true), vCls: this.neg(C.rt), p: pc(C.rt), cls: '' },
      {
        n: 'Resultado de inversiones',
        v: this.fm(C.res, 1, true),
        vCls: this.neg(C.res),
        p: pc(C.res),
        cls: '',
      },
      {
        n: 'Valor final · cierre de ' + per.endTxt,
        v: this.fm(C.aum1, 1, false),
        vCls: '',
        p: pc(C.dAum),
        cls: 't',
      },
    ]
    // ---- drawer
    if (s.dr) {
      V.hasDr = true
      const dr = s.dr
      if (dr.t === 'cls') {
        const i = dr.i
        V.drTag = D.cs[i]
        V.drCrumb = D.cn[i]
        V.drTitle = D.cn[i] + (single ? ' · ' + C.P[0].n : ' · por cartera')
        if (single) {
          const inCls = H.real.filter(function (x) {
            return x.ci === i
          })
          V.drMeta = 'Instrumentos de la clase al cierre de ' + per.endTxt + ' · ' + per.phrase
          V.drC1 = 'Instrumento'
          V.drC2 = 'Valor, M CLP'
          V.drC3 = 'Peso'
          V.drC4 = 'Contribución'
          V.drRows = inCls.map(function (x) {
            return {
              n: x.n,
              sub: x.t + ' · ' + x.ccy,
              c2: self.fm(x.val, 1, false),
              c3: self.fp(x.w, 1, false),
              c4: self.fm(x.c, 2, true),
              c4Cls: self.neg(x.c),
              pick: function () {
                self.auOpen(C.P[0].id, i, C.P[0].id + '|i' + x.ii)
              },
            }
          })
          V.drNote = 'El resto de la clase está en posiciones menores agrupadas como «Otras».'
        } else {
          V.drMeta =
            'Peso de la clase en cada cartera frente a su política · al cierre de ' + per.endTxt
          V.drC1 = 'Cartera'
          V.drC2 = 'Peso'
          V.drC3 = 'Política'
          V.drC4 = 'Desvío'
          const rows = C.P.map(function (p) {
            const al = self.allocAt(p, per.m1)[i],
              md = D.mand[p.m],
              dv = al > md.hi[i] + 0.049 ? al - md.hi[i] : al < md.lo[i] - 0.049 ? al - md.lo[i] : 0
            return {
              n: p.n,
              sub: p.id + ' · ' + md.n,
              dv: dv,
              c2: self.fp(al, 1, false),
              c3: self.fm(md.lo[i], 0, false) + '–' + self.fm(md.hi[i], 0, false) + ' %',
              c4: dv ? self.fpt(dv, 1) : 'dentro de rango',
              c4Cls: dv ? 'neg' : '',
              pick: function () {
                self.auOpen(p.id, i, null)
              },
            }
          }).sort(function (a, b) {
            return Math.abs(b.dv) - Math.abs(a.dv)
          })
          V.drRows = rows
          V.drNote = 'Ordenadas por desvío. El rango sale del mandato de cada cartera.'
        }
        V.drLink = false
      } else {
        const h =
          H.real.filter(function (x) {
            return x.ii === dr.ii
          })[0] ||
          H.oth.filter(function (x) {
            return x.ii === dr.ii
          })[0]
        V.drTag = h.t
        V.drCrumb = 'Posición'
        V.drTitle = h.n
        V.drMeta =
          h.t +
          ' · ' +
          h.ccy +
          ' · ' +
          D.cn[h.ci] +
          ' · ' +
          self.fp(h.w, 1, false) +
          ' del alcance · ' +
          this.fm(h.val, 1, false) +
          ' M CLP'
        V.drC1 = 'Cartera'
        V.drC2 = 'Valor, M CLP'
        V.drC3 = 'Peso'
        V.drC4 = 'Rentabilidad'
        V.drRows = Object.keys(h.ps)
          .map(function (id) {
            const q = h.ps[id]
            return {
              n: D.map[id].n,
              sub: id,
              v: q.v,
              c2: self.fm(q.v, 1, false),
              c3: self.fp(q.w, 1, false),
              c4: self.fp(q.R, 1, true),
              c4Cls: self.neg(q.R),
              pick: function () {
                self.auOpen(id, h.ci, id + '|i' + dr.ii)
              },
            }
          })
          .sort(function (a, b) {
            return b.v - a.v
          })
        V.drNote =
          'Rentabilidad del instrumento en cada cartera ' +
          per.phrase +
          '; la diferencia entre carteras viene de las fechas de compra y de los flujos.'
        V.drLink = true
      }
    } else {
      V.drTag = ''
      V.drCrumb = ''
      V.drTitle = ''
      V.drMeta = ''
      V.drC1 = ''
      V.drC2 = ''
      V.drC3 = ''
      V.drC4 = ''
      V.drRows = []
      V.drNote = ''
      V.drLink = false
    }
    return V
  }
}

export default Component
