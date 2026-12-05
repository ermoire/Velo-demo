// Genera src/datos/extra/equivalencias.json: la parte del repositorio de equivalencias que Quillay no trae
// (reglas de activo, cuenta y moneda; versiones reemplazadas; reglas por aprobar y exclusiones del lote).
// Determinista, sin azar: todo se deriva de src/datos/quillay.json, de src/datos/extra/operacion.json
// (reglas de tipo de movimiento) y de src/datos/extra/activos-altas.json (altas por aprobar).
// Uso: node scripts/generar-equivalencias.mjs
import fs from 'node:fs'

const Q = JSON.parse(fs.readFileSync('src/datos/quillay.json', 'utf8'))
const OP = JSON.parse(fs.readFileSync('src/datos/extra/operacion.json', 'utf8'))
const ALTAS = JSON.parse(fs.readFileSync('src/datos/extra/activos-altas.json', 'utf8'))
const CORTE = Q.firma.corte

const COD = { 'CUS-AND': 'AND', 'CUS-PUE': 'PUE', 'CUS-ATL': 'ATL' }
const VIGENCIAS = ['2024-01-02', '2024-03-01', '2024-07-01', '2025-01-02', '2025-06-02']
const PROPONEN = ['P-01', 'P-03']
const custodioPorNombre = Object.fromEntries(Q.custodios.map((c) => [c.nombre, c.id]))
const pad = (n) => String(n).padStart(2, '0')
const TIPO = { accion: 'acción', bono: 'bono', deposito: 'depósito a plazo', fondo_mutuo: 'fondo mutuo', fondo_inversion: 'fondo de inversión', etf: 'ETF', caja: 'caja', derivado: 'derivado', nota: 'nota estructurada', otro: 'otro' }
/** Correlativo por custodio: EQ-AND-ACT-01, EQ-AND-ACT-02… */
const correlativo = () => {
  const n = {}
  return (custodioId) => pad((n[custodioId] = (n[custodioId] ?? 0) + 1))
}

// ───────── activos: el texto con que el custodio nombra el instrumento en la glosa ─────────
const VERBOS = ['CORTE CUPON ', 'DIVIDENDO ', 'COMPRA ', 'VENTA ']
const textoActivo = (glosa) => {
  const v = VERBOS.find((p) => glosa.startsWith(p))
  return v ? glosa.slice(v.length) : null
}
const activos = new Map()
for (const m of Q.movimientos) {
  if (!m.instrumentoId || m.estado === 'sin_clasificar') continue
  const texto = textoActivo(m.glosaOrigen)
  if (!texto) continue
  const k = `${m.custodioId}|${texto}`
  const a = activos.get(k) ?? { custodioId: m.custodioId, clave: texto, instrumentoId: m.instrumentoId, movimientos: [] }
  a.movimientos.push(m.id)
  activos.set(k, a)
}
const correlativoActivo = correlativo()
const reglasActivo = [...activos.values()]
  .sort((a, b) => (a.custodioId + a.clave < b.custodioId + b.clave ? -1 : 1))
  .map((a, k) => {
    const sig = correlativoActivo
    const ins = Q.instrumentos.find((i) => i.id === a.instrumentoId)
    return {
      id: `EQ-${COD[a.custodioId]}-ACT-${sig(a.custodioId)}`,
      tipo: 'asset',
      custodioId: a.custodioId,
      fuente: 'movimientos',
      clave: a.clave,
      descripcion: 'nombre del instrumento en la glosa del custodio',
      instrumentoId: a.instrumentoId,
      destino: `${ins.nombre} · ${TIPO[ins.tipo] ?? ins.tipo} · ${ins.moneda === 'CLF' ? 'UF' : ins.moneda} · maestro global`,
      vigenteDesde: VIGENCIAS[k % VIGENCIAS.length],
      version: 1,
      movimientos: a.movimientos,
      propuso: PROPONEN[k % 2],
      aprobo: 'P-02',
    }
  })

// ───────── cuentas: la cuenta del custodio, enmascarada, a la cartera de varenne ─────────
const correlativoCuenta = correlativo()
const reglasCuenta = Q.cuentas.map((c, k) => {
  const car = Q.carteras.find((x) => x.id === c.carteraId)
  return {
    id: `EQ-${COD[c.custodioId]}-CTA-${correlativoCuenta(c.custodioId)}`,
    tipo: 'account',
    custodioId: c.custodioId,
    fuente: 'saldos',
    clave: `${c.referencia} · ${c.moneda === 'CLF' ? 'UF' : c.moneda}`,
    descripcion: 'cuenta del custodio, enmascarada',
    cuentaId: c.id,
    destino: `${car.codigo} · ${car.nombre}`,
    vigenteDesde: car.apertura,
    version: 1,
    movimientos: Q.movimientos.filter((m) => m.cuentaId === c.id).map((m) => m.id),
    propuso: PROPONEN[k % 2],
    aprobo: 'P-02',
  }
})

