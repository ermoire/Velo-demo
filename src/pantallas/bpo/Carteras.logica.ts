// Lógica de «Carteras» (BPO): arma lo que pinta Carteras.cuerpo.tsx a partir de modeloCartola360() y de los selectores
// de src/datos (Quillay y extra). Solo busca, filtra, ordena y da formato; la aritmética va en src/datos/vistas-carteras-bpo.
import { DATOS, rotuloCorte } from '@/datos/vistas'
import { cifraMM, modeloCartola360, type ModeloCartola360 } from '@/datos/vistas-cartola360'
import { acumular, pesosDeConjunto, proporcion, restar, sumar } from '@/datos/vistas-carteras-bpo'
import { linajeDe } from '@/datos/linaje'
import { nombreReferencia, rangoPolitica, refAlcance, referenciaAlcance, twrAlcance, twrCartera, twrMesesAlcance } from '@/datos/referencias'
import { ETIQUETA_CLASE, alcancePorClave, cartera, compararDecimal, custodio, instrumento, nombreCustodio, perfilDe, posicionesDe, rentabilidad } from '@/varenne/lectura'
import { etiquetaMoneda, fecha, mesCorto, mesLargo, millones, numero, plural, porcentaje, signo } from '@/varenne/formato'
import { CLASES_RAIZ, type Alcance, type ClaseRaiz, type Posicion, type ResumenMoneda } from '@/varenne/tipos'

export type Tab = 'res' | 'rent' | 'expo' | 'pos'
export const TABS: readonly { id: Tab; nombre: string }[] = [
  { id: 'res', nombre: 'Resumen' },
  { id: 'rent', nombre: 'Rentabilidad' },
  { id: 'expo', nombre: 'Exposición' },
  { id: 'pos', nombre: 'Posiciones' },
]

export const neg = (v: string | null | undefined) => (v && signo(v) < 0 ? 'neg' : '')
/** Millones sin la unidad: «3.326,9». */
export const mm = (v: string | null | undefined, mon: string) => (v === null || v === undefined ? '—' : cifraMM(v, mon).n)
/** Millones con signo explícito: «+12,4». */
export const mmS = (v: string | null | undefined, mon: string) => (v === null || v === undefined ? '—' : `${signo(v) > 0 ? '+' : ''}${cifraMM(v, mon).n}`)
export const unidadMM = (mon: string) => `MM ${etiquetaMoneda(mon)}`
export const pts = (v: string | null | undefined, dp = 2) => (v === null || v === undefined ? '—' : `${numero(v, dp, true)} pts`)
export const pct = (v: string | null | undefined, dp = 2, s = true) => (v === null || v === undefined ? '—' : porcentaje(v, dp, s))

export const TONO = (i: number) => (i < 6 ? `var(--cl${i})` : 'var(--surface-2)')
export const TONO_FG = (i: number) => (i < 6 ? `var(--cl${i}-fg)` : 'var(--fg)')
export const TONO_MK = (i: number) => (i < 6 ? `var(--cl${i}-mk)` : 'var(--chart-gray-2)')

/** Frase corta de la ventana («en lo que va del año»). */
export function fraseVentana(v: string, rotulo: string): string {
  if (v === 'ytd') return 'en lo que va del año'
  if (v === '12m') return 'en los últimos 12 meses'
  if (v === 'inicio') return 'desde el inicio'
  return `en ${rotulo.toLowerCase()}`
}

/** ¿El mes «AAAA-MM» cae dentro de la ventana elegida? (para oscurecerlo en los gráficos). */
export function mesDentro(mes: string, v: string): boolean {
  if (/^\d{4}-\d{2}$/.test(v)) return mes === v
  if (v === 'ytd') return mes.startsWith(DATOS.firma.corte.slice(0, 4))
  return true
}

export const carteraAlc = (id: string): ResumenMoneda | undefined => alcancePorClave(`cartera:${id}`)?.monedas[0]
export const nombreAlcance = (a: Alcance) => (a.tipo === 'organizacion' ? 'Toda la firma' : a.nombre)
export const desviosDe = (id: string) => {
  const r = carteraAlc(id)
  return r ? refAlcance(`cartera:${id}`, r.moneda)?.desvios : undefined
}
export const fueraDe = (id: string) => Object.values(desviosDe(id) ?? {}).filter((d) => d.estado !== 'dentro').length

