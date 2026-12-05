// BPO › Activos fuera de la ficha y del alta: columnas «Posición» y «Definido por» de la tabla principal y las
// pestañas Mercado (opcional), Atributos e Histórico. Lee Quillay (vía los selectores de ./Activos.ficha),
// src/datos/extra/activos-ficha.json (atributos y versiones, la misma fuente que la ficha) y
// src/datos/extra/activos-mercado.json (cifras calculadas por scripts/generar-activos-mercado.mjs).
// Solo busca, filtra, ordena, cuenta y da formato.
import Decimal from 'decimal.js'
import FICHA from '@/datos/extra/activos-ficha.json'
import SOLICITUDES from '@/datos/extra/clisolic.json'
import MERCADO from '@/datos/extra/activos-mercado.json'
import { DATOS, precioDe } from '@/varenne/lectura'
import { fecha, millones, numero, porcentaje } from '@/varenne/formato'
import { CORTE } from '@/datos/vistas'
import { cabecera, resumen } from './Activos.ficha'
import type { FilaActivo } from './Activos.datos'

// ───────────────────────── fuentes ─────────────────────────

interface Mercado {
  valores: { moneda: string; valor: string }[]
  valorClp: string
  pesoFirma: string
  var12: string | null
  vol3a: string | null
  rating: string
  escala: string
  riesgo: number
  duracion: string | null
}
interface Atributos {
  sector: string
  region: string
  liquidez: string
  esg: string
  definidoPor: string
  fecha: string
}
interface Version {
  v: string
  estado: string
  vigencia: string
  cambio: string
  quien: string
  evidencia: string
}
const M = (MERCADO as unknown as { instrumentos: Record<string, Mercado> }).instrumentos
const F = FICHA as unknown as {
  atributos: Record<string, Atributos>
  versiones: Record<string, Version[]>
}

export const mercadoDe = (id: string): Mercado | undefined => M[id]

const sinMM = (v: string) => millones(v, 'CLP').replace(/ MM CLP$/, '')

// ───────────────────────── tabla principal (Definición) ─────────────────────────

const CACHE_DEF = new Map<string, ReturnType<typeof armarColumnas>>()
/** Columnas «Posición» y «Definido por» (y el emisor, que en la caja son sus custodios). Datos fijos: se memorizan. */
export function columnasDefinicion(id: string) {
  let c = CACHE_DEF.get(id)
  if (!c) CACHE_DEF.set(id, (c = armarColumnas(id)))
  return c
}

function armarColumnas(id: string) {
  const m = M[id]
  const r = resumen(id)
  const c = cabecera(id)
  const vigente = (F.versiones[id] ?? []).find((v) => v.estado !== 'Reemplazada')
  return {
    issuer: c?.issuer ?? '',
    pos: m ? millones(m.valorClp, 'CLP') : '',
    posSub: m ? `${porcentaje(m.pesoFirma, 2)} de la firma` : '',
    by: r?.by ?? '',
    bySub: [r?.bySub, vigente ? vigente.v : ''].filter(Boolean).join(' · '),
  }
}

export const cabezaPosicion = () => 'Posición al corte'

// ───────────────────────── Mercado (opcional) ─────────────────────────

const CHIP_PRECIO: Record<string, [string, string]> = {
  OK: ['c-ok', 'Precio del día'],
  DESFASADO: ['c-stale', 'Precio desfasado'],
  ARRASTRADO: ['c-stale', 'Precio arrastrado'],
  INCOHERENTE: ['c-dif', 'Difiere de la cartola'],
  SIN_TESTIGO: ['c-dif', 'Sin segunda fuente'],
}

