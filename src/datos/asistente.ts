// Ask varenne: preguntas sugeridas por lado y respuestas armadas SOLO con los selectores que ya usan las pantallas
// (vistas*.ts y los .datos.ts de cada pantalla). No calcula importes: lee, cuenta y da formato. Cada respuesta dice dónde
// verla (ruta interna) y su corte. Sin backend: el texto libre lo resuelve el intérprete de asistente-interprete.ts.
import { etiquetaMoneda, fecha, fechaHora, millones, plural, porcentaje } from '@/varenne/formato'
import type { ClaseRaiz } from '@/varenne/tipos'
import { ETIQUETA_CLASE, alcancePorClave, compararDecimal, cuenta as cuentaDe, nombreFamilia } from '@/varenne/lectura'
import { CORTE, FIRMA, resumenPorMoneda } from './vistas'
import { titular, graficoPatrimonio, MONEDAS } from './vistas-head'
import { vistaCartola, SEL_INICIAL } from './vistas-cartola-cliente'
import { filas as filasClientes, preguntas, preguntasPorResponder } from './vistas-main'
import { DATOS, ETIQUETA_TIPO_ARCHIVO, cuadra, cuentasSinCuadrar, diferenciaTexto, etiquetaCuenta, toleranciaTexto } from './vistas-bpo'
import { ACCIONES, LIBERADAS, TOTAL_CUENTAS } from '@/pantallas/bpo/Main.datos'
import { controles } from '@/pantallas/bpo/Conciliacion.datos'
import { CONTROLES, EXCEPCIONES, NOMBRE_PESTANA, type Pestana } from '@/pantallas/bpo/QA.datos'
import {
  ROTULO_CORTE,
  mayorAbs,
  normalizar,
  proporcion,
  proporcionConteo,
  chipsCuadre,
  chipsEntregas,
  r,
  serieGrafico,
  textoSerie,
  type Bloque,
  type Lado,
  type Respuesta,
} from './asistente-base'
import { corregir, interpretar, type Intencion } from './asistente-interprete'
import { REF, rangoPolitica, refAlcance } from './referencias'

export { ROTULO_CORTE, normalizar, type Bloque, type Lado, type Respuesta }

export interface Pregunta {
  id: string
  texto: string
  /** Palabras clave ya normalizadas (minúsculas, sin acentos). */
  claves: string[]
  responder: () => Respuesta
}

export const ladoDeRuta = (ruta: string): Lado => (ruta.startsWith('/bpo') ? 'bpo' : 'cliente')

// ───────────────────────── cliente ─────────────────────────

const carteraInicial = vistaCartola(SEL_INICIAL)
const nombreCarteraInicial = carteraInicial.titulo.split(' rindió ')[0] ?? carteraInicial.titulo

