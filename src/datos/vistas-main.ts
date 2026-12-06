// Selectores de «Cierre de hoy» (cliente/Main). Solo buscan, filtran, cuentan y dan formato: ninguna cifra de
// dinero se suma ni se convierte aquí. Todo sale de Quillay Patrimonial (cuentasDia, entregas, cola, snapshot).
import { DATOS, custodio, nombreFamilia, nombreCustodio, itemPara, colaPara } from '@/varenne/lectura'
import { fecha, fechaHora, fechaCorta, mesLargo, millones, monto, plural, etiquetaMoneda } from '@/varenne/formato'
import { patrimonioFamilia, SIN_DATO, CORTE } from '@/datos/vistas'
import type { CuentaDia, Entrega, ItemCola, Familia } from '@/varenne/tipos'
import { diferenciaConEstado, estadoDelDia, feriadoDe } from '@/datos/operacion'

export type EstadoCliente = 'err' | 'resp' | 'wait' | 'stale' | 'proc' | 'pend' | 'ok2' | 'ok'

export const ETIQUETA_ESTADO: Record<EstadoCliente, string> = {
  err: 'Con diferencias',
  resp: 'Respondida · sigue descuadrado',
  wait: 'Esperan respuesta',
  stale: 'Precio desfasado',
  proc: 'En proceso',
  pend: 'Pendiente · sin cartola',
  ok2: 'Conciliado',
  ok: 'Conciliado el mismo día',
}
const CHIP: Record<EstadoCliente, string> = { err: 'c-err', resp: 'c-resp', wait: 'c-wait', stale: 'c-stale', proc: 'c-proc', pend: 'c-pend', ok2: 'c-ok', ok: 'c-ok' }
const ORDEN: Record<EstadoCliente, number> = { err: 0, resp: 1, wait: 2, stale: 3, proc: 4, pend: 5, ok2: 6, ok: 7 }

const recibida = (e: Entrega) => e.recepcion === 'a_tiempo' || e.recepcion === 'tarde'
const CERRADA = new Set(['CUADRA_SIN_TOQUE', 'CUADRA_CON_TOQUE'])

export interface FilaCliente {
  familiaId: string
  nombre: string
  codigo: string
  patrimonio: string
  estado: EstadoCliente
  etiqueta: string
  chip: string
  cartolasEtiqueta: string
  cartolasPunto: string
  cartolasSub: string
  faltan: boolean
  cuentas: string
  diferencias: string
  montos: string[]
  precios: string
  preciosPunto: string
  entregaEtiqueta: string
  entregaChip: string
  entregaSub: string
  informe: string
  informeChip: string
  actualizado: string
  accion: boolean
  enProceso: boolean
  conciliado: boolean
}

function clasificar(f: Familia, dias: CuentaDia[], entregas: Entrega[], items: ItemCola[]): EstadoCliente {
  if (dias.some((d) => d.veredicto === 'DESCUADRA' || (d.diferencia !== null && d.veredicto !== 'CON_RESIDUAL_ACEPTADO'))) return 'err'
  if (items.some((i) => i.espera === 'cliente' && i.estado !== 'resuelto')) return 'wait'
  if (entregas.some((e) => e.recepcion === 'faltante' || e.recepcion === 'pendiente')) return 'pend'
  if (dias.some((d) => d.preciosRetenidos.length > 0)) return 'stale'
  if (dias.some((d) => d.etapa !== 'Certificación' || d.veredicto === 'SIN_EVALUAR')) return 'proc'
  return dias.some((d) => d.veredicto === 'CUADRA_CON_TOQUE') ? 'ok2' : 'ok'
}

const mayor = (xs: string[]): string | null => xs.reduce<string | null>((a, x) => (a === null || x > a ? x : a), null)

function patrimonioTexto(familiaId: string): string {
  const p = patrimonioFamilia(familiaId)
  return p.length === 0 ? SIN_DATO : p.map((x) => millones(x.valor, x.moneda)).join(' · ')
}

