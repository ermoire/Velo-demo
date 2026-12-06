// Genera src/datos/extra/jornada-ingesta.json: la jornada de ingesta del primer día hábil después del corte para los
// 4 clientes (firmas) que atiende el BPO, segundo a segundo, para el Flujo de ingesta (/bpo/flujo).
//  · un archivo esperado por entrega de cada firma (saldos y movimientos por cuenta) más los 5 archivos de las fuentes
//    de precio, comunes a los 4 clientes;
//  · hora de llegada (de `recibidoEn` de cada entrega; los que llegan tarde no llegan en la jornada y algunos traen un
//    primer intento que queda bloqueado: por eso el custodio los reenvió después);
//  · el catálogo de controles de QA del SDD (CAP-DH-IMP-01 R4, CAP-DH-CTR-01, CAP-DH-QC-01, CAP-DH-MAP-01) con el
//    resultado de cada control. Los controles que ya trae la entrega (lectura, QC-02, QC-03, QC-08, precios) conservan
//    su resultado; los demás se derivan de los datos de la firma (equivalencias por aprobar, movimientos del período);
//  · una cola de control con 3 motores: cada archivo espera a un motor libre y corre sus controles en orden, con su
//    duración en segundos. De ahí sale la secuencia en vivo de la pantalla (nada al azar en pantalla);
//  · las filas que fallan (staged_record) con su línea cruda y su linaje (archivo, línea, corrida, etapa, regla,
//    registro de destino y caso).
// Determinista: semilla fija, sin Math.random. Montos con decimal.js.
// Uso: node scripts/generar-jornada-ingesta.mjs
import fs from 'node:fs'
import crypto from 'node:crypto'
import Decimal from 'decimal.js'
import { FIRMAS, QUILLAY, leerDatos, leerExtra } from './lib/firma.mjs'

