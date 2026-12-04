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
        chartTitle: 'Precio estable en UF; el próximo cupón es el 1 ene 2027 y se paga el 4 ene.',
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
        chartTitle: 'Devengo lineal desde el 12 ago; vence el 10 nov.',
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
        chartTitle:
          'Precio estable; el cupón del 1 sep todavía no tiene evento de pago confirmado.',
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
      ma: this.maVals(),
      cf: this.cfStub(),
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

  /* ---------- especificación v1.1 · configuración de activos: preparación, condiciones, cuponera, valor ---------- */
  T0() {
    return '2026-09-22'
  }
  dn(iso) {
    const p = String(iso).split('-')
    return Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000
  }
  isoN(n) {
    return new Date(n * 86400000).toISOString().slice(0, 10)
  }
  fdt(iso) {
    if (!iso || !/^\d{4}-\d\d-\d\d$/.test(iso)) return '—'
    const M = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
    const p = iso.split('-')
    return +p[2] + ' ' + M[+p[1] - 1] + ' ' + p[0]
  }
  addM(iso, m) {
    const p = iso.split('-')
    const d = new Date(Date.UTC(+p[0], +p[1] - 1 + m, 1))
    const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
    d.setUTCDate(Math.min(+p[2], last))
    return d.toISOString().slice(0, 10)
  }
  hol(iso) {
    const md = iso.slice(5)
    const dw = new Date(this.dn(iso) * 86400000).getUTCDay()
    return (
      dw === 0 ||
      dw === 6 ||
      ['01-01', '05-01', '05-21', '09-18', '09-19', '12-08', '12-25'].indexOf(md) >= 0
    )
  }
  adj(iso, aj) {
    if (!aj || aj === 'NONE') return iso
    let n = this.dn(iso)
    const st = aj === 'PRECEDING' ? -1 : 1
    while (this.hol(this.isoN(n))) n += st
    if (aj === 'MODIFIED_FOLLOWING' && this.isoN(n).slice(5, 7) !== iso.slice(5, 7)) {
      n = this.dn(iso)
      while (this.hol(this.isoN(n))) n -= 1
    }
    return this.isoN(n)
  }
  dec(u) {
    return u === 'CLP' ? 0 : 2
  }
  amt(x, u) {
    return x == null ? '—' : u + ' ' + this.fx(x, this.dec(u))
  }
  fam(a) {
    if (!a) return ''
    if (a.id === 1 || a.id === 12) return 'bond'
    if (a.id === 8 || a.id === 16) return 'dap'
    if (a.id === 6) return 'alt'
    if (a.id === 9) return 'dir'
    if (a.tipo === 'fm' || a.id === 5 || a.id === 13) return 'fund'
    if (a.tipo === 'caja') return 'cash'
    return 'eq'
  }
  rdMap() {
    return {
      1: {
        i: ['ok', 'ISIN, NEMO y DCV vigentes'],
        t: ['ok', 'cupón, calendario, días y base por 100'],
        f: ['pre', 'cuponera del compilador, preliminar'],
        p: ['ok', 'apto; la cuponera sale marcada como preliminar'],
      },
      12: {
        i: ['ok', 'ISIN, NEMO y DCV vigentes'],
        t: ['miss', 'falta declarar la base de cotización'],
        f: ['pre', 'cuponera del compilador, preliminar'],
        p: ['miss', 'bloqueado hasta declarar la base'],
        next: 'Declarar si el precio es por unidad, por 100 o por 1.000',
      },
      8: {
        i: ['ok', 'sin ISIN: lo identifican NEMO y DCV'],
        t: ['ok', 'tasa anual, ACT/360, inicio y vencimiento'],
        f: ['pre', 'interés al vencimiento, preliminar'],
        p: ['ok', 'apto'],
      },
      16: {
        i: ['ok', 'sin ISIN: lo identifican NEMO y DCV'],
        t: ['ok', 'tasa anual, ACT/360, inicio y vencimiento'],
        f: ['ok', 'flujos liquidados el 1 sep'],
        p: ['na', 'vencido; sin posiciones'],
      },
      2: {
        i: ['ok', 'serie I identificada, fondo padre resuelto'],
        t: ['ok', 'los 3 atributos críticos de la serie'],
        f: ['na', 'fondo: sin flujos contractuales'],
        p: ['ok', 'apto'],
      },
      10: {
        i: ['ok', 'serie B identificada'],
        t: ['miss', 'falta el plazo de rescate'],
        f: ['na', 'fondo: sin flujos contractuales'],
        p: ['miss', 'falta un atributo crítico'],
        next: 'Completar el plazo de rescate y si son días hábiles o corridos',
      },
      11: {
        i: ['ok', 'serie A identificada'],
        t: ['ok', 'los 3 atributos críticos de la serie'],
        f: ['na', 'fondo: sin flujos contractuales'],
        p: ['ok', 'apto'],
      },
      3: {
        i: ['ok', 'ISIN, NEMO y listing XSGO'],
        t: ['na', 'acción: sin términos contractuales'],
        f: ['na', 'sin flujos contractuales'],
        p: ['ok', 'apto'],
      },
      7: {
        i: ['ok', 'ISIN, NEMO y listing XSGO'],
        t: ['na', 'acción: sin términos contractuales'],
        f: ['na', 'sin flujos contractuales'],
        p: ['ok', 'apto'],
      },
      4: {
        i: ['ok', 'ISIN y listing NYSE Arca'],
        t: ['ne', 'catálogo de ETF aún por especificar'],
        f: ['na', 'sin flujos contractuales'],
        p: ['pre', 'benchmark y TER provisionales'],
        next: 'Verificar benchmark y TER con el prospecto',
      },
      5: {
        i: ['ok', 'serie B identificada'],
        t: ['miss', 'falta la comisión de administración'],
        f: ['na', 'fondo: sin flujos contractuales'],
        p: ['miss', 'falta un atributo crítico'],
        next: 'Completar la comisión de administración desde el reglamento',
      },
      6: {
        i: ['ok', 'identificador interno y del administrador'],
        t: ['pre', 'compromiso y NAV del administrador'],
        f: ['pre', 'motor de alternativos, preliminar'],
        p: ['ne', 'no evaluado'],
        next: 'Revisar el NAV del 30 jun (recibido el 14 ago)',
      },
      9: {
        i: ['ok', 'identificador interno'],
        t: ['na', 'inversión directa: valor externo'],
        f: ['ns', 'perfil de valor externo: sin flujos'],
        p: ['ne', 'no evaluado'],
      },
      13: {
        i: ['conf', 'serie A sin vincular a su fondo padre'],
        t: ['miss', 'falta la moneda de la serie'],
        f: ['na', 'fondo: sin flujos contractuales'],
        p: ['miss', 'identidad y términos por resolver'],
        next: 'Vincular la serie A a su fondo padre',
      },
      14: {
        i: ['ok', 'cuenta y moneda'],
        t: ['na', 'caja: sin términos'],
        f: ['na', 'sin contrato de intereses'],
        p: ['ok', 'apto'],
      },
      15: {
        i: ['ok', 'cuenta y moneda'],
        t: ['na', 'caja: sin términos'],
        f: ['na', 'sin contrato de intereses'],
        p: ['ok', 'apto'],
      },
    }
  }
  RDS() {
    return {
      ok: ['Disponible', 'c-ok', 'ok'],
      miss: ['Falta', 'c-resp', 'miss'],
      conf: ['En conflicto', 'c-err', 'conf'],
      pre: ['Preliminar', 'c-wait', 'pre'],
      ne: ['No evaluado', 'c-pend', 'ne'],
      ns: ['No soportado', 'c-pend', 'ns'],
      na: ['No aplica', '', 'na'],
    }
  }
  RDK() {
    return [
      ['i', 'I', 'Identidad disponible'],
      ['t', 'T', 'Términos para valorizar'],
      ['f', 'F', 'Flujos calculables'],
      ['p', 'P', 'Apto para publicar'],
    ]
  }
  rdy(a) {
    let r = this.rdMap()[a.id] || {
      i: ['ne', 'no evaluado'],
      t: ['ne', 'no evaluado'],
      f: ['ne', 'no evaluado'],
      p: ['ne', 'no evaluado'],
    }
    const ap = (this.state.man || [])
      .filter(function (m) {
        return m.kind === 'chg' && m.st === 'v' && m.nemo === a.nemo
      })
      .map(function (m) {
        return m.k
      })
    if (!ap.length) return r
    r = JSON.parse(JSON.stringify(r))
    const FIX = { 12: ['t', 'qb'], 10: ['t', 'rd'], 5: ['t', 'mf'], 13: ['t', 'sccy'] }[a.id]
    if (FIX && ap.indexOf(FIX[1]) >= 0) {
      r.t = ['ok', 'completado por cambio aprobado']
    }
    if (a.id === 13 && ap.indexOf('ser') >= 0) r.i = ['ok', 'serie vinculada por cambio aprobado']
    if (r.i[0] === 'ok' && (r.t[0] === 'ok' || r.t[0] === 'na') && r.p[0] === 'miss')
      r.p = ['ok', 'apto desde la aprobación']
    if (r.t[0] === 'ok' && r.i[0] === 'ok') delete r.next
    return r
  }
  imp(a, k) {
    const r = this.rdy(a)
    const ks = k ? [k] : ['i', 't', 'f', 'p']
    return ks.some(function (x) {
      return r[x][0] === 'miss' || r[x][0] === 'conf'
    })
  }
  rdRow(a) {
    const r = this.rdy(a),
      S = this.RDS()
    const rd = this.RDK().map(function (k) {
      const v = r[k[0]],
        s = S[v[0]]
      return { k: k[1], c: 'rd-' + s[2], t: k[2] + ': ' + s[0].toLowerCase() + ' · ' + v[1] }
    })
    const first = this.RDK().filter(function (k) {
      return r[k[0]][0] === 'miss' || r[k[0]][0] === 'conf'
    })[0]
    const nx = r.next
      ? r.next
      : first
        ? r[first[0]][1]
        : r.f[0] === 'pre'
          ? 'Cuponera preliminar'
          : 'Sin impedimentos'
    return {
      rd: rd,
      rdA: rd
        .map(function (d) {
          return d.t
        })
        .join('; '),
      rdNext: nx,
      rdNextCls: first ? 'imp' : '',
    }
  }
  cupCfg(id) {
    const UF = {
      '2025-01-01': 37212.4,
      '2025-07-01': 37580.9,
      '2026-01-01': 38010.7,
      '2026-07-01': 38402.2,
    }
    return {
      1: {
        kind: 'bond',
        cup: 'FIJO',
        unit: 'UF',
        pay: 'CLP',
        rate: 3,
        freq: 6,
        met: 'FRACCION',
        dc: 'ACT/365',
        aj: 'FOLLOWING',
        start: '2018-01-01',
        end: '2028-01-01',
        base: 1000,
        paidAll: true,
        ver: 'v2 · vigente desde 12 ene 2026',
        pos: { l: 'Fundación Lirquén · ACC-2210', nom: 30000 },
        paid: {
          '2025-01-01': 'MOV-25-0102-114',
          '2025-07-01': 'MOV-25-0701-208',
          '2026-01-01': 'MOV-26-0102-091',
          '2026-07-01': 'MOV-26-0701-177',
        },
        ix: UF,
      },
      12: {
        kind: 'bond',
        cup: 'FIJO',
        unit: 'CLP',
        pay: 'CLP',
        rate: 4.5,
        freq: 6,
        met: 'FRACCION',
        dc: 'ACT/360',
        aj: 'FOLLOWING',
        start: '2020-03-01',
        end: '2030-03-01',
        base: 1000000,
        paidAll: true,
        unpaid: { '2026-09-01': 1 },
        ver: 'v1 · vigente desde 12 ene 2026',
        pos: { l: 'Fundación Lirquén · ACC-2210', nom: 1000000000 },
        paid: {
          '2025-03-01': 'MOV-25-0303-041',
          '2025-09-01': 'MOV-25-0901-066',
          '2026-03-01': 'MOV-26-0302-052',
        },
        ix: {},
      },
      8: {
        kind: 'dap',
        unit: 'CLP',
        pay: 'CLP',
        rate: 5.4,
        dc: 'ACT/360',
        aj: 'FOLLOWING',
        start: '2026-08-12',
        end: '2026-11-10',
        base: 1000000,
        ver: 'v1 · vigente desde 12 ago 2026',
        pos: { l: 'Fundación Lirquén · ACC-2210', nom: 1500000000 },
        paid: {},
        ix: {},
      },
      16: {
        kind: 'dap',
        unit: 'CLP',
        pay: 'CLP',
        rate: 5.2,
        dc: 'ACT/360',
        aj: 'FOLLOWING',
        start: '2026-07-03',
        end: '2026-09-01',
        base: 1000000,
        ver: 'v1 · vigente desde 3 jul 2026',
        pos: { l: 'Fundación Río Claro · ACC-3390', nom: 900000000 },
        paid: { '2026-09-01': 'MOV-26-0901-210' },
        ix: {},
      },
    }[id]
  }
  sched(c, nom) {
    const self = this,
      T = this.T0(),
      rows = []
    const den = c.dc === 'ACT/365' ? 365 : 360
    const days = function (a, b) {
      if (c.dc === '30/360') {
        const p = a.split('-'),
          q = b.split('-')
        return (
          (+q[0] - +p[0]) * 360 + (+q[1] - +p[1]) * 30 + (Math.min(30, +q[2]) - Math.min(30, +p[2]))
        )
      }
      return self.dn(b) - self.dn(a)
    }
    if (
      !c.start ||
      !c.end ||
      !/^\d{4}-\d\d-\d\d$/.test(c.start) ||
      !/^\d{4}-\d\d-\d\d$/.test(c.end) ||
      c.end <= c.start
    )
      return rows
    if (c.kind === 'dap') {
      const d = days(c.start, c.end),
        i = (((nom * c.rate) / 100) * d) / den,
        fp = this.adj(c.end, c.aj)
      rows.push({
        per: 1,
        tipo: 'Interés de depósito',
        ini: c.start,
        fin: c.end,
        fc: c.end,
        fp: fp,
        saldo: nom,
        frac: d + '/' + den,
        monto: i,
        form:
          this.fx(nom, 0) +
          ' × ' +
          this.fx(c.rate, 2) +
          ' % × ' +
          d +
          '/' +
          den +
          ' · interés simple',
      })
      rows.push({
        per: 1,
        tipo: 'Principal',
        ini: '',
        fin: '',
        fc: c.end,
        fp: fp,
        saldo: nom,
        frac: '—',
        monto: nom,
        form: 'devolución del principal al vencimiento',
      })
    } else {
      if (c.cup !== 'CERO') {
        const ds = []
        let d = c.end
        let guard = 0
        while (d > c.start && guard++ < 400) {
          ds.unshift(d)
          d = this.addM(d, -(+c.freq || 6))
        }
        let prev = c.start
        ds.forEach(function (fin, k) {
          const per = 12 / (+c.freq || 6),
            dd = days(prev, fin),
            fr = c.met === 'FRACCION' ? 1 / per : dd / den
          const m = ((nom * c.rate) / 100) * fr
          rows.push({
            per: k + 1,
            tipo: 'Cupón',
            ini: prev,
            fin: fin,
            fc: fin,
            fp: self.adj(fin, c.aj),
            saldo: nom,
            frac: c.met === 'FRACCION' ? '1/' + per : dd + '/' + den,
            monto: m,
            form:
              self.fx(nom, self.dec(c.unit)) +
              ' × ' +
              self.fx(c.rate, 2) +
              ' % × ' +
              (c.met === 'FRACCION'
                ? '1/' + per + ' (FRACCION)'
                : dd + '/' + den + ' (' + c.dc + ')'),
          })
          prev = fin
        })
      }
      rows.push({
        per: rows.length ? rows[rows.length - 1].per : 1,
        tipo: 'Amortización',
        ini: '',
        fin: '',
        fc: c.end,
        fp: this.adj(c.end, c.aj),
        saldo: nom,
        frac: '—',
        monto: nom,
        form:
          (c.amort === 'TABLA' ? 'tabla' : 'BULLET') +
          ': 100 % del nominal original al vencimiento',
      })
    }
    rows.forEach(function (r) {
      const paid =
        (c.paid && c.paid[r.fc]) ||
        (r.fp <= T && !(c.unpaid && c.unpaid[r.fc]) && c.paidAll
          ? 'MOV-' + r.fp.slice(2, 4) + r.fp.slice(5, 7) + r.fp.slice(8, 10) + '-0' + (40 + r.per)
          : '')
      if (paid && c.unit === 'UF' && c.ix && !c.ix[r.fc])
        c.ix[r.fc] = 38588.44 * (1 - (0.034 * (self.dn(T) - self.dn(r.fc))) / 365)
      if (paid) {
        r.est = 'Cobrado'
        r.estC = 'c-ok'
        r.estS = 'evento ' + paid
      } else if (r.fp <= T) {
        r.est = 'Proyectado'
        r.estC = 'c-stale'
        r.estS = 'fecha pasada · sin evento de pago confirmado'
      } else {
        r.est = 'Proyectado'
        r.estC = 'c-wait'
        r.estS = ''
      }
      if (c.unit === c.pay) {
        r.conv = 'misma moneda'
        r.mp = r.monto
      } else if (paid && c.ix && c.ix[r.fc]) {
        r.conv = 'Convertido'
        r.mp = r.monto * c.ix[r.fc]
        r.idx = 'UF ' + self.fx(c.ix[r.fc], 2) + ' · ' + self.fdt(r.fc) + ' · BCCh'
      } else {
        r.conv = 'Falta índice'
        r.mp = null
        r.idx = 'UF del ' + self.fdt(r.fp) + ' aún no publicada'
      }
      const dd = self.dn(r.fp) - self.dn(r.fc)
      r.adjT = dd ? c.aj + ' · +' + dd + ' d' : 'sin ajuste'
    })
    return rows
  }
  condRows(a) {
    const self = this,
      f = this.fam(a)
    const R = function (k, l, code, v, u, st, vig, src, kind) {
      return {
        k: k,
        l: l,
        code: code,
        v: v,
        u: u || '',
        st: st,
        vig: vig || '',
        src: src || '',
        kind: kind || 'fin',
      }
    }
    const since = 'desde ' + a.on
    const ids =
      (a.isin !== '—' ? 'ISIN ' + a.isin + ' · ' : '') +
      'NEMO ' +
      a.nemo +
      (a.dcv && a.dcv !== '—' ? ' · DCV' : '')
    const kindW = {
      bond: 'bond',
      dap: 'bond · depósito',
      fund: 'fund',
      alt: 'alternative',
      dir: 'user_asset',
      cash: 'cash',
      eq: a.id === 4 ? 'fund · ETF' : 'equity',
    }[f]
    const role =
      {
        fund: 'AGF administradora',
        alt: 'gestor (GP)',
        dir: 'emisor (sociedad participada)',
        cash: 'banco depositario',
      }[f] || 'emisor'
    const LST = {
      3: ['XSGO · CLP · CHILE', 'vf'],
      7: ['XSGO · CLP · SQM-B', 'vf'],
      4: ['ARCX · USD · VTI', 'vf'],
      5: ['XSGO · CLP · CFIRENTIV-B', 'vf'],
      1: ['XSGO · CLP · BCU0300128', 'vf'],
      12: ['XSGO · CLP · BTP0450330', 'vf'],
    }[a.id]
    const idn = [
      R(
        'code',
        'Código del activo',
        'market.instrument.code',
        a.nemo,
        'inmutable · UUID ' + a.vid,
        'ap',
        since,
        'maestro varenne',
        'idn',
      ),
      R(
        'kind',
        'Nombre y tipo',
        'name · kind',
        a.name,
        kindW,
        'ap',
        since,
        'maestro varenne',
        'idn',
      ),
      R('iss', 'Emisor y roles', 'issuer_id', a.issuer, role, 'vf', since, a.srcs, 'idn'),
      R(
        'idf',
        'Identificadores',
        'market.identifier',
        ids,
        a.isin === '—' ? 'sin ISIN: no se exige a todo activo' : '',
        'ap',
        since,
        a.dcv && a.dcv !== '—' ? 'DCV · isin.xlsx' : 'maestro varenne',
        'idn',
      ),
      R(
        'lst',
        'Mercados',
        'market.listing',
        LST ? LST[0] : 'Sin listing',
        LST ? 'plaza · moneda de negociación · ticker' : '',
        LST ? 'vf' : 'na',
        since,
        LST ? 'Bloomberg' : '',
        'idn',
      ),
      R(
        'ccy',
        'Moneda de denominación',
        'denomination_currency',
        a.ccy,
        '',
        'ap',
        since,
        a.srcs,
        'idn',
      ),
      R(
        'liq',
        'Moneda de liquidación',
        'settlement_currency',
        a.ccy === 'UF' ? 'CLP' : a.ccy,
        a.ccy === 'UF' ? 'distinta de la denominación' : '',
        'ap',
        since,
        a.srcs,
        'idn',
      ),
      R(
        'rea',
        'Reajustabilidad',
        'reajustability',
        a.ccy === 'UF' ? 'UF · índice BCCh' : 'No reajustable',
        a.ccy === 'UF' ? 'unidad contractual; no es tipo de cambio' : '',
        a.ccy === 'UF' ? 'ap' : 'na',
        a.ccy === 'UF' ? since : '',
        a.ccy === 'UF' ? 'Prospecto p. 3' : '',
        'fin',
      ),
    ]
    if (f === 'fund')
      idn.push(
        a.id === 13
          ? R(
              'ser',
              'Fondo padre y serie',
              'share_class_of',
              'Serie A · fondo padre sin vincular',
              'dos candidatos en el maestro',
              'cf',
              'desde 21 sep 2026',
              'CMF · aporte inicial',
              'idn',
            )
          : R(
              'ser',
              'Fondo padre y serie',
              'share_class_of',
              a.name.split('·')[0].trim() + ' · ' + (a.name.split('·')[1] || '').trim(),
              'serie valorizable separada del fondo',
              'ap',
              since,
              'CMF',
              'idn',
            ),
      )
    const qb = {
      bond:
        a.id === 12
          ? ['Sin informar', 'bloquea el valor: no se asume 1', 'si']
          : ['Por 100', 'precio por cada 100 de nominal', 'ap'],
      dap: ['No aplica', 'se valoriza por devengo', 'na'],
      fund: ['Por cuota', '', 'ap'],
      eq: ['Por unidad', '', 'ap'],
      alt: ['Por cuota', '', 'vf'],
      dir: ['No aplica', 'valor externo', 'na'],
      cash: ['Por unidad', '', 'ap'],
    }[f]
    idn.push(
      R(
        'qb',
        'Base de cotización',
        'quote_denominator',
        qb[0],
        qb[1],
        qb[2],
        qb[2] === 'si' ? '' : since,
        qb[2] === 'si' ? '' : f === 'bond' ? 'Prospecto p. 9' : a.srcs,
        'fin',
      ),
    )
    idn.push(
      R(
        'cls',
        'Clase y subclase',
        'classification',
        a.cls,
        'propia: ' + (a.a.sector || 'sin subclase') + ' · no cambia el método',
        'ap',
        since,
        'maestro varenne',
        'pres',
      ),
    )
    idn.push(
      R(
        'st',
        'Estado y vigencia',
        'status',
        a.est === 'act' ? 'Activa' : 'Vencida',
        a.est === 'act' ? 'el estado no equivale a preparación' : 'historial preservado',
        'ap',
        since,
        'maestro varenne',
        'idn',
      ),
    )
    const G = [{ t: 'Identidad y referencia', s: 'Común a toda ficha · global curada', rows: idn }]
    if (f === 'bond') {
      const c = this.cupCfg(a.id),
        P = a.id === 1 ? 'Prospecto BCCh' : 'Prospecto Tesorería'
      G.push({
        t: 'Cupón',
        s: 'Términos contractuales · versión ' + c.ver,
        rows: [
          R(
            'cup',
            'Tipo de cupón',
            'cupon.tipo',
            c.cup,
            'fijo · cero · flotante',
            'ap',
            'desde ' + this.fdt(c.start),
            P + ' p. 4',
          ),
          R(
            'met',
            'Método del cupón',
            'cupon.metodo',
            c.met,
            'tasa anual ÷ frecuencia',
            'ap',
            'desde ' + this.fdt(c.start),
            P + ' p. 4',
          ),
          R(
            'tasa',
            'Tasa anual',
            'tasaAnual',
            this.fx(c.rate, 2) + ' %',
            'decimal ' + this.fx(c.rate / 100, 4) + ' · base anual declarada',
            'ap',
            'desde ' + this.fdt(c.start),
            P + ' p. 4',
          ),
          R(
            'frec',
            'Frecuencia',
            'frecuenciaMeses',
            c.freq + ' meses',
            'semestral',
            'ap',
            'desde ' + this.fdt(c.start),
            P + ' p. 4',
          ),
          R(
            'dc',
            'Convención de días',
            'convencionDias',
            c.dc,
            'para el interés corrido',
            'ap',
            'desde ' + this.fdt(c.start),
            P + ' p. 5',
          ),
          R(
            'stub',
            'Fin de mes y período irregular',
            'finDeMes · stub',
            'NINGUNO',
            'sin período irregular',
            'ap',
            'desde ' + this.fdt(c.start),
            P + ' p. 5',
          ),
          R(
            'flt',
            'Índice y spread flotante',
            'RateResetTerms',
            'No aplica',
            'cupón fijo',
            'na',
            '',
            '',
          ),
        ],
      })
      G.push({
        t: 'Calendario',
        s: 'Fechas de pago y devengo',
        rows: [
          R(
            'aj',
            'Ajuste del pago',
            'pagos.ajuste',
            c.aj,
            'al siguiente día hábil',
            'ap',
            'desde ' + this.fdt(c.start),
            P + ' p. 5',
          ),
          R(
            'cal',
            'Calendario y desfase',
            'pagos.calendarioId',
            'CL-SANTIAGO · 0 días hábiles',
            'desfase cero declarado',
            'ap',
            'desde ' + this.fdt(c.start),
            P + ' p. 5',
          ),
          R(
            'dev',
            'Fechas de devengo',
            'pagos.fechasDevengo',
            'NO_AJUSTADAS',
            '',
            'ap',
            'desde ' + this.fdt(c.start),
            P + ' p. 5',
          ),
          R(
            'reg',
            'Primer período irregular',
            'first_coupon_date · ICMA',
            'No aplica',
            'primer cupón regular; si fuera irregular se calcula con fracción ICMA',
            'na',
            '',
            '',
          ),
        ],
      })
      G.push({
        t: 'Principal y amortización',
        s: 'El nominal del cliente no está aquí: vive en la posición',
        rows: [
          R(
            'fechas',
            'Emisión y vencimiento',
            'fechaEmision · fechaVencimiento',
            this.fdt(c.start) + ' → ' + this.fdt(c.end),
            '',
            'ap',
            'desde ' + this.fdt(c.start),
            P + ' p. 2',
          ),
          R(
            'face',
            'Principal de emisión',
            'original_face',
            a.id === 1 ? 'Sin informar' : 'CLP 450.000 M',
            a.id === 1 ? 'no bloquea la cuponera' : 'no es la tenencia del cliente',
            a.id === 1 ? 'si' : 'vf',
            a.id === 1 ? '' : 'desde ' + this.fdt(c.start),
            a.id === 1 ? '' : P + ' p. 2',
          ),
          R(
            'fac',
            'Factor y principal vivo',
            'outstanding_factor',
            '1,0000',
            'sin amortizaciones previas',
            'vf',
            'al ' + this.fdt(this.T0()),
            'DCV',
          ),
          R(
            'amo',
            'Amortización',
            'amortizacion.tipo',
            'BULLET',
            '100 % al vencimiento',
            'ap',
            'desde ' + this.fdt(c.start),
            P + ' p. 6',
          ),
        ],
      })
      G.push({
        t: 'Indexación, cotización y opciones',
        s: 'Se muestran sólo si aplican al perfil',
        rows: [
          R(
            'idx',
            'Unidad indexada',
            'conversion.indice',
            a.ccy === 'UF' ? 'UF · BCCh' : 'No aplica',
            a.ccy === 'UF' ? 'conversión simple disponible' : '',
            a.ccy === 'UF' ? 'ap' : 'na',
            a.ccy === 'UF' ? 'desde ' + this.fdt(c.start) : '',
            a.ccy === 'UF' ? P + ' p. 3' : '',
          ),
          R(
            'fv',
            'Fecha del índice',
            'conversion.fechaValor',
            a.ccy === 'UF' ? 'FECHA_PAGO' : 'No aplica',
            a.ccy === 'UF' ? 'exige la UF exacta de esa fecha' : '',
            a.ccy === 'UF' ? 'ap' : 'na',
            a.ccy === 'UF' ? 'desde ' + this.fdt(c.start) : '',
            a.ccy === 'UF' ? P + ' p. 3' : '',
          ),
          R(
            'ixt',
            'Base, rezago, interpolación y floor',
            'IndexationTerms',
            'No soportado',
            'diseño completo; no es la conversión simple',
            'ns',
            '',
            '',
          ),
          R(
            'pyc',
            'Convención de cotización',
            'PriceYieldConventionVersion',
            'Precio limpio · T+2',
            'con la base de cotización de arriba',
            'ap',
            since,
            'Bolsa de Santiago',
          ),
          R(
            'exc',
            'Ex-cupón y derecho',
            'SettlementTerms',
            'No soportado',
            'diseñado; sin soporte en el compilador parcial',
            'ns',
            '',
            '',
          ),
          R(
            'opt',
            'Call, put o conversión',
            'OptionalityTerms',
            'No aplica',
            'sin opcionalidad en el prospecto',
            'na',
            '',
            '',
          ),
          R(
            'sen',
            'Prioridad y garantía',
            'Seniority · garantía',
            'Senior · garantía del Estado',
            'edición no verificada',
            'pe',
            '',
            P + ' p. 7',
          ),
        ],
      })
    } else if (f === 'dap') {
      const c = this.cupCfg(a.id)
      G.push({
        t: 'Contrato',
        s: 'Términos del depósito · versión ' + c.ver,
        rows: [
          R(
            'ctp',
            'Contraparte',
            'counterparty',
            a.issuer,
            'emisor del depósito',
            'ap',
            'desde ' + this.fdt(c.start),
            'Certificado p. 1',
            'idn',
          ),
          R(
            'fechas',
            'Inicio y vencimiento',
            'inicio · vencimiento',
            this.fdt(c.start) + ' → ' + this.fdt(c.end),
            this.dn(c.end) - this.dn(c.start) + ' días',
            'ap',
            'desde ' + this.fdt(c.start),
            'Certificado p. 1',
          ),
          R(
            'pri',
            'Principal',
            'position_face',
            'Por posición',
            'dato privado de cada cuenta · ver Cuponera › Posición',
            'na',
            '',
            '',
          ),
        ],
      })
      G.push({
        t: 'Interés y calendario',
        s: 'Interés contractual y devolución de principal separados',
        rows: [
          R(
            'tasa',
            'Tasa',
            'tasaAnual',
            this.fx(c.rate, 2) + ' %',
            'base explícita: anual',
            'ap',
            'desde ' + this.fdt(c.start),
            'Certificado p. 1',
          ),
          R(
            'dc',
            'Convención de días',
            'convencionDias',
            c.dc,
            'interés simple al vencimiento',
            'ap',
            'desde ' + this.fdt(c.start),
            'Certificado p. 1',
          ),
          R(
            'aj',
            'Ajuste y calendario',
            'pagos.ajuste',
            c.aj + ' · CL-SANTIAGO',
            '',
            'ap',
            'desde ' + this.fdt(c.start),
            'Condiciones generales p. 2',
          ),
          R(
            'ren',
            'Renovación',
            'rollover',
            'No automática',
            '',
            'vf',
            'desde ' + this.fdt(c.start),
            'Certificado p. 1',
          ),
        ],
      })
    } else if (f === 'fund') {
      const FV =
        {
          2: {
            inc: '12 mar 2019',
            ser: 'I',
            sccy: 'CLP',
            mf: '0,45 % anual',
            ter: '0,52 % anual',
            min: 'CLP 5.000.000',
            rd: '1 día hábil',
            rf: 'diaria',
            obj: 'Deuda de corto plazo en CLP',
            geo: 'local',
            bm: 'Sin informar',
            pol: 'capitaliza',
            hed: 'no aplica',
            risk: 'Conservador (texto de la AGF)',
          },
          10: {
            inc: '4 may 2016',
            ser: 'B',
            sccy: 'USD',
            mf: '0,95 % anual',
            ter: '1,08 % anual',
            min: 'USD 5.000',
            rd: null,
            rf: 'diaria',
            obj: 'Deuda corporativa latinoamericana en USD',
            geo: 'internacional',
            bm: 'JPM CEMBI Latam (referencia documental)',
            pol: 'capitaliza',
            hed: 'no_cubierto',
            risk: 'Moderado (texto de la AGF)',
          },
          11: {
            inc: '3 abr 2014',
            ser: 'A',
            sccy: 'CLP',
            mf: '1,60 % anual',
            ter: '1,74 % anual',
            min: 'CLP 50.000',
            rd: '4 días hábiles',
            rf: 'diaria',
            obj: 'Acciones chilenas de baja capitalización',
            geo: 'local',
            bm: 'S&P/CLX IPSA Small Cap',
            pol: 'capitaliza',
            hed: 'no aplica',
            risk: 'Agresivo (texto de la AGF)',
          },
          5: {
            inc: '8 jun 2021',
            ser: 'B',
            sccy: 'CLP',
            mf: null,
            ter: 'Sin informar',
            min: 'Sin informar',
            rd: 'No aplica · no rescatable',
            rf: 'al_vencimiento',
            obj: 'Rentas de oficinas y bodegas',
            geo: 'local',
            bm: 'Sin informar',
            pol: 'reparte',
            hed: 'no aplica',
            risk: 'Sin informar',
          },
          13: {
            inc: '21 sep 2026',
            ser: 'A',
            sccy: null,
            mf: '1,19 % anual',
            ter: 'Sin informar',
            min: 'Sin informar',
            rd: 'No aplica · no rescatable',
            rf: 'al_vencimiento',
            obj: 'Oficinas clase A',
            geo: 'local',
            bm: 'Sin informar',
            pol: 'reparte',
            hed: 'no aplica',
            risk: 'Sin informar',
          },
        }[a.id] || {}
      const src = 'Reglamento interno · CMF',
        d = 'desde ' + (FV.inc || a.on)
      const V = function (k, l, code, v, crit, u) {
        if (v == null)
          return R(
            k,
            l,
            code + (crit ? ' · crítico' : ''),
            'Sin informar',
            crit ? 'bloquea la publicación' : '',
            'si',
            '',
            '',
          )
        const na = /^No aplica/.test(v),
          si = v === 'Sin informar'
        return R(
          k,
          l,
          code + (crit ? ' · crítico' : ''),
          v,
          u || '',
          na ? 'na' : si ? 'si' : 'vf',
          na || si ? '' : d,
          na || si ? '' : src + ' p. ' + (2 + (l.length % 9)),
        )
      }
      G.push({
        t: 'Identidad de la serie',
        s: 'Catálogo de 23 atributos · propuesta CAT',
        rows: [
          V('inc', 'Fecha de inicio', 'inception_date', FV.inc),
          V('sname', 'Serie', 'series_name', FV.ser),
          V('sccy', 'Moneda de la serie', 'series_currency', FV.sccy, true),
          V('sym', 'Nemotécnico', 'symbol', a.nemo),
        ],
      })
      G.push({
        t: 'Costos',
        s: 'Porcentajes en puntos: 1,19 significa 1,19 %',
        rows: [
          V('mf', 'Comisión de administración', 'management_fee', FV.mf, true),
          V('pf', 'Comisión de éxito', 'performance_fee_description', 'No cobra'),
          V('sf', 'Comisión de suscripción', 'subscription_fee', '0,00 % del aporte'),
          V('rf2', 'Comisión de rescate', 'redemption_fee', 'Sin informar'),
          V('ter', 'Gasto total anual · TER', 'total_expense_ratio', FV.ter),
          V('min', 'Inversión mínima', 'minimum_investment', FV.min),
        ],
      })
      G.push({
        t: 'Liquidez',
        s: '«Sin informar» no significa rescate inmediato',
        rows: [
          V('rd', 'Plazo de rescate', 'redemption_days', FV.rd, true),
          V('rfq', 'Frecuencia de rescate', 'redemption_frequency', FV.rf),
          V('rn', 'Aviso previo de rescate', 'redemption_notice_days', 'Sin informar'),
          V(
            'sd',
            'Días de liquidación',
            'settlement_days',
            FV.rd && /^\d/.test(FV.rd) ? FV.rd : 'Sin informar',
          ),
          V('lk', 'Permanencia mínima', 'lockup_months', 'Sin informar'),
        ],
      })
      G.push({
        t: 'Inversión y riesgo',
        s: 'El benchmark es referencia; el riesgo conserva el texto del emisor',
        rows: [
          V('obj', 'Objetivo de inversión', 'investment_objective', FV.obj),
          V('geo', 'Geografía de inversión', 'investment_geography', FV.geo),
          V('bm', 'Índice de referencia', 'benchmark', FV.bm),
          V('pol', 'Política de reparto', 'distribution_policy', FV.pol),
          V('cb', 'Con llamados de capital', 'commitment_based', 'No'),
          V('hed', 'Cobertura cambiaria', 'currency_hedging', FV.hed),
          V('rk', 'Nivel de riesgo declarado', 'risk_level', FV.risk),
        ],
      })
    } else if (f === 'eq') {
      if (a.id === 4)
        G.push({
          t: 'Producto ETF',
          s: 'Sólo con definiciones y evidencia aplicables',
          rows: [
            R(
              'obj',
              'Objetivo',
              'investment_objective',
              'Replicar el mercado accionario de EE. UU.',
              '',
              'pv',
              'desde 12 ene 2026',
              'Prospectus p. 3',
            ),
            R(
              'bm',
              'Índice de referencia',
              'benchmark',
              'CRSP US Total Market',
              '',
              'pv',
              'desde 12 ene 2026',
              'Prospectus p. 3',
            ),
            R(
              'ter',
              'Gasto total anual · TER',
              'total_expense_ratio',
              '0,03 % anual',
              '',
              'pv',
              'desde 12 ene 2026',
              'Factsheet ago 2026 p. 1',
            ),
            R(
              'cmp',
              'Composición',
              'composition',
              'No evaluado',
              'catálogo de ETF por especificar',
              'ne',
              '',
              '',
            ),
          ],
        })
      G.push({
        t: 'Acción y mercado',
        s: 'Cantidad, costo y valor pertenecen a la posición',
        rows: [
          R(
            'tick',
            'Ticker y plaza',
            'market.listing',
            LST ? LST[0] : '—',
            '',
            'vf',
            since,
            'Bloomberg',
            'idn',
          ),
          R(
            'tccy',
            'Moneda de negociación',
            'trading_currency',
            a.ccy,
            '',
            'ap',
            since,
            'Bloomberg',
          ),
          R(
            'ext',
            'Sector, voto, free float, ratio ADR',
            '—',
            'No soportado',
            'ampliación por especificar',
            'ns',
            '',
            '',
          ),
        ],
      })
    } else if (f === 'cash') {
      G.push({
        t: 'Caja',
        s: 'El saldo es de la posición, no del maestro',
        rows: [
          R(
            'cl',
            'Clasificación de caja',
            'classification',
            'Cuenta a la vista',
            '',
            'ap',
            since,
            'Contrato de cuenta p. 1',
          ),
          R(
            'int',
            'Tasa de interés',
            'interest_terms',
            'No aplica',
            'sin contrato de intereses: no se fabrica tasa ni cuponera',
            'na',
            '',
            '',
          ),
          R(
            'blk',
            'Disponible, bloqueado o por liquidar',
            '—',
            'Sin informar',
            'la cartola no lo distingue',
            'si',
            '',
            '',
          ),
        ],
      })
    } else if (f === 'alt') {
      G.push({
        t: 'Vehículo',
        s: 'Perfil: cuenta de capital con NAV del administrador',
        rows: [
          R(
            'gp',
            'Gestor (GP)',
            'party_role',
            'CHL Capital',
            '',
            'vf',
            'desde 3 feb 2026',
            'Contrato de suscripción p. 1',
            'idn',
          ),
          R(
            'vin',
            'Vintage',
            'vintage',
            '2024',
            '',
            'vf',
            'desde 3 feb 2026',
            'Contrato de suscripción p. 2',
          ),
          R(
            'vcc',
            'Moneda del vehículo',
            'currency',
            'CLP',
            '',
            'ap',
            'desde 3 feb 2026',
            'Contrato de suscripción p. 2',
          ),
          R(
            'cmt',
            'Compromiso, llamados y NAV',
            'capital_account',
            'Por inversionista',
            'dato privado · ver Capital y NAV',
            'na',
            '',
            '',
          ),
          R(
            'nvf',
            'Frecuencia del NAV',
            'nav_frequency',
            'Trimestral',
            'llega con rezago',
            'vf',
            'desde 3 feb 2026',
            'Contrato de suscripción p. 9',
          ),
        ],
      })
    } else if (f === 'dir') {
      G.push({
        t: 'Inversión directa',
        s: 'Perfil: valor externo del activo; no cantidad × último precio',
        rows: [
          R(
            'vm',
            'Método de valorización',
            'valuation_method',
            'Múltiplo de EBITDA',
            'tasación independiente',
            'vf',
            'desde 30 jun 2026',
            'Valorización independiente p. 4',
          ),
          R(
            'vfq',
            'Frecuencia',
            'valuation_frequency',
            'Semestral',
            '',
            'vf',
            'desde 3 feb 2026',
            'Pacto de accionistas p. 11',
          ),
          R(
            'pct',
            'Participación',
            'position_share',
            'Por posición',
            'dato privado de la cuenta',
            'na',
            '',
            '',
          ),
        ],
      })
    }
    /* campos del modelo de activos de Pivolt (Assets_1.xlsx) que faltaban en la ficha */
    const PV =
      {
        1: {
          bbg: 'BCU0300128 Govt',
          sub: 'Gubernamental',
          sec: 'Gobierno',
          ind: 'Banco central',
          rat: 'AAA · Fitch',
          mm: 'No',
          trad: 'Sí',
          cmp: 'No',
          rk: '2',
          kn: 'Básico',
          tax: 'Sí · art. 104 LIR',
          sd: '2',
          dq: '2',
          dp: '4',
          da: '0',
        },
        12: {
          bbg: 'BTP0450330 Govt',
          sub: 'Gubernamental',
          sec: 'Gobierno',
          ind: 'Tesorería',
          rat: 'A+ · S&P',
          mm: 'No',
          trad: 'Sí',
          cmp: 'No',
          rk: '2',
          kn: 'Básico',
          tax: 'Sí · art. 104 LIR',
          sd: '2',
          dq: '2',
          dp: '4',
          da: '0',
        },
        8: {
          bbg: null,
          sub: 'Depósito a plazo fijo',
          sec: 'Financiero',
          ind: 'Bancos',
          rat: 'N-1+ · Feller Rate',
          mm: 'Sí',
          trad: 'No',
          cmp: 'No',
          rk: '1',
          kn: 'Básico',
          tax: 'No',
          sd: '0',
          dq: '0',
          dp: '4',
          da: '0',
        },
        16: {
          bbg: null,
          sub: 'Depósito a plazo fijo',
          sec: 'Financiero',
          ind: 'Bancos',
          rat: 'N-1+ · Feller Rate',
          mm: 'Sí',
          trad: 'No',
          cmp: 'No',
          rk: '1',
          kn: 'Básico',
          tax: 'No',
          sd: '0',
          dq: '0',
          dp: '4',
          da: '0',
        },
        3: {
          bbg: 'CHILE CI Equity',
          sub: 'Acción común',
          sec: 'Financiero',
          ind: 'Bancos',
          rat: null,
          mm: 'No',
          trad: 'Sí',
          cmp: 'No',
          rk: '5',
          kn: 'Intermedio',
          tax: 'No',
          sd: '2',
          dq: '0',
          dp: '2',
          da: '0',
        },
        7: {
          bbg: 'SQM/B CI Equity',
          sub: 'Acción preferente',
          sec: 'Materiales',
          ind: 'Químicos',
          rat: null,
          mm: 'No',
          trad: 'Sí',
          cmp: 'No',
          rk: '6',
          kn: 'Intermedio',
          tax: 'No',
          sd: '2',
          dq: '0',
          dp: '2',
          da: '0',
        },
        4: {
          bbg: 'VTI US Equity',
          cusip: '922908769',
          sedol: '2769668',
          sub: 'ETF',
          sec: 'Diversificado',
          ind: 'Renta variable EE. UU.',
          rat: null,
          mm: 'No',
          trad: 'Sí',
          cmp: 'No',
          rk: '5',
          kn: 'Intermedio',
          tax: 'No',
          sd: '1',
          dq: '0',
          dp: '2',
          da: '2',
          cal: 'US-NEW_YORK',
        },
        2: {
          bbg: 'MONRENI CI Equity',
          sub: 'Fondo abierto (rescatable)',
          sec: 'Deuda',
          ind: 'Deuda corto plazo',
          rat: 'AA fm · Feller Rate',
          mm: 'Sí',
          trad: 'No',
          cmp: 'No',
          rk: '2',
          kn: 'Básico',
          tax: 'No',
          sd: '1',
          dq: '4',
          dp: '4',
          da: '0',
        },
        10: {
          bbg: null,
          sub: 'Fondo abierto (rescatable)',
          sec: 'Deuda',
          ind: 'Deuda corporativa',
          rat: null,
          mm: 'No',
          trad: 'No',
          cmp: 'No',
          rk: '3',
          kn: 'Intermedio',
          tax: 'No',
          sd: '3',
          dq: '4',
          dp: '4',
          da: '2',
        },
        11: {
          bbg: null,
          sub: 'Fondo abierto (rescatable)',
          sec: 'Renta variable',
          ind: 'Small cap',
          rat: null,
          mm: 'No',
          trad: 'No',
          cmp: 'No',
          rk: '6',
          kn: 'Intermedio',
          tax: 'No',
          sd: '4',
          dq: '4',
          dp: '4',
          da: '0',
        },
        5: {
          bbg: 'CFIRENTIVB CI Equity',
          sub: 'Fondo cerrado',
          sec: 'Inmobiliario',
          ind: 'Rentas',
          rat: null,
          mm: 'No',
          trad: 'Sí',
          cmp: 'Sí',
          rk: '5',
          kn: 'Avanzado',
          tax: 'No',
          sd: '2',
          dq: '0',
          dp: '4',
          da: '0',
        },
        13: {
          bbg: null,
          sub: 'Fondo cerrado',
          sec: 'Inmobiliario',
          ind: 'Oficinas',
          rat: null,
          mm: 'No',
          trad: 'No',
          cmp: 'Sí',
          rk: null,
          kn: 'Avanzado',
          tax: 'No',
          sd: '2',
          dq: '4',
          dp: '4',
          da: '0',
        },
        6: {
          bbg: null,
          sub: 'Fondo de inversión privado',
          sec: 'Infraestructura',
          ind: 'Energía y transporte',
          rat: null,
          mm: 'No',
          trad: 'No',
          cmp: 'Sí',
          rk: '6',
          kn: 'Avanzado',
          tax: 'No',
          sd: '0',
          dq: '4',
          dp: '4',
          da: '0',
        },
        9: {
          bbg: null,
          sub: 'Participación en sociedad',
          sec: 'Agrícola',
          ind: 'Frutícola',
          rat: null,
          mm: 'No',
          trad: 'No',
          cmp: 'Sí',
          rk: '7',
          kn: 'Avanzado',
          tax: 'No',
          sd: '0',
          dq: '0',
          dp: '0',
          da: '0',
        },
        14: {
          bbg: null,
          sub: 'Cuenta corriente',
          sec: 'Caja',
          ind: 'Caja',
          rat: null,
          mm: 'Sí',
          trad: 'No',
          cmp: 'No',
          rk: '1',
          kn: 'Básico',
          tax: 'No',
          sd: '0',
          dq: '0',
          dp: '0',
          da: '0',
        },
        15: {
          bbg: null,
          sub: 'Cuenta corriente',
          sec: 'Caja',
          ind: 'Caja',
          rat: null,
          mm: 'Sí',
          trad: 'No',
          cmp: 'No',
          rk: '1',
          kn: 'Básico',
          tax: 'No',
          sd: '0',
          dq: '0',
          dp: '0',
          da: '2',
        },
      }[a.id] || {}
    const SRC = 'maestro varenne',
      V2 = function (k, l, code, v, u, kind) {
        if (v == null || v === '') return R(k, l, code, 'Sin informar', u || '', 'si', '', '', kind)
        return R(k, l, code, v, u || '', 'vf', since, SRC, kind)
      }
    G[0].rows.splice(
      4,
      0,
      V2(
        'bbg',
        'Código Bloomberg',
        'bloomberg_ticker',
        PV.bbg === null ? null : PV.bbg,
        'lo usa el VaR',
        'idn',
      ),
      PV.cusip
        ? V2(
            'cusip',
            'CUSIP y SEDOL',
            'cusip · sedol',
            PV.cusip + ' · ' + PV.sedol,
            'valores de EE. UU. y Reino Unido',
            'idn',
          )
        : R(
            'cusip',
            'CUSIP y SEDOL',
            'cusip · sedol',
            'No aplica',
            'solo para valores de EE. UU. y Reino Unido',
            'na',
            '',
            '',
            'idn',
          ),
    )
    G[0].rows.push(
      V2('sub2', 'Subtipo', 'asset_subtype', PV.sub, 'Pivolt AssetSubType', 'pres'),
      V2(
        'sec',
        'Sector e industria',
        'sector · industry',
        PV.sec ? PV.sec + ' · ' + PV.ind : null,
        'los usa el VaR',
        'pres',
      ),
    )
    const qbV =
      f === 'bond' ? (a.id === 12 ? null : '0,01') : f === 'dap' || f === 'dir' ? 'No aplica' : '1'
    G.push({
      t: 'Negociación y liquidación',
      s: 'Reglas de operación del instrumento, no de cada cuenta',
      rows: [
        R('lot', 'Lote mínimo', 'lot_size', '1', '', 'vf', since, SRC),
        R(
          'sd',
          'Días de liquidación',
          'settlement_days',
          f === 'cash' || f === 'dap' || f === 'dir' || f === 'alt' ? 'No aplica' : 'T+' + PV.sd,
          f === 'fund' ? 'para el rescate manda el plazo de rescate' : '',
          f === 'cash' || f === 'dap' || f === 'dir' || f === 'alt' ? 'na' : 'vf',
          since,
          SRC,
        ),
        R(
          'cal',
          'Calendario',
          'calendar_code',
          PV.cal || 'CL-SANTIAGO',
          'feriados para liquidación y pagos',
          'vf',
          since,
          SRC,
        ),
        R(
          'dec',
          'Decimales',
          'quantity · price · amount decimals',
          'cantidad ' + PV.dq + ' · precio ' + PV.dp + ' · monto ' + PV.da,
          '',
          'vf',
          since,
          SRC,
        ),
        R(
          'rnd',
          'Redondeo de cantidad y precio',
          'round_type · price_round_type',
          'Sin redondeo',
          'redondear sólo al mostrar, nunca al calcular',
          'vf',
          since,
          SRC,
        ),
        R(
          'pf',
          'Factor de precio',
          'price_factor',
          qbV == null ? 'Sin informar' : qbV,
          qbV === '0,01'
            ? 'equivale a base de cotización «por 100»'
            : qbV == null
              ? 'sale de la base de cotización, que falta'
              : 'derivado de la base de cotización',
          qbV == null ? 'si' : qbV === 'No aplica' ? 'na' : 'ca',
          qbV == null || qbV === 'No aplica' ? '' : since,
          qbV == null || qbV === 'No aplica' ? '' : 'Calculado de base de cotización',
        ),
      ],
    })
    G.push({
      t: 'Clasificación regulatoria e idoneidad',
      s: 'Para perfilar al cliente y filtrar lo que se le puede ofrecer',
      rows: [
        V2('mm', 'Instrumento de money market', 'money_market', PV.mm),
        V2('trad', 'Negociable', 'tradable', PV.trad),
        V2('regl', 'Regulado', 'regulated', f === 'alt' || f === 'dir' ? 'No' : 'Sí'),
        V2('cmplx', 'Complejo', 'complex', PV.cmp),
        V2(
          'rk',
          'Nivel de riesgo',
          'risk_level',
          PV.rk == null ? null : PV.rk + ' de 7',
          'escala 1 a 7',
        ),
        V2('kn', 'Conocimiento requerido', 'required_knowledge_level', PV.kn),
        V2('tax', 'Exento de impuestos', 'tax_exempt', PV.tax),
        V2('com', 'Exento de comisiones', 'commission_exempt', 'No'),
        V2('fd', 'Fondo feeder', 'feeder', f === 'fund' && a.id === 13 ? 'Sí' : 'No'),
      ],
    })
    if (f === 'fund')
      G.push({
        t: 'Operación del fondo',
        s: 'Campos de fondos del modelo Pivolt',
        rows: [
          V2('mgr', 'Gestor', 'manager', a.issuer, 'misma administradora'),
          a.id === 13
            ? V2('invF', 'Fondo invertido', 'invested_fund', 'Fondo padre por vincular', 'feeder')
            : R('invF', 'Fondo invertido', 'invested_fund', 'No aplica', 'no es feeder', 'na'),
          V2(
            'ip',
            'Precio inicial de la serie',
            'initial_price',
            a.id === 13 ? '1.000,0000 ' + a.ccy : '1.000,0000 ' + a.ccy,
          ),
          V2(
            'pd',
            'Valor cuota de suscripción y rescate',
            'purchase · redemption price day',
            a.id === 5 || a.id === 13
              ? 'No aplica · se transa en bolsa'
              : 'T+0 · T+' + (a.id === 2 ? '1' : '0'),
          ),
          V2(
            'mt',
            'Monto mínimo de negociación',
            'min_trading_amount',
            a.id === 2 ? 'CLP 5.000.000' : null,
          ),
          V2(
            'cl',
            'Cerrado',
            'closed_all · closed_to_new',
            a.id === 5 || a.id === 13
              ? 'Cerrado a rescates · abierto a compras en bolsa'
              : 'Abierto',
          ),
          V2('fof', 'Fondo de fondos', 'funds_of_funds', 'No'),
          V2('srri', 'SRRI', 'srri', PV.rk == null ? null : PV.rk, 'indicador europeo 1 a 7'),
          V2('ucits', 'UCITS', 'ucits', 'No'),
          V2('recv', 'Fondo de cuentas por cobrar', 'receivables_fund', 'No'),
          V2('trk', 'Registra partícipes', 'tracks_shareholders', 'Sí'),
          V2(
            'upp',
            'Valoriza con el precio de su cartera',
            'use_price_from_portfolio',
            'No',
            'usa el valor cuota publicado',
          ),
          V2('rat', 'Clasificación de riesgo', 'rating_grade', PV.rat),
        ],
      })
    if (f === 'bond' || f === 'dap')
      G.push({
        t: 'Devengo y opciones avanzadas',
        s: 'Campos de renta fija del modelo Pivolt',
        rows: [
          R(
            'comp',
            'Capitalización',
            'compounding_method',
            f === 'dap' ? 'Lineal (interés simple)' : 'Lineal',
            'lo usa el VaR',
            'vf',
            since,
            SRC,
          ),
          R(
            'fcpn',
            'Fecha del primer cupón',
            'first_coupon_date',
            f === 'dap' ? 'No aplica' : 'Regular',
            'sin período irregular',
            f === 'dap' ? 'na' : 'vf',
            since,
            SRC,
          ),
          R(
            'sch',
            'Cuponera',
            'create_schedule',
            'Generada con los términos',
            'compilador parcial',
            'ca',
            since,
            'motor calendario-flujos',
          ),
          R(
            'accr',
            'Devengo',
            'start_accrual_on_trade_date · accrual_in_settlement',
            'Desde la fecha de liquidación hasta la de liquidación',
            '',
            'vf',
            since,
            SRC,
          ),
          R('pb', 'Base del principal', 'principal_base', 'Vigente (factor)', '', 'vf', since, SRC),
          R(
            'sup',
            'Supresiones',
            'suppress interest · event · principal',
            'Ninguna',
            'devengo, pago de eventos y de principal activos',
            'vf',
            since,
            SRC,
          ),
          R(
            'csd',
            'Días de liquidación de cupones',
            'settlement_day_coupons',
            '0',
            '',
            'vf',
            since,
            SRC,
          ),
          R(
            'mtm',
            'Valorización a mercado',
            'mtm_type',
            f === 'dap' ? 'Devengo' : 'Precio observado',
            '',
            'vf',
            since,
            SRC,
          ),
          V2('rat', 'Clasificación de riesgo', 'rating_grade', PV.rat),
          R(
            'loan',
            'Préstamo e incumplimiento',
            'loan · default_date',
            'No · sin incumplimiento',
            '',
            'vf',
            since,
            SRC,
          ),
          R('ic', 'Comisión sobre intereses', 'interest_commission_rate', 'No aplica', '', 'na'),
          R(
            'fix',
            'Tipo de valor FIX',
            'fix_security_type',
            f === 'dap' ? 'CD' : 'TBOND',
            '',
            'vf',
            since,
            SRC,
          ),
          R(
            'flt',
            'Reajuste, espera, fecha base, rezago, cap y floor',
            'reset · waiting · idx base · lookup · cap · floor',
            'No aplica',
            'solo tasa flotante',
            'na',
          ),
          R(
            'lst',
            'Precio sucio, duration y TIR',
            'dirty price · duration · YTM list',
            'No se capturan',
            'son series de mercado o del motor (ver Valor)',
            'na',
          ),
          R('nt', 'Nota', 'note', 'Sin informar', '', 'si'),
        ],
      })
    if (f === 'eq')
      G.push({
        t: 'Dividendos',
        s: 'Datos de mercado: no se capturan en el maestro',
        rows: [
          R(
            'dy',
            'Dividend yield y dividendo por acción',
            'dividend_yield · dividend_per_share',
            'En Precios y eventos corporativos',
            'se calculan con los eventos confirmados',
            'na',
          ),
        ],
      })
    return G
  }
  cfStub() {
    const no = function () {}
    return {
      tabs: [],
      isCond: false,
      isCup: false,
      isComp: false,
      isCap: false,
      isVal: false,
      imp: '',
      impCls: '',
      consult: '',
      rd: [],
      groups: [],
      pur: [],
      chgOpen: false,
      cup: { rows: [], tot: [] },
      val: { rows: [] },
      comp: { rows: [] },
      cap: { rows: [] },
      vers: [],
      vw: [],
      hidden: '',
      hasHidden: false,
      ch: {},
      chgFields: [],
    }
  }
  cfVals(sa, all) {
    const self = this,
      s = this.state
    const out = this.cfStub()
    const PUR = [
      ['i', 'Identidad'],
      ['t', 'Términos'],
      ['f', 'Flujos'],
      ['p', 'Publicar'],
    ]
    if (all)
      out.pur = PUR.map(function (k) {
        return {
          l: k[1],
          n: all.filter(function (a) {
            return a.est === 'act' && self.imp(a, k[0])
          }).length,
          on: String(s.pur === k[0]),
          pick: function () {
            self.setState({ pur: s.pur === k[0] ? '' : k[0], filter: 'all' })
          },
        }
      })
    if (!sa) return out
    const f = this.fam(sa),
      r = this.rdy(sa),
      S = this.RDS(),
      MAN = this.state.man || []
    const tabsDef = [
      ['res', 'Resumen'],
      ['cond', 'Condiciones'],
    ]
      .concat(
        f === 'bond' || f === 'dap'
          ? [['cup', 'Cuponera']]
          : f === 'fund'
            ? [['comp', 'Composición']]
            : f === 'alt'
              ? [['cap', 'Capital y NAV']]
              : [],
      )
      .concat([
        ['val', 'Valor'],
        ['at', 'Atributos'],
        ['doc', 'Documentos e historial'],
      ])
    out.tabs = tabsDef.map(function (t) {
      return {
        l: t[1],
        on: String(s.dtab === t[0]),
        pick: function () {
          self.setState({ dtab: t[0], chg: null })
        },
      }
    })
    out.isCond = s.dtab === 'cond'
    out.isCup = s.dtab === 'cup'
    out.isComp = s.dtab === 'comp'
    out.isCap = s.dtab === 'cap'
    out.isVal = s.dtab === 'val'
    const first = this.RDK().filter(function (k) {
      return r[k[0]][0] === 'miss' || r[k[0]][0] === 'conf'
    })[0]
    out.imp = first
      ? 'Impide «' +
        first[2].toLowerCase() +
        '»: ' +
        r[first[0]][1] +
        '.' +
        (r.next
          ? ' Siguiente acción: ' + r.next.charAt(0).toLowerCase() + r.next.slice(1) + '.'
          : '')
      : r.f[0] === 'pre'
        ? 'Sin impedimentos. Los flujos son preliminares: el motor aún no está verificado.'
        : 'Sin impedimentos para los propósitos que aplican.'
    out.impCls = first ? 'imp' : 'ok'
    out.consult =
      'Consultado al ' +
      this.fdt(this.T0()) +
      ' · los términos, observaciones y versiones son los vigentes a esa fecha'
    out.rd = this.RDK().map(function (k) {
      const v = r[k[0]],
        st = S[v[0]]
      return { l: k[2], st: st[0], c: st[1], d: v[1] }
    })
    /* condiciones */
    const cvw = s.cvw || 'int'
    out.vw = [
      ['int', 'Vista interna'],
      ['cli', 'Vista cliente'],
    ].map(function (v) {
      return {
        l: v[1],
        on: String(cvw === v[0]),
        pick: function () {
          self.setState({ cvw: v[0] })
        },
      }
    })
    const ST = {
      ap: ['Aprobado', 'c-ok'],
      vf: ['Verificado', 'c-ok'],
      pv: ['Provisional', 'c-wait'],
      si: ['Sin informar', 'c-resp'],
      na: ['No aplica', ''],
      pe: ['Pendiente de verificar', 'c-stale'],
      cf: ['En conflicto', 'c-err'],
      ns: ['No soportado', 'c-pend'],
      ne: ['No evaluado', 'c-pend'],
      ca: ['Calculado', 'c-proc'],
    }
    let hidden = 0
    out.groups = this.condRows(sa)
      .map(function (g) {
        const rows = g.rows
          .filter(function (x) {
            if (cvw === 'cli' && (x.st === 'pv' || x.st === 'pe')) {
              hidden++
              return false
            }
            return true
          })
          .map(function (x) {
            const pend = MAN.filter(function (m) {
              return m.kind === 'chg' && m.nemo === sa.nemo && m.k === x.k
            })
            const pp = pend.filter(function (m) {
                return m.st === 'p'
              })[0],
              ok = pend.filter(function (m) {
                return m.st === 'v'
              })[0]
            let v = x.v,
              u = x.u,
              st = ST[x.st],
              vig = x.vig,
              src = x.src
            if (ok) {
              v = ok.nue
              u = 'antes: ' + ok.ant
              st = ['Aprobado', 'c-ok']
              vig = 'desde ' + self.fdt(ok.vig)
              src = ok.ev + ' · ' + ok.id
            }
            if (pp && cvw === 'int') {
              st = ['Cambio por aprobar', 'c-stale']
              u = 'propuesto: ' + pp.nue + ' · ' + pp.id
            }
            const can = cvw === 'int' && !pp && ['ns', 'na'].indexOf(x.st) < 0 && x.k !== 'code'
            return {
              l: x.l,
              code: x.code,
              v: v,
              u: u,
              st: st[0],
              c: st[1],
              vig: vig || '—',
              src: src || '—',
              canChg: can,
              sel: String(!!(s.chg && s.chg.k === x.k)),
              chg: function () {
                self.setState({
                  chg: {
                    k: x.k,
                    l: x.l,
                    ant: v,
                    kind: x.kind,
                    nue: '',
                    vig: '2026-09-23',
                    ev: '',
                    mot: '',
                  },
                })
              },
            }
          })
        return { t: g.t, s: g.s, rows: rows, has: rows.length > 0 }
      })
      .filter(function (g) {
        return g.has
      })
    out.hidden =
      hidden +
      ' ' +
      this.pl(
        hidden,
        'atributo provisional o pendiente queda oculto',
        'atributos provisionales o pendientes quedan ocultos',
      ) +
      ' en la vista cliente; no se filtran a la proyección publicada.'
    out.hasHidden = cvw === 'cli' && hidden > 0
    out.condSub =
      'Cada atributo con su valor, estado, vigencia y fuente. «Sin informar», «No aplica», «Pendiente de verificar», «En conflicto» y «No soportado» significan cosas distintas.'
    /* propuesta de cambio */
    const ch = s.chg
    out.chgOpen = !!ch
    if (ch) {
      const KW = {
        fin: [
          'Cambia el comportamiento financiero',
          'Al aprobarse, el servidor recalcula la cuponera y el valor de ' +
            sa.inPort +
            ' ' +
            this.pl(sa.inPort, 'cartera', 'carteras') +
            '. La versión anterior queda en el historial.',
        ],
        idn: [
          'Cambia la identidad',
          'Cambia cómo se reconoce el activo en cartolas y equivalencias. Requiere revisión de otra persona.',
        ],
        pres: [
          'Sólo presentación',
          'No cambia cálculos ni flujos; cambia cómo se agrupa en reportes.',
        ],
      }[ch.kind || 'fin']
      const setC = function (k) {
        return function (e) {
          const o = Object.assign({}, self.state.chg)
          o[k] = e.target.value
          self.setState({ chg: o })
        }
      }
      const role = this.state.maRole || 'asis',
        ME = role === 'head' ? 'Head del BPO' : 'Analista 03'
      const ok = String(ch.nue || '').trim() && String(ch.ev || '').trim() && ch.vig
      out.ch = {
        l: ch.l,
        ant: ch.ant,
        kind: KW[0],
        imp: KW[1],
        nue: ch.nue,
        vig: ch.vig,
        ev: ch.ev,
        mot: ch.mot,
        onNue: setC('nue'),
        onVig: setC('vig'),
        onEv: setC('ev'),
        onMot: setC('mot'),
        off: !ok,
        foot: ok
          ? 'Queda «Por aprobar»: lo aprueba otra persona y recién entonces cambia la ficha.'
          : 'Falta: ' +
            [
              !String(ch.nue || '').trim() ? 'valor propuesto' : '',
              !String(ch.ev || '').trim() ? 'evidencia' : '',
              !ch.vig ? 'vigencia' : '',
            ]
              .filter(Boolean)
              .join(', ') +
            '.',
        cancel: function () {
          self.setState({ chg: null })
        },
        send: function () {
          if (!ok) return
          const M = self.state.man || []
          const n =
            M.filter(function (m) {
              return m.kind === 'chg'
            }).length + 1
          const id = 'C-M' + String(n).padStart(2, '0')
          const d = new Date(),
            at =
              String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
          const m = {
            id: id,
            kind: 'chg',
            st: 'p',
            name: sa.name,
            nemo: sa.nemo,
            k: ch.k,
            campo: ch.l,
            ant: ch.ant,
            nue: ch.nue,
            vig: ch.vig,
            ev: ch.ev,
            mot: ch.mot,
            ckind: KW[0],
            impact: KW[1],
            maker: ME,
            at: at,
            tipo: 'Cambio de condición',
            cls: KW[0],
            ccy: '',
            issuer: sa.issuer,
            src: 'vigente desde ' + self.fdt(ch.vig),
            freq: '',
            hist: [
              [
                ME +
                  ' propuso cambiar «' +
                  ch.l +
                  '»: ' +
                  ch.ant +
                  ' → ' +
                  ch.nue +
                  ' · evidencia: ' +
                  ch.ev,
                at,
              ],
              ['Queda por aprobar por otra persona (cuatro ojos)', at],
            ],
          }
          const nm = [m].concat(M)
          try {
            window.localStorage.setItem('vk-ac-man', JSON.stringify(nm))
          } catch (e) {}
          self.setState({ man: nm, chg: null })
          self.flash(id + ' propuesto · «' + ch.l + '» queda por aprobar en Altas y cambios')
        },
      }
    }
    /* cuponera */
    const c = this.cupCfg(sa.id)
    if (c) {
      const ctx = s.cctx || 'ctr',
        hz = s.chz || 'vto',
        ty = s.cty || 'all',
        nom = ctx === 'pos' ? c.pos.nom : c.base,
        T = this.T0()
      let rows = this.sched(c, nom)
      const lim = { '30': 30, '90': 90, '365': 365 }[hz]
      rows = rows.filter(function (x) {
        if (ty === 'int' && x.tipo !== 'Cupón' && x.tipo !== 'Interés de depósito') return false
        if (ty === 'pri' && x.tipo !== 'Amortización' && x.tipo !== 'Principal') return false
        if (hz === 'all') return true
        if (x.fp <= T) return x.est !== 'Cobrado'
        return lim ? self.dn(x.fp) - self.dn(T) <= lim : true
      })
      const units = {},
        pays = {}
      let nConv = 0,
        nPend = 0
      rows.forEach(function (x) {
        units[c.unit] = (units[c.unit] || 0) + x.monto
        if (x.mp != null) {
          pays[c.pay] = (pays[c.pay] || 0) + x.mp
          nConv++
        } else nPend++
      })
      const tot = [
        {
          l: 'Monto contractual',
          v: this.amt(units[c.unit] || 0, c.unit),
          s: rows.length + ' ' + this.pl(rows.length, 'flujo', 'flujos') + ' en este horizonte',
        },
      ]
      if (c.unit !== c.pay)
        tot.push({
          l: 'Monto conocido en ' + c.pay,
          v: nConv ? this.amt(pays[c.pay], c.pay) : 'Pendiente de índice',
          s:
            nConv +
            ' de ' +
            rows.length +
            ' convertidos · ' +
            nPend +
            ' esperan la UF de su fecha de pago; no es el total de cobros',
        })
      else
        tot.push({
          l: 'Monto en moneda de pago',
          v: this.amt(pays[c.pay] || 0, c.pay),
          s: 'misma moneda: no requiere conversión',
        })
      const ctxS =
        ctx === 'pos'
          ? 'Posición de la cuenta · ' +
            c.pos.l +
            ' · nominal ' +
            this.amt(c.pos.nom, c.unit) +
            ' al ' +
            this.fdt(T)
          : 'Por nominal contractual · base ' + this.amt(c.base, c.unit)
      out.cup = {
        kv: [
          ['Instrumento', sa.nemo + ' · ' + sa.issuer],
          ['Fecha de consulta', this.fdt(T)],
          ['Versión de términos', c.ver],
          ['Contexto', ctxS],
          ['Motor', 'calendario-flujos · compilador parcial'],
          ['Verificación', 'Preliminar'],
        ].map(function (k) {
          return { k: k[0], v: k[1] }
        }),
        ctx: [
          ['ctr', 'Por nominal contractual'],
          ['pos', 'Posición: ' + c.pos.l.split(' · ')[0]],
        ].map(function (o) {
          return {
            l: o[1],
            on: String(ctx === o[0]),
            pick: function () {
              self.setState({ cctx: o[0] })
            },
          }
        }),
        hz: [
          ['30', '30 d'],
          ['90', '90 d'],
          ['365', '365 d'],
          ['vto', 'Hasta vencimiento'],
          ['all', 'Con historial'],
        ].map(function (o) {
          return {
            l: o[1],
            on: String(hz === o[0]),
            pick: function () {
              self.setState({ chz: o[0] })
            },
          }
        }),
        ty: [
          ['all', 'Todos'],
          ['int', c.kind === 'dap' ? 'Interés' : 'Cupones'],
          ['pri', 'Principal'],
        ].map(function (o) {
          return {
            l: o[1],
            on: String(ty === o[0]),
            pick: function () {
              self.setState({ cty: o[0] })
            },
          }
        }),
        rows: rows.map(function (x) {
          return {
            per: x.tipo === 'Amortización' || x.tipo === 'Principal' ? '—' : String(x.per),
            tipo: x.tipo,
            tCls: x.tipo === 'Cupón' || x.tipo === 'Interés de depósito' ? '' : 'pri',
            dev: x.ini ? self.fdt(x.ini) + ' →' : '—',
            dev2: x.ini ? self.fdt(x.fin) : '',
            fc: self.fdt(x.fc),
            fp: self.fdt(x.fp),
            adj: x.adjT,
            saldo: self.amt(x.saldo, c.unit),
            frac: x.frac,
            monto: self.amt(x.monto, c.unit),
            form:
              x.form +
              (x.frac !== '—' && x.form.indexOf(x.frac) < 0 ? ' · fracción ' + x.frac : ''),
            mp: x.mp == null ? 'Pendiente de índice' : self.amt(x.mp, c.pay),
            mpCls: x.mp == null ? 'pend' : '',
            conv: x.conv,
            idx: x.idx || '',
            est: x.est,
            estC: x.estC,
            estS: x.estS,
          }
        }),
        empty: rows.length === 0,
        tot: tot,
        isUF: c.unit !== c.pay,
        posNote:
          ctx === 'pos'
            ? 'El nominal es de la cuenta a la fecha de consulta. Un derecho histórico usa la cantidad elegible a la fecha de corte del evento, no la tenencia actual.'
            : 'Base nominal declarada del instrumento. Para ver lo que corresponde a una cuenta, cambia a «Posición».',
      }
    }
    /* valor por componentes */
    const p0 = sa.ports[0] || ['—', '—', '0', 0],
      qn =
        parseFloat(
          String(p0[2])
            .replace(/\./g, '')
            .replace(',', '.')
            .replace(/[^\d.]/g, ''),
        ) || 0
    const V = function (l, v, o, src, note, cls) {
      return { l: l, v: v, o: o, src: src, note: note || '', cls: cls || '' }
    }
    let vr = [],
      seq = '',
      ctxV =
        'Posición de ' + p0[0] + (p0[1] !== '—' ? ' · ' + p0[1] : '') + ' al ' + this.fdt(this.T0())
    if (sa.id === 1) {
      const nomv = 30000,
        cl = 101.42,
        d = this.dn(this.T0()) - this.dn('2026-07-01'),
        ac = (nomv * 0.03 * d) / 365,
        vc = (nomv * cl) / 100,
        ufv = 38588.44
      vr = [
        V(
          'Precio limpio',
          this.fx(cl, 2) + ' por 100',
          'Observado',
          'Bloomberg · fecha económica 21 sep · recibido 22 sep 07:12',
        ),
        V(
          'Valor limpio',
          this.amt(vc, 'UF'),
          'Calculado',
          'nominal UF 30.000 × 101,42 / 100 · factor 1,0000 aplicado una vez',
        ),
        V(
          'Interés corrido',
          this.amt(ac, 'UF'),
          'Calculado',
          'ACT/365 · ' + d + ' días desde el 1 jul 2026',
          'puede ser negativo en ex-cupón; nunca se fuerza a cero',
        ),
        V(
          'Precio sucio',
          this.fx(cl + (ac / nomv) * 100, 4) + ' por 100',
          'Calculado',
          'limpio + corrido en la misma base',
        ),
        V('Valor sucio', this.amt(vc + ac, 'UF'), 'Calculado', 'el devengo se suma una sola vez'),
        V(
          'Unidad indexada → moneda de pago',
          this.amt((vc + ac) * ufv, 'CLP'),
          'Calculado',
          'UF ' + this.fx(ufv, 2) + ' del 22 sep · BCCh',
          'índice, no tipo de cambio',
        ),
        V('Moneda de pago → moneda base', 'No aplica', '—', 'la moneda de pago ya es CLP'),
        V(
          'Valor declarado por el custodio',
          this.amt(1181.4e6, 'CLP'),
          'Fuente',
          'cartola Credicorp · 21 sep',
          'dato de fuente, no del motor',
        ),
        V(
          'Diferencia contra custodio',
          this.amt((vc + ac) * ufv - 1181.4e6, 'CLP'),
          'Calculado',
          'comparación normalizada en valor sucio',
        ),
        V(
          'TIR / YTM',
          '2,10 %',
          'Observado',
          'YTM observado en Bloomberg; no calculado por varenne',
        ),
        V(
          'Duration, DV01, convexidad',
          'No evaluado',
          '—',
          'sin método homologado en este corte',
          'no se muestra 0',
          'ne',
        ),
      ]
      seq = 'precio limpio → valor limpio → + interés corrido una vez → valor sucio → UF a CLP'
    } else if (sa.id === 12) {
      const nomv = 1000000000,
        d = this.dn(this.T0()) - this.dn('2026-09-01'),
        ac = (nomv * 0.045 * d) / 360
      const qbOk = MAN.some(function (m) {
        return m.kind === 'chg' && m.st === 'v' && m.nemo === sa.nemo && m.k === 'qb'
      })
      if (qbOk) {
        const vl = (nomv * 101.1) / 100
        vr = [
          V('Precio limpio', '101,10 por 100', 'Observado', 'Bloomberg · fecha económica 21 sep'),
          V(
            'Valor limpio',
            this.amt(vl, 'CLP'),
            'Calculado',
            'nominal CLP 1.000 M × 101,10 / 100 · base declarada por cambio aprobado',
          ),
          V(
            'Interés corrido',
            this.amt(ac, 'CLP'),
            'Calculado',
            'ACT/360 · ' + d + ' días desde el 1 sep 2026',
          ),
          V(
            'Valor sucio',
            this.amt(vl + ac, 'CLP'),
            'Calculado',
            'el devengo se suma una sola vez',
          ),
          V(
            'Valor declarado por el custodio',
            this.amt(1031.4e6, 'CLP'),
            'Fuente',
            'cartola Credicorp · 21 sep',
          ),
          V(
            'Diferencia contra custodio',
            this.amt(vl + ac - 1031.4e6, 'CLP'),
            'Calculado',
            'comparación en valor sucio · el cupón del 1 sep sigue sin evento confirmado',
          ),
          V(
            'TIR / YTM',
            '5,10 %',
            'Observado',
            'YTM observado en Bloomberg; no calculado por varenne',
          ),
          V(
            'Duration, DV01, convexidad',
            'No evaluado',
            '—',
            'sin método homologado en este corte',
            'no se muestra 0',
            'ne',
          ),
        ]
        seq = 'precio limpio → valor limpio → + interés corrido una vez → valor sucio'
      } else
        vr = [
          V(
            'Precio limpio',
            '101,10',
            'Observado',
            'Bloomberg · fecha económica 21 sep',
            'sin base declarada no se sabe si es por 1, por 100 o por 1.000',
            'blk',
          ),
          V(
            'Valor limpio',
            'Bloqueado',
            '—',
            'Falta declarar si el precio es por unidad, por 100 o por 1.000',
            'QUOTE_BASIS_UNKNOWN · no se asume 1',
            'blk',
          ),
          V(
            'Interés corrido',
            this.amt(ac, 'CLP'),
            'Calculado',
            'ACT/360 · ' + d + ' días desde el 1 sep 2026',
          ),
          V('Valor sucio', 'Bloqueado', '—', 'depende del valor limpio', '', 'blk'),
          V(
            'Valor declarado por el custodio',
            this.amt(1031.4e6, 'CLP'),
            'Fuente',
            'cartola Credicorp · 21 sep',
          ),
          V(
            'Diferencia contra custodio',
            'No comparable',
            '—',
            'falta normalizar la base de cotización',
            '',
            'ne',
          ),
          V(
            'TIR / YTM',
            '5,10 %',
            'Observado',
            'YTM observado en Bloomberg; no calculado por varenne',
          ),
          V(
            'Duration, DV01, convexidad',
            'No evaluado',
            '—',
            'sin método homologado en este corte',
            'no se muestra 0',
            'ne',
          ),
        ]
      if (!qbOk)
        seq =
          'precio limpio → valor limpio (bloqueado: base de cotización) → interés corrido → valor sucio'
    } else if (f === 'dap') {
      const c2 = this.cupCfg(sa.id),
        nomv = c2.pos.nom,
        end = this.T0() < c2.end ? this.T0() : c2.end,
        d = this.dn(end) - this.dn(c2.start),
        ac = (((nomv * c2.rate) / 100) * d) / 360
      ctxV = 'Posición de ' + c2.pos.l + ' al ' + this.fdt(this.T0())
      vr = [
        V(
          'Principal',
          this.amt(nomv, 'CLP'),
          'Fuente',
          'certificado de depósito · dato de la posición',
        ),
        V(
          'Interés devengado',
          this.amt(ac, 'CLP'),
          'Calculado',
          'ACT/360 · ' + d + ' días · interés simple',
        ),
        V(
          'Valor a la fecha',
          sa.id === 16 ? 'Liquidado el 1 sep' : this.amt(nomv + ac, 'CLP'),
          'Calculado',
          sa.id === 16
            ? 'evento MOV-26-0901-210 vinculado a caja'
            : 'principal + interés devengado',
        ),
        V(
          'Valor declarado por el custodio',
          sa.id === 16 ? '—' : this.amt(1509.5e6, 'CLP'),
          'Fuente',
          'cartola BTG · 21 sep',
        ),
        V('Precio de mercado', 'No aplica', '—', 'el depósito no cotiza'),
      ]
      seq = 'principal → + interés devengado → valor a la fecha'
    } else if (f === 'fund' || f === 'eq' || f === 'cash') {
      const usd = sa.ccy === 'USD',
        px = parseFloat(String(sa.price).replace(/\./g, '').replace(',', '.')) || 0,
        vl = qn * px
      const lbl =
        f === 'fund' ? 'Valor cuota (NAV)' : f === 'cash' ? 'Saldo por unidad' : 'Precio de cierre'
      vr = [
        V(
          lbl,
          sa.ps === 'pend' ? 'Sin observación' : sa.price + ' ' + sa.ccy,
          sa.ps === 'pend' ? '—' : 'Observado',
          sa.ps === 'pend'
            ? 'la CMF aún no publica el primer valor cuota'
            : sa.src + ' · fecha económica ' + sa.pdate + (sa.ps === 'stale' ? ' · desfasado' : ''),
          sa.ps === 'pend' ? 'no se reemplaza por fixtures ni por el costo' : '',
          sa.ps === 'pend' ? 'ne' : '',
        ),
      ]
      if (sa.id === 5)
        vr.push(
          V(
            'Precio de bolsa',
            '1.270,40 CLP',
            'Observado',
            'Bolsa de Santiago · 18 sep',
            'dos observaciones legítimas: la política «CMF › custodio» decide cuál se usa',
          ),
        )
      vr.push(
        V(
          f === 'cash' ? 'Saldo' : f === 'fund' ? 'Cuotas' : 'Cantidad',
          p0[2],
          'Posición',
          p0[0] + ' · dato privado de la cuenta',
        ),
      )
      if (sa.ps !== 'pend' && f !== 'cash')
        vr.push(
          V(
            'Valor en moneda de la serie',
            this.amt(vl, sa.ccy),
            'Calculado',
            (f === 'fund' ? 'cuotas' : 'cantidad') + ' × ' + lbl.toLowerCase(),
          ),
        )
      if (usd)
        vr.push(
          V(
            'Moneda de pago → moneda base',
            this.amt(vl * 934.18, 'CLP'),
            'Calculado',
            'USD/CLP 934,18 · 21 sep · BCCh',
          ),
        )
      vr.push(
        V(
          'Valor declarado por el custodio',
          this.amt(p0[3] * 1e6, 'CLP'),
          'Fuente',
          'cartola del custodio · 21 sep',
        ),
      )
      vr.push(
        V(
          'TIR, duration',
          f === 'fund' ? 'No aplica' : 'No aplica',
          '—',
          f === 'fund'
            ? 'el yield de un fondo no se suma ni se promedia como un importe'
            : 'no aplica a este perfil',
        ),
      )
      seq =
        f === 'cash'
          ? 'saldo de la cartola → moneda base'
          : lbl.toLowerCase() +
            ' × ' +
            (f === 'fund' ? 'cuotas' : 'cantidad') +
            (usd ? ' → USD a CLP' : '')
    } else if (f === 'alt') {
      vr = [
        V(
          'NAV reportado',
          this.amt(1203.6e6, 'CLP'),
          'Fuente',
          'administrador · al 30 jun 2026 · recibido 14 ago 2026',
          'neto de fees y carry según el reporte',
        ),
        V(
          'Puente de NAV',
          'No activado',
          '—',
          'estimación opcional con actividad confirmada',
          'no sustituye al NAV del gestor',
          'ne',
        ),
        V(
          'Valor estimado por inversionista',
          'No evaluado',
          '—',
          'requiere método, política y revisión',
          '',
          'ne',
        ),
        V('Carry', 'Neteado en NAV', 'Fuente', 'reporte trimestral', 'no se vuelve a descontar'),
      ]
      seq =
        'NAV reportado (30 jun) → puente opcional con actividad confirmada → valor del inversionista'
    } else if (f === 'dir') {
      vr = [
        V(
          'Valor externo del activo',
          this.amt(640e6, 'CLP'),
          'Fuente',
          'valorización independiente · 30 jun 2026',
          'no es cantidad × último precio',
        ),
        V('Método', 'Múltiplo de EBITDA', 'Fuente', 'informe p. 4'),
        V('Próxima valorización', 'dic 2026', '—', 'semestral'),
      ]
      seq = 'valor externo de la tasación → participación de la cuenta'
    }
    out.val = { ctx: ctxV, rows: vr, seq: seq, ex: sa.id === 1 || sa.id === 12 }
    /* composición */
    if (f === 'fund') {
      const has = sa.id === 2
      out.comp = {
        has: has,
        none: !has,
        noneTxt:
          sa.id === 13
            ? 'Sin composición: el fondo es nuevo y aún no publica cartera.'
            : 'Sin composición cargada para esta serie: no hay documento con fecha de corte. No se rellena con ejemplos.',
        kv: [
          ['Fecha de corte', '31 ago 2026'],
          ['Documento', 'Factsheet ago 2026 · AGF · p. 2'],
          ['Calidad', 'Verificado'],
          ['Cobertura', 'Principales posiciones'],
        ].map(function (k) {
          return { k: k[0], v: k[1] }
        }),
        cov: 62,
        covT: '62 % divulgado · 38 % no divulgado',
        rows: [
          [
            'Bono BTP-0450-03-30',
            'BTP0450330',
            'Bono',
            '14,2 %',
            'CLP',
            'Deuda soberana',
            'Chile',
            'Vinculado al maestro',
          ],
          [
            'Depósitos Banco Estado',
            'DPF varios',
            'Depósito',
            '12,8 %',
            'CLP',
            'Caja y equivalentes',
            'Chile',
            'Vinculado al maestro',
          ],
          [
            'Bonos Banco de Chile serie AG',
            'BCHI-AG',
            'Bono',
            '10,1 %',
            'CLP',
            'Financiero',
            'Chile',
            'Sin resolver',
          ],
          [
            'Pagarés Tesorería',
            'PDBC',
            'Pagaré',
            '9,6 %',
            'CLP',
            'Deuda soberana',
            'Chile',
            'Sin resolver',
          ],
          [
            'Bonos Santander serie T',
            'BSTD-T',
            'Bono',
            '8,4 %',
            'CLP',
            'Financiero',
            'Chile',
            'Sin resolver',
          ],
          [
            'Efectos de comercio Falabella',
            'EC-FAL',
            'Efecto de comercio',
            '6,9 %',
            'CLP',
            'Consumo',
            'Chile',
            'Sin resolver',
          ],
        ].map(function (x) {
          return {
            n: x[0],
            id: x[1],
            t: x[2],
            w: x[3],
            ccy: x[4],
            cls: x[5],
            pais: x[6],
            lk: x[7],
            lkC: x[7] === 'Vinculado al maestro' ? 'c-ok' : 'c-pend',
          }
        }),
        note: 'Guardar la composición no habilita el look-through: la exposición calculada queda fuera de este corte.',
      }
    }
    if (f === 'alt') {
      out.cap = {
        ctx: 'Interés de Familia Rojas · ACC-1180 · serie única · contrato de suscripción 2024',
        rows: [
          [
            'Compromiso',
            'CLP 1.000 M',
            'Hecho contractual',
            'contrato de suscripción p. 2',
            'c-ok',
            'Verificado',
          ],
          [
            'Llamados acumulados',
            'CLP 820 M',
            'Avisos de capital',
            '5 avisos · último 7 jul 2026',
            'c-ok',
            'Verificado',
          ],
          [
            'Pagado',
            'CLP 820 M',
            'Liquidaciones',
            'caja vinculada en 5 de 5 avisos',
            'c-ok',
            'Conciliado',
          ],
          [
            'Pendiente por aportar',
            'CLP 180 M',
            'Calculado',
            'reportado 180 M · calculado 180 M · sin diferencia',
            'c-proc',
            'Calculado',
          ],
          [
            'Próximo aviso',
            'CLP 93 M · vence 7 oct 2026',
            'Aviso de capital',
            'el aviso no mueve caja ni prueba el pago',
            'c-wait',
            'Por pagar',
          ],
          [
            'NAV reportado',
            'CLP 832,9 M',
            'Fuente',
            'al 30 jun 2026 · recibido 14 ago 2026',
            'c-stale',
            'Con rezago',
          ],
          ['Distribuciones', 'CLP 64 M', 'Liquidaciones', 'caja vinculada', 'c-ok', 'Conciliado'],
          [
            'DPI · TVPI',
            '0,08x · 1,10x',
            'Calculado',
            'motor de alternativos · corrida 22 sep',
            'c-wait',
            'Preliminar',
          ],
          [
            'MWR / XIRR',
            'No evaluado',
            '—',
            'pertenece a otro motor; no integrado',
            'c-pend',
            'No evaluado',
          ],
        ].map(function (x) {
          return { l: x[0], v: x[1], o: x[2], src: x[3], c: x[4], st: x[5] }
        }),
      }
    }
    /* versiones */
    const vers = [],
      vv = c ? c.ver.split(' · ')[0] : 'v1',
      vb = +vv.slice(1)
    const mine = MAN.filter(function (m) {
      return m.kind === 'chg' && m.nemo === sa.nemo
    })
    const apv = mine
      .filter(function (m) {
        return m.st === 'v'
      })
      .slice()
      .reverse()
    mine.forEach(function (m) {
      let v = m.id,
        st = m.st === 'p' ? 'Propuesta por aprobar' : 'Rechazada',
        cc = m.st === 'p' ? 'c-stale' : 'c-pend'
      if (m.st === 'v') {
        const k = apv.indexOf(m)
        v = 'v' + (vb + k + 1)
        st = k === apv.length - 1 ? 'Vigente' : 'Reemplazada por v' + (vb + k + 2)
        cc = k === apv.length - 1 ? 'c-ok' : ''
      }
      vers.push({
        v: v,
        st: st,
        c: cc,
        vig: 'desde ' + self.fdt(m.vig),
        d: m.campo + ': ' + m.ant + ' → ' + m.nue + ' · ' + m.id,
        who:
          m.maker +
          (m.checker ? ' propuso · ' + m.checker + (m.st === 'v' ? ' aprobó' : ' rechazó') : ''),
        ev: m.ev,
      })
    })
    const baseVig = !apv.length
    vers.push({
      v: vv,
      st: baseVig ? 'Vigente' : 'Reemplazada por v' + (vb + 1),
      c: baseVig ? 'c-ok' : '',
      vig: c ? c.ver.split(' · ')[1] : 'desde ' + sa.on,
      d:
        vv === 'v2'
          ? 'Se declaró la convención de días y la fecha del índice'
          : 'Alta en el maestro',
      who: vv === 'v2' ? 'MV propuso · Head del BPO aprobó' : sa.by + ' · carga inicial',
      ev: sa.docs[0],
    })
    if (vv === 'v2')
      vers.push({
        v: 'v1',
        st: 'Reemplazada por v2',
        c: '',
        vig: '1 ene 2018 → 11 ene 2026',
        d: 'Carga inicial desde DCV',
        who: 'carga inicial',
        ev: 'Tabla de desarrollo · DCV',
      })
    out.vers = vers
    return out
  }

  maVals() {
    const self = this,
      s = this.state
    if (!this._maL) {
      this._maL = 1
      let m = []
      try {
        m = JSON.parse(window.localStorage.getItem('vk-ac-man') || '[]') || []
      } catch (e) {}
      this.state.man = m
      let pre = null
      try {
        pre = JSON.parse(window.sessionStorage.getItem('vk-ac-new') || 'null')
        window.sessionStorage.removeItem('vk-ac-new')
      } catch (e) {}
      let h = ''
      try {
        h = window.location.hash
      } catch (e) {}
      if (pre || h === '#nuevo') {
        this.state.maOpen = 'new'
        this.state.mf = pre || {}
        this.state.mstep = 'id'
      }
    }
    const MAN = this.state.man || [],
      role = this.state.maRole || 'asis',
      ME = role === 'head' ? 'Head del BPO' : 'Analista 03'
    const saveMan = function (m) {
      try {
        window.localStorage.setItem('vk-ac-man', JSON.stringify(m))
      } catch (e) {}
      self.setState({ man: m })
    }
    const nowT = (function () {
      const d = new Date()
      return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
    })()
    const SL = {
      b: ['Borrador', 'c-pend'],
      p: ['Por aprobar', 'c-stale'],
      v: ['Aprobado', 'c-ok'],
      x: ['Rechazado', 'c-pend'],
    }
    const PF = [
      'Bono',
      'Depósito a plazo',
      'Fondo mutuo o de inversión',
      'Acción, ADR o ETF',
      'Fondo privado o alternativo',
      'Inversión directa',
      'Caja',
      'Derivado o estructurado',
    ]
    const OLD = {
      'FIP e inmobiliarios': 'Fondo privado o alternativo',
      'Renta fija': 'Bono',
      'Fondo mutuo': 'Fondo mutuo o de inversión',
      'Acción y ETF': 'Acción, ADR o ETF',
    }
    const DEF = {
      name: '',
      nemo: '',
      isin: '',
      oid: '',
      tipo: 'Fondo privado o alternativo',
      cls: 'Alternativo',
      sub: '',
      ccy: 'CLP',
      ccyLiq: 'Igual a la denominación',
      issuer: '',
      rol: 'Emisor',
      pais: 'Chile',
      cus: 'Sura',
      mic: '',
      src: 'Administradora',
      freq: 'Mensual',
      cup: 'FIJO',
      met: 'FRACCION',
      tasa: '',
      frec: '6',
      dc: 'ACT/365',
      emi: '',
      vto: '',
      amort: 'BULLET',
      aj: 'FOLLOWING',
      cal: 'CL-SANTIAGO',
      qb: 'Sin declarar',
      idx: 'UF · BCCh',
      fv: 'FECHA_PAGO',
      ind: '',
      spr: '',
      tb: 'Anual',
      nam: '',
      idxV: '',
      serie: '',
      padre: '',
      mfee: '',
      rd: '',
      rdt: 'Hábiles',
      rf: 'diaria',
      pol: 'capitaliza',
      tick: '',
      gp: '',
      vint: '',
      call: 'Sí',
      vm: '',
      ev: '',
      pag: '',
      vig: '2026-09-23',
      mot: '',
      caseRef: '',
    }
    const isNew = this.state.maOpen === 'new'
    const curM =
      !isNew && this.state.maOpen
        ? MAN.find(function (m) {
            return m.id === self.state.maOpen
          })
        : null
    const f = isNew
      ? Object.assign({}, DEF, this.state.mf || {})
      : Object.assign({}, DEF, curM || {})
    /* campos del modelo de activos de Pivolt (Assets_1.xlsx), con valores por defecto */
    const D2 = {
      cusip: '',
      bbg: '',
      sedol: '',
      sub2: '',
      sector: '',
      indus: '',
      nomE: '',
      comp: 'Lineal',
      fcpn: '',
      sched: 'Generar con los términos',
      pctIdx: '100',
      resetF: '',
      waitP: '',
      idxB: '',
      look: '',
      cap: '',
      floor: '',
      accrTo: 'Fecha de liquidación',
      accrFrom: 'Fecha de liquidación',
      princB: 'Vigente (factor)',
      supA: 'No',
      supE: 'No',
      supP: 'No',
      cpnSD: '0',
      mtm: 'Precio observado',
      rating: '',
      opc: 'Ninguna',
      loan: 'No',
      defD: '',
      intCom: '',
      fixT: '',
      emiPx: '',
      note: '',
      mgr: '',
      invF: '',
      initPx: '',
      purD: 'T+0',
      redD: 'T+0',
      minTr: '',
      clAll: 'No',
      clNew: 'No',
      fof: 'No',
      srri: '',
      ucits: 'No',
      recv: 'No',
      tracks: 'Sí',
      useP: 'No',
      undT: 'Acción',
      und: '',
      style: 'Europea',
      cs: '',
      strike: '',
      expiry: '',
      fset: 'Compensación diaria',
      regd: 'Sí',
      lot: '1',
      sdays: '2',
      calG: 'CL-SANTIAGO',
      decQ: '4',
      decP: '4',
      decA: '0',
      rnd: 'Sin redondeo',
      prnd: 'Sin redondeo',
      mm: 'No',
      trad: 'Sí',
      regl: 'Sí',
      cmplx: 'No',
      riskL: '',
      know: 'Básico',
      taxEx: 'No',
      comEx: 'No',
      feeder: 'No',
    }
    Object.keys(D2).forEach(function (k) {
      if (f[k] == null) f[k] = D2[k]
    })
    if (OLD[f.tipo]) f.tipo = OLD[f.tipo]
    const isChg = !!(curM && curM.kind === 'chg')
    const setF = function (k) {
      return function (e) {
        const v = e && e.target ? e.target.value : e
        const o = Object.assign({}, DEF, self.state.mf || {})
        if (OLD[o.tipo]) o.tipo = OLD[o.tipo]
        o[k] = v
        self.setState({ mf: o })
      }
    }
    const base = this.base()
    const dupA =
      String(f.nemo).trim() &&
      (base.find(function (a) {
        return String(a.nemo).toLowerCase() === String(f.nemo).trim().toLowerCase()
      }) ||
        MAN.find(function (m) {
          return (
            m.id !== self.state.mfId &&
            m !== curM &&
            m.kind !== 'chg' &&
            (m.st === 'p' || m.st === 'v') &&
            String(m.nemo).toLowerCase() === String(f.nemo).trim().toLowerCase()
          )
        }))
    const ro = !isNew
    const step = isNew ? this.state.mstep || 'id' : 'pv'
    const pf = f.tipo,
      isB = pf === 'Bono',
      isD = pf === 'Depósito a plazo',
      isF = pf === 'Fondo mutuo o de inversión',
      isE = pf === 'Acción, ADR o ETF',
      isA = pf === 'Fondo privado o alternativo',
      isI = pf === 'Inversión directa',
      isC = pf === 'Caja',
      isX = pf === 'Derivado o estructurado'
    const CCY = ['CLP', 'USD', 'EUR', 'UF']
    /* [clave, etiqueta, ayuda, obligatorio para, opciones|'date', ancho] · obligatorio: 'id' identidad, 't' términos, 'e' evidencia */
    const FD = {
      id: [
        ['name', 'Nombre', 'Ej.: Fondo de Inversión Privado Renta B', 'id', null, 'w'],
        ['nemo', 'Código o nemotécnico', 'Ej.: CFIRENTAPRIV-B', 'id'],
        ['isin', 'ISIN', 'Opcional: no se exige a todo activo', ''],
        ['oid', 'Otro identificador', 'DCV, CUSIP, FIGI o interno', ''],
        ['issuer', 'Emisor, AGF o gestor', 'Ej.: Administradora General de Fondos Sura', 'id'],
        ['rol', 'Rol', '', '', ['Emisor', 'AGF administradora', 'Gestor (GP)', 'Garante']],
        ['ccy', 'Moneda de denominación', '', 'id', CCY],
        ['ccyLiq', 'Moneda de liquidación', '', '', ['Igual a la denominación'].concat(CCY)],
        ['mic', 'Mercado (MIC)', 'Ej.: XSGO · opcional', ''],
        ['pais', 'País', '', '', ['Chile', 'Perú', 'México', 'Colombia', 'EE. UU.', 'Otro']],
        ['cus', 'Custodio que lo informa', '', '', ['Sura', 'DVA', 'Ameris', 'BTG Pactual', 'MBI']],
      ],
      pf: [
        ['tipo', 'Perfil económico', '', 'id', PF, 'w'],
        [
          'cls',
          'Clase de activo',
          '',
          'id',
          ['Renta fija', 'Renta variable', 'Alternativo', 'Caja', 'Derivados'],
        ],
        ['sub', 'Subclase propia', 'Opcional · no cambia el método de cálculo', ''],
      ],
      tr: isB
        ? [['cup', 'Tipo de cupón', '', 't', ['FIJO', 'CERO', 'FLOTANTE']]]
            .concat(
              f.cup !== 'CERO'
                ? [
                    ['met', 'Método del cupón', '', 't', ['FRACCION', 'TASA_PERIODICA']],
                    [
                      'tasa',
                      f.cup === 'FLOTANTE' ? 'Tasa del primer período, %' : 'Tasa anual, %',
                      f.cup === 'FLOTANTE'
                        ? 'Ya fijada al emitir'
                        : 'Ej.: 4,00 · en puntos porcentuales',
                      't',
                    ],
                    ['frec', 'Frecuencia, meses', '', 't', ['1', '2', '3', '4', '6', '12']],
                  ]
                : [],
            )
            .concat(
              f.cup === 'FLOTANTE'
                ? [
                    ['ind', 'Índice flotante', 'Ej.: TPM, SOFR', 't'],
                    ['spr', 'Spread, pb', 'Ej.: 120', 't'],
                    [
                      'idxV',
                      'Última fijación del índice, %',
                      'Ej.: 4,75 · proyecta los cupones futuros',
                      't',
                    ],
                  ]
                : [],
            )
            .concat(
              [
                [
                  'dc',
                  'Convención de días',
                  '',
                  't',
                  [
                    'ACT/365',
                    'ACT/360',
                    'ACT/ACT ICMA',
                    'ACT/ACT ISDA',
                    '30/360',
                    '30E/360',
                    'ISDA 30/360',
                    'BUS/252',
                  ],
                ],
                ['emi', 'Fecha de emisión', '', 't', 'date'],
                ['vto', 'Fecha de vencimiento', '', 't', 'date'],
                [
                  'amort',
                  'Amortización',
                  'BULLET: todo al vencimiento · TABLA: cuotas iguales de capital',
                  't',
                  ['BULLET', 'TABLA'],
                ],
              ]
                .concat(
                  f.amort === 'TABLA'
                    ? [['nam', 'Amortiza en los últimos', 'N.º de cupones · vacío = en todos', '']]
                    : [],
                )
                .concat([
                  [
                    'aj',
                    'Ajuste del pago',
                    '',
                    't',
                    ['NONE', 'FOLLOWING', 'MODIFIED_FOLLOWING', 'PRECEDING'],
                  ],
                  [
                    'cal',
                    'Calendario',
                    'desfase 0 días hábiles',
                    '',
                    ['CL-SANTIAGO', 'US-NEW_YORK', 'TARGET'],
                  ],
                  [
                    'qb',
                    'Base de cotización',
                    'Obligatoria para valorizar',
                    't',
                    ['Sin declarar', 'Por unidad', 'Por 100', 'Por 1.000'],
                  ],
                ]),
            )
            .concat(
              f.ccy === 'UF'
                ? [
                    ['idx', 'Índice de conversión', '', 't', ['UF · BCCh']],
                    ['fv', 'Fecha del índice', '', 't', ['FECHA_PAGO', 'FECHA_PAGO_NO_AJUSTADA']],
                  ]
                : [],
            )
        : isD
          ? [
              ['emi', 'Inicio', '', 't', 'date'],
              ['vto', 'Vencimiento', '', 't', 'date'],
              ['tasa', 'Tasa, %', 'Ej.: 5,40', 't'],
              ['tb', 'Base de la tasa', '', 't', ['Anual', 'Por período', 'Por 30 días']],
              ['dc', 'Convención de días', '', 't', ['ACT/360', 'ACT/365', '30/360']],
              ['aj', 'Ajuste del pago', '', '', ['FOLLOWING', 'MODIFIED_FOLLOWING', 'NONE']],
            ]
          : isF
            ? [
                ['serie', 'Serie', 'Ej.: B', 't'],
                ['padre', 'Fondo padre', 'Fondo agrupador de la serie', ''],
                ['mfee', 'Comisión de administración, % anual', '1,19 significa 1,19 %', 't'],
                ['rd', 'Plazo de rescate, días', 'Ej.: 3', 't'],
                ['rdt', 'Tipo de días', '', 't', ['Hábiles', 'Corridos']],
                [
                  'rf',
                  'Frecuencia de rescate',
                  '',
                  '',
                  ['diaria', 'semanal', 'mensual', 'trimestral', 'al_vencimiento', 'otra'],
                ],
                ['pol', 'Política de reparto', '', '', ['capitaliza', 'reparte']],
                [
                  'src',
                  'Fuente del valor cuota',
                  '',
                  't',
                  ['CMF', 'Administradora', 'RiskAmerica', 'Bloomberg'],
                ],
                ['freq', 'Frecuencia', '', '', ['Diaria', 'Semanal', 'Mensual']],
              ]
            : isE
              ? [
                  ['tick', 'Ticker', 'Ej.: SQM-B', 't'],
                  [
                    'src',
                    'Fuente de precio',
                    '',
                    't',
                    ['Bolsa de Santiago', 'Bloomberg', 'RiskAmerica'],
                  ],
                  ['freq', 'Frecuencia', '', '', ['Diaria', 'Semanal']],
                ]
              : isA
                ? [
                    ['gp', 'Gestor (GP)', 'Ej.: Sura Asset Management', 't'],
                    ['vint', 'Vintage', 'Ej.: 2025', ''],
                    ['call', 'Con llamados de capital', '', '', ['Sí', 'No']],
                    ['src', 'Fuente del NAV', '', 't', ['Administradora', 'CMF']],
                    ['freq', 'Frecuencia del NAV', '', '', ['Mensual', 'Trimestral', 'Semestral']],
                  ]
                : isI
                  ? [
                      ['vm', 'Método de valorización', 'Ej.: tasación independiente', 't'],
                      ['freq', 'Frecuencia', '', '', ['Semestral', 'Anual']],
                    ]
                  : [],
      ev: [
        [
          'ev',
          'Evidencia',
          'Documento: prospecto, reglamento, certificado o línea del archivo',
          'e',
          null,
          'w',
        ],
        ['pag', 'Página', 'Ej.: p. 4', ''],
        ['vig', 'Vigente desde', '', 'e', 'date'],
        ['mot', 'Motivo', 'Por qué se crea y qué casos resuelve', '', null, 'w'],
      ],
    }
    const SN = ['No', 'Sí'],
      H = function (k, l) {
        return [k, l, '', '', 'hdr', 'w hdr']
      }
    const SUB = isB
      ? ['Gubernamental', 'Corporativo', 'Bancario', 'Letra hipotecaria']
      : isE
        ? ['Acción común', 'Acción preferente', 'ETF', 'Fondo cerrado en bolsa', 'ADR']
        : isF
          ? ['Fondo abierto (rescatable)', 'Fondo cerrado', 'ETF']
          : isX
            ? [
                'Opción call',
                'Opción put',
                'Futuro con compensación diaria',
                'Futuro con entrega física',
                'Estructurado',
              ]
            : isI
              ? ['Inmueble', 'Participación en sociedad', 'Otro activo de usuario']
              : isD
                ? ['Depósito a plazo fijo', 'Depósito renovable']
                : isA
                  ? [
                      'Fondo de inversión privado',
                      'Fondo de capital privado',
                      'Fondo de deuda privada',
                    ]
                  : ['Cuenta corriente', 'Cuenta vista']
    FD.id = FD.id.slice(0, 4).concat(
      [
        ['cusip', 'CUSIP', 'Opcional · valores de EE. UU.', ''],
        ['bbg', 'Código Bloomberg', 'Ej.: VTI US Equity · lo usa el VaR', ''],
        ['sedol', 'SEDOL', 'Opcional · valores del Reino Unido', ''],
      ],
      FD.id.slice(4),
    )
    FD.pf = FD.pf.concat([
      ['sub2', 'Subtipo', 'Ordena el tipo dentro del perfil', '', [''].concat(SUB)],
      ['sector', 'Sector', 'Ej.: Financiero · lo usa el VaR', ''],
      ['indus', 'Industria', 'Ej.: Bancos · lo usa el VaR', ''],
    ])
    const A = function (d) {
      d[6] = 1
      return d
    }
    if (isB)
      FD.tr = FD.tr.concat(
        [['nomE', 'Principal de emisión', 'Monto total emitido · no es la tenencia', '']],
        f.cup === 'CERO'
          ? [
              [
                'emiPx',
                'Precio de emisión, % del nominal',
                'Ej.: 92,5 · la tasa implícita sale de aquí',
                't',
              ],
            ]
          : [],
        [
          A(H('_h1', 'Devengo y cuponera')),
          A(['comp', 'Capitalización', '', '', ['Lineal', 'Compuesta diaria']]),
          A([
            'fcpn',
            'Fecha del primer cupón',
            'Solo si el primer período es irregular',
            '',
            'date',
          ]),
          A([
            'sched',
            'Cuponera',
            '',
            '',
            ['Generar con los términos', 'Cargar la tabla del emisor'],
          ]),
          A([
            'accrFrom',
            'Inicia el devengo en',
            '',
            '',
            ['Fecha de liquidación', 'Fecha de operación'],
          ]),
          A(['accrTo', 'Devenga hasta', '', '', ['Fecha de liquidación', 'Fecha de valorización']]),
          A(['princB', 'Base del principal', '', '', ['Vigente (factor)', 'Original']]),
          A(['cpnSD', 'Días de liquidación de cupones', 'Ej.: 0', '']),
          A(['supA', 'Suprimir devengo de intereses', '', '', SN]),
          A(['supE', 'Suprimir pago de eventos', '', '', SN]),
          A(['supP', 'Suprimir pago de principal', '', '', SN]),
        ],
        f.cup === 'FLOTANTE'
          ? [
              A(H('_h2', 'Tasa flotante')),
              A(['pctIdx', '% del índice', 'Ej.: 100', '']),
              A(['resetF', 'Frecuencia de reajuste, meses', 'Ej.: 6', '']),
              A(['waitP', 'Período de espera, días', 'Ej.: 0', '']),
              A(['idxB', 'Fecha base del índice', '', '', 'date']),
              A(['look', 'Días de rezago del índice', 'Ej.: 5', '']),
              A(['cap', 'Tasa máxima (cap), %', '', '']),
              A(['floor', 'Tasa mínima (floor), %', '', '']),
            ]
          : [],
        [
          A(H('_h3', 'Valorización, riesgo y opciones')),
          A([
            'mtm',
            'Valorización a mercado',
            '',
            '',
            ['Precio observado', 'TIR de mercado', 'Curva'],
          ]),
          A(['rating', 'Clasificación de riesgo', 'Ej.: AA+ · Feller Rate', '']),
          A([
            'opc',
            'Opcionalidad',
            '',
            '',
            [
              'Ninguna',
              'Rescate anticipado (call)',
              'Venta anticipada (put)',
              'Convertible',
              'Varias',
            ],
          ]),
          A(['loan', 'Es un préstamo', '', '', SN]),
          A(['defD', 'Fecha de incumplimiento', 'Solo si está en default', '', 'date']),
          A(['intCom', 'Comisión sobre intereses, %', '', '']),
          A(['fixT', 'Tipo de valor FIX', 'Ej.: CORP, TBOND', '']),
          A(['note', 'Nota', '', '', null, 'w']),
        ],
      )
    if (isF)
      FD.tr = FD.tr.concat([
        A(H('_h4', 'Operación del fondo')),
        A(['mgr', 'Gestor', 'Si es distinto de la administradora', '']),
        A(['invF', 'Fondo invertido', 'Si es feeder, el fondo principal', '']),
        A(['initPx', 'Precio inicial de la serie', 'Ej.: 1.000', '']),
        A(['purD', 'Valor cuota de suscripción', '', '', ['T+0', 'T+1', 'T+2', 'T+3']]),
        A(['redD', 'Valor cuota de rescate', '', '', ['T+0', 'T+1', 'T+2', 'T+3']]),
        A(['minTr', 'Monto mínimo de negociación', 'Ej.: CLP 5.000.000', '']),
        A(['clAll', 'Cerrado a suscripciones y rescates', '', '', SN]),
        A(['clNew', 'Cerrado a nuevos partícipes', '', '', SN]),
        A(['fof', 'Fondo de fondos', '', '', SN]),
        A(['srri', 'Indicador de riesgo SRRI, 1 a 7', 'Ej.: 3', '']),
        A(['ucits', 'UCITS', '', '', SN]),
        A(['recv', 'Fondo de cuentas por cobrar', '', '', SN]),
        A(['tracks', 'Registra partícipes', '', '', SN]),
        A(['useP', 'Valoriza con el precio de su cartera', '', '', SN]),
        A(['rating', 'Clasificación de riesgo', 'Ej.: AA fm · Feller Rate', '']),
      ])
    if (isX)
      FD.tr = [
        ['undT', 'Tipo de subyacente', '', 't', ['Acción', 'Índice', 'Futuro', 'Moneda', 'Tasa']],
        ['und', 'Subyacente', 'Ej.: SQM-B o S&P 500', 't'],
        ['cs', 'Tamaño del contrato', 'Ej.: 100', 't'],
        ['expiry', 'Vencimiento', '', 't', 'date'],
      ].concat(
        /Opción/.test(f.sub2)
          ? [
              ['style', 'Estilo', '', 't', ['Americana', 'Europea', 'Con barrera', 'Warrant']],
              ['strike', 'Precio de ejercicio', '', 't'],
            ]
          : [],
        /Futuro/.test(f.sub2)
          ? [
              ['fset', 'Liquidación', '', 't', ['Compensación diaria', 'Entrega física']],
              ['regd', 'Regulado', '', '', SN],
            ]
          : [],
      )
    FD.op = [
      H('_h5', 'Negociación y liquidación'),
      ['lot', 'Lote mínimo', 'Si no se informa, 1', ''],
      ['sdays', 'Días de liquidación (T+n)', 'Ej.: 2', ''],
      [
        'calG',
        'Calendario',
        '',
        '',
        ['CL-SANTIAGO', 'PE-LIMA', 'MX-MEXICO', 'CO-BOGOTA', 'US-NEW_YORK', 'TARGET'],
      ],
      ['decQ', 'Decimales de cantidad', '', '', ['0', '2', '4', '6']],
      ['decP', 'Decimales de precio', '', '', ['2', '4', '6', '8']],
      ['decA', 'Decimales de monto', '', '', ['0', '2']],
      [
        'rnd',
        'Redondeo de cantidades',
        '',
        '',
        ['Sin redondeo', 'Hacia arriba', 'Hacia abajo (truncar)', 'Al más cercano'],
      ],
      [
        'prnd',
        'Redondeo de precio',
        '',
        '',
        ['Sin redondeo', 'Hacia arriba', 'Hacia abajo (truncar)', 'Al más cercano'],
      ],
      H('_h6', 'Clasificación regulatoria e idoneidad'),
      ['mm', 'Instrumento de money market', '', '', SN],
      ['trad', 'Negociable', '', '', SN],
      ['regl', 'Regulado', '', '', SN],
      ['cmplx', 'Complejo', '', '', SN],
      ['riskL', 'Nivel de riesgo, 1 a 7', 'Para idoneidad del cliente', ''],
      ['know', 'Conocimiento requerido', '', '', ['Básico', 'Intermedio', 'Avanzado']],
      ['taxEx', 'Exento de impuestos', '', '', SN],
      ['comEx', 'Exento de comisiones', '', '', SN],
      ['feeder', 'Fondo feeder', '', '', SN],
    ]
    const nAdv = (FD[step] || []).filter(function (d) {
        return d[6]
      }).length,
      showAdv = !!this.state.mAdv
    const blank = function (k) {
      return !String(f[k] || '').trim() || (k === 'qb' && f.qb === 'Sin declarar')
    }
    const all = FD.id.concat(FD.pf, FD.tr, FD.op, FD.ev)
    const missOf = function (lv) {
      return all
        .filter(function (d) {
          return d[3] === lv && blank(d[0])
        })
        .map(function (d) {
          return d[1].toLowerCase()
        })
    }
    const mId = missOf('id'),
      mT = missOf('t'),
      mE = missOf('e')
    const STEPS = [
      ['id', 'Identidad'],
      ['pf', 'Perfil'],
      ['tr', 'Términos'],
      ['op', 'Operación'],
      ['ev', 'Evidencia'],
      ['pv', 'Vista previa'],
    ]
    const stepMiss = {
      id: mId.filter(function (x) {
        return FD.id.some(function (d) {
          return d[1].toLowerCase() === x
        })
      }).length,
      pf: 0,
      tr: mT.length,
      op: 0,
      ev: mE.length,
      pv: 0,
    }
    const fields = (FD[step] || [])
      .filter(function (d) {
        return !d[6] || showAdv
      })
      .map(function (d) {
        const isDt = d[4] === 'date',
          isH = d[4] === 'hdr'
        return {
          l: d[1],
          ph: isH ? '' : d[2],
          req: !!d[3],
          isSel: Array.isArray(d[4]),
          isTxt: !d[4],
          isDate: isDt,
          opts: (Array.isArray(d[4]) ? d[4] : []).map(function (o) {
            return { v: o, sel: f[d[0]] === o }
          }),
          v: f[d[0]] || '',
          set: setF(d[0]),
          w: d[5] || '',
          miss: String(!!d[3] && blank(d[0])),
        }
      })
    const pfNote = isX
      ? 'No soportado: el instrumento se puede identificar, pero ningún motor de cálculo queda habilitado. Strike, barreras y subyacentes requieren un spec específico.'
      : isC
        ? 'Caja: sin contrato de intereses no se fabrica tasa ni cuponera. El saldo es de cada cuenta, no del maestro.'
        : isA
          ? 'Compromiso, llamados, pagos y NAV del inversionista son datos privados de la posición; aquí sólo va el vehículo.'
          : isB && f.cup === 'FLOTANTE'
            ? 'Cupón flotante: diseñado, pero fuera del compilador. Los flujos quedarán «No soportado» y no se inventa una tasa sin fijación.'
            : isB
              ? 'El nominal del cliente no va en el maestro: la cuponera usa una base nominal declarada y la de cada cuenta su propia tenencia.'
              : ''
    /* vista previa: preparación por propósito calculada desde el formulario */
    const S = this.RDS()
    const tNa = isC || isE || isI,
      fNa = !(isB || isD),
      fNs = isX || isI,
      isFlt = isB && f.cup === 'FLOTANTE'
    const P = {
      i: mId.length
        ? ['miss', 'falta ' + mId.join(', ')]
        : ['ok', (f.isin ? 'ISIN' : f.oid ? 'otro identificador' : 'código') + ' y emisor'],
      t: isX
        ? ['ns', 'perfil no habilitado']
        : tNa && !mT.length
          ? ['na', 'sin términos contractuales']
          : isA && !mT.length
            ? ['pre', 'vehículo declarado; NAV del administrador']
            : mT.length
              ? ['miss', 'falta ' + mT.join(', ')]
              : ['ok', 'términos completos para el perfil'],
      f: fNs
        ? ['ns', isI ? 'valor externo: sin flujos' : 'fuera del compilador']
        : fNa
          ? ['na', 'sin flujos contractuales']
          : mT.length
            ? ['miss', 'bloqueado hasta completar términos']
            : isFlt
              ? ['pre', 'cupones futuros proyectados con la última fijación']
              : ['pre', 'cuponera del compilador, preliminar'],
    }
    P.p =
      P.i[0] === 'miss' || P.t[0] === 'miss'
        ? ['miss', 'bloqueado: identidad o términos incompletos']
        : isX
          ? ['ns', 'no habilitado']
          : ['ok', 'apto cuando se apruebe']
    const prev = this.RDK().map(function (k) {
      const v = P[k[0]],
        st = S[v[0]]
      return { l: k[2], st: st[0], c: st[1], d: v[1] }
    })
    let flows = [],
      flowNote = ''
    /* tabla de amortización previa a grabar (bonos y depósitos) */
    let at = null
    if ((isB || isD) && !fNs) {
      const num0 = function (x) {
        return parseFloat(String(x).replace(/\./g, '').replace(',', '.')) || 0
      }
      const okD =
        /^\d{4}-\d\d-\d\d$/.test(f.emi) && /^\d{4}-\d\d-\d\d$/.test(f.vto) && f.vto > f.emi
      const needR = isD || f.cup !== 'CERO'
      const miss = [
        !okD ? 'emisión y vencimiento válidos' : '',
        needR && !num0(f.tasa) ? 'tasa' : '',
        isB && f.cup !== 'CERO' && !+f.frec ? 'frecuencia' : '',
        isFlt && !num0(f.idxV) ? 'última fijación del índice' : '',
        isFlt && !String(f.spr).trim() ? 'spread' : '',
      ].filter(Boolean)
      const unit = f.ccy,
        pay = f.ccyLiq === 'Igual a la denominación' ? (unit === 'UF' ? 'CLP' : unit) : f.ccyLiq
      const defNom = unit === 'CLP' ? 1000000 : 1000
      const nom = num0(this.state.mpNom) || defNom
      const setNom = function (e) {
        self.setState({ mpNom: e.target.value })
      }
      const allR = !!this.state.mpAll
      if (miss.length) at = { ok: false, why: 'Para ver la tabla falta: ' + miss.join(', ') + '.' }
      else {
        const rate = num0(f.tasa) / 100,
          den = /^ACT\/(365|ACT)|BUS/.test(f.dc) ? 365 : 360
        const dd = function (a, b) {
          if (/30/.test(f.dc) && /360/.test(f.dc)) {
            const p1 = a.split('-'),
              q = b.split('-')
            return (
              (+q[0] - +p1[0]) * 360 +
              (+q[1] - +p1[1]) * 30 +
              (Math.min(30, +q[2]) - Math.min(30, +p1[2]))
            )
          }
          return self.dn(b) - self.dn(a)
        }
        let dates = []
        const fq = +f.frec || 12,
          hasStub =
            isB &&
            f.cup !== 'CERO' &&
            /^\d{4}-\d\d-\d\d$/.test(f.fcpn) &&
            f.fcpn > f.emi &&
            f.fcpn < f.vto
        if (isD || f.cup === 'CERO') dates = [f.vto]
        else if (hasStub) {
          let d = f.fcpn,
            g = 0
          dates.push(d)
          while (g++ < 400) {
            const nx = self.addM(d, fq)
            if (nx >= f.vto) {
              dates.push(f.vto)
              break
            }
            dates.push(nx)
            d = nx
          }
        } else {
          let d = f.vto,
            g = 0
          while (d > f.emi && g++ < 400) {
            dates.unshift(d)
            d = self.addM(d, -fq)
          }
        }
        /* primer período irregular: fracción ICMA = 1/frecuencia × días reales / días del cuasi-período */
        const stubInfo = function () {
          const q1 = self.addM(f.fcpn, -fq),
            per0 = 12 / fq
          if (f.emi >= q1) {
            const a = dd(f.emi, f.fcpn),
              b = dd(q1, f.fcpn)
            return { fr: a / b / per0, txt: 'corto · 1/' + per0 + ' × ' + a + '/' + b }
          }
          const q0 = self.addM(q1, -fq),
            a = dd(f.emi, q1),
            b = dd(q0, q1)
          return {
            fr: 1 / per0 + a / b / per0,
            txt: 'largo · 1/' + per0 + ' + 1/' + per0 + ' × ' + a + '/' + b,
          }
        }
        /* tasa flotante: índice × % + spread, con cap y floor; futuros proyectados con la última fijación */
        const fltRate = function (k, fin) {
          if (k === 0) return { r: rate, est: false }
          let r = (num0(f.idxV) * (num0(f.pctIdx) || 100)) / 100 + num0(f.spr) / 100
          if (String(f.cap).trim()) r = Math.min(r, num0(f.cap))
          if (String(f.floor).trim()) r = Math.max(r, num0(f.floor))
          return { r: r / 100, est: true }
        }
        const n = dates.length,
          nA = f.amort === 'TABLA' && !isD ? Math.max(1, Math.min(n, parseInt(f.nam, 10) || n)) : 1,
          first = n - nA
        let saldo = nom,
          prevD = f.emi
        const R0 = []
        let tI = 0,
          tA = 0
        dates.forEach(function (fin, k) {
          const days = dd(prevD, fin),
            per = isD ? 1 : 12 / (+f.frec || 12)
          const st = hasStub && k === 0 ? stubInfo() : null
          const fr = isD
            ? days / den
            : f.cup === 'CERO'
              ? 0
              : isFlt
                ? days / den
                : st
                  ? st.fr
                  : f.met === 'FRACCION'
                    ? 1 / per
                    : days / den
          const fl = isFlt ? fltRate(k, fin) : { r: rate, est: false }
          const it = saldo * fl.r * fr
          const am = k >= first ? (k === n - 1 ? saldo : Math.round((nom / nA) * 1e6) / 1e6) : 0
          const fp = self.adj(fin, f.aj)
          R0.push({
            n: String(k + 1),
            fc: self.fdt(fin),
            fp: self.fdt(fp),
            adj: fp !== fin ? f.aj + ' · +' + (self.dn(fp) - self.dn(fin)) + ' d' : '',
            past: String(fp <= self.T0()),
            si: self.amt(saldo, unit),
            it: self.amt(it, unit),
            am: am ? self.amt(am, unit) : '—',
            cu: self.amt(it + am, unit),
            sf: self.amt(saldo - am, unit),
            fr: isD
              ? days + '/' + den
              : f.cup === 'CERO'
                ? '—'
                : isFlt
                  ? days +
                    '/' +
                    den +
                    ' · ' +
                    self.fx(fl.r * 100, 2) +
                    ' %' +
                    (fl.est ? ' estimado' : ' fijado')
                  : st
                    ? st.txt
                    : f.met === 'FRACCION'
                      ? '1/' + per
                      : days + '/' + den,
          })
          tI += it
          tA += am
          saldo -= am
          prevD = fin
        })
        const nPast = R0.filter(function (r) {
          return r.past === 'true'
        }).length
        const shown = allR || R0.length <= 12 ? R0 : R0.slice(0, 12)
        at = {
          ok: true,
          rows: shown,
          more: !allR && R0.length > 12,
          moreL: 'Ver los ' + R0.length + ' períodos',
          lessL: 'Ver solo los primeros 12',
          less: allR && R0.length > 12,
          toggle: function () {
            self.setState({ mpAll: !allR })
          },
          nom: this.state.mpNom != null ? this.state.mpNom : self.fx(defNom, 0),
          setNom: setNom,
          unit: unit,
          tot: [
            ['Períodos', String(n) + (isD ? ' (al vencimiento)' : '')],
            ['Total intereses', self.amt(tI, unit)],
            ['Total amortización', self.amt(tA, unit)],
            ['Total a pagar', self.amt(tI + tA, unit)],
          ].map(function (x) {
            return { k: x[0], v: x[1] }
          }),
          note: [
            unit !== pay
              ? 'Montos en ' +
                unit +
                '; en ' +
                pay +
                ' quedan pendientes de índice hasta cada fecha de pago.'
              : '',
            f.cup === 'CERO' && isB
              ? 'Cero cupón: sin intereses periódicos; el rendimiento está en el precio de emisión.'
              : '',
            isFlt
              ? 'Flotante: cada cupón usa índice × ' +
                (num0(f.pctIdx) || 100) +
                ' % + ' +
                (num0(f.spr) || 0) +
                ' pb' +
                (String(f.cap).trim() || String(f.floor).trim() ? ', con cap y floor' : '') +
                ', fijado ' +
                (num0(f.look) || 0) +
                ' días hábiles antes del inicio del período. El primero usa la tasa ya fijada; los futuros se proyectan con la última fijación (' +
                f.idxV +
                ' %) y son estimados, no contractuales.'
              : '',
            hasStub
              ? 'Primer cupón irregular al ' +
                self.fdt(f.fcpn) +
                ': fracción ICMA proporcional a los días reales del período.'
              : '',
            f.amort === 'TABLA' && !isD
              ? 'TABLA: cuotas iguales de capital en los últimos ' +
                nA +
                ' de ' +
                n +
                ' cupones; el interés se calcula sobre el saldo vivo.'
              : 'BULLET: el capital se paga completo al vencimiento.',
            nPast
              ? nPast +
                ' períodos ya vencidos al ' +
                self.fdt(self.T0()) +
                ' se muestran atenuados.'
              : '',
            'Vista previa: no se graba nada. El motor recalcula la cuponera al aprobar el alta.',
          ]
            .filter(Boolean)
            .join(' '),
        }
      }
    }
    if ((isB || isD) && !mT.length && !fNs) {
      const num = function (x) {
        return parseFloat(String(x).replace(/\./g, '').replace(',', '.')) || 0
      }
      const cfg = isD
        ? {
            kind: 'dap',
            unit: f.ccy,
            pay: f.ccyLiq === 'Igual a la denominación' ? f.ccy : f.ccyLiq,
            rate: num(f.tasa),
            dc: f.dc,
            aj: f.aj,
            start: f.emi,
            end: f.vto,
            paid: {},
            ix: {},
          }
        : {
            kind: 'bond',
            cup: f.cup,
            unit: f.ccy,
            pay:
              f.ccyLiq === 'Igual a la denominación' ? (f.ccy === 'UF' ? 'CLP' : f.ccy) : f.ccyLiq,
            rate: num(f.tasa),
            freq: +f.frec,
            met: f.met,
            dc: f.dc,
            aj: f.aj,
            start: f.emi,
            end: f.vto,
            amort: f.amort,
            paid: {},
            ix: {},
          }
      const rr = this.sched(cfg, f.ccy === 'CLP' ? 1000000 : 1000).filter(function (x) {
        return x.fp > self.T0()
      })
      flows = rr.slice(0, 4).map(function (x) {
        return {
          t: x.tipo,
          d: self.fdt(x.fp),
          m: self.amt(x.monto, cfg.unit),
          p: x.mp == null ? 'Pendiente de índice' : self.amt(x.mp, cfg.pay),
          form: x.form,
        }
      })
      flowNote =
        (f.cup === 'CERO'
          ? 'Cero cupón: sin cupones periódicos; sólo el reembolso contractual. '
          : '') +
        'Primeros ' +
        flows.length +
        ' de ' +
        rr.length +
        ' flujos por ' +
        (f.ccy === 'CLP' ? 'CLP 1.000.000' : f.ccy + ' 1.000') +
        ' de nominal · Proyectado · preliminar.'
    }
    const okProp = !mId.length && !mE.length && !dupA
    const proposeMiss = mId.concat(mE)
    let acts = [],
      foot = ''
    const closeNew = function () {
      self.setState({ maOpen: null, mf: null, mfId: null, mstep: 'id' })
    }
    const store = function (st) {
      const keep = self.state.mfId
      const id =
        keep ||
        'A-M' +
          String(
            MAN.filter(function (m) {
              return m.kind !== 'chg'
            }).length + 1,
          ).padStart(2, '0')
      const hist =
        st === 'b'
          ? [[ME + ' guardó un borrador', nowT]]
          : [
              [
                ME +
                  ' creó el activo a mano' +
                  (f.caseRef ? ' desde el caso ' + f.caseRef : '') +
                  ' · perfil ' +
                  f.tipo +
                  ' · evidencia: ' +
                  f.ev +
                  (f.pag ? ' ' + f.pag : ''),
                nowT,
              ],
            ]
              .concat(
                mT.length
                  ? [
                      [
                        'Registrado con términos incompletos: ' +
                          mT.join(', ') +
                          '. El cálculo afectado queda bloqueado.',
                        nowT,
                      ],
                    ]
                  : [],
              )
              .concat([['Queda por aprobar por otra persona (cuatro ojos)', nowT]])
      const m = Object.assign({}, f, { id: id, st: st, maker: ME, at: nowT, prep: P, hist: hist })
      saveMan(
        [m].concat(
          MAN.filter(function (x) {
            return x.id !== id
          }),
        ),
      )
      self.setState({ maOpen: null, mf: null, mfId: null, mstep: 'id', view: 'apr' })
      if (self.flash)
        self.flash(
          st === 'b'
            ? id + ' guardado como borrador · lo retomas en Altas y cambios'
            : id +
                ' propuesto · queda por aprobar. Cambia a «Head del BPO · aprueba» para revisarlo.',
        )
    }
    if (isNew) {
      const iS = STEPS.findIndex(function (x) {
        return x[0] === step
      })
      acts = []
      if (iS > 0)
        acts.push({
          lbl: 'Anterior',
          cls: 'btn-ghost',
          off: false,
          tip: '',
          go: function () {
            self.setState({ mstep: STEPS[iS - 1][0] })
          },
        })
      if (iS < STEPS.length - 1)
        acts.push({
          lbl: 'Siguiente',
          cls: 'btn-secondary',
          off: false,
          tip: '',
          go: function () {
            self.setState({ mstep: STEPS[iS + 1][0] })
          },
        })
      acts.push({
        lbl: 'Guardar borrador',
        cls: 'btn-ghost',
        off: !String(f.name || f.nemo).trim(),
        tip: 'Se puede guardar incompleto',
        go: function () {
          store('b')
        },
      })
      if (step === 'pv')
        acts.push({
          lbl: 'Proponer para aprobación',
          cls: 'btn-accent',
          off: !okProp,
          tip: '',
          go: function () {
            store('p')
          },
        })
      acts.push({ lbl: 'Cancelar', cls: 'btn-ghost', off: false, tip: '', go: closeNew })
      foot =
        step === 'pv'
          ? proposeMiss.length
            ? 'Para proponer falta: ' + proposeMiss.join(', ') + '.'
            : mT.length
              ? 'Se puede registrar con términos incompletos; el cálculo afectado queda bloqueado.'
              : 'Queda «Por aprobar»; no se usa hasta que otra persona lo apruebe.'
          : stepMiss[step]
            ? (stepMiss[step] === 1
                ? 'Falta 1 campo obligatorio'
                : 'Faltan ' + stepMiss[step] + ' campos obligatorios') + ' en este paso.'
            : 'Paso completo.'
    } else if (curM) {
      const W = isChg ? 'cambio' : 'alta'
      if (curM.st === 'b') {
        acts =
          curM.maker === ME
            ? [
                {
                  lbl: 'Retomar borrador',
                  cls: 'btn-accent',
                  off: false,
                  tip: '',
                  go: function () {
                    const o = Object.assign({}, curM)
                    delete o.hist
                    delete o.st
                    delete o.prep
                    self.setState({ maOpen: 'new', mf: o, mfId: curM.id, mstep: 'id' })
                  },
                },
                {
                  lbl: 'Descartar',
                  cls: 'btn-ghost',
                  off: false,
                  tip: '',
                  go: function () {
                    saveMan(
                      MAN.filter(function (m) {
                        return m.id !== curM.id
                      }),
                    )
                    self.setState({ maOpen: null })
                  },
                },
              ]
            : [
                {
                  lbl: 'Cerrar',
                  cls: 'btn-ghost',
                  off: false,
                  tip: '',
                  go: function () {
                    self.setState({ maOpen: null })
                  },
                },
              ]
        foot = 'Borrador: todavía no se propone ni se usa.'
      } else if (curM.st === 'p') {
        if (curM.maker === ME) {
          acts = [
            {
              lbl: 'Aprobar',
              cls: 'btn-accent',
              off: true,
              tip: 'Cuatro ojos: no puedes aprobar lo que propusiste',
              go: function () {},
            },
            {
              lbl: 'Retirar',
              cls: 'btn-ghost',
              off: false,
              tip: '',
              go: function () {
                saveMan(
                  MAN.filter(function (m) {
                    return m.id !== curM.id
                  }),
                )
                self.setState({ maOpen: null })
              },
            },
          ]
          foot = 'Lo propusiste tú: el sistema rechaza que lo apruebes; lo aprueba otra persona.'
        } else if (role !== 'head') {
          acts = [
            {
              lbl: 'Aprobar',
              cls: 'btn-accent',
              off: true,
              tip: 'Lo aprueba el Head del BPO',
              go: function () {},
            },
          ]
          foot = 'Lo aprueba el Head del BPO.'
        } else {
          acts = [
            {
              lbl: 'Aprobar ' + W,
              cls: 'btn-accent',
              off: false,
              tip: '',
              go: function () {
                saveMan(
                  MAN.map(function (m) {
                    return m.id === curM.id
                      ? Object.assign({}, m, {
                          st: 'v',
                          checker: ME,
                          hist: m.hist.concat([
                            [
                              ME +
                                ' aprobó el ' +
                                W +
                                ' · cuatro ojos' +
                                (isChg
                                  ? ' · nueva versión vigente desde ' +
                                    self.fdt(m.vig) +
                                    '; la anterior queda en el historial'
                                  : ''),
                              nowT,
                            ],
                          ]),
                        })
                      : m
                  }),
                )
              },
            },
            {
              lbl: 'Rechazar',
              cls: 'btn-secondary',
              off: false,
              tip: '',
              go: function () {
                saveMan(
                  MAN.map(function (m) {
                    return m.id === curM.id
                      ? Object.assign({}, m, {
                          st: 'x',
                          checker: ME,
                          hist: m.hist.concat([[ME + ' rechazó el ' + W, nowT]]),
                        })
                      : m
                  }),
                )
              },
            },
          ]
          foot =
            'Revisa ' +
            (isChg ? 'el valor anterior y el propuesto' : 'los datos') +
            ' y la evidencia antes de aprobar.'
        }
      } else {
        acts = [
          {
            lbl: 'Cerrar',
            cls: 'btn-ghost',
            off: false,
            tip: '',
            go: function () {
              self.setState({ maOpen: null })
            },
          },
        ]
        foot =
          curM.st === 'v'
            ? isChg
              ? 'Aprobado: la ficha ya muestra el valor nuevo.'
              : 'Aprobado: ya se usa para valorizar.'
            : 'Rechazado: no se usa.'
      }
    }
    const prevStored =
      curM && curM.prep
        ? this.RDK().map(function (k) {
            const v = curM.prep[k[0]],
              st = S[v[0]]
            return { l: k[2], st: st[0], c: st[1], d: v[1] }
          })
        : prev
    const nPend = MAN.filter(function (m) {
      return m.st === 'p'
    }).length
    return {
      roles: [
        ['asis', 'Analista 03 · crea'],
        ['head', 'Head del BPO · aprueba'],
      ].map(function (r) {
        return {
          lbl: r[1],
          on: String(role === r[0]),
          pick: function () {
            self.setState({ maRole: r[0] })
          },
        }
      }),
      openNew: function () {
        self.setState({ maOpen: 'new', mf: null, mfId: null, mstep: 'id' })
      },
      close: function () {
        self.setState({ maOpen: null, mf: null, mfId: null })
      },
      open: !!this.state.maOpen,
      title: isNew
        ? this.state.mfId
          ? 'Borrador ' + this.state.mfId
          : 'Nuevo activo'
        : isChg
          ? 'Cambio en ' + curM.nemo + ': ' + curM.campo
          : f.name || f.nemo,
      sub: isNew
        ? 'Buscar o crear identidad → perfil económico → términos → evidencia → vista previa. Lo creas tú y lo aprueba otra persona.'
        : (isChg ? curM.name : f.nemo) +
          ' · propuesto por ' +
          (curM ? curM.maker + ' a las ' + curM.at : ''),
      cur: curM
        ? { stLbl: SL[curM.st][0], stCls: SL[curM.st][1] }
        : { stLbl: 'Queda por aprobar', stCls: 'c-stale' },
      kindLbl: isChg ? 'Propuesta de cambio' : 'Creación manual',
      fromCase: !!f.caseRef && !isChg,
      caseRef: f.caseRef,
      fields: fields,
      ro: ro,
      isChg: isChg,
      notChg: !isChg,
      steps: STEPS.map(function (x, i) {
        return {
          n: String(i + 1),
          l: x[1],
          on: String(step === x[0]),
          m: stepMiss[x[0]] ? String(stepMiss[x[0]]) : '',
          hasM: !!stepMiss[x[0]],
          pick: function () {
            self.setState({ mstep: x[0] })
          },
        }
      }),
      isNewF: isNew,
      isPv: step === 'pv',
      notPv: step !== 'pv',
      pfNote: step === 'pf' || step === 'tr' ? pfNote : '',
      hasPfNote: (step === 'pf' || step === 'tr') && !!pfNote,
      trEmpty: step === 'tr' && !FD.tr.length,
      trEmptyTxt: isX
        ? 'Perfil no habilitado: no hay términos que capturar todavía.'
        : 'Este perfil no tiene términos contractuales: el saldo o la cantidad son datos de la posición.',
      hasAdv: nAdv > 0 && isNew,
      advL: showAdv
        ? 'Ocultar términos avanzados'
        : 'Mostrar ' + nAdv + ' términos avanzados (modelo Pivolt)',
      advTg: function () {
        self.setState({ mAdv: !showAdv })
      },
      prev: isNew ? prev : prevStored,
      at: at || { ok: false, why: '' },
      hasAt: !!at && isNew && (step === 'tr' || step === 'pv'),
      atOk: !!(at && at.ok),
      atMiss: !!(at && !at.ok),
      flows: flows,
      hasFlows: flows.length > 0,
      noAtFlows: false,
      flowNote: flowNote,
      termsMiss: mT.length ? 'Términos que faltan para calcular: ' + mT.join(', ') + '.' : '',
      hasTermsMiss: !!mT.length && isNew,
      pvSum: [
        ['Activo', (f.name || '—') + ' · ' + (f.nemo || '—')],
        [
          'Identificadores',
          [f.isin ? 'ISIN ' + f.isin : '', f.oid, f.mic ? 'listing ' + f.mic : '']
            .filter(Boolean)
            .join(' · ') || 'sólo código',
        ],
        ['Perfil', f.tipo + ' · ' + f.cls + (f.sub ? ' · propia: ' + f.sub : '')],
        [
          'Monedas',
          'denominación ' +
            f.ccy +
            ' · liquidación ' +
            (f.ccyLiq === 'Igual a la denominación' ? (f.ccy === 'UF' ? 'CLP' : f.ccy) : f.ccyLiq),
        ],
        [
          'Evidencia',
          (f.ev || '—') + (f.pag ? ' · ' + f.pag : '') + ' · vigente desde ' + this.fdt(f.vig),
        ],
      ].map(function (k) {
        return { k: k[0], v: k[1] }
      }),
      chg: isChg
        ? [
            ['Campo', curM.campo],
            ['Valor anterior', curM.ant],
            ['Valor propuesto', curM.nue],
            ['Vigente desde', this.fdt(curM.vig)],
            ['Tipo de cambio', curM.ckind],
            ['Impacto', curM.impact],
            ['Evidencia', curM.ev],
            ['Motivo', curM.mot || '—'],
          ].map(function (k) {
            return { k: k[0], v: k[1] }
          })
        : [],
      hasDup: !!dupA && isNew,
      dup: dupA
        ? 'Ya existe un activo con el código ' +
          f.nemo +
          (dupA.id && String(dupA.id).indexOf('A-M') === 0
            ? ' (alta manual ' + dupA.id + ')'
            : ' en el maestro') +
          ': búscalo antes de crear otro.'
        : '',
      hasHist: !!curM,
      hist: curM
        ? curM.hist.map(function (h) {
            return { t: h[0], at: h[1] }
          })
        : [],
      acts: acts,
      foot: foot,
      tApr: String(s.view === 'apr'),
      isApr: s.view === 'apr',
      goApr: function () {
        self.setState({ view: 'apr' })
      },
      nPend: String(nPend),
      none: MAN.length === 0,
      list: MAN.map(function (m) {
        const chg = m.kind === 'chg'
        return {
          name: m.name || m.nemo,
          ids: chg
            ? m.nemo + ' · ' + m.campo + ': ' + m.ant + ' → ' + m.nue
            : m.nemo + (m.isin ? ' · ' + m.isin : ''),
          tipo: chg ? 'Cambio de condición' : OLD[m.tipo] || m.tipo,
          cc: chg ? m.ckind : m.cls + ' · ' + m.ccy,
          issuer: m.issuer || '—',
          src: chg ? 'vigente desde ' + self.fdt(m.vig) : m.src || '—',
          freq: chg ? m.ev : m.freq || '',
          maker: m.maker,
          at: m.at + (m.checker ? ' · revisó ' + m.checker : ''),
          stLbl: SL[m.st][0],
          stCls: SL[m.st][1],
          open: function () {
            self.setState({ maOpen: m.id })
          },
        }
      }),
    }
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
      }).length,
      nImp = all.filter(function (a) {
        return a.est === 'act' && self.imp(a)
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
      if (isDef && s.pur && !(a.est === 'act' && self.imp(a, s.pur))) return false
      const f = s.filter
      if (f === 'all') return true
      if (f === 'miss') return a.est === 'act' && (isDef ? self.imp(a) : miss(a))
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
      const r = Object.assign(self.rdRow(a), {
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
          self.setState({
            sel: a.id,
            dtab: 'res',
            full: false,
            tk: false,
            chg: null,
            cctx: 'ctr',
            chz: 'vto',
            cty: 'all',
            cvw: 'int',
          })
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
      })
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
          t: nImp + ' con un impedimento',
          s: 'falta un término o la identidad está en conflicto · el propósito afectado queda bloqueado',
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
        nImp > 0
          ? nAct -
            nImp +
            ' de ' +
            nAct +
            ' activos vigentes están listos para lo que aplica; ' +
            nImp +
            ' tienen un impedimento concreto.'
          : 'Todos los activos vigentes están listos para los propósitos que aplican.'
    else if (view === 'apr') {
      const MM = this.state.man || [],
        np = MM.filter(function (m) {
          return m.st === 'p'
        }).length,
        nb = MM.filter(function (m) {
          return m.st === 'b'
        }).length,
        nc = MM.filter(function (m) {
          return m.kind === 'chg'
        }).length
      headline = MM.length
        ? np +
          ' ' +
          this.pl(np, 'propuesta espera', 'propuestas esperan') +
          ' aprobación' +
          (nb
            ? ' y ' +
              nb +
              ' ' +
              this.pl(nb, 'borrador sigue', 'borradores siguen') +
              ' abierto' +
              (nb > 1 ? 's' : '')
            : '') +
          '.'
        : 'No hay altas ni cambios propuestos.'
    } else if (isMkt)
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
      view === 'apr'
        ? 'Altas manuales y cambios de condiciones · cuatro ojos: quien propone no aprueba · se guardan en este navegador'
        : (isMkt
            ? 'Datos de mercado · opcional: varenne no depende de esta vista para cuadrar'
            : isAttr
              ? 'Complétalos aquí o pídele a varenne un cambio en lote'
              : 'Preparación por propósito: identidad, términos para valorizar, flujos calculables y apto para publicar, cada uno con su evaluación') +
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
      ma: this.maVals(),
      cf: this.cfVals(sa, all),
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
      showPillBtn: !isAttr && view !== 'apr',
      showPills: s.pills && !isAttr && view !== 'apr',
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
        self.setState({ sel: 0, tk: false, full: false, chg: null })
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
