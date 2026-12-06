// Genera, para una firma distinta de Quillay, los JSON que en Quillay se escribieron a mano en src/datos/extra/
// (crm, propuestas, preguntas, clisolic, cliestado, cierresla, riesgos, activos-altas, activos-ficha, ventanas) y las
// bases que otros generadores completan (cubo → cubo-metricas/cuboops, cuboops, insights → generar-insights).
//
// Uso: node scripts/generar-manuales.mjs --firma ORG-EJ-02    (escribe src/datos/extra/firmas/ORG-EJ-02/<nombre>.json)
//
// Dos maneras, ambas deterministas y sin float en importes:
// 1. «Trasplante»: la plantilla de Quillay con sus referencias reemplazadas por las de la firma (misma forma; los
//    nombres de familias, carteras, personas y custodios son los de la firma, por id: F01→F01, C01→C01, P-10→P-10,
//    custodios en el orden de la firma). Es una versión más simple: las cifras de texto libre son las de la plantilla.
// 2. Derivados de los datos de la firma (cubo, insights, ventanas, contribución de activos-ficha, alcances de
//    cierresla): se recalculan con decimal.js desde src/datos/extra/firmas/<ID>.json.
import fs from 'node:fs'
import Decimal from 'decimal.js'
import { FIRMA, QUILLAY, leerDatos, leerExtra, escribirExtra } from './lib/firma.mjs'

if (FIRMA === QUILLAY) {
  console.error('Quillay mantiene sus JSON hechos a mano en src/datos/extra/: usa --firma ORG-EJ-02|03|04')
  process.exit(1)
}
const D = (x) => new Decimal(x)
const HU = Decimal.ROUND_HALF_UP
const Q = leerDatos(QUILLAY)
const F = leerDatos()
const CORTE = F.firma.corte
const corto = (n) => n.replace(/^Familia /, '')
const apellido = (n) => (n.startsWith('Familia ') ? corto(n) : n.split(' ').slice(-1)[0])
const iniciales = (n) => n.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase()

// ───────────────────────── trasplante ─────────────────────────
const pares = []
const par = (de, a) => {
  if (de && a && de !== a) pares.push([de, a])
}
par('Quillay Patrimonial', F.firma.nombre)
par('Quillay', F.firma.nombre.split(' ')[0])
for (const c of Q.carteras) {
  const n = Number(c.id.slice(1))
  const destino = F.carteras.find((x) => x.id === c.id) ?? F.carteras[(n - 1) % F.carteras.length]
  par(c.nombre, destino.nombre)
}
for (const f of Q.familias) {
  const g = F.familias.find((x) => x.id === f.id)
  par(f.nombre, g.nombre)
  par(corto(f.nombre), apellido(g.nombre))
}
for (const p of Q.personas) {
  const g = F.personas.find((x) => x.id === p.id)
  if (g) par(p.nombre, g.nombre)
}
// Personas de Quillay que la firma no tiene (no hay P-13 en Quillay; la firma puede tener menos banqueros).
for (const p of Q.personas.filter((x) => !F.personas.some((y) => y.id === x.id))) par(p.nombre, F.personas.find((y) => y.rol === 'org_admin').nombre)
const cusQ = Q.custodios.map((c) => c.id)
const cusF = F.custodios.map((c) => c.id)
cusQ.forEach((id, k) => {
  par(id, cusF[k])
  par(Q.custodios[k].nombre, F.custodios[k].nombre)
  par(Q.custodios[k].nombre.split(' ')[0], F.custodios[k].nombre.split(' ')[0])
})
const plural = F.firma.perimetro.plural
par(`${Q.familias.length} familias`, `${F.familias.length} ${plural}`)
par(`${Q.carteras.length} carteras`, `${F.carteras.length} carteras`)
par(`F01–F${Q.familias.length}`, `F01–F${F.familias.length}`)
par('Todas las familias', `Todas las ${plural}`)
pares.sort((a, b) => b[0].length - a[0].length)
const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const RE = new RegExp(`(?<![\\p{L}\\d-])(${pares.map(([a]) => escapar(a)).join('|')})(?![\\p{L}\\d])`, 'gu')
const MAPA = new Map(pares)
const trasplantar = (x) => {
  if (typeof x === 'string') return x.replace(RE, (m) => MAPA.get(m) ?? m)
  if (Array.isArray(x)) return x.map(trasplantar)
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [trasplantar(k), trasplantar(v)]))
  return x
}
const formato = { crm: 2, propuestas: 2, preguntas: 2, clisolic: 2, cliestado: 2, cierresla: 0, riesgos: 2, 'activos-altas': 2, 'activos-ficha': 0 }
const salida = {}
for (const nombre of Object.keys(formato)) salida[nombre] = trasplantar(leerExtra(nombre, QUILLAY))