const PREGUNTAS_CLIENTE: Pregunta[] = [
  {
    id: 'patrimonio',
    texto: '¿Cuánto es el patrimonio y cómo cambió en noviembre?',
    claves: ['patrimonio', 'aum', 'cambio', 'cambiaron', 'noviembre', 'aportes', 'cuanto tengo', 'variacion', 'evolucion'],
    responder: () => {
      const t = titular()
      const graficos = MONEDAS.map((m) => graficoPatrimonio(m)).filter((g) => g !== null)
      const rs = resumenPorMoneda('organizacion')
      // Mayores familias por moneda (patrimonio y peso persistidos en el alcance de la firma).
      const familias = rs.map((x) => {
        const cs = [...x.componentes].sort((p, q) => compararDecimal(q.patrimonio, p.patrimonio)).slice(0, 5)
        const max = mayorAbs(cs.map((c) => c.patrimonio))
        return {
          x,
          filas: cs.map((c) => ({ etiqueta: alcancePorClave(c.clave)?.nombre ?? c.clave, valor: millones(c.patrimonio, x.moneda), proporcion: proporcion(c.patrimonio, max) })),
          resto: x.componentes.length - cs.length,
        }
      })
      return r(
        [
          t.titulo,
          ...graficos.map((g) => `${g.titulo} En ${g.resumenMes}.`),
          ...familias.map(
            ({ x, filas, resto }) =>
              `Mayores familias en ${etiquetaMoneda(x.moneda)} (de ${plural(x.componentes.length, 'familia', 'familias')}, ${plural(x.carteras, 'cartera', 'carteras')}): ${filas.map((f) => `${f.etiqueta} ${f.valor}`).join(' · ')}${resto > 0 ? ` y ${resto} más` : ''}.`,
          ),
        ],
        '/cliente/head',
        'Head › Inicio (elige CLP o USD)',
        [
          { tipo: 'kpis', items: rs.map((x) => ({ rotulo: `Patrimonio en ${etiquetaMoneda(x.moneda)}`, valor: millones(x.patrimonio, x.moneda), nota: plural(x.carteras, 'cartera', 'carteras') })) },
          ...rs.map((x) => serieGrafico(`Patrimonio en ${etiquetaMoneda(x.moneda)}, últimos ${x.serie.length} cierres`, x.serie, (v) => millones(v, x.moneda))),
          ...familias.map(
            ({ x, filas, resto }): Bloque => ({
              tipo: 'barras',
              titulo: `Mayores familias en ${etiquetaMoneda(x.moneda)}`,
              filas,
              ...(resto > 0 ? { nota: `y ${resto} más` } : {}),
            }),
          ),
        ],
      )
    },
  },
  {
    id: 'rentabilidad',
    texto: `¿Cuánto rindió ${nombreCarteraInicial} en noviembre?`,
    claves: ['rentabilidad', 'rindio', 'rinde', 'rendimiento', 'twr', 'retorno', 'cartera'],
    responder: () => {
      const v = vistaCartola(SEL_INICIAL)
      const ks = [1, 0, 4].map((i) => v.kpis[i]).filter((k) => k !== undefined)
      const valor = (k: (typeof ks)[number]) => `${k.v}${k.u ? ` ${k.u}` : ''}`
      const serie = serieGrafico(`Patrimonio de ${nombreCarteraInicial}, últimos ${v.evo.puntos.length} cierres`, v.evo.puntos, (x) => millones(x, v.moneda))
      return r(
        [v.titulo, ...ks.map((k) => `${k.l}: ${valor(k)} (${k.s}).`), textoSerie(serie)],
        '/cliente/cartola',
        'Operación › Cartolas › Cartola 360',
        [{ tipo: 'kpis', items: ks.map((k) => ({ rotulo: k.l, valor: valor(k), nota: k.s })) }, serie],
      )
    },
  },
  {
    id: 'politica',
    texto: '¿Qué carteras están fuera de la política?',
    claves: ['politica', 'fuera', 'limite', 'mandato', 'desvio', 'cumplimiento', 'objetivo'],
    responder: () => {
      // Desvíos contra los rangos de la política vigente (src/datos/extra/referencias.json), por cartera en su moneda base.
      const filas = DATOS.carteras.map((c) => {
        const d = refAlcance(`cartera:${c.id}`, c.monedaBase)
        const fuera = Object.entries(d?.desvios ?? {}).filter(([, x]) => x.estado !== 'dentro') as [ClaseRaiz, { desvio: string; estado: string }][]
        return { c, fuera }
      })
      const fuera = filas.filter((f) => f.fuera.length > 0)
      const pol = Object.values(REF.politica)[0]
      const detalle = (f: (typeof filas)[number]) =>
        f.fuera
          .map(([k, x]) => {
            const rg = rangoPolitica(f.c.perfilId, k)
            return `${ETIQUETA_CLASE[k].toLowerCase()} ${x.estado === 'sobre' ? 'sobre' : 'bajo'} el rango${rg ? ` (${rg.min}–${rg.max} %)` : ''} por ${porcentaje(x.desvio.replace('-', ''), 1)}`
          })
          .join('; ')
      return r(
        [
          `${plural(fuera.length, 'cartera tiene', 'carteras tienen')} al menos una clase fuera del rango de la política${pol ? ` ${pol.version}` : ''}; ${filas.length - fuera.length} de ${filas.length} están dentro en todas sus clases.`,
          ...fuera.slice(0, 8).map((f) => `${f.c.nombre} (${f.c.codigo}): ${detalle(f)}.`),
          ...(fuera.length > 8 ? [`… y ${fuera.length - 8} más.`] : []),
        ],
        '/cliente/carteras',
        'Operación › Cartolas › Carteras',
        [
          { tipo: 'progreso', rotulo: 'Carteras dentro de la política', valor: `${filas.length - fuera.length} de ${filas.length}`, proporcion: proporcionConteo(filas.length - fuera.length, filas.length) },
          {
            tipo: 'lista',
            titulo: 'Fuera de rango',
            items: fuera.slice(0, 8).map((f) => ({ texto: `${f.c.nombre} (${f.c.codigo})`, detalle: detalle(f), chips: [{ texto: plural(f.fuera.length, 'clase fuera', 'clases fuera'), tono: 'aviso' as const }] })),
          },
        ],
      )
    },
  },
  {
    id: 'preguntas',
    texto: '¿Qué preguntas me tiene pendientes varenne?',
    claves: ['pregunta', 'preguntas', 'pendiente', 'pendientes', 'responder', 'respuesta', 'esperan', 'piden'],
    responder: () => {
      const xs = preguntas()
      const por = xs.filter((p) => p.estado === 'Por responder')
      return r(
        [
          `${plural(preguntasPorResponder(), 'pregunta espera', 'preguntas esperan')} tu respuesta (de ${plural(xs.length, 'pregunta', 'preguntas')} abiertas o resueltas en el corte):`,
          ...por.map((p) => `${p.quien}: ${p.texto}`),
        ],
        '/cliente/main',
        'Operación › Cierre de hoy · Preguntas de varenne',
        [
          {
            tipo: 'kpis',
            items: [
              { rotulo: 'Esperan tu respuesta', valor: String(preguntasPorResponder()) },
              { rotulo: 'Preguntas en el corte', valor: String(xs.length), nota: 'abiertas o resueltas' },
            ],
          },
          { tipo: 'lista', items: por.map((p) => ({ texto: p.texto, detalle: p.quien, chips: [{ texto: p.estado, tono: 'aviso' }] })) },
        ],
      )
    },
  },
  {
    id: 'diferencias',
    texto: '¿Qué diferencias de conciliación hay?',
    claves: ['diferencia', 'diferencias', 'conciliacion', 'concilia', 'descuadre', 'descuadra', 'no cuadra'],
    responder: () => {
      const con = filasClientes().filter((f) => f.estado === 'err')
      return r(
        con.length === 0
          ? ['Ningún cliente tiene diferencias de conciliación en el corte.']
          : [
              `${plural(con.length, 'cliente tiene', 'clientes tienen')} diferencias de conciliación:`,
              ...con.map((f) => `${f.nombre}: ${plural(f.montos.length, 'diferencia', 'diferencias')} (${f.montos.join(' y ')}) · cuentas cerradas ${f.cuentas}.`),
            ],
        '/cliente/main',
        'Operación › Cierre de hoy · tabla de clientes',
        con.length === 0
          ? [{ tipo: 'estado', chips: [{ texto: 'Sin diferencias', tono: 'ok' }] }]
          : [
              { tipo: 'kpis', items: [{ rotulo: 'Clientes con diferencias', valor: String(con.length) }] },
              {
                tipo: 'lista',
                items: con.map((f) => ({
                  texto: f.nombre,
                  detalle: `${f.montos.join(' y ')} · cuentas cerradas ${f.cuentas}`,
                  chips: [{ texto: plural(f.montos.length, 'diferencia', 'diferencias'), tono: 'error' }],
                })),
              },
            ],
      )
    },
  },
]

