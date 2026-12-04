// Lógica de Posiciones (BPO). Las cifras salen de src/datos/vistas-posiciones.ts (posiciones de Quillay con sus 12
// cierres mensuales). Aquí solo queda el estado de la interfaz: filtros, orden, páginas y pestañas. No se suma nada.
import type { ChangeEvent } from 'react'
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import { DATOS, SIN_DATO, rotuloCorte } from '@/datos/vistas'
import { compararDecimal, custodio } from '@/varenne/lectura'
import { cantidad, etiquetaMoneda, fecha, mesCorto, millones, monto, numero, porcentaje } from '@/varenne/formato'
import {
  ETIQUETA_TIPO,
  RANGOS,
  carterasDe,
  celdaMes,
  cambioCantidad,
  cierresDelRango,
  familias,
  fichas,
  lineas,
  resumenSeleccion,
  textoMetrica,
  type FiltroPosiciones,
  type LineaPos,
  type Metrica,
} from '@/datos/vistas-posiciones'
import { instrumento } from '@/varenne/lectura'

interface Hx {
  sort?: string
  dir?: 'asc' | 'desc'
  size?: number
  page?: number
  f?: Record<string, string>
}

interface Estado {
  nivel: 'port' | 'cta'
  cli: string
  ports: string[]
  ctasOff: string[]
  pq: string
  aq: string
  rango: string
  view: 'dia' | 'det'
  metric: Metrica
  tipo: string
  moneda: string
  custodio: string
  q: string
  dpg: number
  ms: string
  mdir: 'asc' | 'desc'
  hx: Hx
}

const METRICAS: [Metrica, string][] = [
  ['val', 'Valor'],
  ['qty', 'Cantidad'],
  ['var', 'Var. precio del mes'],
]

const flecha = (on: boolean, dir: string) => (on ? (dir === 'desc' ? '↓' : '↑') : '')
const aria = (on: boolean, dir: string) => (on ? (dir === 'desc' ? 'descending' : 'ascending') : 'none')
const valorDe = (e: ChangeEvent<HTMLSelectElement | HTMLInputElement>) => e.target.value

class Component extends DCLogic {
  constructor(props?: unknown) {
    super(props)
    const inicial: Estado = {
      nivel: 'port',
      cli: 'F01',
      ports: carterasDe('F01').map((c) => c.id),
      ctasOff: [],
      pq: '',
      aq: '',
      rango: '6',
      view: 'dia',
      metric: 'val',
      tipo: 'all',
      moneda: 'all',
      custodio: 'all',
      q: '',
      dpg: 0,
      ms: 'unit',
      mdir: 'asc',
      hx: {},
    }
    this.state = inicial
  }

