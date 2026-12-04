// Selectores del cliente para Operación, Tickets (CliValidar y CliEstado), Calidad y SLA e Insights.
// Solo cuentan y filtran filas de Quillay Patrimonial; ningún importe se calcula aquí (los textos de diferencia
// salen de diferenciaTexto, que solo da formato a la cifra persistida). Lo que falta se muestra «Sin dato».
import { DATOS, alcancePorClave, colaPara, compararDecimal, nombreCartera, nombreCustodio, nombreFamilia, perfilDe, pendientesDeLaFirma } from '@/varenne/lectura'
import { fecha, fechaHora, numero, porcentaje } from '@/varenne/formato'
import type { ItemCola } from '@/varenne/tipos'
import { CORTE, SIN_DATO } from './vistas'
import { ETAPAS, cuadra, diferenciaTexto } from './vistas-bpo'
import { totalCartolas } from './vistas-main'

const cuenta = (n: number, uno: string, varios: string) => `${numero(String(n))} ${n === 1 ? uno : varios}`

// ───────────────────────── preguntas de varenne a la firma ─────────────────────────

/** 0 = espera tu respuesta · 1 = respondida, varenne la revisa · 2 = cerrada. */
export type PasoPregunta = 0 | 1 | 2

export interface PreguntaFirma {
  codigo: string
  titulo: string
  familia: string
  tipo: string
  texto: string
  siNoResponde: string
  respuesta: string | null
  paso: PasoPregunta
  abierta: string
  abiertaEn: string
  actividad: { en: string; cuando: string; quien: string; que: string }[]
}

const pasoDe = (i: ItemCola): PasoPregunta => (i.estado === 'resuelto' ? 2 : i.espera === 'cliente' ? 0 : 1)
/** Quién, visto por la firma: «Tú» para la propia firma, «varenne» para el proceso automático, el nombre sin el rol. */
const quienVisible = (q: string): string => (q.includes('org_admin') ? 'Tú' : q === 'Proceso automático' ? 'varenne' : (q.split(' · ')[0] ?? q))
const familiaDe = (i: ItemCola) => (i.familiaId === null ? 'Todas las familias' : nombreFamilia(i.familiaId))

/** Las preguntas que la firma ve en su cola (colaPara('firma'): sin borradores ni ítems del equipo). */
export function preguntasFirma(): PreguntaFirma[] {
  return colaPara('firma').map((i) => ({
    codigo: i.codigo,
    titulo: i.titulo,
    familia: familiaDe(i),
    tipo: i.pregunta?.tipo ?? SIN_DATO,
    texto: i.pregunta?.texto ?? i.detalle,
    siNoResponde: i.pregunta?.siNoResponde ?? SIN_DATO,
    respuesta: i.pregunta?.respuesta ?? null,
    paso: pasoDe(i),
    abierta: fecha(i.abiertoEn.slice(0, 10)),
    abiertaEn: i.abiertoEn,
    actividad: i.actividad.map((a) => ({ en: a.en, cuando: fechaHora(a.en), quien: quienVisible(a.quien), que: a.que })),
  }))
}

/** Las que esperan tu respuesta: la misma cifra que el menú, la barra y Cliente Main (pendientesDeLaFirma). */
export const preguntasPendientes = (): PreguntaFirma[] => preguntasFirma().filter((p) => p.paso === 0)

export interface TicketFirma {
  id: string
  t: string
  s: string
  abierta: string
  href: string
}
/** Tickets que esperan a tu equipo, opcionalmente de una familia. */
export function ticketsHaciaLaFirma(familiaId: string | null = null): TicketFirma[] {
  return pendientesDeLaFirma()
    .filter((i) => familiaId === null || i.familiaId === familiaId)
    .map((i) => ({
      id: i.codigo,
      t: i.titulo,
      s: `${familiaDe(i)} · ${i.pregunta?.siNoResponde ?? i.detalle}`,
      abierta: fecha(i.abiertoEn.slice(0, 10)),
      href: '/cliente/clivalidar',
    }))
}

// ───────────────────────── operación del corte ─────────────────────────