// ───────────────────────── equipo BPO ─────────────────────────


const ABIERTAS = ['open', 'esc']
const nombreControl = (id: string): string => Object.values(CONTROLES).flat().find((c) => c.id === id)?.name ?? id

function porQueNoCuadra(cuentaDiaId: string): Respuesta | null {
  const c = controles().find((x) => x.cuentaDiaId === cuentaDiaId)
  const cd = DATOS.cuentasDia.find((x) => x.id === cuentaDiaId)
  if (!c || !cd) return null
  return r([`${c.name} · ${c.cli}: ${c.lbl.toLowerCase()}.`, c.why], '/bpo/conciliacion', 'Equipo › Cierre › Conciliación · Control del proceso', [
    { tipo: 'estado', chips: [{ texto: c.lbl, tono: cd.veredicto === 'DESCUADRA' ? 'error' : 'aviso' }] },
    { tipo: 'kpis', items: [{ rotulo: 'Diferencia', valor: diferenciaTexto(cd) }, { rotulo: 'Tolerancia', valor: toleranciaTexto(cd) }] },
  ], 2)
}

const primeraSinCuadrar = controles().find((c) => c.cuentaDiaId !== null)

const PREGUNTAS_BPO: Pregunta[] = [
  {
    id: 'pendientes',
    texto: '¿Qué tengo pendiente hoy?',
    claves: ['pendiente', 'pendientes', 'hoy', 'cola', 'tareas', 'mi dia', 'que hago', 'tengo'],
    responder: () => {
      const xs = ACCIONES.slice(0, 5)
      return r(
        [
          `Tu lista trae ${plural(xs.length, 'pendiente', 'pendientes')} de la cola:`,
          ...xs.map((a) => `${a.t} · ${a.cli}.`),
          `Liberadas ${LIBERADAS} de ${TOTAL_CUENTAS} cuentas-día.`,
        ],
        '/bpo/main',
        'Equipo › Mi día · Tus pendientes',
        [
          { tipo: 'progreso', rotulo: 'Cuentas-día liberadas', valor: `${LIBERADAS} de ${TOTAL_CUENTAS}`, proporcion: proporcionConteo(LIBERADAS, TOTAL_CUENTAS) },
          {
            tipo: 'lista',
            items: xs.map((a) => ({
              texto: a.t,
              detalle: a.cli,
              chips: [{ texto: a.ba.find((b) => b.k === 'Estado')?.v ?? 'Sin dato', tono: 'neutro' as const }, ...(a.why.includes('Propuesta lista') ? [{ texto: 'Propuesta lista', tono: 'ok' as const }] : [])],
            })),
          },
        ],
      )
    },
  },
  {
    id: 'archivos',
    texto: '¿Qué archivos no llegaron o llegaron tarde?',
    claves: ['archivo', 'archivos', 'entrega', 'entregas', 'llego', 'llegaron', 'tarde', 'falta', 'faltan', 'recibido', 'recibidos', 'atraso', 'retraso'],
    responder: () => {
      type Entrega = (typeof DATOS.entregas)[number]
      const recibida = (e: Entrega) => e.recepcion === 'a_tiempo' || e.recepcion === 'tarde'
      const linea = (e: Entrega) =>
        `${etiquetaCuenta(e.cuentaId)} · ${nombreFamilia(cuentaDe(e.cuentaId)?.familiaId ?? null)}${e.recibidoEn ? ` · recibido el ${fechaHora(e.recibidoEn)}` : ''}`
      const porTipo = (Object.keys(ETIQUETA_TIPO_ARCHIVO) as (keyof typeof ETIQUETA_TIPO_ARCHIVO)[]).flatMap((tipo) => {
        const xs = DATOS.entregas.filter((e) => e.tipoArchivo === tipo)
        if (xs.length === 0) return []
        const faltan = xs.filter((e) => !recibida(e))
        const tarde = xs.filter((e) => e.recepcion === 'tarde')
        return [
          `${ETIQUETA_TIPO_ARCHIVO[tipo]}: llegaron ${xs.filter(recibida).length} de ${xs.length}.`,
          ...faltan.map((e) => `No llegó: ${linea(e)}.`),
          ...tarde.map((e) => `Llegó tarde: ${linea(e)}.`),
        ]
      })
      const xs = DATOS.entregas
      const aTiempo = xs.filter((e) => e.recepcion === 'a_tiempo').length
      const tarde = xs.filter((e) => e.recepcion === 'tarde').length
      const faltan = xs.length - aTiempo - tarde
      const tipos = (Object.keys(ETIQUETA_TIPO_ARCHIVO) as (keyof typeof ETIQUETA_TIPO_ARCHIVO)[])
        .map((tipo) => ({ tipo, ys: xs.filter((e) => e.tipoArchivo === tipo) }))
        .filter((t) => t.ys.length > 0)
      const incidencias = xs.filter((e) => e.recepcion !== 'a_tiempo')
      return r(
        [`Archivos del corte: ${xs.length} esperados · ${aTiempo} a tiempo · ${tarde} con retraso · ${faltan} sin llegar.`, ...porTipo],
        '/bpo/flujo',
        'Equipo › Cierre › Flujo de ingesta (pestañas Movimientos y Saldos y posiciones)',
        [
          { tipo: 'estado', chips: chipsEntregas(aTiempo, tarde, faltan) },
          ...tipos.map(({ tipo, ys }): Bloque => {
            const n = ys.filter(recibida).length
            return { tipo: 'progreso', rotulo: ETIQUETA_TIPO_ARCHIVO[tipo], valor: `${n} de ${ys.length}`, proporcion: proporcionConteo(n, ys.length) }
          }),
          {
            tipo: 'lista',
            items: incidencias.map((e) => ({
              texto: `${ETIQUETA_TIPO_ARCHIVO[e.tipoArchivo]} · ${etiquetaCuenta(e.cuentaId)}`,
              detalle: `${nombreFamilia(cuentaDe(e.cuentaId)?.familiaId ?? null)}${e.recibidoEn ? ` · recibido el ${fechaHora(e.recibidoEn)}` : ''}`,
              chips: [e.recepcion === 'tarde' ? { texto: 'Llegó tarde', tono: 'aviso' as const } : { texto: 'No llegó', tono: 'error' as const }],
            })),
          },
        ],
      )
    },
  },
  {
    id: 'cuenta',
    texto: primeraSinCuadrar ? `¿Por qué no cuadra la cuenta ${primeraSinCuadrar.name}?` : '¿Por qué no cuadra una cuenta?',
    claves: ['por que', 'no cuadra', 'descuadra', 'motivo', 'causa', 'cuenta'],
    responder: () =>
      (primeraSinCuadrar && porQueNoCuadra(primeraSinCuadrar.cuentaDiaId as string)) ??
      r(['Todas las cuentas del corte cuadran.'], '/bpo/conciliacion', 'Equipo › Cierre › Conciliación'),
  },
  {
    id: 'qa',
    texto: '¿Qué está reteniendo QA y precios?',
    claves: ['qa', 'precio', 'precios', 'retiene', 'reteniendo', 'retenido', 'retenidas', 'excepcion', 'excepciones', 'control', 'controles', 'desfasado'],
    responder: () => {
      const tabs: Pestana[] = ['pre', 'ren', 'pos']
      const abiertas = (t: Pestana) => EXCEPCIONES[t].filter((x) => ABIERTAS.includes(x.base))
      const total = tabs.reduce((n, t) => n + abiertas(t).length, 0)
      return r(
        [
          total === 0
            ? 'Ninguna excepción de QA retiene cartolas del corte.'
            : `${plural(total, 'excepción de QA retiene', 'excepciones de QA retienen')} cartolas del corte: ${tabs.map((t) => `${NOMBRE_PESTANA[t]} ${abiertas(t).length}`).join(' · ')}.`,
          ...(abiertas('pre').length ? ['Las de precios:'] : []),
          ...abiertas('pre').map((x) => `${x.a} · ${x.ctl} ${nombreControl(x.ctl).toLowerCase()} (${x.e}).`),
          'Nada se libera con una excepción abierta: se corrige o se acepta con justificación.',
        ],
        '/bpo/qa',
        'Equipo › Cierre › QA',
        [
          { tipo: 'kpis', items: tabs.map((t) => ({ rotulo: NOMBRE_PESTANA[t].charAt(0).toUpperCase() + NOMBRE_PESTANA[t].slice(1), valor: String(abiertas(t).length), nota: 'excepciones abiertas' })) },
          {
            tipo: 'lista',
            titulo: 'Las de precios',
            items: abiertas('pre').map((x) => ({ texto: x.a, detalle: `${x.ctl} ${nombreControl(x.ctl).toLowerCase()}`, chips: [{ texto: x.e, tono: 'aviso' as const }] })),
          },
        ],
        1,
      )
    },
  },
  {
    id: 'cuadran',
    texto: '¿Cuántas cuentas cuadran al corte?',
    claves: ['cuantas', 'cuadran', 'cuadradas', 'conciliadas', 'al corte', 'monitor'],
    responder: () => {
      const total = DATOS.cuentasDia.length
      const ok = DATOS.cuentasDia.filter((c) => cuadra(c.veredicto)).length
      const sin = cuentasSinCuadrar()
      const no = sin.filter((c) => c.veredicto === 'DESCUADRA').length
      return r(
        [`${ok} de ${total} cuentas cuadran al corte.`, `Sin cuadrar: ${sin.length} de ${total} (${no} no cuadran · ${sin.length - no} sin evaluar).`],
        '/bpo/gerencial',
        'Equipo › Monitor de la operación',
        [
          { tipo: 'progreso', rotulo: 'Cuentas que cuadran', valor: `${ok} de ${total}`, proporcion: proporcionConteo(ok, total) },
          { tipo: 'estado', chips: chipsCuadre(ok, no, sin.length - no) },
        ],
      )
    },
  },
]