export function filas(): FilaCliente[] {
  const items = colaPara('equipo')
  const out = DATOS.familias.map((f): FilaCliente => {
    const dias = DATOS.cuentasDia.filter((d) => d.familiaId === f.id)
    const cuentaIds = new Set(DATOS.cuentas.filter((c) => c.familiaId === f.id).map((c) => c.id))
    const entregas = DATOS.entregas.filter((e) => cuentaIds.has(e.cuentaId))
    const propios = items.filter((i) => i.familiaId === f.id)
    const estado = clasificar(f, dias, entregas, propios)
    const recibidas = entregas.filter(recibida)
    const faltantes = entregas.filter((e) => !recibida(e))
    const tarde = entregas.filter((e) => e.recepcion === 'tarde')
    const conDif = dias.filter((d) => d.diferencia !== null)
    const retenidos = new Set(dias.flatMap((d) => d.preciosRetenidos))
    const custFalta = [...new Set(faltantes.map((e) => nombreCustodio(e.custodioId)))]
    const ultima = mayor(recibidas.map((e) => e.recibidoEn ?? ''))
    return {
      familiaId: f.id,
      nombre: f.nombre,
      codigo: f.id,
      patrimonio: patrimonioTexto(f.id),
      estado,
      etiqueta: ETIQUETA_ESTADO[estado],
      chip: CHIP[estado],
      cartolasEtiqueta: faltantes.length ? 'Faltan' : 'Completas',
      cartolasPunto: faltantes.length ? 'pend' : 'ok2',
      cartolasSub: faltantes.length ? `${recibidas.length} de ${entregas.length} · ${custFalta.join(', ')}` : `${recibidas.length} de ${entregas.length}`,
      faltan: faltantes.length > 0,
      cuentas: `${dias.filter((d) => CERRADA.has(d.veredicto)).length} de ${dias.length}`,
      diferencias: String(conDif.length),
      montos: conDif.map((d) => `${monto(d.diferencia as string, d.moneda)} ${etiquetaMoneda(d.moneda)}`),
      precios: retenidos.size ? `${plural(retenidos.size, 'activo retenido', 'activos retenidos')}` : 'al día',
      preciosPunto: retenidos.size ? 'stale' : 'ok2',
      entregaEtiqueta: faltantes.length ? 'Faltan archivos' : tarde.length ? 'Tarde' : 'A tiempo',
      entregaChip: faltantes.length ? 'c-pend' : tarde.length ? 'c-wait' : 'c-ok',
      entregaSub: faltantes.length ? plural(faltantes.length, 'archivo sin recibir', 'archivos sin recibir') : tarde.length ? plural(tarde.length, 'archivo tarde', 'archivos tarde') : `${recibidas.length} de ${entregas.length} recibidos`,
      informe: 'Preliminar',
      informeChip: 'c-pend',
      actualizado: ultima ? fechaHora(ultima) : SIN_DATO,
      accion: estado === 'err' || estado === 'resp' || estado === 'wait',
      enProceso: estado === 'proc' || estado === 'stale',
      conciliado: estado === 'ok' || estado === 'ok2',
    }
  })
  return out.sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado] || a.nombre.localeCompare(b.nombre))
}

/** La misma fila con otro estado (lo usa la superposición de la sesión, src/datos/cierre-sesion.ts). */
export function conEstado(f: FilaCliente, estado: EstadoCliente): FilaCliente {
  return {
    ...f,
    estado,
    etiqueta: ETIQUETA_ESTADO[estado],
    chip: CHIP[estado],
    accion: estado === 'err' || estado === 'resp' || estado === 'wait',
    enProceso: estado === 'proc' || estado === 'stale',
    conciliado: estado === 'ok' || estado === 'ok2',
  }
}
/** Orden de la tabla: primero lo que requiere acción, luego por nombre. */
export const ordenarFilas = (xs: FilaCliente[]): FilaCliente[] =>
  [...xs].sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado] || a.nombre.localeCompare(b.nombre))

export type FiltroCliente = 'accion' | 'faltan' | 'proceso' | 'ok' | 'todos'
export const filtrar = (xs: FilaCliente[], f: FiltroCliente): FilaCliente[] =>
  xs.filter((x) => f === 'todos' || (f === 'accion' && x.accion) || (f === 'faltan' && x.faltan) || (f === 'proceso' && x.enProceso) || (f === 'ok' && x.conciliado))

