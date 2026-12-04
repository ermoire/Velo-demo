// Vista «Cartola 360» del lado BPO. Solo busca, ordena y da formato lo que ya trae src/datos/quillay.json:
// ninguna cifra se suma, pondera ni convierte aquí. Lo que el JSON no trae queda en «Sin dato» (nunca 0).
import { DATOS, SIN_DATO, alcance, conDato, rotuloCorte } from '@/datos/vistas'
import {
  ETIQUETA_CLASE,
  alcancePorClave,
  compararDecimal,
  custodio,
  instrumento,
  nombrePersona,
  perfilDe,
  persona,
  posicionesDe,
  rentabilidad,
} from '@/varenne/lectura'
import {
  etiquetaMoneda,
  fecha,
  fechaHora,
  fechaCorta,
  mesCorto,
  millones,
  monto,
  numero,
  porcentaje,
  signo,
} from '@/varenne/formato'
import { CLASES_RAIZ } from '@/varenne/tipos'
import type { Alcance, CategoriaPrecio, ClaseRaiz, Posicion, ResumenMoneda } from '@/varenne/tipos'

export interface OpcionAlcance {
  grupo: string
  items: { clave: string; nombre: string }[]
}

/** Opciones del selector de alcance: la firma, las familias y las carteras (tal como las trae el modelo). */
export function opcionesAlcance(): OpcionAlcance[] {
  const claves = Object.keys(DATOS.alcances)
  const de = (tipo: Alcance['tipo']) =>
    claves
      .map((c) => DATOS.alcances[c])
      .filter((a): a is Alcance => a !== undefined && a.tipo === tipo)
      .map((a) => ({ clave: a.clave, nombre: a.nombre }))
  return [
    { grupo: 'Firma', items: de('organizacion') },
    { grupo: 'Familias', items: de('familia') },
    { grupo: 'Carteras', items: de('cartera') },
  ]
}

export const opcionesVentana = () => DATOS.ventanas.map((v) => ({ id: v.id, rotulo: v.rotulo }))

/** «5.796,5» y «MM CLP» por separado (para la cifra grande y su unidad). */
export function cifraMM(valor: string | null | undefined, moneda: string): { n: string; u: string } {
  if (valor === null || valor === undefined) return { n: SIN_DATO, u: '' }
  const t = millones(valor, moneda)
  const i = t.indexOf(' MM ')
  return { n: t.slice(0, i), u: t.slice(i + 1) }
}

/** Millones con signo explícito para variaciones («+12,4 MM CLP»); el negativo ya trae «−». */
export function mmConSigno(valor: string | null | undefined, moneda: string): string {
  if (valor === null || valor === undefined) return SIN_DATO
  const t = millones(valor, moneda)
  return signo(valor) > 0 ? `+${t}` : t
}

const ETIQUETA_CATEGORIA: Record<CategoriaPrecio, string> = {
  OK: 'Precio al día',
  SIN_PRECIO: 'Sin precio',
  INCOHERENTE: 'Precio incoherente',
  DESFASADO: 'Precio desfasado',
  ARRASTRADO: 'Precio arrastrado',
  SIN_TESTIGO: 'Sin testigo',
}

export interface Kpi {
  l: string
  n: string
  u?: string
  s: string
}

export interface FilaPeriodo {
  etiqueta: string
  cartera: string
  referencia: string
  exceso: string
}

export interface CeldaCalor {
  texto: string
  /** 'p' positivo (tinta), 'n' negativo (rojo de estado), 'e' vacío. */
  tipo: 'p' | 'n' | 'e'
  /** Magnitud en % del color (solo presentación). */
  intensidad: number
}

export interface FilaClase {
  clave: ClaseRaiz
  etiqueta: string
  peso: string | null
  objetivo: string | null
  /** Posición (0–100) para dibujar la marca, a una escala de 0 a 70 %. */
  posPeso: number
  posObjetivo: number
}

export interface TramoApilado {
  etiqueta: string
  peso: string
}

export interface FilaPosicion {
  id: string
  nombre: string
  sub: string
  clase: string
  valor: string
  peso: string
  variacion: string
  noRealizado: string
  estado: string
  estadoOk: boolean
}

export interface FilaAlternativo {
  nombre: string
  sub: string
  comprometido: string
  llamado: string
  distribuido: string
  nav: string
  valor: string
}