export function filaMercado(id: string) {
  const m = M[id]!
  const at = F.atributos[id]
  const [pchip, pstate] = CHIP_PRECIO[precioDe(id)?.categoria ?? ''] ?? [
    'c-pend',
    'Precio con reparo',
  ]
  const r: Record<string, string> = {
    rating: m.rating,
    agency: m.duracion ? `duración ${numero(m.duracion, 1)} años` : `interno · ${m.escala}`,
    risk: `${m.riesgo} de 7${at ? ` · liquidez ${at.liquidez.toLowerCase()}` : ''}`,
    var12: m.var12 === null ? 'No aplica' : porcentaje(m.var12, 1, true),
    v12Cls: m.var12?.startsWith('-') ? 'neg' : '',
    vol: m.vol3a === null ? 'No aplica' : porcentaje(m.vol3a, 1),
    pos: sinMM(m.valorClp),
    w: porcentaje(m.pesoFirma, 2),
    pchip,
    pstate,
  }
  for (let k = 1; k <= 7; k++) r[`r${k}`] = k <= m.riesgo ? 'on' : ''
  return r
}

/** Tarjeta «Rating · riesgo» de la ficha: los mismos datos de mercado de la pestaña Mercado, en una línea. */
export function fichaMercado(id: string) {
  const f = filaMercado(id)
  const vol =
    f.vol === 'No aplica' ? 'volatilidad de 3 años: no aplica' : `volatilidad de 3 años ${f.vol}`
  return { rating: f.rating, sub: `${f.agency} · riesgo ${f.risk} · ${vol}` }
}

export function titularMercado(): string {
  const xs = DATOS.instrumentos.map((i) => ({ i, m: M[i.id]! }))
  const altos = xs.filter((x) => x.m.riesgo >= 6).length
  const mayor = [...xs].sort((a, b) => Number(b.m.pesoFirma) - Number(a.m.pesoFirma))[0]!
  return `${altos} de ${xs.length} activos tienen riesgo 6 o 7 de 7; el de mayor peso es ${mayor.i.nombre}, con ${porcentaje(mayor.m.pesoFirma, 2)} de la firma.`
}

// ───────────────────────── Atributos ─────────────────────────

export const ATRIBUTOS: { id: keyof Omit<Atributos, 'definidoPor' | 'fecha'>; name: string }[] = [
  { id: 'sector', name: 'Sector de reporte' },
  { id: 'region', name: 'Región' },
  { id: 'liquidez', name: 'Liquidez' },
  { id: 'esg', name: 'ESG' },
]
export type IdAtributo = (typeof ATRIBUTOS)[number]['id']

export const opcionesDe = (k: IdAtributo): string[] =>
  [...new Set(Object.values(F.atributos).map((a) => a[k]))].sort((a, b) => a.localeCompare(b, 'es'))

export const atributoDe = (id: string) => F.atributos[id]

export interface EstadoAtributos {
  cur: IdAtributo
  val: string
  chk: Record<string, boolean>
  creating: boolean
  nName: string
  nType: 'lista' | 'texto' | 'si-no'
  nVals: string
}
export const ESTADO_INICIAL_ATRIBUTOS: EstadoAtributos = {
  cur: 'sector',
  val: '',
  chk: {},
  creating: false,
  nName: '',
  nType: 'lista',
  nVals: '',
}

type Ev = { target: { value: string } }