export interface Conteos {
  accion: number
  faltan: number
  proceso: number
  ok: number
  todos: number
  alDia: number
}
export function conteos(xs: FilaCliente[]): Conteos {
  const n = (f: FiltroCliente) => filtrar(xs, f).length
  return { accion: n('accion'), faltan: n('faltan'), proceso: n('proceso'), ok: n('ok'), todos: xs.length, alDia: xs.filter((x) => x.conciliado || x.estado === 'stale').length }
}

/** Familias que requieren acción: el número del menú «Cierre de hoy». */
export const porRevisar = (): number => conteos(filas()).accion

export interface Leyenda {
  cls: string
  label: string
  n: string
}
export function leyenda(xs: FilaCliente[]): Leyenda[] {
  const orden: EstadoCliente[] = ['ok', 'ok2', 'stale', 'proc', 'wait', 'resp', 'err', 'pend']
  const l = orden.map((e) => ({ cls: e, label: ETIQUETA_ESTADO[e], n: String(xs.filter((x) => x.estado === e).length) }))
  return [...l, { cls: 'none', label: 'Fin de semana o feriado', n: '' }, { cls: 'fut', label: 'Aún no llega', n: '' }]
}

// ───────────────────────── mes y día ─────────────────────────

export interface Mes {
  id: string
  nombre: string
  sub: string
  conDato: boolean
}
const AL_DIA = new Set<string>(['ok', 'ok2', 'stale'])
/** Último día hábil del mes con estado registrado (el cierre de ese mes). */
function ultimoDiaHabil(mes: string): number {
  const dias = cabeceraMes(mes).map((d) => d.n)
  const f0 = DATOS.familias[0]?.id ?? ''
  return [...dias].reverse().find((n) => !['fds', 'feriado', undefined].includes(estadoDelDia(mes, f0, n))) ?? dias.length
}
export function meses(xs: FilaCliente[]): Mes[] {
  return DATOS.firma.cierres.slice(0, 4).map((c) => {
    const mes = c.slice(0, 7)
    const u = ultimoDiaHabil(mes)
    const alDia = xs.filter((f) => AL_DIA.has(estadoDelDia(mes, f.familiaId, u) ?? '')).length
    return {
      id: mes,
      nombre: mesLargo(c).split(' de ')[0]!.replace(/^./, (x) => x.toUpperCase()),
      sub: c === CORTE ? `${conteos(xs).alDia} de ${xs.length} al día` : `${alDia} de ${xs.length} al día al cierre`,
      conDato: true,
    }
  })
}

export interface CeldaMes {
  cls: string
  title: string
}
export interface DiaCabecera {
  n: number
  cls: string
}
export function cabeceraMes(mes: string): DiaCabecera[] {
  const [y, m] = mes.split('-').map(Number) as [number, number]
  const n = new Date(y, m, 0).getDate()
  return Array.from({ length: n }, (_, i) => {
    const dow = (new Date(y, m - 1, i + 1).getDay() + 6) % 7
    return { n: i + 1, cls: `${dow >= 5 ? 'we ' : ''}${mes === CORTE.slice(0, 7) && i + 1 === Number(CORTE.slice(8)) ? 'now' : ''}` }
  })
}
export function celdasMes(mes: string, f: FilaCliente): CeldaMes[] {
  return cabeceraMes(mes).map((d) => {
    const esCorte = mes === CORTE.slice(0, 7) && d.n === Number(CORTE.slice(8))
    if (esCorte) return { cls: f.estado, title: `${d.n} · ${f.nombre} · ${ETIQUETA_ESTADO[f.estado].toLowerCase()}` }
    const e = estadoDelDia(mes, f.familiaId, d.n)
    const iso = `${mes}-${String(d.n).padStart(2, '0')}`
    if (e === 'fds') return { cls: 'none', title: `${d.n} · fin de semana` }
    if (e === 'feriado') return { cls: 'none', title: `${d.n} · feriado · ${feriadoDe(iso) ?? ''}` }
    if (e && e in ETIQUETA_ESTADO) return { cls: e, title: `${d.n} · ${f.nombre} · ${ETIQUETA_ESTADO[e as EstadoCliente].toLowerCase()}` }
    return { cls: 'fut', title: `${d.n} · ${f.nombre} · aún no llega` }
  })
}

