// Genera src/datos/extra/bpo/cubo.json: el cubo de renta fija del equipo BPO con «Todos los clientes», es decir, las
// posiciones de renta fija de las 4 firmas juntas. Misma forma que cubo.json de cada firma (las pantallas leen igual)
// más la dimensión «Cliente» (firma), en filas y en columnas, y las métricas agregables («Agregar métrica»).
//
// Los ids (F01, CTA-001, POS-…) se repiten entre firmas: aquí van como clave global «ORG-EJ-02/F01».
// Determinista, sin azar y sin float en importes (decimal.js). Lee los DatosApex y el linaje de cada firma; los
// períodos y cortes son los del cubo de Quillay. Cada moneda base es un cubo aparte: nunca se suman monedas.
// Uso: node scripts/generar-cubo-bpo.mjs
import fs from 'node:fs'
import Decimal from 'decimal.js'
import { FIRMAS, QUILLAY, leerDatos, leerExtra } from './lib/firma.mjs'

const D = (x) => new Decimal(x)
const HU = Decimal.ROUND_HALF_UP
const g = (f, id) => `${f}/${id}`
const Cq = leerExtra('cubo', QUILLAY)
const cortes = Cq.cortes
const CORTE = Cq.corte

const firmas = FIRMAS.map((id) => ({ id, d: leerDatos(id), lin: leerExtra('linaje', id) }))
const nombreFirma = Object.fromEntries(firmas.map((f) => [f.id, f.d.firma.nombre]))
const cortoFirma = (id) => nombreFirma[id].split(' ')[0]

// Catálogos con clave global (los de mercado —instrumentos— son compartidos: misma clave en todas las firmas).
const ins = {}
const cta = {}
const car = {}
const fam = {}
const cdia = {}
const custodios = []
const perfiles = []
const dur = {}
const pos = []
for (const { id: f, d, lin } of firmas) {
  for (const i of d.instrumentos) ins[i.id] ??= i
  for (const c of d.cuentas) cta[g(f, c.id)] = { ...c, familiaId: g(f, c.familiaId) }
  for (const c of d.carteras) car[g(f, c.id)] = { ...c, familiaId: g(f, c.familiaId) }
  for (const x of d.familias) fam[g(f, x.id)] = x
  for (const c of d.cuentasDia) cdia[g(f, c.cuentaId)] = c
  for (const c of d.custodios) if (!custodios.some((x) => x.id === c.id)) custodios.push(c)
  for (const p of d.perfiles) if (!perfiles.some((x) => x.id === p.id)) perfiles.push(p)
  for (const [pid, x] of Object.entries(lin.posiciones)) dur[g(f, pid)] = x?.duracion ?? null
  for (const p of d.posiciones)
    pos.push({ ...p, firma: f, id: g(f, p.id), cuentaId: g(f, p.cuentaId), carteraId: g(f, p.carteraId) })
}

const ETQ_TIPO = { bono: 'Bonos', fondo_mutuo: 'Fondos mutuos de deuda', deposito: 'Depósitos a plazo', etf: 'ETF de bonos' }
const MON = { CLP: 'CLP', CLF: 'UF', USD: 'USD' }
const concil = (p) => {
  const v = cdia[p.cuentaId]?.veredicto ?? 'SIN_EVALUAR'
  return v.startsWith('CUADRA') ? 'Conciliado' : v === 'DESCUADRA' ? 'Con diferencias' : 'En proceso'
}
const mm = (v) => {
  const s = D(v).div(1_000_000).toFixed(6)
  return s.replace(/\.?0+$/, '') || '0'
}
const recorta = (x) => x.toFixed(2).replace(/\.?0+$/, '') || '0'
const p2 = (a, b) => (D(b).isZero() ? '0' : recorta(D(a).div(b).times(100).toDecimalPlaces(2, HU)))
const valorEn = (p, corte) => p.porMes.find((m) => m.fecha === corte)?.valor ?? '0'
const local = (k) => k.slice(k.indexOf('/') + 1)
const famNombre = (k) => `${fam[k].nombre} · ${cortoFirma(k.slice(0, k.indexOf('/')))}`

