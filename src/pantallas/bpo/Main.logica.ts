// @ts-nocheck
// Origen: Main.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  wVals() {
    const KEY = 'vk-midia-v1'
    if (!this._ntL) {
      this._ntL = 1
      window.addEventListener('vk-notes', () => this.setState({ ntk: Date.now() }))
    }
    const W = [
      ['ck', 'Hora y meta', 'reloj, fecha y avance hacia las 12:00', 4],
      ['ag', 'Agenda de hoy', 'cortes, reuniones y tus eventos', 5],
      ['ca', 'Calendario', 'mes con feriados e hitos', 3],
      ['td', 'Tus pendientes', 'lo que varenne te deja y lo tuyo', 5],
      ['cl', 'Avance por cliente', 'cartolas de hoy por cliente', 4],
      ['mk', 'Mercado', 'monedas, índices y tasas', 3],
      ['rt', 'Ritmo de liberación', 'vas sobre o bajo lo necesario', 6],
      ['hm', 'Próximos hitos', 'cierre mensual y envíos', 3],
      ['nt', 'Notas', 'un bloc personal', 3],
    ]
    const MK = [
      [
        'usd',
        'Dólar observado',
        'USD/CLP',
        '934,18',
        -0.2,
        [941, 939, 942, 938, 936, 937, 935, 934.18],
      ],
      [
        'uf',
        'UF',
        'CLP',
        '39.485,65',
        0.01,
        [39470, 39472, 39474, 39476, 39478, 39481, 39483, 39485.65],
      ],
      [
        'eur',
        'Euro',
        'EUR/CLP',
        '1.016,40',
        0.1,
        [1012, 1014, 1011, 1013, 1015, 1014, 1015, 1016.4],
      ],
      [
        'ipsa',
        'IPSA',
        'Bolsa de Santiago',
        '6.812,4',
        0.42,
        [6740, 6760, 6752, 6779, 6790, 6784, 6783, 6812.4],
      ],
      [
        'spx',
        'S&P 500',
        'EE. UU.',
        '5.912,3',
        -0.15,
        [5880, 5901, 5925, 5918, 5930, 5921, 5921, 5912.3],
      ],
      [
        'cu',
        'Cobre',
        'USD por libra',
        '4,52',
        1.1,
        [4.41, 4.43, 4.4, 4.45, 4.47, 4.46, 4.47, 4.52],
      ],
      [
        'tpm',
        'Tasa de política',
        'Banco Central',
        '4,75 %',
        0,
        [4.75, 4.75, 4.75, 4.75, 4.75, 4.75, 4.75, 4.75],
      ],
      [
        'btp',
        'BTP 10 años',
        'tasa',
        '5,62 %',
        -0.03,
        [5.7, 5.68, 5.69, 5.66, 5.64, 5.65, 5.65, 5.62],
      ],
    ]
    const DEF = {
      on: { ck: 1, ag: 1, ca: 1, td: 1, cl: 1, mk: 1, rt: 1, hm: 1, nt: 1 },
      sz: {},
      ord: W.map((x) => x[0]),
      mk: ['usd', 'uf', 'ipsa', 'spx', 'cu'],
      done: {},
      own: [],
      ev: [],
      note: '',
    }
    if (!this._wl) {
      this._wl = 1
      let o = null
      try {
        o = JSON.parse(window.localStorage.getItem(KEY) || 'null')
      } catch (e) {}
      this._wd = Object.assign(JSON.parse(JSON.stringify(DEF)), o || {})
    }
    const L = this._wd
    const save = (patch) => {
      Object.assign(L, patch)
      try {
        window.localStorage.setItem(KEY, JSON.stringify(L))
      } catch (e) {}
      this.setState({ wtk: Date.now() })
    }
    const st = Object.assign(
      { wcfg: false, wm: 8, wday: 22, evT: '', evN: '', tdN: '' },
      this.state || {},
    )
    const p2 = (x) => String(x).padStart(2, '0')
    /* reloj de ejemplo: 22 sep 2026 desde las 09:40:00, avanza en tiempo real */
    const t0 = this._cdT0 || Date.now()
    const secs = 9 * 3600 + 40 * 60 + Math.floor((Date.now() - t0) / 1000)
    const hh = Math.floor(secs / 3600) % 24,
      mm = Math.floor((secs % 3600) / 60),
      ss = secs % 60
    const nowMin = hh * 60 + mm
    const left = Math.max(0, 12 * 60 - nowMin)
    const cd = left
      ? 'faltan ' + Math.floor(left / 60) + ' h ' + p2(left % 60) + ' min'
      : 'meta vencida'
    const libN = 22,
      need = Math.round(36 * Math.min(1, Math.max(0, (nowMin - 480) / 240)))
    const timePct = Math.min(100, Math.max(0, ((nowMin - 480) / 240) * 100)).toFixed(1)
    const pace =
      libN >= need
        ? 'Vas ' +
          (libN - need) +
          ' cartolas sobre el ritmo necesario para llegar a las 36 a las 12:00.'
        : 'Vas ' +
          (need - libN) +
          ' cartolas bajo el ritmo necesario: a este paso llegas a ' +
          Math.min(36, Math.round((libN / Math.max(1, nowMin - 480)) * 240)) +
          ' de 36 a las 12:00.'
    const hello = hh < 12 ? 'Buenos días' : hh < 20 ? 'Buenas tardes' : 'Buenas noches'
    /* agenda */
    const EV0 = [
      ['08:30', 'Llegada de archivos de custodios', '35 de 36 recibidos', ''],
      ['09:00', 'Daily del equipo BPO', '15 min · Meet', ''],
      ['10:00', 'Corte D+0 · Patrimonial Lima', 'ACC-1031 debe salir antes', 'key'],
      ['10:30', 'Vence aprobación X29 con Head del BPO', 'equivalencia de Sura', 'key'],
      ['11:30', 'Corte de saldos DVA', 'retiene 4 cartolas de Advisors del Sur', 'key'],
      ['12:00', 'Meta de liberación', '36 cartolas de tus clientes', 'key'],
      ['15:00', 'Reunión mensual · Gestión Austral', 'revisión de cartera renta fija', ''],
      ['17:30', 'Cierre del día', 'resumen automático al Head del BPO', ''],
    ]
    const toMin = (t) => {
      const a = String(t).split(':')
      return +a[0] * 60 + (+a[1] || 0)
    }
    const evs = EV0.map((e) => ({ t: e[0], n: e[1], s: e[2], k: e[3] }))
      .concat((L.ev || []).map((e) => ({ t: e.t, n: e.n, s: 'agregado por ti', k: '' })))
      .sort((a, b) => toMin(a.t) - toMin(b.t))
    let nowIdx = -1
    evs.forEach((e, i) => {
      if (toMin(e.t) <= nowMin) nowIdx = i
    })
    const ev = evs.map((e, i) => ({
      t: e.t,
      n: e.n,
      s: e.s,
      cls: (i < nowIdx ? 'past' : i === nowIdx ? 'now' : '') + (e.k ? ' key' : ''),
    }))
    const nextEv = evs.find((e) => toMin(e.t) > nowMin)
    /* calendario */
    const MN = [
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
    const HC = [
      ['cl', 'Chile'],
      ['pe', 'Perú'],
      ['mx', 'México'],
      ['co', 'Colombia'],
      ['us', 'EE. UU. (NYSE)'],
    ]
    const HD = {
      cl: [
        [0, 1, 'Año Nuevo'],
        [3, 3, 'Viernes Santo'],
        [3, 4, 'Sábado Santo'],
        [4, 1, 'Día del Trabajo'],
        [4, 21, 'Glorias Navales'],
        [5, 21, 'Pueblos Indígenas'],
        [5, 29, 'San Pedro y San Pablo'],
        [6, 16, 'Virgen del Carmen'],
        [7, 15, 'Asunción de la Virgen'],
        [8, 18, 'Fiestas Patrias'],
        [8, 19, 'Glorias del Ejército'],
        [9, 12, 'Encuentro de Dos Mundos'],
        [9, 31, 'Iglesias Evangélicas'],
        [10, 1, 'Todos los Santos'],
        [11, 8, 'Inmaculada Concepción'],
        [11, 25, 'Navidad'],
      ],
      pe: [
        [0, 1, 'Año Nuevo'],
        [3, 2, 'Jueves Santo'],
        [3, 3, 'Viernes Santo'],
        [4, 1, 'Día del Trabajo'],
        [5, 7, 'Batalla de Arica'],
        [5, 29, 'San Pedro y San Pablo'],
        [6, 23, 'Día de la Fuerza Aérea'],
        [6, 28, 'Fiestas Patrias'],
        [6, 29, 'Fiestas Patrias'],
        [7, 6, 'Batalla de Junín'],
        [7, 30, 'Santa Rosa de Lima'],
        [9, 8, 'Combate de Angamos'],
        [10, 1, 'Todos los Santos'],
        [11, 8, 'Inmaculada Concepción'],
        [11, 9, 'Batalla de Ayacucho'],
        [11, 25, 'Navidad'],
      ],
      mx: [
        [0, 1, 'Año Nuevo'],
        [1, 2, 'Día de la Constitución'],
        [2, 16, 'Natalicio de Benito Juárez'],
        [3, 2, 'Jueves Santo (bancario)'],
        [3, 3, 'Viernes Santo (bancario)'],
        [4, 1, 'Día del Trabajo'],
        [8, 16, 'Independencia'],
        [10, 2, 'Día de Muertos (bancario)'],
        [10, 16, 'Revolución Mexicana'],
        [11, 12, 'Virgen de Guadalupe (bancario)'],
        [11, 25, 'Navidad'],
      ],
      co: [
        [0, 1, 'Año Nuevo'],
        [0, 12, 'Reyes Magos'],
        [2, 23, 'San José'],
        [3, 2, 'Jueves Santo'],
        [3, 3, 'Viernes Santo'],
        [4, 1, 'Día del Trabajo'],
        [4, 18, 'Ascensión'],
        [5, 8, 'Corpus Christi'],
        [5, 15, 'Sagrado Corazón'],
        [5, 29, 'San Pedro y San Pablo'],
        [6, 20, 'Independencia'],
        [7, 7, 'Batalla de Boyacá'],
        [7, 17, 'Asunción de la Virgen'],
        [9, 12, 'Día de la Raza'],
        [10, 2, 'Todos los Santos'],
        [10, 16, 'Independencia de Cartagena'],
        [11, 8, 'Inmaculada Concepción'],
        [11, 25, 'Navidad'],
      ],
      us: [
        [0, 1, 'New Year’s Day'],
        [0, 19, 'Martin Luther King Jr. Day'],
        [1, 16, 'Presidents’ Day'],
        [3, 3, 'Good Friday'],
        [4, 25, 'Memorial Day'],
        [5, 19, 'Juneteenth'],
        [6, 3, 'Independence Day (observado)'],
        [8, 7, 'Labor Day'],
        [10, 26, 'Thanksgiving'],
        [11, 25, 'Christmas'],
      ],
    }
    const hcSel = L.hc && L.hc.length ? L.hc : ['cl']
    const HOL = {}
    HC.forEach((c) => {
      if (hcSel.indexOf(c[0]) < 0) return
      ;(HD[c[0]] || []).forEach((h) => {
        const k = '2026-' + h[0] + '-' + h[1]
        ;(HOL[k] = HOL[k] || []).push(
          (hcSel.length > 1 ? c[1].replace(' (NYSE)', '') + ': ' : '') + h[2],
        )
      })
    })
    const hcChips = HC.map((c) => ({
      l: c[0].toUpperCase(),
      tip: c[1],
      on: String(hcSel.indexOf(c[0]) >= 0),
      tog: () => {
        const a = (L.hc && L.hc.length ? L.hc : ['cl']).slice(),
          j = a.indexOf(c[0])
        if (j >= 0) {
          if (a.length > 1) a.splice(j, 1)
        } else a.push(c[0])
        save({ hc: HC.map((x) => x[0]).filter((x) => a.indexOf(x) >= 0) })
      },
    }))
    const MKS = {
      '2026-8-22': ['Hoy · meta de liberación 12:00', 'Reunión Gestión Austral 15:00'],
      '2026-8-30': ['Cierre de septiembre'],
      '2026-9-2': ['Primer día hábil de octubre · carga de cierre'],
      '2026-9-5': ['Envío de cartolas de septiembre a clientes'],
      '2026-9-9': ['Cierre de septiembre cerrado'],
      '2026-8-25': ['Comité de inversiones · Patrimonial Lima'],
      '2026-9-30': ['Cierre de octubre'],
    }
    const m = st.wm,
      y = 2026,
      first = new Date(y, m, 1),
      off = (first.getDay() + 6) % 7,
      nd = new Date(y, m + 1, 0).getDate()
    const days = []
    for (let i = 0; i < off; i++) {
      const d = new Date(y, m, i - off + 1)
      days.push({ n: d.getDate(), cls: 'o', tip: '', has: false, pick: () => {} })
    }
    for (let d = 1; d <= nd; d++) {
      const k = y + '-' + m + '-' + d,
        dw = new Date(y, m, d).getDay(),
        hol = HOL[k],
        mk = MKS[k]
      days.push({
        n: d,
        has: !!mk,
        tip: [(hol || []).join(' · '), (mk || []).join(' · ')].filter(Boolean).join(' · '),
        cls: [
          m === 8 && d === 22 ? 'today' : '',
          hol ? 'hol' : dw === 0 || dw === 6 ? 'we' : '',
          st.wday === d ? 'pick' : '',
        ].join(' '),
        pick: () => this.setState({ wday: d }),
      })
    }
    while (days.length % 7)
      days.push({ n: days.length - off - nd + 1, cls: 'o', tip: '', has: false, pick: () => {} })
    const dk = y + '-' + m + '-' + st.wday,
      dl = new Date(y, m, st.wday)
    const dayEv = (HOL[dk] || []).map((h) => 'Feriado · ' + h).concat(MKS[dk] || [])
    /* pendientes */
    const T0 = [
      [
        'v1',
        'Revisar la propuesta X29 de Sura',
        'aporte de 5.000 CLP · ACC-1031 · antes de las 10:30',
        'Equivalencias',
        '/bpo/equivalencias',
      ],
      [
        'v2',
        'Pedir a DVA los saldos del fin de semana',
        'vie 18, sáb 19 y dom 20 sep · Advisors del Sur',
        'Flujo',
        '/bpo/flujo',
      ],
      [
        'v3',
        'Validar el alta de CFIRENTAPRIV-B',
        'activo nuevo sin fuente de precio',
        'QA',
        '/bpo/qa',
      ],
      [
        'v4',
        'Revisar la caja de ACC-7615',
        '−219,45 EUR sin causa · Capital Regata MFO',
        'Conciliación',
        '/bpo/conciliacion',
      ],
      [
        'v5',
        'Preparar la reunión con Gestión Austral',
        '15:00 · rentabilidad de agosto y root EUR',
        'Agenda',
        '#',
      ],
    ]
    const done = L.done || {}
    const tasks = T0.map((t) => ({
      id: t[0],
      t: t[1],
      s: t[2],
      tg: t[3],
      href: t[4],
      tgCls: 'v',
      mine: false,
    }))
      .concat(
        (L.own || []).map((t) => ({
          id: t.id,
          t: t.t,
          s: 'pendiente tuyo',
          tg: 'Tuyo',
          href: '#',
          tgCls: '',
          mine: true,
        })),
      )
      .map((t) => ({
        ...t,
        done: !!done[t.id],
        cls: done[t.id] ? 'done' : '',
        tog: () => {
          const d2 = Object.assign({}, L.done)
          d2[t.id] = !d2[t.id]
          save({ done: d2 })
        },
        rm: (e) => {
          if (e && e.preventDefault) e.preventDefault()
          save({ own: (L.own || []).filter((x) => x.id !== t.id) })
        },
      }))
    tasks.sort((a, b) => a.done - b.done)
    const openT = tasks.filter((t) => !t.done).length
    const addTd = () => {
      const n = String(st.tdN || '').trim()
      if (!n) return
      save({ own: (L.own || []).concat([{ id: 'o' + Date.now(), t: n }]) })
      this.setState({ tdN: '' })
    }
    const addEv = () => {
      const n = String(st.evN || '').trim()
      if (!n) return
      save({ ev: (L.ev || []).concat([{ t: st.evT || p2(hh) + ':' + p2(mm), n: n }]) })
      this.setState({ evN: '', evT: '' })
    }
    /* clientes */
    const CL = [
      ['Patrimonial Lima', 7, 2, 10],
      ['Advisors del Sur', 5, 1, 9],
      ['Gestión Austral', 6, 3, 10],
      ['Capital Regata MFO', 4, 2, 7],
    ]
    const cli = CL.map((c) => ({
      n: c[0],
      v: c[1] + ' de ' + c[3] + ' liberadas',
      ok: ((c[1] / c[3]) * 100).toFixed(1),
      wa: ((c[2] / c[3]) * 100).toFixed(1),
      aria: c[0] + ': ' + c[1] + ' liberadas, ' + c[2] + ' en proceso, de ' + c[3],
    }))
    /* mercado */
    const spark = (a) => {
      const mn = Math.min.apply(null, a),
        mx = Math.max.apply(null, a),
        r = mx - mn || 1
      return a
        .map(
          (v, i) =>
            (i ? 'L' : 'M') +
            ((i * 64) / (a.length - 1)).toFixed(1) +
            ' ' +
            (21 - ((v - mn) / r) * 18).toFixed(1),
        )
        .join(' ')
    }
    const fp = (d) =>
      (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d).toFixed(2).replace('.', ',') + ' %'
    const mkt = MK.filter((x) => (L.mk || []).indexOf(x[0]) >= 0).map((x) => ({
      n: x[1],
      s: x[2],
      v: x[3],
      d: fp(x[4]),
      c: x[4] > 0 ? 'up' : x[4] < 0 ? 'dn' : 'fl',
      p: spark(x[5]),
    }))
    /* ritmo */
    const RT = [
      [480, 0],
      [510, 4],
      [540, 11],
      [570, 19],
      [580, 22],
    ]
    const X = (t) => 40 + ((t - 480) / 240) * 500,
      Y = (n) => 150 - (n / 36) * 130
    const rtPts = RT.concat(nowMin > 580 ? [[Math.min(720, nowMin), 22]] : [])
    const rtPath = rtPts
      .map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1))
      .join(' ')
    const lastP = rtPts[rtPts.length - 1]
    /* hitos */
    const hitos = [
      ['25', 'sep', 'Comité de inversiones', 'Patrimonial Lima · 10:00'],
      ['30', 'sep', 'Cierre de septiembre', 'último día hábil del mes'],
      ['2', 'oct', 'Carga del cierre', 'archivos de fin de mes de los custodios'],
      ['5', 'oct', 'Envío de cartolas a clientes', '36 cartolas de tus clientes'],
    ].map((h) => ({ d: h[0], m: h[1], t: h[2], s: h[3] }))
    /* personalización */
    const ord = (L.ord || DEF.ord)
      .filter((k) => W.some((x) => x[0] === k))
      .concat(W.map((x) => x[0]).filter((k) => (L.ord || []).indexOf(k) < 0))
    const on = {},
      sz = {},
      oi = {}
    W.forEach((x) => {
      on[x[0]] = !!(L.on || {})[x[0]]
      sz[x[0]] = (L.sz || {})[x[0]] || x[3]
      oi[x[0]] = ord.indexOf(x[0])
    })
    const move = (k, dlt) => {
      const o2 = ord.slice(),
        i = o2.indexOf(k),
        j = i + dlt
      if (j < 0 || j >= o2.length) return
      o2[i] = o2[j]
      o2[j] = k
      save({ ord: o2 })
    }
    const cfgW = ord.map((k, i) => {
      const x = W.find((y) => y[0] === k)
      return {
        n: x[1],
        s: x[2],
        on: on[k],
        tog: () => {
          const o2 = Object.assign({}, L.on)
          o2[k] = o2[k] ? 0 : 1
          save({ on: o2 })
        },
        sizes: [
          [3, 'S', 'angosto'],
          [4, 'M', 'mediano'],
          [6, 'L', 'ancho'],
        ]
          .concat(x[3] === 5 ? [[5, 'M+', 'predeterminado']] : [])
          .map((z) => ({
            l: z[1],
            tip: z[2],
            on: String(sz[k] === z[0]),
            pick: () => {
              const s2 = Object.assign({}, L.sz)
              s2[k] = z[0]
              save({ sz: s2 })
            },
          })),
        up: () => move(k, -1),
        dn: () => move(k, 1),
        upOff: i === 0,
        dnOff: i === ord.length - 1,
      }
    })
    const cfgM = MK.map((x) => ({
      n: x[1],
      s: x[2],
      on: (L.mk || []).indexOf(x[0]) >= 0,
      tog: () => {
        const a = (L.mk || []).slice(),
          i = a.indexOf(x[0])
        if (i >= 0) a.splice(i, 1)
        else a.push(x[0])
        save({ mk: MK.map((y) => y[0]).filter((k) => a.indexOf(k) >= 0) })
      },
    }))
    const val = (e) => (e && e.target ? e.target.value : e)
    return {
      hello: hello + ', Analista 03',
      helloSub:
        'Tienes ' +
        openT +
        (openT === 1 ? ' pendiente' : ' pendientes') +
        (nextEv ? ' · lo próximo, a las ' + nextEv.t + ': ' + nextEv.n : ''),
      cfg: st.wcfg,
      cfgOpen: () => this.setState({ wcfg: true }),
      cfgClose: () => this.setState({ wcfg: false }),
      cfgW,
      cfgM,
      reset: () => {
        const keep = { done: L.done, own: L.own, ev: L.ev, note: L.note }
        Object.keys(L).forEach((k) => delete L[k])
        save(Object.assign(JSON.parse(JSON.stringify(DEF)), keep))
      },
      on,
      sz,
      ord: oi,
      nxN: nextEv ? nextEv.n : 'Nada más en tu agenda hoy',
      nxT: nextEv
        ? 'a las ' +
          nextEv.t +
          ' · en ' +
          (toMin(nextEv.t) - nowMin >= 60
            ? Math.floor((toMin(nextEv.t) - nowMin) / 60) + ' h '
            : '') +
          ((toMin(nextEv.t) - nowMin) % 60) +
          ' min'
        : '',
      tz: [
        ['Lima', -2],
        ['Ciudad de México', -3],
        ['Nueva York', -1],
      ].map((z) => {
        const t = (hh * 60 + mm + z[1] * 60 + 1440) % 1440
        return { c: z[0], t: p2(Math.floor(t / 60)) + ':' + p2(t % 60) }
      }),
      clock: p2(hh) + ':' + p2(mm),
      sec: ':' + p2(ss),
      date: 'Martes 22 de septiembre de 2026 · día hábil 15 de 22',
      libN,
      libPct: ((libN / 36) * 100).toFixed(1),
      timePct,
      cd,
      pace,
      ev,
      agSub: evs.length + ' eventos',
      evT: st.evT,
      evN: st.evN,
      setEvT: (e) => this.setState({ evT: val(e) }),
      setEvN: (e) => this.setState({ evN: val(e) }),
      evKey: (e) => {
        if (e && e.key === 'Enter') addEv()
      },
      addEv,
      evOff: !String(st.evN || '').trim(),
      hcChips,
      hcSub:
        'feriados de ' +
        HC.filter((c) => hcSel.indexOf(c[0]) >= 0)
          .map((c) => c[1].replace(' (NYSE)', ''))
          .join(', '),
      mName: MN[m] + ' ' + y,
      prevM: () => this.setState({ wm: Math.max(0, m - 1), wday: 1 }),
      nextM: () => this.setState({ wm: Math.min(11, m + 1), wday: 1 }),
      days,
      dayT: dl.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' }),
      dayEv: dayEv.length ? dayEv : ['Sin hitos ese día'],
      tasks,
      tdSub: openT + ' de ' + tasks.length + ' abiertos',
      tdN: st.tdN,
      setTdN: (e) => this.setState({ tdN: val(e) }),
      tdKey: (e) => {
        if (e && e.key === 'Enter') addTd()
      },
      addTd,
      tdOff: !String(st.tdN || '').trim(),
      cli,
      mkt,
      rtX: [
        ['08:00', 480],
        ['09:00', 540],
        ['10:00', 600],
        ['11:00', 660],
        ['12:00', 720],
      ].map((x) => ({ t: x[0], x: X(x[1]).toFixed(1) })),
      rtPath,
      rtArea: rtPath + ' L' + X(lastP[0]).toFixed(1) + ' 150 L40 150 Z',
      rtNx: X(lastP[0]).toFixed(1),
      rtNy: Y(lastP[1]).toFixed(1),
      rtTxt:
        'Llevas ' +
        libN +
        ' de 36 liberadas. La línea punteada es el ritmo parejo para llegar a las 36 a las 12:00.',
      rtAria: 'Liberadas acumuladas: ' + libN + ' de 36. ' + pace,
      notes: ((window.__vkNotes && window.__vkNotes.list()) || [])
        .filter((n) => !n.ar)
        .slice(0, 3)
        .map((n) => ({
          t: n.t,
          x: n.x || 'Vacía',
          open: () => window.__vkNotes && window.__vkNotes.open(n.id),
        })),
      notesSub:
        ((window.__vkNotes && window.__vkNotes.list()) || []).filter((n) => !n.ar).length +
        ' notas abiertas · solo las ves tú',
      openNotes: () => window.__vkNotes && window.__vkNotes.open(),
      hitos,
      note: L.note || '',
      setNote: (e) => {
        L.note = val(e)
        try {
          window.localStorage.setItem(KEY, JSON.stringify(L))
        } catch (x) {}
      },
    }
  }
  renderVals() {
    const st = Object.assign(
      {
        cli: 'all',
        scope: 'mine',
        tab: 'res',
        jf: 'all',
        open: false,
        sel: 'ct1',
        full: false,
        nba: 0,
        why: false,
      },
      this.state || {},
    )
    const all = st.scope === 'all'
    /* contador hacia la meta de liberación: reloj de ejemplo que parte a las 09:40:00 y avanza en tiempo real */
    if (!this._cdT) {
      this._cdT0 = (window.__vkMeta && window.__vkMeta.t0()) || Date.now()
      this._cdT = setInterval(() => this.setState({ tk: Date.now() }), 1000)
    }
    const cdLeft = Math.max(0, 140 * 60 - Math.floor((Date.now() - this._cdT0) / 1000))
    const p2 = (x) => String(x).padStart(2, '0')
    const cd = cdLeft
      ? 'faltan ' +
        p2(Math.floor(cdLeft / 3600)) +
        ':' +
        p2(Math.floor((cdLeft % 3600) / 60)) +
        ':' +
        p2(cdLeft % 60)
      : 'meta vencida'
    const open = (id) => () => this.setState({ open: true, sel: id })
    const R = [
      {
        id: 'ct1',
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'res',
        p: 1,
        acc: 'ACC-1031',
        cust: 'Sura',
        cli: 'Patrimonial Lima',
        port: 'Cartera conservadora',
        pipe: ['ok', 'warn', 'err', 'warn', 'run', ''],
        j: '1 propuesta · 2 en curso por otros',
        q: '+5.000 CLP',
        v: '10:00',
        vCls: 'neg',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct2',
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'res',
        p: 2,
        acc: 'ACC-1863',
        cust: 'DVA',
        cli: 'Advisors del Sur',
        port: 'Cartera balanceada',
        pipe: ['err', 'warn', 'ok', 'warn', '', ''],
        j: '1 propuesta · saldos sin recibir',
        q: '−2.000 CLP',
        v: '11:30',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct2v',
        base: 'ct2',
        dia: 'vie 18 sep',
        diaSub: 'cierre del lunes',
        tab: 'res',
        p: 3,
        acc: 'ACC-1863',
        cust: 'DVA',
        cli: 'Advisors del Sur',
        port: 'Cartera balanceada',
        pipe: ['err', 'warn', 'ok', 'warn', '', ''],
        j: '1 propuesta · saldos sin recibir',
        q: '−2.000 CLP',
        v: '11:30',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct2s',
        base: 'ct2',
        dia: 'sáb 19 sep',
        diaSub: 'cierre del lunes',
        tab: 'res',
        p: 4,
        acc: 'ACC-1863',
        cust: 'DVA',
        cli: 'Advisors del Sur',
        port: 'Cartera balanceada',
        pipe: ['err', 'warn', 'ok', 'warn', '', ''],
        j: '1 propuesta · saldos sin recibir',
        q: '−2.000 CLP',
        v: '11:30',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct2d',
        base: 'ct2',
        dia: 'dom 20 sep',
        diaSub: 'cierre del lunes',
        tab: 'res',
        p: 5,
        acc: 'ACC-1863',
        cust: 'DVA',
        cli: 'Advisors del Sur',
        port: 'Cartera balanceada',
        pipe: ['err', 'warn', 'ok', 'warn', '', ''],
        j: '1 propuesta · saldos sin recibir',
        q: '−2.000 CLP',
        v: '11:30',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct3',
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'res',
        p: 6,
        acc: 'ACC-6050',
        cust: 'Sura',
        cli: 'Gestión Austral',
        port: 'Cartera renta fija',
        pipe: ['ok', 'warn', 'warn', 'warn', 'ok', ''],
        j: '1 propuesta · 1 con Head del BPO',
        q: '−750 CLP',
        v: '10:30',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct4',
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'res',
        p: 7,
        acc: 'ACC-7615',
        cust: 'Ameris',
        cli: 'Capital Regata MFO',
        port: 'Cartera global',
        pipe: ['ok', 'warn', 'ok', 'err', 'warn', ''],
        j: 'sin causa · precio desfasado',
        q: '−219,45 EUR',
        v: '12:00',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct5',
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'res',
        p: 8,
        acc: '77001122%:90:EUR',
        cust: 'Sura',
        cli: 'Gestión Austral',
        port: 'sin portafolio',
        pipe: ['ok', 'ok', 'err', 'warn', 'ok', ''],
        j: 'portafolio nuevo',
        q: '+3.400,00 EUR',
        v: '12:00',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct6',
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'esp',
        p: 9,
        acc: 'ACC-2210',
        cust: 'Sura',
        cli: 'Patrimonial Lima',
        port: 'Cartera crecimiento',
        pipe: ['ok', 'ok', 'ok', 'warn', 'ok', ''],
        j: 'falta fecha valor del cliente',
        q: '+250.000 CLP',
        v: 'sin plazo',
        vCls: '',
        who: 'Cliente',
        mine: true,
      },
      {
        id: 'ct7',
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'esp',
        p: 10,
        acc: 'ACC-8012',
        cust: 'BTG Pactual',
        cli: 'AGF Cordillera',
        port: 'Fondo mixto',
        pipe: ['ok', 'warn', 'ok', 'warn', 'ok', ''],
        j: 'duplicado · con Head del BPO',
        q: '+48.210,10 USD',
        v: '12:00',
        vCls: '',
        who: 'Analista 01',
        mine: false,
      },
      {
        id: 'ct8',
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'lib',
        p: '—',
        acc: 'ACC-1044',
        cust: 'Ameris',
        cli: 'Capital Regata MFO',
        port: 'Cartera dólar',
        pipe: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'],
        j: '1 aplicada',
        q: '0,00 USD',
        v: '08:47',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
    ]
    const okCli = (r) => st.cli === 'all' || r.cli === st.cli
    const vis = R.filter((r) => (all || r.mine) && okCli(r))
    const libN = all ? 31 : 17
    const T = [
      ['res', 'Por resolver'],
      ['esp', 'Esperando a otros'],
      ['lib', 'Liberadas'],
    ]
    const tabs = T.map((t) => ({
      lbl: t[1],
      n: t[0] === 'lib' ? libN : vis.filter((r) => r.tab === t[0]).length,
      on: st.tab === t[0],
      pick: () => this.setState({ tab: t[0] }),
    }))
    const SL = {
      ok: 'lista',
      warn: 'con alerta',
      err: 'bloqueada',
      run: 'en curso',
      '': 'pendiente',
    }
    const K = ['recibida', 'validada', 'homologada', 'cuadrada', 'valorizada', 'liberada']
    const rows = vis
      .filter((r) => r.tab === st.tab)
      .map((r) => ({
        ...r,
        pCls: r.p === 1 ? 'p1' : '',
        selCls: st.open && st.sel === r.id ? 'sel' : '',
        pipeLbl: r.pipe.map((d, i) => K[i] + ' ' + SL[d]).join(', '),
        pick: open(r.id),
      }))
    const J = [
      {
        tipo: 'Sin equivalencia',
        t: 'Abono X29 como aporte',
        r: 'MOV-003 · certeza 91 %',
        cid: 'ct1',
        m: '+5.000 CLP',
        st: 'Propuesta',
        sc: 'run',
        who: 'Tú',
        mine: true,
      },
      {
        tipo: 'Activo o portafolio nuevo',
        t: 'Alta mínima de CFIRENTAPRIV-B',
        r: 'MOV-001',
        cid: 'ct1',
        m: '+1.250 cuotas',
        st: 'En curso',
        sc: 'run',
        who: 'Analista 05',
        mine: true,
      },
      {
        tipo: 'Precio incoherente',
        t: 'COPEC +12,40 % sobre umbral',
        r: 'QC-04 · afecta 38 cartolas',
        cid: 'ct1',
        m: '+2.050.464 CLP',
        st: 'En curso',
        sc: 'run',
        who: 'Analista 02',
        mine: true,
      },
      {
        tipo: 'Falta movimiento',
        t: 'Comisión de custodia de septiembre',
        r: 'CON-002 · certeza 88 %',
        cid: 'ct2',
        m: '−2.000 CLP',
        st: 'Propuesta',
        sc: 'run',
        who: 'Tú',
        mine: true,
      },
      {
        tipo: 'Archivo no recibido',
        t: 'Saldos DVA · esperado 08:30',
        r: 'ARC-006 · afecta 12 cartolas',
        cid: 'ct2',
        m: '50 registros',
        st: 'Pendiente',
        sc: 'err',
        who: 'Tú',
        mine: true,
      },
      {
        tipo: 'Sin equivalencia',
        t: 'Cargo X29 como ajuste de caja',
        r: 'MOV-003 · escalado 09:05',
        cid: 'ct3',
        m: '−1.200 CLP',
        st: 'Escalada',
        sc: 'warn',
        who: 'Head del BPO',
        mine: true,
      },
      {
        tipo: 'Falta movimiento',
        t: 'Interés de caja de septiembre',
        r: 'CON-002 · certeza 72 %',
        cid: 'ct3',
        m: '+450 CLP',
        st: 'Propuesta',
        sc: 'run',
        who: 'Tú',
        mine: true,
      },
      {
        tipo: 'Saldo sin justificar',
        t: 'Diferencia de caja sin causa',
        r: 'QC-03',
        cid: 'ct4',
        m: '−219,45 EUR',
        st: 'Pendiente',
        sc: 'err',
        who: 'Tú',
        mine: true,
      },
      {
        tipo: 'Precio desfasado',
        t: 'FIPASEATTLE · último precio 17-09',
        r: 'PRE-004 · política pendiente',
        cid: 'ct4',
        m: '3 días',
        st: 'Pendiente',
        sc: 'err',
        who: 'Tú',
        mine: true,
      },
      {
        tipo: 'Activo o portafolio nuevo',
        t: 'Alta del root 77001122%:90:EUR',
        r: 'MOV-002 · ALT-003',
        cid: 'ct5',
        m: '+3.400,00 EUR',
        st: 'Pendiente',
        sc: 'err',
        who: 'Tú',
        mine: true,
      },
      {
        tipo: 'Falta dato del cliente',
        t: 'Fecha valor del aporte',
        r: 'ALT-006 · pregunta 08:12',
        cid: 'ct6',
        m: '+250.000 CLP',
        st: 'Esperando cliente',
        sc: 'mut',
        who: 'Cliente',
        mine: true,
      },
      {
        tipo: 'Duplicado',
        t: 'Segunda línea de 88120-44',
        r: 'QC-07 · escalado 08:30',
        cid: 'ct7',
        m: '+48.210,10 USD',
        st: 'Escalada',
        sc: 'warn',
        who: 'Head del BPO',
        mine: false,
      },
    ]
    const accOf = (id) => R.find((r) => r.id === id) || R[0]
    /* cola de casos: las cartolas de la pestaña abierta, en orden de prioridad, con el filtro de cliente */
    const nextOf = () => {
      const q = vis.filter((r) => r.tab === (st.tab === 'lib' ? 'res' : st.tab))
      const qq = q.length ? q : vis.filter((r) => r.tab === 'res')
      const k = qq.findIndex((r) => r.id === st.sel)
      const nx = qq[k + 1]
      if (!nx) return { next: null, nextLbl: '', nextTip: '' }
      const left = qq.length - k - 1
      return {
        next: () => this.setState({ sel: nx.id, open: true }),
        nextLbl: 'Siguiente caso · ' + nx.acc + ' · quedan ' + left,
        nextTip: nx.cli + ' · vence ' + nx.v,
      }
    }
    const jv = J.filter((j) => (all || j.mine) && okCli(accOf(j.cid)))
    const types = []
    jv.forEach((j) => {
      if (types.indexOf(j.tipo) < 0) types.push(j.tipo)
    })
    const jchips = [
      { lbl: 'Todas', n: jv.length, on: st.jf === 'all', pick: () => this.setState({ jf: 'all' }) },
    ].concat(
      types.map((t) => ({
        lbl: t,
        n: jv.filter((j) => j.tipo === t).length,
        on: st.jf === t,
        pick: () => this.setState({ jf: t }),
      })),
    )
    const jrows = jv
      .filter((j) => st.jf === 'all' || j.tipo === st.jf)
      .map((j) => ({
        ...j,
        acc: accOf(j.cid).acc + ' · ' + accOf(j.cid).cust,
        cli: accOf(j.cid).cli,
        pick: open(j.cid),
      }))
    const N = [
      {
        cid: 'ct1',
        t: 'Aprueba el X29 de ACC-1031 como aporte.',
        d: 'Sura informó un abono de 5.000 CLP con un código sin equivalencia. varenne propone Aporte con certeza 91 %.',
        why: [
          'Patrimonial Lima · D+0 a las 10:00',
          'Vence en 20 min',
          'Retiene 13,0 M CLP',
          'Propuesta lista',
        ],
        ba: [
          { k: 'Caja de la cartola', v: '+5.000 → 0 CLP' },
          { k: 'Después de ti', v: '2 en curso por otros' },
          { k: 'Tiempo estimado', v: '2 min' },
        ],
      },
      {
        cid: 'ct2',
        t: 'Aprueba la comisión de ACC-1863 y pide los saldos a DVA.',
        d: 'La caja cuadra con la comisión de custodia propuesta. Los saldos de DVA no llegaron y retienen 12 cartolas de Advisors del Sur.',
        why: [
          'Advisors del Sur · D+0 a las 12:00',
          '12 cartolas esperan',
          'Archivo atrasado 70 min',
        ],
        ba: [
          { k: 'Caja de la cartola', v: '−2.000 → 0 CLP' },
          { k: 'Saldos', v: 'sin recibir' },
          { k: 'Tiempo estimado', v: '5 min' },
        ],
      },
      {
        cid: 'ct3',
        t: 'Aprueba el interés de caja de ACC-6050.',
        d: 'De la diferencia de −750 CLP, el X29 explica −1.200 y espera a Head del BPO. El interés de caja explica +450.',
        why: ['Gestión Austral · vence 10:30', 'Propuesta lista'],
        ba: [
          { k: 'Caja de la cartola', v: '−750 → −1.200 CLP' },
          { k: 'Falta', v: 'decisión de Head' },
          { k: 'Tiempo estimado', v: '1 min' },
        ],
      },
      {
        cid: 'ct4',
        t: 'Justifica −219,45 EUR en ACC-7615.',
        d: 'varenne no encontró una causa con certeza suficiente. Revisa el archivo original o escala con el pre-análisis.',
        why: ['Capital Regata MFO · D+0 a las 12:00', 'Sin causa propuesta'],
        ba: [
          { k: 'Caja de la cartola', v: '−219,45 EUR' },
          { k: 'Precio', v: 'FIPASEATTLE desfasado' },
          { k: 'Tiempo estimado', v: '15 min' },
        ],
      },
      {
        cid: 'ct5',
        t: 'Propón el alta del portafolio 77001122%:90:EUR.',
        d: 'Sura envió una cuenta en EUR sin portafolio. varenne preparó el alta con los datos mínimos; al aprobarla se avisa al cliente.',
        cli: 'Gestión Austral',
        v: '12:00',
      },
      {
        cid: 'ct1',
        t: 'Aprueba el dividendo de SQM-B en ACC-1188.',
        d: 'BTG informó un abono de 1.240.000 CLP. varenne lo cruzó con el dividendo anunciado y propone Dividendo.',
        cli: 'Patrimonial Lima',
        v: '10:00',
      },
      {
        cid: 'ct2',
        t: 'Pide a DVA la cartola de saldos de ACC-1871.',
        d: 'El archivo de saldos no llegó al corte de las 09:30. Sin él no se puede cuadrar la caja.',
        cli: 'Advisors del Sur',
        v: '11:30',
      },
      {
        cid: 'ct3',
        t: 'Revisa el precio de FIPASEATTLE en ACC-6062.',
        d: 'El último valor cuota es del 17 sep. Usa el último precio informado o espera a la CMF.',
        cli: 'Gestión Austral',
        v: '10:30',
      },
      {
        cid: 'ct4',
        t: 'Justifica 1.250,00 USD por tipo de cambio en ACC-7620.',
        d: 'El custodio usó el dólar del día anterior. varenne propone la glosa JUS-004 con el detalle del cálculo.',
        cli: 'Capital Regata MFO',
        v: '12:00',
      },
      {
        cid: 'ct1',
        t: 'Aprueba la comisión de custodia K11 de ACC-1045.',
        d: 'Sura cobró 18.400 CLP de comisión. La equivalencia K11 ya está aprobada y cuadra la caja.',
        cli: 'Patrimonial Lima',
        v: '10:00',
      },
      {
        cid: 'ct2',
        t: 'Clasifica el abono de 3.200.000 CLP en ACC-1902.',
        d: 'Llegó un abono sin glosa. varenne propone Aporte por la referencia de la transferencia.',
        cli: 'Advisors del Sur',
        v: '11:30',
      },
      {
        cid: 'ct3',
        t: 'Revisa la diferencia de 0,40 CLP por redondeo en ACC-6071.',
        d: 'Está dentro de la tolerancia, pero la cartola no cerró sola. Confirma la glosa JUS-005.',
        cli: 'Gestión Austral',
        v: '10:30',
      },
      {
        cid: 'ct4',
        t: 'Confirma el cupón del BTP0450330 en ACC-7633.',
        d: 'El cupón llegó un día después de la fecha de la tabla de desarrollo. varenne propone Interés.',
        cli: 'Capital Regata MFO',
        v: '12:00',
      },
      {
        cid: 'ct1',
        t: 'Aprueba el rescate de MONRENTA-I en ACC-1210.',
        d: 'Sura informó un rescate de 85 cuotas. Cuadra con la orden del cliente del 21 sep.',
        cli: 'Patrimonial Lima',
        v: '10:00',
      },
      {
        cid: 'ct2',
        t: 'Justifica el movimiento informado con retraso en ACC-1915.',
        d: 'La venta del 19 sep apareció hoy en la cartola. varenne propone JUS-003.',
        cli: 'Advisors del Sur',
        v: '11:30',
      },
    ]
    const Nf = N.filter((x) => okCli({ cli: x.cli || accOf(x.cid).cli }))
    const NN = Nf.length ? Nf : N
    const i0 = st.nba % NN.length
    const nb = NN[i0]
    const nba = { ...nb, go: open(nb.cid) }
    /* abiertos: el resto de acciones pendientes, en orden de prioridad; cerrados: lo resuelto hoy */
    const CL = [
      {
        cid: 'ct6',
        t: 'Enviaste a Patrimonial Lima la pregunta por la fecha valor de ACC-2210.',
        cli: 'Patrimonial Lima',
        s: 'cerrado a las 09:18',
      },
      {
        cid: 'ct5',
        t: 'Propusiste el alta del portafolio 77001122%:90:EUR.',
        cli: 'Gestión Austral',
        s: 'cerrado a las 08:58',
      },
      {
        cid: 'ct1',
        t: 'Aprobaste el aporte de 2.000.000 CLP en ACC-1031.',
        cli: 'Patrimonial Lima',
        s: 'cerrado a las 09:36',
      },
      {
        cid: 'ct2',
        t: 'Pediste a DVA el reenvío de la cartola de ACC-1863.',
        cli: 'Advisors del Sur',
        s: 'cerrado a las 09:29',
      },
      {
        cid: 'ct3',
        t: 'Justificaste −320 CLP por redondeo en ACC-6050.',
        cli: 'Gestión Austral',
        s: 'cerrado a las 09:22',
      },
      {
        cid: 'ct4',
        t: 'Aprobaste el precio de FIPASEATTLE con el último valor informado.',
        cli: 'Capital Regata MFO',
        s: 'cerrado a las 09:14',
      },
      {
        cid: 'ct1',
        t: 'Liberaste la cartola de ACC-1022.',
        cli: 'Patrimonial Lima',
        s: 'cerrado a las 09:09',
      },
      {
        cid: 'ct2',
        t: 'Aprobaste el dividendo de CHILE en ACC-1880.',
        cli: 'Advisors del Sur',
        s: 'cerrado a las 09:01',
      },
      {
        cid: 'ct3',
        t: 'Escalaste al Head del BPO la equivalencia X29 de Sura.',
        cli: 'Gestión Austral',
        s: 'cerrado a las 08:55',
      },
      {
        cid: 'ct4',
        t: 'Justificaste 45,10 USD por fuente de precio distinta en ACC-7604.',
        cli: 'Capital Regata MFO',
        s: 'cerrado a las 08:51',
      },
      {
        cid: 'ct1',
        t: 'Liberaste la cartola de ACC-1015.',
        cli: 'Patrimonial Lima',
        s: 'cerrado a las 08:44',
      },
      {
        cid: 'ct2',
        t: 'Clasificaste un retiro de 500.000 CLP en ACC-1874.',
        cli: 'Advisors del Sur',
        s: 'cerrado a las 08:38',
      },
      {
        cid: 'ct8',
        t: 'Liberaste la cartola de ACC-1044.',
        cli: 'Capital Regata MFO',
        s: 'cerrado a las 08:47',
      },
    ].filter((x) => st.cli === 'all' || x.cli === st.cli)
    const afOpen = NN.length > 1 ? NN.map((x, k) => NN[(i0 + k) % NN.length]).slice(1) : []
    const afShow = st.af === 'cl' ? 'cl' : 'op'
    const after =
      afShow === 'op'
        ? afOpen.map((x, k) => ({
            n: k + 2,
            t: x.t,
            s: (x.cli || accOf(x.cid).cli) + ' · vence ' + (x.v || accOf(x.cid).v),
            go: open(x.cid),
            act: 'Abrir',
            cls: '',
          }))
        : CL.map((x) => ({
            n: '✓',
            t: x.t,
            s: x.cli + ' · ' + x.s,
            go: open(x.cid),
            act: 'Abrir',
            cls: 'done',
          }))
    const afSeg = [
      {
        lbl: 'Abiertos',
        n: afOpen.length,
        on: afShow === 'op',
        pick: () => this.setState({ af: 'op' }),
      },
      {
        lbl: 'Cerrados',
        n: CL.length,
        on: afShow === 'cl',
        pick: () => this.setState({ af: 'cl' }),
      },
    ]
    const afEmpty = !after.length
    const afEmptyTxt =
      afShow === 'op' ? 'No quedan otras acciones abiertas.' : 'Todavía no cierras nada hoy.'
    const tiles = (
      all
        ? [
            ['Archivos recibidos', '50 de 52', 'saldos de DVA sin recibir', 'neu', '/bpo/flujo'],
            ['Equivalencias', '43 de 52', 'validadas y homologadas', 'neu', '/bpo/equivalencias'],
            ['Conciliados', '35 de 52', '17 por conciliar', 'neu', '/bpo/flujo'],
          ]
        : [
            ['Archivos recibidos', '35 de 36', 'saldos de DVA sin recibir', 'neu', '/bpo/flujo'],
            ['Equivalencias', '29 de 36', 'validadas y homologadas', 'neu', '/bpo/equivalencias'],
            ['Conciliados', '22 de 36', '14 por conciliar', 'neu', '/bpo/flujo'],
          ]
    ).map((t) => ({
      name: t[0],
      n: t[1],
      sub: t[2],
      sq: t[3],
      ...(() => {
        const m = /(\d+) de (\d+)/.exec(t[1])
        const p = m ? Math.round((100 * +m[1]) / +m[2]) : 0
        return { p: p, pct: p + ' %' }
      })(),
      ...(() => {
        /* destino de cada ficha: Recibidas → saldos y posiciones; Validadas y homologadas → equivalencias; el resto → conciliación */
        const D = {
          'Archivos recibidos': ['/bpo/flujo', 'saldos', 'Abrir saldos y posiciones'],
          Equivalencias: ['/bpo/equivalencias', '', 'Abrir equivalencias'],
        }[t[0]] || ['/bpo/conciliacion', '', 'Abrir la conciliación']
        return {
          href: D[0],
          dest: D[1],
          tip: D[2],
          go: () => {
            try {
              if (D[1]) sessionStorage.setItem('vk-go', D[1])
              else sessionStorage.removeItem('vk-go')
            } catch (e) {}
          },
        }
      })(),
    }))
    return {
      w: this.wVals(),
      tiles,
      nbaPos:
        i0 +
        1 +
        ' de ' +
        NN.length +
        (st.cli !== 'all' && !Nf.length ? ' · ' + st.cli + ' no tiene acciones pendientes' : ''),
      clis: [{ v: 'all', n: 'Todos los clientes', sel: st.cli === 'all' }]
        .concat(
          R.filter((r) => all || r.mine)
            .map((r) => r.cli)
            .filter((c, i, a) => a.indexOf(c) === i)
            .sort((a, b) => a.localeCompare(b, 'es'))
            .map((c) => ({ v: c, n: c, sel: st.cli === c })),
        )
        .map((c) => ({
          ...c,
          selStr: String(c.sel),
          pick: () => this.setState({ cli: c.v, nba: 0, jf: 'all', dd: false }),
        })),
      dd: !!st.dd,
      ddOpen: String(!!st.dd),
      ddToggle: () => this.setState({ dd: !st.dd }),
      cliLbl: st.cli === 'all' ? 'Todos los clientes' : st.cli,
      cd,
      afSeg,
      afEmpty,
      afEmptyTxt,
      selCid: (R.find((r) => r.id === st.sel) || {}).base || st.sel,
      flow: !!st.flow,
      flowOpen: String(!!st.flow),
      toggleFlow: () => this.setState({ flow: !st.flow }),
      onCli: (e) => this.setState({ cli: e.target.value, nba: 0, jf: 'all' }),
      sumSub: all
        ? 'Toda la operación: 6 clientes y 52 cartolas. Las cartolas de otros se ven en solo lectura.'
        : 'Tus clientes asignados: 4 clientes y 36 cartolas.',
      scopes: [
        { lbl: 'Mi cartera', on: !all, pick: () => this.setState({ scope: 'mine', cli: 'all' }) },
        {
          lbl: 'Toda la operación',
          on: all,
          pick: () => this.setState({ scope: 'all', cli: 'all' }),
        },
      ],
      scopeTxt: all
        ? 'toda la operación: 6 clientes, 52 cartolas · solo lectura en cartolas de otros'
        : 'Tus clientes asignados: 4 clientes, 36 cartolas',
      stg: all
        ? {
            r: '50 de 52 · DVA saldos sin recibir',
            v: '43 de 52',
            c: '35 de 52',
            l: '31 de 52 · meta 12:00',
          }
        : {
            r: '35 de 36 · DVA saldos sin recibir',
            v: '29 de 36',
            c: '22 de 36',
            l: '17 de 36 · meta 12:00',
          },
      nba,
      after,
      skip: () => this.setState({ nba: (i0 + 1) % NN.length }),
      prev: () => this.setState({ nba: (i0 + NN.length - 1) % NN.length }),
      nbaN: i0 + 1 + ' de ' + NN.length,
      why: st.why,
      whyOpen: String(!!st.why),
      toggleWhy: () => this.setState({ why: !st.why }),
      tabs,
      rows,
      rowsFoot:
        st.tab === 'lib'
          ? 'Se muestra 1 de ' + libN + ' cartolas liberadas'
          : rows.length +
            ' cartolas · ordenadas por prioridad · clic para ver cómo se explica cada diferencia',
      jchips,
      jrows,
      jFoot:
        jv.filter((j) => j.who === 'Tú').length +
        ' tuyas · ' +
        jv.filter((j) => j.who !== 'Tú').length +
        ' de otras personas',
      open: st.open,
      sel: st.sel,
      full: st.full,
      drCls: st.full ? 'full' : '',
      toggleFull: () => this.setState({ full: !st.full }),
      close: () => this.setState({ open: false, full: false }),
      ...nextOf(),
    }
  }
}

export default Component