export interface CustodioDia {
  nombre: string
  sub: string
  faltan: boolean
  cuadros: string[]
  cuenta: string
}
export function custodiosDia(): CustodioDia[] {
  return DATOS.custodios.map((c) => {
    const es = DATOS.entregas.filter((e) => e.custodioId === c.id)
    const rec = es.filter(recibida)
    const falta = es.filter((e) => !recibida(e))
    const famsFalta = [
      ...new Set(
        falta.map((e) => {
          const cu = DATOS.cuentas.find((x) => x.id === e.cuentaId)
          return cu ? nombreFamilia(cu.familiaId).replace('Familia ', '') : SIN_DATO
        }),
      ),
    ]
    const ultima = mayor(rec.map((e) => e.recibidoEn ?? ''))
    return {
      nombre: custodio(c.id)?.nombre ?? c.nombre,
      sub: falta.length ? `faltan ${falta.length} · ${famsFalta.join(', ')}` : `completo${ultima ? ` · última ${fechaHora(ultima).slice(11)}` : ''}`,
      faltan: falta.length > 0,
      cuadros: es.map((e) => (recibida(e) ? 'ok' : 'pend')),
      cuenta: `${rec.length} de ${es.length}`,
    }
  })
}
export function totalCartolas(): string {
  const rec = DATOS.entregas.filter(recibida).length
  return `${rec} de ${DATOS.entregas.length} cartolas`
}

// ───────────────────────── preguntas y caso ─────────────────────────

export interface PreguntaTarjeta {
  familiaId: string
  /** Código del ítem de la cola (abre ese caso en el panel). */
  codigo: string
  /** La pregunta sigue esperando respuesta de la firma. */
  abierta: boolean
  chip: string
  estado: string
  vence: string
  quien: string
  texto: string
  meta: string
  tinte: string
}
const ESTADO_PREGUNTA: Record<string, [string, string]> = {
  esperando_cliente: ['Por responder', 'c-wait'],
  investigando: ['En revisión', 'c-proc'],
  resuelto: ['Resuelta', 'c-ok'],
  parcialmente_resuelto: ['Respondida · sigue descuadrado', 'c-resp'],
}
export function preguntas(): PreguntaTarjeta[] {
  return colaPara('equipo')
    .filter((i) => i.pregunta !== null && i.estado !== 'borrador' && i.familiaId !== null)
    .map((i) => {
      const [estado, chip] = ESTADO_PREGUNTA[i.estado] ?? [i.estado, 'c-pend']
      return {
        familiaId: i.familiaId as string,
        codigo: i.codigo,
        abierta: i.estado === 'esperando_cliente',
        chip,
        estado: estado as string,
        vence: `Abierta el ${fecha(i.abiertoEn.slice(0, 10))}`,
        quien: `${nombreFamilia(i.familiaId)} · ${i.codigo}`,
        texto: i.pregunta?.texto ?? SIN_DATO,
        meta: `${i.pregunta?.tipo ?? ''} · ${i.clase}`,
        tinte: `t-${chip.replace('c-', '')}`,
      }
    })
}
export const preguntasPorResponder = (): number => preguntas().filter((p) => p.estado === 'Por responder').length

export interface CasoVista {
  tiene: boolean
  titulo: string
  texto: string
  cajas: { k: string; v: string }[]
  evidencia: { nombre: string; hash: string }[]
  preguntaChip: string
  preguntaChipCls: string
  preguntaTexto: string
  qb: string
  codigo: string
}

export interface DetalleCliente {
  fila: FilaCliente
  caso: CasoVista
  textoSinCaso: string
  cuentasTotal: string
  cuentasPatrimonio: string
  precios: string
}

const PRIORIDAD_TIPO = (i: ItemCola) => (i.residual ? 0 : i.espera === 'cliente' ? 1 : 2)