export function vistaAtributos(
  s: EstadoAtributos,
  filas: FilaActivo[],
  set: (p: Partial<EstadoAtributos>) => void,
  aviso: () => void,
) {
  const cur = ATRIBUTOS.find((a) => a.id === s.cur) ?? ATRIBUTOS[0]!
  const ops = opcionesDe(cur.id)
  const val = s.val || ops[0] || ''
  const nChk = filas.filter((f) => s.chk[f.id]).length
  const todos = filas.length > 0 && filas.every((f) => s.chk[f.id])
  const conTodo = filas.filter((f) => {
    const a = F.atributos[f.id]
    return a && ATRIBUTOS.every((x) => !!a[x.id])
  }).length
  return {
    headline:
      conTodo === filas.length
        ? `Los ${filas.length} activos tienen sus ${ATRIBUTOS.length} atributos de reporte.`
        : `${filas.length - conTodo} de ${filas.length} activos aún no tienen todos sus atributos.`,
    nAttrs: String(ATRIBUTOS.length),
    nAssets: String(filas.length),
    attrs: ATRIBUTOS.map((a) => ({
      name: a.name,
      type: 'Lista',
      vals: `${opcionesDe(a.id).length} valores`,
      filled: filas.filter((f) => !!F.atributos[f.id]?.[a.id]).length,
      onStr: String(a.id === cur.id),
      pick: () => set({ cur: a.id, val: '', creating: false }),
    })),
    cur: {
      name: cur.name,
      isList: true,
      isFree: false,
      options: ops.map((o) => ({ v: o, sel: o === val })),
    },
    val,
    onVal: (e: Ev) => set({ val: e.target.value }),
    onValTxt: (e: Ev) => set({ val: e.target.value }),
    canDelete: false,
    delAttr: aviso,
    nChk: String(nChk),
    chkWord: nChk === 1 ? 'seleccionado' : 'seleccionados',
    applyLabel: nChk ? `Aplicar a ${nChk}` : 'Aplicar',
    apply: aviso,
    allChk: String(todos),
    toggleAll: () => set({ chk: todos ? {} : Object.fromEntries(filas.map((f) => [f.id, true])) }),
    selMiss: () =>
      set({
        chk: Object.fromEntries(
          filas.filter((f) => !F.atributos[f.id]?.[cur.id]).map((f) => [f.id, true]),
        ),
      }),
    selNone: () => set({ chk: {} }),
    creating: s.creating,
    newAttr: () => set({ creating: true, nName: '', nType: 'lista', nVals: '' }),
    cancelAttr: () => set({ creating: false }),
    saveAttr: aviso,
    nName: s.nName,
    onNName: (e: Ev) => set({ nName: e.target.value }),
    nVals: s.nVals,
    onNVals: (e: Ev) => set({ nVals: e.target.value }),
    nT: {
      lista: String(s.nType === 'lista'),
      texto: String(s.nType === 'texto'),
      si: String(s.nType === 'si-no'),
      isLista: s.nType === 'lista',
    },
    nTLista: () => set({ nType: 'lista' }),
    nTTexto: () => set({ nType: 'texto' }),
    nTSi: () => set({ nType: 'si-no' }),
    fila: (id: string) => {
      const a = F.atributos[id]
      const v = a?.[cur.id]
      return {
        chkStr: String(!!s.chk[id]),
        toggle: () => set({ chk: { ...s.chk, [id]: !s.chk[id] } }),
        curVal: v ?? 'Por definir',
        curCls: v ? '' : 'miss',
        edited: a ? `${a.definidoPor} · ${fecha(a.fecha)}` : '',
        setOne: aviso,
      }
    },
  }
}

// ───────────────────────── Histórico ─────────────────────────

export interface Registro {
  fecha: string
  id: string
  nemo: string
  name: string
  tipo: string
  campo: string
  cambio: string
  evidencia: string
  propuso: string
  aprobo: string
  estado: string
  ord: number
}

const CHIP_ESTADO: Record<string, string> = {
  Aprobada: 'ok',
  Reemplazada: 'pend',
  Provisional: 'wait',
}

