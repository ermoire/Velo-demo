// Posiciones (cliente y BPO, src/comp/PosicionesCuerpo.tsx), fiel a cliente/Posiciones.dc.html.
// Cada fila es un instrumento en un custodio dentro del alcance y la moneda elegidos (las posiciones de las carteras del
// alcance en esa moneda base se suman con Decimal; CLP y USD nunca se mezclan). Valor, costo, cantidades, precios y la
// serie mensual salen de Quillay (src/varenne/lectura); resultado, ingresos, realizado y rentabilidad por ventana, lotes
// de compra y TIR salen de src/datos/extra/posiciones.json (scripts/generar-posiciones.mjs); duración de
// extra/activos-mercado.json y vencimiento de la ficha del maestro (precios-extra).
import type EXTRA_Q from '@/datos/extra/posiciones.json'
import type MERCADO_Q from '@/datos/extra/activos-mercado.json'
import { extraActiva } from '@/datos/firma-activa'
import { DATOS, ETIQUETA_CLASE, alcancePorClave, ancestros, cartera, custodio, familia, instrumento, nombreCustodio, nombreInstrumento, perfilDe, posicionesDe, precioDe } from '@/varenne/lectura'
import { cantidad, etiquetaMoneda, fecha, fechaCorta, mesCorto, millones, monto, numero, plural, precio } from '@/varenne/formato'
import { Decimal, type DecimalValue } from '@/varenne/decimal'
import type { Alcance, ClaseRaiz, Posicion, ResumenMoneda } from '@/varenne/tipos'
import { rotuloCorte } from '@/datos/vistas'
import { cifra, partirMM } from '@/datos/vistas-cartola-cliente'
import { twrAlcance } from '@/datos/referencias'
import { extraDe } from '@/datos/precios-extra'

// Extras de la firma activa (mismo nombre y forma que los de Quillay).
const EXTRA = await extraActiva<typeof EXTRA_Q>('posiciones')
const MERCADO = await extraActiva<typeof MERCADO_Q>('activos-mercado')

export type Cols = 'val' | 'res' | 'ren' | 'rf' | 'cal' | 'all'
export type Metrica = 'v' | 'qty' | 'un' | 'rm'

export interface EstadoPosiciones {
  fb: { scope: string; per: string; cur: string; cls: string; cust: string }
  fbOpen: string | null
  fbQ: string
  view: 'corte' | 'mes'
  grp: 'clase' | 'moneda' | 'custodio' | 'none'
  cols: Cols
  metric: Metrica
  q: string
  open: string | null
}

export const ESTADO_INICIAL: EstadoPosiciones = {
  fb: { scope: 'familia:F01', per: 'ytd', cur: 'CLP', cls: 'all', cust: 'all' },
  fbOpen: null,
  fbQ: '',
  view: 'corte',
  grp: 'clase',
  cols: 'res',
  metric: 'v',
  q: '',
  open: null,
}

// ───────────── datos propios por posición ─────────────
interface VentanaPos {
  res: string
  ing: string
  rz: string
  twr: string | null
  loc: string | null
  fx: string | null
}
interface ExtraPos {
  meses: readonly { mes: string; res: string; ing: string; twr: string | null }[]
  ventanas: Readonly<Record<string, VentanaPos>>
  lotes: readonly { fecha: string; cantidad: string; costo: string }[]
}
const POS = (EXTRA as unknown as { posiciones: Record<string, ExtraPos> }).posiciones
const TIR = (EXTRA as unknown as { instrumentos: Record<string, { tir: string; uf: boolean }> }).instrumentos
const DUR = (MERCADO as unknown as { instrumentos: Record<string, { duracion?: string | null }> }).instrumentos

/** Ventanas del filtro Período: el mes del corte, el año y los últimos 12 meses (las que la serie de porMes cubre). */
export const VENTANAS_POSICIONES = (EXTRA as unknown as { ventanas: string[] }).ventanas

type Parche = Partial<EstadoPosiciones>
interface Celda {
  v: string
  cls: string
}
interface Opcion {
  id: string
  name: string
  short?: string
  sub?: string
  meta?: string
  lvl?: string
}

