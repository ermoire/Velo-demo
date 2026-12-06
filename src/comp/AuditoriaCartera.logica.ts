// Lógica de las acciones de la auditoría de cartera (src/comp/AuditoriaCartera.tsx): decisiones sobre las señales
// de varenne superpuestas a la vista de origen y tablas para exportar la evidencia. Sin React, para probarla.
import type { Tabla } from '@/comp/exportar'
import { haceCuanto, type DecisionSenal } from '@/comp/sesion'
import type { Celda, ColId, Columna, Evento, FilaAuditoria, GrupoAuditoria } from '@/datos/vistas-auditoria'
import { nombrePersona } from '@/varenne/lectura'
import { plural } from '@/varenne/formato'

export const ETIQUETA_DECISION: Record<DecisionSenal['tipo'], string> = {
  justificada: 'Justificada',
  excepcion: 'Excepción aceptada',
}
export const MIN_TEXTO_DECISION = 10

/** Valida el texto de una justificación o del motivo de una excepción (mínimo 10 caracteres, máximo 500). */
export function errorTextoDecision(tipo: DecisionSenal['tipo'], texto: string): string | null {
  const t = texto.trim()
  const que = tipo === 'justificada' ? 'la justificación' : 'el motivo de la excepción'
  if (t.length < MIN_TEXTO_DECISION) return `Escribe ${que} con al menos ${MIN_TEXTO_DECISION} caracteres: queda en la evidencia.`
  if (t.length > 500) return `${que.charAt(0).toUpperCase()}${que.slice(1)} puede tener hasta 500 caracteres.`
  return null
}

type Decisiones = Readonly<Record<string, DecisionSenal>>

/** La fila con su señal resuelta si hay una decisión en la sesión: la celda dice «Justificada · …» en tono apagado. */
export function filaConDecision(f: FilaAuditoria, decisiones: Decisiones): FilaAuditoria {
  const d = f.senal ? decisiones[f.id] : undefined
  if (!d) return f
  return { ...f, celdas: { ...f.celdas, sig: { t: `${ETIQUETA_DECISION[d.tipo]} · ${d.texto}`, cls: 'mu' } } }
}

/** Celda «Señal» del encabezado de un grupo: abiertas y resueltas en la sesión. */
export function celdaSenalGrupo(g: GrupoAuditoria, decisiones: Decisiones): Celda {
  const con = g.filas.filter((f) => f.senal)
  const resueltas = con.filter((f) => decisiones[f.id]).length
  const abiertas = con.length - resueltas
  if (con.length === 0) return g.celdas.sig
  if (resueltas === 0) return g.celdas.sig
  if (abiertas === 0) return { t: plural(resueltas, 'resuelta', 'resueltas'), cls: 'mu' }
  return { t: `${plural(abiertas, 'señal', 'señales')} · ${plural(resueltas, 'resuelta', 'resueltas')}`, cls: '' }
}

/** Cuenta de señales de la cartera: abiertas, justificadas y excepciones. */
export function resumenSenales(grupos: readonly GrupoAuditoria[], decisiones: Decisiones): { abiertas: number; justificadas: number; excepciones: number } {
  const r = { abiertas: 0, justificadas: 0, excepciones: 0 }
  for (const f of grupos.flatMap((g) => g.filas)) {
    if (!f.senal) continue
    const d = decisiones[f.id]
    if (!d) r.abiertas++
    else if (d.tipo === 'justificada') r.justificadas++
    else r.excepciones++
  }
  return r
}

/** Evento del linaje del proceso para una decisión de la sesión. `yo` es la persona que mira («Tú»). */
export function eventoDecision(posicionId: string, nombre: string, d: DecisionSenal, yo: string, ahora: number): Evento {
  return {
    id: posicionId,
    cuando: haceCuanto(d.en, ahora),
    en: new Date(d.en).toISOString(),
    que: d.tipo === 'justificada' ? `Señal justificada · ${nombre}` : `Excepción aceptada · ${nombre}`,
    quien: d.personaId === yo ? 'Tú' : nombrePersona(d.personaId),
    rol: d.lado === 'bpo' ? 'equipo BPO' : 'la firma',
    humano: true,
    por: `${d.texto} (señal: ${d.senal})`,
    ev: '',
    ck: '',
    cur: false,
  }
}

/** Eventos de las decisiones de la sesión sobre esta cartera (o solo sobre `posicionId`). */
export function eventosDecisiones(
  carteraId: string,
  grupos: readonly GrupoAuditoria[],
  decisiones: Decisiones,
  yo: string,
  ahora: number,
  posicionId: string | null = null,
): Evento[] {
  const nombres = new Map(grupos.flatMap((g) => g.filas).map((f) => [f.id, f.nombre]))
  return Object.entries(decisiones)
    .filter(([id, d]) => d.carteraId === carteraId && nombres.has(id) && (posicionId === null || id === posicionId))
    .map(([id, d]) => eventoDecision(id, nombres.get(id) ?? id, d, yo, ahora))
}

// ───────────── evidencia (Excel) ─────────────

/** Posiciones con las columnas visibles, la clase de activo y la señal (resuelta o no), en el orden en que se ven. */
export function tablaPosiciones(grupos: readonly { nombre: string; filas: readonly FilaAuditoria[] }[], columnas: readonly Columna[], decisiones: Decisiones): Tabla {
  const cols = columnas.filter((c) => c.id !== 'name')
  return {
    encabezados: ['Posición', 'Detalle', 'Clase de activo', ...cols.map((c) => c.titulo)],
    filas: grupos.flatMap((g) =>
      g.filas.map((f0) => {
        const f = filaConDecision(f0, decisiones)
        return [f.nombre, `${f.sub1} ${f.sub2}`.trim(), g.nombre, ...cols.map((c) => f.celdas[c.id as Exclude<ColId, 'name'>].t)]
      }),
    ),
  }
}

/** Señales de varenne de la cartera y lo que se decidió en la sesión. */
export function tablaSenales(grupos: readonly GrupoAuditoria[], decisiones: Decisiones, yo: string): Tabla {
  return {
    encabezados: ['Posición', 'Clase de activo', 'Señal', 'Estado', 'Justificación o motivo', 'Quién', 'Cuándo'],
    filas: grupos.flatMap((g) =>
      g.filas
        .filter((f) => f.senal)
        .map((f) => {
          const d = decisiones[f.id]
          return [
            f.nombre,
            g.nombre,
            d?.senal ?? f.celdas.sig.t,
            d ? ETIQUETA_DECISION[d.tipo] : 'Abierta',
            d?.texto ?? '',
            d ? (d.personaId === yo ? `${nombrePersona(d.personaId)} (tú)` : nombrePersona(d.personaId)) : '',
            d ? new Date(d.en).toLocaleString('es-CL') : '',
          ]
        }),
    ),
  }
}

/** Linaje del proceso: cada evento con quién, por qué y su evidencia. */
export function tablaEventos(eventos: readonly Evento[]): Tabla {
  return {
    encabezados: ['Cuándo', 'Qué', 'Quién', 'Rol', 'Por qué', 'Id', 'Evidencia', 'Control'],
    filas: eventos.map((e) => [e.cuando, e.que, e.quien, e.humano ? e.rol : 'proceso automático', e.por, e.id, e.ev, e.ck]),
  }
}