// preguntas: iniciales de quien usa la pantalla
salida.preguntas.usuario = { personaId: 'P-10', iniciales: iniciales(F.personas.find((p) => p.id === 'P-10').nombre) }
// …y las de cada persona que escribe en un canal (familias e internos), que el trasplante no cambia.
for (const c of [...salida.preguntas.canales, ...salida.preguntas.internos])
  for (const m of c.mensajes ?? []) if (m.quien && m.quien !== 'varenne') m.iniciales = iniciales(m.quien)

// cierresla: alcances con los conteos de la firma (las familias que no están en la plantilla no tienen meses).
{
  const conteo = (fid) => {
    const cds = F.cuentasDia.filter((c) => fid === null || c.familiaId === fid)
    const carteras = new Set(cds.map((c) => c.carteraId))
    const cuadran = new Set(cds.filter((c) => c.veredicto.startsWith('CUADRA')).map((c) => c.carteraId))
    const sin = [...carteras].filter((c) => !cuadran.has(c) || cds.some((x) => x.carteraId === c && !x.veredicto.startsWith('CUADRA')))
    return { carteras: carteras.size, cuadHoy: carteras.size - sin.length, cuadObs: Math.min(carteras.size, carteras.size - sin.length + 1), sinCuad: sin.length }
  }
  const plantilla = salida.cierresla.alcances
  salida.cierresla.alcances = plantilla.map((a) => {
    const c = conteo(a.famId ?? null)
    if (a.id === 'firma') return { ...a, sub: `${F.familias.length} ${plural} · ${F.carteras.length} carteras`, ...c }
    return { ...a, sub: `${c.carteras} cartera${c.carteras === 1 ? '' : 's'}`, ...c }
  })
}

// activos-ficha: la contribución se recalcula con las posiciones de la firma (peso en la cartera × variación del
// precio en 12 meses, en puntos).
{
  const serie = (id) => F.seriesPrecio[id] ?? []
  const var12 = (id) => {
    const s = serie(id)
    const n = s.length
    if (n < 13 || D(s[n - 13].valor).isZero()) return null
    return D(s[n - 1].valor).div(s[n - 13].valor).minus(1).times(100)
  }
  const contribucion = {}
  for (const p of F.posiciones) {
    const v = var12(p.instrumentoId)
    contribucion[p.id] = v === null || p.clase === 'caja' || p.clase === 'derivados' ? '0.00' : D(p.peso).div(100).times(v).toDecimalPlaces(2, HU).toFixed(2)
  }
  salida['activos-ficha'].contribucion = contribucion
}

// ventanas: una por custodio de la firma
{
  const CANAL = { 'CUS-AND': 'SFTP', 'CUS-PUE': 'correo', 'CUS-ATL': 'SFTP', 'CUS-MAU': 'SFTP', 'CUS-BRI': 'API' }
  const v = leerExtra('ventanas', QUILLAY)
  salida.ventanas = { ...v, nota: trasplantar(v.nota), custodios: F.custodios.map((c) => ({ custodioId: c.id, canal: CANAL[c.id] ?? 'SFTP', desde: '06:00', hasta: '09:00', corte: '10:00', requerido: true })) }
}