const D = (x: string | number): DecimalValue => new Decimal(x)
const CERO = D(0)
/** Un cero redondeado no lleva signo ni va en rojo. */
const sinMenosCero = (v: string): string => (/^−[0,.]+( %)?$/.test(v) ? v.slice(1) : v)
const celda = (v: string, cls = ''): Celda => {
  const t = sinMenosCero(v)
  return { v: t, cls: cls === 'vx-neg' && !t.startsWith('−') ? '' : cls }
}
const NEG = 'vx-neg'
const negT = (t: string): string => (t.startsWith('−') ? NEG : '')
const neg = (x: DecimalValue | null): string => (x !== null && x.lt('-0.000001') ? NEG : '')
const dp = (mon: string) => (mon === 'CLP' ? 0 : 2)
const txt = (x: DecimalValue, mon: string) => x.toDecimalPlaces(dp(mon), Decimal.ROUND_HALF_UP).toFixed(dp(mon))
/** Celda de importe: CLP en millones con un decimal (como el HTML), USD completo con dos. */
const tabla = (x: DecimalValue, mon: string, conSigno = false): string => {
  const t = mon === 'CLP' ? millones(txt(x, mon), mon).replace(/ MM .*$/, '') : monto(txt(x, mon), mon)
  return conSigno && x.gt(0) && !/^[0,.]+$/.test(t) ? `+${t}` : sinMenosCero(t)
}
const unidadTabla = (mon: string) => (mon === 'CLP' ? 'MM CLP' : etiquetaMoneda(mon))
const pctTxt = (x: DecimalValue, d = 2, conSigno = true) => sinMenosCero(`${numero(x.toDecimalPlaces(d, Decimal.ROUND_HALF_UP).toFixed(d), d, conSigno)} %`)
const ptsTxt = (x: DecimalValue) => numero(x.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2), 2, true)
const firmado = (x: string, f: (v: string) => string): string => (D(x).gt(0) ? `+${f(x)}` : f(x))

// ───────────── filas: instrumento × custodio ─────────────
interface Fila {
  key: string
  insId: string
  custodioId: string
  clase: ClaseRaiz
  monIns: string
  ps: Posicion[]
  v: DecimalValue
  cost: DecimalValue
  qty: DecimalValue
  un: DecimalValue
  peso: DecimalValue
  rz: DecimalValue
  inc: DecimalValue
  tot: DecimalValue
  /** Rentabilidad, local y efecto de moneda ponderados por valor (null si ninguna posición la tiene). */
  r: DecimalValue | null
  loc: DecimalValue | null
  fx: DecimalValue | null
  ctr: DecimalValue
}

function ponderado(ps: Posicion[], get: (p: Posicion) => string | null): DecimalValue | null {
  let num = CERO
  let den = CERO
  for (const p of ps) {
    const x = get(p)
    if (x === null) continue
    num = num.plus(D(x).times(p.valor))
    den = den.plus(p.valor)
  }
  return den.isZero() ? null : num.div(den)
}

function armarFilas(r: ResumenMoneda, ventana: string): Fila[] {
  const porClave = new Map<string, Posicion[]>()
  for (const p of posicionesDe(r)) {
    const k = `${p.instrumentoId}|${p.custodioId}`
    const l = porClave.get(k)
    if (l) l.push(p)
    else porClave.set(k, [p])
  }
  const sum = (ps: Posicion[], f: (p: Posicion) => string) => ps.reduce((a, p) => a.plus(f(p)), CERO)
  const vent = (p: Posicion): VentanaPos | undefined => POS[p.id]?.ventanas[ventana]
  return [...porClave.entries()]
    .map(([key, ps]) => {
      const p0 = ps[0]!
      const rz = sum(ps, (p) => vent(p)?.rz ?? '0')
      const inc = sum(ps, (p) => vent(p)?.ing ?? '0')
      const res = sum(ps, (p) => vent(p)?.res ?? '0')
      return {
        key,
        insId: p0.instrumentoId,
        custodioId: p0.custodioId,
        clase: p0.clase,
        monIns: p0.monedaInstrumento,
        ps,
        v: sum(ps, (p) => p.valor),
        cost: sum(ps, (p) => p.costo),
        qty: sum(ps, (p) => p.cantidad),
        un: sum(ps, (p) => p.noRealizado),
        peso: sum(ps, (p) => r.pesoPosicion[p.id] ?? '0'),
        rz,
        inc,
        tot: res.plus(inc),
        r: ponderado(ps, (p) => vent(p)?.twr ?? null),
        loc: ponderado(ps, (p) => vent(p)?.loc ?? null),
        fx: ponderado(ps, (p) => vent(p)?.fx ?? null),
        ctr: ps.reduce((a, p) => {
          const t = vent(p)?.twr
          return t == null ? a : a.plus(D(r.pesoPosicion[p.id] ?? '0').times(t).div(100))
        }, CERO),
      }
    })
    .sort((a, b) => b.v.comparedTo(a.v))
}

