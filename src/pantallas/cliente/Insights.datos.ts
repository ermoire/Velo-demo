// Datos de Insights. Lo que existe en Quillay Patrimonial se lee de allí (patrimonio, serie, exposición, flujos,
// movimientos, cola, caja contra el perfil, TWR por cartera); lo que no existe (ingresos, desempeño por banquero) es propio
// de la pantalla en src/datos/extra/insights.json. El TWR de la firma, las referencias, la captación antes de junio y el
// desempeño de cada banquero contra su referencia vienen de src/datos/referencias (los mismos de Carteras y Cartola 360).
// Ninguna cifra de dinero se calcula aquí.
import type INSIGHTS from '@/datos/extra/insights.json'
import { extraActiva } from '@/datos/firma-activa'
import { DATOS, alcancePorClave, cartera, colaPara, compararDecimal, nombreCartera, nombreFamilia, nombreInstrumento, nombrePersona, perfilDe, ETIQUETA_CLASE } from '@/varenne/lectura'
import { anchoBarra, fecha, fechaCorta, mesCorto, millones, numero, porcentaje, signo } from '@/varenne/formato'
import { CORTE, SIN_DATO, resumenPorMoneda } from '@/datos/vistas'
import { conteos, filas, totalCartolas } from '@/datos/vistas-main'
import { tablaRentabilidad } from '@/datos/vistas-head'
import { carterasCajaSobreObjetivo } from '@/datos/vistas-cliente-extra'
import { banqueroRef, mensualAlcance, rangoPolitica, referenciaAlcance, twrAlcance } from '@/datos/referencias'
import type { ClaseRaiz, ResumenMoneda } from '@/varenne/tipos'

// Extra de la firma activa (Quillay u otra de las 4 firmas: mismo formato).
const propios = await extraActiva<typeof INSIGHTS>('insights')

export const ROTULO = propios.rotulo
export const rotuloCorte = (): string => `Corte ${fecha(CORTE)}`
const MON = propios.moneda

const orgClp = (): ResumenMoneda | undefined => resumenPorMoneda('organizacion').find((r) => r.moneda === MON)
const orgUsd = (): ResumenMoneda | undefined => resumenPorMoneda('organizacion').find((r) => r.moneda === 'USD')
const lineaPuente = (r: ResumenMoneda | undefined, clave: string): string | null => r?.ventanas.ytd?.puente.find((l) => l.clave === clave)?.monto ?? null
const conSigno = (v: string | null): string => (v === null ? SIN_DATO : `${signo(v) > 0 ? '+' : ''}${millones(v, 'CLP').replace(' CLP', '')}`)

export interface Kpi {
  clave: string
  etiqueta: string
  valor: string
  unidad: string
  sub: string
  cls: string
}

export function kpis(): Kpi[] {
  const clp = orgClp()
  const usd = orgUsd()
  const caja = carterasCajaSobreObjetivo()
  return [
    {
      clave: 'pat',
      etiqueta: 'Patrimonio administrado',
      valor: clp ? millones(clp.patrimonio, 'CLP').replace(' MM CLP', '') : SIN_DATO,
      unidad: 'MM CLP',
      sub: usd ? `y ${millones(usd.patrimonio, 'USD')} · monedas separadas, sin convertir` : 'Sin patrimonio en dólares',
      cls: 'c3',
    },
    {
      clave: 'cap',
      etiqueta: 'Captación neta, en el año',
      valor: clp?.ventanas.ytd ? millones(clp.ventanas.ytd.flujosNetos, 'CLP').replace(' MM CLP', '').replace(/^(?=\d)/, '+') : SIN_DATO,
      unidad: 'MM CLP',
      sub: `aportes ${conSigno(lineaPuente(clp, 'aportes'))} · retiros ${conSigno(lineaPuente(clp, 'retiros'))} CLP`,
      cls: 'c3',
    },
    {
      clave: 'ing',
      etiqueta: 'Ingresos por comisiones',
      valor: millones(propios.ingresos.total, MON).replace(' MM CLP', ''),
      unidad: 'MM CLP',
      sub: `${propios.ingresos.margenBps} puntos base al año sobre el patrimonio · devengados`,
      cls: 'c2',
    },
    twrFirma(),
    {
      clave: 'pol',
      etiqueta: 'Caja sobre el objetivo',
      valor: String(caja.length),
      unidad: `de ${DATOS.carteras.length}`,
      sub: caja.length > 0 ? `carteras · la más alta, ${nombreCartera(caja[0]!.carteraId)}` : 'carteras',
      cls: 'c2',
    },
  ]
}