export interface Senal {
  pill: string
  titulo: string
  detalle: string
  href: string
  verbo: string
}

export interface Calidad {
  tono: 'ok' | 'warn' | 'info'
  titulo: string
  detalle: string
}

export interface ModeloCartola360 {
  alcance: Alcance
  r: ResumenMoneda
  moneda: string
  ventanaId: string
  ventanaRotulo: string
  esCartera: boolean
  titulo: string
  meta: string
  kpis: Kpi[]
  kpis2: Kpi[]
  evolucion: { titulo: string; sub: string; puntos: { etiqueta: string; valor: string }[] }
  puente: { sub: string; lineas: { etiqueta: string; monto: string | null; motivo: string | null; total: boolean }[] }
  meses: { titulo: string; sub: string; barras: { etiqueta: string; pct: string | null }[] } | null
  periodos: { titulo: string; sub: string; col1: string; filas: FilaPeriodo[] }
  calor: { anios: { anio: string; celdas: CeldaCalor[]; total: string }[] } | null
  composicion: { titulo: string; sub: string; filas: FilaClase[]; perfil: string | null }
  exposicion: { moneda: TramoApilado[]; custodio: TramoApilado[]; cartera: TramoApilado[] }
  movedores: { titulo: string; sub: string; filas: { nombre: string; pct: string; positivo: boolean }[] }
  concentracion: { titulo: string; sub: string; filas: { nombre: string; peso: string }[] }
  alternativos: FilaAlternativo[]
  costos: { gastos: string; ingresos: string }
  posiciones: { total: number; filas: FilaPosicion[] }
  senales: Senal[]
  calidad: Calidad[]
  metodo: string
  referencia: string
}

const claveColor = (i: number) => `var(--p-d-${Math.min(i + 1, 6)})`
export { claveColor }

const ventanaDe = (r: ResumenMoneda, v: string) => r.ventanas[v]

/** Resumen por moneda elegido (cae al primero si el alcance no tiene esa moneda). */
export function resumenDe(a: Alcance, moneda: string): ResumenMoneda | undefined {
  return a.monedas.find((m) => m.moneda === moneda) ?? a.monedas[0]
}

const hastaDe = (a: Alcance, r: ResumenMoneda, v: string): string | null => {
  const id = r.carterasIds[0]
  const rent = id === undefined ? undefined : rentabilidad(id, v)
  return rent?.hasta ?? (a.tipo === 'cartera' ? null : null)
}

const pesoClase = (r: ResumenMoneda, c: ClaseRaiz): string | null => r.asignacion.clase.find((l) => l.clave === c)?.peso ?? null

function itemsDelAlcance(a: Alcance) {
  return DATOS.cola.filter((i) => {
    if (i.ownerSide !== 'bpo' || i.estado === 'resuelto') return false
    if (a.tipo === 'organizacion') return true
    if (a.tipo === 'familia') return i.familiaId === a.id
    return i.carteraId === a.id
  })
}

const HREF_TIPO: Record<string, [string, string]> = {
  reconciliation_break: ['/bpo/conciliacion', 'Ver conciliación'],
  quality_control_failed: ['/bpo/qa', 'Ver QA'],
  mapping_required: ['/bpo/equivalencias', 'Ver equivalencias'],
  mapping_ambiguous: ['/bpo/equivalencias', 'Ver equivalencias'],
  price_stale_over_policy: ['/bpo/precios', 'Ver precios'],
  file_missing: ['/bpo/flujo', 'Ver flujo de ingesta'],
  valuation_blocked: ['/bpo/precios', 'Ver precios'],
}

