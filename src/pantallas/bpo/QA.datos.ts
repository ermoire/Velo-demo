// QA · datos de la pantalla, leídos de Quillay Patrimonial (src/varenne/lectura). Nada se calcula aquí:
// se busca, se filtra y se da formato a lo que el generador persistió. Lo que el cierre no trae queda en «Sin dato».
import { DATOS, cartera, instrumento, nombreCartera, nombreFamilia, nombreCustodio, perfilDe, cuenta, ETIQUETA_CLASE } from '@/varenne/lectura'
import { etiquetaMoneda, fecha, fechaHora, numero, porcentaje, precio as fPrecio, signo } from '@/varenne/formato'
import { SIN_DATO } from '@/datos/vistas'
import type { ItemCola } from '@/varenne/tipos'

export type Pestana = 'pre' | 'ren' | 'pos'
export type EstadoExc = 'open' | 'jus' | 'ok' | 'esc'

export interface Control {
  id: string
  name: string
  rule: string
  th: string
  /** Cuántos elementos revisó el control; null cuando el cierre no trae el dato para ejecutarlo. */
  ran: number | null
  motivoSinDato?: string
}

export interface Excepcion {
  id: string
  ctl: string
  a: string
  aS: string
  b: string
  bS: string
  c: string
  d: string
  e: string
  base: EstadoExc
  by?: string
  carts: [string, string][]
  why: string
  hist: { t: string; at: string }[]
  /** Instrumento y fecha para saltar a Precios, si aplica. */
  precio?: { nemo: string; dia: string; obs: string }
}

const sinDato = (motivo: string) => motivo

export const CONTROLES: Record<Pestana, Control[]> = {
  pre: [
    {
      id: 'QA-P01',
      name: 'Variación fuera de banda',
      rule: 'variación del cierre sobre la tolerancia de la clase del instrumento',
      th: 'según la política de la clase (POL-05 v3, ejemplo)',
      ran: DATOS.precios.length,
    },
    {
      id: 'QA-P02',
      name: 'Precio sin actualizar',
      rule: 'edad del precio sobre el máximo o el arrastre de la política',
      th: 'según la política de la clase (POL-05 v3, ejemplo)',
      ran: DATOS.precios.length,
    },
    {
      id: 'QA-P03',
      name: 'Sin segunda fuente que lo respalde',
      rule: 'precio con una sola fuente que lo corrobora',
      th: 'al menos 2 fuentes',
      ran: DATOS.precios.length,
    },
    {
      id: 'QA-P04',
      name: 'Posición abierta sin precio',
      rule: 'activo con saldo y sin precio al corte',
      th: 'ninguna',
      ran: DATOS.precios.length,
    },
    {
      id: 'QA-P05',
      name: 'Precio cero o negativo',
      rule: 'nunca se publica',
      th: '> 0',
      ran: DATOS.precios.length,
    },
  ],
  ren: [
    {
      id: 'QA-R01',
      name: 'Brecha diaria con la referencia',
      rule: '|TWR del día − referencia| sobre el umbral del perfil',
      th: 'umbral por perfil',
      ran: null,
      motivoSinDato: sinDato('El cierre no trae la serie diaria ni la rentabilidad de la referencia'),
    },
    {
      id: 'QA-R02',
      name: 'Salto de valor sin movimiento',
      rule: 'el valor cambia más que el mercado y ningún movimiento lo explica',
      th: 'según la política',
      ran: null,
      motivoSinDato: sinDato('El cierre no trae el valor diario de la cartera'),
    },
    {
      id: 'QA-R03',
      name: 'Retorno mensual extremo',
      rule: 'mes en curso fuera de la historia de la cartera',
      th: 'según la política',
      ran: null,
      motivoSinDato: sinDato('El cierre no trae la dispersión histórica de la cartera'),
    },
    {
      id: 'QA-R04',
      name: 'TWR vs. MWR incoherentes',
      rule: 'con flujos pequeños ambas deben ser parecidas',
      th: 'según la política',
      ran: null,
      motivoSinDato: sinDato('El cierre no trae la rentabilidad ponderada por dinero (MWR)'),
    },
    {
      id: 'QA-R05',
      name: 'Mes sin rentabilidad calculada',
      rule: 'la rentabilidad del mes queda «Pendiente de calcular»',
      th: 'ninguna',
      ran: DATOS.carteras.length,
    },
  ],
  pos: [
    {
      id: 'QA-S01',
      name: 'Saldo distinto al custodio',
      rule: 'cartola del custodio frente al libro, por cuenta',
      th: 'tolerancia de la cuenta',
      ran: DATOS.cuentasDia.length,
    },
    {
      id: 'QA-S02',
      name: 'Rollforward no cuadra',
      rule: 'inicial + movimientos ≠ final',
      th: '0 unidades',
      ran: null,
      motivoSinDato: sinDato('El cierre no trae el saldo inicial por posición'),
    },
    {
      id: 'QA-S03',
      name: 'Posición negativa',
      rule: 'solo se permite en caja con sobregiro autorizado',
      th: '≥ 0',
      ran: DATOS.posiciones.length,
    },
    {
      id: 'QA-S04',
      name: 'Activo sin identidad en el maestro',
      rule: 'identidad del instrumento «Falta» o «En conflicto»',
      th: 'ninguno',
      ran: DATOS.instrumentos.length,
    },
    {
      id: 'QA-S05',
      name: 'Concentración sobre el límite',
      rule: 'un emisor sobre el límite de la política del cliente',
      th: 'según política',
      ran: null,
      motivoSinDato: sinDato('El cierre no trae los límites de concentración de cada cliente'),
    },
  ],
}

