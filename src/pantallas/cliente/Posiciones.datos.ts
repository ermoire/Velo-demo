// Posiciones del cliente: todo sale del conjunto de ejemplo de Quillay (src/varenne/lectura). La pantalla no suma:
// los subtotales y totales son los que el cierre ya trae (asignación por clase, moneda y custodio, patrimonio, costo).
// Si un total no existe para la combinación de filtros elegida, la celda muestra «—».
import { DATOS, ETIQUETA_CLASE, alcancePorClave, ancestros, cartera, custodio, instrumento, nombreCartera, nombreCustodio, nombreInstrumento, perfilDe, posicionesDe, precioDe, rentabilidad } from '@/varenne/lectura'
import { cantidad, etiquetaMoneda, fecha, fechaHora, mesCorto, monto, numero, plural, porcentaje, precio, signo } from '@/varenne/formato'
import type { Alcance, ClaseRaiz, LineaAsignacion, Posicion, ResumenMoneda } from '@/varenne/tipos'
import { SIN_DATO, conDato, rotuloCorte } from '@/datos/vistas'
import { cifra, partirMM } from '@/datos/vistas-cartola-cliente'
import { refAlcance, referenciaAlcance, twrAlcance } from '@/datos/referencias'

export interface EstadoPosiciones {
  fb: { scope: string; cur: string; cls: string; cust: string }
  fbOpen: string | null
  fbQ: string
  view: 'corte' | 'mes'
  grp: 'clase' | 'moneda' | 'custodio' | 'none'
  cols: 'val' | 'res' | 'ren' | 'cal' | 'all'
  metric: 'v' | 'qty' | 'var'
  q: string
  open: string | null
}

export const ESTADO_INICIAL: EstadoPosiciones = {
  fb: { scope: 'familia:F01', cur: 'CLP', cls: 'all', cust: 'all' },
  fbOpen: null,
  fbQ: '',
  view: 'corte',
  grp: 'clase',
  cols: 'res',
  metric: 'v',
  q: '',
  open: null,
}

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

const celda = (v: string, cls = ''): Celda => ({ v, cls })
const NEG = 'vx-neg'
const claseSigno = (x: string | null): string => (x !== null && signo(x) < 0 ? NEG : '')
const firmado = (x: string, f: (v: string) => string): string => (signo(x) > 0 ? `+${f(x)}` : f(x))
const metaAlcance = (a: Alcance): string => a.monedas.map((m) => cifra(m.patrimonio, m.moneda)).join(' · ')

