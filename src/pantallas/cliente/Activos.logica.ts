// @ts-nocheck
// Origen: Activos.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = {
      dtOpen: false,
      per: 'hoy',
      from: '2026-09-01',
      to: '2026-09-21',
      view: 'def',
      filter: 'all',
      type: 'all',
      pills: true,
      chk: {},
      sel: 0,
      full: false,
      dtab: 'res',
      cur: 'sector',
      val: '',
      over: {},
      prev: null,
      creating: false,
      nName: '',
      nType: 'lista',
      nVals: '',
      toast: '',
      toastId: 0,
      toastUndo: false,
      toastLink: false,
      tk: false,
      tkTitle: '',
      tkBody: '',
      tkScope: 'bonos',
      tkPrio: 'Normal',
      tkErr: false,
      nextTk: 419,
      attrs: [
        {
          id: 'sector',
          core: true,
          name: 'Sector de reporte',
          type: 'lista',
          options: [
            'Deuda soberana',
            'Deuda corporativa',
            'Financiero',
            'Materiales',
            'Renta variable local',
            'Renta variable global',
            'Caja y equivalentes',
            'Inmobiliario',
            'Infraestructura',
          ],
        },
        {
          id: 'region',
          core: true,
          name: 'Región',
          type: 'lista',
          options: ['Chile', 'Estados Unidos', 'Latinoamérica', 'Europa', 'Global'],
        },
        {
          id: 'liq',
          core: true,
          name: 'Liquidez',
          type: 'lista',
          options: ['Alta', 'Media', 'Baja'],
        },
        {
          id: 'esg',
          core: true,
          name: 'Clasificación ESG',
          type: 'lista',
          options: ['A', 'B', 'C', 'Sin dato'],
        },
      ],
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

  fx(x, d) {
    const neg = x < 0 && Math.abs(x).toFixed(d) !== (0).toFixed(d)
    const a = Math.abs(x).toFixed(d).split('.')
    a[0] = a[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    return (neg ? '−' : '') + a.join(',')
  }
  pl(n, a, b) {
    return n === 1 ? a : b
  }
  path(a) {
    return a
      .map(function (v, i) {
        return (i === 0 ? 'M' : 'L') + (40 + i * 59) + ' ' + Math.round(150 - v * 10)
      })
      .join(' ')
  }
  hx(n) {
    const s = ((n * 2654435761) >>> 0).toString(16)
    return s.slice(0, 4) + '…' + s.slice(-4)
  }

  /* ---------- catálogo de ejemplo: 16 activos (mismos instrumentos que Precios, más cajas y un vencido) ---------- */
  base() {
    const up = [2, 3, 3, 4, 5, 5, 6, 7, 7, 8, 9, 10, 10],
      flat = [5, 5.2, 5, 5.1, 5.3, 5.1, 5.2, 5.4, 5.2, 5.3, 5.5, 5.3, 5.4],
      dn = [9, 9, 8, 8, 7, 7, 6, 6, 5, 5, 4, 4, 4],
      steps = [3, 3, 3, 3.8, 3.8, 3.8, 4.6, 4.6, 5.4, 5.4, 5.4, 6.2, 6.2],
      acc = [2, 2.7, 3.3, 4, 4.7, 5.3, 6, 6.7, 7.3, 8, 8.7, 9.3, 10],
      drop = [8, 8.5, 8.2, 8.8, 9, 8.6, 8.4, 8.7, 8.3, 8, 7.6, 7.4, 5.9],
      still = [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]
    const D = 'MV',
      C = 'CC'
    return [
      {
        id: 1,
        tipo: 'rf',
        tn: 'Renta fija',
        name: 'Bono BCU-0300-01-28',
        isin: 'CL0002331872',
        nemo: 'BCU0300128',
        vid: 'VAR-000871',
        dcv: 'Bono del Banco Central en UF',
        cls: 'Bono soberano',
        ccy: 'UF',
        ccy3: 'UF · CLP · UF',
        issuer: 'Banco Central de Chile',
        rating: 'AAA',
        agency: 'Feller Rate · nacional',
        risk: 2,
        val: 2904.1,
        inPort: 6,
        custs: ['Credicorp', 'BTG'],
        src: 'Bloomberg › custodio',
        freq: 'Diaria',
        rule: 'Bloomberg › custodio',
        est: 'act',
        by: D,
        on: '12 ene 2026',
        edited: 'MV · 2 sep',
        a: { sector: 'Deuda soberana', region: 'Chile', liq: 'Alta', esg: 'Sin dato' },
        ps: 'stale',
        price: '98,4120',
        pdate: '18 sep',
        var12: '+2,1 %',
        vol: '3,4 %',
        issuerPct: 6.0,
        bonoCl: true,
        ports: [
          ['Fundación Lirquén', 'ACC-2210', '1.200', 1182.0, '+0,5 pts', 100],
          ['Familia Rojas', 'ACC-1180', '900', 886.5, '+0,3 pts', 56],
          ['Familia Montt', 'ACC-2044', '400', 394.0, '+0,4 pts', 90],
          ['Otros 3 clientes', '—', '448', 441.6, '—', 0],
        ],
        facts: [
          ['Cupón', '3,0 % anual en UF'],
          ['Vencimiento', '1 ene 2028'],
          ['Duración', '1,4 años'],
          ['TIR de mercado', '2,1 %'],
          ['Convención', 'ACT/365 · bullet'],
          ['Próximo cupón', '25 sep 2026 · +18,4 M CLP'],
        ],
        docs: ['Prospecto de emisión · BCCh', 'Tabla de desarrollo · DCV'],
        srcs: 'DCV · isin.xlsx · BCCh',
        rev: '2 sep 2026',
        p: this.path(flat),
        ar: 0,
        chartTitle: 'Precio estable en UF; el cupón del 25 sep vale 18,4 M CLP en 6 carteras.',
        accTitle: 'seis carteras; pesa 16,6 % en Fundación Lirquén.',
      },
      {
        id: 2,
        tipo: 'fm',
        tn: 'Fondo mutuo',
        name: 'Fondo Moneda Renta CLP · serie I',
        isin: 'CL0001877211',
        nemo: 'MONRENTA-I',
        vid: 'VAR-000214',
        dcv: 'Cuota de fondo mutuo',
        cls: 'Fondo mutuo deuda',
        ccy: 'CLP',
        ccy3: 'CLP · CLP · —',
        issuer: 'Moneda Patria AGF',
        rating: 'AAfm',
        agency: 'ICR · fondos',
        risk: 2,
        val: 4120.7,
        inPort: 9,
        custs: ['BTG'],
        src: 'CMF',
        freq: 'Diaria',
        rule: 'CMF',
        est: 'act',
        by: D,
        on: '12 ene 2026',
        edited: 'CC · 14 ago',
        a: { sector: 'Deuda corporativa', region: 'Chile', liq: 'Alta', esg: 'Sin dato' },
        ps: 'dif',
        price: '1.052,7718',
        pdate: '21 sep',
        var12: '+6,8 %',
        vol: '1,1 %',
        issuerPct: 8.5,
        isFund: true,
        fsDate: 'ago 2026',
        ports: [
          ['Familia Rojas', 'ACC-1180', '1.210.400,0000', 1274.3, '+0,8 pts', 100],
          ['Familia Aliaga', 'ACC-4471', '980.000,0000', 1031.7, '+0,9 pts', 100],
          ['Fundación Lirquén', 'ACC-2210', '486.900,0000', 512.6, '+0,2 pts', 45],
          ['Otros 6 clientes', '—', '—', 1302.1, '—', 0],
        ],
        facts: [
          ['Patrimonio del fondo', '412.600 M CLP'],
          ['Duración', '0,4 años'],
          ['TAC · serie I', '0,45 % anual'],
          ['Rescate', 'T+1'],
          ['Inicio de la serie', '12 mar 2019'],
          ['Partícipes', '1.842'],
        ],
        docs: ['Reglamento interno · CMF', 'Factsheet ago 2026 · AGF'],
        srcs: 'CMF · AGF',
        rev: '14 ago 2026',
        p: this.path(up),
        chartTitle: 'Sube 6,8 % en línea recta: deuda de corto plazo en CLP.',
        accTitle: 'nueve carteras; es la mayor posición de la familia Aliaga.',
      },
      {
        id: 3,
        tipo: 'acc',
        tn: 'Acción y ETF',
        name: 'Banco de Chile · acción',
        isin: 'CL0000000019',
        nemo: 'CHILE',
        vid: 'VAR-000033',
        dcv: 'Acción',
        cls: 'Acción local',
        ccy: 'CLP',
        ccy3: 'CLP · CLP · —',
        issuer: 'Banco de Chile',
        rating: 'AAA',
        agency: 'Fitch · nacional',
        risk: 5,
        val: 1812.3,
        inPort: 3,
        custs: ['MBI'],
        src: 'Bloomberg',
        freq: 'Diaria',
        rule: 'Bloomberg',
        est: 'act',
        by: D,
        on: '12 ene 2026',
        edited: 'MV · 2 sep',
        a: { sector: 'Financiero', region: 'Chile', liq: 'Alta', esg: 'B' },
        ps: 'ok',
        price: '134,52',
        pdate: '21 sep',
        var12: '+28,4 %',
        vol: '19,2 %',
        issuerPct: 11.4,
        ports: [
          ['Familia Undurraga', 'ACC-4102', '6.400.000', 861.0, '+3,2 pts', 100],
          ['Inmobiliaria Cuncumén', 'ACC-4480', '4.100.000', 551.5, '+4,1 pts', 100],
          ['Familia Rojas', 'ACC-1180', '2.970.000', 399.8, '+0,9 pts', 15],
        ],
        facts: [
          ['Capitalización', '13,6 B USD'],
          ['P/U', '10,8'],
          ['Dividend yield', '6,1 %'],
          ['Beta 3 años vs IPSA', '0,92'],
          ['Próximo dividendo', '15 oct 2026 · 21,3 M CLP'],
          ['Free float', '48 %'],
        ],
        docs: ['Memoria 2025 · CMF', 'Hecho esencial · 3 sep 2026'],
        srcs: 'DCV · Bloomberg · CMF',
        rev: '2 sep 2026',
        p: this.path(up),
        chartTitle: 'Sube 28,4 % en 12 meses, la mejor acción de las carteras.',
        accTitle: 'tres carteras; es el 40 % de Inmobiliaria Cuncumén.',
      },
      {
        id: 4,
        tipo: 'acc',
        tn: 'Acción y ETF',
        name: 'Vanguard Total Stock Market ETF',
        isin: 'US9229087690',
        nemo: 'VTI',
        vid: 'VAR-001102',
        dcv: '—',
        cls: 'ETF renta variable',
        ccy: 'USD',
        ccy3: 'USD · USD · —',
        issuer: 'Vanguard',
        rating: '—',
        agency: 'no aplica a ETF',
        risk: 5,
        val: 3412.6,
        inPort: 8,
        custs: ['Credicorp'],
        src: 'Bloomberg › custodio',
        freq: 'Diaria',
        rule: 'Bloomberg › custodio',
        est: 'act',
        by: D,
        on: '12 ene 2026',
        edited: 'MV · 2 sep',
        a: { sector: 'Renta variable global', region: 'Estados Unidos', liq: 'Alta', esg: 'A' },
        ps: 'ok',
        price: '298,45',
        pdate: '21 sep',
        var12: '+14,2 %',
        vol: '15,8 %',
        issuerPct: 7.1,
        isFund: true,
        fsDate: 'ago 2026',
        ports: [
          ['Familia Rojas', 'ACC-1180', '4.120', 1148.6, '+1,7 pts', 100],
          ['Familia Aliaga', 'ACC-4471', '3.800', 1059.4, '+2,1 pts', 100],
          ['Familia Undurraga', 'ACC-4102', '960', 268.2, '+1,2 pts', 55],
          ['Otros 5 clientes', '—', '3.360', 936.4, '—', 0],
        ],
        facts: [
          ['Patrimonio del fondo', '1,9 T USD'],
          ['TER', '0,03 %'],
          ['Índice', 'CRSP US Total Market'],
          ['Posiciones', '3.600'],
          ['Dividend yield', '1,2 %'],
          ['Bolsa', 'NYSE Arca'],
        ],
        docs: ['Prospectus · Vanguard', 'Factsheet ago 2026 · Vanguard'],
        srcs: 'Bloomberg · Vanguard',
        rev: '2 sep 2026',
        p: this.path(up),
        chartTitle: 'Sube 14,2 % en 12 meses sin rezagos ni discrepancias.',
        accTitle: 'ocho carteras; es la mayor contribución de Aliaga y Rojas.',
      },
      {
        id: 5,
        tipo: 'fi',
        tn: 'FIP e inmobiliario',
        name: 'Fondo Inmobiliario Rentas IV · serie B',
        isin: 'CL0002189034',
        nemo: 'FIRENTIV-B',
        vid: 'VAR-000560',
        dcv: 'Cuota de fondo de inversión',
        cls: 'Fondo de inversión inmobiliario',
        ccy: 'CLP',
        ccy3: 'CLP · CLP · UF',
        issuer: 'Independencia AGF',
        rating: 'A+fa',
        agency: 'Humphreys · fondos',
        risk: 4,
        val: 1284.7,
        inPort: 4,
        custs: ['BTG'],
        src: 'CMF › custodio',
        freq: 'Diaria, con rezago',
        rule: 'CMF › custodio',
        est: 'act',
        by: D,
        on: '3 feb 2026',
        edited: '—',
        a: { sector: '', region: 'Chile', liq: 'Media', esg: 'Sin dato' },
        ps: 'stale',
        price: '1.284,6512',
        pdate: '18 sep',
        var12: '+3,9 %',
        vol: '6,2 %',
        issuerPct: 2.7,
        isFund: true,
        fsDate: 'jun 2026',
        ports: [
          ['Familia Rojas', 'ACC-1180', '520.000,0000', 668.0, '+0,3 pts', 100],
          ['Familia Bravo Contreras', 'ACC-2905', '300.000,0000', 385.4, '+0,4 pts', 100],
          ['Otros 2 clientes', '—', '180.000,0000', 231.3, '—', 0],
        ],
        facts: [
          ['Patrimonio del fondo', '98.400 M CLP'],
          ['Activos', '14 inmuebles · oficinas y bodegas'],
          ['Ocupación', '94 %'],
          ['Dividend yield', '7,8 %'],
          ['Vencimiento', '2031 · prorrogable'],
          ['Liquidez', 'secundario bursátil · bajo volumen'],
        ],
        docs: ['Reglamento interno · CMF', 'Estados financieros jun 2026'],
        srcs: 'CMF · AGF',
        rev: '18 sep 2026',
        p: this.path(steps),
        chartTitle: 'Sube 3,9 % en escalones: el precio llega cada dos o tres semanas.',
        accTitle: 'cuatro carteras; pesa 9,9 % en Bravo Contreras.',
      },
      {
        id: 6,
        tipo: 'fi',
        tn: 'FIP e inmobiliario',
        name: 'FIP CHL Infraestructura · cuota',
        isin: 'CLFIP00871',
        nemo: 'CHL-INFRA',
        vid: 'VAR-000912',
        dcv: '—',
        cls: 'Fondo de inversión privado',
        ccy: 'CLP',
        ccy3: 'CLP · CLP · UF',
        issuer: 'CHL Capital',
        rating: 'Sin rating',
        agency: 'fondo privado',
        risk: 0,
        val: 1203.6,
        inPort: 2,
        custs: ['Santander AM'],
        src: 'Administrador · Avenida',
        freq: 'Diaria, valor trimestral',
        rule: 'Política de inversión directa',
        est: 'act',
        by: D,
        on: '3 feb 2026',
        edited: '—',
        a: { sector: '', region: '', liq: 'Baja', esg: 'Sin dato' },
        ps: 'stale',
        price: '10.412,0000',
        pdate: '18 sep',
        var12: '+1,2 %',
        vol: '—',
        issuerPct: 2.5,
        isFund: true,
        fsDate: 'jun 2026',
        ports: [
          ['Familia Rojas', 'ACC-1180', '80.000,0000', 832.9, '+0,1 pts', 100],
          ['Familia Aliaga', 'ACC-4471', '35.600,0000', 370.7, '+0,1 pts', 66],
        ],
        facts: [
          ['Compromiso total', '1.500 M CLP · 2 clientes'],
          ['Llamado', '82 % · próximo 7 oct · 140 M'],
          ['Distribuciones acumuladas', '96 M CLP'],
          ['TIR neta estimada', '9,4 %'],
          ['Vencimiento', '2032'],
          ['Valorización', 'trimestral · independiente'],
        ],
        docs: ['Contrato de suscripción · 2024', 'Valorización trimestral jun 2026'],
        srcs: 'cliente · administrador',
        rev: '18 sep 2026',
        p: this.path(steps),
        chartTitle: 'Valor plano entre valorizaciones trimestrales.',
        accTitle: 'dos carteras; el llamado del 7 oct pide 140 M CLP.',
      },
      {
        id: 7,
        tipo: 'acc',
        tn: 'Acción y ETF',
        name: 'SQM-B · acción',
        isin: 'CL0000000423',
        nemo: 'SQM-B',
        vid: 'VAR-000041',
        dcv: 'Acción',
        cls: 'Acción local',
        ccy: 'CLP',
        ccy3: 'CLP · CLP · —',
        issuer: 'SQM',
        rating: 'AA',
        agency: 'Feller Rate · nacional',
        risk: 6,
        val: 1104.2,
        inPort: 4,
        custs: ['MBI'],
        src: 'Bloomberg',
        freq: 'Diaria',
        rule: 'Bloomberg',
        est: 'act',
        by: D,
        on: '12 ene 2026',
        edited: 'CC · 14 ago',
        a: { sector: 'Materiales', region: 'Chile', liq: 'Alta', esg: 'B' },
        ps: 'dif',
        price: '48.310,00',
        pdate: '21 sep',
        var12: '−12,6 %',
        vol: '38,1 %',
        issuerPct: 2.3,
        ports: [
          ['Inversiones Pehuén', 'ACC-3310', '12.400', 599.0, '−1,4 pts', 100],
          ['Familia Undurraga', 'ACC-4102', '6.100', 294.7, '−1,1 pts', 86],
          ['Otros 2 clientes', '—', '4.360', 210.5, '—', 0],
        ],
        facts: [
          ['Capitalización', '14,1 B USD'],
          ['P/U', '22,4'],
          ['Dividend yield', '2,9 %'],
          ['Beta 3 años vs IPSA', '1,45'],
          ['Último dividendo', '18 sep 2026 · provisorio'],
          ['Free float', '68 %'],
        ],
        docs: ['Memoria 2025 · CMF', 'Hecho esencial · 3 sep 2026 · dividendo'],
        srcs: 'DCV · Bloomberg · CMF',
        rev: '18 sep 2026',
        p: this.path(dn),
        chartTitle: 'Cae 12,6 % con la mayor volatilidad de las carteras.',
        accTitle: 'cuatro carteras; resta 1,4 puntos a Pehuén.',
      },
      {
        id: 8,
        tipo: 'rf',
        tn: 'Renta fija',
        name: 'Depósito a plazo Banco Estado 90 d',
        isin: '—',
        nemo: 'DPF-BE-0812',
        vid: 'VAR-001340',
        dcv: 'Depósito a plazo',
        cls: 'Depósito',
        ccy: 'CLP',
        ccy3: 'CLP · CLP · —',
        issuer: 'Banco Estado',
        rating: 'AAA',
        agency: 'Fitch · nacional',
        risk: 1,
        val: 2790.5,
        inPort: 5,
        custs: ['BTG'],
        src: 'Custodio · BTG',
        freq: 'Devengo diario',
        rule: 'Custodio · devengo',
        est: 'act',
        by: D,
        on: '12 ago 2026',
        edited: 'MV · 2 sep',
        a: { sector: 'Caja y equivalentes', region: 'Chile', liq: 'Media', esg: 'Sin dato' },
        ps: 'ok',
        price: '1,0063',
        pdate: '21 sep',
        var12: '+5,4 %',
        vol: '0,1 %',
        issuerPct: 5.8,
        start: '2026-08-12',
        ports: [
          ['Fundación Lirquén', 'ACC-2210', '1.500 M', 1509.5, '+0,4 pts', 100],
          ['Agrícola Nahuelbuta', 'ACC-3721', '800 M', 805.0, '+0,5 pts', 100],
          ['Otros 3 clientes', '—', '473 M', 476.0, '—', 0],
        ],
        facts: [
          ['Tasa', '5,4 % anual'],
          ['Inicio', '12 ago 2026'],
          ['Vencimiento', '2 oct 2026 · 1.509,5 M en Lirquén'],
          ['Renovación', 'no automática'],
          ['Garantía', 'estatal'],
          ['Devengo', 'diario · ACT/360'],
        ],
        docs: ['Certificado de depósito · 12 ago', 'Cartola BTG · 21 sep'],
        srcs: 'custodio',
        rev: '12 ago 2026',
        p: this.path(acc),
        chartTitle: 'Devengo lineal desde el 12 ago; vence el 2 oct.',
        accTitle: 'cinco carteras; es la mayor posición de Lirquén.',
      },
      {
        id: 9,
        tipo: 'dir',
        tn: 'Inversión directa',
        name: 'Participación directa · Agrícola Los Robles',
        isin: '—',
        nemo: 'LOS-ROBLES',
        vid: 'VAR-002001',
        dcv: '—',
        cls: 'Inversión directa',
        ccy: 'CLP',
        ccy3: 'CLP · CLP · —',
        issuer: 'Agrícola Los Robles SpA',
        rating: 'Sin rating',
        agency: 'inversión directa',
        risk: 0,
        val: 640.0,
        inPort: 1,
        custs: ['Sin custodio'],
        src: 'Política de inversión directa',
        freq: 'Semestral',
        rule: 'Política de inversión directa',
        est: 'act',
        by: D,
        on: '3 feb 2026',
        edited: '—',
        a: { sector: '', region: '', liq: 'Baja', esg: 'Sin dato' },
        ps: 'stale',
        price: '640,0 M',
        pdate: '30 jun',
        var12: '0,0 %',
        vol: '—',
        issuerPct: 1.3,
        ports: [['Familia Rojas', 'ACC-1180', '12 %', 640.0, '0,0 pts', 100]],
        facts: [
          ['Participación', '12 % del capital'],
          ['Valorización', 'independiente · semestral'],
          ['Último valor', '30 jun 2026'],
          ['Método', 'múltiplo de EBITDA'],
          ['Confiabilidad', 'media'],
          ['Próxima valorización', 'dic 2026'],
        ],
        docs: ['Pacto de accionistas · 2023', 'Valorización independiente jun 2026'],
        srcs: 'cliente',
        rev: '30 jun 2026',
        p: this.path(still),
        chartTitle: 'Valor plano entre valorizaciones semestrales.',
        accTitle: 'solo la familia Rojas la tiene.',
      },
      {
        id: 10,
        tipo: 'fm',
        tn: 'Fondo mutuo',
        name: 'Fondo Deuda Latam USD · serie B',
        isin: 'CL0001993302',
        nemo: 'DEUDALAT-B',
        vid: 'VAR-000298',
        dcv: 'Cuota de fondo mutuo',
        cls: 'Fondo mutuo deuda',
        ccy: 'USD',
        ccy3: 'USD · USD · —',
        issuer: 'BTG Pactual AGF',
        rating: 'A+fm',
        agency: 'ICR · fondos',
        risk: 3,
        val: 1965.7,
        inPort: 7,
        custs: ['MBI'],
        src: 'CMF',
        freq: 'Diaria',
        rule: 'CMF',
        est: 'act',
        by: D,
        on: '12 ene 2026',
        edited: 'CC · 14 ago',
        a: { sector: 'Deuda corporativa', region: '', liq: 'Alta', esg: 'Sin dato' },
        ps: 'dif',
        price: '11,2043',
        pdate: '18 sep',
        var12: '+4,1 %',
        vol: '4,9 %',
        issuerPct: 4.1,
        isFund: true,
        fsDate: 'ago 2026',
        ports: [
          ['Familia Aliaga', 'ACC-4471', '62.000,0000', 648.9, '+0,4 pts', 100],
          ['Familia Montt', 'ACC-2044', '41.000,0000', 429.1, '+0,6 pts', 100],
          ['Otros 5 clientes', '—', '—', 887.7, '—', 0],
        ],
        facts: [
          ['Patrimonio del fondo', '210 M USD'],
          ['Duración', '3,8 años'],
          ['TAC · serie B', '0,95 % anual'],
          ['Rescate', 'T+3'],
          ['Rating promedio', 'BB+'],
          ['Países', 'Chile, Perú, México, Colombia, Brasil'],
        ],
        docs: ['Reglamento interno · CMF', 'Factsheet ago 2026 · AGF'],
        srcs: 'CMF · AGF',
        rev: '14 ago 2026',
        p: this.path(up),
        chartTitle: 'Sube 4,1 % en USD; el valor cuota llega con un día de rezago, algo normal.',
        accTitle: 'siete carteras; pesa 16,2 % en la familia Montt.',
      },
      {
        id: 11,
        tipo: 'fm',
        tn: 'Fondo mutuo',
        name: 'Fondo Small Cap Chile · serie A',
        isin: 'CL0001920045',
        nemo: 'SMALLCAP-A',
        vid: 'VAR-000236',
        dcv: 'Cuota de fondo mutuo',
        cls: 'Fondo mutuo renta variable',
        ccy: 'CLP',
        ccy3: 'CLP · CLP · —',
        issuer: 'BICE Inversiones AGF',
        rating: '—',
        agency: 'no aplica a renta variable',
        risk: 6,
        val: 1740.2,
        inPort: 5,
        custs: ['BTG', 'MBI'],
        src: 'CMF',
        freq: 'Diaria',
        rule: 'CMF',
        est: 'act',
        by: D,
        on: '12 ene 2026',
        edited: 'MV · 2 sep',
        a: { sector: 'Renta variable local', region: 'Chile', liq: 'Alta', esg: 'Sin dato' },
        ps: 'ok',
        price: '2.118,3047',
        pdate: '21 sep',
        var12: '−6,8 %',
        vol: '21,4 %',
        issuerPct: 3.6,
        isFund: true,
        fsDate: 'ago 2026',
        ports: [
          ['Familia Rojas', 'ACC-1180', '368.400,0000', 780.4, '+0,1 pts', 100],
          ['Familia Undurraga', 'ACC-4102', '193.500,0000', 410.0, '−0,6 pts', 70],
          ['Familia Aliaga', 'ACC-4471', '146.600,0000', 310.5, '−0,4 pts', 54],
          ['Otros 2 clientes', '—', '112.800,0000', 239.3, '—', 0],
        ],
        facts: [
          ['Patrimonio del fondo', '186.400 M CLP'],
          ['Duración', '—'],
          ['TAC · serie A', '1,60 % anual'],
          ['Rescate', 'T+4'],
          ['Inicio de la serie', '3 abr 2014'],
          ['Partícipes', '2.310'],
        ],
        docs: ['Reglamento interno · CMF', 'Factsheet ago 2026 · AGF'],
        srcs: 'CMF · AGF',
        rev: '14 ago 2026',
        p: this.path(drop),
        chartTitle: 'Cae 6,8 % en 12 meses; el 21 sep tuvo un salto de −3,4 %.',
        accTitle: 'cinco carteras; es la mayor posición de Rojas en renta variable local.',
      },
      {
        id: 12,
        tipo: 'rf',
        tn: 'Renta fija',
        name: 'Bono BTP-0450-03-30',
        isin: 'CL0002430711',
        nemo: 'BTP0450330',
        vid: 'VAR-000889',
        dcv: 'Bono de la Tesorería en pesos',
        cls: 'Bono soberano',
        ccy: 'CLP',
        ccy3: 'CLP · CLP · —',
        issuer: 'Tesorería General de la República',
        rating: 'AAA',
        agency: 'Feller Rate · nacional',
        risk: 2,
        val: 2215.3,
        inPort: 4,
        custs: ['Credicorp'],
        src: 'Bloomberg',
        freq: 'Diaria',
        rule: 'Bloomberg',
        est: 'act',
        by: D,
        on: '12 ene 2026',
        edited: 'MV · 2 sep',
        a: { sector: 'Deuda soberana', region: 'Chile', liq: 'Alta', esg: 'Sin dato' },
        ps: 'dif',
        price: '101,2270',
        pdate: '21 sep',
        var12: '+1,8 %',
        vol: '2,9 %',
        issuerPct: 13.2,
        bonoCl: true,
        ports: [
          ['Fundación Lirquén', 'ACC-2210', '1.020', 1031.4, '+0,3 pts', 100],
          ['Familia Rojas', 'ACC-1180', '630', 640.0, '+0,2 pts', 62],
          ['Inversiones Pehuén', 'ACC-3310', '307', 311.5, '+0,2 pts', 30],
          ['Otro cliente', '—', '230', 232.4, '—', 0],
        ],
        facts: [
          ['Cupón', '4,5 % anual en CLP'],
          ['Vencimiento', '1 mar 2030'],
          ['Duración', '3,2 años'],
          ['TIR de mercado', '5,1 %'],
          ['Convención', 'ACT/360 · bullet'],
          ['Próximo cupón', '1 oct 2026 · +24,9 M CLP'],
        ],
        docs: ['Prospecto de emisión · Tesorería', 'Tabla de desarrollo · DCV'],
        srcs: 'DCV · Bloomberg · Tesorería',
        rev: '2 sep 2026',
        p: this.path(flat),
        chartTitle: 'Precio estable; cuatro carteras reciben el cupón del 1 oct.',
        accTitle: 'cuatro carteras; pesa 14,6 % en Lirquén.',
      },
      {
        id: 13,
        tipo: 'fi',
        tn: 'FIP e inmobiliario',
        name: 'Fondo Inmobiliario Andes Oficinas II · serie A',
        isin: 'CL0002290418',
        nemo: 'ANDESOF2-A',
        vid: 'VAR-002114',
        dcv: 'Cuota de fondo de inversión',
        cls: 'Fondo de inversión inmobiliario',
        ccy: 'CLP',
        ccy3: 'CLP · CLP · UF',
        issuer: 'Andes Capital AGF',
        rating: 'Sin rating',
        agency: 'fondo nuevo',
        risk: 0,
        val: 310.0,
        inPort: 1,
        custs: ['BTG'],
        src: 'CMF',
        freq: 'Diaria',
        rule: 'CMF',
        est: 'act',
        by: D,
        on: '21 sep 2026',
        edited: '—',
        a: { sector: '', region: '', liq: '', esg: '' },
        ps: 'pend',
        price: '—',
        pdate: '—',
        var12: '—',
        vol: '—',
        issuerPct: 0.6,
        isFund: true,
        fsDate: 'sep 2026',
        start: '2026-09-21',
        ports: [['Familia Montt', 'ACC-2044', '240.000,0000', 310.0, '—', 100]],
        facts: [
          ['Patrimonio del fondo', '64.200 M CLP'],
          ['Activos', '6 oficinas clase A'],
          ['Ocupación', '91 %'],
          ['Dividend yield', 'sin historial'],
          ['Vencimiento', '2034 · prorrogable'],
          ['Liquidez', 'sin mercado secundario aún'],
        ],
        docs: ['Reglamento interno · CMF', 'Aporte inicial · 21 sep 2026'],
        srcs: 'CMF · AGF',
        rev: '21 sep 2026',
        p: this.path(still),
        chartTitle: 'Alta del 21 sep: la primera valorización de la CMF aún no llega.',
        accTitle: 'una cartera; recién entró el 21 sep.',
      },
      {
        id: 14,
        tipo: 'caja',
        tn: 'Caja',
        name: 'Caja CLP · cuenta corriente BTG',
        isin: '—',
        nemo: 'CAJA-CLP-BTG',
        vid: 'VAR-000001',
        dcv: '—',
        cls: 'Caja',
        ccy: 'CLP',
        ccy3: 'CLP · CLP · —',
        issuer: 'BTG Pactual',
        rating: '—',
        agency: 'no aplica a caja',
        risk: 1,
        val: 3150.2,
        inPort: 12,
        custs: ['BTG'],
        src: 'Cartola del custodio',
        freq: 'Saldo diario',
        rule: 'Cartola del custodio',
        est: 'act',
        by: D,
        on: '12 ene 2026',
        edited: 'MV · 2 sep',
        a: { sector: 'Caja y equivalentes', region: 'Chile', liq: 'Alta', esg: 'Sin dato' },
        ps: 'ok',
        price: '1,0000',
        pdate: '21 sep',
        var12: '0,0 %',
        vol: '—',
        issuerPct: 0.0,
        ports: [
          ['Familia Rojas', 'ACC-1180', '640,2 M', 640.2, '—', 100],
          ['Familia Aliaga', 'ACC-4471', '520,0 M', 520.0, '—', 81],
          ['Fundación Lirquén', 'ACC-2210', '410,0 M', 410.0, '—', 64],
          ['Otros 9 clientes', '—', '1.580,0 M', 1580.0, '—', 0],
        ],
        facts: [
          ['Banco', 'BTG Pactual · cuenta corriente'],
          ['Moneda', 'CLP'],
          ['Remuneración', '0,0 %'],
          ['Cartola', 'diaria'],
          ['Saldo al corte', '3.150,2 M CLP'],
          ['Restricciones', 'ninguna'],
        ],
        docs: ['Contrato de cuenta · BTG', 'Cartola BTG · 21 sep'],
        srcs: 'custodio',
        rev: '21 sep 2026',
        p: this.path(still),
        chartTitle: 'Saldo en CLP; sin precio de mercado, solo la cartola diaria.',
        accTitle: 'las 12 carteras tienen caja en CLP.',
      },
      {
        id: 15,
        tipo: 'caja',
        tn: 'Caja',
        name: 'Caja USD · cuenta Credicorp',
        isin: '—',
        nemo: 'CAJA-USD-CRD',
        vid: 'VAR-000002',
        dcv: '—',
        cls: 'Caja',
        ccy: 'USD',
        ccy3: 'USD · USD · —',
        issuer: 'Credicorp Capital',
        rating: '—',
        agency: 'no aplica a caja',
        risk: 1,
        val: 786.0,
        inPort: 4,
        custs: ['Credicorp'],
        src: 'Cartola del custodio',
        freq: 'Saldo diario',
        rule: 'Cartola del custodio',
        est: 'act',
        by: D,
        on: '12 ene 2026',
        edited: 'MV · 2 sep',
        a: {
          sector: 'Caja y equivalentes',
          region: 'Estados Unidos',
          liq: 'Alta',
          esg: 'Sin dato',
        },
        ps: 'ok',
        price: '1,0000',
        pdate: '21 sep',
        var12: '0,0 %',
        vol: '—',
        issuerPct: 0.0,
        ports: [
          ['Familia Bravo Contreras', 'ACC-2905', '331,9 mil USD', 310.0, '—', 100],
          ['Familia Rojas', 'ACC-1180', '295,5 mil USD', 276.0, '—', 89],
          ['Familia Aliaga', 'ACC-4471', '128,5 mil USD', 120.0, '—', 39],
          ['Otro cliente', '—', '85,6 mil USD', 80.0, '—', 0],
        ],
        facts: [
          ['Banco', 'Credicorp · cuenta en USD'],
          ['Moneda', 'USD · 1 USD = 934,18 CLP'],
          ['Remuneración', '0,0 %'],
          ['Cartola', 'diaria'],
          ['Saldo al corte', '841,4 mil USD'],
          ['Restricciones', 'ninguna'],
        ],
        docs: ['Contrato de cuenta · Credicorp', 'Cartola Credicorp · 21 sep'],
        srcs: 'custodio',
        rev: '21 sep 2026',
        p: this.path(still),
        chartTitle: 'Saldo en USD; se convierte a CLP con el dólar del día.',
        accTitle: 'cuatro carteras.',
      },
      {
        id: 16,
        tipo: 'rf',
        tn: 'Renta fija',
        name: 'Depósito a plazo Banco Estado 60 d',
        isin: '—',
        nemo: 'DPF-BE-0702',
        vid: 'VAR-001251',
        dcv: 'Depósito a plazo',
        cls: 'Depósito',
        ccy: 'CLP',
        ccy3: 'CLP · CLP · —',
        issuer: 'Banco Estado',
        rating: 'AAA',
        agency: 'Fitch · nacional',
        risk: 1,
        val: 1350.0,
        inPort: 2,
        custs: ['BTG'],
        src: 'Custodio · BTG',
        freq: 'Devengo diario',
        rule: 'Custodio · devengo',
        est: 'act',
        by: D,
        on: '3 jul 2026',
        edited: 'MV · 3 jul',
        a: { sector: 'Caja y equivalentes', region: 'Chile', liq: 'Media', esg: 'Sin dato' },
        ps: 'ok',
        price: '1,0089',
        pdate: '1 sep',
        var12: '+5,2 %',
        vol: '0,1 %',
        issuerPct: 2.8,
        special: 'dpf60',
        ports: [
          ['Fundación Río Claro', 'ACC-3390', '900 M', 900.0, '+0,3 pts', 100],
          ['Sucesión Lagos', 'ACC-1512', '450 M', 450.0, '+0,5 pts', 100],
        ],
        facts: [
          ['Tasa', '5,2 % anual'],
          ['Inicio', '3 jul 2026'],
          ['Vencimiento', '1 sep 2026 · vencido'],
          ['Monto', '1.350,0 M CLP'],
          ['Renovación', 'no renovado'],
          ['Garantía', 'estatal'],
        ],
        docs: ['Certificado de depósito · 3 jul', 'Aviso de vencimiento · 1 sep'],
        srcs: 'custodio',
        rev: '1 sep 2026',
        p: this.path(acc),
        chartTitle: 'Devengo lineal del 3 jul al 1 sep; venció y no se renovó.',
        accTitle: 'estaba en dos carteras hasta el 1 sep.',
      },
    ]
  }

  gf(id) {
    return (((id * 37) % 61) - 12) / 500
  }
  hf(id) {
    return (((id * 53) % 41) - 8) / 500
  }
  valAt(a, per) {
    if (a.id === 14 || a.id === 15) {
      const T = {
        14: { hoy: 3150.2, cago: 1690.0, cjul: 2990.0 },
        15: { hoy: 786.0, cago: 720.0, cjul: 728.1 },
      }
      return T[a.id][per]
    }
    if (a.special === 'dpf60') {
      if (per === 'hoy') return null
      return per === 'cago' ? 1350.0 : 1350.0 / (1 + this.hf(a.id))
    }
    if (a.id === 8 && per === 'cjul') return null
    if (a.id === 13 && per !== 'hoy') return null
    let v = a.val
    if (per === 'cago') v = v / (1 + this.gf(a.id))
    if (per === 'cjul') v = v / (1 + this.gf(a.id)) / (1 + this.hf(a.id))
    return v
  }
  exists(a, per) {
    return !(a.id === 8 && per === 'cjul') && !(a.id === 13 && per !== 'hoy')
  }
  clients(per) {
    const sep = {
      'Fundación Lirquén': 7102.8,
      'Inversiones Pehuén': 5214.0,
      'Familia Aliaga': 6480.2,
      'Familia Rojas': 9519.4,
      'Familia Bravo Contreras': 3890.6,
      'Agrícola Nahuelbuta': 3412.3,
      'Familia Undurraga': 2980.0,
      'Sucesión Lagos': 1985.0,
      'Familia Montt': 2641.5,
      'Fundación Río Claro': 1720.0,
      'Familia Echeverría': 1900.0,
      'Inmobiliaria Cuncumén': 1367.8,
    }
    if (per === 'hoy') return sep
    const r1 = function (x) {
        return Math.round(x * 10) / 10
      },
      out = {}
    let tot = 0
    Object.keys(sep).forEach(function (k) {
      out[k] = r1(sep[k] / 1.018)
      tot += out[k]
    })
    out['Familia Rojas'] = r1(out['Familia Rojas'] + (47363.0 - tot))
    if (per === 'cago') return out
    const o2 = {}
    tot = 0
    Object.keys(out).forEach(function (k) {
      o2[k] = r1(out[k] / 1.011)
      tot += o2[k]
    })
    o2['Familia Rojas'] = r1(o2['Familia Rojas'] + (46846.7 - tot))
    return o2
  }
  aum(per) {
    return per === 'hoy' ? 48213.6 : per === 'cago' ? 47363.0 : 46846.7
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

  /* histórico del maestro: cada cambio de un activo desde su alta (quién, cuándo, antes y después) */
  hxLog() {
    if (this._hxa) return this._hxa
    const self = this,
      MO = {
        ene: 0,
        feb: 1,
        mar: 2,
        abr: 3,
        may: 4,
        jun: 5,
        jul: 6,
        ago: 7,
        sep: 8,
        oct: 9,
        nov: 10,
        dic: 11,
      }
    const pd = function (t) {
      const p = String(t).trim().split(' ')
      return Date.UTC(p.length > 2 ? +p[2] : 2026, MO[p[1]], +p[0]) / 86400000
    }
    const bd = function (n) {
      while ((n + 4) % 7 === 0 || (n + 4) % 7 === 6) n++
      return n
    }
    const MN = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
    const AT = { sector: 'Sector de reporte', region: 'Región', liq: 'Liquidez', esg: 'ESG' },
      AUTO = 'varenne · automático'
    const out = []
    let ord = 0
    const add = function (n, a, campo, ant, nue, origen, user, st) {
      out.push({
        dn: n,
        ord: ord++,
        a: a,
        id: a.id,
        nemo: a.nemo,
        name: a.name,
        tn: a.tn,
        campo: campo,
        ant: ant || '—',
        nue: nue || '—',
        origen: origen,
        user: user,
        st: st || 'ok',
      })
    }
    const CUT = this.hxDn('2026-09-21')
    this.base().forEach(function (a) {
      let seed = (a.id * 2654435761) >>> 0
      const rnd = function () {
        seed = (Math.imul(seed, 1103515245) + 12345) >>> 0
        return (seed >>> 8) / 16777216
      }
      const n0 = pd(a.on),
        src0 =
          a.tipo === 'dir' || a.id === 6
            ? 'Cliente · contrato'
            : a.tipo === 'caja'
              ? 'Cartola del custodio'
              : 'DCV · isin.xlsx'
      const st0 = n0 >= CUT - 2 ? 'pend' : 'ok'
      add(n0, a, 'Alta en el maestro', '—', a.cls || a.tn, src0, 'MV', st0)
      add(n0, a, 'Moneda', '—', a.ccy, src0, AUTO, st0)
      if (a.issuer) add(n0, a, 'Emisor', '—', a.issuer, src0, AUTO, st0)
      add(
        n0,
        a,
        'Regla de precio',
        '—',
        a.id === 5 ? 'CMF' : a.rule,
        'Política de precios de la firma',
        'MV',
        st0,
      )
      if (a.custs && a.custs.length)
        add(n0, a, 'Custodios', '—', a.custs.join(', '), 'Cartola del custodio', AUTO, st0)
      if (a.rating && a.rating !== '—')
        add(
          n0,
          a,
          'Clasificación de riesgo',
          '—',
          (a.id === 7 ? 'AA-' : a.rating) + (a.agency ? ' · ' + a.agency : ''),
          'Clasificadora',
          AUTO,
          st0,
        )
      ;['sector', 'region', 'liq', 'esg'].forEach(function (k, i) {
        const v = a.a && a.a[k]
        if (!v) return
        const edK =
          a.edited && a.edited !== '—' ? (a.a.esg && a.a.esg !== 'Sin dato' ? 'esg' : 'liq') : ''
        const v0 = k === edK ? (k === 'esg' ? 'Sin dato' : v === 'Alta' ? 'Media' : 'Alta') : v
        add(
          bd(n0 + 1 + Math.floor(rnd() * 12)),
          a,
          AT[k],
          '—',
          v0,
          'Manual',
          i % 2 ? 'CC' : 'MV',
          st0,
        )
      })
      if (a.edited && a.edited !== '—') {
        const p = a.edited.split(' · '),
          n = pd(p[1]),
          k = a.a.esg && a.a.esg !== 'Sin dato' ? 'esg' : 'liq'
        add(
          n,
          a,
          AT[k],
          k === 'esg' ? 'Sin dato' : a.a.liq === 'Alta' ? 'Media' : 'Alta',
          a.a[k],
          'Manual',
          p[0],
          n >= CUT - 2 ? 'pend' : 'ok',
        )
      }
      if (a.isFund) {
        for (
          let y = 2026, m = new Date(n0 * 86400000).getUTCMonth() + 1;
          y === 2026 && m <= 8;
          m++
        ) {
          const n = bd(Date.UTC(y, m, 8) / 86400000)
          if (n <= n0 || n > CUT) continue
          add(
            n,
            a,
            'Factsheet',
            m - 2 < 0 ? 'dic 2025' : MN[m - 2] + ' 2026',
            MN[m - 1] + ' 2026',
            a.issuer || 'Administradora',
            AUTO,
          )
        }
      }
      if (a.tipo === 'fi' || a.tipo === 'dir' || a.tipo === 'rf') {
        if (a.id !== 8 && a.id !== 16 && a.id !== 13)
          add(
            bd(n0 + 20),
            a,
            'Documentos',
            '—',
            (a.docs || []).join(' · ') || 'Prospecto',
            a.srcs || 'Administradora',
            'CC',
          )
      }
    })
    const A = {}
    this.base().forEach(function (a) {
      A[a.id] = a
    })
    const ev = function (iso, id, campo, ant, nue, origen, user, st) {
      if (A[id]) add(self.hxDn(iso), A[id], campo, ant, nue, origen, user, st)
    }
    ev(
      '2026-03-25',
      1,
      'Próximo cupón',
      '25 mar 2026',
      '25 sep 2026',
      'Tabla de desarrollo · DCV',
      AUTO,
    )
    ev(
      '2026-03-02',
      12,
      'Próximo cupón',
      '1 mar 2026',
      '1 sep 2026',
      'Tabla de desarrollo · DCV',
      AUTO,
    )
    ev(
      '2026-09-01',
      12,
      'Próximo cupón',
      '1 sep 2026',
      '1 mar 2027',
      'Tabla de desarrollo · DCV',
      AUTO,
    )
    ev(
      '2026-05-14',
      7,
      'Clasificación de riesgo',
      'AA- · Feller Rate · nacional',
      'AA · Feller Rate · nacional',
      'Clasificadora',
      AUTO,
    )
    ev(
      '2026-04-07',
      5,
      'Regla de precio',
      'CMF',
      'CMF › custodio',
      'Política de precios de la firma',
      'CC',
    )
    ev(
      '2026-07-03',
      6,
      'Valor cuota informado',
      '10.227,9000',
      '10.320,0000',
      'Administrador · Avenida',
      AUTO,
    )
    ev(
      '2026-09-03',
      6,
      'Valor cuota informado',
      '10.320,0000',
      '10.412,0000',
      'Administrador · Avenida',
      AUTO,
    )
    ev(
      '2026-07-08',
      9,
      'Valorización independiente',
      '600,0 M CLP · 31 dic 2025',
      '640,0 M CLP · 30 jun 2026',
      'Informe del valorizador',
      'CC',
    )
    ev('2026-09-01', 16, 'Estado', 'Activo', 'Inactivo · vencido', 'Custodio · BTG', AUTO)
    ev(
      '2026-09-21',
      13,
      'Estado de precio',
      '—',
      'Sin precio · espera a la CMF',
      'CMF',
      AUTO,
      'pend',
    )
    this._hxa = out
    return out
  }
  hxView() {
    const s = this.state,
      self = this,
      isH = s.view === 'hist'
    const base = this.hxLog()
    const o = {
      isHist: isH,
      notHist: !isH,
      tHist: String(isH),
      ht: this.hxStub(),
      nHist: this.hxNum(base.length, 0),
      goHist: function () {
        self.setState({ view: 'hist', sel: 0, tk: false, full: false })
      },
    }
    if (!isH) return o
    /* lo que se cambió en esta sesión entra arriba como «por aprobar» */
    const recs = base.slice(),
      today = this.hxDn('2026-09-22'),
      AT = {}
    ;(s.attrs || []).forEach(function (x) {
      AT[x.id] = x.name
    })
    const B = {}
    this.base().forEach(function (a) {
      B[a.id] = a
    })
    Object.keys(s.over || {}).forEach(function (id) {
      const ov = s.over[id],
        a = B[id]
      if (!a || !ov.a) return
      Object.keys(ov.a).forEach(function (k) {
        recs.push({
          dn: today,
          ord: -1,
          a: a,
          id: a.id,
          nemo: a.nemo,
          name: a.name,
          tn: a.tn,
          campo: AT[k] || k,
          ant: (a.a && a.a[k]) || '—',
          nue: ov.a[k],
          origen: 'Manual',
          user: 'A3',
          st: 'pend',
        })
      })
    })
    const STN = { ok: 'Aprobado', pend: 'Por aprobar' },
      CH = { ok: 'ok', pend: 'wait' }
    recs.forEach(function (r) {
      r.stN = STN[r.st]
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
    const ht = this.hxTable({
      recs: recs,
      minIso: '2026-01-12',
      maxIso: '2026-09-22',
      unit: ['cambio', 'cambios'],
      qph: 'Activo, campo o valor',
      title: 'Histórico del maestro de activos',
      sub: 'Cada cambio desde el alta de cada activo: qué campo cambió, el valor de antes y el de después, de dónde vino y quién lo hizo. Del más nuevo al más antiguo. Lo cambiado hoy queda «por aprobar» hasta la segunda firma.',
      q: function (r) {
        return r.nemo + ' ' + r.name + ' ' + r.campo + ' ' + r.ant + ' ' + r.nue + ' ' + r.origen
      },
      sels: [
        { k: 'nemo', label: 'Activo', opts: uniq('nemo') },
        { k: 'tn', label: 'Tipo', opts: uniq('tn') },
        { k: 'campo', label: 'Campo', opts: uniq('campo') },
        { k: 'user', label: 'Hecho por', opts: uniq('user') },
        { k: 'stN', label: 'Estado', opts: uniq('stN') },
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
          k: 'nemo',
          label: 'Activo',
          w: 'w4',
          cell: function (r) {
            return { t: r.nemo, s: r.name, cls: 'b' }
          },
        },
        {
          k: 'tn',
          label: 'Tipo',
          w: 'w2',
          cell: function (r) {
            return { t: r.tn }
          },
        },
        {
          k: 'campo',
          label: 'Campo',
          w: 'w3',
          cell: function (r) {
            return { t: r.campo }
          },
        },
        {
          k: 'ant',
          label: 'Antes',
          w: 'w3',
          cell: function (r) {
            return { t: r.ant, cls: 'mut' }
          },
        },
        {
          k: 'nue',
          label: 'Después',
          w: 'w3',
          cell: function (r) {
            return { t: r.nue, cls: 'b' }
          },
        },
        {
          k: 'origen',
          label: 'Origen',
          w: 'w2',
          cell: function (r) {
            return { t: r.origen }
          },
        },
        {
          k: 'user',
          label: 'Hecho por',
          w: 'w2',
          cell: function (r) {
            return { t: r.user }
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
    const nA = {}
    recs.forEach(function (r) {
      nA[r.id] = 1
    })
    return Object.assign(o, {
      ht: ht,
      showPills: false,
      showPillBtn: false,
      isDef: false,
      isMkt: false,
      isAttr: false,
      hasSel: false,
      tk: false,
      headline:
        'Histórico del maestro: ' +
        this.hxNum(recs.length, 0) +
        ' cambios en ' +
        Object.keys(nA).length +
        ' activos desde el 12 ene 2026.',
      meta: 'Del más nuevo al más antiguo · filtra por fecha, activo, tipo, campo, quién lo hizo o estado · ordena con un clic en cada columna · datos de ejemplo con corte al 21 sep 2026',
    })
  }

  renderVals() {
    const s = this.state,
      self = this,
      per = s.per
    const ASOF = {
        hoy: 'al 22 sep (corte de datos 21 sep)',
        cago: 'al cierre de agosto (31 ago)',
        cjul: 'al cierre de julio (31 jul)',
      },
      asof = ASOF[per]
    const aum = this.aum(per),
      clients = this.clients(per)
    const cur =
      s.attrs.filter(function (a) {
        return a.id === s.cur
      })[0] || s.attrs[0]
    const PS = {
      ok: ['c-ok', 'Precio del día'],
      stale: ['c-stale', 'Precio desfasado'],
      dif: ['c-dif', 'Difiere de cartola'],
      pend: ['c-pend', 'Sin precio'],
    }
    const hist = per !== 'hoy'
    const all = this.base()
      .filter(function (a) {
        return self.exists(a, per)
      })
      .map(function (a) {
        const o = s.over[a.id] || {},
          at = Object.assign({}, a.a, o.a || {}),
          v = self.valAt(a, per)
        let ps = a.ps
        if (hist) ps = a.id === 9 ? 'stale' : a.cr ? 'ok' : a.ps === 'dif' ? 'dif' : 'ok'
        let est = a.est,
          inPort = a.inPort
        if (a.special === 'dpf60') {
          est = per === 'hoy' ? 'inact' : 'act'
          inPort = per === 'hoy' ? 0 : 2
        }
        return Object.assign({}, a, {
          a: at,
          edited: o.edited || a.edited,
          v: v,
          ps: ps,
          est: est,
          inPort: inPort,
        })
      })
    const coreA = s.attrs.filter(function (x) {
      return x.core
    })
    const filled = function (a) {
      return coreA.filter(function (x) {
        return !!a.a[x.id]
      }).length
    }
    const miss = function (a) {
      return filled(a) < coreA.length
    }
    const nMiss = all.filter(function (a) {
      return a.est === 'act' && miss(a)
    }).length
    const nAct = all.filter(function (a) {
        return a.est === 'act'
      }).length,
      nIn = all.length - nAct
    const nStale = all.filter(function (a) {
      return a.est === 'act' && a.ps === 'stale'
    }).length
    const nConc = all.filter(function (a) {
        return a.issuerPct > 10
      }).length,
      nNoRat = all.filter(function (a) {
        return a.risk === 0
      }).length
    const view = s.view,
      isDef = view === 'def',
      isMkt = view === 'mkt',
      isAttr = view === 'attr'
    const TIPOS = [
      ['all', 'Todos'],
      ['rf', 'Renta fija'],
      ['fm', 'Fondo mutuo'],
      ['acc', 'Acción y ETF'],
      ['fi', 'FIP e inmobiliarios'],
      ['dir', 'Inversión directa'],
      ['caja', 'Caja'],
    ]
    const filt = all.filter(function (a) {
      if (isDef && s.type !== 'all' && a.tipo !== s.type) return false
      if (isAttr) return true
      const f = s.filter
      if (f === 'all') return true
      if (f === 'miss') return a.est === 'act' && miss(a)
      if (f === 'inact') return a.est !== 'act'
      if (f === 'stale') return a.est === 'act' && a.ps === 'stale'
      if (f === 'conc') return a.issuerPct > 10
      if (f === 'norating') return a.risk === 0
      return true
    })
    const posFmt = function (a) {
      return a.v == null ? '—' : self.fx(a.v, 1)
    }
    const wFmt = function (a) {
      return a.v == null ? '—' : self.fx((a.v / aum) * 100, 2) + ' %'
    }
    const nChk = Object.keys(s.chk).filter(function (k) {
      return s.chk[k]
    }).length
    const isNew = function (a, k) {
      return !!(s.over[a.id] && s.over[a.id].a && s.over[a.id].a[k])
    }
    const setAttr = function (ids, attr, val) {
      if (!val) {
        self.flash('Elige un valor antes de aplicar.')
        return
      }
      const over = Object.assign({}, s.over),
        prev = Object.assign({}, s.over)
      ids.forEach(function (id) {
        const o = Object.assign({}, over[id] || {})
        o.a = Object.assign({}, o.a || {})
        o.a[attr] = val
        o.edited = 'MV · 22 sep'
        over[id] = o
      })
      self.setState({ over: over, prev: prev, chk: {} })
      self.flash(
        ids.length +
          (ids.length === 1 ? ' activo actualizado' : ' activos actualizados') +
          ' · ' +
          cur.name +
          ' = ' +
          val,
        { undo: true },
      )
    }

    const rows = filt.map(function (a) {
      const pct = Math.round((filled(a) / coreA.length) * 100),
        missing = coreA
          .filter(function (x) {
            return !a.a[x.id]
          })
          .map(function (x) {
            return x.name.toLowerCase()
          })
      const r = {
        id: a.id,
        name: a.name,
        ids: (a.isin !== '—' ? a.isin + ' · ' : '') + a.nemo,
        tipo: a.tn,
        clsCcy: a.cls + ' · ' + a.ccy,
        issuer: a.issuer,
        isin: a.isin,
        nemo: a.nemo,
        nPort:
          a.inPort === 0 ? 'en ninguna' : a.inPort + ' ' + self.pl(a.inPort, 'cartera', 'carteras'),
        custs: a.est === 'act' ? a.custs.join(' · ') : 'vencido el 1 sep',
        pos: posFmt(a),
        posSub: a.v == null ? 'sin posición' : wFmt(a) + ' del AUM',
        w: wFmt(a),
        src: a.src,
        freq: a.freq,
        pct: pct + ' %',
        pctW: pct,
        barCls: pct >= 100 ? '' : 'miss',
        pctSub:
          pct >= 100
            ? 'completo'
            : missing.length > 2
              ? 'faltan ' + missing.length
              : 'falta ' + missing.join(', '),
        est: a.est === 'act' ? 'Activo' : 'Inactivo',
        estCls: a.est === 'act' ? '' : 'c-pend',
        by: a.by,
        bySub: a.on,
        cls: a.est === 'act' ? '' : 'inact',
        openStr: String(a.id === s.sel),
        open: function () {
          self.setState({ sel: a.id, dtab: 'res', full: false, tk: false })
        },
        rating: a.rating,
        agency: a.agency,
        risk: a.risk === 0 ? 'sin nota' : a.risk + ' de 7',
        var12: a.var12,
        v12Cls: a.var12.charAt(0) === '−' ? 'neg' : '',
        vol: a.vol,
        pchip: PS[a.ps][0],
        pstate: a.est === 'act' ? PS[a.ps][1] : 'Vencido',
        chkStr: String(!!s.chk[a.id]),
        toggle: function () {
          const c = Object.assign({}, self.state.chk)
          c[a.id] = !c[a.id]
          self.setState({ chk: c })
        },
        curVal: a.a[cur.id] || 'Sin valor',
        curCls: a.a[cur.id] ? (isNew(a, cur.id) ? 'new' : '') : 'miss',
        edited: a.edited,
        setOne: function () {
          setAttr([a.id], cur.id, self.state.val || (cur.type === 'lista' ? cur.options[0] : ''))
        },
      }
      if (a.est !== 'act') r.pchip = 'c-pend'
      for (let i = 1; i <= 7; i++) r['r' + i] = i <= a.risk ? 'on' : ''
      return r
    })

    /* pastillas */
    const mk = function (k) {
      return function () {
        self.setState({ filter: s.filter === k ? 'all' : k, sel: 0 })
      }
    }
    let pillList
    if (isDef)
      pillList = [
        {
          k: 'all',
          sq: 'ok',
          t:
            all.length +
            ' activos · ' +
            new Set(
              all.map(function (a) {
                return a.tipo
              }),
            ).size +
            ' tipos',
          s: nAct + ' activos' + (nIn ? ' · ' + nIn + ' inactivo' : '') + ' · ' + asof,
        },
        {
          k: 'miss',
          sq: 'resp',
          t: nMiss + ' con definición incompleta',
          s: 'faltan atributos · salen como «Otros» en la cartola',
        },
        {
          k: 'inact',
          sq: 'pend',
          t: nIn + ' ' + this.pl(nIn, 'inactivo', 'inactivos'),
          s: nIn ? 'venció y no tiene posiciones' : 'todos los activos tienen posiciones',
        },
        {
          k: 'stale',
          sq: 'stale',
          t: nStale + ' con precio desfasado',
          s: hist
            ? 'el estado de precio es de ese cierre · detalle en Precios'
            : 'el precio llega con atraso · detalle en Precios',
        },
      ]
    else
      pillList = [
        {
          k: 'all',
          sq: 'ok',
          t:
            all.length +
            ' activos · ' +
            new Set(
              all.map(function (a) {
                return a.cls
              }),
            ).size +
            ' clases',
          s: 'valor y peso ' + asof,
        },
        {
          k: 'conc',
          sq: 'dif',
          t: nConc + ' emisores sobre el 10 %',
          s: 'Tesorería 13,2 % y Banco de Chile 11,4 % del AUM',
        },
        {
          k: 'norating',
          sq: 'dif',
          t: nNoRat + ' sin rating ni nota de riesgo',
          s: 'fondos privados, inversiones directas y fondos nuevos',
        },
        {
          k: 'stale',
          sq: 'stale',
          t: nStale + ' con precio desfasado',
          s: hist
            ? 'el estado de precio es de ese cierre · detalle en Precios'
            : 'el precio llega con atraso · detalle en Precios',
        },
      ]
    pillList = pillList.map(function (p) {
      return {
        sq: p.sq,
        t: p.t,
        s: p.s,
        onStr: String(s.filter === p.k),
        pick:
          p.k === 'all'
            ? function () {
                self.setState({ filter: 'all', type: 'all' })
              }
            : mk(p.k),
      }
    })

    const types = TIPOS.map(function (t) {
      return {
        name: t[1],
        n: all.filter(function (a) {
          return t[0] === 'all' || a.tipo === t[0]
        }).length,
        onStr: String(s.type === t[0]),
        pick: function () {
          self.setState({ type: t[0] })
        },
      }
    })
    const missChip = {
      n: nMiss,
      onStr: String(s.filter === 'miss'),
      pick: function () {
        self.setState({ filter: s.filter === 'miss' ? 'all' : 'miss' })
      },
    }

    /* ficha */
    const sa = all.filter(function (a) {
      return a.id === s.sel
    })[0]
    let selv = { ports: [], facts: [], attrs: [] }
    if (sa) {
      const pct = Math.round((filled(sa) / coreA.length) * 100)
      let maxW = 0,
        maxN = ''
      const ports = sa.ports.map(function (p) {
        const f = sa.v == null ? 0 : sa.v / sa.val,
          v = p[3] * f,
          isO = p[0].indexOf('Otro') === 0,
          ca = clients[p[0]],
          wn = isO || !ca || sa.v == null ? 0 : (v / ca) * 100
        if (wn > maxW) {
          maxW = wn
          maxN = p[0]
        }
        return {
          name: p[0],
          acc: p[1],
          qty: p[2],
          val: sa.v == null ? '—' : self.fx(v, 1),
          w: wn ? self.fx(wn, 1) + ' %' : '—',
          wn: wn,
          contrib: p[4],
        }
      })
      ports.forEach(function (p) {
        p.bw = maxW ? Math.round((p.wn / maxW) * 100) : 0
      })
      const nP = sa.inPort,
        accTitle =
          sa.est !== 'act'
            ? 'Dónde estuvo: en 2 carteras hasta su vencimiento el 1 sep.'
            : 'Dónde está: ' +
              nP +
              ' ' +
              self.pl(nP, 'cartera', 'carteras') +
              (maxW ? '; pesa ' + self.fx(maxW, 1) + ' % en ' + maxN + '.' : '.')
      selv = Object.assign({}, sa, {
        ids: (sa.isin !== '—' ? sa.isin + ' · ' : '') + sa.nemo,
        estCls: sa.est === 'act' ? '' : 'c-pend',
        est: sa.est === 'act' ? 'Activo' : 'Inactivo',
        pchip: sa.est === 'act' ? PS[sa.ps][0] : 'c-pend',
        pstate: sa.est === 'act' ? PS[sa.ps][1] : 'Vencido el 1 sep',
        pxLine: hist
          ? 'precio vigente al ' + (per === 'cago' ? '31 ago' : '31 jul')
          : sa.ps === 'pend'
            ? 'sin precio todavía'
            : 'último precio ' + sa.price + ' el ' + sa.pdate,
        tipo: sa.tn,
        clsCcy: sa.cls + ' · ' + sa.ccy,
        pct: pct + ' %',
        pctSub:
          pct >= 100
            ? 'definición completa'
            : 'faltan ' + (coreA.length - filled(sa)) + ' de ' + coreA.length,
        bySub: sa.on,
        nPort:
          sa.inPort === 0
            ? 'en ninguna cartera'
            : 'en ' + sa.inPort + ' ' + self.pl(sa.inPort, 'cartera', 'carteras'),
        custs: sa.custs.join(' · '),
        accTitle: accTitle,
        posLine:
          sa.v == null
            ? 'sin posición ' + asof
            : self.fx(sa.v, 1) + ' M CLP · ' + wFmt(sa) + ' del AUM consolidado ' + asof,
        ports: ports,
        facts: sa.facts.map(function (f) {
          return { k: f[0], v: f[1] }
        }),
        path: sa.p,
        area: sa.p + ' L748 150 L40 150 Z',
        noPx: sa.ps === 'pend',
        srcs: sa.srcs,
        added: sa.on,
        doc1: sa.docs[0],
        doc2: sa.docs[1],
        h1: 'sha256 ' + self.hx(sa.id * 7 + 1),
        h2: 'sha256 ' + self.hx(sa.id * 13 + 5),
        attrs: s.attrs.map(function (a) {
          return { k: a.name, v: sa.a[a.id] || 'Sin valor', cls: sa.a[a.id] ? '' : 'miss' }
        }),
      })
    }

    /* ticket */
    const bonos = all.filter(function (a) {
        return a.bonoCl && a.est === 'act'
      }),
      fms = all.filter(function (a) {
        return a.tipo === 'fm' && a.est === 'act'
      }),
      chkAll = all.filter(function (a) {
        return !!s.chk[a.id]
      })
    const sc = s.tkScope
    const SC = [
      {
        id: 'bonos',
        label: 'Todos los bonos chilenos',
        count:
          bonos.length +
          ' activos: ' +
          bonos
            .map(function (a) {
              return a.nemo
            })
            .join(', '),
        set: bonos,
      },
      {
        id: 'fm',
        label: 'Todos los fondos mutuos',
        count:
          fms.length +
          ' activos: ' +
          fms
            .map(function (a) {
              return a.nemo
            })
            .join(', '),
        set: fms,
      },
      {
        id: 'sel',
        label: 'La lista de activos seleccionados',
        count: nChk
          ? nChk + ' ' + this.pl(nChk, 'activo elegido', 'activos elegidos') + ' en Atributos'
          : 'ninguno todavía: elígelos con las casillas en Atributos',
        set: chkAll,
      },
      {
        id: 'otro',
        label: 'Otro alcance',
        count: 'lo describes abajo; varenne lo cuenta y te confirma',
        set: [],
      },
    ]
    const tkScopes = SC.map(function (o) {
      return {
        label: o.label,
        count: o.count,
        onStr: String(sc === o.id),
        pick: function () {
          self.setState({ tkScope: o.id, tkErr: false })
        },
      }
    })
    const tkSet = SC.filter(function (o) {
      return o.id === sc
    })[0].set
    const tkId = 'SUP-0' + s.nextTk

    const attrsList = s.attrs.map(function (a) {
      return {
        name: a.name,
        type: a.type === 'lista' ? 'Lista' : a.type === 'texto' ? 'Texto' : 'Número',
        vals: a.type === 'lista' ? a.options.length + ' valores' : 'libre',
        filled: all.filter(function (x) {
          return !!x.a[a.id]
        }).length,
        onStr: String(a.id === s.cur),
        pick: function () {
          self.setState({ cur: a.id, val: a.type === 'lista' ? a.options[0] : '', creating: false })
        },
      }
    })
    const curVal = s.val || (cur.type === 'lista' ? cur.options[0] : '')
    const allChkIds =
      filt.length > 0 &&
      filt.every(function (a) {
        return !!s.chk[a.id]
      })

    let headline
    if (isDef)
      headline =
        nMiss > 0
          ? nMiss + ' de ' + nAct + ' activos vigentes tienen la definición incompleta.'
          : 'Todos los activos vigentes tienen su definición completa.'
    else if (isMkt)
      headline =
        nConc +
        ' emisores superan el 10 % del patrimonio y ' +
        nNoRat +
        ' activos no tienen rating.'
    else
      headline =
        nMiss > 0
          ? nMiss + ' activos aún no tienen todos sus atributos.'
          : 'Todos los activos tienen sus atributos de reporte.'
    const meta =
      (isMkt
        ? 'Datos de mercado · opcional: varenne no depende de esta vista para cuadrar'
        : isAttr
          ? 'Complétalos aquí o pídele a varenne un cambio en lote'
          : 'El activo tal como está definido dentro de varenne; lo incompleto sale como «Otros» en la cartola') +
      ' · ' +
      all.length +
      ' activos de ejemplo (de 148 en cartera) · posiciones ' +
      asof +
      ' · datos de ejemplo'

    const P = [
      { id: 'hoy', name: 'Hoy', range: '22 sep' },
      { id: 'cago', name: 'Cierre de agosto', range: '31 ago' },
      { id: 'cjul', name: 'Cierre de julio', range: '31 jul' },
    ]
    const dt = this.dtVals({
      label:
        per === 'hoy' ? 'Hoy · 22 sep' : per === 'cago' ? 'Cierre de agosto' : 'Cierre de julio',
      title: 'Posiciones al',
      note: 'Datos de ejemplo. El valor y el peso cambian con un factor de ejemplo por fecha. Hoy usa el corte del 21 sep.',
      presets: P,
      custom: false,
      modes: false,
      cal: false,
    })
    const nT = {
      lista: String(s.nType === 'lista'),
      texto: String(s.nType === 'texto'),
      si: String(s.nType === 'si-no'),
      isLista: s.nType === 'lista',
    }

    const v = {
      headline: headline,
      meta: meta,
      asof: asof,
      posHead:
        'Posición ' + (per === 'hoy' ? '21 sep' : per === 'cago' ? '31 ago' : '31 jul') + ', M CLP',
      t: { def: String(isDef), mkt: String(isMkt), attr: String(isAttr) },
      goDef: function () {
        self.setState({ view: 'def', filter: 'all' })
      },
      goMkt: function () {
        self.setState({ view: 'mkt', filter: 'all' })
      },
      goAttr: function () {
        self.setState({ view: 'attr' })
      },
      isDef: isDef,
      isMkt: isMkt,
      isAttr: isAttr,
      nAttrs: s.attrs.length,
      nAssets: all.length,
      showPillBtn: !isAttr,
      showPills: s.pills && !isAttr,
      pills: s.pills,
      pillsLabel: s.pills ? 'Ocultar indicadores' : 'Mostrar indicadores',
      togglePills: function () {
        self.setState({ pills: !s.pills })
      },
      pillList: pillList,
      types: types,
      missChip: missChip,
      rows: rows,
      empty: rows.length === 0,
      clearFilters: function () {
        self.setState({ filter: 'all', type: 'all' })
      },
      doExport: function () {
        if (window.__vkTables && window.__vkTables.exportActive('xlsx', false)) return
        const n = rows.length
        self.flash(
          'Exportación lista · ' +
            n +
            ' activos · ' +
            (isDef ? 'definición' : isMkt ? 'datos de mercado' : 'atributos') +
            ' ' +
            asof +
            ' · datos de ejemplo',
        )
      },
      openTk: function () {
        self.setState({
          tk: true,
          sel: 0,
          tkTitle: '',
          tkBody: '',
          tkScope: nChk ? 'sel' : 'bonos',
          tkPrio: 'Normal',
          tkErr: false,
          full: false,
        })
      },
      /* atributos */
      attrs: attrsList,
      cur: {
        name: cur.name,
        isList: cur.type === 'lista',
        isFree: cur.type !== 'lista',
        options: (cur.options || []).map(function (o) {
          return { v: o, sel: o === curVal }
        }),
      },
      canDelete: ['sector', 'region', 'liq', 'esg'].indexOf(cur.id) < 0,
      delAttr: function () {
        self.setState({
          attrs: s.attrs.filter(function (a) {
            return a.id !== cur.id
          }),
          cur: 'sector',
          val: '',
        })
        self.flash('Atributo «' + cur.name + '» eliminado')
      },
      nChk: nChk,
      applyLabel: nChk ? 'Aplicar a ' + nChk : 'Aplicar',
      chkWord: this.pl(nChk, 'seleccionado', 'seleccionados'),
      val: curVal,
      onVal: function (e) {
        self.setState({ val: e.target.value })
      },
      onValTxt: function (e) {
        self.setState({ val: e.target.value })
      },
      apply: function () {
        const ids = Object.keys(s.chk)
          .filter(function (k) {
            return s.chk[k]
          })
          .map(Number)
        if (!ids.length) {
          self.flash('Selecciona al menos un activo.')
          return
        }
        setAttr(ids, cur.id, curVal)
      },
      selMiss: function () {
        const c = {}
        all
          .filter(function (a) {
            return !a.a[cur.id]
          })
          .forEach(function (a) {
            c[a.id] = true
          })
        self.setState({ chk: c })
      },
      selNone: function () {
        self.setState({ chk: {} })
      },
      allChk: String(allChkIds),
      toggleAll: function () {
        const c = Object.assign({}, self.state.chk)
        filt.forEach(function (a) {
          if (allChkIds) delete c[a.id]
          else c[a.id] = true
        })
        self.setState({ chk: c })
      },
      creating: s.creating,
      newAttr: function () {
        self.setState({ creating: true, nName: '', nType: 'lista', nVals: '' })
      },
      cancelAttr: function () {
        self.setState({ creating: false })
      },
      nName: s.nName,
      nVals: s.nVals,
      nT: nT,
      onNName: function (e) {
        self.setState({ nName: e.target.value })
      },
      onNVals: function (e) {
        self.setState({ nVals: e.target.value })
      },
      nTLista: function () {
        self.setState({ nType: 'lista' })
      },
      nTTexto: function () {
        self.setState({ nType: 'texto' })
      },
      nTSi: function () {
        self.setState({ nType: 'si-no' })
      },
      saveAttr: function () {
        const name = (s.nName || '').trim()
        if (!name) {
          self.flash('Escribe un nombre para el atributo.')
          return
        }
        const id = 'a' + (s.attrs.length + 1) + name.length
        const opts =
          s.nType === 'lista'
            ? (s.nVals || '')
                .split(',')
                .map(function (x) {
                  return x.trim()
                })
                .filter(Boolean)
            : s.nType === 'si-no'
              ? ['Sí', 'No']
              : []
        const a = {
          id: id,
          name: name,
          type: s.nType === 'si-no' ? 'lista' : s.nType,
          options: opts.length ? opts : s.nType === 'lista' ? ['Valor 1'] : [],
        }
        self.setState({
          attrs: s.attrs.concat([a]),
          cur: id,
          val: a.options[0] || '',
          creating: false,
        })
        self.flash('Atributo «' + name + '» creado · ahora puebla sus valores')
      },
      /* ficha */
      hasSel: !!sa && !s.tk,
      sel: selv,
      fullCls: s.full ? 'full' : '',
      toggleFull: function () {
        self.setState({ full: !s.full })
      },
      closeAll: function () {
        self.setState({ sel: 0, tk: false, full: false })
      },
      dt: {
        res: String(s.dtab === 'res'),
        fs: String(s.dtab === 'fs'),
        at: String(s.dtab === 'at'),
        doc: String(s.dtab === 'doc'),
        isRes: s.dtab === 'res',
        isFs: s.dtab === 'fs',
        isAt: s.dtab === 'at',
        isDoc: s.dtab === 'doc',
      },
      dtRes: function () {
        self.setState({ dtab: 'res' })
      },
      dtFs: function () {
        self.setState({ dtab: 'fs' })
      },
      dtAt: function () {
        self.setState({ dtab: 'at' })
      },
      dtDoc: function () {
        self.setState({ dtab: 'doc' })
      },
      editSel: function () {
        const c = {}
        c[sa.id] = true
        self.setState({ sel: 0, view: 'attr', chk: c })
      },
      dlFact: function () {
        self.flash('Factsheet descargado · ' + sa.nemo + ' · ' + sa.fsDate + ' · dato de ejemplo')
      },
      /* ticket */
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
      tkNoun: sc === 'otro' ? 'activos que describas' : this.pl(tkSet.length, 'activo', 'activos'),
      tkChips: tkSet
        .slice(0, 6)
        .map(function (a) {
          return { n: a.nemo }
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
            self.pl(tkSet.length, 'activo', 'activos'),
          { link: true },
        )
      },
      hasToast: !!s.toast,
      toast: s.toast,
      toastUndo: !!s.toastUndo,
      toastLink: !!s.toastLink,
      undo: function () {
        self.setState({ over: s.prev || s.over, toast: '', prev: null, toastUndo: false })
      },
    }
    return Object.assign(v, dt, this.hxView())
  }

  flash(text, o) {
    o = o || {}
    const id = (this.state.toastId || 0) + 1,
      self = this
    this.setState({ toast: text, toastId: id, toastUndo: !!o.undo, toastLink: !!o.link })
    setTimeout(function () {
      if (self.state.toastId === id) self.setState({ toast: '' })
    }, 8000)
  }
}

export default Component