function estadoDeItems(items: readonly ItemCola[]): { base: EstadoExc; by?: string } {
  if (items.length === 0) return { base: 'open' }
  if (items.every((i) => i.estado === 'resuelto')) return { base: 'ok' }
  if (items.some((i) => i.estado === 'esperando_aprobacion')) return { base: 'esc' }
  return { base: 'open' }
}

function histDe(items: readonly ItemCola[], corrida: string): { t: string; at: string }[] {
  const h: { t: string; at: string }[] = [{ t: `Corrida ${corrida} ejecutó el control`, at: fechaHora(DATOS.snapshot.generadoEn) }]
  for (const i of items) for (const a of i.actividad) h.push({ t: `${a.que} · ${a.quien}`, at: fechaHora(a.en) })
  return h
}

const itemsDe = (f: (i: ItemCola) => boolean): ItemCola[] => DATOS.cola.filter(f)

const carterasConInstrumento = (instrumentoId: string): [string, string][] => {
  const ids = [...new Set(DATOS.posiciones.filter((p) => p.instrumentoId === instrumentoId).map((p) => p.carteraId))]
  return ids.map((id) => [cartera(id)?.codigo ?? id, nombreCartera(id)])
}

const TIPO_ACTIVO: Record<string, string> = {
  accion: 'acción',
  bono: 'bono',
  deposito: 'depósito',
  fondo_mutuo: 'fondo mutuo',
  fondo_inversion: 'fondo de inversión',
  etf: 'ETF',
  caja: 'caja',
  derivado: 'derivado',
  nota: 'nota estructurada',
  otro: 'otro',
}

