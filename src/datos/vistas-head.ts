// Selectores de cliente/Head (Inicio del socio): leen el conjunto de ejemplo de Quillay y dan formato.
// No suman, no ponderan ni convierten importes: todo total, peso, puente y serie ya viene calculado en el JSON.
// Lo único numérico que se hace aquí es la POSICIÓN de los puntos y las barras del gráfico (geometría de pantalla).
// Una cifra que falta se muestra «Sin dato» (nunca 0). Dos monedas nunca se mezclan: cada una va por separado.
import {
  DATOS,
  ETIQUETA_CLASE,
  alcancePorClave,
  cartera,
  compararDecimal,
  nombreCartera,
  nombreCustodio,
  nombrePersona,
  pendientesDeLaFirma,
  perfilDe,
  rentabilidad,
} from '@/varenne/lectura'
import { decimalesDe, etiquetaMoneda, fecha, fechaHora, mesCorto, mesLargo, millones, numero, porcentaje, signo } from '@/varenne/formato'
import type { ItemCola, MonedaBase, Persona, ResumenMoneda, Veredicto } from '@/varenne/tipos'
import { CORTE, SIN_DATO, resumenPorMoneda } from './vistas'
import { mensualAlcance, rangoPolitica, refAlcance, referenciaAlcance, twrAlcance, twrCartera } from './referencias'

export type Moneda = MonedaBase
export type ClaseChip = 'c-ok' | 'c-stale' | 'chip-err' | 'c-wait' | 'c-resp' | 'c-proc' | 'c-dif' | ''
export type PuntoOperacion = 'o-ok' | 'o-stale' | 'o-proc' | 'o-wait' | 'o-resp' | 'o-err' | 'o-pend' | ''

/** Ventana mensual del cierre vigente (p. ej. «2026-11»). */
const VENTANA_CORTE = CORTE.slice(0, 7)
const ROTULO = `corte ${fecha(CORTE)}`
const ESTADO_CIERRE: Record<string, string> = {
  provisional: 'provisional',
  reconciled: 'conciliado',
  approved: 'aprobado',
  published: 'publicado',
}

/** Monedas con cartera en la firma, en el orden en que las persiste el resumen de la organización. */
export const MONEDAS: readonly Moneda[] = resumenPorMoneda('organizacion').map((r) => r.moneda)

const resumenOrg = (moneda: Moneda): ResumenMoneda | undefined => resumenPorMoneda('organizacion').find((r) => r.moneda === moneda)
const resumenDe = (clave: string, moneda: Moneda): ResumenMoneda | undefined => resumenPorMoneda(clave).find((r) => r.moneda === moneda)

// ───────────────────────── formato propio (solo presentación) ─────────────────────────

