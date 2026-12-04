// Datos de Insights. Lo que existe en Quillay Patrimonial se lee de allí (patrimonio, serie, exposición, flujos,
// movimientos, cola); lo que no existe (ingresos, TWR, desempeño por banquero) es propio de la pantalla en
// src/datos/extra/insights.json, coherente con Quillay. Ninguna cifra de dinero se calcula aquí.
import propios from '@/datos/extra/insights.json'
import { DATOS, alcancePorClave, cartera, colaPara, compararDecimal, nombreCartera, nombreFamilia, nombreInstrumento, nombrePersona, perfilDe, ETIQUETA_CLASE } from '@/varenne/lectura'
import { anchoBarra, fecha, mesCorto, millones, numero, porcentaje, signo } from '@/varenne/formato'
import { CORTE, SIN_DATO, resumenPorMoneda } from '@/datos/vistas'
import { conteos, filas, totalCartolas } from '@/datos/vistas-main'
import type { ClaseRaiz, ResumenMoneda } from '@/varenne/tipos'

export const ROTULO = propios.rotulo
export const rotuloCorte = (): string => `Corte ${fecha(CORTE)} · dato de ejemplo`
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
  const fueraN = propios.fueraDePolitica.length
  return [
    {
      clave: 'pat',
      etiqueta: 'Patrimonio administrado',
      valor: clp ? millones(clp.patrimonio, 'CLP').replace(' MM CLP', '') : SIN_DATO,
      unidad: 'MM CLP',
      sub: usd ? `y ${millones(usd.patrimonio, 'USD')} · monedas separadas, sin convertir` : 'Sin dato en dólares',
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
    {
      clave: 'twr',
      etiqueta: 'Rentabilidad ponderada (TWR)',
      valor: numero(propios.rentabilidad.twr, 2, true),
      unidad: '%',
      sub: `+${numero(propios.rentabilidad.sobreReferencia, 1)} puntos sobre la referencia`,
      cls: 'c2',
    },
    {
      clave: 'pol',
      etiqueta: 'Caja sobre el objetivo',
      valor: String(fueraN),
      unidad: `de ${DATOS.carteras.length}`,
      sub: `carteras · ${nombreFamilia(cartera(propios.fueraDePolitica[0]?.carteraId ?? '')?.familiaId ?? null)} y ${fueraN - 1} más`,
      cls: 'c2',
    },
  ]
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
}
/** Posición en pantalla (0–300) de un peso persistido; solo presentación. */
const posicion = (peso: string): number => Math.max(0, Math.min(300, Number(peso) * 3))