/** Cada versión de la definición y la definición de los atributos de reporte, del más nuevo al más antiguo. */
export function registros(filas: FilaActivo[]): Registro[] {
  const out: Registro[] = []
  for (const f of filas) {
    const i = DATOS.instrumentos.find((x) => x.id === f.id)!
    const nemo = i.nemotecnico ?? i.isin ?? i.id
    ;(F.versiones[f.id] ?? []).forEach((v, k) => {
      const [p, a] = v.quien.split(' · ')
      out.push({
        fecha: v.vigencia,
        id: f.id,
        nemo,
        name: f.name,
        tipo: f.tipo,
        campo: `Definición ${v.v}`,
        cambio: v.cambio,
        evidencia: v.evidencia,
        propuso: (p ?? '').replace(/ propuso$/, ''),
        aprobo: a?.endsWith(' aprobó') ? `aprobó ${a.replace(/ aprobó$/, '')}` : (a ?? ''),
        estado: v.estado,
        ord: k,
      })
    })
    const at = F.atributos[f.id]
    if (at)
      out.push({
        fecha: at.fecha,
        id: f.id,
        nemo,
        name: f.name,
        tipo: f.tipo,
        campo: 'Atributos de reporte',
        cambio: ATRIBUTOS.map((x) => at[x.id]).join(' · '),
        evidencia: 'Bitácora de atributos',
        propuso: at.definidoPor,
        aprobo: 'registrado en la bitácora',
        estado: 'Aprobada',
        ord: 9,
      })
  }
  return out
}

export interface EstadoHistorico {
  f: Partial<Record<'nemo' | 'tipo' | 'campo' | 'propuso' | 'estado', string>>
  q: string
  from: string
  to: string
  sort: keyof Registro
  dir: 'asc' | 'desc'
  size: number
  page: number
}
export const ESTADO_INICIAL_HISTORICO: EstadoHistorico = {
  f: {},
  q: '',
  from: '',
  to: '',
  sort: 'fecha',
  dir: 'desc',
  size: 25,
  page: 1,
}

type Col = {
  k: keyof Registro
  label: string
  w: string
  num?: boolean
  cell: (r: Registro) => { t: string; s?: string; cls?: string; chip?: string }
}
const COLS: Col[] = [
  { k: 'fecha', label: 'Fecha', w: 'w2', num: true, cell: (r) => ({ t: fecha(r.fecha) }) },
  { k: 'nemo', label: 'Activo', w: 'w4', cell: (r) => ({ t: r.nemo, s: r.name, cls: 'b' }) },
  { k: 'tipo', label: 'Tipo', w: 'w2', cell: (r) => ({ t: r.tipo }) },
  { k: 'campo', label: 'Campo', w: 'w2', cell: (r) => ({ t: r.campo }) },
  {
    k: 'cambio',
    label: 'Cambio',
    w: 'w4',
    cell: (r) => ({ t: r.cambio, s: r.evidencia, cls: 'wrap' }),
  },
  {
    k: 'propuso',
    label: 'Hecho por',
    w: 'w3',
    cell: (r) => ({ t: r.propuso, s: r.aprobo }),
  },
  {
    k: 'estado',
    label: 'Estado',
    w: 'w2',
    cell: (r) => ({ t: r.estado, chip: CHIP_ESTADO[r.estado] ?? 'pend' }),
  },
]
const SELS: { k: keyof EstadoHistorico['f']; label: string }[] = [
  { k: 'nemo', label: 'Activo' },
  { k: 'tipo', label: 'Tipo' },
  { k: 'campo', label: 'Campo' },
  { k: 'propuso', label: 'Hecho por' },
  { k: 'estado', label: 'Estado' },
]