const conSignoPct = (v: string | null, dp = 2): string => porcentaje(v, dp, true)
/** «Referencia combinada CLP» → «referencia combinada CLP». */
const minuscula = (t: string): string => t.charAt(0).toLowerCase() + t.slice(1)

function twrFirma(): Kpi {
  const t = twrAlcance('organizacion', MON, 'ytd')
  const ref = referenciaAlcance('organizacion', MON, 'ytd')
  const usd = twrAlcance('organizacion', 'USD', 'ytd')
  return {
    clave: 'twr',
    etiqueta: 'Rentabilidad ponderada (TWR), en el año',
    valor: conSignoPct(t).replace(' %', ''),
    unidad: '% CLP',
    sub: `referencia ${conSignoPct(ref?.pct ?? null)} · en dólares ${conSignoPct(usd)}`,
    cls: 'c2',
  }
}

export const encabezado = (): string => {
  const clp = orgClp()
  return `${DATOS.firma.nombre} administra ${clp ? millones(clp.patrimonio, 'CLP') : SIN_DATO} (y ${orgUsd() ? millones(orgUsd()!.patrimonio, 'USD') : SIN_DATO}, sin convertir) · ${rotuloCorte()}`
}

// ───────────────────────── hero: cartera con caja sobre el objetivo ─────────────────────────

export interface Hero {
  titulo: string
  texto: string
  peso: string
  objetivo: string
  pesoX: number
  objetivoX: number
  perfil: string
  /** Banda de la política de inversión para la caja (mín–máx), si el perfil la tiene. */
  banda: { min: string; max: string; x0: number; x1: number } | null
}

export function hero(): Hero | null {
  const f = carterasCajaSobreObjetivo()[0]
  if (!f) return null
  const c = cartera(f.carteraId)
  const peso = f.peso
  const per = c ? perfilDe(c.perfilId) : undefined
  const objetivo = f.objetivo
  if (!c) return null
  const clase = ETIQUETA_CLASE.caja.toLowerCase()
  const rango = rangoPolitica(c.perfilId, 'caja')
  // Escala de la pista (0–300 px): llega hasta un 20 % más allá del mayor de peso, objetivo y máximo; solo presentación.
  const tope = Math.max(Number(peso), Number(objetivo), rango ? Number(rango.max) : 0) * 1.2 || 1
  const posicion = (v: string): number => Math.max(0, Math.min(300, (Number(v) / tope) * 300))
  return {
    titulo: `${nombreFamilia(c.familiaId)}: ${clase} al ${porcentaje(peso, 1)}, sobre el objetivo de ${porcentaje(objetivo, 0)} de su perfil.`,
    texto: `La cartera ${c.nombre} (${c.codigo}) tiene perfil ${per?.nombre ?? SIN_DATO}: el objetivo de la clase es ${porcentaje(objetivo, 0)}${rango ? ` y la política permite entre ${numero(rango.min, 0)} y ${porcentaje(rango.max, 0)}` : ''}. El rebalanceo lo decide el banquero.`,
    peso: porcentaje(peso, 1),
    objetivo: porcentaje(objetivo, 0),
    pesoX: posicion(peso),
    objetivoX: posicion(objetivo),
    perfil: per?.nombre ?? SIN_DATO,
    banda: rango ? { min: porcentaje(rango.min, 0), max: porcentaje(rango.max, 0), x0: posicion(rango.min), x1: posicion(rango.max) } : null,
  }
}

// ───────────────────────── patrimonio y captación ─────────────────────────

