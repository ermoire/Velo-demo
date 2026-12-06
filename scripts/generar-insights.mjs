// Completa src/datos/extra/insights.json con la rentabilidad acumulada en el año (firma y referencia combinada, por
// moneda) que dibuja el gráfico de Insights: encadena los TWR mensuales que ya guarda referencias.json.
// Determinista y sin azar: solo agrega el campo «acumulado»; el resto del archivo queda igual.
// Uso: node scripts/generar-insights.mjs
import fs from 'node:fs'
import Decimal from 'decimal.js'
import { leerDatos, leerExtra, escribirExtra, rutaExtra } from './lib/firma.mjs'

const RUTA = rutaExtra('insights')
const REF = leerExtra('referencias')
const INS = JSON.parse(fs.readFileSync(RUTA, 'utf8'))
const ANIO = INS.corte.slice(0, 4)

/** Encadena los meses del año: (1+r1)(1+r2)… − 1, en porcentaje con 2 decimales. */
function acumular(meses) {
  let f = new Decimal(1)
  return meses.map(([mes, pct]) => {
    f = f.times(new Decimal(pct).div(100).plus(1))
    return { mes, pct: f.minus(1).times(100).toFixed(2) }
  })
}

const acumulado = {}
for (const moneda of ['CLP', 'USD']) {
  const a = REF.alcances.organizacion?.[moneda]
  if (!a?.twrMeses) continue
  const meses = Object.keys(a.twrMeses).filter((m) => m.startsWith(ANIO)).sort()
  const firma = acumular(meses.map((m) => [m, a.twrMeses[m]]))
  const ref = acumular(meses.map((m) => [m, a.referenciaMeses[m] ?? '0']))
  // El último mes es el corte: se usa la cifra del año que publican las demás pantallas (los meses vienen redondeados
  // a 2 decimales y su encadenado puede diferir en una centésima).
  const ult = meses.length - 1
  acumulado[moneda] = firma.map((x, i) => ({
    mes: x.mes,
    cartera: i === ult && a.twr?.ytd ? a.twr.ytd : x.pct,
    referencia: i === ult && a.referencia?.ytd ? a.referencia.ytd : ref[i].pct,
  }))
}

fs.writeFileSync(RUTA, JSON.stringify({ ...INS, acumulado }, null, 1) + '\n')