// ───────────── columnas ─────────────
interface Columna {
  l: string
  s: string
  fila: (f: Fila) => Celda
  sub: ((l: Fila[]) => Celda) | null
}
const sumF = (l: Fila[], k: 'v' | 'cost' | 'un' | 'peso' | 'rz' | 'inc' | 'tot' | 'ctr') => l.reduce((a, f) => a.plus(f[k]), CERO)
const pondF = (l: Fila[], k: 'r' | 'loc' | 'fx'): DecimalValue | null => {
  let num = CERO
  let den = CERO
  for (const f of l) {
    const x = f[k]
    if (x === null) continue
    num = num.plus(x.times(f.v))
    den = den.plus(f.v)
  }
  return den.isZero() ? null : num.div(den)
}
const ETIQUETA_CAT: Record<string, string> = { SIN_PRECIO: 'sin precio', INCOHERENTE: 'incoherente', DESFASADO: 'desfasado', ARRASTRADO: 'arrastrado', SIN_TESTIGO: 'sin testigo' }
const esCaja = (f: Fila) => f.clase === 'caja'
const duracionDe = (insId: string): string | null => DUR[insId]?.duracion ?? null
const vencimientoDe = (insId: string): string | null => extraDe(insId)?.activo.terminos?.vencimiento ?? null
const tirDe = (insId: string): string | null => {
  const t = TIR[insId]
  return t ? (t.uf ? `UF + ${numero(t.tir, 2)} %` : `${numero(t.tir, 2)} %`) : null
}

function columnas(mon: string): Record<string, Columna> {
  const u = unidadTabla(mon)
  return {
    qty: { l: 'Cantidad', s: 'nominales o cuotas', fila: (f) => celda(esCaja(f) ? '—' : cantidad(f.qty.toFixed(), instrumento(f.insId)?.decimalesCantidad ?? 0)), sub: null },
    px: { l: 'Precio', s: 'por unidad', fila: (f) => celda(esCaja(f) ? '—' : precio(f.ps[0]!.precio, f.monIns)), sub: null },
    pxd: {
      l: 'Fecha del precio',
      s: 'ámbar si no es del día',
      fila: (f) => {
        const p = f.ps[0]!
        const ok = p.categoriaPrecio === 'OK'
        return celda(ok ? fechaCorta(p.fechaPrecio) : `${fechaCorta(p.fechaPrecio)} · ${ETIQUETA_CAT[p.categoriaPrecio] ?? p.categoriaPrecio}`, ok ? '' : 'vx-warn')
      },
      sub: null,
    },
    v: { l: 'Valor de mercado', s: u, fila: (f) => celda(tabla(f.v, mon)), sub: (l) => celda(tabla(sumF(l, 'v'), mon)) },
    w: { l: 'Peso', s: '% del alcance', fila: (f) => celda(pctTxt(f.peso, 1, false)), sub: (l) => celda(pctTxt(sumF(l, 'peso'), 1, false)) },
    cost: { l: 'Costo', s: u, fila: (f) => celda(tabla(f.cost, mon)), sub: (l) => celda(tabla(sumF(l, 'cost'), mon)) },
    cpx: {
      l: 'Costo medio',
      s: 'por unidad',
      fila: (f) => {
        if (esCaja(f) || f.qty.isZero()) return celda('—')
        const cm = f.ps.reduce((a, p) => a.plus(D(p.costoMedio).times(p.cantidad)), CERO).div(f.qty)
        return celda(numero(cm.toDecimalPlaces(f.monIns === 'CLF' ? 4 : 2).toFixed(f.monIns === 'CLF' ? 4 : 2), f.monIns === 'CLF' ? 4 : 2))
      },
      sub: null,
    },
    un: { l: 'No realizado', s: u, fila: (f) => celda(tabla(f.un, mon, true), neg(f.un)), sub: (l) => celda(tabla(sumF(l, 'un'), mon, true), neg(sumF(l, 'un'))) },
    unp: {
      l: 'No realizado',
      s: '% sobre el costo',
      fila: (f) => (f.cost.isZero() ? celda('—') : celda(pctTxt(f.un.div(f.cost).times(100)), neg(f.un))),
      sub: (l) => {
        const c = sumF(l, 'cost')
        return c.isZero() ? celda('—') : celda(pctTxt(sumF(l, 'un').div(c).times(100)), neg(sumF(l, 'un')))
      },
    },
    rz: { l: 'Realizado', s: 'en el período', fila: (f) => celda(tabla(f.rz, mon, true), neg(f.rz)), sub: (l) => celda(tabla(sumF(l, 'rz'), mon, true), neg(sumF(l, 'rz'))) },
    inc: { l: 'Dividendos e intereses', s: 'en el período', fila: (f) => celda(tabla(f.inc, mon, true)), sub: (l) => celda(tabla(sumF(l, 'inc'), mon, true)) },
    tot: { l: 'Resultado total', s: 'en el período', fila: (f) => celda(tabla(f.tot, mon, true), neg(f.tot)), sub: (l) => celda(tabla(sumF(l, 'tot'), mon, true), neg(sumF(l, 'tot'))) },
    r: {
      l: 'Rentabilidad',
      s: 'TWR del período',
      fila: (f) => celda(f.r === null ? '—' : pctTxt(f.r), neg(f.r)),
      sub: (l) => {
        const x = pondF(l, 'r')
        return celda(x === null ? '—' : pctTxt(x), neg(x))
      },
    },
    loc: {
      l: 'Rentabilidad local',
      s: 'sin efecto de moneda',
      fila: (f) => celda(f.loc === null ? '—' : pctTxt(f.loc), neg(f.loc)),
      sub: (l) => {
        const x = pondF(l, 'loc')
        return celda(x === null ? '—' : pctTxt(x), neg(x))
      },
    },
    fx: { l: 'Efecto de la moneda', s: 'dentro de la rentabilidad', fila: (f) => celda(f.fx === null ? '—' : pctTxt(f.fx), neg(f.fx)), sub: null },
    ctr: { l: 'Contribución', s: 'puntos', fila: (f) => celda(ptsTxt(f.ctr), neg(f.ctr)), sub: (l) => celda(ptsTxt(sumF(l, 'ctr')), neg(sumF(l, 'ctr'))) },
    tir: { l: 'TIR de mercado', s: '', fila: (f) => celda(tirDe(f.insId) ?? '—'), sub: null },
    dur: {
      l: 'Duración',
      s: 'años',
      fila: (f) => celda(duracionDe(f.insId) ? numero(duracionDe(f.insId)!, 1) : '—'),
      sub: (l) => {
        const con = l.filter((f) => duracionDe(f.insId))
        const v = sumF(con, 'v')
        if (v.isZero()) return celda('')
        return celda(numero(con.reduce((a, f) => a.plus(D(duracionDe(f.insId)!).times(f.v)), CERO).div(v).toDecimalPlaces(1).toFixed(1), 1))
      },
    },
    vto: { l: 'Vencimiento', s: '', fila: (f) => celda(vencimientoDe(f.insId) ? mesCorto(vencimientoDe(f.insId)!) : '—'), sub: null },
    fte: { l: 'Fuente del precio', s: '', fila: (f) => celda(precioDe(f.insId)?.fuente ?? '—'), sub: null },
    edad: { l: 'Antigüedad', s: 'días hábiles', fila: (f) => celda(String(precioDe(f.insId)?.edad ?? '—')), sub: null },
    fxid: { l: 'Tipo de cambio', s: 'identificador', fila: (f) => celda(f.ps[0]!.fxRateId ?? '—'), sub: null },
  }
}