export function vistaHistorico(
  H: EstadoHistorico,
  filas: FilaActivo[],
  set: (p: Partial<EstadoHistorico>) => void,
  aviso: () => void,
) {
  const recs = registros(filas)
  const minIso = recs.reduce((m, r) => (r.fecha < m ? r.fecha : m), CORTE)
  const maxIso = CORTE
  let lo = H.from || minIso
  let hi = H.to || maxIso
  if (lo > hi) [lo, hi] = [hi, lo]
  const q = H.q.trim().toLowerCase()
  const rs = recs.filter((r) => {
    if (r.fecha < lo || r.fecha > hi) return false
    for (const sx of SELS) {
      const v = H.f[sx.k]
      if (v && v !== 'all' && r[sx.k] !== v) return false
    }
    return (
      !q ||
      `${r.nemo} ${r.name} ${r.campo} ${r.cambio} ${r.evidencia} ${r.propuso} ${r.aprobo}`
        .toLowerCase()
        .includes(q)
    )
  })
  const sg = H.dir === 'desc' ? -1 : 1
  rs.sort(
    (x, y) =>
      String(x[H.sort]).localeCompare(String(y[H.sort]), 'es', {
        numeric: true,
        sensitivity: 'base',
      }) * sg ||
      y.fecha.localeCompare(x.fecha) ||
      x.ord - y.ord,
  )
  const n = rs.length
  const pages = Math.max(1, Math.ceil(n / H.size))
  const pg = Math.min(Math.max(1, H.page), pages)
  const i0 = (pg - 1) * H.size
  const cls = (c: Col, extra?: string) =>
    `hx-c ${c.w}${c.num ? ' n' : ''}${extra ? ` ${extra}` : ''}`
  const sc = COLS.find((c) => c.k === H.sort)
  const minus = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)
  const order =
    H.sort === 'fecha'
      ? H.dir === 'desc'
        ? 'del más nuevo al más antiguo'
        : 'del más antiguo al más nuevo'
      : `ordenado por ${minus(sc?.label ?? String(H.sort))}, ${H.dir === 'desc' ? 'de la Z a la A' : 'de la A a la Z'}`
  const nAct =
    SELS.filter((sx) => H.f[sx.k] && H.f[sx.k] !== 'all').length +
    (q ? 1 : 0) +
    (H.from || H.to ? 1 : 0)
  const N = (x: number) => numero(String(x))
  const uniq = (k: keyof Registro) =>
    [...new Set(recs.map((r) => String(r[k])))].sort((a, b) => a.localeCompare(b, 'es'))
  const nActivos = new Set(recs.map((r) => r.id)).size
  return {
    headline: `Histórico del maestro: ${N(recs.length)} cambios en ${nActivos} activos desde el ${fecha(minIso)}.`,
    nHist: N(recs.length),
    ht: {
      title: 'Histórico del maestro de activos',
      sub: 'Cada versión de la definición de cada activo desde su alta y la definición de sus atributos de reporte: qué cambió, con qué evidencia, quién lo propuso y quién lo aprobó.',
      from: lo,
      to: hi,
      min: minIso,
      max: maxIso,
      hasDates: true,
      hasQ: true,
      q: H.q,
      qph: 'Activo, campo o cambio',
      onFrom: (e: Ev) => set({ from: e.target.value || '', page: 1 }),
      onTo: (e: Ev) => set({ to: e.target.value || '', page: 1 }),
      onQ: (e: Ev) => set({ q: e.target.value, page: 1 }),
      sels: SELS.map((sx) => {
        const cur = H.f[sx.k] || 'all'
        return {
          label: sx.label,
          opts: [
            { v: 'all', n: 'Todos', sel: cur === 'all' },
            ...uniq(sx.k).map((o) => ({ v: o, n: o, sel: o === cur })),
          ],
          on: (e: Ev) => set({ f: { ...H.f, [sx.k]: e.target.value }, page: 1 }),
        }
      }),
      cols: COLS.map((c) => {
        const on = c.k === H.sort
        return {
          label: c.label,
          cls: cls(c),
          aria: on ? (H.dir === 'desc' ? 'descending' : 'ascending') : 'none',
          ar: on ? (H.dir === 'desc' ? '↓' : '↑') : '',
          title: on ? 'Invertir el orden' : `Ordenar por ${minus(c.label)}`,
          sort: () =>
            on
              ? set({ dir: H.dir === 'desc' ? 'asc' : 'desc', page: 1 })
              : set({ sort: c.k, dir: c.num ? 'desc' : 'asc', page: 1 }),
        }
      }),
      rows: rs.slice(i0, i0 + H.size).map((r) => ({
        cls: '',
        c: COLS.map((c) => {
          const x = c.cell(r)
          return {
            cls: cls(c, x.cls),
            t: x.t,
            s: x.s ?? '',
            hasS: !!x.s,
            chip: x.chip ?? '',
            isChip: !!x.chip,
            isTxt: !x.chip,
          }
        }),
      })),
      empty: n === 0,
      count: `${N(n)} ${n === 1 ? 'cambio' : 'cambios'}`,
      order: order + (n !== recs.length ? ` · de ${N(recs.length)} en total` : ''),
      hasClear: nAct > 0,
      clear: () => set({ f: {}, q: '', from: '', to: '', page: 1 }),
      pageTxt: n ? `${N(i0 + 1)}–${N(Math.min(n, i0 + H.size))} de ${N(n)}` : '0 de 0',
      pgOf: `página ${pg} de ${N(pages)}`,
      noPrev: pg <= 1,
      noNext: pg >= pages,
      first: () => set({ page: 1 }),
      prev: () => set({ page: pg - 1 }),
      next: () => set({ page: pg + 1 }),
      last: () => set({ page: pages }),
      sizes: [25, 50, 100].map((z) => ({ v: String(z), n: `${z} por página`, sel: z === H.size })),
      onSize: (e: Ev) => set({ size: Number(e.target.value), page: 1 }),
      exp: aviso,
    },
  }
}