/** Rango «desde – hasta» de la ventana, leído de la rentabilidad de la primera cartera con dato. */
export function rangoVentana(ids: readonly string[], v: string): string {
  for (const id of ids) {
    const x = rentabilidad(id, v)
    if (x) return `${fecha(x.desde)} – ${fecha(x.hasta)}`
  }
  return ''
}

/** Clases con peso en el alcance (las vacías no ocupan columna). */
export const clasesDe = (r: ResumenMoneda): ClaseRaiz[] => CLASES_RAIZ.filter((k) => signo(r.asignacion.clase.find((l) => l.clave === k)?.peso ?? '0') !== 0)
export const pesoClase = (r: ResumenMoneda, k: ClaseRaiz) => r.asignacion.clase.find((l) => l.clave === k)?.peso ?? '0'
export const valorClase = (r: ResumenMoneda, k: ClaseRaiz) => r.asignacion.clase.find((l) => l.clave === k)?.valor ?? '0'

export interface Cabecera {
  m: ModeloCartola360
  nombre: string
  pill: string
  pillSub: string
  titulo: string
  meta: string
  aparte: string
  strip: { l: string; v: string; s: string }[]
  kpis: { k: string; kSub: string; v: string; u: string; s: string; s2: string; pill?: string; pillCls?: string; cls: string }[]
  frase: string
  rango: string
}

export function cabecera(clave: string, ventana: string, moneda: string): Cabecera | null {
  const m = modeloCartola360(clave, ventana, moneda)
  if (!m) return null
  const a = m.alcance
  const r = m.r
  const mon = m.moneda
  const nombre = nombreAlcance(a)
  const twr = twrAlcance(a.clave, mon, m.ventanaId)
  const refV = referenciaAlcance(a.clave, mon, m.ventanaId)
  const extra = refAlcance(a.clave, mon)
  const frase = fraseVentana(m.ventanaId, m.ventanaRotulo)
  const rango = rangoVentana(r.carterasIds, m.ventanaId)
  const w = r.ventanas[m.ventanaId]
  const pu = (k: string) => w?.puente.find((p) => p.clave === k)?.monto ?? null
  const cmp = refV === null ? '' : signo(refV.exceso) === 0 ? ', en línea con su benchmark' : `, ${numero(refV.exceso.replace('-', ''), 2)} pts ${signo(refV.exceso) > 0 ? 'sobre' : 'bajo'} su benchmark`
  const titulo = twr !== null ? `${nombre}: ${porcentaje(twr, 2, true)} ${frase}${cmp}.` : `${nombre}: ${millones(r.patrimonio, mon)} al cierre de ${mesLargo(DATOS.firma.corte)}.`
  const otras = a.monedas.filter((x) => x.moneda !== mon)
  const aparte = otras.length
    ? `${otras.map((x) => `${plural(x.carteras, 'cartera', 'carteras')} en ${etiquetaMoneda(x.moneda)} (${millones(x.patrimonio, x.moneda)})`).join(' y ')} ${otras.reduce((s, x) => s + x.carteras, 0) === 1 ? 'va' : 'van'} aparte: el peso chileno y el dólar no se suman. Cámbialo en «Moneda».`
    : ''
  const nC = r.carteras
  const pillSub = a.tipo === 'cartera' ? (cartera(a.id ?? '')?.codigo ?? '') : plural(nC, 'cartera', 'carteras')
  const snap = DATOS.snapshot
  const strip = [
    { l: 'Alcance', v: pillSub ? `${nombre} · ${pillSub}` : nombre, s: `${plural(nC, 'cartera', 'carteras')} · ${millones(r.patrimonio, mon)}` },
    { l: 'Período', v: m.ventanaRotulo, s: rango || 'cierres mensuales' },
    { l: 'Moneda base', v: etiquetaMoneda(mon), s: `cifras en ${unidadMM(mon)}${otras.length ? ` · ${otras.map((x) => etiquetaMoneda(x.moneda)).join(', ')} aparte` : ''}` },
    { l: 'Corte', v: `Cierre de ${mesLargo(DATOS.firma.corte)}`, s: `${fecha(DATOS.firma.corte)} · corrida ${snap.runId}` },
    { l: 'Benchmark', v: nombreReferencia(a.clave, mon), s: refV ? `${porcentaje(refV.pct, 2, true)} ${frase}` : 'compuesto por perfil, ponderado por patrimonio' },
  ]
  const fin = cifraMM(pu('final') ?? r.patrimonio, mon)
  const flu = w ? cifraMM(w.flujosNetos, mon) : { n: '—', u: '' }
  const kpis: Cabecera['kpis'] = [
    {
      k: 'Patrimonio (AUM)',
      kSub: 'al cierre',
      v: fin.n,
      u: fin.u,
      s: pu('inicial') === null ? '' : `inicial ${millones(pu('inicial')!, mon)}`,
      s2: w ? `aportes netos ${mmS(w.flujosNetos, mon)} · resultado ${mmS(w.resultado, mon)}` : '',
      cls: 'h-agua',
    },
    {
      k: 'Rentabilidad TWR',
      kSub: m.ventanaRotulo.toLowerCase(),
      v: twr === null ? '—' : porcentaje(twr, 2, true),
      u: '',
      s: refV ? `Benchmark ${porcentaje(refV.pct, 2, true)}` : 'sin benchmark para el período',
      s2: '',
      ...(refV ? { pill: `${pts(refV.exceso)} vs benchmark`, pillCls: neg(refV.exceso) } : {}),
      cls: 'h-menta',
    },
    {
      k: 'Aporte neto',
      kSub: m.ventanaRotulo.toLowerCase(),
      v: w ? mmS(w.flujosNetos, mon) : '—',
      u: flu.u,
      s: `aportes ${mmS(pu('aportes'), mon)} · retiros ${mmS(pu('retiros'), mon)}`,
      s2: `en ${unidadMM(mon)}`,
      cls: 'h-durazno',
    },
    {
      k: 'Riesgo',
      kSub: '12 m al cierre',
      v: extra ? porcentaje(extra.riesgo.volatilidad, 1) : '—',
      u: '',
      s: 'Volatilidad anualizada',
      s2: extra ? `Máxima caída ${porcentaje(extra.riesgo.maximaCaida, 1)}` : '',
      cls: 'h-rosa',
    },
  ]
  const meta = [m.ventanaRotulo, rango, etiquetaMoneda(mon), `al cierre de ${mesLargo(DATOS.firma.corte)}`, `corrida ${snap.runId}`].filter(Boolean).join(' · ')
  return { m, nombre, pill: nombre, pillSub, titulo, meta, aparte, strip, kpis, frase, rango }
}