function opcionesAlcance(): Opcion[][] {
  const org = alcancePorClave('organizacion')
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

/** Resumen de la moneda elegida; si el alcance no la tiene, la primera que tenga. */
function resumenDe(a: Alcance, cur: string): ResumenMoneda {
  return a.monedas.find((m) => m.moneda === cur) ?? a.monedas[0]!
}

interface CtxFila {
  p: Posicion
  pesos: Readonly<Record<string, string>>
}

interface Columna {
  l: string
  s: string
  fila: (c: CtxFila) => Celda
}

const decPrecio = (mon: string) => (mon === 'CLF' ? 4 : 2)

const COLUMNAS: Record<string, Columna> = {
  qty: { l: 'Cantidad', s: 'nominales o cuotas', fila: ({ p }) => celda(cantidad(p.cantidad, instrumento(p.instrumentoId)?.decimalesCantidad ?? 0)) },
  px: { l: 'Precio', s: 'moneda del instrumento', fila: ({ p }) => celda(precio(p.precio, p.monedaInstrumento)) },
  pxd: {
    l: 'Fecha del precio',
    s: 'y su estado',
    fila: ({ p }) => celda(`${fecha(p.fechaPrecio)} · ${p.categoriaPrecio === 'OK' ? 'al día' : (ETIQUETA_CAT[p.categoriaPrecio] ?? p.categoriaPrecio)}`, p.categoriaPrecio === 'OK' ? '' : 'vx-warn'),
  },
  v: { l: 'Valor de mercado', s: 'moneda base', fila: ({ p }) => celda(monto(p.valor, p.monedaBase)) },
  w: { l: 'Peso', s: '% del alcance', fila: ({ p, pesos }) => celda(conDato(pesos[p.id], (x) => porcentaje(x, 1))) },
  cost: { l: 'Costo', s: 'moneda base', fila: ({ p }) => celda(monto(p.costo, p.monedaBase)) },
  cpx: { l: 'Costo medio', s: 'moneda del instrumento', fila: ({ p }) => celda(numero(p.costoMedio, decPrecio(p.monedaInstrumento))) },
  un: { l: 'No realizado', s: 'moneda base', fila: ({ p }) => celda(firmado(p.noRealizado, (x) => monto(x, p.monedaBase)), claseSigno(p.noRealizado)) },
  unp: { l: 'No realizado', s: '% sobre el costo', fila: ({ p }) => celda(p.noRealizadoPct === null ? '—' : porcentaje(p.noRealizadoPct, 2, true), claseSigno(p.noRealizadoPct)) },
  inc: { l: 'Dividendos e intereses', s: 'del período', fila: ({ p }) => celda(monto(p.dividendosPeriodo, p.monedaBase)) },
  vp: { l: 'Variación de precio', s: 'del mes', fila: ({ p }) => celda(p.variacionPrecioPct === null ? '—' : porcentaje(p.variacionPrecioPct, 2, true), claseSigno(p.variacionPrecioPct)) },
  fte: { l: 'Fuente del precio', s: '', fila: ({ p }) => celda(precioDe(p.instrumentoId)?.fuente ?? SIN_DATO) },
  edad: { l: 'Antigüedad', s: 'días hábiles', fila: ({ p }) => celda(conDato(precioDe(p.instrumentoId)?.edad, (x) => String(x))) },
  fx: { l: 'Tipo de cambio', s: 'identificador', fila: ({ p }) => celda(p.fxRateId ?? '—') },
  cus: { l: 'Custodio', s: '', fila: ({ p }) => celda(nombreCustodio(p.custodioId)) },
}

const ETIQUETA_CAT: Record<string, string> = {
  SIN_PRECIO: 'sin precio',
  INCOHERENTE: 'incoherente',
  DESFASADO: 'desfasado',
  ARRASTRADO: 'arrastrado',
  SIN_TESTIGO: 'sin testigo',
}

const CONJUNTOS: Record<EstadoPosiciones['cols'], string[]> = {
  val: ['qty', 'px', 'pxd', 'v', 'w'],
  res: ['v', 'cost', 'cpx', 'un', 'unp', 'inc'],
  ren: ['v', 'w', 'vp', 'unp'],
  cal: ['fte', 'pxd', 'edad', 'fx', 'cus'],
  all: ['qty', 'px', 'pxd', 'v', 'w', 'cost', 'cpx', 'un', 'unp', 'inc', 'vp', 'fte', 'edad', 'fx'],
}

interface Linea {
  valor: string
  peso: string
}

/** Subtotal persistido por clave de columna; lo que el cierre no totaliza queda en «—». */
function celdasSubtotal(claves: string[], linea: Linea | null, completo: ResumenMoneda | null, mon: string, esTotal: boolean): Celda[] {
  return claves.map((k) => {
    if (k === 'v') return celda(linea ? monto(linea.valor, mon) : '—', linea ? '' : 'vx-warn')
    if (k === 'w') return celda(linea ? porcentaje(linea.peso, 1) : '—')
    if (completo && k === 'cost') return celda(monto(completo.costo, completo.moneda))
    if (completo && k === 'un') return celda(firmado(completo.noRealizado, (x) => monto(x, completo.moneda)), claseSigno(completo.noRealizado))
    if (completo && k === 'inc') return celda(monto(completo.dividendosPeriodo, completo.moneda))
    if (esTotal && ['cost', 'un', 'inc', 'unp'].includes(k)) return celda('—')
    return celda('')
  })
}

export function construirPosiciones(s: EstadoPosiciones, poner: (p: Parche) => void) {
  const alc = alcancePorClave(s.fb.scope) ?? alcancePorClave(ESTADO_INICIAL.fb.scope)!
  const r = resumenDe(alc, s.fb.cur)
  const mon = r.moneda
  const car = alc.tipo === 'cartera' && alc.id !== null ? cartera(alc.id) : undefined
  const q = s.q.trim().toLowerCase()
  const todas = posicionesDe(r)
  const lista = todas.filter((p) => {
    const ins = instrumento(p.instrumentoId)
    const texto = `${ins?.nombre ?? ''} ${ins?.isin ?? ''} ${ins?.nemotecnico ?? ''}`.toLowerCase()
    return (s.fb.cls === 'all' || p.clase === s.fb.cls) && (s.fb.cust === 'all' || p.custodioId === s.fb.cust) && (!q || texto.includes(q))
  })
  const sinFiltros = !q && s.fb.cls === 'all' && s.fb.cust === 'all'
  const lineaClase = (k: string): Linea | null => r.asignacion.clase.find((l) => l.clave === k) ?? null
  const lineaCust = (k: string): Linea | null => r.asignacion.custodio.find((l) => l.clave === k) ?? null
  const lineaMon = (k: string): Linea | null => r.asignacion.moneda.find((l) => l.clave === k) ?? null

  // Total de la selección: el patrimonio o la línea de asignación que ya trae el cierre.
  let lineaTotal: Linea | null = null
  if (sinFiltros) lineaTotal = { valor: r.patrimonio, peso: r.coherencia.pesosSuman }
  else if (!q && s.fb.cust === 'all') lineaTotal = lineaClase(s.fb.cls)
  else if (!q && s.fb.cls === 'all') lineaTotal = lineaCust(s.fb.cust)

  const here = alc.tipo === 'cartera' && car ? car.codigo : alc.nombre
  const ancestrosSinPropio = ancestros(alc).slice(0, -1)
  const rotulo = rotuloCorte()
  const nombreMon = etiquetaMoneda(mon)

  // Columnas del cuerpo.
  const esMes = s.view === 'mes'
  const claves = esMes ? [] : CONJUNTOS[s.cols]
  const meses = todas[0]?.porMes.map((m) => m.fecha) ?? []
  const head = esMes
    ? meses.map((f) => ({ l: mesCorto(f), s: 'cierre de mes' }))
    : claves.map((k) => ({ l: COLUMNAS[k]!.l, s: k === 'v' || k === 'cost' || k === 'un' ? nombreMon : COLUMNAS[k]!.s }))

  const celdasFila = (p: Posicion): Celda[] => {
    if (!esMes) return claves.map((k) => COLUMNAS[k]!.fila({ p, pesos: r.pesoPosicion }))
    return meses.map((f) => {
      const m = p.porMes.find((x) => x.fecha === f)
      if (!m) return celda(SIN_DATO)
      if (s.metric === 'qty') return celda(cantidad(m.cantidad, instrumento(p.instrumentoId)?.decimalesCantidad ?? 0))
      if (s.metric === 'var') return celda(conDato(m.variacionPrecioPct, (x) => porcentaje(x, 2, true)), claseSigno(m.variacionPrecioPct))
      return celda(monto(m.valor, p.monedaBase))
    })
  }
  const celdasSub = (linea: Linea | null, completo: ResumenMoneda | null): Celda[] => {
    if (!esMes) return celdasSubtotal(claves, linea, completo, mon, false)
    return meses.map(() => celda(s.metric === 'v' ? '—' : ''))
  }
  const celdasTotal = (): Celda[] => {
    if (!esMes) return celdasSubtotal(claves, lineaTotal, sinFiltros ? r : null, mon, true)
    // Por mes, el total del alcance es la serie de patrimonio del cierre (solo sin filtros).
    return meses.map((f) => {
      if (s.metric !== 'v') return celda('')
      const pt = r.serie.find((x) => x.fecha === f)
      return sinFiltros && pt ? celda(monto(pt.valor, mon)) : celda('—')
    })
  }

  // Grupos.
  const claveGrupo = (p: Posicion): string => (s.grp === 'clase' ? p.clase : s.grp === 'moneda' ? p.monedaInstrumento : s.grp === 'custodio' ? p.custodioId : 'todas')
  const nombreGrupo = (k: string): string => (s.grp === 'clase' ? ETIQUETA_CLASE[k as ClaseRaiz] : s.grp === 'moneda' ? (lineaMonEtiqueta(r.asignacion.moneda, k) ?? etiquetaMoneda(k)) : s.grp === 'custodio' ? nombreCustodio(k) : 'Todas')
  const lineaGrupo = (k: string): Linea | null => {
    if (s.grp === 'clase') return !q && s.fb.cust === 'all' ? lineaClase(k) : null
    if (s.grp === 'moneda') return !q && s.fb.cls === 'all' && s.fb.cust === 'all' ? lineaMon(k) : null
    if (s.grp === 'custodio') return !q && s.fb.cls === 'all' ? lineaCust(k) : null
    return null
  }
  const orden: string[] = []
  const porGrupo = new Map<string, Posicion[]>()
  for (const p of lista) {
    const k = claveGrupo(p)
    if (!porGrupo.has(k)) {
      porGrupo.set(k, [])
      orden.push(k)
    }
    porGrupo.get(k)!.push(p)
  }

  const detalle = (p: Posicion) => {
    const c = cartera(p.carteraId)
    const ins = instrumento(p.instrumentoId)
    return [
      {
        name: `${c?.nombre ?? nombreCartera(p.carteraId)}`,
        sub: `${p.cuentaId} · ${nombreCustodio(p.custodioId)}`,
        v: monto(p.valor, p.monedaBase),
        p: porcentaje(p.peso, 1),
        cost: monto(p.costo, p.monedaBase),
        un: firmado(p.noRealizado, (x) => monto(x, p.monedaBase)),
        uCls: claseSigno(p.noRealizado),
        r: conDato(p.variacionPrecioPct, (x) => porcentaje(x, 2, true)),
        rCls: claseSigno(p.variacionPrecioPct),
        ins: ins?.nombre ?? '',
      },
    ]
  }

  const grupos = orden.map((k) => {
    const l = porGrupo.get(k)!
    return {
      name: nombreGrupo(k),
      sub: plural(l.length, 'posición', 'posiciones'),
      show: s.grp !== 'none',
      c: celdasSub(lineaGrupo(k), null),
      rows: l.map((p) => {
        const abierta = s.open === p.id
        const ins = instrumento(p.instrumentoId)
        const cus = custodio(p.custodioId)
        return {
          name: ins?.nombre ?? nombreInstrumento(p.instrumentoId),
          sub: `${ins?.nemotecnico ?? ins?.isin ?? p.instrumentoId} · ${etiquetaMoneda(p.monedaInstrumento)} · ${cus?.nombre ?? p.custodioId}${alc.tipo === 'cartera' ? '' : ` · ${cartera(p.carteraId)?.codigo ?? ''}`}`,
          cls: abierta ? 'on' : '',
          open: abierta,
          openStr: String(abierta),
          c: celdasFila(p),
          toggle: () => poner({ open: abierta ? null : p.id }),
          det: abierta ? detalle(p) : [],
          detLbl: `${ins?.nombre ?? ''}, en su cartera y cuenta`,
          detFirst: 'Cartera y cuenta',
        }
      }),
    }
  })

  // Barra de filtros.
  const [gOrg, gFam] = opcionesAlcance()
  const monedasAlcance = alc.monedas.map((m) => m.moneda)
  const defs: { id: keyof EstadoPosiciones['fb']; label: string; search?: boolean; reset?: Parche; groups: { label: string; items: Opcion[] }[] }[] = [
    { id: 'scope', label: 'Alcance', search: true, reset: { open: null }, groups: [{ label: '', items: gOrg ?? [] }, { label: 'Familias y sus carteras', items: gFam ?? [] }] },
    { id: 'cur', label: 'Moneda', groups: [{ label: '', items: monedasAlcance.map((m) => ({ id: m, name: etiquetaMoneda(m) })) }] },
    {
      id: 'cls',
      label: 'Clase',
      groups: [{ label: '', items: [{ id: 'all', name: 'Todas' }, ...(Object.keys(ETIQUETA_CLASE) as ClaseRaiz[]).map((c) => ({ id: c, name: ETIQUETA_CLASE[c] }))] }],
    },
    { id: 'cust', label: 'Custodio', groups: [{ label: '', items: [{ id: 'all', name: 'Todos' }, ...DATOS.custodios.map((c) => ({ id: c.id, name: c.nombre }))] }] },
  ]
  const actual: Record<string, string> = { ...s.fb, cur: mon }
  const fb = defs.map((d) => {
    const abierto = s.fbOpen === d.id
    const filtro = abierto && d.search ? s.fbQ.toLowerCase() : ''
    let valor = ''
    const groups = d.groups
      .map((g) => ({
        label: g.label,
        items: g.items
          .filter((o) => {
            if (o.id === actual[d.id]) valor = o.short ?? o.name
            return !filtro || `${o.name} ${o.sub ?? ''}`.toLowerCase().includes(filtro)
          })
          .map((o) => ({
            name: o.name,
            sub: o.sub ?? '',
            meta: o.meta ?? '',
            lvl: o.lvl ?? '',
            onStr: String(o.id === actual[d.id]),
            pick: () => poner({ fb: { ...s.fb, [d.id]: o.id }, fbOpen: null, fbQ: '', ...(d.reset ?? {}) }),
          })),
      }))
      .filter((g) => g.items.length > 0)
    return { label: d.label, value: valor, open: abierto, openStr: String(abierto), search: !!d.search, empty: groups.length === 0, groups, toggle: () => poner({ fbOpen: abierto ? null : d.id, fbQ: '' }) }
  })

  // Cifras de cabecera (las del cierre, sin recalcular).
  const rent = car ? rentabilidad(car.id, 'ytd') : undefined
  const twrAnio = rent?.pct ?? twrAlcance(alc.clave, mon, 'ytd')
  const refAnio = referenciaAlcance(alc.clave, mon, 'ytd')
  const extra = refAlcance(alc.clave, mon)
  const perfil = car ? perfilDe(car.perfilId) : undefined
  const noOk = lista.filter((p) => p.categoriaPrecio !== 'OK').length
  const kpiMM = (l: string, valor: string | null, sub: string, conSigno = false, cls = ''): { l: string; v: string; u: string; s: string; cls: string } => {
    if (valor === null) return { l, v: '—', u: '', s: sub, cls: '' }
    const t = conSigno ? firmado(valor, (x) => cifra(x, mon)) : cifra(valor, mon)
    return { l, ...partirMM(t), s: sub, cls }
  }
  const kpis = [
    kpiMM('Valor de mercado', lineaTotal?.valor ?? null, lineaTotal ? `${porcentaje(lineaTotal.peso, 1)} del alcance` : 'sin total persistido para esta combinación de filtros'),
    kpiMM('Costo', sinFiltros ? r.costo : null, sinFiltros ? 'costo de adquisición' : 'sin total persistido con filtros'),
    kpiMM('No realizado', sinFiltros ? r.noRealizado : null, 'valor menos costo', true, claseSigno(r.noRealizado)),
    kpiMM('Realizado, en el año', extra?.realizado ?? null, extra ? `${plural(Number(extra.ventasAnio), 'venta', 'ventas')} desde enero` : 'sin ventas en el año', true, extra ? claseSigno(extra.realizado) : ''),
    kpiMM('Dividendos e intereses', sinFiltros ? r.dividendosPeriodo : null, 'del período'),
    twrAnio != null
      ? { l: 'Rentabilidad, en el año', ...partirPct(porcentaje(twrAnio, 2, true)), s: refAnio ? `${refAnio.nombre}: ${porcentaje(refAnio.pct, 2, true)}` : noOk ? `${plural(noOk, 'precio no es del día', 'precios no son del día')}` : 'todos los precios son del día', cls: claseSigno(twrAnio) }
      : { l: 'Rentabilidad, en el año', v: '—', u: '', s: 'este alcance no tiene cierres en el año', cls: '' },
  ]

  const headline = sinFiltros
    ? `${here} tiene ${plural(todas.length, 'posición', 'posiciones')} por ${cifra(r.patrimonio, mon)}: ${firmado(r.noRealizado, (x) => cifra(x, mon))} sin realizar.`
    : `${here}: ${plural(lista.length, 'posición', 'posiciones')} en la selección, de ${todas.length}.`

  const nCols = esMes ? meses.length : claves.length
  const titulos: Record<EstadoPosiciones['cols'], string> = { val: 'su valorización', res: 'su resultado', ren: 'su variación de precio', cal: 'la calidad del dato', all: 'todas las columnas' }
  const metricas: Record<EstadoPosiciones['metric'], string> = { v: 'Valor de mercado', qty: 'Cantidad', var: 'Variación de precio' }
  const pestañas = <K extends keyof EstadoPosiciones>(clave: K, ops: [EstadoPosiciones[K], string][]) =>
    ops.map(([id, name]) => ({ name, onStr: String(s[clave] === id), pick: () => poner({ [clave]: id } as Parche) }))

  const total = celdasTotal()
  void perfil

  return {
    fb,
    fbQ: s.fbQ,
    fbOnQ: (e: { target: { value: string } }) => poner({ fbQ: e.target.value }),
    fbClose: () => poner({ fbOpen: null, fbQ: '' }),
    here,
    kidWord: 'cartera y cuenta',
    path: ancestrosSinPropio.map((a) => ({ name: a.nombre, go: () => poner({ fb: { ...s.fb, scope: a.clave }, open: null }) })),
    headline,
    meta: [alc.nombre, car ? car.codigo : plural(r.carteras, 'cartera', 'carteras'), nombreMon, `corrida ${DATOS.snapshot.runId}`, rotulo].join(' · '),
    kpis,
    tblTitle: esMes ? `${metricas[s.metric]} de cada posición, mes a mes.` : `Posiciones al ${fecha(DATOS.firma.corte)}, con ${titulos[s.cols]}.`,
    tblSub: esMes ? 'Últimos cierres mensuales · el valor de cada mes es el persistido en el cierre' : 'Subtotales por grupo cuando el cierre los trae · los precios que no son del día van en ámbar',
    q: s.q,
    onQ: (e: { target: { value: string } }) => poner({ q: e.target.value }),
    viewTabs: pestañas('view', [['corte', 'Al corte'], ['mes', 'Por mes']]),
    grpTabs: pestañas('grp', [['clase', 'Clase'], ['moneda', 'Moneda'], ['custodio', 'Custodio'], ['none', 'Sin agrupar']]),
    setLbl: esMes ? 'Métrica' : 'Columnas',
    setTabs: esMes
      ? pestañas('metric', [['v', 'Valor'], ['qty', 'Cantidad'], ['var', 'Variación de precio']])
      : pestañas('cols', [['val', 'Valorización'], ['res', 'Resultado'], ['ren', 'Variación'], ['cal', 'Calidad del dato'], ['all', 'Todas']]),
    gc: `minmax(250px,2.4fr) repeat(${nCols},minmax(104px,1fr))`,
    minW: `${270 + nCols * 118}px`,
    head,
    groups: grupos,
    none: lista.length === 0,
    tot: total,
    totSub: `${numero(String(lista.length))} de ${plural(todas.length, 'posición', 'posiciones')}`,
    exportXls: undefined as undefined | (() => void),
    corteTexto: fecha(DATOS.firma.corte),
    runTexto: fechaHora(DATOS.snapshot.generadoEn),
  }
}

function lineaMonEtiqueta(lineas: readonly LineaAsignacion[], clave: string): string | undefined {
  return lineas.find((l) => l.clave === clave)?.etiqueta
}

function partirPct(t: string): { v: string; u: string } {
  const i = t.lastIndexOf(' ')
  return { v: t.slice(0, i), u: t.slice(i + 1) }
}
