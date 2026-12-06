// @ts-nocheck
// Mi día · estado de la interfaz. Las cifras de las firmas visibles llegan por props (./Main.firmas: bosque de los
// clientes del BPO, agregado con el selector «Cliente»); el reloj, la agenda base y el mercado salen de ./Main.datos (Quillay Patrimonial y la operación del cierre:
// meta y serie horaria de liberación, agenda, hitos e indicadores de mercado). Lo personal (eventos propios de la
// agenda, pendientes propios y marcas de hecho) se guarda en el navegador, como en el original; no toca la operación.
import { DCLogic } from '@/comp/dc'
import * as D from './Main.datos'
import { textoMetaDe, textoRitmoDe } from './Main.firmas'
import { agregarEvento, agregarPropio, marcarHecho, quitarPropio } from './Main.sesion'
import { hacer, haceCuanto } from '@/comp/sesion'
import { rotuloResolucion } from '@/datos/cola-sesion'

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
    const MK = D.MERCADO.map((x) => [x.id, x.n, x.s, x.v, x.d, x.serie, x.dTxt])
    const DEF = {
      on: { ck: 1, ag: 1, ca: 1, td: 1, cl: 1, mk: 1, rt: 1, hm: 1, nt: 1 },
      sz: {},
      ord: W.map((x) => x[0]),
      mk: ['usd', 'uf', 'acl', 'aus', 'cu'],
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
      { wcfg: false, wm: D.MES_CORTE, wday: D.DIA_CORTE, evT: '', evN: '', tdN: '', cli: 'all' },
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
    const A = this.props.dia
    const P = this.props
    const cd = textoMetaDe(A)
    const libN = A.liberadas
    const timePct = Math.min(100, Math.max(0, ((nowMin - 480) / 240) * 100)).toFixed(1)
    const pace = textoRitmoDe(A)
    const hello = hh < 12 ? 'Buenos días' : hh < 20 ? 'Buenas tardes' : 'Buenas noches'
    /* agenda */
    const EV0 = (P.agenda || D.AGENDA_DIA).map((e) => [e.hora, e.titulo, e.sub, e.clave ? 1 : 0])
    const toMin = (t) => {
      const a = String(t).split(':')
      return +a[0] * 60 + (+a[1] || 0)
    }
    const evs = EV0.map((e) => ({ t: e[0], n: e[1], s: e[2], k: e[3] }))
      .concat((P.eventos || []).map((e) => ({ t: e.t, n: e.n, s: 'agregado por ti · ' + haceCuanto(e.en, P.ahora), k: '' })))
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
      ['us', 'EE. UU.'],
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
    /* día hábil del corte dentro de su mes (lunes a viernes, sin feriados de Chile) */
    const habiles = []
    for (let d = 1; d <= new Date(D.ANIO_CORTE, D.MES_CORTE + 1, 0).getDate(); d++) {
      const dw = new Date(D.ANIO_CORTE, D.MES_CORTE, d).getDay()
      if (dw !== 0 && dw !== 6 && !HD.cl.some((h) => h[0] === D.MES_CORTE && h[1] === d)) habiles.push(d)
    }
    const diaHabil = habiles.includes(D.DIA_CORTE)
      ? 'día hábil ' + (habiles.indexOf(D.DIA_CORTE) + 1) + ' de ' + habiles.length
      : 'día no hábil'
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
    /* marcas del calendario: hoy (eventos clave de la agenda) e hitos del cierre */
    const MKS = {}
    const mk_ = (iso, t) => {
      const k = Number(iso.slice(0, 4)) + '-' + (Number(iso.slice(5, 7)) - 1) + '-' + Number(iso.slice(8, 10))
      ;(MKS[k] = MKS[k] || []).push(t)
    }
    mk_(D.CORTE, 'Hoy · ' + D.ROTULO_CORTE)
    ;(P.agenda || D.AGENDA_DIA).filter((e) => e.clave).forEach((e) => mk_(D.CORTE, e.titulo + ' ' + e.hora))
    ;(P.hitos || []).forEach((h) => mk_(h.iso, h.t))
    const m = st.wm,
      y = D.ANIO_CORTE,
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
          m === D.MES_CORTE && d === D.DIA_CORTE ? 'today' : '',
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
    const hechos = P.hechos || {}
    const resol = P.resol || {}
    const T0 = (P.pend || []).map((a) => ({ id: a.clave, t: a.t, s: (A.firmas.length > 1 ? a.firma + ' · ' : '') + a.s, tg: a.tg, href: a.href }))
    const tasks = T0.map((t) => {
      const r = resol[t.id]
      return { ...t, tgCls: 'v', mine: false, res: r }
    })
      .concat(
        (P.propios || []).map((t) => ({
          id: t.id,
          t: t.t,
          s: 'pendiente tuyo · ' + haceCuanto(t.en, P.ahora),
          tg: 'Tuyo',
          href: '/bpo/main',
          tgCls: '',
          mine: true,
        })),
      )
      .map((t) => {
        const h = hechos[t.id]
        const r = t.res
        const isDone = !!h || !!(r && r.modo === 'justificado')
        return {
          ...t,
          s: r ? rotuloResolucion(r) + ' en Proceso del día · ' + haceCuanto(r.en, P.ahora) : h ? t.s + ' · hecho ' + haceCuanto(h.en, P.ahora) : t.s,
          done: isDone,
          cls: isDone ? 'done' : '',
          // marca personal de hecho (con Deshacer): no resuelve el caso en la operación
          tog: () => marcarHecho(t.id, t.t, !h),
          rm: (e) => {
            if (e && e.preventDefault) e.preventDefault()
            quitarPropio(t.id, t.t)
          },
        }
      })
    tasks.sort((a, b) => a.done - b.done)
    const openT = tasks.filter((t) => !t.done).length
    const addTd = () => {
      const n = String(st.tdN || '').trim()
      if (!n) return
      agregarPropio(n)
      this.setState({ tdN: '' })
    }
    const addEv = () => {
      const n = String(st.evN || '').trim()
      if (!n) return
      agregarEvento(st.evT || p2(hh) + ':' + p2(mm), n)
      this.setState({ evN: '', evT: '' })
    }
    /* clientes: con «Todos los clientes», una barra por firma; con una firma, sus familias */
    const CL = A.firmas.length > 1
      ? A.firmas.map((f) => [f.nombre, f.liberadas, f.enProceso, f.cuentasDia])
      : (A.firmas[0] ? A.firmas[0].familias : []).map((x) => [x.nombre, x.liberadas, x.enProceso, x.total])
    const cli = CL.map((c) => ({
      n: c[0],
      v: c[1] + ' de ' + c[3] + ' liberadas',
      ok: c[3] ? ((c[1] / c[3]) * 100).toFixed(1) : '0',
      wa: c[3] ? ((c[2] / c[3]) * 100).toFixed(1) : '0',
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
      d: x[6],
      c: x[4] < 0 ? 'dn' : 'fl',
      p: spark(x[5]),
    }))
    /* ritmo */
    const RT = A.serie.map((p) => [toMin(p.hora), p.liberadas])
    const X = (t) => 40 + ((t - 480) / 240) * 500,
      Y = (n) => 150 - (n / (A.cuentasDia || 1)) * 130
    const rtPts = RT
    const rtPath = rtPts
      .map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1))
      .join(' ')
    const lastP = RT.length ? RT[RT.length - 1] : [480, 0]
    const rtArea = rtPts.length
      ? rtPath + ' L' + X(lastP[0]).toFixed(1) + ' 150 L' + X(rtPts[0][0]).toFixed(1) + ' 150 Z'
      : ''
    const rtNeed = 'M' + X(toMin(A.desde)).toFixed(1) + ' ' + Y(0).toFixed(1) + ' L' + X(toMin(A.hasta)).toFixed(1) + ' ' + Y(A.meta).toFixed(1)
    /* hitos */
    const hitos = [{ d: '30', m: 'nov', t: 'Corte', s: 'Cartolas del ' + D.ROTULO_CORTE }].concat(
      (P.hitos || []).map((h) => ({ d: h.d, m: h.m, t: h.t, s: h.s })),
    )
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
      hello: hello + ', ' + D.NOMBRE_SESION,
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
        const antes = JSON.parse(JSON.stringify(L))
        const pref = (o) => {
          Object.keys(L).forEach((k) => delete L[k])
          save(o)
        }
        hacer({
          texto: 'Widgets vueltos a lo predeterminado',
          detalle: 'Orden, tamaños y datos de mercado',
          aplicar: () => pref(Object.assign(JSON.parse(JSON.stringify(DEF)), { note: antes.note })),
          deshacer: () => pref(antes),
        })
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
      date: D.FECHA_LARGA + ' · ' + diaHabil,
      libN,
      /* barra de avance: cuentas liberadas sobre el total (conteo, no importes) */
      libPct: A.cuentasDia ? ((100 * libN) / A.cuentasDia).toFixed(1) : '0',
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
      rtArea,
      rtNeed,
      libTot: String(A.cuentasDia),
      rtNx: X(lastP[0]).toFixed(1),
      rtNy: Y(lastP[1]).toFixed(1),
      rtTxt: pace,
      rtAria: 'Liberadas: ' + libN + ' de ' + A.cuentasDia + '. ' + pace,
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
        sel: D.CARTOLAS[0] ? D.CARTOLAS[0].id : '',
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
    /* faltan hasta la hora de la meta, con el mismo reloj del widget «Hora y meta» */
    const p2 = (x) => String(x).padStart(2, '0')
    const nowS = 9 * 3600 + 40 * 60 + Math.floor((Date.now() - this._cdT0) / 1000)
    const A = this.props.dia
    const [mh, mmn] = A.hasta.split(':').map(Number)
    const cdLeft = Math.max(0, mh * 3600 + mmn * 60 - nowS)
    const cd =
      textoMetaDe(A) +
      (cdLeft > 0
        ? ' · faltan ' + p2(Math.floor(cdLeft / 3600)) + ':' + p2(Math.floor((cdLeft % 3600) / 60)) + ':' + p2(cdLeft % 60)
        : ' · hora cumplida')
    const open = (id) => () => this.setState({ open: true, sel: id })
    const R = D.CARTOLAS
    const okCli = (r) => st.cli === 'all' || r.cli === st.cli
    const vis = R.filter((r) => (all || r.mine) && okCli(r))
    const libN = vis.filter((r) => r.tab === 'lib').length
    const T = [
      ['res', 'Por resolver'],
      ['esp', 'Esperando a otros'],
      ['lib', 'Liberadas'],
    ]
    const tabs = T.map((t) => ({
      lbl: t[1],
      n: vis.filter((r) => r.tab === t[0]).length,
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
    const J = D.COLA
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
    const N = D.ACCIONES
    const Nf = N.filter((x) => okCli({ cli: x.cli || accOf(x.cid).cli }))
    const NN = Nf.length ? Nf : N
    const i0 = NN.length ? st.nba % NN.length : 0
    const nb = NN[i0]
    const nba = { ...(nb || { t: 'No hay acciones pendientes para ti.', d: '', why: [], ba: [], cid: '' }), go: open(nb ? nb.cid : '') }
    /* abiertos: el resto de acciones pendientes, en orden de prioridad; cerrados: lo resuelto hoy */
    const CL = D.CERRADOS.filter((x) => st.cli === 'all' || x.cli === st.cli)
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
      [
        ['Archivos recibidos', A.total.cartolas.recibidas + ' de ' + A.total.cartolas.esperadas, A.custodiosSinArchivo.length ? 'sin recibir: ' + A.custodiosSinArchivo.join(', ') : 'todos recibidos', 'neu', '/bpo/flujo'],
        ['Equivalencias', A.mapeosTotal - A.mapeosPendientes + ' de ' + A.mapeosTotal, A.mapeosPendientes + ' por resolver', 'neu', '/bpo/equivalencias'],
        ['Cuadran', A.cuadran + ' de ' + A.cuentasDia, A.porRevisar + ' por revisar', 'neu', '/bpo/conciliacion'],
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
        ? 'Toda la operación: ' + D.FAMILIAS_DEL_CORTE + ' familias y ' + D.TOTAL_CUENTAS + ' cuentas-día del corte.'
        : 'Tus casos: ' + D.MIS_FAMILIAS + ' familias y ' + D.MIS_CARTOLAS + ' cuentas-día.',
      scopes: [
        { lbl: 'Mi cartera', on: !all, pick: () => this.setState({ scope: 'mine', cli: 'all' }) },
        {
          lbl: 'Toda la operación',
          on: all,
          pick: () => this.setState({ scope: 'all', cli: 'all' }),
        },
      ],
      scopeTxt:
        (A.firmas.length > 1 ? A.firmas.length + ' clientes · ' + A.familias + ' familias y clientes' : (A.firmas[0] ? A.firmas[0].nombre + ' · ' + A.familias + ' ' + A.firmas[0].perimetro.plural : '')) +
        ' · ' + A.cuentasDia + ' cuentas-día · ' + D.ROTULO_CORTE,
      stg: {
        r: D.RECIBIDAS + ' de ' + D.ESPERADAS + (D.CUSTODIOS_SIN_ARCHIVO ? ' · sin recibir: ' + D.CUSTODIOS_SIN_ARCHIVO : ''),
        v: D.MAPEOS_TOTAL - D.MAPEOS_PENDIENTES + ' de ' + D.MAPEOS_TOTAL,
        c: D.CONCILIADAS + ' de ' + D.TOTAL_CUENTAS,
        l: D.LIBERADAS + ' de ' + D.TOTAL_CUENTAS + ' · meta: ' + D.TEXTO_META,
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