export const PREGUNTAS: Record<Lado, Pregunta[]> = { cliente: PREGUNTAS_CLIENTE, bpo: PREGUNTAS_BPO }

/** Pregunta sugerida que mejor calza con el texto libre (más palabras clave en común), o null. */
export function buscar(lado: Lado, texto: string): Pregunta | null {
  const t = ` ${normalizar(texto)} `
  let mejor: Pregunta | null = null
  let puntos = 0
  for (const p of PREGUNTAS[lado]) {
    if (normalizar(p.texto) === t.trim()) return p
    const n = p.claves.filter((k) => t.includes(` ${k}`)).length
    if (n > puntos) {
      mejor = p
      puntos = n
    }
  }
  return mejor
}

/** Pregunta sugerida que cubre una intención a nivel firma (misma respuesta por los dos caminos). */
const SUGERIDA_POR_INTENCION: Record<Lado, Partial<Record<Intencion, string>>> = {
  cliente: { patrimonio: 'patrimonio', pendientes: 'preguntas', conciliacion: 'diferencias' },
  bpo: { pendientes: 'pendientes', entregas: 'archivos', conciliacion: 'cuadran' },
}

export function noSe(texto: string): Respuesta {
  return {
    lineas: [
      `No encontré «${texto.trim()}» en la información de ${FIRMA} al ${fecha(CORTE)}. Puedo responder sobre familias, carteras, cuentas, custodios, instrumentos, posiciones, rentabilidad, movimientos, precios, conciliación y entregas.`,
      'Prueba con una de estas:',
    ],
    enlace: null,
    corte: ROTULO_CORTE,
  }
}

/** Responde texto libre: la sugerida si el texto es el suyo; si no, el intérprete; si no, la sugerida por palabras clave. */
export function responder(lado: Lado, texto: string): Respuesta {
  const exacta = PREGUNTAS[lado].find((p) => normalizar(p.texto) === normalizar(texto))
  if (exacta) return exacta.responder()
  const firma = (i: Intencion) => PREGUNTAS[lado].find((p) => p.id === SUGERIDA_POR_INTENCION[lado][i])?.responder() ?? null
  const t = corregir(texto)
  return interpretar(lado, t, firma) ?? buscar(lado, t)?.responder() ?? noSe(texto)
}