function excepcionesPrecios(): Excepcion[] {
  const corrida = DATOS.snapshot.runId
  const out: Excepcion[] = []
  for (const p of DATOS.precios) {
    if (p.categoria === 'OK') continue
    const ins = instrumento(p.instrumentoId)
    if (!ins) continue
    const items = itemsDe((i) => i.instrumentoId === p.instrumentoId)
    const serie = DATOS.seriesPrecio[p.instrumentoId] ?? []
    const anterior = serie.length >= 2 ? serie[serie.length - 2] : undefined
    const ctl = p.categoria === 'INCOHERENTE' ? 'QA-P01' : p.categoria === 'SIN_PRECIO' ? 'QA-P04' : p.categoria === 'SIN_TESTIGO' ? 'QA-P03' : 'QA-P02'
    const e =
      ctl === 'QA-P01'
        ? porcentaje(p.variacionMesPct, 1, true)
        : ctl === 'QA-P02'
          ? `${numero(String(p.edad))} días hábiles`
          : ctl === 'QA-P03'
            ? `${p.fuentesCorroboran} fuente`
            : 'sin precio'
    const why =
      items.length > 0
        ? items[0]!.detalle
        : `Categoría ${p.categoria}. Política ${p.politica.version}: máximo ${p.politica.maxEdad} días hábiles, arrastre ${p.politica.arrastre}, tolerancia ${p.politica.tolerancia}.`
    out.push({
      id: `p-${p.instrumentoId}`,
      ctl,
      a: ins.nombre,
      aS: `${TIPO_ACTIVO[ins.tipo] ?? ins.tipo} · ${etiquetaMoneda(ins.moneda)}`,
      b: p.fuente,
      bS: `precio del ${fecha(p.fecha)}`,
      c: fPrecio(p.precio, p.moneda),
      d: anterior ? fPrecio(anterior.valor, p.moneda) : SIN_DATO,
      e,
      base: estadoDeItems(items).base,
      carts: carterasConInstrumento(p.instrumentoId),
      why,
      hist: histDe(items, corrida),
      precio: { nemo: ins.nemotecnico ?? ins.id, dia: p.fecha, obs: `${p.fuente} · ${fPrecio(p.precio, p.moneda)} · ${e}` },
    })
  }
  return out
}

function excepcionesRentabilidades(): Excepcion[] {
  const corrida = DATOS.snapshot.runId
  return DATOS.rentabilidades
    .filter((r) => r.ventana === DATOS.firma.periodo && r.pct === null)
    .map((r) => {
      const c = cartera(r.carteraId)
      const perfil = c ? perfilDe(c.perfilId) : undefined
      const items = itemsDe((i) => i.carteraId === r.carteraId)
      return {
        id: `r-${r.carteraId}`,
        ctl: 'QA-R05',
        a: nombreCartera(r.carteraId),
        aS: `${c?.codigo ?? ''} · ${c ? nombreFamilia(c.familiaId) : ''}`,
        b: perfil?.nombre ?? SIN_DATO,
        bS: perfil ? (DATOS.referencias.find((x) => x.id === perfil.referenciaId)?.nombre ?? SIN_DATO) : SIN_DATO,
        c: SIN_DATO,
        d: SIN_DATO,
        e: r.estado,
        base: estadoDeItems(items).base,
        carts: [[c?.codigo ?? r.carteraId, nombreFamilia(c?.familiaId ?? null)]],
        why: r.motivo ?? SIN_DATO,
        hist: histDe(items, corrida),
      } satisfies Excepcion
    })
}