// ───────────────────────── Mercado: indicadores (concentración, rating, precio) ─────────────────────────

/** Emisores cuyo peso sumado en la firma supera el 10 %, de mayor a menor. La caja (sin emisor) no cuenta. */
export function emisoresConcentrados(): { emisor: string; peso: string }[] {
  const por = new Map<string, Decimal>()
  for (const i of DATOS.instrumentos) {
    const m = M[i.id]
    if (!i.emisor || !m) continue
    por.set(i.emisor, (por.get(i.emisor) ?? new Decimal(0)).plus(m.pesoFirma))
  }
  return [...por]
    .filter(([, p]) => p.gt(10))
    .sort((a, b) => b[1].cmp(a[1]))
    .map(([emisor, p]) => ({ emisor, peso: p.toFixed(2) }))
}

/** Activos sin rating de agencia (la columna Rating dice «No aplica»). */
export const sinRating = (id: string): boolean => M[id]?.rating === 'No aplica'

/** ¿El activo es de un emisor que concentra más del 10 % de la firma? */
export function deEmisorConcentrado(id: string): boolean {
  const e = DATOS.instrumentos.find((i) => i.id === id)?.emisor
  return !!e && emisoresConcentrados().some((x) => x.emisor === e)
}

export function pastillasMercado(filas: FilaActivo[]) {
  const conc = emisoresConcentrados()
  const sr = filas.filter((f) => sinRating(f.id))
  const tiposSr = [...new Set(sr.map((f) => (f.tipo === 'ETF' ? f.tipo : f.tipo.toLowerCase())))]
  const clases = new Set(DATOS.instrumentos.map((i) => i.clase)).size
  return {
    todos: {
      t: `${filas.length} activos · ${clases} clases`,
      s: `valor y peso al corte ${fecha(CORTE)}`,
    },
    conc: {
      t: `${conc.length} ${conc.length === 1 ? 'emisor' : 'emisores'} sobre el 10 %`,
      s: conc.length
        ? `${conc.map((c) => `${c.emisor} ${porcentaje(c.peso, 1)}`).join(', ')} de la firma`
        : 'ningún emisor supera el 10 % de la firma',
    },
    norating: {
      t: `${sr.length} sin rating de agencia`,
      s: sr.length
        ? `${tiposSr.join(', ')}: el riesgo usa una escala interna`
        : 'todos tienen rating de agencia',
    },
  }
}

// ───────────────────────── Pedir ticket a varenne ─────────────────────────

export type AlcanceTicket = 'bonos' | 'fm' | 'sel' | 'otro'
export interface EstadoTicket {
  open: boolean
  title: string
  body: string
  scope: AlcanceTicket
  prio: 'Normal' | 'Urgente'
  err: boolean
}
export const ESTADO_INICIAL_TICKET: EstadoTicket = {
  open: false,
  title: '',
  body: '',
  scope: 'bonos',
  prio: 'Normal',
  err: false,
}