// insights (base; scripts/generar-insights.mjs agrega «acumulado»)
{
  const base = leerExtra('insights', QUILLAY)
  delete base.acumulado
  const org = (a, m) => a.monedas.find((x) => x.moneda === m)
  const patQ = D(org(Q.alcances.organizacion, 'CLP').patrimonio)
  const patF = D(org(F.alcances.organizacion, 'CLP')?.patrimonio ?? '0')
  const escala = patF.div(patQ)
  const millon = (x) => x.div(100000).toDecimalPlaces(0, HU).times(100000)
  const lineas = base.ingresos.lineas.map((l) => ({ ...l, monto: millon(D(l.monto).times(escala)).toFixed(0) }))
  const total = lineas.reduce((a, l) => a.plus(l.monto), D(0))
  const ingresos = { ...base.ingresos, lineas, total: total.toFixed(0), pesoAdministracion: total.isZero() ? '0' : D(lineas[0].monto).div(total).times(100).toDecimalPlaces(0, HU).toFixed(0), margenBps: patF.isZero() ? '0' : total.div(patF).times(10000).times(12).div(11).toDecimalPlaces(0, HU).toFixed(0) }
  const banqueros = F.personas.filter((p) => p.rol !== 'bpo_operator')
  const porMoneda = (m) => banqueros.map((b) => F.familias.filter((f) => f.banqueroId === b.id).reduce((a, f) => a.plus(org(F.alcances[`familia:${f.id}`], m)?.patrimonio ?? 0), D(0)))
  const pesos = (vals) => {
    const t = vals.reduce((a, b) => a.plus(b), D(0))
    if (t.isZero()) return vals.map(() => '0.0')
    const r = vals.map((v) => v.div(t).times(100).toDecimalPlaces(1, HU))
    const dif = D(100).minus(r.reduce((a, b) => a.plus(b), D(0)))
    const k = vals.reduce((m, v, i) => (v.gt(vals[m]) ? i : m), 0)
    r[k] = r[k].plus(dif)
    return r.map((x) => x.toFixed(1))
  }
  const clp = porMoneda('CLP')
  const usd = porMoneda('USD')
  const pClp = pesos(clp)
  const pUsd = pesos(usd)
  const captacion = (fids, m) => fids.reduce((a, fid) => a.plus(org(F.alcances[`familia:${fid}`], m)?.ventanas.ytd.flujosNetos ?? 0), D(0))
  const ingresosB = pesos(clp.map((v, i) => v.plus(usd[i].times(900))))
  salida.insights = {
    ...base,
    ingresos,
    banqueros: banqueros.map((b, i) => {
      const fids = F.familias.filter((f) => f.banqueroId === b.id).map((f) => f.id)
      const ing = millon(total.times(ingresosB[i]).div(100))
      return {
        personaId: b.id,
        familiaIds: fids,
        clientes: String(fids.length),
        CLP: { patrimonio: clp[i].toFixed(0), captacion: captacion(fids, 'CLP').toFixed(0), peso: pClp[i] },
        USD: { patrimonio: usd[i].toFixed(2), captacion: captacion(fids, 'USD').toFixed(2), peso: pUsd[i] },
        abiertos: String(F.cola.filter((it) => fids.includes(it.familiaId) && it.estado !== 'resuelto' && it.estado !== 'borrador').length),
        ingresos: ing.toFixed(0),
        margen: clp[i].isZero() ? '0' : ing.div(clp[i].plus(usd[i].times(900))).times(10000).times(12).div(11).toDecimalPlaces(0, HU).toFixed(0),
      }
    }),
    vigilar: [
      ['reconciliation_break', 'e', 'Diferencia de cuadre'],
      ['file_missing', 'e', 'Archivo faltante'],
      ['price_stale_over_policy', 'w', 'Precio sobre política'],
    ]
      .map(([tipo, tono, etiqueta]) => ({ codigo: F.cola.find((i) => i.tipo === tipo)?.codigo, tono, etiqueta }))
      .filter((x) => x.codigo),
  }
}

// cuboops (base; scripts/generar-cuboops.mjs agrega «metricas»)
salida.cuboops = trasplantar({ ...leerExtra('cuboops', QUILLAY), metricas: undefined })
delete salida.cuboops.metricas

