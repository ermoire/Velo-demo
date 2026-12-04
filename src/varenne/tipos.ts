// Origen: ermoire/varenne@d56202d app/piloto/_datos/tipos.ts
/**
 * Modelo del conjunto de ejemplo del piloto Apex (AUTH-2026-12-03-PILOTO-APEX, BUILD_SYNTHETIC).
 *
 * Una sola firma ficticia sobre la jerarquía del SDD: organización › familia › cartera
 * (`domain.portfolio`) › cuenta (`domain.account`). Todo importe, cantidad, precio, peso y
 * rentabilidad es un **string decimal** calculado una sola vez por
 * `scripts/demo-apex/generar-datos.ts` con Decimal (regla 4). Las pantallas solo leen, filtran,
 * ordenan y formatean: no suman, no ponderan, no convierten (§3.10 de la v3, §4.6 de la cliente v2).
 *
 * Nada de esto es un resultado del piloto (regla 23): es una prueba con datos sintéticos.
 */

/** Moneda base de una cartera. UF no es moneda base (D-56). */
export type MonedaBase = 'CLP' | 'USD'
/** Moneda del instrumento. `CLF` es la UF (ISO 4217). */
export type MonedaInstrumento = 'CLP' | 'USD' | 'CLF'

/** Las siete raíces canónicas (D-51). Siempre se muestran las siete. */
export type ClaseRaiz = 'renta_fija' | 'renta_variable' | 'alternativos' | 'caja' | 'multiactivo' | 'derivados' | 'otros'
export const CLASES_RAIZ: readonly ClaseRaiz[] = ['renta_fija', 'renta_variable', 'alternativos', 'caja', 'multiactivo', 'derivados', 'otros']

/** Categoría de precio de PRE-16 (CAP-POL-ING-01). Solo `OK` avanza; el resto queda retenido. */
export type CategoriaPrecio = 'SIN_PRECIO' | 'INCOHERENTE' | 'DESFASADO' | 'ARRASTRADO' | 'SIN_TESTIGO' | 'OK'
export const CATEGORIAS_PRECIO: readonly CategoriaPrecio[] = ['SIN_PRECIO', 'INCOHERENTE', 'DESFASADO', 'ARRASTRADO', 'SIN_TESTIGO', 'OK']

/** Estado del dato (regla 10). */
export type EstadoDato = 'provisional' | 'reconciled' | 'approved' | 'published'

/** Ventanas de período. Los meses son cierres; el resto se arma desde esos cierres (D-58). */
export type Ventana = string // 'AAAA-MM' | 'ytd' | '12m' | 'inicio'

export interface Persona {
  id: string
  nombre: string
  /** Rol de la base (`tenancy.role`) y función operativa, en palabras. */
  rol: 'bpo_operator' | 'org_admin' | 'family_viewer'
  funcion: string
}

export interface Firma {
  id: string
  nombre: string
  /** Etiqueta de `perimeter_term` (D-50): cómo llama la firma a su familia. */
  perimetro: { singular: string; plural: string }
  pais: string
  /** Cierre vigente del ejemplo. */
  corte: string
  periodo: string
  /** Cierres disponibles, del más reciente al más antiguo. */
  cierres: readonly string[]
}

export interface Custodio {
  id: string
  nombre: string
  /** Calendario y hora de corte declarados en el contrato de la fuente; sin declarar, null (regla 25). */
  calendario: string | null
  baseCaja: string | null
  tieneTotales: boolean
}

export interface Familia {
  id: string
  nombre: string
  banqueroId: string
}

export interface Perfil {
  id: string
  nombre: string
  /** Pesos objetivo por clase raíz, en %. Dato de ejemplo (domain.mandate_model no aplicado). */
  objetivo: Readonly<Record<ClaseRaiz, string>>
  referenciaId: string
}

export interface Referencia {
  id: string
  nombre: string
  composicion: string
}

export interface Cartera {
  id: string
  /** Código público copiable (`PRT-`, R-CC-24-10). */
  codigo: string
  familiaId: string
  nombre: string
  monedaBase: MonedaBase
  perfilId: string
  /** Apertura verificable: primer cierre con snapshot de apertura (regla 27). */
  apertura: string
  cuentaIds: readonly string[]
}

export interface Cuenta {
  id: string
  carteraId: string
  familiaId: string
  custodioId: string
  moneda: MonedaBase
  /** Referencia del custodio enmascarada (ADR-036). */
  referencia: string
}

