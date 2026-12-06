// Contexto de lectura de UNA firma para las pantallas BPO multi-cliente (Monitor, Conciliación…).
// Las pantallas BPO no leen la firma activa (lectura.ts) sino cualquiera de las 4: este módulo arma, por firma, los
// mismos ayudantes que src/datos/vistas-bpo.ts, src/datos/operacion.ts, src/datos/ventanas.ts y src/datos/linaje.ts
// pero sobre datosDe(firmaId) y los extras de esa firma. Solo busca, filtra y da formato: no suma importes.
//
//   ctxBpo('ORG-EJ-02')        contexto de una firma (en caché)
//   ctxsBpo(['ORG-EJ-01', …])  varios, en el orden del catálogo
//   ctxDeClave('ORG-EJ-02/F01') el contexto de una clave global
import { decimalesDe, etiquetaMoneda, fecha, fechaHora, numero } from '@/varenne/formato'
import type { Cartera, CuentaDia, Cuenta, Custodio, DatosApex, Entrega, Familia, Instrumento, ItemCola, Persona, PrecioAlCorte, Veredicto } from '@/varenne/tipos'
import type { CajaCuentaDia, ItemOperacion, Propuesta } from './operacion'
import type { Ventana } from './ventanas'
import type { ExtraInstrumento } from './precios-extra'
import { FIRMAS, claveGlobal, datosDe, extraDe, leerClaveGlobal, precargarExtras, type FirmaCatalogo } from './firmas'
import { conteoCuadre, cuadra, type ConteoCuadre } from './vistas-bpo'
import type { AsignacionCola, DecisionCola } from '@/comp/sesion'

const EXTRAS = ['operacion', 'ventanas', 'linaje', 'precios-extra'] as const
await Promise.all(FIRMAS.map((f) => precargarExtras(f.id, EXTRAS)))

interface OperacionJson {
  liberacion: { hasta: string }
  cuentasDia: Record<string, CajaCuentaDia>
  items: Record<string, ItemOperacion>
  movimientos: Record<string, { liquidacion: string }>
  duracionControles: Record<string, string>
  formatoArchivo: Record<string, string>
}
interface VentanasJson {
  rotulo: string
  dia: string
  fechaEntrega: string
  custodios: Ventana[]
}
interface LinajeJson {
  archivos: Record<string, { artefacto: string }>
}
interface PreciosExtraJson {
  dias: string[]
  instrumentos: Record<string, ExtraInstrumento>
}

const PESO_VEREDICTO: Record<Veredicto, number> = { DESCUADRA: 0, SIN_EVALUAR: 1, CON_RESIDUAL_ACEPTADO: 2, CUADRA_CON_TOQUE: 3, CUADRA_SIN_TOQUE: 4 }
const VEREDICTO_OK = new Set<string>(['CUADRA_SIN_TOQUE', 'CUADRA_CON_TOQUE', 'CON_RESIDUAL_ACEPTADO'])
const NADA = '—'

const montoCd = (valor: string, moneda: string, signo = false): string => `${numero(valor, decimalesDe(moneda), signo)} ${etiquetaMoneda(moneda)}`