/** Panel de un cliente. Con `codigo`, abre ese ítem de la cola (la pregunta que se tocó); si no, el más urgente. */
export function detalle(familiaId: string, codigo?: string | null): DetalleCliente | null {
  const fila = filas().find((x) => x.familiaId === familiaId)
  if (!fila) return null
  const propios = colaPara('equipo').filter((i) => i.familiaId === familiaId)
  const items = propios.filter((i) => i.estado !== 'resuelto').sort((a, b) => PRIORIDAD_TIPO(a) - PRIORIDAD_TIPO(b))
  const it = (codigo ? propios.find((i) => i.codigo === codigo) : undefined) ?? items[0] ?? null
  const dia = it?.cuentaDia ? DATOS.cuentasDia.find((d) => d.id === it.cuentaDia) : undefined
  let caso: CasoVista = { tiene: false, titulo: '', texto: '', cajas: [], evidencia: [], preguntaChip: '', preguntaChipCls: '', preguntaTexto: '', qb: '', codigo: '' }
  if (it) {
    const ev = DATOS.entregas
      .filter((e) => e.cuentaId === it.cuentaId && e.archivo !== null)
      .map((e) => ({ nombre: `${e.archivo?.nombre ?? ''} · ${e.tipoArchivo}`, hash: `sha256 ${e.archivo?.sha256.slice(0, 4)}…${e.archivo?.sha256.slice(-4)}` }))
    ev.push({ nombre: `Corrida ${DATOS.snapshot.runId} · ${dia?.id ?? 'sin cuenta-día'}`, hash: 'varenne' })
    const p = it.pregunta
    const [pEstado, pChip] = ESTADO_PREGUNTA[it.estado] ?? ['Por responder', 'c-wait']
    caso = {
      tiene: true,
      titulo: it.titulo,
      texto: it.detalle,
      cajas: [
        { k: 'Diferencia', v: it.residual ? `${monto(it.residual.monto, it.residual.moneda)} ${etiquetaMoneda(it.residual.moneda)} · ${fecha(it.residual.fecha)}` : dia ? diferenciaConEstado(dia) : 'No aplica' },
        { k: 'Tolerancia', v: dia ? `${monto(dia.tolerancia, dia.moneda)} ${etiquetaMoneda(dia.moneda)}` : 'No aplica' },
        { k: 'Etapa del cierre', v: dia?.etapa ?? 'No aplica' },
      ],
      evidencia: ev,
      preguntaChip: p ? pEstado : it.propuesta ? `Propuesta · certeza ${it.propuesta.certeza}` : 'Sin pregunta',
      preguntaChipCls: p ? pChip : 'c-proc',
      preguntaTexto: p ? `${p.texto}${p.respuesta ? ` Respuesta: ${p.respuesta}` : ` Si no responde: ${p.siNoResponde}`}` : it.propuesta ? it.propuesta.texto : 'varenne no preparó una pregunta para este caso.',
      qb: p && it.estado === 'esperando_cliente' ? 'qb-wait' : 'qb-resp',
      codigo: it.codigo,
    }
  }
  const e = fila.estado
  const textoSinCaso =
    e === 'pend'
      ? 'Falta una cartola del custodio: el cierre no avanza hasta que llegue. varenne avisa cuando se reciba.'
      : e === 'stale'
        ? 'Cuadró, pero hay precios retenidos por la política: la valorización lleva la marca de desfasado mientras tanto.'
        : e === 'proc'
          ? 'La conciliación está en curso y no tiene ítems abiertos.'
          : 'Nada requiere tu atención en este cliente.'
  return { fila, caso, textoSinCaso, cuentasTotal: fila.cuentas, cuentasPatrimonio: fila.patrimonio, precios: fila.precios }
}

export const rotuloCorrida = (): string => `Corrida ${DATOS.snapshot.runId} · generada ${fechaHora(DATOS.snapshot.generadoEn)} · cierre ${fecha(CORTE)}`
export const tituloDia = (): string => 'Cierre del corte'
export const subDia = (): string => `Cartolas del corte ${fecha(CORTE)} · recibidas hasta el ${fechaCorta(DATOS.snapshot.generadoEn.slice(0, 10))}`
export const nombreItem = (c: string | null) => itemPara('equipo', c)
