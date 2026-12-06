// Insights de /bpo/riesgos para las firmas sin incidencias redactadas a mano (Arrayán, Canelo, Peumo): las mismas seis
// áreas que Quillay (recepción, conciliación, equipo, equivalencias, precios, estado del dato), contadas desde los datos
// de la firma al corte. Solo cuenta, filtra y da formato: los montos son los que trae cada cuenta-día.
import { fecha, numero } from '@/varenne/formato'
import type { CuentaDia, DatosApex, ItemCola } from '@/varenne/tipos'

export interface Barra {
  d: string
  v: string
  w: string
  c: string
}
export interface Incidencia {
  id: string
  lvl: 'alto' | 'medio' | 'bajo'
  chip: string
  sev: string
  area: string
  owner: string
  since: string
  t: string
  e: string
  m: string
  bars: Barra[]
  chartLbl: string
  src: string
  ba: { k: string; v: string }[]
  rec: string
  recs: { r: string; c: string; f: string; d: string }[]
}

const n = (x: number) => numero(String(x))
const NIVEL = {
  alto: { chip: 'chip-err', sev: 'Riesgo alto' },
  medio: { chip: 'chip-warn', sev: 'Riesgo medio' },
  bajo: { chip: 'chip-ok', sev: 'Riesgo bajo' },
} as const
const ESTADO: Record<ItemCola['estado'], string> = {
  abierto: 'abierto',
  investigando: 'en investigación',
  esperando_aprobacion: 'espera la aprobación del Head del BPO',
  esperando_cliente: 'espera al cliente',
  parcialmente_resuelto: 'resuelto en parte',
  resuelto: 'resuelto',
  borrador: 'borrador',
}
const VEREDICTO: Record<CuentaDia['veredicto'], string> = {
  CUADRA_SIN_TOQUE: 'cuadra',
  CUADRA_CON_TOQUE: 'cuadra con ajuste',
  CON_RESIDUAL_ACEPTADO: 'residual aceptado',
  DESCUADRA: 'no cuadra',
  SIN_EVALUAR: 'sin evaluar',
}

function barras(xs: { d: string; v: number; alerta?: boolean }[]): Barra[] {
  const max = Math.max(1, ...xs.map((x) => x.v))
  return xs.map((x) => ({ d: x.d, v: n(x.v), w: `${Math.round((x.v / max) * 100)}%`, c: x.alerta ? 'w' : '' }))
}
const desde = (iso: string) => fecha(iso.slice(0, 10)).slice(0, 5)
const plural = (k: number, uno: string, varios: string) => `${n(k)} ${k === 1 ? uno : varios}`