// ───────────────── rentabilidad ─────────────────

export function curvaAcumulada(clave: string, mon: string) {
  const meses = twrMesesAlcance(clave, mon)
  const refs = refAlcance(clave, mon)?.referenciaMeses ?? {}
  const acA = acumular(meses.map((x) => x.pct))
  const acB = acumular(meses.map((x) => refs[x.mes] ?? null))
  const prev = (mes: string) => {
    const [y, mm2] = mes.split('-').map(Number) as [number, number]
    const d = new Date(Date.UTC(y, mm2 - 2, 1))
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
  }
  const etiqueta = (mes: string) => mesCorto(`${mes}-01`)
  const xl = meses.length ? [etiqueta(prev(meses[0]!.mes)), ...meses.map((x) => etiqueta(x.mes))] : []
  return { acA, acB, xl, base: xl[0] ?? '', n: meses.length }
}

export function barrasMes(clave: string, mon: string, v: string) {
  const refs = refAlcance(clave, mon)?.referenciaMeses ?? {}
  return twrMesesAlcance(clave, mon).map((x) => ({
    etiqueta: mesCorto(`${x.mes}-01`).slice(0, 3),
    tip: `${mesCorto(`${x.mes}-01`)} · cartera ${porcentaje(x.pct, 2, true)}${refs[x.mes] ? ` · benchmark ${porcentaje(refs[x.mes]!, 2, true)}` : ''}`,
    pct: x.pct,
    ref: refs[x.mes] ?? null,
    dentro: mesDentro(x.mes, v),
  }))
}

export function tablaPeriodos(a: Alcance, mon: string, v: string) {
  const ids = a.monedas.find((x) => x.moneda === mon)?.carterasIds ?? []
  return DATOS.ventanas.map((x) => {
    const t = twrAlcance(a.clave, mon, x.id)
    const rv = referenciaAlcance(a.clave, mon, x.id)
    return {
      id: x.id,
      n: x.rotulo,
      sub: rangoVentana(ids, x.id),
      a: pct(t),
      aCls: neg(t),
      b: rv ? porcentaje(rv.pct, 2, true) : '—',
      d: rv ? pts(rv.exceso) : '—',
      dCls: neg(rv?.exceso),
      on: x.id === v,
    }
  })
}