export interface PuntoGrafico {
  etiqueta: string
  valor: string
  texto: string
}
export function seriePatrimonio(): PuntoGrafico[] {
  return (orgClp()?.serie ?? []).map((p) => ({ etiqueta: mesCorto(p.fecha).split(' ')[0] ?? '', valor: p.valor, texto: `${mesCorto(p.fecha)}: ${millones(p.valor, MON)}` }))
}
/** Marcas del eje Y del patrimonio: el máximo y el mínimo de la serie, en MM CLP (valores persistidos, no calculados). */
export function marcasPatrimonio(serie: PuntoGrafico[]): (PuntoGrafico & { eje: string })[] {
  const orden = [...serie].sort((a, b) => compararDecimal(b.valor, a.valor))
  const xs = [orden[0], orden[orden.length - 1]].filter((p): p is PuntoGrafico => p !== undefined)
  return [...new Map(xs.map((p) => [p.valor, { ...p, eje: millones(p.valor, MON).replace(' MM CLP', '') }])).values()]
}
/** Captación neta de cada mes de la serie: la del cierre desde junio y, antes, la de la serie mensual (referencias). */
export function capturaMensual(): PuntoGrafico[] {
  const r = orgClp()
  return (r?.serie ?? []).map((p) => p.fecha.slice(0, 7)).map((m) => {
    const v = r?.ventanas[m]?.flujosNetos ?? mensualAlcance('organizacion', MON, m)?.flujosNetos ?? null
    return { etiqueta: mesCorto(`${m}-01`).split(' ')[0] ?? '', valor: v ?? '0', texto: `${mesCorto(`${m}-01`)}: ${v === null ? SIN_DATO : millones(v, MON)}` }
  })
}
/** Mes con la mayor captación neta (aportes menos retiros) de la serie. */
export function mesMayorCaptacion(cap: PuntoGrafico[]): PuntoGrafico | undefined {
  return [...cap].sort((a, b) => compararDecimal(b.valor, a.valor))[0]
}
export function tituloPatrimonio(): string {
  const s = orgClp()?.serie ?? []
  const a = s[0]
  const z = s[s.length - 1]
  return a && z ? `El patrimonio en pesos pasó de ${millones(a.valor, MON)} a ${millones(z.valor, MON)} en el año.` : 'Patrimonio en pesos: sin registro en el año.'
}

// ───────────────────────── ingresos ─────────────────────────

export interface LineaIngreso {
  etiqueta: string
  monto: string
  valor: string
}
export const lineasIngreso = (): LineaIngreso[] => propios.ingresos.lineas.map((l) => ({ etiqueta: l.etiqueta, monto: millones(l.monto, MON).replace(' MM CLP', ''), valor: l.monto }))
export const textoIngresos = () => ({
  titulo: `La comisión de administración explica el ${propios.ingresos.pesoAdministracion} % de los ingresos.`,
  sub: `Ingresos devengados por tipo · ${propios.ingresos.periodo} · MM CLP`,
  pie: `Total devengado ${millones(propios.ingresos.total, MON)}. Margen de ${propios.ingresos.margenBps} puntos base al año.`,
})

// ───────────────────────── rentabilidad contra referencia ─────────────────────────

export interface PuntoRent {
  etiqueta: string
  cartera: string
  referencia: string
  texto: string
}
export interface SerieRent {
  puntos: PuntoRent[]
  titulo: string
  sub: string
}
/**
 * Rentabilidad acumulada en el año de la firma en CLP contra su referencia combinada, mes a mes (extra/insights.json,
 * encadenada por scripts/generar-insights.mjs desde los TWR mensuales). El último punto es la cifra del año.
 */
export function rentabilidad(): SerieRent {
  const xs = propios.acumulado.CLP
  const puntos = xs.map((p) => ({
    etiqueta: mesCorto(`${p.mes}-01`).split(' ')[0] ?? '',
    cartera: p.cartera,
    referencia: p.referencia,
    texto: `${mesCorto(`${p.mes}-01`)}: firma ${conSignoPct(p.cartera)} · referencia ${conSignoPct(p.referencia)}`,
  }))
  const t = twrAlcance('organizacion', MON, 'ytd')
  const ref = referenciaAlcance('organizacion', MON, 'ytd')
  const exc = ref ? Number(ref.exceso) : 0
  const titulo = ref
    ? `La firma rinde ${numero(ref.exceso.replace('-', ''), 2)} pts ${exc >= 0 ? 'sobre' : 'bajo'} su referencia en lo que va del año.`
    : 'Rentabilidad de la firma en lo que va del año.'
  return {
    puntos,
    titulo,
    sub: `Rentabilidad acumulada, año a la fecha · firma en CLP ${conSignoPct(t)} frente a ${ref ? `la ${minuscula(ref.nombre)}` : 'la referencia'} ${conSignoPct(ref?.pct ?? null)} · ${rotuloCorte()}`,
  }
}