const monedas = {}
const posiciones = {}
const metricas = {}
for (const m of ['CLP', 'USD']) {
  const ps = pos.filter((p) => p.monedaBase === m && p.clase === 'renta_fija')
  const todas = pos.filter((p) => p.monedaBase === m)
  posiciones[m] = Object.fromEntries(
    ps.map((p) => [
      p.id,
      {
        i: ins[p.instrumentoId].nombre,
        c: `${famNombre(car[p.carteraId].familiaId)} · ${local(p.cuentaId)}`,
        v: Object.fromEntries(cortes.map((c) => [c, mm(valorEn(p, c))])),
      },
    ]),
  )
  const dimFila = {
    clase: { de: (p) => ins[p.instrumentoId].tipo, l: (k) => ETQ_TIPO[k] ?? k, sql: (k) => `instrument_type = '${k}'`, comp: (p) => nombreFirma[p.firma] },
    firma: { de: (p) => p.firma, l: (k) => nombreFirma[k], sql: (k) => `org_id = '${k}'`, comp: (p) => ETQ_TIPO[ins[p.instrumentoId].tipo] },
    cliente: { de: (p) => car[p.carteraId].familiaId, l: famNombre, sql: (k) => `org_id = '${k.split('/')[0]}' and family_id = '${local(k)}'`, comp: (p) => ETQ_TIPO[ins[p.instrumentoId].tipo] },
    cuenta: { de: (p) => p.cuentaId, l: (k) => `${local(k)} · ${famNombre(cta[k].familiaId)}`, corto: (k) => `${local(k)} · ${cortoFirma(k.split('/')[0])}`, sql: (k) => `org_id = '${k.split('/')[0]}' and account_id = '${local(k)}'`, comp: (p) => ETQ_TIPO[ins[p.instrumentoId].tipo] },
    instrumento: { de: (p) => p.instrumentoId, l: (k) => ins[k].nombre, sql: (k) => `instrument_id = '${k}'`, comp: (p) => nombreFirma[p.firma] },
  }
  const dimCol = {
    firma: { cols: firmas.map((f) => ({ k: f.id, l: cortoFirma(f.id) })), de: (p) => p.firma },
    custodio: { cols: custodios.map((c) => ({ k: c.id, l: c.nombre })), de: (p) => p.custodioId },
    moneda: { cols: ['CLP', 'UF', 'USD'].map((k) => ({ k, l: k })), de: (p) => MON[p.monedaInstrumento] },
    perfil: { cols: perfiles.map((x) => ({ k: x.id, l: x.nombre })), de: (p) => car[p.carteraId].perfilId },
    concil: { cols: ['Conciliado', 'En proceso', 'Con diferencias'].map((k) => ({ k, l: k })), de: concil },
  }
  const suma = (xs, corte) => xs.reduce((a, p) => a.plus(valorEn(p, corte)), D(0))
  const cubos = {}
  const filasPorDim = {}
  for (const [nf, df] of Object.entries(dimFila)) {
    const claves = [...new Set(ps.map(df.de))]
    const filasK =
      nf === 'firma'
        ? firmas.map((f) => f.id).filter((k) => claves.includes(k))
        : claves.sort((a, b) => suma(ps.filter((p) => df.de(p) === b), CORTE).cmp(suma(ps.filter((p) => df.de(p) === a), CORTE)) || a.localeCompare(b))
    filasPorDim[nf] = filasK
    for (const [nc, dc] of Object.entries(dimCol)) {
      if (nf === nc) continue
      const cols = dc.cols
      const grupo = (fk, ck) => ps.filter((p) => (fk === null || df.de(p) === fk) && (ck === null || dc.de(p) === ck))
      const porCorte = {}
      const detalle = {}
      for (const corte of cortes) {
        const gran = suma(ps, corte)
        const mag = (xs) => {
          const v = suma(xs, corte)
          return { v: mm(v), n: xs.length, p: p2(v, gran) }
        }
        porCorte[corte] = {
          gran: mm(gran),
          celdas: filasK.map((fk) => cols.map((c) => mag(grupo(fk, c.k)))),
          filas: filasK.map((fk) => mag(grupo(fk, null))),
          cols: cols.map((c) => mag(grupo(null, c.k))),
        }
        detalle[corte] = filasK.map((fk) => {
          const fila = grupo(fk, null)
          const tf = suma(fila, corte)
          return [...cols.map((c) => c.k), null].map((ck) => {
            const xs = grupo(fk, ck)
            if (xs.length === 0) return null
            const tv = suma(xs, corte)
            const orden = [...xs].sort((a, b) => D(valorEn(b, corte)).cmp(valorEn(a, corte)) || a.id.localeCompare(b.id))
            const porComp = new Map()
            for (const p of xs) porComp.set(df.comp(p), (porComp.get(df.comp(p)) ?? D(0)).plus(valorEn(p, corte)))
            const comps = [...porComp.entries()].sort((a, b) => b[1].cmp(a[1]) || a[0].localeCompare(b[0]))
            const comp = comps.slice(0, 3).map(([n, v]) => [n, p2(v, tv)])
            if (comps.length > 3) comp.push([`Otras ${comps.length - 3}`, p2(comps.slice(3).reduce((a, [, v]) => a.plus(v), D(0)), tv)])
            const resto = orden.slice(10)
            return { pRow: p2(tv, tf), comp, ids: orden.slice(0, 10).map((p) => p.id), resto: resto.length ? { n: resto.length, v: mm(suma(resto, corte)) } : null }
          })
        })
      }
      const varDe = (xs, per) => {
        const a = suma(xs, per.desde)
        const b = suma(xs, per.hasta)
        return a.isZero() ? null : recorta(b.div(a).minus(1).times(100).toDecimalPlaces(2, HU))
      }
      const vars = Object.fromEntries(
        Cq.periodos.map((per) => [
          per.id,
          {
            celdas: filasK.map((fk) => cols.map((c) => varDe(grupo(fk, c.k), per))),
            filas: filasK.map((fk) => varDe(grupo(fk, null), per)),
            cols: cols.map((c) => varDe(grupo(null, c.k), per)),
            gran: varDe(ps, per),
          },
        ]),
      )
      cubos[`${nf}|${nc}`] = {
        cols,
        filas: filasK.map((k) => ({ k, l: df.l(k), corto: df.corto ? df.corto(k) : df.l(k), sqlw: df.sql(k) })),
        porCorte,
        vars,
        detalle,
      }
    }
  }
  const custCubo = cubos['clase|custodio']
  monedas[m] = {
    unidad: `MM ${m}`,
    porCorte: Object.fromEntries(
      cortes.map((corte) => {
        const total = suma(todas, corte)
        const rf = suma(ps, corte)
        const cols = custCubo.porCorte[corte].cols
        const k = cols.reduce((mx, c, i) => (D(c.v).gt(cols[mx].v) ? i : mx), 0)
        return [corte, { rfPct: total.isZero() ? null : p2(rf, total), custodioTop: { nombre: custCubo.cols[k]?.l ?? '', pct: cols[k]?.p ?? null } }]
      }),
    ),
    cubos,
  }

  // Métricas agregables: posiciones vivas y duración ponderada por valor (años, 1 decimal), por fila.
  const duracion = (xs, corte) => {
    let peso = D(0)
    let s = D(0)
    for (const p of xs) {
      const v = valorEn(p, corte)
      const du = dur[p.id]
      if (du === null || du === undefined || D(v).lte(0)) continue
      peso = peso.plus(v)
      s = s.plus(D(v).times(du))
    }
    return peso.isZero() ? null : s.div(peso).toDecimalPlaces(1, HU).toFixed(1)
  }
  metricas[m] = Object.fromEntries(
    cortes.map((corte) => {
      const vivas = ps.filter((p) => D(valorEn(p, corte)).gt(0))
      const filas = Object.fromEntries(
        Object.entries(filasPorDim).map(([nf, ks]) => [nf, ks.map((k) => duracion(vivas.filter((p) => dimFila[nf].de(p) === k), corte))]),
      )
      return [corte, { n: vivas.length, dur: duracion(vivas, corte), filas }]
    }),
  )
}

const salida = {
  rotulo: 'Cubo de renta fija · todos los clientes del BPO',
  corte: CORTE,
  runId: Cq.runId,
  fuente: `Posiciones de renta fija de ${firmas.map((f) => nombreFirma[f.id]).join(', ')}, agrupadas por scripts/generar-cubo-bpo.mjs; valor al cierre de cada mes (porMes). Claves globales «firma/id». Cada moneda base es un cubo aparte: nunca se suman monedas.`,
  periodos: Cq.periodos,
  cortes,
  monedas,
  posiciones,
  metricas,
}
fs.writeFileSync('src/datos/extra/bpo/cubo.json', JSON.stringify(salida) + '\n')
for (const m of Object.keys(monedas))
  console.log(m, 'gran', monedas[m].cubos['clase|firma'].porCorte[CORTE].gran, 'por firma', monedas[m].cubos['clase|firma'].porCorte[CORTE].cols.map((c) => c.v).join(' / '))