export function matrizAnual(m: ModeloCartola360, v: string) {
  const extra = refAlcance(m.alcance.clave, m.moneda)
  const meses = new Map(twrMesesAlcance(m.alcance.clave, m.moneda).map((x) => [x.mes, x.pct]))
  const anios = new Set<string>([...meses.keys()].map((x) => x.slice(0, 4)))
  if (m.esCartera && m.alcance.id) {
    for (const s of DATOS.series.find((x) => x.carteraId === m.alcance.id)?.meses ?? []) anios.add(s.fecha.slice(0, 4))
  }
  const calor = new Map((m.calor?.anios ?? []).map((f) => [f.anio, f]))
  return [...anios]
    .sort()
    .reverse()
    .map((anio, i, arr) => {
      const fila = calor.get(anio)
      const celdas = Array.from({ length: 12 }, (_, k) => {
        const mes = `${anio}-${String(k + 1).padStart(2, '0')}`
        const c = fila?.celdas[k]
        const t = c && c.tipo !== 'e' ? c.texto : meses.has(mes) ? numero(meses.get(mes)!, 1, true) : '—'
        const esNeg = c ? c.tipo === 'n' : signo(meses.get(mes) ?? null) < 0
        return { v: t, cls: `${t !== '—' && mesDentro(mes, v) ? 'in ' : ''}${esNeg ? 'neg' : ''}` }
      })
      // Sin año calendario persistido, el año del corte es la ventana «En el año» (31-12 al corte).
      const ytd = anio === DATOS.firma.corte.slice(0, 4) ? { twr: twrAlcance(m.alcance.clave, m.moneda, 'ytd'), referencia: referenciaAlcance(m.alcance.clave, m.moneda, 'ytd')?.pct ?? null } : null
      const an = extra?.anual?.[anio] ?? ytd
      return { anio, celdas, tot: an?.twr ? numero(an.twr, 1, true) : '—', tCls: neg(an?.twr), bench: an?.referencia ? numero(an.referencia, 1, true) : '—', last: i === arr.length - 1 }
    })
}

export function porCartera(m: ModeloCartola360) {
  const r = m.r, v = m.ventanaId, mon = m.moneda
  const filas = r.carterasIds
    .map((id) => ({ id, c: cartera(id), res: carteraAlc(id) }))
    .filter((x): x is { id: string; c: NonNullable<ReturnType<typeof cartera>>; res: ResumenMoneda } => x.c !== undefined && x.res !== undefined)
    .sort((x, y) => compararDecimal(y.res.patrimonio, x.res.patrimonio))
    .map(({ id, c, res }) => {
      const t = twrCartera(id, v)
      const rv = referenciaAlcance(`cartera:${id}`, res.moneda, v)
      const f = res.ventanas[v]?.flujosNetos ?? null
      return {
        id,
        n: c.nombre,
        sub: `${c.codigo} · ${perfilDe(c.perfilId)?.nombre ?? ''}`,
        aum: mm(res.patrimonio, mon),
        w: porcentaje(proporcion(res.patrimonio, r.patrimonio), 1),
        t: pct(t),
        tCls: neg(t),
        b: rv ? porcentaje(rv.pct, 2, true) : '—',
        d: rv ? pts(rv.exceso) : '—',
        dCls: neg(rv?.exceso),
        f: mmS(f, mon),
        fCls: neg(f),
      }
    })
  const twr = twrAlcance(m.alcance.clave, mon, v)
  const rv = referenciaAlcance(m.alcance.clave, mon, v)
  const fl = r.ventanas[v]?.flujosNetos ?? null
  return {
    filas,
    total: { aum: mm(r.patrimonio, mon), t: pct(twr), tCls: neg(twr), b: rv ? porcentaje(rv.pct, 2, true) : '—', d: rv ? pts(rv.exceso) : '—', dCls: neg(rv?.exceso), f: mmS(fl, mon), fCls: neg(fl) },
  }
}

// ───────────────── exposición ─────────────────