// ───────────────────────── exposición por clase ─────────────────────────

export interface LineaExposicion {
  clave: string
  etiqueta: string
  peso: string
  ancho: string
  tono: number
}
export function exposicion(): LineaExposicion[] {
  return (orgClp()?.asignacion.clase ?? []).map((l, i) => ({ clave: l.clave, etiqueta: l.etiqueta, peso: porcentaje(l.peso, 1), ancho: anchoBarra(l.peso), tono: Math.min(i + 1, 6) }))
}
export function tituloExposicion(): string {
  const rf = orgClp()?.asignacion.clase.find((l) => l.clave === 'renta_fija')
  return `${rf ? porcentaje(rf.peso, 1) : SIN_DATO} está en renta fija y ${carterasCajaSobreObjetivo().length} carteras tienen la caja sobre el objetivo.`
}
export function pieExposicion(): string {
  const xs = carterasCajaSobreObjetivo()
  const f = xs[0]
  return f ? `La caja más alta: ${nombreCartera(f.carteraId)}, ${porcentaje(f.peso, 1)} frente a un objetivo de ${porcentaje(f.objetivo, 0)}. ${xs.length} de ${DATOS.carteras.length} carteras tienen la caja sobre el objetivo de su perfil.` : SIN_DATO
}

// ───────────────────────── banqueros ─────────────────────────

export interface FilaBanquero {
  id: string
  iniciales: string
  nombre: string
  clientes: string
  patrimonio: string[]
  peso: string
  captacion: string[]
  captacionNeg: boolean
  ingresos: string
  margen: string
  /** TWR en el año, CLP y USD por separado. */
  twr: string[]
  /** Diferencia con la referencia, en puntos, CLP y USD. */
  contraRef: string[]
  atencion: string
}
const pts = (v: string | undefined): string => (v === undefined ? SIN_DATO : `${numero(v, 2, true)} pts`)
const iniciales = (n: string) => n.split(' ').map((x) => x.charAt(0)).join('').slice(0, 2)
export function banqueros(): FilaBanquero[] {
  return propios.banqueros.map((b) => ({
    id: b.personaId,
    iniciales: iniciales(nombrePersona(b.personaId)),
    nombre: nombrePersona(b.personaId),
    clientes: b.clientes,
    patrimonio: [millones(b.CLP.patrimonio, 'CLP'), millones(b.USD.patrimonio, 'USD')],
    peso: `${porcentaje(b.CLP.peso, 1)} · ${porcentaje(b.USD.peso, 1)}`,
    captacion: [`${numero(b.CLP.captacion, 0, true)} CLP`, `${numero(b.USD.captacion, 2, true)} USD`],
    captacionNeg: signo(b.CLP.captacion) < 0,
    ingresos: millones(b.ingresos, MON).replace(' MM CLP', ''),
    margen: b.margen,
    twr: (['CLP', 'USD'] as const).map((m) => `${conSignoPct(banqueroRef(b.personaId, m)?.twr ?? null)} ${m}`),
    contraRef: (['CLP', 'USD'] as const).map((m) => pts(banqueroRef(b.personaId, m)?.exceso)),
    atencion: `${b.abiertos} ítems abiertos`,
  }))
}
export function totalFirma() {
  const clp = orgClp()
  const usd = orgUsd()
  return {
    clientes: String(DATOS.familias.length),
    patrimonio: [clp ? millones(clp.patrimonio, 'CLP') : SIN_DATO, usd ? millones(usd.patrimonio, 'USD') : SIN_DATO],
    captacion: [clp?.ventanas.ytd ? `${numero(clp.ventanas.ytd.flujosNetos, 0, true)} CLP` : SIN_DATO, usd?.ventanas.ytd ? `${numero(usd.ventanas.ytd.flujosNetos, 2, true)} USD` : SIN_DATO],
    ingresos: millones(propios.ingresos.total, MON).replace(' MM CLP', ''),
    margen: propios.ingresos.margenBps,
    twr: (['CLP', 'USD'] as const).map((m) => `${conSignoPct(twrAlcance('organizacion', m, 'ytd'))} ${m}`),
    contraRef: (['CLP', 'USD'] as const).map((m) => pts(referenciaAlcance('organizacion', m, 'ytd')?.exceso)),
  }
}
export const tituloBanqueros = (): string => {
  const b = [...propios.banqueros].sort((a, c) => compararDecimal(c.CLP.captacion, a.CLP.captacion))[0]
  if (!b) return SIN_DATO
  const bajo = propios.banqueros
    .map((x) => ({ id: x.personaId, exceso: banqueroRef(x.personaId, MON)?.exceso }))
    .filter((x): x is { id: string; exceso: string } => x.exceso !== undefined && signo(x.exceso) < 0)
    .sort((x, y) => compararDecimal(x.exceso, y.exceso))[0]
  return `${nombrePersona(b.personaId)} trajo la mayor captación en pesos en el año${bajo ? `; ${nombrePersona(bajo.id)} va bajo la referencia en pesos` : ''}.`
}