/** Siguiente folio de ticket: el mayor SUP-#### de las solicitudes registradas, más uno. */
export function siguienteTicket(): string {
  const ns = [...JSON.stringify(SOLICITUDES).matchAll(/SUP-(\d+)/g)].map((m) => Number(m[1]))
  const n = (ns.length ? Math.max(...ns) : 0) + 1
  return `SUP-${String(n).padStart(4, '0')}`
}

const codigo = (id: string) => {
  const i = DATOS.instrumentos.find((x) => x.id === id)
  return i?.nemotecnico ?? i?.isin ?? id
}

export function vistaTicket(
  s: EstadoTicket,
  chk: Record<string, boolean>,
  set: (p: Partial<EstadoTicket>) => void,
  aviso: () => void,
) {
  const ids = (p: (i: (typeof DATOS.instrumentos)[number]) => boolean) =>
    DATOS.instrumentos.filter(p).map((i) => i.id)
  const bonos = ids((i) => i.tipo === 'bono' && i.mercado === 'Mercado M1')
  const fms = ids((i) => i.tipo === 'fondo_mutuo')
  const sel = ids((i) => !!chk[i.id])
  const lista = (xs: string[]) =>
    `${xs.length} ${xs.length === 1 ? 'activo' : 'activos'}: ${xs.map(codigo).join(', ')}`
  const SC: { id: AlcanceTicket; label: string; count: string; set: string[] }[] = [
    { id: 'bonos', label: 'Todos los bonos chilenos', count: lista(bonos), set: bonos },
    { id: 'fm', label: 'Todos los fondos mutuos', count: lista(fms), set: fms },
    {
      id: 'sel',
      label: 'La lista de activos seleccionados',
      count: sel.length
        ? `${sel.length} ${sel.length === 1 ? 'activo elegido' : 'activos elegidos'} en Atributos`
        : 'ninguno todavía: elígelos con las casillas en Atributos',
      set: sel,
    },
    {
      id: 'otro',
      label: 'Otro alcance',
      count: 'lo describes abajo; varenne lo cuenta y te confirma',
      set: [],
    },
  ]
  const actual = SC.find((o) => o.id === s.scope) ?? SC[0]!
  const n = actual.set.length
  return {
    tk: s.open,
    tkId: siguienteTicket(),
    tkTitle: s.title,
    tkBody: s.body,
    onTkTitle: (e: Ev) => set({ title: e.target.value, err: false }),
    onTkBody: (e: Ev) => set({ body: e.target.value, err: false }),
    tkScopes: SC.map((o) => ({
      label: o.label,
      count: o.count,
      onStr: String(s.scope === o.id),
      pick: () => set({ scope: o.id, err: false }),
    })),
    tkN: s.scope === 'otro' ? 'los' : String(n),
    tkNoun: s.scope === 'otro' ? 'activos que describas' : n === 1 ? 'activo' : 'activos',
    tkChips: [
      ...actual.set.slice(0, 6).map((id) => ({ n: codigo(id) })),
      ...(n > 6 ? [{ n: `y ${n - 6} más` }] : []),
    ],
    tkP: { n: String(s.prio === 'Normal'), u: String(s.prio === 'Urgente') },
    tkPn: () => set({ prio: 'Normal' }),
    tkPu: () => set({ prio: 'Urgente' }),
    tkErr: s.err,
    // Crear el ticket cambiaría datos reales: se valida, se avisa y no se finge que quedó enviado.
    tkSend: () => (s.body.trim() ? aviso() : set({ err: true })),
    openTk: () =>
      set({
        open: true,
        title: '',
        body: '',
        scope: sel.length ? 'sel' : 'bonos',
        prio: 'Normal',
        err: false,
      }),
  }
}