// ───────────────────────── cubo de renta fija ─────────────────────────
{
  const Cq = leerExtra('cubo', QUILLAY)
  const cortes = Cq.cortes
  const ins = Object.fromEntries(F.instrumentos.map((i) => [i.id, i]))
  const cta = Object.fromEntries(F.cuentas.map((c) => [c.id, c]))
  const car = Object.fromEntries(F.carteras.map((c) => [c.id, c]))
  const fam = Object.fromEntries(F.familias.map((f) => [f.id, f]))
  const cdia = Object.fromEntries(F.cuentasDia.map((c) => [c.cuentaId, c]))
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
  const fechas = [...new Set(Cq.periodos.flatMap((x) => [x.desde, x.hasta]))]
  const monedas = {}
  const posiciones = {}
  for (const m of ['CLP', 'USD']) {
    const ps = F.posiciones.filter((p) => p.monedaBase === m && p.clase === 'renta_fija')
    const todas = F.posiciones.filter((p) => p.monedaBase === m)
    posiciones[m] = Object.fromEntries(ps.map((p) => [p.id, { i: ins[p.instrumentoId].nombre, c: `${fam[car[p.carteraId].familiaId].nombre} · ${p.cuentaId}`, v: Object.fromEntries(cortes.map((c) => [c, mm(valorEn(p, c))])) }]))
    const dimFila = {
      clase: { de: (p) => ins[p.instrumentoId].tipo, l: (k) => ETQ_TIPO[k] ?? k, sql: (k) => `instrument_type = '${k}'`, comp: (p) => fam[car[p.carteraId].familiaId].nombre },
      cliente: { de: (p) => car[p.carteraId].familiaId, l: (k) => fam[k].nombre, sql: (k) => `family_id = '${k}'`, comp: (p) => ETQ_TIPO[ins[p.instrumentoId].tipo] },
      cuenta: { de: (p) => p.cuentaId, l: (k) => `${k} · ${fam[cta[k].familiaId].nombre}`, corto: (k) => k, sql: (k) => `account_id = '${k}'`, comp: (p) => ETQ_TIPO[ins[p.instrumentoId].tipo] },
      instrumento: { de: (p) => p.instrumentoId, l: (k) => ins[k].nombre, sql: (k) => `instrument_id = '${k}'`, comp: (p) => ETQ_TIPO[ins[p.instrumentoId].tipo] },
    }
    const dimCol = {
      custodio: { cols: F.custodios.map((c) => ({ k: c.id, l: c.nombre })), de: (p) => p.custodioId },
      moneda: { cols: ['CLP', 'UF', 'USD'].map((k) => ({ k, l: k })), de: (p) => MON[p.monedaInstrumento] },
      perfil: { cols: F.perfiles.map((x) => ({ k: x.id, l: x.nombre })), de: (p) => car[p.carteraId].perfilId },
      concil: { cols: ['Conciliado', 'En proceso', 'Con diferencias'].map((k) => ({ k, l: k })), de: concil },
    }
    const suma = (xs, corte) => xs.reduce((a, p) => a.plus(valorEn(p, corte)), D(0))
    const cubos = {}
    for (const [nf, df] of Object.entries(dimFila)) {
      const claves = [...new Set(ps.map(df.de))]
      const filasK = claves.sort((a, b) => suma(ps.filter((p) => df.de(p) === b), CORTE).cmp(suma(ps.filter((p) => df.de(p) === a), CORTE)) || a.localeCompare(b))
      for (const [nc, dc] of Object.entries(dimCol)) {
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
          porCorte[corte] = { gran: mm(gran), celdas: filasK.map((fk) => cols.map((c) => mag(grupo(fk, c.k)))), filas: filasK.map((fk) => mag(grupo(fk, null))), cols: cols.map((c) => mag(grupo(null, c.k))) }
          detalle[corte] = filasK.map((fk) => {
            const fila = grupo(fk, null)
            const tf = suma(fila, corte)
            return [...cols.map((c) => c.k), null].map((ck) => {
              const xs = grupo(fk, ck)
              if (xs.length === 0) return null
              const tv = suma(xs, corte)
              const orden = [...xs].sort((a, b) => D(valorEn(b, corte)).cmp(valorEn(a, corte)))
              const porComp = new Map()
              for (const p of xs) porComp.set(df.comp(p), (porComp.get(df.comp(p)) ?? D(0)).plus(valorEn(p, corte)))
              const comps = [...porComp.entries()].sort((a, b) => b[1].cmp(a[1]))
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
        const vars = Object.fromEntries(Cq.periodos.map((per) => [per.id, { celdas: filasK.map((fk) => cols.map((c) => varDe(grupo(fk, c.k), per))), filas: filasK.map((fk) => varDe(grupo(fk, null), per)), cols: cols.map((c) => varDe(grupo(null, c.k), per)), gran: varDe(ps, per) }]))
        cubos[`${nf}|${nc}`] = { cols, filas: filasK.map((k) => ({ k, l: df.l(k), corto: df.corto ? df.corto(k) : df.l(k), sql: undefined, sqlw: df.sql(k) })).map(({ sql, ...x }) => x), porCorte, vars, detalle }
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
    void fechas
  }
  salida.cubo = { rotulo: Cq.rotulo, corte: CORTE, runId: F.snapshot.runId, fuente: `Posiciones de renta fija de ${F.firma.nombre}, agrupadas por scripts/generar-manuales.mjs; valor al cierre de cada mes (porMes). Cada moneda base es un cubo aparte: nunca se suman monedas.`, periodos: Cq.periodos, cortes, monedas, posiciones }
}

// ───────────────────────── salida ─────────────────────────
const indent = { ...formato, ventanas: 2, insights: 1, cuboops: 2, cubo: 0 }
for (const [nombre, x] of Object.entries(salida)) escribirExtra(nombre, `${JSON.stringify(x, null, indent[nombre] || undefined)}\n`)
console.log(`${FIRMA}: ${Object.keys(salida).length} archivos en src/datos/extra/firmas/${FIRMA}/`)
void fs