export interface Preparacion {
  identidad: 'Disponible' | 'Falta' | 'En conflicto'
  terminos: 'Disponible' | 'Falta' | 'Preliminar' | 'No aplica'
  flujos: 'Disponible' | 'No evaluado' | 'No soportado' | 'No aplica'
  publicar: 'Disponible' | 'Falta' | 'No evaluado'
}

export interface Instrumento {
  id: string
  nombre: string
  isin: string | null
  nemotecnico: string | null
  clase: ClaseRaiz
  subclase: string
  tipo: 'accion' | 'bono' | 'deposito' | 'fondo_mutuo' | 'fondo_inversion' | 'etf' | 'caja' | 'derivado' | 'nota' | 'otro'
  moneda: MonedaInstrumento
  emisor: string | null
  mercado: string
  /** Decimales con que se expresa la cantidad. */
  decimalesCantidad: number
  preparacion: Preparacion
  /** Fondo: ficha CMF (CAP-MD-SRC-CMF-FND-01) o fondo privado (CAP-ALT-CAP-01). */
  fondo: FichaFondo | null
}

export interface FichaFondo {
  tipo: 'mutuo' | 'inversion_publico' | 'privado'
  administradora: string
  serie: string
  /** Patrimonio del fondo y partícipes, en la moneda del fondo. Dato de ejemplo. */
  patrimonio: string | null
  participes: number | null
  /** Fondo privado: compromiso, llamado, distribuido y NAV, en la moneda del fondo. */
  compromiso: string | null
  llamado: string | null
  distribuido: string | null
  nav: string | null
}

/** Resolución del precio de un instrumento a la fecha de corte (PRE-16). */
export interface PrecioAlCorte {
  instrumentoId: string
  precio: string
  moneda: MonedaInstrumento
  /** `price_date` del precio usado. */
  fecha: string
  fuente: string
  categoria: CategoriaPrecio
  /** Edad en días hábiles del calendario del mercado del instrumento. */
  edad: number
  /** Política de la clase: máximo y arrastre, con su versión (POL-05). */
  politica: { maxEdad: number; arrastre: number; tolerancia: string; version: string }
  fuentesCorroboran: number
  /** Ajuste propuesto pendiente de aprobación, si hay. */
  ajuste: AjustePrecio | null
  /** Variación de precio del mes, en %, calculada por el motor. */
  variacionMesPct: string | null
}

export interface AjustePrecio {
  tipo: 'Corrección' | 'Precio faltante' | 'Reversión al recibido'
  precioPropuesto: string
  motivo: string
  evidencia: string
  propuestoPor: string
  propuestoEn: string
  estado: 'Por aprobar'
}

export interface PuntoSerie {
  fecha: string
  valor: string
}

export interface TipoCambio {
  /** `fx_rate_id` citado por toda conversión. */
  id: string
  par: 'USD/CLP' | 'UF/CLP'
  fecha: string
  valor: string
  fuente: string
}

export interface Posicion {
  id: string
  carteraId: string
  cuentaId: string
  custodioId: string
  instrumentoId: string
  clase: ClaseRaiz
  monedaInstrumento: MonedaInstrumento
  monedaBase: MonedaBase
  cantidad: string
  /** Precio en la moneda del instrumento. */
  precio: string
  fechaPrecio: string
  categoriaPrecio: CategoriaPrecio
  /** `fx_rate_id` de la conversión a la moneda base, o null si no hubo conversión. */
  fxRateId: string | null
  /** Valor de mercado en la moneda base de la cartera. */
  valor: string
  costo: string
  /** Costo medio en la moneda del instrumento. */
  costoMedio: string
  noRealizado: string
  /** null cuando el costo es cero (derivado sin prima): «Sin dato», nunca un porcentaje inventado. */
  noRealizadoPct: string | null
  dividendosPeriodo: string
  /** Variación de precio del mes (motor), %. */
  variacionPrecioPct: string | null
  /** Peso dentro de la cartera, % con 1 decimal (resto mayor). */
  peso: string
  /** Valor por cierre (últimos 12), para la vista «Por mes». */
  porMes: readonly { fecha: string; cantidad: string; valor: string; variacionPrecioPct: string | null }[]
}

export interface LineaAsignacion {
  clave: string
  etiqueta: string
  valor: string
  peso: string
  /** Hijos del acordeón: posiciones (clase, moneda) o cuentas (custodio). */
  hijos: readonly { id: string; etiqueta: string; valor: string; peso: string; variacionPrecioPct: string | null }[]
}

export interface PuenteLinea {
  clave: 'inicial' | 'aportes' | 'retiros' | 'gastos' | 'ingresos' | 'valorizacion' | 'cambiario' | 'pendiente' | 'final'
  etiqueta: string
  /** null = el cierre no trae la línea: «Sin dato» con su motivo. */
  monto: string | null
  motivo: string | null
}