function crear(firmaId: string) {
  const d: DatosApex = datosDe(firmaId)
  const firma = FIRMAS.find((f) => f.id === firmaId) as FirmaCatalogo
  const OP = extraDe<OperacionJson>(firmaId, 'operacion')
  const VEN = extraDe<VentanasJson>(firmaId, 'ventanas')
  const LIN = extraDe<LinajeJson>(firmaId, 'linaje')
  const PX = extraDe<PreciosExtraJson>(firmaId, 'precios-extra')
  const porId = <T extends { id: string }>(xs: readonly T[]) => new Map(xs.map((x) => [x.id, x]))
  const CUENTAS = porId<Cuenta>(d.cuentas)
  const CARTERAS = porId<Cartera>(d.carteras)
  const FAMILIAS = porId<Familia>(d.familias)
  const CUSTODIOS = porId<Custodio>(d.custodios)
  const PERSONAS = porId<Persona>(d.personas)
  const INSTR = porId<Instrumento>(d.instrumentos)
  const PRECIOS = new Map<string, PrecioAlCorte>(d.precios.map((p) => [p.instrumentoId, p]))
  const CAJAS = OP.cuentasDia
  const ITEMS = OP.items

  const nombreFamilia = (id: string | null) => (id === null ? NADA : (FAMILIAS.get(id)?.nombre ?? id))
  const nombreCartera = (id: string | null) => (id === null ? NADA : (CARTERAS.get(id)?.nombre ?? id))
  const nombreCustodio = (id: string) => CUSTODIOS.get(id)?.nombre ?? id
  const nombrePersona = (id: string | null) => (id === null ? 'Sin asignar' : (PERSONAS.get(id)?.nombre ?? 'Sin asignar'))
  const referenciaCuenta = (cuentaId: string) => CUENTAS.get(cuentaId)?.referencia ?? NADA
  const etiquetaCuenta = (cuentaId: string) => {
    const c = CUENTAS.get(cuentaId)
    return c ? `${nombreCustodio(c.custodioId)} ${c.referencia}` : NADA
  }
  const familiaDeCuenta = (cuentaId: string) => CUENTAS.get(cuentaId)?.familiaId ?? null
  const itemsAbiertos = (): ItemCola[] => d.cola.filter((i) => i.ownerSide === 'bpo' && i.estado !== 'resuelto' && i.estado !== 'borrador')
  const itemPorCodigo = (codigo: string) => d.cola.find((i) => i.codigo === codigo)
  const diferenciaCuentaDia = (cd: CuentaDia) => montoCd(cd.diferencia ?? CAJAS[cd.id]?.diferencia ?? '0', cd.moneda, true)
  const historialCuentaDia = (cd: CuentaDia): { corte: string; veredicto: Veredicto }[] => {
    const h = CAJAS[cd.id]?.historial ?? []
    const cortes = d.firma.cierres.slice(1, 1 + h.length).reverse()
    return h.map((v, k) => ({ corte: cortes[k] ?? '', veredicto: v as Veredicto }))
  }
  const propuestaDe = (i: ItemCola): Propuesta | null => i.propuesta ?? ITEMS[i.codigo]?.propuesta ?? null

  return {
    firmaId,
    firma,
    d,
    clave: (id: string) => claveGlobal(firmaId, id),
    corte: d.firma.corte,
    // ── búsquedas y nombres
    cuenta: (id: string) => CUENTAS.get(id),
    cartera: (id: string) => CARTERAS.get(id),
    familia: (id: string) => FAMILIAS.get(id),
    instrumento: (id: string) => INSTR.get(id),
    precioDe: (instrumentoId: string) => PRECIOS.get(instrumentoId),
    nombreFamilia,
    nombreCartera,
    nombreCustodio,
    nombrePersona,
    referenciaCuenta,
    etiquetaCuenta,
    familiaDeCuenta,
    listaFamilias: () => d.familias.map((f) => ({ id: f.id, nombre: f.nombre })),
    listaCustodios: () => d.custodios.map((c) => ({ id: c.id, nombre: c.nombre })),
    banqueroDe: (familiaId: string) => {
      const f = FAMILIAS.get(familiaId)
      return f ? nombrePersona(f.banqueroId) : NADA
    },
    cantidadCarteras: (familiaId: string) => d.carteras.filter((c) => c.familiaId === familiaId).length,
    // ── cola
    itemsAbiertos,
    itemsPorAprobar: () => itemsAbiertos().filter((i) => i.estado === 'esperando_aprobacion'),
    itemPorCodigo,
    entregaDeItem: (i: ItemCola): Entrega | undefined => d.entregas.find((e) => e.itemId === i.codigo) ?? (i.cuentaId === null ? undefined : d.entregas.find((e) => e.cuentaId === i.cuentaId)),
    objetoDeItem: (i: ItemCola) => (i.instrumentoId !== null ? (INSTR.get(i.instrumentoId)?.nombre ?? i.instrumentoId) : i.cuentaId !== null ? etiquetaCuenta(i.cuentaId) : nombreFamilia(i.familiaId)),
    fuenteDeItem: (i: ItemCola) => {
      const c = i.cuentaId === null ? undefined : CUENTAS.get(i.cuentaId)
      return c ? nombreCustodio(c.custodioId) : 'Fuente de precios'
    },
    residualTexto: (i: ItemCola) => (i.residual === null ? 'No aplica' : `${numero(i.residual.monto, i.residual.moneda === 'CLP' ? 0 : 2, true)} ${i.residual.moneda}`),
    propuestaDe,
    textoPropuesta: (i: ItemCola) => {
      const p = propuestaDe(i)
      return p ? `${p.texto} (certeza ${p.certeza})` : 'Sin propuesta: el caso se resuelve a mano.'
    },
    venceItem: (i: ItemCola) => {
      const v = ITEMS[i.codigo]?.vence
      return v ? fechaHora(v) : fechaHora(i.abiertoEn)
    },
    importeItem: (i: ItemCola) => {
      const m = i.residual ?? ITEMS[i.codigo]?.importe ?? null
      return m ? montoCd(m.monto, m.moneda, true) : 'No aplica'
    },
    // ── cuentas-día
    cuentasPorPrioridad: (): CuentaDia[] => [...d.cuentasDia].sort((a, b) => PESO_VEREDICTO[a.veredicto] - PESO_VEREDICTO[b.veredicto]),
    conteoCuadre: (cds: readonly CuentaDia[] = d.cuentasDia): ConteoCuadre => conteoCuadre(cds),
    entregasDeFamilia: (familiaId: string) => d.entregas.filter((e) => familiaDeCuenta(e.cuentaId) === familiaId),
    cajaDe: (cdId: string): CajaCuentaDia | undefined => CAJAS[cdId],
    diferenciaTexto: (c: CuentaDia) => (c.diferencia === null ? 'Sin diferencia calculada' : `${numero(c.diferencia, c.moneda === 'CLP' ? 0 : 2, true)} ${c.moneda}`),
    toleranciaTexto: (c: CuentaDia) => `${numero(c.tolerancia, c.moneda === 'CLP' ? 0 : 2)} ${c.moneda}`,
    diferenciaCuentaDia,
    diferenciaConEstado: (cd: CuentaDia) => `${diferenciaCuentaDia(cd)}${CAJAS[cd.id]?.preliminar ? ' (preliminar)' : ''}`,
    saldoCartolaTexto: (cd: CuentaDia) => montoCd(CAJAS[cd.id]?.saldoCartola ?? '0', cd.moneda),
    saldoLibroTexto: (cd: CuentaDia) => montoCd(CAJAS[cd.id]?.saldoLibro ?? '0', cd.moneda),
    sinExplicarTexto: (cd: CuentaDia) => montoCd(CAJAS[cd.id]?.sinExplicar ?? '0', cd.moneda, true),
    responsableCuentaDia: (cd: CuentaDia) => nombrePersona(CAJAS[cd.id]?.responsable ?? null),
    horaCuentaDia: (cd: CuentaDia) => {
      const c = CAJAS[cd.id]
      if (!c) return NADA
      return c.liberadaA ? `liberada ${c.liberadaA}` : `vence ${c.vence ?? OP.liberacion.hasta}`
    },
    causaAjuste: (cd: CuentaDia) => CAJAS[cd.id]?.ajuste?.causa ?? null,
    historialCuentaDia,
    seRepite: (cd: CuentaDia) => {
      const h = historialCuentaDia(cd)
      const malos = h.filter((x) => !VEREDICTO_OK.has(x.veredicto))
      if (malos.length === 0) return `No se repitió en los últimos ${h.length} cierres`
      return `Sí · ${malos.length} de los últimos ${h.length} cierres (${malos.map((x) => fecha(x.corte)).join(', ')})`
    },
    cuadra,
    // ── movimientos, ingesta, ventanas, linaje, precios
    liquidacionDe: (id: string, fechaOperacion: string) => OP.movimientos[id]?.liquidacion ?? fechaOperacion,
    duracionPaso: (paso: string) => OP.duracionControles[paso] ?? '1 s',
    formatoArchivoDe: (custodioId: string) => OP.formatoArchivo[custodioId] ?? 'CSV',
    ventanaDe: (custodioId: string) => VEN.custodios.find((v) => v.custodioId === custodioId),
    textoVentana: (custodioId: string) => {
      const v = VEN.custodios.find((x) => x.custodioId === custodioId)
      return v ? `${v.canal} · ${v.desde} a ${v.hasta} · corte ${v.corte}` : 'sin ventana pactada'
    },
    rotuloVentanas: VEN.rotulo,
    diaVentana: VEN.dia,
    fechaEntrega: VEN.fechaEntrega,
    artefactoDe: (entregaId: string) => LIN.archivos[entregaId]?.artefacto,
    extraPrecio: (instrumentoId: string) => PX.instrumentos[instrumentoId],
    diasPrecio: PX.dias,
  }
}