const CONJUNTOS: Record<Cols, string[]> = {
  val: ['qty', 'px', 'pxd', 'v', 'w'],
  res: ['v', 'cost', 'cpx', 'un', 'unp', 'rz', 'inc', 'tot'],
  ren: ['v', 'w', 'r', 'loc', 'fx', 'ctr'],
  rf: ['v', 'tir', 'dur', 'vto', 'inc'],
  cal: ['fte', 'pxd', 'edad', 'fxid', 'v'],
  all: ['qty', 'px', 'pxd', 'v', 'w', 'cost', 'cpx', 'un', 'unp', 'rz', 'inc', 'tot', 'r', 'fx', 'ctr', 'tir', 'dur', 'vto'],
}

// ───────────── vista por mes ─────────────
interface PuntoMes {
  v: DecimalValue
  qty: DecimalValue
  un: DecimalValue
  rm: DecimalValue | null
  chg: boolean
}
function serieFila(f: Fila): Map<string, PuntoMes> {
  const out = new Map<string, PuntoMes>()
  const fechas = f.ps[0]!.porMes.map((m) => m.fecha)
  fechas.forEach((fe, k) => {
    let v = CERO
    let qty = CERO
    let un = CERO
    let chg = false
    for (const p of f.ps) {
      const m = p.porMes[k]
      if (!m) continue
      v = v.plus(m.valor)
      qty = qty.plus(m.cantidad)
      // Costo del mes: el costo de la posición en proporción a la cantidad que había ese mes.
      const c = D(p.cantidad).isZero() ? CERO : D(p.costo).times(m.cantidad).div(p.cantidad)
      un = un.plus(D(m.valor).minus(c))
      if (k > 0 && p.porMes[k - 1]!.cantidad !== m.cantidad) chg = true
    }
    const rm = ponderado(f.ps, (p) => POS[p.id]?.meses[k]?.twr ?? null)
    out.set(fe, { v, qty, un, rm, chg })
  })
  return out
}

// ───────────── filtros ─────────────
function opcionesAlcance(): Opcion[][] {
  const org = alcancePorClave('organizacion')
  const metaAlcance = (a: Alcance): string => a.monedas.map((m) => cifra(m.patrimonio, m.moneda)).join(' · ')
  const mk = (a: Alcance, lvl: string): Opcion => {
    const c = a.tipo === 'cartera' && a.id !== null ? cartera(a.id) : undefined
    return { id: a.clave, name: c ? `${c.codigo} · ${c.nombre}` : a.nombre, short: c ? c.codigo : a.nombre, sub: '', meta: metaAlcance(a), lvl }
  }
  const fams: Opcion[] = []
  for (const f of DATOS.familias) {
    const a = alcancePorClave(`familia:${f.id}`)
    if (!a) continue
    fams.push(mk(a, ''))
    for (const c of DATOS.carteras.filter((x) => x.familiaId === f.id)) {
      const ac = alcancePorClave(`cartera:${c.id}`)
      if (ac) fams.push(mk(ac, 'l1'))
    }
  }
  return [org ? [mk(org, '')] : [], fams]
}