export function incidenciasDe(d: DatosApex): Incidencia[] {
  const corte = fecha(d.firma.corte)
  const per = d.firma.perimetro
  const custodio = (id: string) => d.custodios.find((c) => c.id === id)?.nombre ?? id
  const cuenta = (id: string | null) => d.cuentas.find((c) => c.id === id)
  const familia = (id: string | null) => d.familias.find((f) => f.id === id)?.nombre ?? '—'
  const persona = (id: string | null) => d.personas.find((p) => p.id === id)?.nombre ?? 'Sin asignar'
  const instrumento = (id: string | null) => d.instrumentos.find((i) => i.id === id)?.nombre ?? '—'
  const etiqueta = (cuentaId: string | null) => {
    const c = cuenta(cuentaId)
    return c ? `${custodio(c.custodioId)} ${c.referencia}` : '—'
  }
  const abiertos = d.cola.filter((i) => i.estado !== 'resuelto' && i.estado !== 'borrador')
  const equipo = d.personas.filter((p) => p.id === 'P-01' || p.id === 'P-02' || p.id === 'P-03')
  const menosCargado = () =>
    [...equipo].sort((a, b) => abiertos.filter((i) => i.asignadoA === a.id).length - abiertos.filter((i) => i.asignadoA === b.id).length)[0]
      ?.nombre ?? 'Sin asignar'
  const fechaCaso = (i: ItemCola) => fecha(i.abiertoEn.slice(0, 10))
  const masAntiguo = (xs: ItemCola[]) => [...xs].sort((a, b) => a.abiertoEn.localeCompare(b.abiertoEn))[0]
  const out: Incidencia[] = []
  const push = (lvl: Incidencia['lvl'], x: Omit<Incidencia, 'lvl' | 'chip' | 'sev' | 'id'>) =>
    out.push({ id: `i${out.length + 1}`, lvl, ...NIVEL[lvl], ...x })

  // 1 · Recepción
  {
    const ents = d.entregas
    const fuera = ents.filter((e) => e.recepcion !== 'a_tiempo')
    const faltan = fuera.filter((e) => e.recepcion === 'faltante')
    const tarde = fuera.filter((e) => e.recepcion === 'tarde')
    const fams = new Set(fuera.map((e) => cuenta(e.cuentaId)?.familiaId))
    const porCus = d.custodios.map((c) => ({ d: c.nombre, v: fuera.filter((e) => e.custodioId === c.id).length }))
    const peor = [...porCus].sort((a, b) => b.v - a.v)[0]
    const limpio = porCus.filter((c) => c.v === 0)
    const casos = abiertos.filter((i) => i.tipo === 'file_missing')
    const t =
      faltan.length > 0
        ? `${custodio(faltan[0]!.custodioId)} no envió la cartola de ${faltan[0]!.tipoArchivo} de ${familia(cuenta(faltan[0]!.cuentaId)?.familiaId ?? null)}${tarde.length ? ` y hay ${plural(tarde.length, 'archivo', 'archivos')} con retraso` : ''}.`
        : tarde.length > 0
          ? `${plural(tarde.length, 'archivo llegó', 'archivos llegaron')} fuera de la ventana de entrega.`
          : 'Todos los archivos del corte llegaron dentro de la ventana.'
    push(faltan.length ? 'alto' : tarde.length ? 'medio' : 'bajo', {
      area: 'Recepción',
      owner: persona(casos[0]?.asignadoA ?? null) === 'Sin asignar' ? menosCargado() : persona(casos[0]!.asignadoA),
      since: casos[0] ? desde(casos[0].abiertoEn) : corte.slice(0, 5),
      t,
      e: [
        faltan.length
          ? `Sin recibir: ${faltan.map((e) => `${e.tipoArchivo} ${etiqueta(e.cuentaId)}`).join(', ')}${casos.length ? ` (caso ${casos.map((i) => i.codigo).join(', ')})` : ''}.`
          : '',
        tarde.length ? `Con retraso: ${tarde.map((e) => `${e.tipoArchivo} ${etiqueta(e.cuentaId)}`).join(', ')}.` : '',
        limpio.length ? `${limpio.map((c) => c.d).join(' y ')} entregó todo a tiempo.` : '',
      ]
        .filter(Boolean)
        .join(' '),
      m: `${n(fuera.length)} de ${n(ents.length)} archivos fuera de plazo · ${plural(fams.size, per.singular, per.plural)} · fuente: entregas del corte ${corte}`,
      bars: barras(porCus.map((c) => ({ ...c, alerta: c === peor && c.v > 0 }))),
      chartLbl: 'Archivos fuera de plazo por custodio',
      src: `Archivos del corte ${corte}`,
      ba: [
        { k: 'Fuera de plazo', v: `${n(fuera.length)} de ${n(ents.length)}` },
        { k: 'Sin recibir', v: n(faltan.length) },
        { k: 'Con retraso', v: n(tarde.length) },
      ],
      rec: faltan.length
        ? `Pedir a ${custodio(faltan[0]!.custodioId)} la cartola de ${faltan[0]!.tipoArchivo} de la cuenta ${cuenta(faltan[0]!.cuentaId)?.referencia ?? ''} y revisar la ventana de entrega con los custodios atrasados.`
        : 'Mantener el seguimiento de la ventana de entrega con cada custodio.',
      recs: fuera.map((e) => ({
        r: `${e.tipoArchivo === 'saldos' ? 'Saldos' : 'Movimientos'} ${etiqueta(e.cuentaId)}`,
        c: familia(cuenta(e.cuentaId)?.familiaId ?? null),
        f: e.recibidoEn ? fecha(e.recibidoEn.slice(0, 10)) : corte,
        d: e.recibidoEn ? `recibido ${e.recibidoEn.slice(11, 16)} · con retraso` : 'no recibido',
      })),
    })
  }

  // 2 · Conciliación
  {
    const cds = d.cuentasDia
    const no = cds.filter((c) => c.veredicto === 'DESCUADRA')
    const sin = cds.filter((c) => c.veredicto === 'SIN_EVALUAR')
    const cuadran = cds.filter((c) => c.veredicto.startsWith('CUADRA') || c.veredicto === 'CON_RESIDUAL_ACEPTADO')
    const ajuste = cds.filter((c) => c.veredicto === 'CUADRA_CON_TOQUE')
    const malas = [...no, ...sin]
    const fams = new Set(malas.map((c) => c.familiaId))
    const dif = (c: CuentaDia) =>
      c.diferencia === null ? '' : ` · ${numero(c.diferencia, c.moneda === 'CLP' ? 0 : 2, true)} ${c.moneda}`
    const item = (c: CuentaDia) => d.cola.find((i) => c.itemIds.includes(i.codigo))
    const resp = no.map((c) => item(c)?.asignadoA ?? null)
    push(no.length ? 'alto' : sin.length ? 'medio' : 'bajo', {
      area: 'Conciliación',
      owner: persona(resp.find((r) => r !== null) ?? null),
      since: corte.slice(0, 5),
      t: malas.length
        ? `${n(malas.length)} de ${n(cds.length)} cuentas no se pueden dar por cuadradas: ${n(no.length)} no ${no.length === 1 ? 'cuadra' : 'cuadran'} y ${n(sin.length)} aún no se ${sin.length === 1 ? 'evalúa' : 'evalúan'}.`
        : `Las ${n(cds.length)} cuentas del corte cuadran.`,
      e: [
        no.length ? `No cuadran: ${no.map((c) => `${etiqueta(c.cuentaId)}${dif(c)}`).join(', ')}.` : '',
        sin.length ? `Sin evaluar: ${sin.map((c) => etiqueta(c.cuentaId)).join(', ')}.` : '',
        'Ninguna se completa con cero.',
      ]
        .filter(Boolean)
        .join(' '),
      m: `${plural(malas.length, 'cuenta', 'cuentas')} · ${plural(fams.size, per.singular, per.plural)} · fuente: conciliación del corte ${corte}`,
      bars: barras([
        { d: 'Cuadran', v: cuadran.length },
        { d: 'No cuadran', v: no.length, alerta: no.length > 0 },
        { d: 'Sin evaluar', v: sin.length },
      ]),
      chartLbl: 'Cuentas del corte por resultado',
      src: `Conciliación del corte ${corte}`,
      ba: [
        { k: 'Cuadran', v: `${n(cuadran.length)} de ${n(cds.length)}` },
        { k: 'Con ajuste', v: n(ajuste.length) },
        { k: 'Por revisar', v: n(malas.length) },
      ],
      rec: malas.length
        ? 'Cerrar primero las cuentas que no cuadran (tienen caso en la cola) y pedir lo que falta para evaluar las demás.'
        : 'Sin acciones pendientes de conciliación.',
      recs: malas.map((c) => ({
        r: etiqueta(c.cuentaId),
        c: familia(c.familiaId),
        f: fecha(c.corte),
        d: `${VEREDICTO[c.veredicto]}${dif(c)}${item(c) ? ` · ${item(c)!.codigo}` : ''}`,
      })),
    })
  }

  // 3 · Equipo
  {
    const sinDueno = abiertos.filter((i) => i.asignadoA === null)
    const carga = equipo
      .map((p) => ({ d: p.nombre, v: abiertos.filter((i) => i.asignadoA === p.id).length, id: p.id }))
      .sort((a, b) => b.v - a.v)
    const top = carga[0]
    const deTop = abiertos.filter((i) => i.asignadoA === top?.id)
    const otros = carga.slice(1).filter((c) => c.v > 0)
    push(sinDueno.length ? 'medio' : 'bajo', {
      area: 'Equipo',
      owner: carga[carga.length - 1]?.d ?? 'Sin asignar',
      since: corte.slice(0, 5),
      t: `${top?.d ?? 'El equipo'} tiene ${n(top?.v ?? 0)} de los ${n(abiertos.length)} casos abiertos${sinDueno.length ? `, y ${plural(sinDueno.length, 'caso sigue', 'casos siguen')} sin responsable` : ''}.`,
      e: `${otros.map((c) => `${c.d} tiene ${n(c.v)}`).join(' y ') || 'Nadie más tiene casos'}. De los de ${top?.d.split(' ')[0] ?? ''}, ${Object.entries(
        deTop.reduce<Record<string, number>>((a, i) => ({ ...a, [ESTADO[i.estado]]: (a[ESTADO[i.estado]] ?? 0) + 1 }), {}),
      )
        .map(([k, v]) => `${n(v)} ${v === 1 ? k : k.replace(/^espera /, 'esperan ').replace(/^abierto$/, 'abiertos')}`)
        .join(', ')
        .replace(/, ([^,]*)$/, ' y $1')}.`,
      m: `${plural(abiertos.length, 'caso abierto', 'casos abiertos')} · fuente: cola de casos al corte ${corte}`,
      bars: barras([...carga, { d: 'Sin asignar', v: sinDueno.length, alerta: sinDueno.length > 0 }].map((c, k) => ({ ...c, alerta: k === 0 || ('alerta' in c && c.alerta) }))),
      chartLbl: 'Casos abiertos por persona',
      src: 'Casos abiertos de la cola (sin resueltos ni borradores)',
      ba: [
        { k: 'Casos abiertos', v: n(abiertos.length) },
        { k: `De ${top?.d.split(' ')[0] ?? ''}`, v: n(top?.v ?? 0) },
        { k: 'Sin asignar', v: n(sinDueno.length) },
      ],
      rec: sinDueno.length
        ? `Asignar los ${plural(sinDueno.length, 'caso', 'casos')} sin responsable a ${carga[carga.length - 1]?.d ?? 'el equipo'} antes de sumar casos a ${top?.d.split(' ')[0] ?? ''}.`
        : 'La carga está asignada; revisar el equilibrio en la próxima reunión del equipo.',
      recs: deTop.map((i) => ({ r: `${i.codigo} · ${i.titulo.toLowerCase()}`, c: familia(i.familiaId), f: fechaCaso(i), d: ESTADO[i.estado] })),
    })
  }

  // 4 · Equivalencias
  {
    const map = abiertos.filter((i) => i.tipo === 'mapping_required' || i.tipo === 'mapping_ambiguous')
    const amb = map.filter((i) => i.tipo === 'mapping_ambiguous')
    const sinDueno = map.filter((i) => i.asignadoA === null)
    const espera = map.filter((i) => i.estado === 'esperando_cliente')
    const primero = amb[0] ?? map[0]
    push(sinDueno.length ? 'medio' : 'bajo', {
      area: 'Equivalencias',
      owner: persona(primero?.asignadoA ?? null) === 'Sin asignar' ? menosCargado() : persona(primero!.asignadoA),
      since: primero ? desde(primero.abiertoEn) : corte.slice(0, 5),
      t: map.length
        ? `${plural(map.length, 'caso de equivalencias sigue abierto', 'casos de equivalencias siguen abiertos')}${sinDueno.length ? ` y ${n(sinDueno.length)} no ${sinDueno.length === 1 ? 'tiene' : 'tienen'} responsable` : ''}.`
        : 'Todas las glosas del corte tienen una regla única.',
      e: map.length
        ? `${map.map((i) => `${i.codigo} (${familia(i.familiaId)}, ${etiqueta(i.cuentaId)}) ${ESTADO[i.estado]}`).join('; ')}. Mientras no se elija la regla, el movimiento no se clasifica.`
        : 'Sin casos de equivalencias en la cola.',
      m: `${plural(map.length, 'caso de equivalencias abierto', 'casos de equivalencias abiertos')} · fuente: cola de casos al corte ${corte}`,
      bars: barras([
        { d: 'Calza con dos reglas', v: amb.length, alerta: amb.length > 0 },
        { d: 'Sin regla', v: map.length - amb.length },
      ]),
      chartLbl: 'Casos de equivalencias por causa',
      src: 'Casos de equivalencias abiertos en la cola',
      ba: [
        { k: 'Casos abiertos', v: n(map.length) },
        { k: 'Sin responsable', v: n(sinDueno.length) },
        { k: 'Esperan al cliente', v: n(espera.length) },
      ],
      rec: map.length ? 'Elegir la regla de los casos sin responsable en Equivalencias y pedir a la firma lo que falta.' : 'Sin acciones pendientes.',
      recs: map.map((i) => ({
        r: `${i.codigo} · ${i.titulo}`,
        c: familia(i.familiaId),
        f: fechaCaso(i),
        d: `${ESTADO[i.estado]} · ${i.asignadoA ? persona(i.asignadoA) : 'sin asignar'}`,
      })),
    })
  }

  // 5 · Precios
  {
    const px = d.precios
    const obs = px.filter((p) => p.categoria !== 'OK')
    const antiguo = [...obs].sort((a, b) => a.fecha.localeCompare(b.fecha))[0]
    const casos = abiertos.filter((i) => i.tipo === 'price_stale_over_policy' || i.tipo === 'quality_control_failed' || i.tipo === 'valuation_blocked')
    const CAT: Record<string, string> = { DESFASADO: 'Desfasado', ARRASTRADO: 'Arrastrado', INCOHERENTE: 'Incoherente', SIN_TESTIGO: 'Sin segunda fuente', SIN_PRECIO: 'Sin precio' }
    const cats = [...new Set(obs.map((p) => p.categoria))]
    const caso = (insId: string) => d.cola.find((i) => i.instrumentoId === insId)
    push(obs.length ? 'medio' : 'bajo', {
      area: 'Precios',
      owner: persona(casos[0]?.asignadoA ?? null) === 'Sin asignar' ? menosCargado() : persona(casos[0]!.asignadoA),
      since: casos[0] ? desde(masAntiguo(casos)!.abiertoEn) : corte.slice(0, 5),
      t: obs.length
        ? `${n(obs.length)} de ${n(px.length)} precios del corte tienen una observación; el más antiguo es del ${fecha(antiguo!.fecha)}.`
        : `Los ${n(px.length)} precios del corte están sin observaciones.`,
      e: obs.length
        ? obs.map((p) => `${instrumento(p.instrumentoId)}: ${(CAT[p.categoria] ?? p.categoria).toLowerCase()} (precio del ${fecha(p.fecha)})`).join('; ') + '.'
        : 'Todos los precios tienen fecha del corte y una segunda fuente.',
      m: `${plural(obs.length, 'instrumento', 'instrumentos')} · fuente: precios del corte ${corte}`,
      bars: barras(cats.map((c) => ({ d: CAT[c] ?? c, v: obs.filter((p) => p.categoria === c).length }))),
      chartLbl: 'Precios con observación por categoría',
      src: `Precios del corte ${corte}`,
      ba: [
        { k: 'Con observación', v: `${n(obs.length)} de ${n(px.length)}` },
        { k: 'Más antiguo', v: antiguo ? fecha(antiguo.fecha) : corte },
        { k: 'Casos abiertos', v: n(casos.length) },
      ],
      rec: obs.length ? 'Pedir el valor vigente a las fuentes de los precios desfasados y revisar en Precios los ajustes que esperan aprobación.' : 'Sin acciones pendientes.',
      recs: obs.map((p) => ({
        r: instrumento(p.instrumentoId),
        c: (CAT[p.categoria] ?? p.categoria).toLowerCase(),
        f: fecha(p.fecha),
        d: caso(p.instrumentoId) ? `${caso(p.instrumentoId)!.codigo} · ${ESTADO[caso(p.instrumentoId)!.estado]}` : 'sin caso en la cola',
      })),
    })
  }

  // 6 · Estado del dato
  {
    const cds = d.cuentasDia
    const cuadran = cds.filter((c) => c.veredicto.startsWith('CUADRA') || c.veredicto === 'CON_RESIDUAL_ACEPTADO')
    const definitivas = cds.filter((c) => c.estadoDato === 'reconciled')
    const provCuadra = cuadran.filter((c) => c.estadoDato !== 'reconciled')
    push(provCuadra.length ? 'bajo' : 'bajo', {
      area: 'Estado del dato',
      owner: menosCargado(),
      since: corte.slice(0, 5),
      t: provCuadra.length
        ? `${plural(provCuadra.length, 'cuenta cuadra', 'cuentas cuadran')} pero su dato sigue provisional: ${n(cuadran.length)} cuadran y ${n(definitivas.length)} tienen dato definitivo.`
        : `Las ${n(cuadran.length)} cuentas que cuadran tienen dato definitivo.`,
      e: provCuadra.length
        ? `${provCuadra.map((c) => `${etiqueta(c.cuentaId)} (${familia(c.familiaId)})`).join(', ')} cuadra con la cartola, pero su valorización aún no es definitiva. Se cuenta como cuadrada, no como definitiva.`
        : 'Nada que separar entre cuadrado y definitivo.',
      m: `${plural(provCuadra.length, 'cuenta', 'cuentas')} · fuente: conciliación del corte ${corte}`,
      bars: barras([
        { d: 'Cuadran', v: cuadran.length },
        { d: 'Dato definitivo', v: definitivas.length },
      ]),
      chartLbl: 'Cuentas que cuadran y con dato definitivo',
      src: `Conciliación del corte ${corte}`,
      ba: [
        { k: 'Cuadran', v: n(cuadran.length) },
        { k: 'Definitivas', v: n(definitivas.length) },
        { k: 'Provisional que cuadra', v: n(provCuadra.length) },
      ],
      rec: provCuadra.length ? 'Confirmar la valorización de estas cuentas antes de liberar sus cartolas.' : 'Sin acciones pendientes.',
      recs: provCuadra.map((c) => ({
        r: etiqueta(c.cuentaId),
        c: familia(c.familiaId),
        f: fecha(c.corte),
        d: `cuadra · provisional${c.itemIds[0] ? ` · ${c.itemIds[0]}` : ''}`,
      })),
    })
  }
  return out
}