export type CtxBpo = ReturnType<typeof crear>

/** Cambios de la sesión sobre la cola (claves globales firma/código y firma/familia). */
export interface SesionCola {
  decisiones?: Readonly<Record<string, DecisionCola>>
  asignaciones?: Readonly<Record<string, AsignacionCola>>
  /** Familia reasignada a una persona del equipo: sus ítems sin asignación propia pasan a esa persona. */
  familias?: Readonly<Record<string, { personaId: string; en: number }>>
}

/**
 * La cola de la firma con los cambios de la sesión encima (los datos de origen no se tocan):
 * aprobada → resuelto; devuelta → «investigando» con la instrucción en la actividad; tomada o reasignada → nuevo
 * responsable. La actividad suma la línea de la sesión con su hora real.
 */
export function colaConSesion(x: CtxBpo, s: SesionCola = {}): ItemCola[] {
  return x.d.cola.map((i) => {
    const k = x.clave(i.codigo)
    const dec = s.decisiones?.[k]
    const asig = s.asignaciones?.[k]
    const fam = i.familiaId === null ? undefined : s.familias?.[x.clave(i.familiaId)]
    if (!dec && !asig && !fam) return i
    const act = [...i.actividad]
    let estado = i.estado
    let asignadoA = i.asignadoA
    if (fam && i.ownerSide === 'bpo') {
      asignadoA = fam.personaId
      act.push({ en: new Date(fam.en).toISOString(), quien: x.nombrePersona(HEAD), que: `Cartera reasignada a ${x.nombrePersona(fam.personaId)}` })
    }
    if (asig) {
      asignadoA = asig.personaId
      act.push({ en: new Date(asig.en).toISOString(), quien: x.nombrePersona(asig.porId), que: asig.personaId === asig.porId ? 'Tomó el caso' : `Reasignó el caso a ${x.nombrePersona(asig.personaId)}` })
    }
    if (dec) {
      estado = dec.estado === 'Aprobada' ? 'resuelto' : 'investigando'
      act.push({ en: new Date(dec.en).toISOString(), quien: x.nombrePersona(dec.personaId), que: dec.estado === 'Aprobada' ? 'Aprobó la propuesta' : `Devolvió con instrucción: ${dec.instruccion ?? ''}` })
    }
    return { ...i, estado, asignadoA, actividad: act }
  })
}
const HEAD = 'P-02'

const CACHE = new Map<string, CtxBpo>()
export function ctxBpo(firmaId: string): CtxBpo {
  let c = CACHE.get(firmaId)
  if (!c) {
    c = crear(firmaId)
    CACHE.set(firmaId, c)
  }
  return c
}
/** Contextos de las firmas pedidas, en el orden del catálogo. */
export const ctxsBpo = (ids: readonly string[]): CtxBpo[] => FIRMAS.filter((f) => ids.includes(f.id)).map((f) => ctxBpo(f.id))
/** Contexto e id local de una clave global («ORG-EJ-02/CD-…»). */
export function ctxDeClave(clave: string): { ctx: CtxBpo; id: string } | null {
  const k = leerClaveGlobal(clave)
  return k ? { ctx: ctxBpo(k.firmaId), id: k.id } : null
}
