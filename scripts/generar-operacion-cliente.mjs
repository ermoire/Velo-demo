// Genera src/datos/extra/operacion-cliente.json: las series que «Operación en vivo» (cliente) dibuja y que Quillay no
// trae porque solo tiene un corte: días que tarda el equipo de la familia en responder por mes, carteras con diferencia
// abierta por día (30 días hasta el corte) y, por día hábil del mes del corte, cartolas procesadas y posiciones
// valorizadas. El último punto de cada serie coincide con el corte de Quillay (y con Calidad y SLA).
// Determinista: semilla fija, sin Math.random. Los decimales se calculan con decimal.js y se guardan como string.
// Uso: node scripts/generar-operacion-cliente.mjs
import fs from 'node:fs'
import Decimal from 'decimal.js'

const Q = JSON.parse(fs.readFileSync('src/datos/quillay.json', 'utf8'))
const SLA = JSON.parse(fs.readFileSync('src/datos/extra/cierresla.json', 'utf8'))
const CORTE = Q.firma.corte

let semilla = 20261205
function azar() {
  semilla |= 0
  semilla = (semilla + 0x6d2b79f5) | 0
  let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const entre = (a, b) => a + Math.floor(azar() * (b - a + 1))

// ───────── respuesta del equipo de la familia, por mes (6 meses hasta el del corte) ─────────
// El último mes es el promedio que publica Calidad y SLA («respondes en 1,4 días»).
const mesActual = SLA.meses.find((m) => m.id === CORTE.slice(0, 7))
const textoTickets = mesActual.kpis.firma.find((k) => k.l.startsWith('Tickets')).s
const ultimo = new Decimal(textoTickets.match(/respondes en ([\d,]+)/)[1].replace(',', '.'))
const [anio, mes] = CORTE.slice(0, 7).split('-').map(Number)
const respuesta = []
let v = ultimo
for (let k = 0; k < 6; k++) {
  const d = new Date(Date.UTC(anio, mes - 1 - k, 1))
  respuesta.unshift({ mes: d.toISOString().slice(0, 7), dias: v.toFixed(1) })
  v = v.plus(new Decimal(entre(1, 3)).div(10))
}

// ───────── carteras con diferencia abierta, 30 días hasta el corte ─────────
const cuadra = (x) => x === 'CUADRA_SIN_TOQUE' || x === 'CUADRA_CON_TOQUE' || x === 'CON_RESIDUAL_ACEPTADO'
const hoy = new Set(Q.cuentasDia.filter((c) => !cuadra(c.veredicto)).map((c) => c.carteraId)).size
const diferencias = []
let n = hoy
const fin = new Date(`${CORTE}T12:00:00Z`)
for (let k = 0; k < 31; k++) {
  const d = new Date(fin.getTime() - k * 86400000)
  diferencias.unshift({ fecha: d.toISOString().slice(0, 10), carteras: n })
  // Hacia atrás la cifra sube de a poco: la serie baja hacia el corte.
  n = Math.max(1, Math.min(10, n + [-1, -1, 0, 1, 1, 1, 2][entre(0, 6)] * (k % 3 === 2 ? 0 : 1)))
}

// ───────── por día hábil del mes del corte: cartolas y posiciones ─────────
const habiles = mesActual.cells.filter((c) => c.d > 0 && c.cls !== 'off' && c.cls !== 'out').map((c) => c.d)
const entregas = Q.entregas.length
const recibidas = Q.entregas.filter((e) => e.recibidoEn !== null && e.recepcion !== 'faltante').length
const posiciones = Q.posiciones.length
const diarios = habiles.map((d, i) => {
  const esCorte = i === habiles.length - 1
  return {
    fecha: `${CORTE.slice(0, 7)}-${String(d).padStart(2, '0')}`,
    cartolas: esCorte ? recibidas : entregas - (azar() < 0.7 ? 0 : entre(1, 3)),
    posiciones: esCorte ? posiciones : posiciones - entre(0, 6) - Math.round(((habiles.length - 1 - i) * 8) / habiles.length),
  }
})

const salida = {
  rotulo: 'Series diarias y mensuales de Operación en vivo (cliente)',
  corte: CORTE,
  respuesta,
  diferencias,
  diarios,
}
fs.writeFileSync('src/datos/extra/operacion-cliente.json', `${JSON.stringify(salida, null, 1)}\n`)
console.log('operacion-cliente.json', respuesta.map((r) => r.dias).join(' '), diferencias.map((d) => d.carteras).join(' '))