export interface PasoOperacion {
  etapa: string
  cuentas: string
  detalle: string
  estado: 'done' | 'warn' | 'now'
}
export interface DiferenciaAbierta {
  familia: string
  cartera: string
  custodio: string
  texto: string
  descuadra: boolean
}
export interface ResumenOperacion {
  familias: number
  carteras: number
  custodios: number
  cuentas: number
  cuentasDia: number
  cuentasCuadran: number
  sinAjuste: number
  descuadran: number
  sinEvaluar: number
  carterasCuadran: number
  cartolas: string
  entregasTarde: number
  entregasFaltan: number
  precios: number
  preciosFueraDePolitica: number
  movimientosCorte: number
  movimientosPorConfirmar: number
  movimientosConfirmados: number
  posiciones: number
  glosasPorClasificar: number
  preguntas: number
  pasos: PasoOperacion[]
  diferencias: DiferenciaAbierta[]
  runId: string
  generado: string
  rotulo: string
}

const ABIERTO = (i: ItemCola) => i.estado !== 'resuelto' && i.estado !== 'borrador'

/** Conteos del corte (30-11-2026) para «Operación en vivo». Solo cuenta filas ya clasificadas en Quillay. */
export function resumenOperacion(): ResumenOperacion {
  const dias = DATOS.cuentasDia
  const cuadran = dias.filter((c) => cuadra(c.veredicto)).length
  const abiertas = dias.filter((c) => !cuadra(c.veredicto))
  const carterasAbiertas = new Set(abiertas.map((c) => c.carteraId)).size
  const fueraPol = DATOS.precios.filter((p) => p.categoria !== 'OK')
  const movs = DATOS.movimientos.filter((m) => m.fecha.startsWith(CORTE.slice(0, 7)))
  const glosas = DATOS.cola.filter((i) => (i.tipo === 'mapping_required' || i.tipo === 'mapping_ambiguous') && ABIERTO(i)).length
  const tarde = DATOS.entregas.filter((e) => e.recepcion === 'tarde').length
  const faltan = DATOS.entregas.filter((e) => e.recepcion === 'faltante').length
  const controlesFallan = DATOS.entregas.filter((e) => e.controles.some((c) => c.resultado === 'falla')).length
  const qa = DATOS.cola.filter((i) => i.tipo === 'quality_control_failed' && ABIERTO(i)).length
  const enEtapa = (e: string) => dias.filter((c) => c.etapa === e).length
  const categorias = ['DESFASADO', 'ARRASTRADO', 'INCOHERENTE', 'SIN_TESTIGO'].map((k) => [k, fueraPol.filter((p) => p.categoria === k).length] as const).filter(([, n]) => n > 0)
  const ETIQ: Record<string, [string, string]> = { DESFASADO: ['desfasado', 'desfasados'], ARRASTRADO: ['arrastrado', 'arrastrados'], INCOHERENTE: ['incoherente', 'incoherentes'], SIN_TESTIGO: ['sin testigo', 'sin testigo'] }
  const detalle: Record<(typeof ETAPAS)[number], string> = {
    Recepción: `${totalCartolas()} · ${cuenta(tarde, 'llegó tarde', 'llegaron tarde')} · ${cuenta(faltan, 'falta', 'faltan')}`,
    'Lectura y controles': `${cuenta(controlesFallan, 'archivo con un control que falla', 'archivos con un control que falla')}`,
    Equivalencias: `${cuenta(glosas, 'glosa por clasificar', 'glosas por clasificar')}`,
    Conciliación: `${cuadran} de ${dias.length} cuentas cuadran · ${cuenta(dias.filter((c) => c.veredicto === 'DESCUADRA').length, 'con diferencia', 'con diferencia')} · ${cuenta(dias.filter((c) => c.veredicto === 'SIN_EVALUAR').length, 'sin evaluar', 'sin evaluar')}`,
    Valorización: `${DATOS.precios.length} precios al corte · ${categorias.map(([k, n]) => cuenta(n, ETIQ[k]![0], ETIQ[k]![1])).join(', ')}`,
    QA: `${cuenta(qa, 'control de calidad por aprobar', 'controles de calidad por aprobar')}`,
    Certificación: `${cuenta(enEtapa('Certificación'), 'cuenta lista', 'cuentas listas')} · el cierre espera tu firma`,
  }
  const conProblema: Record<(typeof ETAPAS)[number], boolean> = {
    Recepción: tarde + faltan > 0,
    'Lectura y controles': controlesFallan > 0,
    Equivalencias: glosas > 0,
    Conciliación: abiertas.length > 0,
    Valorización: fueraPol.length > 0,
    QA: qa > 0,
    Certificación: false,
  }
  const pasos: PasoOperacion[] = ETAPAS.map((e) => ({
    etapa: e,
    cuentas: cuenta(enEtapa(e), 'cuenta', 'cuentas'),
    detalle: detalle[e],
    estado: e === 'Certificación' ? 'now' : conProblema[e] ? 'warn' : 'done',
  }))
  const diferencias: DiferenciaAbierta[] = abiertas
    .slice()
    .sort((a, b) => (a.veredicto === b.veredicto ? 0 : a.veredicto === 'DESCUADRA' ? -1 : 1))
    .map((c) => ({
      familia: nombreFamilia(c.familiaId),
      cartera: nombreCartera(c.carteraId),
      custodio: nombreCustodio(c.custodioId),
      texto: c.veredicto === 'DESCUADRA' ? `Diferencia de ${diferenciaTexto(c)}` : `Sin evaluar · etapa ${c.etapa.toLowerCase()}${c.diferencia === null ? '' : ` · diferencia provisional ${diferenciaTexto(c)}`}`,
      descuadra: c.veredicto === 'DESCUADRA',
    }))
  return {
    familias: DATOS.familias.length,
    carteras: DATOS.carteras.length,
    custodios: DATOS.custodios.length,
    cuentas: DATOS.cuentas.length,
    cuentasDia: dias.length,
    cuentasCuadran: cuadran,
    sinAjuste: dias.filter((c) => c.veredicto === 'CUADRA_SIN_TOQUE').length,
    descuadran: dias.filter((c) => c.veredicto === 'DESCUADRA').length,
    sinEvaluar: dias.filter((c) => c.veredicto === 'SIN_EVALUAR').length,
    carterasCuadran: DATOS.carteras.length - carterasAbiertas,
    cartolas: totalCartolas(),
    entregasTarde: tarde,
    entregasFaltan: faltan,
    precios: DATOS.precios.length,
    preciosFueraDePolitica: fueraPol.length,
    movimientosCorte: movs.length,
    movimientosPorConfirmar: movs.filter((m) => m.estado !== 'confirmado').length,
    movimientosConfirmados: movs.filter((m) => m.estado === 'confirmado').length,
    posiciones: DATOS.posiciones.length,
    glosasPorClasificar: glosas,
    preguntas: pendientesDeLaFirma().length,
    pasos,
    diferencias,
    runId: DATOS.snapshot.runId,
    generado: fechaHora(DATOS.snapshot.generadoEn),
    rotulo: `Corte ${fecha(CORTE)} · dato de ejemplo`,
  }
}

// ───────────────────────── caja sobre el objetivo del perfil ─────────────────────────

export interface CajaSobreObjetivo {
  carteraId: string
  peso: string
  objetivo: string
}
/**
 * Carteras cuya caja pesa más que el objetivo de caja de su perfil (comparación de strings decimales, sin
 * float). Ordenadas de mayor a menor peso de caja. Es lo mismo que mira el Mapa de política de Carteras.
 */
export function carterasCajaSobreObjetivo(): CajaSobreObjetivo[] {
  return DATOS.carteras
    .flatMap((c) => {
      const peso = alcancePorClave(`cartera:${c.id}`)?.monedas[0]?.asignacion.clase.find((l) => l.clave === 'caja')?.peso ?? null
      const objetivo = perfilDe(c.perfilId)?.objetivo.caja ?? null
      return peso !== null && objetivo !== null && compararDecimal(peso, objetivo) > 0 ? [{ carteraId: c.id, peso, objetivo }] : []
    })
    .sort((a, b) => compararDecimal(b.peso, a.peso))
}

export const textoCaja = (x: CajaSobreObjetivo): string => `caja ${porcentaje(x.peso, 1)} · objetivo ${porcentaje(x.objetivo, 0)}`