export interface Rentabilidad {
  carteraId: string
  ventana: Ventana
  /** Rótulo de la ventana; si empieza antes de la apertura, «Desde el inicio ({fecha})». */
  rotulo: string
  desde: string
  hasta: string
  /** TWR en % con 2 decimales, o null con su estado. */
  pct: string | null
  /** TWR exacta (fracción, 8 decimales), para la prueba de encadenamiento. */
  fraccion: string | null
  estado: 'Preliminar' | 'Pendiente de calcular'
  motivo: string | null
  /** Subperíodos mensuales encadenados (fracción con 8 decimales). */
  subperiodos: readonly string[]
}

export interface ResumenMoneda {
  moneda: MonedaBase
  patrimonio: string
  carteras: number
  carterasIds: readonly string[]
  posiciones: number
  costo: string
  noRealizado: string
  dividendosPeriodo: string
  asignacion: {
    clase: readonly LineaAsignacion[]
    moneda: readonly LineaAsignacion[]
    custodio: readonly LineaAsignacion[]
  }
  /** Subtotales por custodio (CART-01 R9): los mismos en Posiciones y Cartola 360. */
  porCustodio: readonly { custodioId: string; valor: string; posiciones: number }[]
  /** Peso de cada posición dentro del alcance y la moneda. */
  pesoPosicion: Readonly<Record<string, string>>
  /** Por ventana: flujos netos, resultado y puente. */
  ventanas: Readonly<Record<Ventana, { flujosNetos: string; resultado: string; puente: readonly PuenteLinea[]; cuadra: boolean }>>
  /** Barras al 100 % por cierre (últimos 12), con las 7 raíces. */
  evolucion: readonly { fecha: string; pesos: Readonly<Record<ClaseRaiz, string>>; patrimonio: string; carteras: number; parcial: boolean }[]
  /** Serie mensual del patrimonio (últimos 12 cierres). */
  serie: readonly PuntoSerie[]
  /** Control de coherencia (CART-01 R10): suma de líneas frente a patrimonio valorizado. */
  coherencia: { sumaLineas: string; patrimonio: string; diferencia: string; pesosSuman: string }
  concentracion: { mayorInstrumento: { id: string; peso: string } | null; posicionesListadas: number }
  /** Hijos del alcance en esta moneda (familias u carteras) con su patrimonio y peso persistidos. */
  componentes: readonly { clave: string; patrimonio: string; peso: string }[]
}

export interface Alcance {
  clave: string // 'organizacion' | 'familia:F01' | 'cartera:C01'
  tipo: 'organizacion' | 'familia' | 'cartera'
  id: string | null
  nombre: string
  padre: string | null
  hijos: readonly string[]
  monedas: readonly ResumenMoneda[]
}

export interface SerieCartera {
  carteraId: string
  meses: readonly { fecha: string; valor: string; flujoNeto: string; ingresos: string; gastos: string; fraccion: string | null; pct: string | null }[]
}

export type TipoMovimiento = 'aporte' | 'retiro' | 'dividendo' | 'cupon' | 'comision' | 'compra' | 'venta' | 'sin_clasificar'
export type EstadoMovimiento = 'confirmado' | 'pendiente_confirmar' | 'sin_clasificar' | 'diferencia_revision' | 'en_proceso'

export interface Movimiento {
  id: string
  /** `business_date`. */
  fecha: string
  /** `effective_at` de la liquidación, si aplica. */
  liquidacion: string | null
  carteraId: string
  cuentaId: string
  familiaId: string
  custodioId: string
  tipo: TipoMovimiento
  glosaOrigen: string
  instrumentoId: string | null
  cantidad: string | null
  monto: string
  moneda: MonedaBase
  estado: EstadoMovimiento
  excluirNav: boolean
  fuenteInterna: boolean
  categoria: 'Flujo externo' | 'Ingreso' | 'Gasto' | 'Inversión' | 'Sin categoría'
  /** Ítem de la cola asociado. */
  itemId: string | null
}

export interface FlujoCaja {
  carteraId: string
  mes: string
  aportes: string
  retiros: string
  ingresos: string
  gastos: string
  sinClasificar: string
  /** Saldo de caja al cierre, leído del cierre. */
  cajaCierre: string
  moneda: MonedaBase
}

export type TipoItem =
  | 'reconciliation_break'
  | 'quality_control_failed'
  | 'mapping_required'
  | 'mapping_ambiguous'
  | 'price_stale_over_policy'
  | 'file_missing'
  | 'valuation_blocked'
  | 'client_question'
  | 'client_data_request'