/** Rótulos de cada ventana: nombre largo, corto (para «en …») y el tramo de fechas. */
function periodo(v: string): { name: string; short: string; sub: string; ventana: string } {
  const corte = DATOS.firma.corte
  const anio = corte.slice(0, 4)
  const dia = `${Number(corte.slice(8, 10))} ${mesCorto(corte).split(' ')[0]}`
  if (v === 'ytd') return { name: `${anio} al ${dia}`, short: anio, sub: `1 ene al ${dia} ${anio}`, ventana: v }
  if (v === '12m') return { name: 'Últimos 12 meses', short: '12 meses', sub: `1 dic ${Number(anio) - 1} al ${dia} ${anio}`, ventana: v }
  const r = DATOS.ventanas.find((x) => x.id === v)?.rotulo ?? v
  return { name: r, short: mesCorto(`${v}-01`), sub: `1 al ${dia} ${anio}`, ventana: v }
}

/** Resumen de la moneda elegida; si el alcance no la tiene, la primera que tenga. */
function resumenDe(a: Alcance, cur: string): ResumenMoneda {
  return a.monedas.find((m) => m.moneda === cur) ?? a.monedas[0]!
}

export function construirPosiciones(s: EstadoPosiciones, poner: (p: Parche) => void) {
  const alc = alcancePorClave(s.fb.scope) ?? alcancePorClave(ESTADO_INICIAL.fb.scope)!
  const r = resumenDe(alc, s.fb.cur)
  const mon = r.moneda
  const per = periodo(VENTANAS_POSICIONES.includes(s.fb.per) ? s.fb.per : 'ytd')
  const car = alc.tipo === 'cartera' && alc.id !== null ? cartera(alc.id) : undefined
  const q = s.q.trim().toLowerCase()
  const todas = armarFilas(r, per.ventana)
  const lista = todas.filter((f) => {
    const ins = instrumento(f.insId)
    const texto = `${ins?.nombre ?? ''} ${ins?.isin ?? ''} ${ins?.nemotecnico ?? ''}`.toLowerCase()
    return (s.fb.cls === 'all' || f.clase === s.fb.cls) && (s.fb.cust === 'all' || f.custodioId === s.fb.cust) && (!q || texto.includes(q))
  })
  const sinFiltros = !q && s.fb.cls === 'all' && s.fb.cust === 'all'
  const corto = (a: Alcance) => (a.tipo === 'organizacion' ? DATOS.firma.nombre : a.nombre)
  const here = car ? car.codigo : corto(alc)
  const C = columnas(mon)

  // Columnas.
  const esMes = s.view === 'mes'
  const claves = esMes ? [] : CONJUNTOS[s.cols]
  const fechasMes = (todas[0]?.ps[0]?.porMes.map((m) => m.fecha) ?? []).filter((fe) => (per.ventana === 'ytd' ? fe.startsWith(DATOS.firma.corte.slice(0, 4)) : per.ventana === '12m' ? true : fe.startsWith(per.ventana)))
  const head = esMes
    ? fechasMes.map((fe, i) => ({ l: mesCorto(fe), s: i === fechasMes.length - 1 ? 'al corte' : 'cierre de mes' }))
    : claves.map((k) => ({ l: C[k]!.l, s: C[k]!.s }))
  const series = new Map<string, Map<string, PuntoMes>>()
  const serie = (f: Fila) => {
    let x = series.get(f.key)
    if (!x) {
      x = serieFila(f)
      series.set(f.key, x)
    }
    return x
  }
  const celdasFila = (f: Fila): Celda[] => {
    if (!esMes) return claves.map((k) => C[k]!.fila(f))
    const se = serie(f)
    return fechasMes.map((fe) => {
      const p = se.get(fe)
      if (!p) return celda('—')
      if (s.metric === 'qty') return celda(esCaja(f) ? '—' : cantidad(p.qty.toFixed(), instrumento(f.insId)?.decimalesCantidad ?? 0), p.chg ? 'ps-chg' : '')
      if (s.metric === 'un') return celda(tabla(p.un, mon, true), neg(p.un))
      if (s.metric === 'rm') return celda(p.rm === null ? '—' : pctTxt(p.rm), neg(p.rm))
      return celda(tabla(p.v, mon))
    })
  }
  const celdasSub = (l: Fila[]): Celda[] => {
    if (!esMes) return claves.map((k) => (C[k]!.sub ? C[k]!.sub!(l) : celda('')))
    return fechasMes.map((fe) => {
      if (s.metric === 'qty') return celda('')
      const pts = l.map((f) => serie(f).get(fe)).filter((x): x is PuntoMes => !!x)
      if (s.metric === 'rm') {
        let num = CERO
        let den = CERO
        for (const p of pts) {
          if (p.rm === null) continue
          num = num.plus(p.rm.times(p.v))
          den = den.plus(p.v)
        }
        const x = den.isZero() ? null : num.div(den)
        return celda(x === null ? '—' : pctTxt(x), neg(x))
      }
      const t = pts.reduce((a, p) => a.plus(s.metric === 'un' ? p.un : p.v), CERO)
      return s.metric === 'un' ? celda(tabla(t, mon, true), neg(t)) : celda(tabla(t, mon))
    })
  }

  // Detalle de una fila: por hijo del alcance (familia o cartera) o, en una cartera, por lote de compra.
  const kidWord = alc.tipo === 'cartera' ? 'lote de compra' : alc.tipo === 'familia' ? 'cartera' : 'familia'
  const detalle = (f: Fila) => {
    if (alc.tipo === 'cartera') {
      return f.ps.flatMap((p) => {
        const lotes = POS[p.id]?.lotes ?? []
        return lotes.map((l) => {
          const v = D(p.cantidad).isZero() ? CERO : D(p.valor).times(l.cantidad).div(p.cantidad)
          const un = v.minus(l.costo)
          const rr = D(l.costo).isZero() ? null : un.div(l.costo).times(100)
          return {
            name: `Compra del ${fecha(l.fecha)}`,
            sub: `${cantidad(l.cantidad, instrumento(p.instrumentoId)?.decimalesCantidad ?? 0)} ${esCaja(f) ? 'de saldo' : 'nominales o cuotas'} · ${nombreCustodio(p.custodioId)}`,
            v: tabla(v, mon),
            p: f.v.isZero() ? '—' : pctTxt(v.div(f.v).times(100), 1, false),
            cost: tabla(D(l.costo), mon),
            un: tabla(un, mon, true),
            uCls: negT(tabla(un, mon, true)),
            r: rr === null ? '—' : pctTxt(rr),
            rCls: rr === null ? '' : negT(pctTxt(rr)),
            raw: v,
          }
        })
      })
    }
    // Familia: por cartera. Firma: por familia (sumando sus carteras).
    const grupos = new Map<string, Posicion[]>()
    for (const p of f.ps) {
      const k = alc.tipo === 'familia' ? p.carteraId : (cartera(p.carteraId)?.familiaId ?? p.carteraId)
      const l = grupos.get(k)
      if (l) l.push(p)
      else grupos.set(k, [p])
    }
    return [...grupos.entries()].map(([k, ps]) => {
      const v = ps.reduce((a, p) => a.plus(p.valor), CERO)
      const cost = ps.reduce((a, p) => a.plus(p.costo), CERO)
      const un = ps.reduce((a, p) => a.plus(p.noRealizado), CERO)
      const rr = ponderado(ps, (p) => POS[p.id]?.ventanas[per.ventana]?.twr ?? null)
      const c = cartera(k)
      const fam = familia(k)
      return {
        name: alc.tipo === 'familia' ? `${c?.codigo ?? k} · ${c?.nombre ?? ''}` : (fam?.nombre ?? k),
        sub: alc.tipo === 'familia' ? `${ps.map((p) => p.cuentaId).join(', ')} · ${perfilDe(c?.perfilId ?? '')?.nombre.toLowerCase() ?? ''}` : plural(ps.length, 'cartera', 'carteras'),
        v: tabla(v, mon),
        p: f.v.isZero() ? '—' : pctTxt(v.div(f.v).times(100), 1, false),
        cost: tabla(cost, mon),
        un: tabla(un, mon, true),
        uCls: negT(tabla(un, mon, true)),
        r: rr === null ? '—' : pctTxt(rr),
        rCls: rr === null ? '' : negT(pctTxt(rr)),
        raw: v,
      }
    })
  }

  // Grupos.
  const claveGrupo = (f: Fila): string => (s.grp === 'clase' ? f.clase : s.grp === 'moneda' ? f.monIns : s.grp === 'custodio' ? f.custodioId : 'todas')
  const nombreGrupo = (k: string): string => (s.grp === 'clase' ? ETIQUETA_CLASE[k as ClaseRaiz] : s.grp === 'moneda' ? (k === 'CLF' ? 'UF' : k === 'CLP' ? 'Pesos (CLP)' : k === 'USD' ? 'Dólares (USD)' : k) : s.grp === 'custodio' ? nombreCustodio(k) : 'Todas')
  const orden: string[] = []
  const porGrupo = new Map<string, Fila[]>()
  for (const f of lista) {
    const k = claveGrupo(f)
    if (!porGrupo.has(k)) {
      porGrupo.set(k, [])
      orden.push(k)
    }
    porGrupo.get(k)!.push(f)
  }
  // Clase en el orden de la asignación (renta fija, renta variable, …); el resto, por valor.
  if (s.grp === 'clase') {
    const ordenClase = Object.keys(ETIQUETA_CLASE)
    orden.sort((a, b) => ordenClase.indexOf(a) - ordenClase.indexOf(b))
  }
  const grupos = orden.map((k) => {
    const l = porGrupo.get(k)!
    return {
      name: nombreGrupo(k),
      sub: plural(l.length, 'posición', 'posiciones'),
      show: s.grp !== 'none',
      c: celdasSub(l),
      rows: l.map((f) => {
        const abierta = s.open === f.key
        const ins = instrumento(f.insId)
        const det = abierta
          ? detalle(f)
              .sort((a, b) => b.raw.comparedTo(a.raw))
              .slice(0, 9)
          : []
        return {
          name: ins?.nombre ?? nombreInstrumento(f.insId),
          sub: `${ins?.nemotecnico ?? ins?.isin ?? f.insId} · ${etiquetaMoneda(f.monIns)} · ${custodio(f.custodioId)?.nombre ?? f.custodioId}`,
          cls: abierta ? 'on' : '',
          open: abierta,
          c: celdasFila(f),
          toggle: () => poner({ open: abierta ? null : f.key }),
          det,
          detLbl: `${ins?.nombre ?? ''}, abierta por ${kidWord}`,
          detFirst: alc.tipo === 'cartera' ? 'Lote' : 'Dónde está',
          detR: alc.tipo === 'cartera' ? 'Rentabilidad desde la compra' : 'Rentabilidad',
          insId: f.insId,
        }
      }),
    }
  })

  // Barra de filtros.
  const [gOrg, gFam] = opcionesAlcance()
  const defs: { id: keyof EstadoPosiciones['fb']; label: string; search?: boolean; reset?: Parche; groups: { label: string; items: Opcion[] }[] }[] = [
    { id: 'scope', label: 'Alcance', search: true, reset: { open: null }, groups: [{ label: '', items: gOrg ?? [] }, { label: 'Familias y sus carteras', items: gFam ?? [] }] },
    { id: 'per', label: 'Período', groups: [{ label: '', items: VENTANAS_POSICIONES.map((v) => ({ id: v, ...periodo(v) })) }] },
    { id: 'cur', label: 'Moneda', groups: [{ label: '', items: alc.monedas.map((m) => ({ id: m.moneda, name: etiquetaMoneda(m.moneda) })) }] },
    { id: 'cls', label: 'Clase', groups: [{ label: '', items: [{ id: 'all', name: 'Todas' }, ...(Object.keys(ETIQUETA_CLASE) as ClaseRaiz[]).map((c) => ({ id: c, name: ETIQUETA_CLASE[c] }))] }] },
    { id: 'cust', label: 'Custodio', groups: [{ label: '', items: [{ id: 'all', name: 'Todos' }, ...DATOS.custodios.map((c) => ({ id: c.id, name: c.nombre }))] }] },
  ]
  const actual: Record<string, string> = { ...s.fb, cur: mon, per: per.ventana }
  const fb = defs.map((d) => {
    const abierto = s.fbOpen === d.id
    const filtro = abierto && d.search ? s.fbQ.toLowerCase() : ''
    let valor = ''
    const groups = d.groups
      .map((g) => ({
        label: g.label,
        items: g.items
          .filter((o) => {
            if (o.id === actual[d.id]) valor = d.id === 'per' ? o.name : (o.short ?? o.name)
            return !filtro || `${o.name} ${o.sub ?? ''}`.toLowerCase().includes(filtro)
          })
          .map((o) => ({
            name: o.name,
            sub: o.sub ?? '',
            meta: o.meta ?? '',
            lvl: o.lvl ?? '',
            on: o.id === actual[d.id],
            pick: () => poner({ fb: { ...s.fb, [d.id]: o.id }, fbOpen: null, fbQ: '', ...(d.reset ?? {}) }),
          })),
      }))
      .filter((g) => g.items.length > 0)
    return { label: d.label, value: valor, open: abierto, search: !!d.search, empty: groups.length === 0, groups, toggle: () => poner({ fbOpen: abierto ? null : d.id, fbQ: '' }) }
  })

  // Cifras de cabecera: las de la selección.
  const V = sumF(lista, 'v')
  const Co = sumF(lista, 'cost')
  const Un = sumF(lista, 'un')
  const Rz = sumF(lista, 'rz')
  const In = sumF(lista, 'inc')
  const peso = sumF(lista, 'peso')
  const twrSel = sinFiltros ? twrAlcance(alc.clave, mon, per.ventana) : null
  const rr = twrSel !== null ? D(twrSel) : pondF(lista, 'r')
  const noOk = lista.filter((f) => f.ps[0]!.categoriaPrecio !== 'OK').length
  const kpi = (l: string, x: DecimalValue, sub: string, conSigno = false, cls = '') => {
    const t = conSigno ? firmado(txt(x, mon), (y) => cifra(y, mon)) : cifra(txt(x, mon), mon)
    return { l, ...partirMM(t), s: sub, cls }
  }
  const kpis = [
    kpi('Valor de mercado', V, `${pctTxt(peso, 1, false)} del alcance`),
    kpi('Costo', Co, 'precio medio ponderado'),
    kpi('No realizado', Un, Co.isZero() ? 'valor menos costo' : `${pctTxt(Un.div(Co).times(100))} sobre el costo`, true, neg(Un)),
    kpi(`Realizado, ${per.short}`, Rz, 'ventas y vencimientos', true, neg(Rz)),
    kpi('Dividendos e intereses', In, per.sub, true),
    rr === null
      ? { l: `Rentabilidad, ${per.short}`, v: '—', u: '', s: 'la selección no tiene rentabilidad en el período', cls: '' }
      : { l: `Rentabilidad, ${per.short}`, v: pctTxt(rr).replace(/ %$/, ''), u: '%', s: noOk ? plural(noOk, 'precio no es del día', 'precios no son del día') : 'todos los precios son del día', cls: neg(rr) },
  ]

  const headline = `${here} tiene ${plural(lista.length, 'posición', 'posiciones')} por ${cifra(txt(V, mon), mon)}: ${firmado(txt(Un, mon), (x) => tabla(D(x), mon))} sin realizar y ${firmado(txt(Rz, mon), (x) => tabla(D(x), mon))} realizado en ${per.short}.`
  const subAlcance = car ? [car.codigo, perfilDe(car.perfilId)?.nombre.toLowerCase() ?? ''].filter(Boolean).join(' · ') : plural(r.carteras, 'cartera', 'carteras')

  const nCols = esMes ? fechasMes.length : claves.length
  const titulos: Record<Cols, string> = { val: 'su valorización', res: 'su resultado', ren: 'su rentabilidad', rf: 'sus datos de renta fija', cal: 'la calidad del dato', all: 'todas las columnas' }
  const metricas: Record<Metrica, string> = { v: 'Valor de mercado', qty: 'Cantidad', un: 'No realizado', rm: 'Rentabilidad del mes' }
  const pestañas = <K extends keyof EstadoPosiciones>(clave: K, ops: [EstadoPosiciones[K], string][]) =>
    ops.map(([id, name]) => ({ name, on: s[clave] === id, pick: () => poner({ [clave]: id } as Parche) }))

  return {
    fb,
    fbQ: s.fbQ,
    fbOnQ: (e: { target: { value: string } }) => poner({ fbQ: e.target.value }),
    fbClose: () => poner({ fbOpen: null, fbQ: '' }),
    here,
    kidWord,
    path: ancestros(alc)
      .slice(0, -1)
      .map((a) => ({ name: corto(a), go: () => poner({ fb: { ...s.fb, scope: a.clave }, open: null }) })),
    headline,
    meta: [alc.nombre, subAlcance, per.sub, etiquetaMoneda(mon), `corrida ${DATOS.snapshot.runId}`, rotuloCorte()].join(' · '),
    kpis,
    tblTitle: esMes ? `${metricas[s.metric]} de cada posición, mes a mes.` : `Posiciones al ${fecha(DATOS.firma.corte)}, con ${titulos[s.cols]}.`,
    tblSub: esMes ? 'Los meses siguen al filtro de período · el punto marca el mes en que cambió la cantidad' : 'Subtotales por grupo · los precios que no son del día van en ámbar',
    q: s.q,
    onQ: (e: { target: { value: string } }) => poner({ q: e.target.value }),
    viewTabs: pestañas('view', [
      ['corte', 'Al corte'],
      ['mes', 'Por mes'],
    ]),
    grpTabs: pestañas('grp', [
      ['clase', 'Clase'],
      ['moneda', 'Moneda'],
      ['custodio', 'Custodio'],
      ['none', 'Sin agrupar'],
    ]),
    setLbl: esMes ? 'Métrica' : 'Columnas',
    setTabs: esMes
      ? pestañas('metric', [
          ['v', 'Valor'],
          ['qty', 'Cantidad'],
          ['un', 'No realizado'],
          ['rm', 'Rentabilidad'],
        ])
      : pestañas('cols', [
          ['val', 'Valorización'],
          ['res', 'Resultado'],
          ['ren', 'Rentabilidad'],
          ['rf', 'Renta fija'],
          ['cal', 'Calidad del dato'],
          ['all', 'Todas'],
        ]),
    gc: `minmax(250px,2.4fr) repeat(${nCols},minmax(104px,1fr))`,
    minW: `${270 + nCols * 118}px`,
    head,
    groups: grupos,
    none: lista.length === 0,
    tot: celdasSub(lista),
    totSub: `${numero(String(lista.length))} de ${plural(todas.length, 'posición', 'posiciones')}`,
    corte: fecha(DATOS.firma.corte),
  }
}