function excepcionesPosiciones(): Excepcion[] {
  const corrida = DATOS.snapshot.runId
  const out: Excepcion[] = []
  for (const cd of DATOS.cuentasDia) {
    if (cd.diferencia === null) continue
    const cta = cuenta(cd.cuentaId)
    const items = DATOS.cola.filter((i) => cd.itemIds.includes(i.codigo))
    const dif = numero(cd.diferencia, cd.moneda === 'CLP' ? 0 : 2, true)
    out.push({
      id: `s-${cd.id}`,
      ctl: 'QA-S01',
      a: `Caja ${etiquetaMoneda(cd.moneda)}`,
      aS: `${cartera(cd.carteraId)?.codigo ?? ''} · ${nombreCartera(cd.carteraId)}`,
      b: nombreCustodio(cd.custodioId),
      bS: `cuenta ${cta?.referencia ?? ''} · corte ${fecha(cd.corte)}`,
      c: SIN_DATO,
      d: SIN_DATO,
      e: `${dif} ${etiquetaMoneda(cd.moneda)}`,
      base: estadoDeItems(items).base,
      carts: [[cartera(cd.carteraId)?.codigo ?? cd.carteraId, nombreFamilia(cd.familiaId)]],
      why: items[0]?.detalle ?? `Diferencia entre la cartola del custodio y el libro; tolerancia ${numero(cd.tolerancia, cd.moneda === 'CLP' ? 0 : 2)} ${etiquetaMoneda(cd.moneda)}.`,
      hist: histDe(items, corrida),
    })
  }
  for (const ins of DATOS.instrumentos) {
    if (ins.preparacion.identidad === 'Disponible') continue
    out.push({
      id: `s-${ins.id}`,
      ctl: 'QA-S04',
      a: ins.nombre,
      aS: ETIQUETA_CLASE[ins.clase],
      b: ins.emisor ?? SIN_DATO,
      bS: 'maestro de activos',
      c: SIN_DATO,
      d: SIN_DATO,
      e: ins.preparacion.identidad,
      base: 'open',
      carts: carterasConInstrumento(ins.id),
      why: `La identidad del instrumento está «${ins.preparacion.identidad}» en el maestro.`,
      hist: histDe([], corrida),
    })
  }
  for (const p of DATOS.posiciones) {
    if (!p.cantidad.startsWith('-') || signo(p.cantidad) >= 0) continue
    out.push({
      id: `s-${p.id}`,
      ctl: 'QA-S03',
      a: instrumento(p.instrumentoId)?.nombre ?? p.instrumentoId,
      aS: `${cartera(p.carteraId)?.codigo ?? ''} · ${nombreCartera(p.carteraId)}`,
      b: nombreCustodio(p.custodioId),
      bS: `corte ${fecha(DATOS.firma.corte)}`,
      c: p.cantidad,
      d: SIN_DATO,
      e: 'cantidad negativa',
      base: 'open',
      carts: [[cartera(p.carteraId)?.codigo ?? p.carteraId, nombreFamilia(cartera(p.carteraId)?.familiaId ?? null)]],
      why: 'Posición negativa fuera de caja con sobregiro autorizado.',
      hist: histDe([], corrida),
    })
  }
  return out
}

export const EXCEPCIONES: Record<Pestana, Excepcion[]> = {
  pre: excepcionesPrecios(),
  ren: excepcionesRentabilidades(),
  pos: excepcionesPosiciones(),
}

export const ENCABEZADOS: Record<Pestana, [string, string][]> = {
  pre: [['Instrumento', ''], ['Fuente', ''], ['Precio al corte', 'n'], ['Precio anterior', 'n'], ['Variación', 'n'], ['Control', ''], ['Estado', ''], ['Cartolas', 'n']],
  ren: [['Cartera', ''], ['Perfil y referencia', ''], ['TWR del mes', 'n'], ['Referencia', 'n'], ['Estado', 'n'], ['Control', ''], ['Estado', ''], ['Cartolas', 'n']],
  pos: [['Activo y cartera', ''], ['Custodio', ''], ['varenne', 'n'], ['Custodio', 'n'], ['Diferencia', 'n'], ['Control', ''], ['Estado', ''], ['Cartolas', 'n']],
}

export const NOMBRE_PESTANA: Record<Pestana, string> = { pre: 'precios', ren: 'rentabilidades', pos: 'posiciones' }

export const ENTRADA: Record<Pestana, string> = {
  pre: 'Se ejecutan sobre todos los precios que valorizan posiciones al corte, antes de calcular rentabilidades.',
  ren: 'Se ejecutan sobre la rentabilidad de cada cartera, después de valorizar y antes de liberar la cartola.',
  pos: 'Se ejecutan sobre cada cuenta y posición después de conciliar con el custodio y antes de valorizar.',
}

export const CORRIDA = DATOS.snapshot.runId
export const META = `Corte ${fecha(DATOS.firma.corte)} · controles de calidad sobre precios, rentabilidades y posiciones antes de liberar · dato de ejemplo`
export const TOTAL_CARTERAS = DATOS.carteras.length