let semilla = 20261201
function azar() {
  semilla |= 0
  semilla = (semilla + 0x6d2b79f5) | 0
  let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const entre = (a, b) => a + Math.floor(azar() * (b - a + 1))
const seg = (hhmm) => Number(hhmm.slice(0, 2)) * 3600 + Number(hhmm.slice(3, 5)) * 60
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex')
const dec = (v) => new Decimal(v)
const fmtDec = (d, dp = 2) => d.toFixed(dp)

const Q = leerDatos(QUILLAY)
const ING = leerExtra('ingesta', QUILLAY)
const PX = leerExtra('precios-extra', QUILLAY)
const VENT = leerExtra('ventanas', QUILLAY)
const FECHA = VENT.fechaEntrega
const CORTE = Q.firma.corte
const MOTORES = 3

// ───────── catálogo de controles (SDD) ─────────
const CATALOGO = {
  'REC-01': {
    nombre: 'Integridad del archivo',
    etapa: 'recepcion',
    regla:
      'El archivo se guarda entero y sin tocar antes de leerlo; el sha256 calculado coincide con el que informa el canal.',
    fuente: 'CAP-DH-IMP-01 R4',
    tolerancia: 'Igual',
    pasa: 'sha256 calculado igual al informado por el canal',
    bloquea: true,
    enlace: null,
  },
  'LEC-01': {
    nombre: 'Formato del contrato',
    etapa: 'lectura',
    regla: 'Columnas, tipos y orden según el contrato vigente de la fuente.',
    fuente: 'CAP-DH-CTR-01',
    tolerancia: 'Sin desvíos',
    pasa: 'Columnas y tipos según el contrato de la fuente',
    bloquea: true,
    enlace: null,
  },
  'QC-08': {
    nombre: 'Total del documento',
    etapa: 'validacion',
    regla:
      'La suma de las líneas iguala el total que declara el documento. Si falla, el archivo queda retenido y ningún registro avanza.',
    fuente: 'CAP-DH-QC-01 · QC-08',
    tolerancia: '1 unidad de moneda',
    pasa: 'La suma de líneas iguala el total del documento',
    bloquea: true,
    enlace: null,
  },
  'QC-07': {
    nombre: 'Sin duplicados',
    etapa: 'normalizacion',
    regla:
      'Cada línea aparece una vez por su clave idempotente del contrato. El segundo registro queda retenido para revisión; nunca se borra solo.',
    fuente: 'CAP-DH-QC-01 · QC-07',
    tolerancia: '1 ocurrencia',
    pasa: 'Cada clave aparece una sola vez',
    bloquea: false,
    enlace: 'conciliacion',
  },
  'MAP-01': {
    nombre: 'Mapeo de instrumentos y tipos',
    etapa: 'normalizacion',
    regla:
      'Cada instrumento y cada glosa del custodio tiene una equivalencia vigente y aprobada. Lo que no calza queda sin resolver y abre un caso.',
    fuente: 'CAP-DH-MAP-01',
    tolerancia: 'Equivalencia aprobada',
    pasa: 'Todas las líneas con equivalencia vigente',
    bloquea: false,
    enlace: 'equivalencias',
  },
  'QC-05': {
    nombre: 'Moneda coherente',
    etapa: 'validacion',
    regla: 'La moneda de cada línea es la del instrumento.',
    fuente: 'CAP-DH-QC-01 · QC-05',
    tolerancia: 'Igual',
    pasa: 'La moneda de cada línea coincide con la del instrumento',
    bloquea: false,
    enlace: null,
  },
  'QC-06': {
    nombre: 'Cantidad no negativa',
    etapa: 'validacion',
    regla: 'Ninguna cantidad queda negativa: una negativa es excepción, nunca posición corta.',
    fuente: 'CAP-DH-QC-01 · QC-06',
    tolerancia: 'Mayor o igual a cero',
    pasa: 'Sin cantidades negativas',
    bloquea: false,
    enlace: null,
  },
  'QC-09': {
    nombre: 'Fecha de transacción',
    etapa: 'validacion',
    regla: 'La fecha de transacción es coherente con la de solicitud; se usa la de transacción.',
    fuente: 'CAP-DH-QC-01 · QC-09',
    tolerancia: 'Dentro del período',
    pasa: 'Fechas de transacción dentro del período',
    bloquea: false,
    enlace: null,
  },
  'QC-02': {
    nombre: 'Continuidad de posición',
    etapa: 'validacion',
    regla:
      'Cantidad de ayer más los movimientos del día igual a la cantidad de hoy, instrumento por instrumento.',
    fuente: 'CAP-DH-QC-01 · QC-02',
    tolerancia: '0',
    pasa: 'Cantidades de la cartola iguales al libro',
    bloquea: false,
    enlace: 'conciliacion',
  },
  'QC-03': {
    nombre: 'Continuidad de caja',
    etapa: 'validacion',
    regla:
      'Saldo de ayer más los flujos del día igual al saldo de hoy, por moneda y cuenta, antes de convertir.',
    fuente: 'CAP-DH-QC-01 · QC-03',
    tolerancia: 'La del contrato de la fuente',
    pasa: 'Saldo de caja igual al libro',
    bloquea: false,
    enlace: 'conciliacion',
  },
  'QC-11': {
    nombre: 'Precio del día',
    etapa: 'validacion',
    regla:
      'Cada precio es del día del corte; si no, se aplica la política de arrastre o se pide a la fuente.',
    fuente: 'CAP-MD-PRC-CTL-01',
    tolerancia: 'Fecha del corte',
    pasa: 'Precios publicados para el corte',
    bloquea: false,
    enlace: 'precios',
  },
  'QC-04': {
    nombre: 'Precio dentro de rango',
    etapa: 'validacion',
    regla: 'El precio de hoy no se aleja del de ayer más que el rango de la clase de activo.',
    fuente: 'CAP-DH-QC-01 · QC-04',
    tolerancia: '± 10 % (por clase)',
    pasa: 'Todos los precios dentro del rango de su clase',
    bloquea: false,
    enlace: 'precios',
  },
  'QC-10': {
    nombre: 'Contraste con la cartola',
    etapa: 'validacion',
    regla:
      'El precio de la fuente no difiere del de la cartola del custodio más que la tolerancia de la política.',
    fuente: 'CAP-MD-PRC-CTL-01',
    tolerancia: 'La de la política de precios',
    pasa: 'Todos los precios dentro de la tolerancia de la política',
    bloquea: false,
    enlace: 'precios',
  },
}
const RESUMEN = {
  'REC-01': 'el sha256 no coincide',
  'LEC-01': 'formato fuera de contrato',
  'QC-08': 'totales no cuadran',
  'QC-07': 'movimiento duplicado retenido',
  'MAP-01': 'instrumento sin equivalencia',
  'QC-03': 'caja no cuadra con el libro',
  'QC-02': 'posición no cuadra con el libro',
  'QC-10': 'precio fuera de tolerancia',
  'QC-11': 'precio desfasado',
}
const DURACION = {
  'REC-01': [2, 6],
  'LEC-01': [4, 14],
  'QC-08': [3, 9],
  'QC-07': [6, 22],
  'MAP-01': [12, 55],
  'QC-05': [2, 7],
  'QC-06': [2, 6],
  'QC-09': [3, 10],
  'QC-02': [20, 80],
  'QC-03': [15, 70],
  'QC-11': [3, 9],
  'QC-04': [4, 12],
  'QC-10': [6, 20],
}
const ORDEN = {
  saldos: ['REC-01', 'LEC-01', 'QC-08', 'QC-07', 'MAP-01', 'QC-05', 'QC-02', 'QC-03'],
  movimientos: ['REC-01', 'LEC-01', 'QC-08', 'QC-07', 'MAP-01', 'QC-05', 'QC-06', 'QC-09'],
}
// Código del control en la entrega → código del catálogo de la jornada.
const DE_ENTREGA = {
  saldos: { 'QC-01': 'LEC-01', 'QC-02': 'QC-02', 'QC-03': 'QC-03', 'QC-08': 'QC-08' },
  movimientos: { 'QC-01': 'LEC-01', 'QC-08': 'QC-08' },
  precios: { 'QC-01': 'LEC-01', 'QC-09': 'QC-05', 'QC-11': 'QC-11', 'QC-10': 'QC-10' },
}

const ENCABEZADO = {
  saldos: 'fecha;cuenta;instrumento;cantidad;precio;moneda;valor',
  movimientos: 'fecha;cuenta;glosa;instrumento;cantidad;monto;moneda',
}

// ───────── archivos ─────────
const archivos = []
const corridas = {}
function corrida(firmaCorto) {
  corridas[firmaCorto] = (corridas[firmaCorto] ?? 0) + 1
  return `RUN-${firmaCorto}-20261201-${String(corridas[firmaCorto]).padStart(3, '0')}`
}

const CORTOS = { 'ORG-EJ-01': 'QUI', 'ORG-EJ-02': 'ARR', 'ORG-EJ-03': 'CAN', 'ORG-EJ-04': 'PEU' }

for (const firmaId of FIRMAS) {
  const D = leerDatos(firmaId)
  const EQ = leerExtra('equivalencias', firmaId)
  const ingF = leerExtra('ingesta', firmaId)
  const nomCus = (id) => D.custodios.find((c) => c.id === id)?.nombre ?? id
  const familia = (id) => D.familias.find((f) => f.id === id)
  const tardes = D.entregas.filter((e) => e.recepcion === 'tarde').map((e) => e.id)
  const movOk = D.entregas.filter(
    (e) => e.tipoArchivo === 'movimientos' && e.recepcion === 'a_tiempo',
  )
  const conMovs = (e) =>
    D.movimientos.filter(
      (m) => m.cuentaId === e.cuentaId && m.fecha.startsWith('2026-11') && m.glosaOrigen,
    )
  // Duplicado: el primer archivo de movimientos (por orden de la semilla) que tenga movimientos del período.
  const candDup = movOk.filter((e) => conMovs(e).length > 0)
  const dup = candDup[entre(0, Math.max(0, candDup.length - 1))]?.id
  // Mapeo: cada equivalencia por aprobar cae en el primer archivo de movimientos de su custodio que no tenga otra falla.
  const mapeos = {}
  for (const r of EQ.porAprobar) {
    const e = movOk.find((x) => x.custodioId === r.custodioId && x.id !== dup && !mapeos[x.id])
    if (e) mapeos[e.id] = r
  }

  for (const e of D.entregas) {
    const cta = D.cuentas.find((c) => c.id === e.cuentaId)
    const fam = familia(cta?.familiaId)
    const tipo = e.tipoArchivo
    const corto = CORTOS[firmaId]
    const resultadoEntrega = {}
    for (const c of e.controles) {
      const cod = DE_ENTREGA[tipo][c.qc]
      if (cod) resultadoEntrega[cod] = c
    }
    const llegaEnJornada = e.recepcion === 'a_tiempo' && e.recibidoEn?.startsWith(FECHA)
    const iTarde = tardes.indexOf(e.id)
    const bloqueo = iTarde === 0 ? 'QC-08' : iTarde === 1 ? 'LEC-01' : null
    let llega = null
    let intento = 1
    if (llegaEnJornada) llega = seg(e.recibidoEn.slice(11, 16)) + entre(0, 59)
    else if (bloqueo) llega = seg('07:20') + entre(0, 80 * 60)
    const nombreArchivo =
      e.archivo?.nombre ??
      `${nomCus(e.custodioId).split(' ')[0].toLowerCase()}_${tipo}_202611_${cta?.referencia ?? ''}.csv`
    const archivo = {
      id: `${firmaId}/${e.id}`,
      firmaId,
      entregaId: e.id,
      tipo,
      origenId: e.custodioId,
      origen: nomCus(e.custodioId),
      cuentaId: e.cuentaId,
      cuentaRef: cta?.referencia ?? e.cuentaId,
      familiaId: cta?.familiaId ?? null,
      familia: fam?.nombre ?? '—',
      archivo: nombreArchivo,
      sha: llega === null ? null : sha(nombreArchivo + FECHA + (bloqueo ?? '')),
      filas: e.archivo?.filas ?? entre(8, 24),
      llega,
      intento,
      historial: (ingF.historial[e.id] ?? [])
        .map((h) => (h.recepcion === 'a_tiempo' ? 'a' : h.recepcion === 'tarde' ? 't' : 'f'))
        .join(''),
      controles: [],
      fallas: {},
    }
    if (llega !== null) {
      archivo.corrida = corrida(corto)
      const lineaCruda = (campos) => campos.join(';')
      for (const cod of ORDEN[tipo]) {
        let res = 'pasa'
        let detalle = null
        const deE = resultadoEntrega[cod]
        if (deE) {
          res =
            deE.resultado === 'sin_configurar' || deE.resultado === 'pendiente_datos'
              ? 'no_aplica'
              : deE.resultado
          if (res !== 'pasa') detalle = deE.detalle
        }
        if (bloqueo && cod === bloqueo) res = 'falla'
        else if (bloqueo && cod !== 'REC-01' && cod !== 'LEC-01' && cod !== 'QC-08') res = res // se omiten al bloquear (ver abajo)
        if (cod === 'QC-07' && e.id === dup) res = 'falla'
        if (cod === 'MAP-01' && mapeos[e.id]) res = 'falla'
        archivo.controles.push([cod, res, entre(...DURACION[cod])])
        if (res === 'no_aplica' && detalle) archivo.fallas[cod] = { detalle, filas: [] }
        if (res !== 'falla') continue
        // ── filas que fallan ──
        const base = { artefacto: nombreArchivo, corrida: archivo.corrida, sha: archivo.sha }
        if (cod === 'QC-08') {
          const pos = D.posiciones.filter((p) => p.cuentaId === e.cuentaId)
          const total = pos.reduce((s, p) => s.plus(p.valor), dec(0))
          const ultima = pos[pos.length - 1]
          const suma = total.minus(ultima ? ultima.valor : '0')
          archivo.fallas[cod] = {
            detalle: `La suma de las líneas no iguala el total declarado: falta una línea de ${CORTE.split('-').reverse().join('-')}. El archivo queda retenido y ningún registro avanza.`,
            filas: [
              {
                linea: pos.length + 2,
                clave: 'TOTAL CLP',
                esperado: fmtDec(total, 0),
                recibido: fmtDec(suma, 0),
                diferencia: fmtDec(suma.minus(total), 0),
                moneda: 'CLP',
                crudo: lineaCruda([
                  CORTE,
                  cta?.referencia,
                  'TOTAL',
                  '',
                  '',
                  'CLP',
                  fmtDec(total, 0),
                ]),
                encabezado: ENCABEZADO[tipo],
                ...base,
                etapa: 'validacion',
                regla: `Contrato ${nomCus(e.custodioId)} · total de control`,
                destino: null,
                estado: 'retenido',
                caso: null,
              },
            ],
          }
        } else if (cod === 'LEC-01') {
          const enc = ENCABEZADO[tipo]
          archivo.fallas[cod] = {
            detalle:
              'Falta la columna «moneda» que exige el contrato de la fuente. El archivo no se puede leer y queda retenido.',
            filas: [
              {
                linea: 1,
                clave: 'Encabezado',
                esperado: enc,
                recibido: enc.replace(';moneda', ''),
                diferencia: 'Falta «moneda»',
                moneda: null,
                crudo: enc.replace(';moneda', ''),
                encabezado: enc,
                ...base,
                etapa: 'lectura',
                regla: `Contrato ${nomCus(e.custodioId)} · ${tipo}`,
                destino: null,
                estado: 'retenido',
                caso: null,
              },
            ],
          }
        } else if (cod === 'QC-03') {
          const cd = D.cuentasDia.find((c) => c.cuentaId === e.cuentaId)
          const moneda = cd?.moneda ?? 'CLP'
          const dif = dec(cd?.diferencia ?? '0')
          const caja = D.posiciones.find(
            (p) =>
              p.cuentaId === e.cuentaId && p.clase === 'caja' && p.monedaInstrumento === moneda,
          )
          const libro = caja
            ? dec(caja.cantidad)
            : dec(entre(40, 900)).times(moneda === 'CLP' ? 1000000 : 1000)
          const dp = moneda === 'CLP' ? 0 : 2
          archivo.fallas[cod] = {
            detalle: resultadoEntrega['QC-03']?.detalle ?? 'El saldo de caja difiere del libro',
            filas: [
              {
                linea: entre(3, Math.max(3, archivo.filas)),
                clave: `CAJA ${moneda}`,
                esperado: fmtDec(libro, dp),
                recibido: fmtDec(libro.plus(dif), dp),
                diferencia: fmtDec(dif, dp),
                moneda,
                tolerancia: cd?.tolerancia ?? null,
                crudo: lineaCruda([
                  CORTE,
                  cta?.referencia,
                  `CAJA ${moneda}`,
                  fmtDec(libro.plus(dif), dp),
                  '1',
                  moneda,
                  fmtDec(libro.plus(dif), dp),
                ]),
                encabezado: ENCABEZADO[tipo],
                ...base,
                etapa: 'validacion',
                regla: `QC-03 · tolerancia ${cd?.tolerancia ?? '—'} ${moneda}`,
                destino: caja?.id ?? null,
                estado: 'provisional',
                caso: cd?.itemIds?.[0] ?? null,
              },
            ],
          }
        } else if (cod === 'QC-07') {
          const ms = conMovs(e)
          const m = ms[entre(0, ms.length - 1)]
          const crudo = lineaCruda([
            m.fecha,
            cta?.referencia,
            m.glosaOrigen,
            m.instrumentoId ?? '',
            m.cantidad ?? '',
            m.monto,
            m.moneda,
          ])
          const l1 = entre(2, Math.max(3, archivo.filas - 2))
          const l2 = Math.min(archivo.filas + 1, l1 + entre(1, 5))
          const fila = (linea, destino, estado) => ({
            linea,
            clave: `${m.fecha.split('-').reverse().join('-')} · ${m.glosaOrigen}`,
            esperado: '1 ocurrencia',
            recibido: '2 ocurrencias',
            diferencia: linea === l1 ? 'Primera: se promueve' : 'Segunda: retenida',
            moneda: m.moneda,
            monto: m.monto,
            crudo,
            encabezado: ENCABEZADO[tipo],
            ...base,
            etapa: 'normalizacion',
            regla: `Clave idempotente del contrato ${nomCus(e.custodioId)}`,
            destino,
            estado,
            caso: null,
          })
          archivo.fallas[cod] = {
            detalle: `Dos líneas con la misma clave idempotente (fecha, cuenta, glosa y monto). La segunda queda retenida para revisión; no se borra.`,
            filas: [fila(l1, m.id, 'promovido'), fila(l2, null, 'retenido')],
          }
        } else if (cod === 'MAP-01') {
          const r = mapeos[e.id]
          archivo.fallas[cod] = {
            detalle: `«${r.clave}» llega sin equivalencia aprobada. La propuesta ${r.id} espera aprobación en Equivalencias.`,
            filas: [
              {
                linea: entre(2, Math.max(3, archivo.filas)),
                clave: r.clave,
                esperado: 'Equivalencia vigente',
                recibido: `Sin regla · ${r.id} por aprobar`,
                diferencia: r.descripcion,
                moneda: null,
                crudo: lineaCruda([
                  CORTE,
                  cta?.referencia,
                  `COMPRA ${r.clave}`,
                  r.clave,
                  String(entre(10, 400) * 10),
                  '',
                  '',
                ]),
                encabezado: ENCABEZADO[tipo],
                ...base,
                etapa: 'normalizacion',
                regla: r.id,
                destino: null,
                estado: 'sin_resolver',
                caso: null,
              },
            ],
          }
        }
      }
      // Al bloquear, los controles posteriores no se ejecutan: el archivo queda retenido.
      if (bloqueo) {
        const i = archivo.controles.findIndex((c) => c[0] === bloqueo)
        archivo.controles = archivo.controles.slice(0, i + 1)
        for (const k of Object.keys(archivo.fallas))
          if (!archivo.controles.some((c) => c[0] === k)) delete archivo.fallas[k]
        archivo.bloqueado = true
      }
    }
    archivos.push(archivo)
  }
}

// ───────── fuentes de precio, comunes a los 4 clientes ─────────
const nombreIns = (id) => Q.instrumentos.find((i) => i.id === id)?.nombre ?? id
const tolerancia = (insId) => {
  const p = Q.precios.find((x) => x.instrumentoId === insId)
  return new Decimal((p?.politica?.tolerancia ?? '2,0 %').replace(' %', '').replace(',', '.'))
}
const fuenteNombre = {
  'FTE-AUS': 'Vector de precios Proveedor Austral',
  'FTE-BOR': 'Proveedor de precios Boreal',
  'FTE-BM1': 'Boletín de cierre Mercado M1',
}
for (const p of ING.precios) {
  const v = VENT.fuentes.find((f) => f.id === p.fuenteId)
  const res = {}
  for (const c of p.controles) res[DE_ENTREGA.precios[c.qc]] = c
  const codigos = [
    'REC-01',
    'LEC-01',
    'QC-05',
    ...(res['QC-11'] ? ['QC-11'] : []),
    'QC-04',
    ...(res['QC-10'] ? ['QC-10'] : []),
  ]
  const archivo = {
    id: `PRECIOS/${p.id}`,
    firmaId: null,
    entregaId: p.id,
    tipo: 'precios',
    origenId: p.fuenteId,
    origen: v?.nombre ?? p.fuenteId,
    cuentaId: null,
    cuentaRef: null,
    familiaId: null,
    familia: p.nombre,
    archivo: p.archivo.nombre,
    sha: p.archivo.sha256,
    filas: p.archivo.filas,
    llega: seg(p.recibidoEn.slice(11, 16)) + entre(0, 59),
    intento: 1,
    historial: (ING.historial[p.id] ?? [])
      .map((h) => (h.recepcion === 'a_tiempo' ? 'a' : h.recepcion === 'tarde' ? 't' : 'f'))
      .join(''),
    controles: [],
    fallas: {},
    corrida: corrida('PRE'),
  }
  for (const cod of codigos) {
    const c = res[cod]
    const r = c ? c.resultado : 'pasa'
    archivo.controles.push([cod, r, entre(...DURACION[cod])])
    if (r !== 'falla') continue
    const base = {
      artefacto: p.archivo.nombre,
      corrida: archivo.corrida,
      sha: p.archivo.sha256,
      encabezado: 'fecha;instrumento;precio;moneda;fuente',
    }
    if (cod === 'QC-10') {
      const fuera = Object.entries(PX.instrumentos).filter(
        ([id, i]) =>
          i.precio?.testigo?.fuente === fuenteNombre[p.fuenteId] &&
          new Decimal(i.precio.testigo.difPct).abs().gt(tolerancia(id)),
      )
      archivo.fallas[cod] = {
        detalle: c.detalle,
        filas: fuera.map(([id, i]) => ({
          linea: entre(2, Math.max(3, p.archivo.filas + 1)),
          clave: nombreIns(id),
          esperado: `± ${tolerancia(id).toFixed(1).replace('.', ',')} %`,
          recibido: `${new Decimal(i.precio.testigo.difPct).toFixed(2).replace('.', ',')} %`,
          diferencia: 'Fuera de la tolerancia',
          moneda: null,
          crudo: [
            CORTE,
            id,
            i.precio.testigo.precio ?? '',
            Q.instrumentos.find((x) => x.id === id)?.moneda ?? '',
            fuenteNombre[p.fuenteId],
          ].join(';'),
          ...base,
          etapa: 'validacion',
          regla: 'Política de precios · tolerancia del contraste',
          destino: id,
          estado: 'provisional',
          caso: null,
        })),
      }
    } else if (cod === 'QC-11') {
      const desf = Q.precios.filter(
        (x) => x.fuente === 'Valor cuota de la administradora' && x.categoria === 'DESFASADO',
      )
      archivo.fallas[cod] = {
        detalle: c.detalle,
        filas: desf.map((x) => ({
          linea: entre(2, Math.max(3, p.archivo.filas + 1)),
          clave: nombreIns(x.instrumentoId),
          esperado: `Precio del ${CORTE.split('-').reverse().join('-')}`,
          recibido: `Último del ${x.fecha.split('-').reverse().join('-')}`,
          diferencia: 'Desfasado',
          moneda: null,
          crudo: [
            x.fecha,
            x.instrumentoId,
            x.precio ?? x.valor ?? '',
            Q.instrumentos.find((i) => i.id === x.instrumentoId)?.moneda ?? '',
            'Administradora',
          ].join(';'),
          ...base,
          etapa: 'validacion',
          regla: 'Política de precios · arrastre',
          destino: x.instrumentoId,
          estado: 'provisional',
          caso: null,
        })),
      }
    }
  }
  archivos.push(archivo)
}

// ───────── cola de control: 3 motores, en orden de llegada ─────────
const libres = Array(MOTORES).fill(0)
const llegados = archivos
  .filter((a) => a.llega !== null)
  .sort((a, b) => a.llega - b.llega || (a.id < b.id ? -1 : 1))
for (const a of llegados) {
  libres.sort((x, y) => x - y)
  const inicio = Math.max(a.llega + entre(1, 4), libres[0])
  a.inicio = inicio
  libres[0] = inicio + a.controles.reduce((s, c) => s + c[2], 0)
}

const out = {
  rotulo:
    'Jornada de ingesta del primer día hábil después del corte: llegada de cada archivo y controles de QA, segundo a segundo',
  corte: CORTE,
  fecha: FECHA,
  inicio: seg('06:00'),
  fin: seg('10:30'),
  ahora: seg('09:05'),
  motores: MOTORES,
  orden: { ...ORDEN, precios: ['REC-01', 'LEC-01', 'QC-05', 'QC-11', 'QC-04', 'QC-10'] },
  catalogo: Object.fromEntries(
    Object.entries(CATALOGO).map(([k, v]) => [k, { ...v, resumen: RESUMEN[k] ?? null }]),
  ),
  archivos,
}
fs.writeFileSync('src/datos/extra/jornada-ingesta.json', JSON.stringify(out) + '\n')
const fin = Math.max(...llegados.map((a) => a.inicio + a.controles.reduce((s, c) => s + c[2], 0)))
const enAhora = llegados.filter(
  (a) => a.inicio + a.controles.reduce((s, c) => s + c[2], 0) <= out.ahora,
).length
console.log(
  `jornada-ingesta.json: ${archivos.length} archivos, ${llegados.length} llegan en la jornada, ${enAhora} terminados a las 09:05, último control ${Math.floor(fin / 3600)}:${String(Math.floor((fin % 3600) / 60)).padStart(2, '0')}`,
)