/** Mueve la coma seis lugares a la izquierda sin operar (millones). Mismo método que `millones` de formato.ts. */
function enMillones(valor: string): string {
  const neg = valor.startsWith('-')
  const [e = '0', f = ''] = (neg ? valor.slice(1) : valor).split('.')
  const ent = e.padStart(7, '0')
  return `${neg ? '-' : ''}${ent.slice(0, -6)}.${ent.slice(-6)}${f}`
}
/** «46.911,9» (CLP, 1 decimal) o «20,71» (USD, 2): cifra en MM sin la unidad, para ejes y etiquetas. */
const millonesSimple = (valor: string, moneda: string, conSigno = false): string => numero(enMillones(valor), moneda === 'CLP' ? 1 : 2, conSigno)
/** «+664,0 MM CLP» / «−10,0 MM CLP». */
const millonesConSigno = (valor: string, moneda: string): string => `${millonesSimple(valor, moneda, true)} MM ${etiquetaMoneda(moneda)}`
const esNegativo = (valor: string | null): boolean => signo(valor) === -1
/** Cifra en MM para una celda de tabla: el texto («9.427,7») y la cifra exacta en millones para el interruptor MM de gn.js (data-m). */
export interface CifraMM {
  texto: string
  m: string
}
const cifraMM = (valor: string, moneda: string, conSigno = false): CifraMM => ({ texto: millonesSimple(valor, moneda, conSigno), m: enMillones(valor) })
const SIN_MM: CifraMM = { texto: '—', m: '' }
const NUMEROS = ['Ningún', 'Un', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez'] as const

const cuenta = (n: number, uno: string, varios: string) => `${numero(String(n))} ${n === 1 ? uno : varios}`

// ───────────────────────── titular y calidad del cierre ─────────────────────────

export interface Titular {
  titulo: string
  subtitulo: string
}

/** Patrimonio al último cierre por moneda (= resumenPorMoneda('organizacion')), con su fecha y estado de calidad. */
export function titular(): Titular {
  const partes = resumenPorMoneda('organizacion').map((r) => millones(r.patrimonio, r.moneda))
  const carteras = resumenPorMoneda('organizacion').map((r) => `${cuenta(r.carteras, 'cartera', 'carteras')} en ${etiquetaMoneda(r.moneda)}`)
  const estado = ESTADO_CIERRE[DATOS.snapshot.estado] ?? DATOS.snapshot.estado
  if (partes.length === 0) return { titulo: 'Todavía no hay un cierre que mostrar', subtitulo: `${ROTULO}` }
  return {
    titulo: `Patrimonio al cierre de ${mesLargo(CORTE)}: ${partes.join(' y ')}. Cada moneda va por separado.`,
    subtitulo: `Corte ${fecha(CORTE)} · cierre ${estado}, preliminar · corrida ${DATOS.snapshot.runId} · ${carteras.join(' y ')}`,
  }
}

// ───────────────────────── aprobación del cierre ─────────────────────────

export interface AprobacionCierre {
  titulo: string
  detalle: string
  menuTitulo: string
  menuDetalle: string
  /** Corrida que se publica (VAL-AAAAMMDD-N), mes («noviembre») y patrimonio por moneda («46.912,0 MM CLP · 20,71 MM USD»). */
  corrida: string
  mes: string
  cifras: string
}

const CONCILIADAS: readonly Veredicto[] = ['CUADRA_SIN_TOQUE', 'CUADRA_CON_TOQUE', 'CON_RESIDUAL_ACEPTADO']

/** El cierre espera la firma mientras no esté aprobado ni publicado. Si ya lo está, no hay nada que aprobar (null). */
export function aprobacionCierre(): AprobacionCierre | null {
  const s = DATOS.snapshot
  if (s.estado === 'approved' || s.estado === 'published') return null
  const conciliadas = DATOS.cuentasDia.filter((c) => CONCILIADAS.includes(c.veredicto)).length
  const conDiferencia = DATOS.cuentasDia.filter((c) => c.veredicto === 'DESCUADRA').length
  const pendientes = resumenPorMoneda('organizacion')
    .map((r) => ({ moneda: r.moneda, monto: r.ventanas[VENTANA_CORTE]?.puente.find((l) => l.clave === 'pendiente')?.monto ?? null }))
    .filter((p): p is { moneda: Moneda; monto: string } => p.monto !== null)
    .map((p) => millones(p.monto, p.moneda))
  const cifras = resumenPorMoneda('organizacion').map((r) => millones(r.patrimonio, r.moneda))
  const mes = mesLargo(CORTE).replace(/ de \d+$/, '')
  return {
    titulo: `Publicar el cierre de ${mes} · ${cifras.join(' · ')}`,
    detalle:
      `Preparó ${nombrePersona(s.preparadoPor)} el ${fechaHora(s.generadoEn)} · revisó ${nombrePersona(s.revisadoPor)} · ` +
      `${cuenta(conciliadas, 'cuenta conciliada', 'cuentas conciliadas')} · ${cuenta(conDiferencia, 'diferencia', 'diferencias')} · ` +
      `por confirmar: ${pendientes.length > 0 ? pendientes.join(' y ') : SIN_DATO}`,
    menuTitulo: `Cierre de ${mes} · ${DATOS.firma.nombre}`,
    menuDetalle: `Espera tu firma · lo preparó ${nombrePersona(s.preparadoPor)} el ${fecha(s.generadoEn.slice(0, 10))}`,
    corrida: s.runId,
    mes,
    cifras: cifras.join(' · '),
  }
}

// ───────────────────────── persona de la sesión ─────────────────────────

/** Quien mira esta pantalla: la persona con rol de administración de la firma en el conjunto de ejemplo. */
export function sesion(): { iniciales: string; nombre: string; funcion: string } {
  const p: Persona | undefined = DATOS.personas.find((x) => x.rol === 'org_admin')
  if (!p) return { iniciales: '—', nombre: SIN_DATO, funcion: SIN_DATO }
  const iniciales = p.nombre
    .split(' ')
    .map((x) => x.charAt(0))
    .slice(0, 2)
    .join('')
  return { iniciales, nombre: p.nombre, funcion: p.funcion }
}

/** Familias de la firma para el buscador. */
export const familiasBuscador = (): { id: string; nombre: string }[] => DATOS.familias.map((f) => ({ id: f.id, nombre: f.nombre }))

export const rotuloPie = (): string => `Resultados al ${ROTULO}`

// ───────────────────────── gráfico del patrimonio ─────────────────────────

export interface RectBarra {
  x: number
  y: number
  alto: number
  clase: 'b1' | 'b2' | 'neg'
  titulo: string
}
export interface GraficoPatrimonio {
  titulo: string
  rotulo: string
  etiquetaAria: string
  /** Trazado de la línea y del área (coordenadas del viewBox). */
  linea: string
  area: string
  ejeSuperior: string
  ejeInferior: string
  ultimo: { x: number; y: number; etiqueta: string }
  meses: { x: number; etiqueta: string }[]
  barras: RectBarra[]
  /** Aviso de los meses sin apertura persistida (aportes y resultado). */
  avisoBarras: string | null
  resumenMes: string
}

const G = { x0: 76, paso: 60, yMax: 20, yMin: 140, base: 200, altoBarra: 22, altoNeg: 12 } as const

/** Serie mensual del patrimonio (12 cierres) y, donde el cierre trae apertura, aportes netos y resultado del mes. */
export function graficoPatrimonio(moneda: Moneda): GraficoPatrimonio | null {
  const r = resumenOrg(moneda)
  if (!r || r.serie.length === 0) return null
  const serie = r.serie
  const primero = serie[0]!
  const ultimoPunto = serie[serie.length - 1]!
  const orden = [...serie].sort((a, b) => compararDecimal(a.valor, b.valor))
  const minimo = orden[0]!.valor
  const maximo = orden[orden.length - 1]!.valor
  // Geometría: la posición vertical es una regla de tres sobre los extremos de la propia serie (no es una cifra mostrada).
  const rango = Number(maximo) - Number(minimo)
  const yDe = (v: string) => (rango === 0 ? (G.yMax + G.yMin) / 2 : G.yMin - ((Number(v) - Number(minimo)) / rango) * (G.yMin - G.yMax))
  const puntos = serie.map((p, i) => ({ x: G.x0 + i * G.paso, y: yDe(p.valor) }))
  const trazo = puntos.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y.toFixed(1)}`).join(' ')
  const lastP = puntos[puntos.length - 1]!
  const area = `${trazo} L${lastP.x} ${G.yMin} L${puntos[0]!.x} ${G.yMin} Z`

  // Los meses que el cierre no abre en ventana traen aportes netos y resultado de la serie mensual (referencias.json).
  const aperturas = serie.map((p) => r.ventanas[p.fecha.slice(0, 7)] ?? mensualAlcance('organizacion', moneda, p.fecha.slice(0, 7)))
  const conApertura = aperturas.filter((v) => v !== undefined)
  const magnitudes = conApertura.flatMap((v) => [v.flujosNetos, v.resultado]).map((v) => Math.abs(Number(v)))
  const tope = Math.max(0, ...magnitudes)
  const alto = (v: string) => (tope === 0 ? 0 : (Math.abs(Number(v)) / tope) * (signo(v) === -1 ? G.altoNeg : G.altoBarra))
  const barras: RectBarra[] = []
  serie.forEach((p, i) => {
    const v = aperturas[i]
    if (!v) return
    const x = puntos[i]!.x
    const mes = mesCorto(p.fecha)
    ;(
      [
        { dx: -11, valor: v.flujosNetos, base: 'b1' as const, que: 'aportes netos' },
        { dx: 0, valor: v.resultado, base: 'b2' as const, que: 'resultado' },
      ] as const
    ).forEach((b) => {
      const h = alto(b.valor)
      if (h === 0) return
      const neg = esNegativo(b.valor)
      barras.push({
        x: x + b.dx,
        y: neg ? G.base : G.base - h,
        alto: h,
        clase: neg ? 'neg' : b.base,
        titulo: `${mes}: ${b.que} ${millonesConSigno(b.valor, moneda)}`,
      })
    })
  })
  const primeraConApertura = serie.findIndex((_, i) => aperturas[i] !== undefined)
  const avisoBarras =
    primeraConApertura > 0 ? `Aportes y resultado registrados desde ${mesCorto(serie[primeraConApertura]!.fecha)}` : primeraConApertura < 0 ? 'Sin registro de aportes y resultado' : null
  const mesVigente = r.ventanas[VENTANA_CORTE]
  const resumenMes = mesVigente
    ? `${mesCorto(CORTE)}: ${millonesConSigno(mesVigente.flujosNetos, moneda)} aportes netos · ${millonesConSigno(mesVigente.resultado, moneda)} resultado`
    : `${mesCorto(CORTE)}: ${SIN_DATO}`
  return {
    titulo: `El patrimonio en ${etiquetaMoneda(moneda)} pasó de ${millonesSimple(primero.valor, moneda)} a ${millonesSimple(ultimoPunto.valor, moneda)} MM entre ${mesCorto(primero.fecha)} y ${mesCorto(ultimoPunto.fecha)}.`,
    rotulo: `${mesCorto(primero.fecha)} a ${mesCorto(ultimoPunto.fecha)} · MM ${etiquetaMoneda(moneda)} · ${ROTULO}`,
    etiquetaAria: `Patrimonio en ${etiquetaMoneda(moneda)} por mes, con aportes netos y resultado de cada mes`,
    linea: trazo,
    area,
    ejeSuperior: millonesSimple(maximo, moneda),
    ejeInferior: millonesSimple(minimo, moneda),
    ultimo: { x: lastP.x, y: lastP.y, etiqueta: millonesSimple(ultimoPunto.valor, moneda) },
    meses: serie.map((p, i) => ({ x: puntos[i]!.x - 8, etiqueta: mesCorto(p.fecha).split(' ')[0] ?? '' })),
    barras,
    avisoBarras,
    resumenMes,
  }
}
export const GEOMETRIA_GRAFICO = G

// ───────────────────────── rentabilidad por cartera ─────────────────────────

export interface FilaRentabilidad {
  id: string
  cartera: string
  perfil: string
  pctMes: string | null
  twrMes: string
  twrMesNegativo: boolean
  twr12: string
  /** Referencia del perfil de la cartera en el mes y brecha (puntos) frente a ella. */
  referencia: string
  brecha: string
  brechaNegativa: boolean
  patrimonio: CifraMM
  /** Estado y motivo cuando la rentabilidad del mes no está calculada. */
  nota: string | null
}
export interface TablaRentabilidad {
  titulo: string
  cuenta: string
  columnaMes: string
  encabezadoPatrimonio: string
  filas: FilaRentabilidad[]
  /** Fila «Consolidado»: TWR, referencia y brecha de la firma en la moneda y su patrimonio. */
  total: { twrMes: string; twrMesNegativo: boolean; referencia: string; brecha: string; brechaNegativa: boolean; patrimonio: CifraMM } | null
  nota: string
}

const pts = (v: string | undefined): string => (v === undefined ? '—' : numero(v, 2, true))

/** TWR del cierre por cartera en la moneda elegida (preliminar), con la referencia de su perfil y la brecha. */
export function tablaRentabilidad(moneda: Moneda): TablaRentabilidad {
  const org = resumenOrg(moneda)
  const ids = org?.carterasIds ?? []
  const filas = ids.map((id) => {
    const c = cartera(id)
    const mes = rentabilidad(id, VENTANA_CORTE)
    const pctMes = twrCartera(id, VENTANA_CORTE)
    const ref = referenciaAlcance(`cartera:${id}`, moneda, VENTANA_CORTE)
    const r = resumenDe(`cartera:${id}`, moneda)
    return {
      id,
      cartera: c?.nombre ?? nombreCartera(id),
      perfil: c ? (perfilDe(c.perfilId)?.nombre ?? SIN_DATO) : SIN_DATO,
      pctMes,
      twrMes: porcentaje(pctMes, 2, true),
      twrMesNegativo: esNegativo(pctMes),
      twr12: porcentaje(twrCartera(id, '12m'), 2, true),
      referencia: ref ? porcentaje(ref.pct, 2, true) : '—',
      brecha: pts(ref?.exceso),
      brechaNegativa: esNegativo(ref?.exceso ?? null),
      patrimonio: r ? cifraMM(r.patrimonio, moneda) : { texto: '—', m: '' },
      nota: mes && mes.pct === null ? `${mes.estado}: ${mes.motivo ?? 'sin motivo'}` : null,
    }
  })
  const brechas = ids.map((id) => referenciaAlcance(`cartera:${id}`, moneda, VENTANA_CORTE)).filter((b) => b !== null)
  const sobre = brechas.filter((b) => signo(b.exceso) > 0).length
  // Orden: mejor TWR del mes primero; las que no tienen cifra, al final.
  filas.sort((a, b) => (a.pctMes === null ? 1 : b.pctMes === null ? -1 : compararDecimal(b.pctMes, a.pctMes)))
  const twrOrg = twrAlcance('organizacion', moneda, VENTANA_CORTE)
  const refOrg = referenciaAlcance('organizacion', moneda, VENTANA_CORTE)
  const mesC = mesCorto(CORTE)
  return {
    titulo: `${sobre} de ${brechas.length} carteras en ${etiquetaMoneda(moneda)} superan la referencia de su perfil en ${mesC}.`,
    cuenta: cuenta(filas.length, 'cartera', 'carteras'),
    columnaMes: `TWR ${mesC}`,
    encabezadoPatrimonio: `Patrimonio, MM ${etiquetaMoneda(moneda)}`,
    filas,
    total: org
      ? {
          twrMes: porcentaje(twrOrg, 2, true),
          twrMesNegativo: esNegativo(twrOrg),
          referencia: refOrg ? porcentaje(refOrg.pct, 2, true) : '—',
          brecha: pts(refOrg?.exceso),
          brechaNegativa: esNegativo(refOrg?.exceso ?? null),
          patrimonio: cifraMM(org.patrimonio, moneda),
        }
      : null,
    nota: `TWR preliminar · ${ROTULO}. Referencia según el perfil de cada cartera en la política de la firma; el consolidado, con la referencia combinada de las carteras en ${etiquetaMoneda(moneda)}.`,
  }
}

// ───────────────────────── composición ─────────────────────────

export interface ItemComposicion {
  etiqueta: string
  peso: string
  /** Ancho relativo de la barra (el peso persistido, sin negativos). */
  ancho: string
  pequeno: boolean
  color: string
}
export interface GrupoComposicion {
  titulo: string
  items: ItemComposicion[]
}
export interface Composicion {
  titulo: string
  rotulo: string
  grupos: GrupoComposicion[]
  nota: string
}

const RAMPA = ['var(--p-d-1)', 'var(--p-d-2)', 'var(--p-d-3)', 'var(--p-d-4)', 'var(--p-d-5)', 'var(--p-d-6)'] as const
const UMBRAL_ETIQUETA = '13'

/** Pesos persistidos del patrimonio de la moneda, por clase de activo, moneda del instrumento y custodio. */
export function composicion(moneda: Moneda): Composicion | null {
  const r = resumenOrg(moneda)
  if (!r) return null
  const armar = (titulo: string, lineas: readonly { etiqueta: string; peso: string }[]): GrupoComposicion => {
    const ordenadas = [...lineas].sort((a, b) => compararDecimal(b.peso, a.peso))
    const visibles = ordenadas.filter((l) => compararDecimal(l.peso, '0') > 0)
    return {
      titulo,
      items: visibles.map((l, i) => ({
        etiqueta: l.etiqueta,
        peso: porcentaje(l.peso, 1),
        ancho: l.peso,
        pequeno: compararDecimal(l.peso, UMBRAL_ETIQUETA) < 0,
        color: RAMPA[Math.min(i, RAMPA.length - 1)]!,
      })),
    }
  }
  const clase = armar('Por clase de activo', r.asignacion.clase)
  const monedaInstr = armar('Por moneda del instrumento', r.asignacion.moneda)
  const custodio = armar('Por custodio', r.asignacion.custodio)
  const sinBarra = [...r.asignacion.clase, ...r.asignacion.moneda, ...r.asignacion.custodio].filter((l) => compararDecimal(l.peso, '0') <= 0)
  const chicas = [clase, monedaInstr, custodio].flatMap((g) => g.items.filter((i) => i.pequeno).map((i) => `${i.etiqueta} ${i.peso}`))
  const notas = [...chicas, ...sinBarra.map((l) => `${l.etiqueta} ${porcentaje(l.peso, 1)}`)]
  const mayorClase = clase.items[0]
  const mayorCustodio = custodio.items[0]
  return {
    titulo:
      mayorClase && mayorCustodio
        ? `${mayorClase.etiqueta} pesa ${mayorClase.peso} y ${mayorCustodio.etiqueta} custodia ${mayorCustodio.peso} del patrimonio en ${etiquetaMoneda(moneda)}.`
        : `Composición del patrimonio en ${etiquetaMoneda(moneda)}`,
    rotulo: `Corte ${fecha(CORTE)}`,
    grupos: [clase, monedaInstr, custodio],
    nota: notas.length > 0 ? `Se nombran aquí por su tamaño: ${notas.join(' · ')}.` : '',
  }
}

// ───────────────────────── clientes (familias) ─────────────────────────

export interface FilaCliente {
  id: string
  nombre: string
  perfiles: string
  patrimonio: CifraMM
  peso: string
  resultado: CifraMM
  resultadoNegativo: boolean
  aportes: CifraMM
  aportesNegativo: boolean
  cierre: { texto: string; clase: ClaseChip }
}
export interface TablaClientes {
  titulo: string
  cuenta: string
  encabezadoPatrimonio: string
  encabezadoResultado: string
  encabezadoAportes: string
  filas: FilaCliente[]
  total: { patrimonio: CifraMM; peso: string; resultado: CifraMM; aportes: CifraMM } | null
  rotulo: string
}

/** Cómo va el cierre de una familia en una moneda: la peor situación de sus cuentas-día al corte. */
function cierreDeFamilia(familiaId: string, moneda: Moneda): { texto: string; clase: ClaseChip } {
  const dias = DATOS.cuentasDia.filter((c) => c.familiaId === familiaId && c.moneda === moneda)
  if (dias.length === 0) return { texto: 'Sin cartola', clase: '' }
  if (dias.some((c) => c.veredicto === 'DESCUADRA')) return { texto: 'Con diferencias', clase: 'chip-err' }
  if (dias.some((c) => c.veredicto === 'SIN_EVALUAR')) return { texto: 'Sin evaluar', clase: '' }
  if (dias.some((c) => c.preciosRetenidos.length > 0)) return { texto: 'Precio retenido', clase: 'c-stale' }
  if (dias.some((c) => c.veredicto === 'CUADRA_CON_TOQUE')) return { texto: 'Con ajuste', clase: 'c-ok' }
  return { texto: 'Conciliado', clase: 'c-ok' }
}

/** Familias con patrimonio en la moneda, de mayor a menor. Peso, aportes y resultado son los persistidos. */
export function tablaClientes(moneda: Moneda): TablaClientes {
  const org = resumenOrg(moneda)
  const filas = DATOS.familias
    .map((f) => {
      const r = resumenDe(`familia:${f.id}`, moneda)
      if (!r) return null
      const v = r.ventanas[VENTANA_CORTE]
      const perfiles = [
        ...new Set(
          DATOS.carteras
            .filter((c) => c.familiaId === f.id && c.monedaBase === moneda)
            .map((c) => perfilDe(c.perfilId)?.nombre ?? SIN_DATO),
        ),
      ].join(', ')
      const peso = org?.componentes.find((x) => x.clave === `familia:${f.id}`)?.peso ?? null
      return {
        crudo: r.patrimonio,
        fila: {
          id: f.id,
          nombre: f.nombre,
          perfiles,
          patrimonio: cifraMM(r.patrimonio, moneda),
          peso: porcentaje(peso, 1),
          resultado: v ? cifraMM(v.resultado, moneda, true) : SIN_MM,
          resultadoNegativo: esNegativo(v?.resultado ?? null),
          aportes: v ? cifraMM(v.flujosNetos, moneda, true) : SIN_MM,
          aportesNegativo: esNegativo(v?.flujosNetos ?? null),
          cierre: cierreDeFamilia(f.id, moneda),
        } satisfies FilaCliente,
      }
    })
    .filter((x): x is { crudo: string; fila: FilaCliente } => x !== null)
    .sort((a, b) => compararDecimal(b.crudo, a.crudo))
    .map((x) => x.fila)
  const v = org?.ventanas[VENTANA_CORTE]
  const primera = filas[0]
  return {
    titulo: primera
      ? `${primera.nombre} es la mayor familia en ${etiquetaMoneda(moneda)} y pesa ${primera.peso} del patrimonio.`
      : `Familias con patrimonio en ${etiquetaMoneda(moneda)}`,
    cuenta: cuenta(filas.length, 'familia', 'familias'),
    encabezadoPatrimonio: `Patrimonio, MM ${etiquetaMoneda(moneda)}`,
    encabezadoResultado: `Resultado ${mesCorto(CORTE).split(' ')[0] ?? ''}, MM`,
    encabezadoAportes: `Aportes netos ${mesCorto(CORTE).split(' ')[0] ?? ''}, MM`,
    filas,
    total: org
      ? {
          patrimonio: cifraMM(org.patrimonio, moneda),
          peso: porcentaje(org.coherencia.pesosSuman, 1),
          resultado: v ? cifraMM(v.resultado, moneda, true) : SIN_MM,
          aportes: v ? cifraMM(v.flujosNetos, moneda, true) : SIN_MM,
        }
      : null,
    rotulo: `${cuenta(filas.length, 'familia', 'familias')} · ${ROTULO}`,
  }
}

// ───────────────────────── clientes a mirar ─────────────────────────

export interface ClienteAMirar {
  familiaId: string
  nombre: string
  chips: { texto: string; clase: ClaseChip }[]
  detalle: string
}

const ABIERTO = (i: ItemCola) => i.estado !== 'resuelto' && i.estado !== 'borrador'

/** Clases que definen el riesgo de un perfil: si una cartera queda fuera del rango de su política, está fuera de perfil. */
const CLASES_PERFIL = ['renta_variable', 'renta_fija'] as const

/** Carteras de la familia con renta variable o renta fija fuera del rango de la política de su perfil. */
function fueraDePerfil(familiaId: string): string[] {
  return DATOS.carteras
    .filter((c) => c.familiaId === familiaId)
    .flatMap((c) => {
      const res = alcancePorClave(`cartera:${c.id}`)?.monedas[0]
      const desv = res ? refAlcance(`cartera:${c.id}`, res.moneda)?.desvios : undefined
      const perfil = perfilDe(c.perfilId)
      if (!res || !desv || !perfil) return []
      return CLASES_PERFIL.flatMap((k) => {
        const est = desv[k]?.estado
        const rg = rangoPolitica(perfil.id, k)
        if (!rg || (est !== 'sobre' && est !== 'bajo')) return []
        const peso = res.asignacion.clase.find((l) => l.clave === k)?.peso ?? '0'
        const limite = est === 'sobre' ? `un máximo de ${rg.max} %` : `un mínimo de ${rg.min} %`
        return [`${c.nombre}: ${ETIQUETA_CLASE[k].toLowerCase()} ${porcentaje(peso, 1)} frente a ${limite} del perfil ${perfil.nombre.toLowerCase()}`]
      })
    })
}

/** Monedas en que la familia rinde negativo en 12 meses (TWR de la familia). */
function caidaDoceMeses(familiaId: string): string[] {
  return MONEDAS.flatMap((m) => {
    const t = refAlcance(`familia:${familiaId}`, m)?.twr?.['12m']
    return t !== undefined && esNegativo(t) ? [`TWR ${porcentaje(t, 2, true)} en 12 meses en ${etiquetaMoneda(m)}`] : []
  })
}

/**
 * Familias que piden atención: una cuenta que descuadra al corte, una pregunta esperando respuesta, rentabilidad
 * negativa en 12 meses o una cartera fuera del rango de su perfil. Más motivos, primero.
 */
export function clientesAMirar(): ClienteAMirar[] {
  return DATOS.familias
    .map((f) => {
      const descuadres = DATOS.cuentasDia.filter((c) => c.familiaId === f.id && c.veredicto === 'DESCUADRA')
      const esperan = pendientesDeLaFirma().filter((i) => i.familiaId === f.id)
      const caida = caidaDoceMeses(f.id)
      const fuera = fueraDePerfil(f.id)
      const detalle = [
        ...caida,
        ...fuera,
        ...descuadres.map(
          (c) =>
            `${nombreCartera(c.carteraId)}: diferencia ${c.diferencia === null ? SIN_DATO : `${numero(c.diferencia, decimalesDe(c.moneda), true)} ${etiquetaMoneda(c.moneda)}`} frente a la cartola`,
        ),
        ...esperan.map((i) => `${i.titulo} (abierta el ${fecha(i.abiertoEn.slice(0, 10))})`),
      ]
      return {
        motivos: descuadres.length + esperan.length + caida.length + fuera.length,
        cliente: {
          familiaId: f.id,
          nombre: f.nombre,
          chips: [
            ...(caida.length > 0 ? [{ texto: 'Rentabilidad en caída', clase: 'chip-err' as const }] : []),
            ...(fuera.length > 0 ? [{ texto: 'Fuera de perfil', clase: 'c-dif' as const }] : []),
            ...(descuadres.length > 0 ? [{ texto: 'Con diferencias', clase: 'chip-err' as const }] : []),
            ...(esperan.length > 0 ? [{ texto: 'Esperan respuesta', clase: 'c-wait' as const }] : []),
          ],
          detalle: detalle.join(' · '),
        } satisfies ClienteAMirar,
      }
    })
    .filter((x) => x.motivos > 0)
    .sort((a, b) => b.motivos - a.motivos)
    .map((x) => x.cliente)
}

/** «Seis clientes a mirar.» / «Un cliente a mirar.» / «Ningún cliente a mirar.» para el titular. */
export function fraseClientesAMirar(n: number): string {
  const palabra = NUMEROS[n] ?? numero(String(n))
  return `${palabra} ${n === 1 || n === 0 ? 'cliente' : 'clientes'} a mirar.`
}

// ───────────────────────── operación ─────────────────────────

export interface FilaOperacion {
  etiqueta: string
  n: string
  punto: PuntoOperacion
}
export interface Operacion {
  titulo: string
  entregas: { etiqueta: string; valor: string; detalle: string }
  filas: FilaOperacion[]
  rotulo: string
}

const nombreRecepcion: Record<string, string> = { tarde: 'tarde', faltante: 'faltante', pendiente: 'pendiente', sin_actividad: 'sin actividad', sin_configurar: 'sin configurar' }

/** Entregas de los custodios y estado de las cuentas-día al corte. Solo conteos de filas ya clasificadas. */
export function operacion(): Operacion {
  const entregas = DATOS.entregas.filter((e) => e.periodo === VENTANA_CORTE)
  const aTiempo = entregas.filter((e) => e.recepcion === 'a_tiempo').length
  const fuera = entregas.filter((e) => e.recepcion !== 'a_tiempo')
  const detalle = fuera.length === 0 ? 'Todas llegaron a tiempo' : `Fuera de plazo: ${fuera.map((e) => `${nombreCustodio(e.custodioId)} · ${e.tipoArchivo} ${nombreRecepcion[e.recepcion] ?? e.recepcion}`).join('; ')}`
  const dias = (v: Veredicto) => DATOS.cuentasDia.filter((c) => c.veredicto === v).length
  const filas: FilaOperacion[] = [
    { etiqueta: 'Conciliadas sin ajuste', n: String(dias('CUADRA_SIN_TOQUE')), punto: 'o-ok' },
    { etiqueta: 'Conciliadas con ajuste', n: String(dias('CUADRA_CON_TOQUE')), punto: 'o-proc' },
    { etiqueta: 'Sin evaluar', n: String(dias('SIN_EVALUAR')), punto: 'o-pend' },
    { etiqueta: 'Con diferencias', n: String(dias('DESCUADRA')), punto: 'o-err' },
    { etiqueta: 'Preguntas esperando tu respuesta', n: String(pendientesDeLaFirma().length), punto: 'o-wait' },
    { etiqueta: 'Precios fuera de política', n: String(DATOS.cola.filter((i) => i.tipo === 'price_stale_over_policy' && ABIERTO(i)).length), punto: 'o-stale' },
    { etiqueta: 'Excepciones esperando aprobación', n: String(DATOS.cola.filter((i) => i.espera === 'aprobacion' && ABIERTO(i)).length), punto: '' },
  ]
  return {
    titulo: 'Operación',
    entregas: {
      etiqueta: `Cartolas de los custodios, ${mesCorto(CORTE).split(' ')[0] ?? ''}`,
      valor: `${numero(String(aTiempo))} de ${numero(String(entregas.length))} a tiempo`,
      detalle,
    },
    filas,
    rotulo: `Cuentas al ${fecha(CORTE)}`,
  }
}