export type EstadoItem = 'abierto' | 'investigando' | 'esperando_aprobacion' | 'esperando_cliente' | 'parcialmente_resuelto' | 'resuelto' | 'borrador'

export interface ItemCola {
  codigo: string
  tipo: TipoItem
  /** Clase y causa (catálogo §7.1). */
  clase: string
  causa: string
  ownerSide: 'bpo' | 'cliente'
  estado: EstadoItem
  /** Espera explícita, si la hay. */
  espera: 'aprobacion' | 'cliente' | 'archivo' | null
  asignadoA: string | null
  propuestoPor: string | null
  titulo: string
  detalle: string
  familiaId: string | null
  carteraId: string | null
  cuentaId: string | null
  instrumentoId: string | null
  /** Cuenta-día afectada. */
  cuentaDia: string | null
  abiertoEn: string
  /** Residual con moneda y fecha; nunca cero (D-41). */
  residual: { monto: string; moneda: MonedaBase; fecha: string } | null
  /** Pregunta a la firma: tipo de pregunta y qué pasa si no responde. */
  pregunta: { tipo: 'Confirmar' | 'Aclarar' | 'Revisar' | 'Aviso'; texto: string; siNoResponde: string; respuesta: string | null } | null
  /** Propuesta de varenne en banda de certeza (D-24); nunca porcentaje. */
  propuesta: { texto: string; certeza: 'alta' | 'media' | 'baja' | 'sin calibrar' } | null
  actividad: readonly { en: string; quien: string; que: string }[]
}

export type Recepcion = 'a_tiempo' | 'tarde' | 'faltante' | 'pendiente' | 'sin_actividad' | 'sin_configurar'
export type ResultadoControl = 'pasa' | 'falla' | 'no_aplica' | 'pendiente_datos' | 'sin_configurar'

export interface Entrega {
  id: string
  custodioId: string
  cuentaId: string
  periodo: string
  tipoArchivo: 'saldos' | 'movimientos' | 'precios'
  recepcion: Recepcion
  /** `received_at`, si llegó. */
  recibidoEn: string | null
  archivo: { nombre: string; sha256: string; filas: number; version: number } | null
  controles: readonly { qc: string; nombre: string; resultado: ResultadoControl; detalle: string; solucion: string | null }[]
  itemId: string | null
}

export type Veredicto = 'CUADRA_SIN_TOQUE' | 'CUADRA_CON_TOQUE' | 'DESCUADRA' | 'SIN_EVALUAR' | 'CON_RESIDUAL_ACEPTADO'

export interface CuentaDia {
  id: string
  cuentaId: string
  carteraId: string
  familiaId: string
  custodioId: string
  corte: string
  veredicto: Veredicto
  estadoDato: EstadoDato
  /** Diferencia entre la cartola del custodio y el libro, en la moneda de la cuenta. */
  diferencia: string | null
  tolerancia: string
  moneda: MonedaBase
  /** Avance del proceso (§2.6 b). */
  etapa: 'Recepción' | 'Lectura y controles' | 'Equivalencias' | 'Conciliación' | 'Valorización' | 'QA' | 'Certificación'
  itemIds: readonly string[]
  preciosRetenidos: readonly string[]
}

export interface Snapshot {
  id: string
  /** `run_id` de la corrida de valorización (VAL-AAAAMMDD-N). */
  runId: string
  corte: string
  estado: EstadoDato
  origen: 'ejemplo'
  preparadoPor: string
  revisadoPor: string
  generadoEn: string
  motor: string
  metodo: string
}

export interface DatosApex {
  version: string
  generadoCon: string
  rotulo: string
  firma: Firma
  personas: readonly Persona[]
  custodios: readonly Custodio[]
  familias: readonly Familia[]
  perfiles: readonly Perfil[]
  referencias: readonly Referencia[]
  carteras: readonly Cartera[]
  cuentas: readonly Cuenta[]
  instrumentos: readonly Instrumento[]
  precios: readonly PrecioAlCorte[]
  seriesPrecio: Readonly<Record<string, readonly PuntoSerie[]>>
  tiposDeCambio: readonly TipoCambio[]
  snapshot: Snapshot
  posiciones: readonly Posicion[]
  alcances: Readonly<Record<string, Alcance>>
  rentabilidades: readonly Rentabilidad[]
  series: readonly SerieCartera[]
  movimientos: readonly Movimiento[]
  flujos: readonly FlujoCaja[]
  cola: readonly ItemCola[]
  entregas: readonly Entrega[]
  cuentasDia: readonly CuentaDia[]
  ventanas: readonly { id: Ventana; rotulo: string }[]
}