export function modeloCartola360(claveAlcance: string, ventanaId: string, moneda: string): ModeloCartola360 | null {
  const a = alcance(claveAlcance)
  if (!a) return null
  const r = resumenDe(a, moneda)
  if (!r) return null
  const mon = r.moneda
  const ven = DATOS.ventanas.find((x) => x.id === ventanaId) ?? DATOS.ventanas[0]
  const vId = ven?.id ?? ventanaId
  const vRot = ven?.rotulo ?? vId
  const w = ventanaDe(r, vId)
  const esCartera = a.tipo === 'cartera'
  const idCartera = esCartera ? a.id : null
  const rent = idCartera ? rentabilidad(idCartera, vId) : undefined
  const cartera = idCartera ? DATOS.carteras.find((c) => c.id === idCartera) : undefined
  const perfil = cartera ? perfilDe(cartera.perfilId) : undefined
  const ref = perfil ? DATOS.referencias.find((x) => x.id === perfil.referenciaId) : undefined
  const hasta = hastaDe(a, r, vId)
  const pu = (clave: string) => w?.puente.find((p) => p.clave === clave)

  const titulo = rent && rent.pct !== null
    ? `${a.nombre} rindió ${porcentaje(rent.pct, 2, true)} en ${vRot.toLowerCase()}.`
    : `${a.nombre}: patrimonio de ${millones(r.patrimonio, mon)} al corte.`
  const nCart = r.carteras
  const meta = [
    a.nombre,
    `${numero(String(nCart))} ${nCart === 1 ? 'cartera' : 'carteras'}`,
    perfil ? `perfil ${perfil.nombre.toLowerCase()}` : null,
    vRot,
    etiquetaMoneda(mon),
    `corrida ${DATOS.snapshot.runId}`,
    rotuloCorte(),
  ]
    .filter((x): x is string => x !== null)
    .join(' · ')

  const inicial = pu('inicial')?.monto ?? null
  const final = pu('final')?.monto ?? null
  const ap = pu('aportes')?.monto ?? null
  const re = pu('retiros')?.monto ?? null
  const ing = pu('ingresos')?.monto ?? null
  const gas = pu('gastos')?.monto ?? null
  const val = pu('valorizacion')?.monto ?? null

  const patr = cifraMM(final, mon)
  const res = cifraMM(w?.resultado ?? null, mon)
  const flu = cifraMM(w?.flujosNetos ?? null, mon)
  const kpis: Kpi[] = [
    {
      l: hasta ? `Patrimonio al ${fechaCorta(hasta)}` : 'Patrimonio al cierre',
      n: patr.n,
      u: patr.u,
      s: inicial === null ? SIN_DATO : `inicial ${millones(inicial, mon)}`,
    },
    {
      l: `Rentabilidad (TWR) · ${vRot.toLowerCase()}`,
      n: esCartera ? conDato(rent?.pct, (x) => numero(x, 2, true)) : SIN_DATO,
      u: esCartera && rent?.pct != null ? '%' : '',
      s: esCartera ? `${rent?.estado ?? SIN_DATO} · pondera por tiempo` : 'se calcula por cartera: elige una en Alcance',
    },
    {
      l: 'Frente a la referencia',
      n: SIN_DATO,
      s: ref ? `${ref.nombre}: el ejemplo no trae su rentabilidad` : 'el ejemplo no trae la rentabilidad de la referencia',
    },
    { l: 'Rentabilidad del dinero (TIR)', n: SIN_DATO, s: 'el cierre de ejemplo no la calcula' },
    {
      l: 'Resultado del período',
      n: res.n,
      u: res.u,
      s: `valorización ${mmConSigno(val, mon)} · rentas ${mmConSigno(ing, mon)} · gastos ${mmConSigno(gas, mon)}`,
    },
    {
      l: 'Aportes netos',
      n: flu.n,
      u: flu.u,
      s: `aportes ${mmConSigno(ap, mon)} · retiros ${mmConSigno(re, mon)}`,
    },
  ]
  const kpis2: Kpi[] = [
    { l: 'Volatilidad anualizada', n: SIN_DATO, s: 'no está en el cierre de ejemplo' },
    { l: 'Máxima caída', n: SIN_DATO, s: 'no está en el cierre de ejemplo' },
    { l: 'Sharpe', n: SIN_DATO, s: 'no está en el cierre de ejemplo' },
    { l: 'Beta frente a la referencia', n: SIN_DATO, s: 'no está en el cierre de ejemplo' },
    { l: 'Liquidez a 7 días', n: SIN_DATO, s: 'no está en el cierre de ejemplo' },
    {
      l: 'Dividendos del período',
      n: millones(r.dividendosPeriodo, mon),
      s: `${numero(String(r.posiciones))} posiciones`,
    },
    { l: 'Costo total (TER)', n: SIN_DATO, s: 'no está en el cierre de ejemplo' },
    {
      l: 'No realizado',
      n: mmConSigno(r.noRealizado, mon),
      s: `costo ${millones(r.costo, mon)}`,
    },
  ]

  const puntos = r.serie.map((p) => ({ etiqueta: mesCorto(p.fecha), valor: p.valor }))
  const primero = r.serie[0]
  const ultimo = r.serie[r.serie.length - 1]
  const evolucion = {
    titulo:
      primero && ultimo
        ? `El patrimonio pasó de ${millones(primero.valor, mon)} a ${millones(ultimo.valor, mon)}.`
        : 'Evolución del patrimonio',
    sub: `Patrimonio al cierre de cada mes · últimos ${numero(String(r.serie.length))} cierres · ${etiquetaMoneda(mon)} · dato de ejemplo`,
    puntos,
  }

  const puente = {
    sub: `Puente del patrimonio · ${vRot} · ${etiquetaMoneda(mon)} · ${rotuloCorte()}`,
    lineas: (w?.puente ?? []).map((p) => ({
      etiqueta: p.etiqueta,
      monto: p.monto,
      motivo: p.motivo,
      total: p.clave === 'inicial' || p.clave === 'final',
    })),
  }

  const serieCartera = idCartera ? DATOS.series.find((s) => s.carteraId === idCartera) : undefined
  const meses = serieCartera
    ? {
        titulo: 'Rentabilidad mes a mes.',
        sub: 'TWR mensual de la cartera, últimos 12 cierres · la referencia no está en el ejemplo',
        barras: serieCartera.meses.slice(-12).map((m) => ({ etiqueta: mesCorto(m.fecha).slice(0, 3), pct: m.pct })),
      }
    : null

  // Tabla de períodos: una cartera → sus ventanas; una familia o la firma → sus carteras en la ventana elegida.
  const periodos = esCartera
    ? {
        titulo: 'Rentabilidad por período.',
        sub: 'TWR de la cartera · la referencia no está en el ejemplo',
        col1: 'Período',
        filas: DATOS.ventanas.map((v) => {
          const x = rentabilidad(a.id ?? '', v.id)
          return {
            etiqueta: x?.rotulo ?? v.rotulo,
            cartera: porcentaje(x?.pct ?? null, 2, true),
            referencia: SIN_DATO,
            exceso: SIN_DATO,
          }
        }),
      }
    : {
        titulo: 'Rentabilidad por cartera.',
        sub: `TWR de cada cartera · ${vRot} · la referencia no está en el ejemplo`,
        col1: 'Cartera',
        filas: r.carterasIds.map((id) => {
          const c = DATOS.carteras.find((x) => x.id === id)
          const x = rentabilidad(id, vId)
          return {
            etiqueta: c?.nombre ?? id,
            cartera: porcentaje(x?.pct ?? null, 2, true),
            referencia: SIN_DATO,
            exceso: SIN_DATO,
          }
        }),
      }

  // Mapa de calor: solo con una cartera (la rentabilidad mensual se persiste por cartera).
  let calor: ModeloCartola360['calor'] = null
  if (serieCartera) {
    const porAnio = new Map<string, Map<number, string | null>>()
    for (const m of serieCartera.meses) {
      const anio = m.fecha.slice(0, 4)
      const mes = Number(m.fecha.slice(5, 7)) - 1
      if (m.pct === null) continue
      const fila = porAnio.get(anio) ?? new Map<number, string | null>()
      fila.set(mes, m.pct)
      porAnio.set(anio, fila)
    }
    const ytd = rentabilidad(idCartera ?? '', 'ytd')
    const cur = DATOS.firma.corte.slice(0, 4)
    calor = {
      anios: [...porAnio.keys()]
        .sort()
        .reverse()
        .map((anio) => {
          const fila = porAnio.get(anio)
          const celdas: CeldaCalor[] = Array.from({ length: 12 }, (_, i) => {
            const pct = fila?.get(i) ?? null
            if (pct === null) return { texto: '', tipo: 'e' as const, intensidad: 0 }
            const s = signo(pct)
            // Intensidad solo de presentación (color), no es una cifra.
            const mag = Math.min(Math.abs(Number(pct)) * 14, 46)
            return { texto: numero(pct, 1, true), tipo: s < 0 ? ('n' as const) : ('p' as const), intensidad: mag }
          })
          return { anio, celdas, total: anio === cur ? porcentaje(ytd?.pct ?? null, 1, true) : SIN_DATO }
        }),
    }
  }

  const objetivo = perfil?.objetivo
  const escala = 70
  const pos = (p: string | null) => (p === null ? 0 : Math.min((Number(p) / escala) * 100, 100))
  const filas: FilaClase[] = CLASES_RAIZ.map((c) => ({
    clave: c,
    etiqueta: ETIQUETA_CLASE[c],
    peso: pesoClase(r, c),
    objetivo: objetivo ? (objetivo[c] ?? null) : null,
    posPeso: pos(pesoClase(r, c)),
    posObjetivo: pos(objetivo ? (objetivo[c] ?? null) : null),
  }))
  const composicion = {
    titulo: perfil ? `Peso por clase frente al objetivo del perfil ${perfil.nombre.toLowerCase()}.` : 'Peso por clase de activo.',
    sub: perfil
      ? `Peso actual y objetivo del perfil · el ejemplo no trae rangos de política · ${rotuloCorte()}`
      : `Peso actual · el objetivo es del perfil de cada cartera: elige una cartera · ${rotuloCorte()}`,
    filas,
    perfil: perfil?.nombre ?? null,
  }

  const tramos = (lineas: ResumenMoneda['asignacion']['moneda']): TramoApilado[] =>
    lineas.map((l) => ({ etiqueta: l.etiqueta, peso: l.peso }))
  const exposicion = {
    moneda: tramos(r.asignacion.moneda),
    custodio: tramos(r.asignacion.custodio),
    cartera: r.componentes.map((c) => ({
      etiqueta: alcancePorClave(c.clave)?.nombre ?? c.clave,
      peso: c.peso,
    })),
  }

  const pos0 = posicionesDe(r)
  const nombreI = (p: Posicion) => instrumento(p.instrumentoId)?.nombre ?? 'Instrumento no encontrado'
  const conVar = pos0.filter((p) => p.variacionPrecioPct !== null)
  const ordVar = [...conVar].sort((x, y) => compararDecimal(y.variacionPrecioPct ?? '0', x.variacionPrecioPct ?? '0'))
  const top = ordVar.slice(0, 5)
  const bajo = ordVar.slice(-3).reverse().filter((p) => signo(p.variacionPrecioPct) < 0)
  const movedores = {
    titulo: 'Qué subió y qué bajó de precio.',
    sub: 'Variación de precio del mes por posición, % · no es contribución a la rentabilidad',
    filas: [...top, ...bajo].map((p) => ({
      nombre: nombreI(p),
      pct: p.variacionPrecioPct ?? SIN_DATO,
      positivo: signo(p.variacionPrecioPct) >= 0,
    })),
  }

  const porPeso = [...pos0].sort((x, y) => compararDecimal(r.pesoPosicion[y.id] ?? '0', r.pesoPosicion[x.id] ?? '0')).slice(0, 7)
  const mayor = r.concentracion.mayorInstrumento
  const concentracion = {
    titulo: mayor
      ? `El instrumento mayor pesa ${porcentaje(mayor.peso, 1)}.`
      : 'Peso por posición.',
    sub: 'Peso por posición dentro del alcance · siete mayores · el ejemplo no trae límites por emisor',
    filas: porPeso.map((p) => ({ nombre: nombreI(p), peso: r.pesoPosicion[p.id] ?? SIN_DATO })),
  }

  const alternativos: FilaAlternativo[] = pos0
    .filter((p) => instrumento(p.instrumentoId)?.fondo?.tipo === 'privado')
    .map((p) => {
      const ins = instrumento(p.instrumentoId)
      const f = ins?.fondo
      const mi = ins?.moneda ?? 'CLP'
      return {
        nombre: ins?.nombre ?? 'Instrumento no encontrado',
        sub: `${f?.administradora ?? ''} · cifras en ${etiquetaMoneda(mi)} · valor en la cartera en ${etiquetaMoneda(mon)}`,
        comprometido: conDato(f?.compromiso, (x) => monto(x, mi)),
        llamado: conDato(f?.llamado, (x) => monto(x, mi)),
        distribuido: conDato(f?.distribuido, (x) => monto(x, mi)),
        nav: conDato(f?.nav, (x) => monto(x, mi)),
        valor: monto(p.valor, mon),
      }
    })

  const costos = {
    gastos: gas === null ? SIN_DATO : mmConSigno(gas, mon),
    ingresos: ing === null ? SIN_DATO : mmConSigno(ing, mon),
  }

  const filasPos: FilaPosicion[] = pos0.slice(0, 10).map((p) => {
    const ins = instrumento(p.instrumentoId)
    const cus = custodio(p.custodioId)
    return {
      id: p.id,
      nombre: nombreI(p),
      sub: [ins?.nemotecnico ?? ins?.isin ?? null, etiquetaMoneda(p.monedaInstrumento), cus?.nombre ?? null]
        .filter((x): x is string => x !== null)
        .join(' · '),
      clase: ETIQUETA_CLASE[p.clase],
      valor: monto(p.valor, p.monedaBase),
      peso: porcentaje(r.pesoPosicion[p.id] ?? null, 1),
      variacion: porcentaje(p.variacionPrecioPct, 2, true),
      noRealizado: conDato(p.noRealizado, (x) => monto(x, p.monedaBase)),
      estado: ETIQUETA_CATEGORIA[p.categoriaPrecio],
      estadoOk: p.categoriaPrecio === 'OK',
    }
  })

  const senales: Senal[] = itemsDelAlcance(a)
    .slice(0, 4)
    .map((i) => {
      const [href, verbo] = HREF_TIPO[i.tipo] ?? ['/bpo/main', 'Abrir mi día']
      return {
        pill: i.clase,
        titulo: i.titulo,
        detalle: i.propuesta ? `${i.detalle} varenne propone (certeza ${i.propuesta.certeza}): ${i.propuesta.texto}` : i.detalle,
        href,
        verbo,
      }
    })

  const noOk = pos0.filter((p) => p.categoriaPrecio !== 'OK')
  const fx = DATOS.tiposDeCambio.filter((t) => t.fecha === DATOS.firma.corte)
  const snap = DATOS.snapshot
  const calidad: Calidad[] = [
    {
      tono: snap.estado === 'approved' || snap.estado === 'published' ? 'ok' : 'warn',
      titulo: `Corrida ${snap.runId} · estado ${snap.estado}, generada el ${fechaHora(snap.generadoEn)}.`,
      detalle: `Preparada por ${nombrePersona(snap.preparadoPor)} y revisada por ${nombrePersona(snap.revisadoPor)}. Todas las cifras salen de esa corrida; nada se recalcula en pantalla.`,
    },
    noOk.length === 0
      ? { tono: 'ok', titulo: 'Todos los precios de este alcance están al día.', detalle: `Precios al corte ${fecha(DATOS.firma.corte)}.` }
      : {
          tono: 'warn',
          titulo: `${numero(String(noOk.length))} ${noOk.length === 1 ? 'posición con precio que no está al día' : 'posiciones con precio que no está al día'}.`,
          detalle: noOk
            .slice(0, 3)
            .map((p) => `${nombreI(p)} (${ETIQUETA_CATEGORIA[p.categoriaPrecio].toLowerCase()})`)
            .join('; '),
        },
    {
      tono: 'info',
      titulo: 'Tipo de cambio y UF de ejemplo.',
      detalle:
        fx.length === 0
          ? SIN_DATO
          : fx.map((t) => `${t.par} ${numero(t.valor, 2)} al ${fecha(t.fecha)}`).join(' · '),
    },
    {
      tono: 'info',
      titulo: 'Pendiente de confirmar.',
      detalle: pu('pendiente')?.motivo ?? (pu('pendiente')?.monto != null ? millones(pu('pendiente')?.monto ?? '0', mon) : SIN_DATO),
    },
  ]

  return {
    alcance: a,
    r,
    moneda: mon,
    ventanaId: vId,
    ventanaRotulo: vRot,
    esCartera,
    titulo,
    meta,
    kpis,
    kpis2,
    evolucion,
    puente,
    meses,
    periodos,
    calor,
    composicion,
    exposicion,
    movedores,
    concentracion,
    alternativos,
    costos,
    posiciones: { total: pos0.length, filas: filasPos },
    senales,
    calidad,
    metodo: snap.metodo,
    referencia: ref ? `${ref.nombre}: ${ref.composicion}.` : SIN_DATO,
  }
}

export { persona }