  renderVals() {
    const s = this.state as Estado
    const set = (p: Partial<Estado>) => this.setState(p)
    const lvlP = s.nivel === 'port'
    const reinicia: Partial<Estado> = { dpg: 0, hx: { ...s.hx, page: 1 } }

    const filtro: FiltroPosiciones = {
      nivel: s.nivel,
      cli: s.cli,
      carteras: s.ports,
      ctasOff: s.ctasOff,
      tipo: s.tipo,
      moneda: s.moneda,
      custodio: s.custodio,
      q: s.q,
      rango: s.rango,
    }
    const filas: LineaPos[] = lineas(filtro)
    const cierres = cierresDelRango(s.rango)
    const sel = resumenSeleccion(s.ports)

    // ── orden de la matriz (por valor del cierre elegido, con decimales exactos) ──
    const ult = cierres[0] ?? ''
    const ordenadas = [...filas].sort((x, y) => {
      if (s.ms === 'name') {
        const c = x.nemo.localeCompare(y.nemo, 'es')
        return s.mdir === 'desc' ? -c : c
      }
      if (s.ms === 'unit') {
        const u = x.unidad.localeCompare(y.unidad, 'es')
        return u !== 0 ? u : compararDecimal(celdaMes(y.p, ult)?.valor ?? '0', celdaMes(x.p, ult)?.valor ?? '0')
      }
      const a = celdaMes(x.p, s.ms)?.valor ?? '0'
      const b = celdaMes(y.p, s.ms)?.valor ?? '0'
      const c = compararDecimal(a, b)
      return s.mdir === 'desc' ? -c : c
    })

    // ── páginas de cierres (10 por página) ──
    const POR_PAG = 10
    const nPag = Math.max(1, Math.ceil(cierres.length / POR_PAG))
    const dpg = Math.min(s.dpg, nPag - 1)
    const pagina = cierres.slice(dpg * POR_PAG, dpg * POR_PAG + POR_PAG)

    const mxCols = [
      {
        label: 'Posición',
        sub: 'valor en la moneda base de la cartera',
        cls: 'hx-c w4 stk',
        aria: aria(s.ms === 'name', s.mdir),
        ar: flecha(s.ms === 'name', s.mdir),
        sort: () => set({ ms: 'name', mdir: s.ms === 'name' && s.mdir === 'asc' ? 'desc' : 'asc' }),
      },
      {
        label: lvlP ? 'Portafolio' : 'Cuenta',
        sub: lvlP ? 'cuenta · custodio' : 'custodio · moneda',
        cls: 'hx-c w3',
        aria: aria(s.ms === 'unit', 'asc'),
        ar: flecha(s.ms === 'unit', 'asc'),
        sort: () => set({ ms: 'unit', mdir: 'asc' }),
      },
      ...pagina.map((m) => {
        const on = s.ms === m
        return {
          label: mesCorto(m),
          sub: m === ult ? 'último cierre' : 'cierre',
          cls: 'hx-c wd n',
          aria: aria(on, s.mdir),
          ar: flecha(on, s.mdir),
          sort: () => set({ ms: m, mdir: on && s.mdir === 'desc' ? 'asc' : 'desc' }),
        }
      }),
    ]
    const mxRows = ordenadas.map((l) => ({
      pos: l.nemo,
      posSub: `${l.nombre} · ${etiquetaMoneda(l.p.monedaInstrumento)}`,
      unit: l.unidad,
      unitSub: l.unidadSub,
      cs: pagina.map((m) => {
        const t = textoMetrica(l.p, m, s.metric)
        const chg = s.metric === 'qty' && cambioCantidad(l.p, m)
        return {
          t: t.t,
          cls: `hx-c wd n${t.vacio ? ' mut' : ''}${chg ? ' chg' : ''}`,
          tip: chg ? 'La cantidad cambió ese cierre' : '',
        }
      }),
    }))
    const unitNote =
      s.metric === 'val'
        ? 'Valor de cierre en la moneda base de cada cartera (CLP o USD); nunca se suman monedas distintas.'
        : s.metric === 'qty'
          ? 'Cuotas, acciones o nominal al cierre.'
          : 'Variación del precio del instrumento en el mes, en %.'
    const matrix = {
      cols: mxCols,
      rows: mxRows,
      tot: [],
      hasTot: false,
      empty: mxRows.length === 0,
      pgTxt: pagina.length
        ? `${mesCorto(pagina[0] ?? '')} al ${mesCorto(pagina[pagina.length - 1] ?? '')} · cierres ${dpg * POR_PAG + 1}–${dpg * POR_PAG + pagina.length} de ${cierres.length}`
        : 'sin cierres',
      noNew: dpg <= 0,
      noOld: dpg >= nPag - 1,
      newer: () => set({ dpg: dpg - 1 }),
      older: () => set({ dpg: dpg + 1 }),
      newest: () => set({ dpg: 0 }),
      oldest: () => set({ dpg: nPag - 1 }),
      unitNote,
    }
    const metrics = METRICAS.map(([k, n]) => ({ n, on: String(s.metric === k), pick: () => set({ metric: k }) }))

    // ── detalle: una fila por posición y cierre ──
    const recs = filas.flatMap((l) =>
      cierres.map((m) => {
        const c = celdaMes(l.p, m)
        return { l, m, c }
      }),
    )
    const H = s.hx
    const size = H.size ?? 50
    const sk = H.sort ?? 'fecha'
    const dir = H.dir ?? 'desc'
    const f = H.f ?? {}
    const valorClave = (r: (typeof recs)[number], k: string): string => {
      if (k === 'fecha') return r.m
      if (k === 'unit') return r.l.unidad
      if (k === 'nemo') return r.l.nemo
      if (k === 'tipo') return r.l.tipo
      if (k === 'mon') return r.l.p.monedaInstrumento
      return ''
    }
    const filtradas = recs.filter((r) => Object.entries(f).every(([k, v]) => v === 'all' || valorClave(r, k) === v))
    const sg = dir === 'desc' ? -1 : 1
    filtradas.sort((x, y) => {
      let c = 0
      if (sk === 'valor') c = compararDecimal(x.c?.valor ?? '0', y.c?.valor ?? '0')
      else if (sk === 'qty') c = compararDecimal(x.c?.cantidad ?? '0', y.c?.cantidad ?? '0')
      else if (sk === 'var') c = compararDecimal(x.c?.variacionPrecioPct ?? '0', y.c?.variacionPrecioPct ?? '0')
      else c = valorClave(x, sk).localeCompare(valorClave(y, sk), 'es', { numeric: true })
      return c !== 0 ? c * sg : x.l.nemo.localeCompare(y.l.nemo, 'es')
    })
    const n = filtradas.length
    const paginas = Math.max(1, Math.ceil(n / size))
    const pg = Math.min(Math.max(1, H.page ?? 1), paginas)
    const i0 = (pg - 1) * size
    const setHx = (p: Hx) => set({ hx: { ...s.hx, ...p } })
    const uniq = (k: string): [string, string][] =>
      [...new Set(recs.map((r) => valorClave(r, k)))].sort((a, b) => a.localeCompare(b, 'es')).map((x) => [x, k === 'fecha' ? mesCorto(x) : x])
    const colDef: { k: string; label: string; num: boolean; w: string }[] = [
      { k: 'fecha', label: 'Cierre', num: true, w: 'w2' },
      { k: 'unit', label: lvlP ? 'Portafolio' : 'Cuenta', num: false, w: 'w4' },
      { k: 'nemo', label: 'Instrumento', num: false, w: 'w4' },
      { k: 'tipo', label: 'Tipo', num: false, w: 'w2' },
      { k: 'mon', label: 'Moneda', num: false, w: 'w1' },
      { k: 'qty', label: 'Cantidad', num: true, w: 'w2' },
      { k: 'var', label: 'Var. precio del mes', num: true, w: 'w2' },
      { k: 'valor', label: 'Valor en la cartera', num: true, w: 'w2' },
    ]
    const claseCol = (c: { w: string; num: boolean }, extra = '') => `hx-c ${c.w}${c.num ? ' n' : ''}${extra ? ` ${extra}` : ''}`
    const htCols = colDef.map((c) => {
      const on = c.k === sk
      return {
        label: c.label,
        cls: claseCol(c),
        aria: aria(on, dir),
        ar: flecha(on, dir),
        title: on ? 'Invertir el orden' : `Ordenar por ${c.label.toLowerCase()}`,
        sort: () => (on ? setHx({ dir: dir === 'desc' ? 'asc' : 'desc', page: 1 }) : setHx({ sort: c.k, dir: c.num ? 'desc' : 'asc', page: 1 })),
      }
    })
    const htRows = filtradas.slice(i0, i0 + size).map((r) => {
      const p = r.l.p
      const cel = (c: (typeof colDef)[number], t: string, extra = '', sub = '') => ({
        cls: claseCol(c, extra),
        t: t === '' ? '—' : t,
        s: sub,
        hasS: sub !== '',
      })
      return {
        cls: '',
        c: [
          cel(colDef[0] as (typeof colDef)[number], mesCorto(r.m)),
          cel(colDef[1] as (typeof colDef)[number], r.l.unidad, 'b', r.l.unidadSub),
          cel(colDef[2] as (typeof colDef)[number], r.l.nemo, '', r.l.nombre),
          cel(colDef[3] as (typeof colDef)[number], r.l.tipo),
          cel(colDef[4] as (typeof colDef)[number], etiquetaMoneda(p.monedaInstrumento)),
          cel(colDef[5] as (typeof colDef)[number], r.c ? cantidad(r.c.cantidad, instrumento(p.instrumentoId)?.decimalesCantidad ?? 0) : '—'),
          cel(colDef[6] as (typeof colDef)[number], porcentaje(r.c?.variacionPrecioPct ?? null, 2, true)),
          cel(colDef[7] as (typeof colDef)[number], r.c ? monto(r.c.valor, p.monedaBase) : '—', 'b', etiquetaMoneda(p.monedaBase)),
        ],
      }
    })
    const filtrosDet = [
      { k: 'unit', label: lvlP ? 'Portafolio' : 'Cuenta' },
      { k: 'nemo', label: 'Instrumento' },
      { k: 'tipo', label: 'Tipo' },
    ].map((sx) => ({
      label: sx.label,
      opts: [{ v: 'all', n: 'Todos', sel: (f[sx.k] ?? 'all') === 'all' }, ...uniq(sx.k).map(([v, nm]) => ({ v, n: nm, sel: f[sx.k] === v }))],
      on: (e: ChangeEvent<HTMLSelectElement>) => setHx({ f: { ...f, [sx.k]: valorDe(e) }, page: 1 }),
    }))
    const nAct = Object.values(f).filter((v) => v !== 'all').length
    const ht = {
      sels: filtrosDet,
      cols: htCols,
      rows: htRows,
      empty: n === 0,
      count: `${numero(String(n))} ${n === 1 ? 'fila' : 'filas'}`,
      order: `ordenado por ${(colDef.find((c) => c.k === sk)?.label ?? sk).toLowerCase()}${dir === 'desc' ? ', de mayor a menor' : ', de menor a mayor'}${n !== recs.length ? ` · de ${numero(String(recs.length))} en total` : ''}`,
      hasClear: nAct > 0,
      clear: () => set({ hx: { sort: H.sort, dir: H.dir, size: H.size } }),
      pageTxt: n ? `${numero(String(i0 + 1))}–${numero(String(Math.min(n, i0 + size)))} de ${numero(String(n))}` : '0 de 0',
      pgOf: `página ${pg} de ${numero(String(paginas))}`,
      noPrev: pg <= 1,
      noNext: pg >= paginas,
      first: () => setHx({ page: 1 }),
      prev: () => setHx({ page: pg - 1 }),
      next: () => setHx({ page: pg + 1 }),
      last: () => setHx({ page: paginas }),
      sizes: [25, 50, 100, 250].map((z) => ({ v: String(z), n: `${z} por página`, sel: z === size })),
      onSize: (e: ChangeEvent<HTMLSelectElement>) => setHx({ size: Number(valorDe(e)), page: 1 }),
    }

    // ── filtros ──
    const carterasCli = carterasDe(s.cli)
    const ctasDeSel = DATOS.cuentas.filter((c) => s.ports.includes(c.carteraId))
    const pq = s.pq.toLowerCase()
    const aq = s.aq.toLowerCase()
    const nombreCartera = (id: string) => DATOS.carteras.find((c) => c.id === id)?.nombre ?? id
    const pf = {
      sum:
        s.ports.length === 0
          ? 'Ninguna cartera'
          : s.ports.length === carterasCli.length
            ? `Todas las carteras · ${carterasCli.length}`
            : s.ports.length === 1
              ? nombreCartera(s.ports[0] ?? '')
              : `${nombreCartera(s.ports[0] ?? '')} y ${s.ports.length - 1} más`,
      q: s.pq,
      onQ: (e: ChangeEvent<HTMLInputElement>) => set({ pq: valorDe(e) }),
      opts: carterasCli
        .filter((c) => !pq || `${c.nombre} ${c.id}`.toLowerCase().includes(pq))
        .map((c) => ({
          n: c.nombre,
          s: `${c.codigo} · ${c.cuentaIds.length} ${c.cuentaIds.length === 1 ? 'cuenta' : 'cuentas'} · ${etiquetaMoneda(c.monedaBase)}`,
          on: String(s.ports.includes(c.id)),
          pick: () => set({ ports: s.ports.includes(c.id) ? s.ports.filter((x) => x !== c.id) : [...s.ports, c.id], ...reinicia }),
        })),
      all: () => set({ ports: carterasCli.map((c) => c.id), ...reinicia }),
      none: () => set({ ports: [], ...reinicia }),
      tags: s.ports.map((id) => ({ n: nombreCartera(id), rm: () => set({ ports: s.ports.filter((x) => x !== id), ...reinicia }) })),
      empty: false,
    }
    pf.empty = pf.opts.length === 0
    const ctasOn = ctasDeSel.filter((c) => !s.ctasOff.includes(c.id))
    const ac = {
      sum:
        ctasDeSel.length === 0
          ? 'Sin carteras elegidas'
          : ctasOn.length === ctasDeSel.length
            ? `Todas las cuentas · ${ctasDeSel.length}`
            : ctasOn.length
              ? `${ctasOn.length} de ${ctasDeSel.length} cuentas`
              : 'Ninguna cuenta',
      q: s.aq,
      onQ: (e: ChangeEvent<HTMLInputElement>) => set({ aq: valorDe(e) }),
      opts: ctasDeSel
        .filter((c) => !aq || `${c.referencia} ${c.id} ${custodio(c.custodioId)?.nombre ?? ''}`.toLowerCase().includes(aq))
        .map((c) => ({
          n: `${c.id} · ${c.referencia}`,
          s: `${nombreCartera(c.carteraId)} · ${custodio(c.custodioId)?.nombre ?? ''}`,
          on: String(!s.ctasOff.includes(c.id)),
          pick: () => set({ ctasOff: s.ctasOff.includes(c.id) ? s.ctasOff.filter((x) => x !== c.id) : [...s.ctasOff, c.id], ...reinicia }),
        })),
      all: () => set({ ctasOff: [], ...reinicia }),
      none: () => set({ ctasOff: ctasDeSel.map((c) => c.id), ...reinicia }),
      empty: ctasDeSel.length === 0,
    }
    const firms = [{ id: 'all', nombre: 'Todas las familias' }, ...familias()].map((x) => ({ v: x.id, n: x.nombre, sel: s.cli === x.id }))
    const onFirm = (e: ChangeEvent<HTMLSelectElement>) => {
      const c = valorDe(e)
      set({ cli: c, ports: carterasDe(c).map((x) => x.id), ctasOff: [], ...reinicia })
    }
    const pers = RANGOS.map((r) => ({ n: r.n, on: String(s.rango === r.id), pick: () => set({ rango: r.id, ...reinicia }) }))
    const opt = (cur: string, lista: [string, string][]) => lista.map(([v, nm]) => ({ v, n: nm, sel: cur === v }))
    const tipos = [...new Set(Object.values(ETIQUETA_TIPO))].sort((a, b) => a.localeCompare(b, 'es'))
    const custs = DATOS.custodios.map((c) => [c.id, c.nombre] as [string, string])

    const fch = fichas(sel, filas, cierres)
    const nUn = new Set(filas.map((l) => l.unidad)).size
    const headline =
      s.ports.length === 0
        ? 'Elige al menos una cartera para ver sus posiciones.'
        : sel.clave
          ? `${sel.nombre}: ${numero(String(filas.length))} ${filas.length === 1 ? 'posición' : 'posiciones'}${sel.monedas.length ? ` valen ${sel.monedas.map((m) => millones(m.patrimonio, m.moneda)).join(' y ')} al ${fecha(DATOS.firma.corte)}` : ''}.`
          : `${numero(String(s.ports.length))} carteras elegidas: ${numero(String(filas.length))} ${filas.length === 1 ? 'posición' : 'posiciones'} en ${numero(String(nUn))} ${lvlP ? 'portafolios' : 'cuentas'}.`

    // ── gráfico: serie mensual del patrimonio del alcance exacto (la serie ya viene calculada) ──
    const serie = sel.serie
    const chart = { path: '', area: '', grid: [] as { y: string; pct: string; l: string }[], x0: '', x1: '', xm: '', has: serie.length > 1 }
    if (serie.length > 1) {
      // Solo geometría del dibujo: la cifra mostrada sale del JSON.
      const vs = serie.map((p) => Number(p.valor))
      const lo = Math.min(...vs)
      const hi = Math.max(...vs)
      const pad = (hi - lo || hi * 0.01) * 0.12
      const mn = lo - pad
      const mx = hi + pad
      const X0 = 64
      const X1 = 1180
      const Y0 = 12
      const Y1 = 150
      const X = (j: number) => X0 + (j / (serie.length - 1)) * (X1 - X0)
      const Y = (v: number) => Y1 - ((v - mn) / (mx - mn)) * (Y1 - Y0)
      chart.path = vs.map((v, j) => `${j ? 'L' : 'M'}${X(j).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ')
      chart.area = `${chart.path} L${X1} ${Y1} L${X0} ${Y1} Z`
      const m0 = sel.monedas[0]
      chart.grid = [0, 1, 2].map((k) => {
        const v = mn + (mx - mn) * (0.1 + k * 0.4)
        const lbl = m0 ? (millones(String(Math.round(v)), m0.moneda).split(' MM ')[0] ?? '') : ''
        return { y: Y(v).toFixed(1), pct: ((Y(v) / 172) * 100).toFixed(2), l: lbl }
      })
      chart.x0 = serie[0]?.etiqueta ?? ''
      chart.x1 = serie[serie.length - 1]?.etiqueta ?? ''
      chart.xm = serie[Math.floor(serie.length / 2)]?.etiqueta ?? ''
    }

    return {
      headline,
      meta: `${lvlP ? 'Por portafolio: cada posición con su cuenta y su custodio' : 'Por cuenta: cada cuenta con su custodio y su moneda'} · cierre de cada mes · del más nuevo al más antiguo · ${rotuloCorte()}`,
      lv: { p: String(lvlP), c: String(!lvlP) },
      goPort: () => set({ nivel: 'port', dpg: 0, hx: {} }),
      goCta: () => set({ nivel: 'cta', dpg: 0, hx: {} }),
      pf,
      ac,
      isCta: !lvlP,
      firms,
      onFirm,
      pers,
      types: opt(s.tipo, [['all', 'Todos'], ...tipos.map((t) => [t, t] as [string, string])]),
      onType: (e: ChangeEvent<HTMLSelectElement>) => set({ tipo: valorDe(e), dpg: 0 }),
      ccys: opt(s.moneda, [['all', 'Todas'], ['CLP', 'CLP'], ['USD', 'USD'], ['UF', 'UF']]),
      onCcy: (e: ChangeEvent<HTMLSelectElement>) => set({ moneda: valorDe(e), dpg: 0 }),
      custs: opt(s.custodio, [['all', 'Todos'], ...custs]),
      onCust: (e: ChangeEvent<HTMLSelectElement>) => set({ custodio: valorDe(e), dpg: 0 }),
      q: s.q,
      onQ: (e: ChangeEvent<HTMLInputElement>) => set({ q: valorDe(e), dpg: 0 }),
      hasClear: s.tipo !== 'all' || s.moneda !== 'all' || s.custodio !== 'all' || s.q !== '',
      clear: () => set({ tipo: 'all', moneda: 'all', custodio: 'all', q: '', hx: {} }),
      tiles: fch,
      ch: chart,
      chTitle: `Patrimonio de la selección, en ${sel.monedas[0] ? `MM ${sel.monedas[0].moneda}` : 'su moneda'} · cierre de cada mes`,
      vw: { d: String(s.view === 'dia'), t: String(s.view === 'det') },
      goDia: () => set({ view: 'dia' }),
      goDet: () => set({ view: 'det' }),
      isDia: s.view === 'dia',
      isDet: s.view === 'det',
      metrics,
      mx: matrix,
      ht,
      exp: avisarAccion,
      hasToast: false,
      toast: '',
    }
  }
}

export default Component