export function hero(): Hero | null {
  const f = propios.fueraDePolitica[0]
  if (!f) return null
  const c = cartera(f.carteraId)
  const peso = alcancePorClave(`cartera:${f.carteraId}`)?.monedas[0]?.asignacion.clase.find((l) => l.clave === f.clase)?.peso ?? null
  const per = c ? perfilDe(c.perfilId) : undefined
  const objetivo = per?.objetivo[f.clase as ClaseRaiz] ?? null
  if (!c || peso === null || objetivo === null) return null
  const clase = ETIQUETA_CLASE[f.clase as ClaseRaiz].toLowerCase()
  return {
    titulo: `${nombreFamilia(c.familiaId)}: ${clase} al ${porcentaje(peso, 1)}, sobre el objetivo de ${porcentaje(objetivo, 0)} de su perfil.`,
    texto: `La cartera ${c.nombre} (${c.codigo}) tiene perfil ${per?.nombre ?? SIN_DATO}: el objetivo de la clase es ${porcentaje(objetivo, 0)}. El rebalanceo lo decide el banquero.`,
    peso: porcentaje(peso, 1),
    objetivo: porcentaje(objetivo, 0),
    pesoX: posicion(peso),
    objetivoX: posicion(objetivo),
    perfil: per?.nombre ?? SIN_DATO,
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
export function capturaMensual(): PuntoGrafico[] {
  const r = orgClp()
  return ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'].map((m) => {
    const v = r?.ventanas[m]?.flujosNetos ?? null
    return { etiqueta: mesCorto(`${m}-01`).split(' ')[0] ?? '', valor: v ?? '0', texto: `${mesCorto(`${m}-01`)}: ${v === null ? SIN_DATO : millones(v, MON)}` }
  })
}
export function tituloPatrimonio(): string {
  const s = orgClp()?.serie ?? []
  const a = s[0]
  const z = s[s.length - 1]
  return a && z ? `El patrimonio en pesos pasó de ${millones(a.valor, MON)} a ${millones(z.valor, MON)} en el año.` : 'Patrimonio en pesos: Sin dato.'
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

export interface SerieRent {
  etiquetas: string[]
  cartera: string[]
  referencia: string[]
  titulo: string
  sub: string
}
export function rentabilidad(): SerieRent {
  const r = propios.rentabilidad
  const ult = (xs: string[]) => xs[xs.length - 1] ?? null
  return {
    etiquetas: r.meses.map((m) => mesCorto(`${m}-01`).split(' ')[0] ?? ''),
    cartera: r.cartera,
    referencia: r.referencia,
    titulo: `La firma rinde ${numero(r.sobreReferencia, 1)} puntos sobre su referencia en lo que va del año.`,
    sub: `Rentabilidad acumulada, en el año · al cierre de noviembre · cartera ${porcentaje(ult(r.cartera), 1, true)} frente a referencia ${porcentaje(ult(r.referencia), 1, true)} · ${ROTULO}`,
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
  return `${rf ? porcentaje(rf.peso, 1) : SIN_DATO} está en renta fija y ${propios.fueraDePolitica.length} carteras tienen la caja sobre el objetivo.`
}
export function pieExposicion(): string {
  const f = propios.fueraDePolitica[0]
  const c = f ? cartera(f.carteraId) : undefined
  return c ? `Mayor desvío: caja de ${nombreCartera(c.id)} (${nombreFamilia(c.familiaId)}) sobre el objetivo de su perfil. ${propios.fueraDePolitica.length} desvíos en total.` : SIN_DATO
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
  twr: string
  contraRef: string
  contraRefNeg: boolean
  atencion: string
}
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
    twr: porcentaje(b.twr, 2, true),
    contraRef: numero(b.contraRef, 2, true),
    contraRefNeg: signo(b.contraRef) < 0,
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
    twr: porcentaje(propios.rentabilidad.twr, 2, true),
  }
}
export const tituloBanqueros = (): string => {
  const b = [...propios.banqueros].sort((a, c) => compararDecimal(c.CLP.captacion, a.CLP.captacion))[0]
  return b ? `${nombrePersona(b.personaId)} trajo la mayor captación en pesos; ${nombrePersona('P-12')} va bajo la referencia.` : SIN_DATO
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
      fecha: `${m.fecha.slice(8)}-${m.fecha.slice(5, 7)}`,
      cliente: nombreFamilia(m.familiaId),
      detalle: `${m.tipo === 'aporte' ? 'Aporte' : 'Retiro'} · ${m.glosaOrigen.toLowerCase()}`,
      banquero: nombrePersona(DATOS.familias.find((f) => f.id === m.familiaId)?.banqueroId ?? null),
      monto: numero(m.monto, 0, true),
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
    return i ? [{ tono: v.tono, etiqueta: v.etiqueta, familia: `${nombreFamilia(i.familiaId)} · ${i.codigo}`, texto: i.titulo, href: '/cliente/clivalidar' }] : []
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
export function feed(): ColumnaFeed[] {
  const carteras: Senal[] = propios.fueraDePolitica.slice(0, 2).flatMap((f) => {
    const c = cartera(f.carteraId)
    const peso = alcancePorClave(`cartera:${f.carteraId}`)?.monedas[0]?.asignacion.clase.find((l) => l.clave === f.clase)?.peso ?? null
    const obj = c ? (perfilDe(c.perfilId)?.objetivo[f.clase as ClaseRaiz] ?? null) : null
    return c && peso !== null
      ? [{ cifra: porcentaje(peso, 1), pill: 'Sobre el objetivo', pillTono: 'o', titulo: `${nombreFamilia(c.familiaId)}: caja al ${porcentaje(peso, 1)} en ${c.nombre}`, texto: `El objetivo del perfil ${perfilDe(c.perfilId)?.nombre ?? ''} para la caja es ${obj === null ? SIN_DATO : porcentaje(obj, 0)}.`, enlace: 'Ver exposición', href: '/cliente/carteras' }]
      : []
  })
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
    { cifra: totalCartolas().replace(' cartolas', ''), pill: DATOS.entregas.some((e) => e.recepcion === 'faltante') ? 'Atrasado' : undefined, pillTono: 'o', titulo: 'Cartolas recibidas del corte', texto: `Faltan ${DATOS.entregas.filter((e) => e.recepcion === 'faltante').length} archivos de custodios.`, enlace: 'Ver el cierre', href: '/cliente/main' },
    { cifra: `${cnt.alDia} de ${cnt.todos}`, pill: 'En proceso', titulo: `${cnt.alDia} de ${cnt.todos} clientes al día en el cierre de noviembre`, texto: 'Los clientes con precios retenidos cuentan como al día, con su marca de desfasado.', enlace: 'Ver el cierre', href: '/cliente/main' },
    { cifra: String(retenidos), pill: 'Atrasado', pillTono: 'o', titulo: `${retenidos} instrumentos con precio retenido por la política`, texto: 'Las carteras que los tienen se recalculan cuando llegue el precio.', enlace: 'Ver precios', href: '/cliente/precios' },
  ]
  return [
    { titulo: 'De tus carteras', rotulo: `${carteras.length} señales`, senales: carteras },
    { titulo: 'Del mercado', rotulo: 'datos de ejemplo', senales: mercado },
    { titulo: 'De la operación', rotulo: `corte ${fecha(CORTE)}`, senales: operacion },
  ]
}

export const pie = (): string => `Datos de ejemplo de ${DATOS.firma.nombre} con corte al ${fecha(CORTE)} · corrida ${DATOS.snapshot.runId}. Los ingresos son devengados, no facturados. varenne prepara; la decisión es tuya.`