// ───────────────────────── movimientos más grandes ─────────────────────────

export interface FilaMovimiento {
  fecha: string
  cliente: string
  detalle: string
  banquero: string
  monto: string
  neg: boolean
}
const absoluto = (v: string): string => v.replace('-', '')
export function movimientosGrandes(): FilaMovimiento[] {
  return DATOS.movimientos
    .filter((m) => m.fecha.startsWith(CORTE.slice(0, 7)) && (m.tipo === 'aporte' || m.tipo === 'retiro') && m.moneda === MON)
    .sort((a, b) => compararDecimal(absoluto(b.monto), absoluto(a.monto)))
    .slice(0, 7)
    .map((m) => ({
      fecha: fechaCorta(m.fecha),
      cliente: nombreFamilia(m.familiaId),
      detalle: `${m.tipo === 'aporte' ? 'Aporte' : 'Retiro'} · ${m.glosaOrigen.toLowerCase()}`,
      banquero: nombrePersona(DATOS.familias.find((f) => f.id === m.familiaId)?.banqueroId ?? null),
      monto: `${signo(m.monto) > 0 ? '+' : ''}${millones(m.monto, MON).replace(' MM CLP', '')}`,
      neg: signo(m.monto) < 0,
    }))
}

// ───────────────────────── a mirar y feed ─────────────────────────

export interface Mirar {
  tono: string
  etiqueta: string
  familia: string
  texto: string
  href: string
}
export function aMirar(): Mirar[] {
  const items = colaPara('equipo')
  return propios.vigilar.flatMap((v) => {
    const i = items.find((x) => x.codigo === v.codigo)
    return i ? [{ tono: v.tono, etiqueta: v.etiqueta, familia: `${nombreFamilia(i.familiaId)} · ${i.codigo}`, texto: i.titulo, href: '/cliente/main' }] : []
  })
}

export interface Senal {
  cifra: string
  pill?: string
  pillTono?: string
  titulo: string
  texto: string
  enlace: string
  href: string
}
export interface ColumnaFeed {
  titulo: string
  rotulo: string
  senales: Senal[]
}
/** La familia con la mayor diferencia negativa contra su referencia en el año, en CLP. */
function familiaBajoReferencia(): Senal[] {
  const xs = DATOS.familias
    .map((f) => ({ f, r: referenciaAlcance(`familia:${f.id}`, MON, 'ytd'), t: twrAlcance(`familia:${f.id}`, MON, 'ytd') }))
    .filter((x) => x.r !== null && x.t !== null && signo(x.r.exceso) < 0)
    .sort((a, b) => compararDecimal(a.r!.exceso, b.r!.exceso))
  const x = xs[0]
  if (!x || !x.r) return []
  const pts = `${numero(x.r.exceso.replace('-', ''), 2)} pts`
  return [
    {
      cifra: `${numero(x.r.exceso, 2, true)} pts`,
      pill: 'Bajo referencia',
      pillTono: 'o',
      titulo: `${nombreFamilia(x.f.id)} queda ${pts} bajo su referencia en lo que va del año`,
      texto: `Rinde ${conSignoPct(x.t)} en pesos frente a ${conSignoPct(x.r.pct)} de su ${minuscula(x.r.nombre)}. ${xs.length} de ${DATOS.familias.length} familias van bajo su referencia en el año.`,
      enlace: 'Ver rentabilidad',
      href: '/cliente/carteras',
    },
  ]
}

