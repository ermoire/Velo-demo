// Genera src/datos/extra/riesgos-tendencias.json: los 9 cierres mensuales anteriores al corte de Quillay para los
// indicadores de /bpo/riesgos (archivos a tiempo, cuentas que cuadran, casos abiertos, casos que esperan a la firma).
// El décimo punto (el corte) no se guarda: la pantalla lo cuenta desde Quillay. Determinista (PRNG sembrado).
// Uso: node scripts/generar-riesgos-tendencias.mjs
import fs from 'node:fs'
import Decimal from 'decimal.js'
import { leerDatos, leerExtra, escribirExtra, rutaExtra } from './lib/firma.mjs'

const Q = leerDatos()
const CORTE = Q.firma.corte
const CUENTAS = Q.cuentas.length
const ARCH_POR_CUENTA = new Decimal(Q.entregas.length).div(CUENTAS).toNumber()

function mulberry32(a) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const azar = mulberry32(20261130 + 7)
const entre = (a, b) => a + Math.floor(azar() * (b - a + 1))

/** Último día de cada uno de los 9 meses anteriores al corte (AAAA-MM-DD). */
const cierres = []
for (let k = 9; k >= 1; k--) {
  const [y, m] = CORTE.split('-').map(Number)
  const d = new Date(Date.UTC(y, m - 1 - k + 1, 0))
  cierres.push(d.toISOString().slice(0, 10))
}

// Las cuentas crecen hacia el corte: unas pocas menos en los meses más antiguos.
const puntos = cierres.map((corte, i) => {
  const cuentas = CUENTAS - Math.max(0, Math.floor((8 - i) / 2))
  const archivos = new Decimal(cuentas).mul(ARCH_POR_CUENTA).toNumber()
  return {
    corte,
    archivos: { a: archivos - entre(0, 4), total: archivos },
    cuentas: { a: cuentas - entre(2, 6), total: cuentas },
    casosAbiertos: entre(8, 16),
    esperanFirma: entre(1, 6),
  }
})

const salida = {
  rotulo: 'Indicadores de riesgo · cierres mensuales anteriores al corte',
  corte: CORTE,
  puntos,
}
escribirExtra('riesgos-tendencias', JSON.stringify(salida, null, 2) + '\n')
console.log(`riesgos-tendencias.json: ${puntos.length} cierres, del ${cierres[0]} al ${cierres[cierres.length - 1]}`)
