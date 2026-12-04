// @ts-nocheck
// Origen: Movimientos.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = {
      dtOpen: false,
      mode: 'p',
      per: 'mes',
      date: '2026-09-22',
      from: '2026-09-01',
      to: '2026-09-22',
      calY: 2026,
      calM: 8,
      view: 'lista',
      pills: true,
      filter: 'all',
      types: {
        Aporte: true,
        Retiro: true,
        Compra: true,
        Venta: true,
        Dividendo: true,
        Interés: true,
        Comisión: true,
        Transferencia: true,
      },
      client: 'all',
      acct: 'all',
      sel: 0,
      cls: 'Aporte',
      ov: {},
      prevOv: null,
      toast: '',
      toastId: 0,
      toastUndo: false,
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

  /* ---------- utilidades de fecha (días desde 1970, solo cálculo; "hoy" es fija) ---------- */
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
  sg(x, d) {
    const z = Math.abs(x).toFixed(d) === (0).toFixed(d)
    return (z ? '' : x > 0 ? '+' : '−') + this.fx(Math.abs(x), d)
  }
  pl(n, a, b) {
    return n === 1 ? a : b
  }
  hx(n) {
    const s = ((n * 2654435761) >>> 0).toString(16)
    return 'sha256 ' + s.slice(0, 4) + '…' + s.slice(-4)
  }

  /* ---------- 31 movimientos de ejemplo: 25 de sep (1 al 21) y 6 de agosto; montos en M CLP, siempre en días hábiles ---------- */
  data() {
    const M = function (
      id,
      d,
      v,
      acc,
      client,
      type,
      inst,
      ids,
      qty,
      px,
      amt,
      ccy,
      st,
      cust,
      line,
      why,
      extra,
    ) {
      return Object.assign(
        {
          id: id,
          d: d,
          v: v,
          acc: acc,
          client: client,
          type: type,
          inst: inst,
          ids: ids,
          qty: qty,
          px: px,
          amt: amt,
          ccy: ccy,
          st: st,
          cust: cust,
          line: line,
          why: why,
        },
        extra || {},
      )
    }
    const CJ = ['Caja CLP', 'BTG · cuenta corriente'],
      CU = ['Caja USD', 'Credicorp · cuenta USD']
    return [
      M(
        1,
        '2026-09-21',
        '2026-09-21',
        'ACC-1180',
        'Familia Rojas',
        'Aporte',
        CJ[0],
        CJ[1],
        '—',
        '—',
        120.0,
        'CLP',
        'done',
        'BTG',
        3,
        'Aporte registrado con la instrucción del 18 sep. Cuenta como flujo, no como rentabilidad.',
      ),
      M(
        2,
        '2026-09-21',
        '2026-09-23',
        'ACC-4102',
        'Familia Undurraga',
        'Compra',
        'Banco de Chile · acción',
        'CL0000000019 · CHILE',
        '180.000',
        '134,10',
        -24.1,
        'CLP',
        'pend',
        'MBI',
        11,
        'Operada el 21 sep; liquida el 23 sep (T+2). Si ese día no aparece la salida de caja, pasa a «No cuadra con la cartola».',
      ),
      M(
        3,
        '2026-09-21',
        '2026-09-21',
        'ACC-2905',
        'Familia Bravo Contreras',
        '',
        CU[0],
        CU[1],
        '—',
        '—',
        9.3,
        'USD',
        'uncl',
        'Credicorp',
        2,
        'La glosa de la cartola dice «INT DEP» y el monto coincide con el devengo del depósito USD a 60 días.',
        { proposal: 'Interés' },
      ),
      M(
        4,
        '2026-09-18',
        '2026-09-18',
        'ACC-4471',
        'Familia Aliaga',
        'Retiro',
        'Fondo Moneda Renta CLP · serie I',
        'CL0001877211 · MONRENTA-I',
        '1.140,0000',
        '1.052,77',
        -1.2,
        'CLP',
        'q',
        'BTG',
        14,
        'Rescate fuera del mandato. Hay una pregunta de varenne abierta a la firma; vence hoy a las 18:00.',
      ),
      M(
        5,
        '2026-09-18',
        '2026-09-18',
        'ACC-3310',
        'Inversiones Pehuén',
        '',
        'SQM-B · acción',
        'CL0000000423 · SQM-B',
        '—',
        '—',
        0.7,
        'CLP',
        'uncl',
        'MBI',
        7,
        'Coincide con el hecho esencial de SQM del 3 sep: dividendo provisorio pagado el 18 sep.',
        { proposal: 'Dividendo' },
      ),
      M(
        6,
        '2026-09-17',
        '2026-09-21',
        'ACC-2210',
        'Fundación Lirquén',
        'Compra',
        'Bono BTP-0450-03-30',
        'CL0002430711 · BTP0450330',
        '200',
        '101,19',
        -20.2,
        'CLP',
        'open',
        'Credicorp',
        9,
        'La posición aparece el 17 sep y la liquidación T+2 vencía el 21 sep, pero la salida de caja no está en la cartola del 21 sep. Puede ser un atraso del custodio o una omisión.',
      ),
      M(
        7,
        '2026-09-18',
        '2026-09-18',
        'ACC-2210',
        'Fundación Lirquén',
        '',
        'Bono BCU-0300-01-28',
        'CL0002331872 · BCU0300128',
        '200',
        '98,41',
        0.0,
        'UF',
        'uncl',
        'Credicorp',
        4,
        'Entrada de 200 unidades sin monto: coincide con las 200 que faltan en BTG el mismo día. Hay una pregunta de varenne abierta (vence el 24 sep).',
        { proposal: 'Transferencia' },
      ),
      M(
        8,
        '2026-09-18',
        '2026-09-22',
        'ACC-1180',
        'Familia Rojas',
        'Compra',
        'Vanguard Total Stock Market ETF',
        'US9229087690 · VTI',
        '120',
        '296,80',
        -33.3,
        'USD',
        'pend',
        'Credicorp',
        6,
        'Operada el 18 sep con liquidación T+2 el 22 sep. Si el 22 sep no aparece la salida de caja, pasa a «No cuadra con la cartola» y se pregunta al custodio.',
      ),
      M(
        9,
        '2026-09-18',
        '2026-09-18',
        'ACC-1512',
        'Sucesión Lagos',
        'Comisión',
        'Comisión de administración · sep',
        'Pondera',
        '—',
        '—',
        -0.4,
        'CLP',
        'done',
        'BTG',
        1,
        'Comisión mensual según contrato: 0,25 % anual sobre el AUM al 31 ago.',
      ),
      M(
        10,
        '2026-09-17',
        '2026-09-17',
        'ACC-3721',
        'Agrícola Nahuelbuta',
        'Aporte',
        CJ[0],
        CJ[1],
        '—',
        '—',
        200.0,
        'CLP',
        'done',
        'BTG',
        2,
        'Aporte sobre el umbral, firmado por CC el 17 sep a las 18:40.',
      ),
      M(
        11,
        '2026-09-17',
        '2026-09-17',
        'ACC-2044',
        'Familia Montt',
        'Interés',
        'Depósito a plazo Banco Estado 90 d',
        'DPF-BE-2026-0812',
        '—',
        '—',
        1.1,
        'CLP',
        'done',
        'BTG',
        5,
        'Devengo mensual del depósito.',
      ),
      M(
        12,
        '2026-09-16',
        '2026-09-16',
        'ACC-5001',
        'Familia Echeverría',
        'Aporte',
        CJ[0],
        CJ[1],
        '—',
        '—',
        1900.0,
        'CLP',
        'done',
        'BTG',
        1,
        'Aporte inicial del cliente nuevo. Firmado por CC. La cartola del custodio aún no llega para conciliar la posición.',
      ),
      M(
        13,
        '2026-09-15',
        '2026-09-15',
        'ACC-4471',
        'Familia Aliaga',
        'Retiro',
        CJ[0],
        CJ[1],
        '—',
        '—',
        -310.0,
        'CLP',
        'done',
        'BTG',
        3,
        'Retiro instruido por la familia el 11 sep; firmado por CC. Aparece en «Clientes a mirar» del head.',
      ),
      M(
        14,
        '2026-09-15',
        '2026-09-17',
        'ACC-1180',
        'Familia Rojas',
        'Venta',
        'iShares Core MSCI EM',
        'US46434G1031 · IEMG',
        '400',
        '61,90',
        23.1,
        'USD',
        'done',
        'Credicorp',
        8,
        'Venta liquidada el 17 sep; la caja USD cuadra.',
      ),
      M(
        15,
        '2026-09-01',
        '2026-09-01',
        'ACC-2044',
        'Familia Montt',
        'Aporte',
        CJ[0],
        CJ[1],
        '—',
        '—',
        85.0,
        'CLP',
        'done',
        'BTG',
        1,
        'Aporte mensual programado.',
      ),
      M(
        16,
        '2026-09-02',
        '2026-09-04',
        'ACC-4480',
        'Inmobiliaria Cuncumén',
        'Compra',
        'Banco de Chile · acción',
        'CL0000000019 · CHILE',
        '120.000',
        '133,20',
        -16.0,
        'CLP',
        'done',
        'MBI',
        2,
        'Compra liquidada el 4 sep; la posición y la caja cuadran con la cartola de MBI.',
      ),
      M(
        17,
        '2026-09-03',
        '2026-09-07',
        'ACC-4102',
        'Familia Undurraga',
        'Venta',
        'SQM-B · acción',
        'CL0000000423 · SQM-B',
        '350',
        '50.980,00',
        17.8,
        'CLP',
        'done',
        'MBI',
        3,
        'Venta liquidada el 7 sep (T+2); cuadra con la cartola.',
      ),
      M(
        18,
        '2026-09-04',
        '2026-09-04',
        'ACC-2905',
        'Familia Bravo Contreras',
        'Interés',
        CU[0],
        CU[1],
        '—',
        '—',
        2.2,
        'USD',
        'done',
        'Credicorp',
        1,
        'Interés de la cuenta USD según la cartola de Credicorp.',
      ),
      M(
        19,
        '2026-09-08',
        '2026-09-08',
        'ACC-3721',
        'Agrícola Nahuelbuta',
        'Retiro',
        CJ[0],
        CJ[1],
        '—',
        '—',
        -140.0,
        'CLP',
        'done',
        'BTG',
        2,
        'Retiro instruido el 4 sep; firmado por CC.',
      ),
      M(
        20,
        '2026-09-09',
        '2026-09-10',
        'ACC-3390',
        'Fundación Río Claro',
        'Compra',
        'Fondo Moneda Renta CLP · serie I',
        'CL0001877211 · MONRENTA-I',
        '189.500,0000',
        '1.052,77',
        -199.5,
        'CLP',
        'done',
        'BTG',
        4,
        'Suscripción de cuotas liquidada el 10 sep; firmada por CC.',
      ),
      M(
        21,
        '2026-09-10',
        '2026-09-10',
        'ACC-1180',
        'Familia Rojas',
        'Dividendo',
        'Vanguard Total Stock Market ETF',
        'US9229087690 · VTI',
        '—',
        '—',
        3.4,
        'USD',
        'done',
        'Credicorp',
        2,
        'Dividendo trimestral de VTI pagado en la cuenta USD.',
      ),
      M(
        22,
        '2026-09-11',
        '2026-09-15',
        'ACC-3310',
        'Inversiones Pehuén',
        'Compra',
        'Fondo Small Cap Chile · serie A',
        'CL0001920045 · SMALLCAP-A',
        '19.800,0000',
        '2.121,22',
        -42.0,
        'CLP',
        'done',
        'BTG',
        3,
        'Suscripción liquidada el 15 sep; firmada por CC.',
      ),
      M(
        23,
        '2026-09-16',
        '2026-09-16',
        'ACC-3310',
        'Inversiones Pehuén',
        'Transferencia',
        'SQM-B · acción',
        'CL0000000423 · SQM-B',
        '4.100',
        '—',
        0.0,
        'CLP',
        'done',
        'BTG → MBI',
        6,
        'Traspaso entre custodios clasificado con el ticket SUP-0409. No cambia la caja consolidada.',
      ),
      M(
        24,
        '2026-09-07',
        '2026-09-09',
        'ACC-2905',
        'Familia Bravo Contreras',
        'Compra',
        'Vanguard Total Stock Market ETF',
        'US9229087690 · VTI',
        '90',
        '291,10',
        -24.5,
        'USD',
        'done',
        'Credicorp',
        2,
        'Compra liquidada el 9 sep; la caja USD cuadra.',
      ),
      M(
        25,
        '2026-09-02',
        '2026-09-02',
        'ACC-2210',
        'Fundación Lirquén',
        'Retiro',
        CJ[0],
        CJ[1],
        '—',
        '—',
        -102.8,
        'CLP',
        'done',
        'BTG',
        4,
        'Retiro programado para gastos operacionales de la fundación.',
      ),
      M(
        26,
        '2026-08-12',
        '2026-08-12',
        'ACC-2210',
        'Fundación Lirquén',
        'Compra',
        'Depósito a plazo Banco Estado 90 d',
        'DPF-BE-2026-0812',
        '—',
        '—',
        -1500.0,
        'CLP',
        'done',
        'BTG',
        2,
        'Depósito a plazo a 90 días con la caja de la fundación; devengo diario.',
      ),
      M(
        27,
        '2026-08-14',
        '2026-08-14',
        'ACC-3310',
        'Inversiones Pehuén',
        'Aporte',
        CJ[0],
        CJ[1],
        '—',
        '—',
        60.0,
        'CLP',
        'done',
        'BTG',
        1,
        'Aporte registrado con la instrucción del 12 ago.',
      ),
      M(
        28,
        '2026-08-20',
        '2026-08-20',
        'ACC-1180',
        'Familia Rojas',
        'Dividendo',
        'Fondo Inmobiliario Rentas IV · serie B',
        'CL0002189034 · FIRENTIV-B',
        '—',
        '—',
        3.9,
        'CLP',
        'done',
        'BTG',
        3,
        'Reparto trimestral del fondo inmobiliario.',
      ),
      M(
        29,
        '2026-08-21',
        '2026-08-21',
        'ACC-3390',
        'Fundación Río Claro',
        'Aporte',
        CJ[0],
        CJ[1],
        '—',
        '—',
        250.0,
        'CLP',
        'done',
        'BTG',
        2,
        'Aporte firmado por CC el 21 ago.',
      ),
      M(
        30,
        '2026-08-27',
        '2026-08-27',
        'ACC-4471',
        'Familia Aliaga',
        'Retiro',
        CJ[0],
        CJ[1],
        '—',
        '—',
        -120.0,
        'CLP',
        'done',
        'BTG',
        2,
        'Retiro instruido por la familia el 24 ago; firmado por CC.',
      ),
      M(
        31,
        '2026-08-31',
        '2026-08-31',
        'ACC-1180',
        'Familia Rojas',
        'Comisión',
        'Comisión de administración · ago',
        'Pondera',
        '—',
        '—',
        -2.0,
        'CLP',
        'done',
        'BTG',
        1,
        'Comisión mensual según contrato: 0,25 % anual sobre el AUM al 31 jul.',
      ),
    ]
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
        id: 'phoy',
        m: 'p',
        name: 'Hoy',
        range: '22 sep',
        set: { from: '2026-09-22', to: '2026-09-22' },
      },
      {
        id: 'payer',
        m: 'p',
        name: 'Ayer',
        range: '21 sep',
        set: { from: '2026-09-21', to: '2026-09-21' },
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
    ]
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
          ;(sx.resets || []).forEach(function (k) {
            nf[k] = 'all'
          })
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

  /* histórico de movimientos: los de agosto y septiembre de las otras vistas, más todo lo anterior desde el 2 ene 2025 */
  hxGen() {
    if (this._hxg) return this._hxg
    const self = this
    let a = 977
    const r = function () {
      a = (a + 0x6d2b79f5) >>> 0
      let t = a
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    const pick = function (arr) {
      return arr[Math.floor(r() * arr.length)]
    }
    const CLS = [
      ['Familia Rojas', 'ACC-1180', ['BTG', 'Credicorp', 'MBI']],
      ['Fundación Lirquén', 'ACC-2210', ['BTG', 'Credicorp']],
      ['Familia Aliaga', 'ACC-4471', ['BTG', 'Credicorp']],
      ['Inversiones Pehuén', 'ACC-3310', ['BTG', 'MBI']],
      ['Familia Undurraga', 'ACC-4102', ['MBI', 'Credicorp']],
      ['Familia Bravo Contreras', 'ACC-2905', ['Credicorp', 'BTG']],
      ['Agrícola Nahuelbuta', 'ACC-3721', ['BTG']],
      ['Sucesión Lagos', 'ACC-1512', ['BTG']],
      ['Familia Montt', 'ACC-2044', ['BTG']],
      ['Fundación Río Claro', 'ACC-3390', ['BTG']],
      ['Inmobiliaria Cuncumén', 'ACC-4480', ['MBI']],
    ]
    const INS = {
      BTG: [
        ['Fondo Moneda Renta CLP · serie I', 'CL0001877211 · MONRENTA-I', 'CLP', 1000, 4, 1],
        ['Fondo Small Cap Chile · serie A', 'CL0001920045 · SMALLCAP-A', 'CLP', 2050, 4, 1],
        ['Fondo Inmobiliario Rentas IV · serie B', 'CL0002189034 · FIRENTIV-B', 'CLP', 1240, 4, 1],
      ],
      MBI: [
        ['Banco de Chile · acción', 'CL0000000019 · CHILE', 'CLP', 118, 0, 2],
        ['SQM-B · acción', 'CL0000000423 · SQM-B', 'CLP', 52500, 0, 2],
      ],
      Credicorp: [
        ['Vanguard Total Stock Market ETF', 'US9229087690 · VTI', 'USD', 262, 0, 2],
        ['Bono BTP-0450-03-30', 'CL0002430711 · BTP0450330', 'CLP', 100.6, 0, 2],
        ['Fondo Deuda Latam USD · serie B', 'CL0001993302 · DEUDALAT-B', 'USD', 10.9, 4, 1],
      ],
    }
    const CJ = {
      BTG: ['Caja CLP', 'BTG · cuenta corriente', 'CLP'],
      MBI: ['Caja CLP', 'MBI · cuenta corriente', 'CLP'],
      Credicorp: ['Caja USD', 'Credicorp · cuenta USD', 'USD'],
    }
    const TW = [
      ['Compra', 0.25],
      ['Venta', 0.16],
      ['Aporte', 0.16],
      ['Retiro', 0.12],
      ['Dividendo', 0.1],
      ['Interés', 0.08],
      ['Comisión', 0.09],
      ['Transferencia', 0.04],
    ]
    const ty = function () {
      let x = r()
      for (let i = 0; i < TW.length; i++) {
        x -= TW[i][1]
        if (x <= 0) return TW[i][0]
      }
      return 'Compra'
    }
    const addBd = function (n, k) {
      while (k > 0) {
        n++
        if (self.isBd(n)) k--
      }
      return n
    }
    const MN = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
    const out = [],
      N1 = this.dn('2025-01-02'),
      N2 = this.dn('2026-07-31')
    let id = 1000
    for (let n = N1; n <= N2; n++) {
      if (!this.isBd(n)) continue
      const k = Math.floor(r() * 4.6)
      for (let j = 0; j < k; j++) {
        const c = pick(CLS),
          cust = pick(c[2]),
          t = ty(),
          cj = CJ[cust]
        let m
        const fxr = function (ccy) {
          return ccy === 'USD' ? 0.9 + r() * 0.06 : 1
        }
        if (t === 'Compra' || t === 'Venta') {
          const it = pick(INS[cust]),
            px = it[3] * (0.88 + r() * 0.2)
          let q = it[4]
            ? Math.round((2000 + r() * 160000) * 10000) / 10000
            : it[3] > 10000
              ? Math.round(50 + r() * 900)
              : it[2] === 'USD'
                ? Math.round(20 + r() * 400)
                : it[0].indexOf('Bono') === 0
                  ? Math.round(20 + r() * 300)
                  : Math.round(10 + r() * 400) * 1000
          let amt =
            ((q * px * (it[0].indexOf('Bono') === 0 ? 1000 : 1)) / 1e6) *
            (it[2] === 'USD' ? 934.18 * fxr('USD') : 1)
          amt = (Math.round(amt * 10) / 10) * (t === 'Compra' ? -1 : 1)
          m = {
            type: t,
            inst: it[0],
            ids: it[1],
            ccy: it[2],
            qtyN: q,
            qty: self.fx(q, it[4]),
            px: self.fx(px, 2),
            amt: amt,
            vn: addBd(n, it[5]),
            why:
              (t === 'Compra' ? 'Compra' : 'Venta') +
              ' liquidada; posición y caja cuadran con la cartola de ' +
              cust +
              '.',
          }
        } else if (t === 'Aporte' || t === 'Retiro') {
          const amt = (Math.round((15 + r() * 380) * 10) / 10) * (t === 'Retiro' ? -1 : 1)
          m = {
            type: t,
            inst: cj[0],
            ids: cj[1],
            ccy: cj[2],
            qtyN: null,
            qty: '—',
            px: '—',
            amt: amt,
            vn: n,
            why: t + ' instruido por el cliente; firmado por CC.',
          }
        } else if (t === 'Dividendo') {
          const it = pick(INS[cust])
          m = {
            type: t,
            inst: it[0],
            ids: it[1],
            ccy: it[2],
            qtyN: null,
            qty: '—',
            px: '—',
            amt: Math.round((0.3 + r() * 7) * 10) / 10,
            vn: n,
            why: 'Reparto pagado en la cuenta; cuadra con la cartola.',
          }
        } else if (t === 'Interés') {
          m =
            r() < 0.5
              ? { type: t, inst: 'Depósito a plazo Banco Estado', ids: 'DPF · BTG', ccy: 'CLP' }
              : { type: t, inst: cj[0], ids: cj[1], ccy: cj[2] }
          Object.assign(m, {
            qtyN: null,
            qty: '—',
            px: '—',
            amt: Math.round((0.2 + r() * 2.8) * 10) / 10,
            vn: n,
            why: 'Devengo según la cartola del custodio.',
          })
        } else if (t === 'Comisión') {
          const mo = new Date(n * 86400000).getUTCMonth()
          m = {
            type: t,
            inst: 'Comisión de administración · ' + MN[mo],
            ids: 'Contrato de administración',
            ccy: 'CLP',
            qtyN: null,
            qty: '—',
            px: '—',
            amt: -Math.round((0.2 + r() * 2.6) * 10) / 10,
            vn: n,
            why: 'Comisión mensual según contrato.',
          }
        } else {
          const it = INS.MBI[Math.floor(r() * 2)],
            q = Math.round(200 + r() * 5000)
          m = {
            type: t,
            inst: it[0],
            ids: it[1],
            ccy: 'CLP',
            qtyN: q,
            qty: self.fx(q, 0),
            px: '—',
            amt: 0,
            vn: n,
            why: 'Traspaso entre custodios; no cambia la caja consolidada.',
          }
          m.custT = 'BTG → MBI'
        }
        out.push(
          Object.assign(m, {
            id: id++,
            dn: n,
            client: c[0],
            acc: c[1],
            cust: m.custT || cust,
            st: 'done',
            line: 1 + Math.floor(r() * 14),
          }),
        )
      }
    }
    this._hxg = out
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
      vHist: String(isH),
      goHist: function () {
        self.setState({ view: 'hist', sel: 0 })
      },
    }
    if (!isH) return o
    const STN = {
        done: 'Cuadrado',
        uncl: 'Por clasificar',
        q: 'En pregunta',
        open: 'No cuadra con la cartola',
        pend: 'Por liquidar',
      },
      CH = { done: 'ok', uncl: 'resp', q: 'wait', open: 'err', pend: 'pend' }
    const pq = function (t) {
      if (!t || t === '—') return null
      const v = parseFloat(String(t).replace(/\./g, '').replace(',', '.'))
      return isNaN(v) ? null : v
    }
    const cur = this.data().map(function (m) {
      const ov = s.ov[m.id],
        x = Object.assign({}, m)
      if (ov) {
        x.st = ov.st
        if (ov.type) x.type = ov.type
        x.why = ov.why
      }
      return Object.assign(x, { dn: self.dn(m.d), vn: self.dn(m.v), qtyN: pq(m.qty) })
    })
    const recs = cur.concat(this.hxGen()).map(function (m) {
      return Object.assign({}, m, {
        ord: m.id,
        type: m.type || 'Sin tipo',
        stN: STN[m.st],
        firm: self.firmOf(m.client),
        accL: m.acc + ' · ' + m.client,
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
    const ht = this.hxTable({
      recs: recs,
      minIso: '2025-01-02',
      maxIso: '2026-09-21',
      unit: ['movimiento', 'movimientos'],
      qph: 'Instrumento, ISIN, cuenta o cliente',
      title: 'Histórico de movimientos',
      sub: 'Todos los movimientos desde el 2 ene 2025 por día de operación, del más nuevo al más antiguo. Montos en M CLP con el dólar del día. Este rango es propio: el selector de fecha de la barra no se aplica aquí.',
      q: function (r) {
        return r.inst + ' ' + r.ids + ' ' + r.acc + ' ' + r.client + ' ' + r.firm + ' ' + r.type
      },
      sels: [
        { k: 'firm', label: 'Cliente', opts: uniq('firm'), resets: ['accL'] },
        {
          k: 'accL',
          label: 'Cuenta',
          all: 'Todas',
          opts: uniq('accL').filter(function (o) {
            const fm = (self.hxS().f || {}).firm
            return !fm || fm === 'all' || self.firmOf(o[0].split(' · ')[1]) === fm
          }),
        },
        { k: 'type', label: 'Tipo', opts: uniq('type') },
        { k: 'stN', label: 'Estado', opts: uniq('stN') },
        { k: 'cust', label: 'Custodio', opts: uniq('cust') },
        { k: 'ccy', label: 'Moneda', all: 'Todas', opts: uniq('ccy') },
      ],
      cols: [
        {
          k: 'dn',
          label: 'Operación',
          num: true,
          w: 'w2',
          cell: function (r) {
            return { t: self.hxFd(r.dn) }
          },
        },
        {
          k: 'vn',
          label: 'Liquidación',
          num: true,
          w: 'w2',
          cell: function (r) {
            return { t: self.hxFd(r.vn), cls: r.vn === r.dn ? 'mut' : '' }
          },
        },
        {
          k: 'accL',
          label: 'Cuenta',
          w: 'w3',
          cell: function (r) {
            return { t: r.acc + ' · ' + r.client, s: 'Cliente: ' + r.firm, cls: 'b' }
          },
        },
        {
          k: 'type',
          label: 'Tipo',
          w: 'w2',
          cell: function (r) {
            return {
              t: r.type,
              s: r.st === 'uncl' && r.proposal ? 'varenne propone: ' + r.proposal : '',
            }
          },
        },
        {
          k: 'inst',
          label: 'Instrumento',
          w: 'w5',
          cell: function (r) {
            return { t: r.inst, s: r.ids }
          },
        },
        {
          k: 'qtyN',
          label: 'Cantidad',
          num: true,
          w: 'w2',
          cell: function (r) {
            return { t: r.qty, cls: r.qtyN == null ? 'mut' : '' }
          },
        },
        {
          k: 'amt',
          label: 'Monto M CLP',
          num: true,
          w: 'w2',
          cell: function (r) {
            return { t: self.sg(r.amt, 1), cls: 'b' + (r.amt < 0 ? ' neg' : '') }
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
          k: 'cust',
          label: 'Custodio',
          w: 'w2',
          cell: function (r) {
            return { t: r.cust }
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
    return Object.assign(o, {
      ht: ht,
      pills: false,
      isLista: false,
      isFlujo: false,
      hasSel: false,
      headline:
        'Histórico de movimientos: ' +
        this.hxNum(recs.length, 0) +
        ' movimientos desde el 2 ene 2025.',
      meta: 'Del más nuevo al más antiguo · filtra por fecha, cliente, tipo, estado, custodio o moneda · ordena con un clic en cada columna · datos de ejemplo con corte al 21 sep 2026',
    })
  }

  /* cliente (la firma a la que varenne le lleva la operación) de cada cuenta */
  firmOf(name) {
    return (
      {
        'Familia Rojas': 'Pondera',
        'Fundación Lirquén': 'Pondera',
        'Familia Aliaga': 'Pondera',
        'Sucesión Lagos': 'Pondera',
        'Familia Montt': 'Pondera',
        'Fundación Río Claro': 'Pondera',
        'Inversiones Pehuén': 'Ameris',
        'Familia Undurraga': 'Ameris',
        'Familia Bravo Contreras': 'Ameris',
        'Agrícola Nahuelbuta': 'Ameris',
        'Familia Echeverría': 'Ameris',
        'Inmobiliaria Cuncumén': 'Ameris',
      }[name] || 'Pondera'
    )
  }
  renderVals() {
    const s = this.state,
      self = this
    const P = this.presets(),
      mode = s.mode,
      CUT = this.dn('2026-09-21'),
      AUG31 = this.dn('2026-08-31')
    /* rango activo */
    let a,
      b,
      rname = ''
    if (mode === 'd') {
      a = b = this.dn(s.date)
    } else {
      const pr = P.filter(function (p) {
        return p.id === s.per && p.m === 'p'
      })[0]
      if (pr) {
        a = this.dn(pr.set.from)
        b = this.dn(pr.set.to)
        rname = pr.name
      } else {
        a = this.dn(s.from)
        b = this.dn(s.to)
        if (a > b) {
          const t = a
          a = b
          b = t
        }
      }
    }
    const rangeShort = a === b ? this.fd(a) : this.fd(a) + ' al ' + this.fd(b)
    let label
    if (mode === 'd')
      label = s.per === 'hoy' ? 'Hoy · 22 sep' : this.fd(a) + (s.per === 'cago' ? ' · cierre' : '')
    else
      label = rname
        ? rname +
          ' · ' +
          P.filter(function (p) {
            return p.id === s.per
          })[0].range
        : rangeShort
    const lc = function (t) {
      return t.charAt(0).toLowerCase() + t.slice(1)
    }
    const phr =
      mode === 'd'
        ? s.per === 'hoy'
          ? 'hoy, 22 sep'
          : 'el ' + this.fd(a)
        : rname === 'Hoy' || rname === 'Ayer'
          ? lc(rname) + ' (' + rangeShort + ')'
          : rname
            ? 'en ' + lc(rname) + ' (' + rangeShort + ')'
            : 'entre el ' + this.fd(a) + ' y el ' + this.fd(b)
    const perText =
      mode === 'd'
        ? s.per === 'hoy'
          ? 'Hoy, 22 sep'
          : this.fd(a)
        : rname
          ? rname + ' (' + rangeShort + ')'
          : rangeShort

    /* movimientos con lo registrado en esta sesión */
    const ST = {
      done: ['ok', 'Cuadrado', 'c-ok'],
      uncl: ['resp', 'Por clasificar', 'c-resp'],
      q: ['wait', 'En pregunta', 'c-wait'],
      open: ['err', 'No cuadra con la cartola', 'c-err'],
      pend: ['pend', 'Por liquidar', 'c-pend'],
    }
    const TYPES = [
      'Aporte',
      'Retiro',
      'Compra',
      'Venta',
      'Dividendo',
      'Interés',
      'Comisión',
      'Transferencia',
    ]
    const all = this.data().map(function (m) {
      const o = s.ov[m.id],
        x = Object.assign({}, m, { dn: self.dn(m.d), vn: self.dn(m.v) })
      if (o) {
        x.st = o.st
        if (o.type) x.type = o.type
        x.why = o.why
      }
      x.big = Math.abs(x.amt) > 20
      return x
    })
    const inRange = all.filter(function (m) {
      return m.dn >= a && m.dn <= b
    })
    const byClient = inRange.filter(function (m) {
      return (
        (s.client === 'all' || self.firmOf(m.client) === s.client) &&
        (s.acct === 'all' || m.acc === s.acct)
      )
    })
    const sumAmt = function (arr) {
      return arr.reduce(function (t, m) {
        return t + m.amt
      }, 0)
    }
    const uncl = byClient.filter(function (m) {
        return m.st === 'uncl'
      }),
      qs = byClient.filter(function (m) {
        return m.st === 'q'
      }),
      opens = byClient.filter(function (m) {
        return m.st === 'open'
      }),
      pends = byClient.filter(function (m) {
        return m.st === 'pend'
      }),
      bigs = byClient.filter(function (m) {
        return m.big
      })
    const f = s.filter
    let rows = byClient.filter(function (m) {
      return (
        f === 'all' ||
        (f === 'uncl' && m.st === 'uncl') ||
        (f === 'q' && m.st === 'q') ||
        (f === 'open' && m.st === 'open') ||
        (f === 'big' && m.big)
      )
    })
    rows = rows.filter(function (m) {
      return m.st === 'uncl' || s.types[m.type]
    })
    rows.sort(function (x, y) {
      return y.dn - x.dn || x.id - y.id
    })
    const sel = all.filter(function (m) {
      return m.id === s.sel
    })[0]

    /* grupos por día */
    const groups = []
    rows.forEach(function (m) {
      let g = groups[groups.length - 1]
      if (!g || g.dn !== m.dn) {
        g = { dn: m.dn, day: self.fd(m.dn), rows: [], n: 0, netV: 0, srcN: 0 }
        groups.push(g)
      }
      g.n++
      g.netV += m.amt
      g.rows.push({
        date: self.fd(m.dn),
        cust: m.cust,
        acc: m.acc,
        client: m.client + ' · ' + self.firmOf(m.client),
        type: m.type || 'Sin tipo',
        typeSub: m.st === 'uncl' ? 'varenne propone: ' + m.proposal : '',
        inst: m.inst,
        ids: m.ids,
        qty: m.qty,
        amt: self.sg(m.amt, 1),
        amtCls: m.amt < 0 ? 'neg' : '',
        ccy: m.ccy,
        sq: ST[m.st][0],
        state: ST[m.st][1],
        big: m.big,
        selStr: String(m.id === s.sel),
        pick: function () {
          self.setState({ sel: m.id === s.sel ? 0 : m.id, cls: m.proposal || 'Aporte' })
        },
      })
    })
    groups.forEach(function (g) {
      g.n = g.n + ' ' + self.pl(g.n, 'movimiento', 'movimientos')
      g.net = self.sg(g.netV, 1)
    })

    /* flujo de caja: suma real de los movimientos del período (por día de operación) */
    const cashEff = function (m) {
      return m.st === 'open' || m.vn > CUT || m.type === 'Transferencia' ? 0 : m.amt
    }
    const base = s.client === 'all' && s.acct === 'all'
    let opening = 0
    if (base) {
      opening = 2410.0
      all.forEach(function (m) {
        const e = cashEff(m)
        if (!e) return
        if (m.dn > AUG31 && m.dn < a) opening += e
        else if (m.dn <= AUG31 && m.dn >= a) opening -= e
      })
    }
    const grp = { ap: 0, re: 0, di: 0, cv: 0, co: 0, pc: 0 }
    byClient.forEach(function (m) {
      const e = cashEff(m)
      if (!e && m.st !== 'uncl') return
      if (m.st === 'uncl') grp.pc += m.amt
      else if (m.type === 'Aporte') grp.ap += e
      else if (m.type === 'Retiro') grp.re += e
      else if (m.type === 'Dividendo' || m.type === 'Interés') grp.di += e
      else if (m.type === 'Compra' || m.type === 'Venta') grp.cv += e
      else if (m.type === 'Comisión') grp.co += e
    })
    const net = grp.ap + grp.re + grp.di + grp.cv + grp.co + grp.pc,
      closing = opening + net
    const steps = [
      ['Aportes', grp.ap, ''],
      ['Retiros', grp.re, ''],
      ['Dividendos e intereses', grp.di, ''],
      ['Compras netas de ventas', grp.cv, ''],
      ['Comisiones y gastos', grp.co, ''],
      ['Por clasificar', grp.pc, 'plum'],
    ]
    let run = opening,
      scale = Math.max(opening, closing, 1)
    const marks = []
    steps.forEach(function (x) {
      const p0 = run
      run += x[1]
      marks.push([p0, run])
      scale = Math.max(scale, p0, run)
    })
    const wfRows = []
    if (base)
      wfRows.push({
        label: 'Caja al inicio · ' + this.fd(a),
        v: this.fx(opening, 1),
        left: 0,
        width: Math.max(0.4, (opening / scale) * 100).toFixed(1),
        cls: 'total',
      })
    steps.forEach(function (x, i) {
      const lo = Math.min(marks[i][0], marks[i][1]),
        w = Math.abs(x[1])
      wfRows.push({
        label: x[0],
        v: self.sg(x[1], 1),
        left: ((lo / scale) * 100).toFixed(1),
        width: (x[1] === 0 ? 0 : Math.max(0.5, (w / scale) * 100)).toFixed(1),
        cls: (x[2] ? x[2] + ' ' : '') + (x[1] === 0 ? 'zero ' : '') + (x[1] > 0 ? 'up' : 'down'),
      })
    })
    wfRows.push({
      label: base
        ? 'Caja al cierre · ' + this.fd(Math.max(a, Math.min(b, CUT)))
        : 'Neto del período',
      v: this.fx(base ? closing : net, 1),
      left: 0,
      width: Math.max(0.4, (Math.abs(base ? closing : net) / scale) * 100).toFixed(1),
      cls: 'total',
    })
    const unsettledP = byClient.filter(function (m) {
        return m.st !== 'open' && m.vn > CUT && m.type !== 'Transferencia'
      }),
      unsettledO = opens
    const trf = byClient.filter(function (m) {
      return m.type === 'Transferencia'
    })
    const memo = []
    if (unsettledP.length)
      memo.push(
        unsettledP.length +
          ' ' +
          this.pl(unsettledP.length, 'movimiento por liquidar', 'movimientos por liquidar') +
          ' (' +
          this.sg(sumAmt(unsettledP), 1) +
          ' M) que liquidan después del corte',
      )
    if (unsettledO.length)
      memo.push(
        unsettledO.length +
          ' ' +
          this.pl(unsettledO.length, 'compra sin salida de caja', 'compras sin salida de caja') +
          ' en la cartola (' +
          this.sg(sumAmt(unsettledO), 1) +
          ' M)',
      )
    let fnote =
      'Suma de los movimientos de ejemplo del período, por día de operación' +
      (base ? '; la caja consolidada es en CLP con el dólar del día (1 USD = 934,18 CLP)' : '') +
      '. Lo por clasificar se muestra aparte y los filtros de la lista no lo cambian.'
    if (memo.length) fnote += ' No incluye ' + memo.join(' ni ') + '.'
    if (trf.length)
      fnote +=
        ' ' +
        trf.length +
        ' ' +
        this.pl(trf.length, 'traspaso entre custodios', 'traspasos entre custodios') +
        ' no cambia' +
        (trf.length > 1 ? 'n' : '') +
        ' la caja.'
    let ftitle
    if (byClient.length === 0) ftitle = 'Sin movimientos en este período: la caja no se movió.'
    else {
      const pos = steps.filter(function (x) {
          return x[1] > 0
        }),
        neg = steps.filter(function (x) {
          return x[1] < 0
        })
      const P2 = pos.reduce(function (t, x) {
          return t + x[1]
        }, 0),
        N2 = neg.reduce(function (t, x) {
          return t + Math.abs(x[1])
        }, 0)
      let top, share, verb
      if (net >= 0) {
        top = pos.slice().sort(function (x, y) {
          return y[1] - x[1]
        })[0]
        share = top ? top[1] / P2 : 0
        verb = 'entró'
      } else {
        top = neg.slice().sort(function (x, y) {
          return x[1] - y[1]
        })[0]
        share = top ? Math.abs(top[1]) / N2 : 0
        verb = 'salió'
      }
      const tail = top
        ? ': ' +
          top[0].toLowerCase() +
          ' son el ' +
          Math.round(share * 100) +
          ' % de lo que ' +
          verb
        : ''
      ftitle = base
        ? 'La caja consolidada ' +
          (net >= 0 ? 'pasó' : 'cayó') +
          ' de ' +
          this.fx(opening, 1) +
          ' a ' +
          this.fx(closing, 1) +
          ' M CLP (' +
          this.sg(net, 1) +
          ')' +
          tail +
          '.'
        : 'El neto de ' +
          (s.acct !== 'all' ? s.acct : s.client) +
          ' en el período es ' +
          this.sg(net, 1) +
          ' M CLP' +
          tail +
          '.'
    }

    /* tiles */
    const aps = byClient.filter(function (m) {
        return m.type === 'Aporte'
      }),
      res = byClient.filter(function (m) {
        return m.type === 'Retiro'
      }),
      dis = byClient.filter(function (m) {
        return m.type === 'Dividendo' || m.type === 'Interés'
      }),
      coms = byClient.filter(function (m) {
        return m.type === 'Comisión'
      })
    const nM = byClient.length
    const tAll = {
      t: nM + ' ' + this.pl(nM, 'movimiento', 'movimientos'),
      s: nM
        ? this.sg(sumAmt(aps), 1) +
          ' aportes · ' +
          this.sg(sumAmt(res), 1) +
          ' retiros · ' +
          this.sg(sumAmt(dis), 1) +
          ' dividendos e intereses · ' +
          this.sg(sumAmt(coms), 1) +
          ' comisiones'
        : 'Ninguno ' + phr,
    }
    const tUncl = {
      t:
        uncl.length +
        ' por clasificar · ' +
        this.fx(
          uncl.reduce(function (t, m) {
            return t + Math.abs(m.amt)
          }, 0),
          1,
        ) +
        ' M CLP',
      s: 'Se muestran aparte del flujo y de la rentabilidad del período',
    }
    const tQ = { t: qs.length + ' en pregunta', s: 'Con consulta abierta a la firma o al cliente' }
    const tOpen = {
      t: opens.length + ' ' + this.pl(opens.length, 'no cuadra', 'no cuadran') + ' con la cartola',
      s: opens.length
        ? 'Compra registrada sin su salida de caja en la cartola' +
          (pends.length ? ' · ' + pends.length + ' liquidan después del corte' : '')
        : pends.length
          ? pends.length + ' liquidan después del corte'
          : 'Todo coincide con la cartola',
    }
    const tBig = {
      t: bigs.length + ' sobre el umbral de la firma',
      s: 'Más de 20 M CLP: firma otra persona. Es informativo.',
    }
    const mkF = function (k) {
      return function () {
        self.setState({
          filter: s.filter === k && s.view === 'lista' ? 'all' : k,
          sel: 0,
          view: 'lista',
        })
      }
    }

    /* encabezado */
    let headline
    const nUncl = uncl.length,
      amtUncl = uncl.reduce(function (t, m) {
        return t + Math.abs(m.amt)
      }, 0)
    if (nM === 0) headline = 'No hay movimientos ' + phr + '.'
    else {
      const sumAll = sumAmt(byClient)
      const parts = [
        ['aportes', sumAmt(aps)],
        ['retiros', sumAmt(res)],
        ['dividendos e intereses', sumAmt(dis)],
        ['comisiones', sumAmt(coms)],
      ]
        .filter(function (x) {
          return x[1] !== 0
        })
        .sort(function (x, y) {
          return Math.abs(y[1]) - Math.abs(x[1])
        })
      const lead = parts[0]
      headline =
        nM +
        ' ' +
        this.pl(nM, 'movimiento', 'movimientos') +
        ' en el período, con un neto de ' +
        this.sg(sumAll, 1) +
        ' M CLP' +
        (lead
          ? ', ' +
            (lead[1] >= 0 ? 'impulsado por ' : 'explicado por ') +
            lead[0] +
            ' de ' +
            this.sg(lead[1], 1) +
            ' M'
          : '') +
        '.'
    }
    const custs = new Set()
    byClient.forEach(function (m) {
      m.cust.split(' → ').forEach(function (c) {
        custs.add(c)
      })
    })
    const metaBits = [nM + ' ' + this.pl(nM, 'movimiento', 'movimientos') + ' de ejemplo', perText]
    metaBits.push(
      byClient.filter(function (m) {
        return m.st !== 'uncl'
      }).length + ' clasificados',
    )
    if (custs.size) metaBits.push(custs.size + ' ' + this.pl(custs.size, 'custodio', 'custodios'))
    metaBits.push('corrida 2026-09-21-B', 'datos de ejemplo')
    const meta = metaBits.join(' · ')

    /* vacío */
    let emptyMsg = '',
      emptyClear = false
    if (rows.length === 0) {
      if (inRange.length === 0) {
        if (mode === 'd' && !this.isBd(a))
          emptyMsg =
            'El ' + this.fd(a) + ' cae en fin de semana: la cartola no trae movimientos ese día.'
        else if (b >= this.dn('2026-09-22') && a >= this.dn('2026-09-22'))
          emptyMsg =
            'Hoy, 22 sep, todavía no hay movimientos: el corte de datos es el 21 sep y la cartola de hoy llega mañana.'
        else emptyMsg = 'No hay movimientos de ejemplo ' + phr + '.'
      } else {
        emptyMsg = 'Ningún movimiento coincide con estos filtros.'
        emptyClear = true
      }
    }

    /* clientes */
    const CL = ['Ameris', 'Pondera']
    const clients = [{ v: 'all', name: 'Cliente: todos', sel: s.client === 'all' }].concat(
      CL.map(function (c) {
        return { v: c, name: c, sel: s.client === c }
      }),
    )
    /* cuentas dentro del cliente elegido */
    const AC = {}
    all.forEach(function (m) {
      if (s.client === 'all' || self.firmOf(m.client) === s.client) AC[m.acc] = m.client
    })
    const accts = [
      {
        v: 'all',
        name: s.client === 'all' ? 'Cuenta: todas' : 'Cuenta: todas las de ' + s.client,
        sel: s.acct === 'all',
      },
    ].concat(
      Object.keys(AC)
        .sort()
        .map(function (k) {
          return { v: k, name: k + ' · ' + AC[k], sel: s.acct === k }
        }),
    )

    /* drawer */
    let selv = {
      isUncl: false,
      isOpen: false,
      isQ: false,
      isPend: false,
      isDone: false,
      big: false,
    }
    if (sel) {
      const st = sel.st
      selv = Object.assign({}, sel, {
        acc: sel.acc,
        state: ST[st][1],
        chip: ST[st][2],
        date: this.fd(sel.dn),
        vdate: this.fd(sel.vn),
        dateFull: 'operado el ' + this.fdy(sel.dn),
        line: this.fd(sel.dn) + ' · l. ' + sel.line,
        hash: this.hx(sel.id * 31 + 7),
        amt: this.sg(sel.amt, 1),
        title: (sel.type || 'Movimiento por clasificar') + ' · ' + this.sg(sel.amt, 1) + ' M CLP',
        proposal: sel.proposal || '',
        isUncl: st === 'uncl',
        isOpen: st === 'open',
        isQ: st === 'q',
        isPend: st === 'pend',
        isDone: st === 'done',
        big: sel.big,
      })
    }
    const clsOpts = [
      ['Aporte', 'Aporte'],
      ['Retiro', 'Retiro'],
      ['Dividendo', 'Dividendo'],
      ['Interés', 'Interés'],
      ['Comisión', 'Comisión'],
      ['Transferencia', 'Transferencia entre custodios'],
      ['Compra', 'Compra'],
      ['Venta', 'Venta'],
    ].map(function (o) {
      return { v: o[0], n: o[1], sel: o[0] === s.cls }
    })
    const setOv = function (id, patch, text, undo) {
      const prev = Object.assign({}, s.ov),
        ov = Object.assign({}, s.ov)
      ov[id] = patch
      self.setState({ ov: ov, prevOv: prev, sel: 0 })
      self.flash(text, { undo: undo })
    }

    const v = {
      headline: headline,
      meta: meta,
      rangeShort: rangeShort,
      vLista: String(s.view === 'lista'),
      vFlujo: String(s.view === 'flujo'),
      isLista: s.view === 'lista',
      isFlujo: s.view === 'flujo',
      goLista: function () {
        self.setState({ view: 'lista' })
      },
      goFlujo: function () {
        self.setState({ view: 'flujo', sel: 0 })
      },
      clients: clients,
      onClient: function (e) {
        self.setState({ client: e.target.value, acct: 'all', sel: 0 })
      },
      accts: accts,
      onAcct: function (e) {
        self.setState({ acct: e.target.value, sel: 0 })
      },
      pills: s.pills,
      pillsLabel: s.pills ? 'Ocultar indicadores' : 'Mostrar indicadores',
      togglePills: function () {
        self.setState({ pills: !s.pills })
      },
      doExport: function () {
        self.flash(
          'Exportación lista · ' +
            (s.view === 'lista'
              ? rows.length + ' ' + self.pl(rows.length, 'movimiento', 'movimientos')
              : 'flujo de caja') +
            ' · ' +
            perText +
            ' · datos de ejemplo',
        )
      },
      tAll: tAll,
      tUncl: tUncl,
      tQ: tQ,
      tOpen: tOpen,
      tBig: tBig,
      f: {
        all: String(f === 'all'),
        uncl: String(f === 'uncl'),
        q: String(f === 'q'),
        open: String(f === 'open'),
        big: String(f === 'big'),
      },
      fAll: function () {
        self.setState({ filter: 'all', sel: 0, view: 'lista' })
      },
      fUncl: mkF('uncl'),
      fQ: mkF('q'),
      fOpen: mkF('open'),
      fBig: mkF('big'),
      types: TYPES.map(function (t) {
        const allOn = TYPES.every(function (x) {
            return !!s.types[x]
          }),
          on = !!s.types[t]
        return {
          name: t,
          onStr: String(allOn ? false : on),
          toggle: function () {
            const cur = self.state.types,
              ty = {}
            if (
              TYPES.every(function (x) {
                return !!cur[x]
              })
            ) {
              TYPES.forEach(function (x) {
                ty[x] = x === t
              })
            } else {
              TYPES.forEach(function (x) {
                ty[x] = x === t ? !cur[x] : !!cur[x]
              })
              if (
                !TYPES.some(function (x) {
                  return ty[x]
                })
              )
                TYPES.forEach(function (x) {
                  ty[x] = true
                })
            }
            self.setState({ types: ty })
          },
        }
      }),
      typesAllOn: String(
        TYPES.every(function (t) {
          return !!s.types[t]
        }),
      ),
      typesAll: function () {
        const ty = {}
        TYPES.forEach(function (t) {
          ty[t] = true
        })
        self.setState({ types: ty })
      },
      groups: groups,
      empty: rows.length === 0,
      emptyMsg: emptyMsg,
      emptyClear: emptyClear,
      clearFilters: function () {
        const ty = {}
        TYPES.forEach(function (t) {
          ty[t] = true
        })
        self.setState({ filter: 'all', types: ty, client: 'all' })
      },
      fl: { title: ftitle, rows: wfRows, note: fnote },
      hasSel: !!sel && s.view === 'lista',
      sel: selv,
      close: function () {
        self.setState({ sel: 0 })
      },
      clsOpts: clsOpts,
      onCls: function (e) {
        self.setState({ cls: e.target.value })
      },
      register: function () {
        if (!sel) return
        const t = s.cls
        setOv(
          sel.id,
          {
            st: 'done',
            type: t,
            why:
              'Registrado hoy por MV como ' +
              t.toLowerCase() +
              '. Queda en la bitácora y entra a la corrida siguiente.',
          },
          sel.inst + ' · registrado como ' + t.toLowerCase(),
          true,
        )
      },
      markPend: function () {
        if (!sel) return
        setOv(
          sel.id,
          {
            st: 'pend',
            why: 'Marcada por MV como por liquidar. varenne la vuelve a revisar con la cartola del 22 sep; si sigue sin salida de caja, pregunta al custodio.',
          },
          sel.inst + ' · marcada como por liquidar',
          true,
        )
      },
      remind: function () {
        self.flash('Recordatorio enviado a la firma · la pregunta vence hoy a las 18:00')
      },
      notify: function () {
        self.flash(
          'Listo: varenne te avisa si la salida de caja no aparece en la cartola de ' +
            (sel ? self.fd(sel.vn) : 'ese día'),
        )
      },
      hasToast: !!s.toast,
      toast: s.toast,
      toastUndo: !!s.toastUndo,
      undo: function () {
        self.setState({ ov: s.prevOv || {}, toast: '', toastUndo: false, prevOv: null })
      },
    }

    /* filtro de fecha o período (barra) */
    const dPer = P.filter(function (p) {
        return p.m === 'd'
      }),
      pPer = P.filter(function (p) {
        return p.m === 'p'
      })
    const matchD = function () {
      const x = dPer.filter(function (p) {
        return p.set.date === s.date
      })[0]
      return x ? x.id : 'dia'
    }
    const matchP = function () {
      const x = pPer.filter(function (p) {
        return p.set.from === s.from && p.set.to === s.to
      })[0]
      return x ? x.id : 'propio'
    }
    const dt = this.dtVals({
      label: label,
      title: 'Fecha o período',
      note: 'Datos de ejemplo con corte al 21 sep 2026. Filtra por día de operación.',
      presets: P,
      custom: mode === 'p',
      min: '2026-08-01',
      max: '2026-09-22',
      modes: true,
      cal: true,
      minIso: '2026-08-01',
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

  flash(text, o) {
    o = o || {}
    const id = (this.state.toastId || 0) + 1,
      self = this
    this.setState({ toast: text, toastId: id, toastUndo: !!o.undo })
    setTimeout(function () {
      if (self.state.toastId === id) self.setState({ toast: '' })
    }, 8000)
  }
}

export default Component
