// Selectores del lado BPO (Gerencial, Conciliación, Precios, Activos, Movimientos y su barra superior).
// Solo leen (src/varenne/lectura) y dan formato: ninguna cifra se calcula aquí. Los conteos son la
// longitud de una lista ya filtrada; los importes salen del JSON como strings decimales.
// Todo es de Quillay Patrimonial y lleva su fecha de corte («dato de ejemplo»).
import { DATOS, cuenta, custodio, familia, cartera, instrumento, nombreCartera, nombreCustodio, nombreFamilia, nombrePersona, persona, precioDe } from '@/varenne/lectura'
import { fecha, fechaHora, montoConMoneda, numero } from '@/varenne/formato'
import type { CuentaDia, Entrega, ItemCola, Recepcion, TipoItem, Veredicto } from '@/varenne/tipos'
import { SIN_DATO, rotuloCorte } from './vistas'

export { SIN_DATO, rotuloCorte }

/** Sesión de ejemplo del equipo BPO: el Head (checker) y la asistente (maker). */
export const HEAD_ID = 'P-02'
export const ANALISTA_ID = 'P-01'

export const iniciales = (nombre: string): string =>
  nombre
    .split(' ')
    .map((x) => x.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()

export const hora = (iso: string | null): string => (iso === null ? SIN_DATO : iso.slice(11, 16))
export const dia = (iso: string): string => iso.slice(0, 10)

/** «01-12-2026 09:10»; sin fecha → «Sin dato». */
export const fechaHoraODato = (iso: string | null): string => (iso === null ? SIN_DATO : fechaHora(iso))

// ───────────────────────── etiquetas ─────────────────────────

export const ETIQUETA_RECEPCION: Record<Recepcion, string> = {
  a_tiempo: 'Recibido oportunamente',
  tarde: 'Recibido con retraso',
  faltante: 'No recibido',
  pendiente: 'Pendiente',
  sin_actividad: 'Sin actividad',
  sin_configurar: 'Sin configurar',
}

export const ETIQUETA_VEREDICTO: Record<Veredicto, string> = {
  CUADRA_SIN_TOQUE: 'Cuadra',
  CUADRA_CON_TOQUE: 'Cuadra con ajuste',
  DESCUADRA: 'No cuadra',
  SIN_EVALUAR: 'Sin evaluar',
  CON_RESIDUAL_ACEPTADO: 'Residual aceptado',
}

export const ETIQUETA_TIPO_ARCHIVO = { saldos: 'Saldos y posiciones', movimientos: 'Movimientos', precios: 'Precios' } as const

export const ETIQUETA_ESTADO_ITEM: Record<ItemCola['estado'], string> = {
  abierto: 'Abierto',
  investigando: 'En curso',
  esperando_aprobacion: 'Espera aprobación',
  esperando_cliente: 'Espera a la firma',
  parcialmente_resuelto: 'Parcial',
  resuelto: 'Resuelto',
  borrador: 'Borrador',
}

export const ETAPAS = ['Recepción', 'Lectura y controles', 'Equivalencias', 'Conciliación', 'Valorización', 'QA', 'Certificación'] as const

// ───────────────────────── cuentas, custodios, familias ─────────────────────────

/** «Andes Custodia •••• 1000». La referencia ya viene enmascarada en el JSON. */
export function etiquetaCuenta(cuentaId: string): string {
  const c = cuenta(cuentaId)
  return c ? `${nombreCustodio(c.custodioId)} ${c.referencia}` : SIN_DATO
}
export const referenciaCuenta = (cuentaId: string): string => cuenta(cuentaId)?.referencia ?? SIN_DATO
export const familiaDeCuenta = (cuentaId: string): string | null => cuenta(cuentaId)?.familiaId ?? null
export const nombreDeFamilia = (id: string | null) => nombreFamilia(id)

export const listaFamilias = () => DATOS.familias.map((f) => ({ id: f.id, nombre: f.nombre }))
export const listaCustodios = () => DATOS.custodios.map((c) => ({ id: c.id, nombre: c.nombre }))
export const banqueroDe = (familiaId: string): string => {
  const f = familia(familiaId)
  return f ? nombrePersona(f.banqueroId) : SIN_DATO
}
export const cantidadCarteras = (familiaId: string): number => DATOS.carteras.filter((c) => c.familiaId === familiaId).length

// ───────────────────────── cola del equipo ─────────────────────────

/** Ítems del equipo BPO que siguen abiertos (la cola del cliente y los borradores no cuentan). */
export const itemsAbiertos = (): ItemCola[] => DATOS.cola.filter((i) => i.ownerSide === 'bpo' && i.estado !== 'resuelto' && i.estado !== 'borrador')
export const itemsPorAprobar = (): ItemCola[] => itemsAbiertos().filter((i) => i.estado === 'esperando_aprobacion')
export const itemPorCodigo = (codigo: string): ItemCola | undefined => DATOS.cola.find((i) => i.codigo === codigo)

export const TIPOS_PRECIO: readonly TipoItem[] = ['price_stale_over_policy', 'quality_control_failed', 'valuation_blocked']
export const TIPOS_EQUIVALENCIA: readonly TipoItem[] = ['mapping_required', 'mapping_ambiguous']

/** Código de regla citado por el ítem (QC-nn en el texto) o, si no hay, la clase del catálogo. */
export function reglaDe(i: ItemCola): string {
  const m = /QC-\d\d/.exec(`${i.causa} ${i.titulo}`)
  return m ? m[0] : i.clase
}

/** Importe residual con signo y moneda, o «Sin dato» (nunca cero). */
export function residualTexto(i: ItemCola): string {
  if (i.residual === null) return SIN_DATO
  const n = numero(i.residual.monto, i.residual.moneda === 'CLP' ? 0 : 2, true)
  return `${n} ${i.residual.moneda}`
}

export function entregaDeItem(i: ItemCola): Entrega | undefined {
  return DATOS.entregas.find((e) => e.itemId === i.codigo) ?? (i.cuentaId === null ? undefined : DATOS.entregas.find((e) => e.cuentaId === i.cuentaId))
}

/** Objeto del ítem: instrumento, o cuenta y custodio. */
export function objetoDeItem(i: ItemCola): string {
  if (i.instrumentoId !== null) return instrumento(i.instrumentoId)?.nombre ?? SIN_DATO
  if (i.cuentaId !== null) return etiquetaCuenta(i.cuentaId)
  return nombreFamilia(i.familiaId)
}
export function fuenteDeItem(i: ItemCola): string {
  const c = i.cuentaId === null ? undefined : cuenta(i.cuentaId)
  return c ? nombreCustodio(c.custodioId) : 'Fuente de precios'
}

// ───────────────────────── cuentas-día ─────────────────────────

export const cuadra = (v: Veredicto): boolean => v === 'CUADRA_SIN_TOQUE' || v === 'CUADRA_CON_TOQUE' || v === 'CON_RESIDUAL_ACEPTADO'
export const cuentasDia = (): readonly CuentaDia[] => DATOS.cuentasDia
export const cuentasDiaDeFamilia = (familiaId: string): CuentaDia[] => DATOS.cuentasDia.filter((c) => c.familiaId === familiaId)
export const cuentasSinCuadrar = (): CuentaDia[] => DATOS.cuentasDia.filter((c) => c.veredicto === 'DESCUADRA' || c.veredicto === 'SIN_EVALUAR')

/** Conteo de cuadre al corte: la única definición que usan las pantallas BPO.
 *  «Cuadran» = cuadra sin ajuste + cuadra con ajuste (+ residual aceptado). «Por revisar» = no cuadran + sin evaluar.
 *  El estado del dato (definitivo o provisional) es otro concepto y no entra aquí. */
export interface ConteoCuadre {
  total: number
  cuadran: number
  sinAjuste: number
  conAjuste: number
  noCuadran: number
  sinEvaluar: number
  porRevisar: number
}
export function conteoCuadre(cds: readonly CuentaDia[] = DATOS.cuentasDia): ConteoCuadre {
  const de = (v: Veredicto) => cds.filter((c) => c.veredicto === v).length
  const cuadran = cds.filter((c) => cuadra(c.veredicto)).length
  const sinAjuste = de('CUADRA_SIN_TOQUE')
  return {
    total: cds.length,
    cuadran,
    sinAjuste,
    conAjuste: cuadran - sinAjuste,
    noCuadran: de('DESCUADRA'),
    sinEvaluar: de('SIN_EVALUAR'),
    porRevisar: cds.length - cuadran,
  }
}

const PESO_VEREDICTO: Record<Veredicto, number> = { DESCUADRA: 0, SIN_EVALUAR: 1, CON_RESIDUAL_ACEPTADO: 2, CUADRA_CON_TOQUE: 3, CUADRA_SIN_TOQUE: 4 }
/** Orden de prioridad: primero lo que no cuadra, luego lo que cuadra con ajuste. Orden estable. */
export const cuentasPorPrioridad = (): CuentaDia[] => [...DATOS.cuentasDia].sort((a, b) => PESO_VEREDICTO[a.veredicto] - PESO_VEREDICTO[b.veredicto])

/** Diferencia de la cuenta-día con signo y moneda; sin diferencia persistida → «Sin dato». */
export const diferenciaTexto = (c: CuentaDia): string => (c.diferencia === null ? SIN_DATO : `${numero(c.diferencia, c.moneda === 'CLP' ? 0 : 2, true)} ${c.moneda}`)
export const toleranciaTexto = (c: CuentaDia): string => `${numero(c.tolerancia, c.moneda === 'CLP' ? 0 : 2)} ${c.moneda}`

// ───────────────────────── entregas ─────────────────────────

export const entregasDeFamilia = (familiaId: string): Entrega[] => DATOS.entregas.filter((e) => familiaDeCuenta(e.cuentaId) === familiaId)
export const entregasDeCustodio = (custodioId: string): Entrega[] => DATOS.entregas.filter((e) => e.custodioId === custodioId)

export interface Franja {
  /** Tarjeta de estado: «ok» al día · «warn» con alerta · «err» bloquea. */
  c: 'ok' | 'warn' | 'err' | ''
  t: string
}

// ───────────────────────── barra superior del equipo ─────────────────────────

export interface BarraBpo {
  corte: string
  /** Cuentas que no cuadran o no se evaluaron (Mi día). */
  sinCuadrar: string
  /** Ítems que esperan la decisión del Head. */
  porAprobar: string
  head: { nombre: string; iniciales: string; funcion: string }
  analista: { nombre: string; iniciales: string; funcion: string }
  cartolas: { titulo: string; detalle: string; href: string }[]
  clientes: { titulo: string; detalle: string; href: string }[]
  archivos: { titulo: string; detalle: string; href: string }[]
  datos: { titulo: string; detalle: string; href: string; clave: string }[]
  porVencer: { titulo: string; detalle: string }[]
}

const quien = (id: string) => {
  const p = persona(id)
  const nombre = p?.nombre ?? SIN_DATO
  return { nombre, iniciales: iniciales(nombre), funcion: p?.funcion ?? SIN_DATO }
}

export function barraBpo(): BarraBpo {
  const sin = cuentasSinCuadrar()
  const porAprobar = itemsPorAprobar()
  const noRecibidas = DATOS.entregas.filter((e) => e.recepcion !== 'a_tiempo')
  const equivalencias = itemsAbiertos().filter((i) => TIPOS_EQUIVALENCIA.includes(i.tipo))
  const precio = DATOS.precios.find((p) => p.categoria === 'DESFASADO')
  return {
    corte: rotuloCorte(),
    sinCuadrar: String(sin.length),
    porAprobar: String(porAprobar.length),
    head: quien(HEAD_ID),
    analista: quien(ANALISTA_ID),
    cartolas: sin.slice(0, 3).map((c) => ({
      titulo: etiquetaCuenta(c.cuentaId),
      detalle: `${nombreFamilia(c.familiaId)} · ${ETIQUETA_VEREDICTO[c.veredicto].toLowerCase()}${c.diferencia === null ? '' : ` · ${diferenciaTexto(c)}`}`,
      href: '/bpo/conciliacion',
    })),
    clientes: DATOS.familias.slice(0, 2).map((f) => ({ titulo: f.nombre, detalle: `${cantidadCarteras(f.id)} carteras · ${cuentasDiaDeFamilia(f.id).filter((c) => !cuadra(c.veredicto)).length} sin cuadrar`, href: '/bpo/gerencial' })),
    archivos: noRecibidas.slice(0, 2).map((e) => ({
      titulo: `${ETIQUETA_TIPO_ARCHIVO[e.tipoArchivo]} · ${nombreCustodio(e.custodioId)}`,
      detalle: `${ETIQUETA_RECEPCION[e.recepcion]}${e.recibidoEn ? ` · ${fechaHora(e.recibidoEn)}` : ''}`,
      href: '/bpo/flujo',
    })),
    datos: [
      ...(precio ? [{ titulo: instrumento(precio.instrumentoId)?.nombre ?? SIN_DATO, detalle: `Precio desfasado · último ${fecha(precio.fecha)}`, href: '/bpo/precios', clave: 'precios' }] : []),
      ...equivalencias.slice(0, 1).map((i) => ({ titulo: i.titulo, detalle: `${i.causa}`, href: '/bpo/equivalencias', clave: 'equivalencias' })),
    ],
    porVencer: porAprobar.map((i) => ({ titulo: i.titulo, detalle: `${nombreFamilia(i.familiaId)} · espera tu aprobación` })),
  }
}

export { DATOS, cartera, custodio, precioDe as precioDeInstrumento, nombreCartera, nombreCustodio, nombrePersona, montoConMoneda }