// ───────── monedas: cómo escribe cada custodio la moneda ─────────
const ESCRITURA = { CLP: 'CLP', CLF: 'UF', USD: 'US$' }
const reglasMoneda = []
for (const cu of Q.custodios) {
  const monedas = [...new Set(Q.movimientos.filter((m) => m.custodioId === cu.id).map((m) => m.moneda))].sort()
  for (const mon of monedas) {
    const k = reglasMoneda.length
    reglasMoneda.push({
      id: `EQ-${COD[cu.id]}-MON-${pad(monedas.indexOf(mon) + 1)}`,
      tipo: 'currency',
      custodioId: cu.id,
      fuente: 'movimientos',
      clave: cu.tieneTotales ? ESCRITURA[mon] : mon,
      descripcion: 'moneda escrita por el custodio',
      moneda: mon,
      destino: mon,
      vigenteDesde: VIGENCIAS[k % VIGENCIAS.length],
      version: 1,
      movimientos: Q.movimientos.filter((m) => m.custodioId === cu.id && m.moneda === mon).map((m) => m.id),
      propuso: PROPONEN[k % 2],
      aprobo: 'P-02',
    })
  }
}

// ───────── versiones reemplazadas: la v1 de cada regla de tipo de movimiento que va en v2 ─────────
const diaAntes = (iso) => {
  const d = new Date(`${iso}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() - 1)
  return d.toISOString().slice(0, 10)
}
const reemplazadas = OP.reglasEquivalencia
  .filter((r) => r.version > 1)
  .map((r) => ({
    id: `${r.id}-V1`,
    reemplazadaPor: r.id,
    custodioId: r.custodioId,
    clave: r.clave,
    descripcion: r.descripcion,
    canon: r.canon,
    // La v1 dejaba el signo como venía en el archivo; la v2 lo fija en la regla (R7).
    signo: 'preserve',
    instrumento: r.instrumento,
    caja: r.caja,
    comision: r.comision,
    precio: r.precio,
    vigenteDesde: '2023-06-01',
    vigenteHasta: diaAntes(r.vigenteDesde),
    version: 1,
    propuso: 'Importación',
    aprobo: 'P-02',
  }))

// ───────── por aprobar: altas de activos pendientes que llegan en un archivo de custodio ─────────
const porAprobar = ALTAS.altas
  .filter((a) => custodioPorNombre[a.f.cus])
  .map((a) => {
    const [dia, hora] = a.at.split(' ')
    return {
      id: `EQ-${COD[custodioPorNombre[a.f.cus]]}-ACT-P${a.id.slice(-2)}`,
      tipo: 'asset',
      custodioId: custodioPorNombre[a.f.cus],
      fuente: 'movimientos',
      clave: a.f.nemo || a.f.isin,
      descripcion: a.f.name,
      altaId: a.id,
      destino: `${a.f.name} · ${a.f.tipo.toLowerCase()} · ${a.f.ccy} · alta ${a.id}`,
      vigenteDesde: a.f.vig,
      version: 1,
      propuso: a.maker,
      propuestaEn: `${dia.slice(0, 5)} ${hora}`,
      evidencia: `${a.f.ev}${a.f.pag ? `, ${a.f.pag}` : ''}`,
      motivo: a.f.mot,
    }
  })

// ───────── exclusiones: líneas de control de los custodios que declaran totales (QC-08) ─────────
const dd = CORTE.slice(8, 10) + CORTE.slice(5, 7)
const exclusiones = Q.custodios
  .filter((c) => c.tieneTotales)
  .map((c) => ({
    que: 'Línea «SALDO ANTERIOR» y total de control',
    custodioId: c.id,
    motivo: `Línea de control del archivo, no es un hecho: el contrato de ${c.nombre} la declara como total de control y se usa para cuadrar el archivo (QC-08)`,
    regla: `Contrato ${c.nombre} · QC-08`,
    lote: `L-${dd}-${COD[c.id]}-01`,
    tipo: 'transaction_type',
    // Una línea de control por cuenta del custodio en el archivo del corte.
    registros: Q.cuentas.filter((x) => x.custodioId === c.id).length,
  }))

const out = {
  rotulo: 'Dato propio de la pantalla',
  corte: CORTE,
  reglas: [...reglasActivo, ...reglasCuenta, ...reglasMoneda],
  reemplazadas,
  porAprobar,
  exclusiones,
}
fs.writeFileSync('src/datos/extra/equivalencias.json', JSON.stringify(out, null, 1) + '\n')
console.log(
  `equivalencias.json: ${reglasActivo.length} de activo, ${reglasCuenta.length} de cuenta, ${reglasMoneda.length} de moneda, ${reemplazadas.length} reemplazadas, ${porAprobar.length} por aprobar, ${exclusiones.length} exclusiones`,
)
