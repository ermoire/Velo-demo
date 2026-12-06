// Forma de src/datos/extra/estructura.json (scripts/generar-estructura.mjs): modelo objetivo de ADR-058 con la
// titularidad de ADR-025 y su enmienda. Toda relación es efectiva en [validFrom, validTo) — validTo null = vigente.
// La estructura no guarda importes: los valores salen de las posiciones de la firma (DatosApex).

export interface Vigencia {
  validFrom: string
  validTo: string | null
}

export type TipoParte = 'persona' | 'sociedad' | 'fundacion' | 'fideicomiso' | 'vehiculo'

export interface Party {
  id: string
  tipo: TipoParte
  nombre: string
  /** RUT inventado con dígito verificador válido. */
  rut: string
  pais: string
}

export interface MembresiaGrupo extends Vigencia {
  partyId: string
  rol: 'titular' | 'miembro' | 'vehiculo'
  evidencia: string
}

export interface ClientGroup {
  id: string // CG-F01
  /** Familia (o cliente) del DatosApex de la firma. */
  familiaId: string
  nombre: string
  tipo: 'familia' | 'cliente'
  banqueroId: string
  miembros: MembresiaGrupo[]
}

export interface CustodyAccount {
  /** Mismo id que la cuenta del DatosApex (CTA-001…). */
  id: string
  custodioId: string
  referencia: string
  moneda: 'CLP' | 'USD'
  familiaId: string
  /** Cartera del modelo anterior (DatosApex), para compatibilidad. */
  carteraLegadoId: string
  apertura: string
}

export interface InvestmentBook extends Vigencia {
  id: string // BK-CTA-001-1
  cuentaId: string
  nombre: string
  managedPortfolioId: string | null
  /** Posiciones del DatosApex asignadas al libro. Los libros de una cuenta suman exactamente la cuenta (I4). */
  posicionIds: string[]
  evidencia: string
}

export interface ManagedPortfolio {
  id: string // MP-C01 | MP-LIQ-012
  /** Cartera del DatosApex que representa (null en los portafolios de liquidez de los segundos libros). */
  carteraId: string | null
  nombre: string
  codigo: string | null
  familiaId: string
  monedaBase: 'CLP' | 'USD'
  strategyId: string
  validFrom: string
}

export interface Strategy {
  id: string
  nombre: string
  perfilId: string | null
  referenciaId: string | null
  descripcion: string
}

export interface Ownership extends Vigencia {
  id: string
  ownerPartyId: string
  ownedPartyId: string
  /** Porcentaje (string decimal). La suma de dueños de una parte puede ser < 100 (tercero no modelado). */
  pct: string
  evidencia: string
}

export interface AccountHolder extends Vigencia {
  cuentaId: string
  partyId: string
  /** La suma por cuenta y ventana es ≤ 100; si es menor, el faltante se muestra junto al total. */
  pct: string
  evidencia: string
}

export type TipoScope = 'view_account' | 'view_mandate' | 'view_party_gross' | 'view_party_look_through' | 'view_family_consolidated' | 'view_group'

export interface ReportingScope {
  id: string
  tipo: TipoScope
  nombre: string
  lookThrough: boolean
  monedaBase: 'CLP' | 'USD'
  miembros: ({ tipo: 'cuenta' | 'libro' | 'portafolio' | 'parte' | 'grupo'; id: string } & Vigencia)[]
  creadoPor: string
  evidencia: string
}

export interface PerformanceComposite {
  id: string
  nombre: string
  strategyId: string
  monedaBase: 'CLP' | 'USD'
  metodo: string
  elegibilidad: string
  miembros: ({ managedPortfolioId: string } & Vigencia)[]
}

export interface ServiceEngagement extends Vigencia {
  id: string
  tipo: 'discretionary_management' | 'investment_advisory' | 'reporting_only' | 'ocio_family_office'
  discrecion: 'full' | 'advisory' | 'none'
  alcance: { tipo: 'grupo' | 'portafolio'; id: string }
  asesorId: string | null
  gestorId: string | null
  estado: 'vigente'
  evidencia: string
}

export interface EstructuraFirma {
  firmaId: string
  modelo: 'family_office' | 'wealth_manager'
  parties: Party[]
  clientGroups: ClientGroup[]
  custodyAccounts: CustodyAccount[]
  investmentBooks: InvestmentBook[]
  managedPortfolios: ManagedPortfolio[]
  strategies: Strategy[]
  ownership: Ownership[]
  accountHolders: AccountHolder[]
  reportingScopes: ReportingScope[]
  performanceComposites: PerformanceComposite[]
  serviceEngagements: ServiceEngagement[]
  /** Cuenta conjunta cuyo reparto suma menos de 100 (ADR-025, enmienda de titularidad), si la hay. */
  cuentaConjuntaIncompleta: string | null
  /** Vehículo con dueños en dos grupos (ADR-058, ejemplo 5), si lo hay. */
  vehiculoCompartido: string | null
}

export interface ArchivoEstructura {
  rotulo: string
  corte: string
  generadoCon: string
  firmas: Record<string, EstructuraFirma>
}