export interface FilaExpo {
  k: ClaseRaiz
  i: number
  name: string
  sub: string
  out: boolean
  v: string
  vCls: string
  d: string
  fw: string
  bl: string | null
  bw: string | null
}

export function expoClases(m: ModeloCartola360): FilaExpo[] {
  const r = m.r
  const ini = r.evolucion[0]
  const perfilId = m.esCartera ? cartera(m.alcance.id ?? '')?.perfilId : undefined
  const ks = clasesDe(r)
  const ESC = 70
  return ks.map((k, j) => {
    const i = CLASES_RAIZ.indexOf(k)
    const p = pesoClase(r, k)
    const rg = perfilId ? rangoPolitica(perfilId, k) : undefined
    let sub: string, out: boolean
    if (rg) {
      const dv = desviosDe(m.alcance.id ?? '')?.[k]
      out = dv !== undefined && dv.estado !== 'dentro'
      sub = `política ${rg.min}–${rg.max} % · ${out && dv ? `${pts(dv.desvio, 1)} ${dv.estado === 'sobre' ? 'sobre el máximo' : 'bajo el mínimo'}` : 'dentro de rango'}`
    } else {
      const nOut = r.carterasIds.filter((id) => {
        const e = desviosDe(id)?.[k]?.estado
        return e !== undefined && e !== 'dentro'
      }).length
      out = nOut > 0
      sub = nOut ? `rango de cada cartera · ${plural(nOut, 'cartera fuera de rango', 'carteras fuera de rango')}` : 'rango de cada cartera · todas dentro de rango'
    }
    const ancho = (x: string) => String(Math.min(100, (Number(x) / ESC) * 100).toFixed(1))
    return {
      k,
      i: i < 0 ? j : i,
      name: ETIQUETA_CLASE[k],
      sub,
      out,
      v: porcentaje(p, 1),
      vCls: rg && out ? 'neg' : '',
      d: ini ? pts(restar(p, ini.pesos[k]), 1) : '',
      fw: ancho(p),
      bl: rg ? ancho(rg.min) : null,
      bw: rg ? String(Math.min(100, ((Number(rg.max) - Number(rg.min)) / ESC) * 100).toFixed(1)) : null,
    }
  })
}

export function expoOtras(m: ModeloCartola360, vista: 'ccy' | 'cus') {
  const lineas = vista === 'ccy' ? m.r.asignacion.moneda : m.r.asignacion.custodio
  return lineas.map((l, i) => ({ name: l.etiqueta, sub: millones(l.valor, m.moneda), tone: TONO(i), v: porcentaje(l.peso, 1), fw: String(Math.min(100, Number(l.peso)).toFixed(1)) }))
}

export function tramosEvolucion(pesos: Readonly<Record<ClaseRaiz, string>> | undefined, ks: readonly ClaseRaiz[]) {
  if (!pesos) return []
  return ks.map((k) => {
    const i = CLASES_RAIZ.indexOf(k)
    const p = pesos[k] ?? '0'
    return { k, w: p, tone: TONO(i), fg: TONO_FG(i), lbl: Number(p) >= 6 ? `${numero(p, 0)} %` : '', tip: `${ETIQUETA_CLASE[k]} ${porcentaje(p, 1)}` }
  })
}

// ───────────────── mapa de política ─────────────────

export interface FilaMapaBase {
  id: string
  n: string
  codigo: string
  familiaId: string
  familia: string
  perfilId: string
  perfil: string
  custodios: string[]
  patrimonio: string
  pesos: Record<string, string>
  valores: Record<string, string>
  nOut: number
}

export function baseMapa(r: ResumenMoneda, ks: readonly ClaseRaiz[]): FilaMapaBase[] {
  return r.carterasIds.flatMap((id) => {
    const c = cartera(id)
    const res = carteraAlc(id)
    if (!c || !res) return []
    const pesos: Record<string, string> = {}
    const valores: Record<string, string> = {}
    for (const k of ks) {
      pesos[k] = pesoClase(res, k)
      valores[k] = valorClase(res, k)
    }
    return [
      {
        id,
        n: c.nombre,
        codigo: c.codigo,
        familiaId: c.familiaId,
        familia: DATOS.familias.find((f) => f.id === c.familiaId)?.nombre ?? '',
        perfilId: c.perfilId,
        perfil: perfilDe(c.perfilId)?.nombre ?? '',
        custodios: res.porCustodio.map((x) => x.custodioId),
        patrimonio: res.patrimonio,
        pesos,
        valores,
        nOut: fueraDe(id),
      },
    ]
  })
}