export function feed(): ColumnaFeed[] {
  const carteras: Senal[] = familiaBajoReferencia()
  carteras.push(...carterasCajaSobreObjetivo().slice(0, 1).flatMap((f) => {
    const c = cartera(f.carteraId)
    const peso = f.peso
    const obj = f.objetivo
    return c
      ? [{ cifra: porcentaje(peso, 1), pill: 'Sobre el objetivo', pillTono: 'o', titulo: `${nombreFamilia(c.familiaId)}: caja al ${porcentaje(peso, 1)} en ${c.nombre}`, texto: `El objetivo del perfil ${perfilDe(c.perfilId)?.nombre ?? ''} para la caja es ${obj === null ? SIN_DATO : porcentaje(obj, 0)}.`, enlace: 'Ver exposición', href: '/cliente/carteras' }]
      : []
  }))
  const may = orgClp()?.concentracion.mayorInstrumento ?? null
  if (may) carteras.push({ cifra: porcentaje(may.peso, 1), titulo: `${nombreInstrumento(may.id)} es el mayor instrumento de la firma en pesos`, texto: 'Es la posición única más pesada del patrimonio en CLP al corte.', enlace: 'Ver posiciones', href: '/cliente/posiciones' })
  const usdclp = DATOS.tiposDeCambio.filter((t) => t.par === 'USD/CLP' && t.fecha === CORTE)[0]
  const uf = DATOS.tiposDeCambio.filter((t) => t.par === 'UF/CLP' && t.fecha === CORTE)[0]
  const mercado: Senal[] = []
  if (usdclp) mercado.push({ cifra: `$${numero(usdclp.valor, 2)}`, titulo: `Dólar observado en $${numero(usdclp.valor, 2)} al corte`, texto: `Fuente: ${usdclp.fuente}. La firma ve CLP y USD por separado: nada se convierte.`, enlace: 'Ver precios', href: '/cliente/precios' })
  if (uf) mercado.push({ cifra: `$${numero(uf.valor, 2)}`, titulo: `UF en $${numero(uf.valor, 2)} al corte`, texto: `Fuente: ${uf.fuente}. Los bonos en UF se valorizan con este valor.`, enlace: 'Ver precios', href: '/cliente/precios' })
  for (const m of propios.mercado) mercado.push({ cifra: m.cifra, titulo: m.titulo, texto: m.texto, enlace: m.enlace, href: m.href })
  const todas = filas()
  const cnt = conteos(todas)
  const retenidos = new Set(DATOS.cuentasDia.flatMap((d) => d.preciosRetenidos)).size
  const operacion: Senal[] = [
    { cifra: totalCartolas().replace(' cartolas', ''), pill: DATOS.entregas.some((e) => e.recepcion === 'faltante') ? 'Atrasado' : undefined, pillTono: 'o', titulo: 'Cartolas recibidas del corte', texto: `Faltan ${DATOS.entregas.filter((e) => e.recepcion === 'faltante').length} archivos de custodios.`, enlace: 'Ver Operación en vivo', href: '/cliente/operacion' },
    { cifra: `${cnt.alDia} de ${cnt.todos}`, pill: 'En proceso', titulo: `${cnt.alDia} de ${cnt.todos} clientes al día en el cierre de noviembre`, texto: 'Los clientes con precios retenidos cuentan como al día, con su marca de desfasado.', enlace: 'Ver el cierre', href: '/cliente/operacion' },
    { cifra: String(retenidos), pill: 'Atrasado', pillTono: 'o', titulo: `${retenidos} instrumentos con precio retenido por la política`, texto: 'Las carteras que los tienen se recalculan cuando llegue el precio.', enlace: 'Ver precios', href: '/cliente/precios' },
  ]
  return [
    { titulo: 'De tus carteras', rotulo: `${carteras.length} señales`, senales: carteras },
    { titulo: 'Del mercado', rotulo: 'referencia interna', senales: mercado },
    { titulo: 'De la operación', rotulo: `corte ${fecha(CORTE)}`, senales: operacion },
  ]
}

export const pie = (): string => `Datos de ${DATOS.firma.nombre} con corte al ${fecha(CORTE)} · corrida ${DATOS.snapshot.runId}. Los ingresos son devengados, no facturados. varenne prepara; la decisión es tuya.`