export const celdasCartera = (f: FilaMapaBase, ks: readonly ClaseRaiz[]) => {
  const dv = desviosDe(f.id)
  return ks.map((k) => {
    const d = dv?.[k]
    const o = d !== undefined && d.estado !== 'dentro'
    const rg = rangoPolitica(f.perfilId, k)
    return { v: numero(f.pesos[k] ?? '0', 1), cls: o ? 'o' : '', d: o && d ? numero(d.desvio, 1, true) : '', tip: rg ? `política ${rg.min}–${rg.max} %` : '' }
  })
}

export function agregado(filas: readonly FilaMapaBase[], ks: readonly ClaseRaiz[]) {
  return pesosDeConjunto(
    filas.map((f) => ({ patrimonio: f.patrimonio, clases: f.valores })),
    ks,
  )
}

export const totalPesos = (pesos: Record<string, string>) => sumar(Object.values(pesos))

// ───────────────── posiciones ─────────────────

export interface FilaPos {
  k: number
  p: Posicion
  name: string
  sub: string
  val: string
  w: string
  ret: string
  rCls: string
  c: string
  cCls: string
  cw: string
  cBar: string
}

export function filasPosiciones(m: ModeloCartola360, todas: boolean) {
  const r = m.r, v = m.ventanaId, mon = m.moneda
  const ps = posicionesDe(r)
  const top = todas ? ps : ps.slice(0, 10)
  const rentDe = (p: Posicion) => linajeDe(p.id)?.rent[v]
  const maxC = Math.max(0.01, ...top.map((p) => Math.abs(Number(rentDe(p)?.[2] ?? '0'))))
  const filas: FilaPos[] = top.map((p, i) => {
    const ins = instrumento(p.instrumentoId)
    const rt = rentDe(p)
    const c = rt?.[2] ?? null
    return {
      k: i + 1,
      p,
      name: ins?.nombre ?? p.instrumentoId,
      sub: [ETIQUETA_CLASE[p.clase], etiquetaMoneda(p.monedaInstrumento), m.esCartera ? custodio(p.custodioId)?.nombre : cartera(p.carteraId)?.nombre].filter(Boolean).join(' · '),
      val: mm(p.valor, mon),
      w: porcentaje(r.pesoPosicion[p.id] ?? null, 1),
      ret: rt ? porcentaje(rt[1], 1, true) : '—',
      rCls: neg(rt?.[1]),
      c: c === null ? '—' : numero(c, 2, true),
      cCls: neg(c),
      cw: String(((Math.abs(Number(c ?? '0')) / maxC) * 100).toFixed(1)),
      cBar: neg(c),
    }
  })
  const sV = sumar(top.map((p) => p.valor))
  const sW = sumar(top.map((p) => r.pesoPosicion[p.id] ?? '0'))
  const twr = twrAlcance(m.alcance.clave, mon, v)
  return {
    filas,
    total: ps.length,
    sub: { val: mm(sV, mon), w: porcentaje(sW, 1) },
    otras: todas ? null : { val: mm(restar(r.patrimonio, sV), mon), w: porcentaje(restar('100', sW), 1), n: ps.length - top.length },
    tot: { val: mm(r.patrimonio, mon), ret: pct(twr, 1), rCls: neg(twr) },
  }
}

/** En qué carteras del alcance está un instrumento. */
export function carterasConInstrumento(m: ModeloCartola360, instrumentoId: string) {
  const v = m.ventanaId
  return posicionesDe(m.r)
    .filter((p) => p.instrumentoId === instrumentoId)
    .map((p) => {
      const rt = linajeDe(p.id)?.rent[v]
      return { id: p.carteraId, n: cartera(p.carteraId)?.nombre ?? p.carteraId, sub: `${cartera(p.carteraId)?.codigo ?? ''} · ${nombreCustodio(p.custodioId)}`, c2: mm(p.valor, m.moneda), c3: porcentaje(p.peso, 1), c4: rt ? porcentaje(rt[1], 1, true) : '—', c4Cls: neg(rt?.[1]) }
    })
}

export const pie = () => rotuloCorte()
