// Genera src/datos/extra/estructura.json: la estructura económica (ADR-058, ADR-025 y su enmienda de titularidad)
// de las 4 firmas que atiende el BPO, coherente con las cuentas, carteras y posiciones de cada una.
//
//   parties               personas y entidades (sociedad, fundación, fideicomiso, vehículo), con RUT inventado y país
//   clientGroups          familias / clientes, con membresías vigentes [validFrom, validTo)
//   custodyAccounts       las cuentas existentes (custodio + referencia externa)
//   investmentBooks       un libro por cuenta; algunas cuentas multi-estrategia tienen 2 (cartera + liquidez)
//   managedPortfolios     las carteras existentes (MP-Cxx) más los portafolios de liquidez de los segundos libros
//   strategies            Conservadora, Moderada, Agresiva y Liquidez
//   ownership             aristas parte→parte con pct, vigencia y evidencia (cadenas de 2 y 3 niveles; un cambio
//                         de propiedad por sucesión; un vehículo compartido entre dos grupos)
//   accountHolders        titulares de cada cuenta con pct; una cuenta conjunta suma menos de 100 (faltante visible)
//   reportingScopes       perímetros guardados (cuenta, mandato, parte bruta, look-through, familia, view_group)
//   performanceComposites compuestos por estrategia y moneda, con membresías de portafolio vigentes
//   serviceEngagements    relación de servicio por grupo y por portafolio
//
// Canelo Wealth es un wealth manager (ADR-025 D8): un cliente = una parte persona, sin grafo de propiedad.
// Determinista: sin azar salvo un PRNG entero con semilla fija para elegir nombres de pila. Sin importes: la
// estructura no guarda cifras; los selectores de src/datos/estructura.ts las leen de las posiciones de cada firma.
//
// Uso: node scripts/generar-estructura.mjs
import fs from 'node:fs'
import { FIRMAS, leerDatos } from './lib/firma.mjs'

const SALIDA = 'src/datos/extra/estructura.json'
const DESDE = '2023-12-31'
const NOMBRES = ['Antonio', 'Beatriz', 'Carmen', 'Domingo', 'Elisa', 'Fernando', 'Gabriela', 'Hernán', 'Isabel', 'Julián', 'Loreto', 'Manuel', 'Natalia', 'Óscar', 'Pilar', 'Ramón', 'Soledad', 'Teresa', 'Ulises', 'Verónica', 'Ximena', 'Agustín', 'Bárbara', 'Clemente']

function prng(semilla) {
  let a = semilla
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return (t ^ (t >>> 14)) >>> 0
  }
}
/** RUT inventado con dígito verificador módulo 11 (formato 12.345.678-5). */
function rut(numero) {
  let suma = 0
  let mult = 2
  for (const c of String(numero).split('').reverse()) {
    suma += Number(c) * mult
    mult = mult === 7 ? 2 : mult + 1
  }
  const dv = 11 - (suma % 11)
  const v = dv === 11 ? '0' : dv === 10 ? 'K' : String(dv)
  return `${String(numero).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}-${v}`
}
const apellidoDe = (f) => (f.nombre.startsWith('Familia ') ? f.nombre.slice(8) : f.nombre.split(' ').slice(-1)[0])

/** Perfil estructural de cada firma. */
const PERFIL = {
  'ORG-EJ-01': { entidades: 'media', semilla: 1101 },
  'ORG-EJ-02': { entidades: 'alta', semilla: 1102 },
  'ORG-EJ-03': { entidades: 'ninguna', semilla: 1103 },
  'ORG-EJ-04': { entidades: 'media', semilla: 1104 },
}

function estructura(firmaId) {
  const D = leerDatos(firmaId)
  const P = PERFIL[firmaId]
  const azar = prng(P.semilla)
  const org = Number(firmaId.slice(-2))
  let nParte = 0
  let nRut = 0
  const parties = []
  const parte = (tipo, nombre, pais = 'Chile') => {
    const id = `PTY-${String(++nParte).padStart(3, '0')}`
    nRut++
    const base = tipo === 'persona' ? 31_000_000 + org * 400_000 + nRut * 1_373 : 52_000_000 + org * 400_000 + nRut * 2_111
    parties.push({ id, tipo, nombre, rut: rut(base), pais })
    return id
  }
  const clientGroups = []
  const ownership = []
  const accountHolders = []
  const ev = (txt) => txt
  let nOwn = 0
  const arista = (owner, owned, pct, validFrom = DESDE, validTo = null, evidencia = 'Escritura de constitución') => ownership.push({ id: `OWN-${String(++nOwn).padStart(3, '0')}`, ownerPartyId: owner, ownedPartyId: owned, pct, validFrom, validTo, evidencia })

  // ───────── partes, grupos y propiedad por familia ─────────
  const porFamilia = {}
  D.familias.forEach((f, fi) => {
    const ap = apellidoDe(f)
    const miembros = []
    const m = (partyId, rol, validFrom = DESDE, validTo = null, evidencia = 'Ficha de cliente firmada') => miembros.push({ partyId, rol, validFrom, validTo, evidencia })
    const x = { titular: null, conyuge: null, hijo: null, sociedad: null, holding: null, fideicomiso: null, fundacion: null }
    if (P.entidades === 'ninguna') {
      x.titular = parte('persona', f.nombre)
      m(x.titular, 'titular', DESDE, null, 'Contrato de gestión de patrimonio')
    } else {
      const n1 = NOMBRES[azar() % NOMBRES.length]
      let n2 = NOMBRES[azar() % NOMBRES.length]
      while (n2 === n1) n2 = NOMBRES[azar() % NOMBRES.length]
      let n3 = NOMBRES[azar() % NOMBRES.length]
      while (n3 === n1 || n3 === n2) n3 = NOMBRES[azar() % NOMBRES.length]
      x.titular = parte('persona', `${n1} ${ap}`)
      x.conyuge = parte('persona', `${n2} ${ap}`)
      m(x.titular, 'titular')
      m(x.conyuge, 'miembro')
      if (fi % 2 === 0 || P.entidades === 'alta') {
        x.hijo = parte('persona', `${n3} ${ap}`)
        m(x.hijo, 'miembro', fi % 4 === 2 ? '2026-06-30' : DESDE, null, fi % 4 === 2 ? 'Mayoría de edad · ficha actualizada' : 'Ficha de cliente firmada')
      }
      const conSociedad = P.entidades === 'alta' ? fi % 4 !== 3 : fi % 3 === 0
      if (conSociedad) {
        x.sociedad = parte('sociedad', `Inversiones ${ap} SpA`)
        m(x.sociedad, 'vehiculo')
        const cadena = P.entidades === 'alta' ? fi % 4 === 0 : fi % 6 === 0
        if (cadena) {
          // Cadena de 3 niveles: personas → holding → sociedad de inversiones.
          x.holding = parte('sociedad', `${ap} Holding Ltda.`)
          m(x.holding, 'vehiculo')
          arista(x.titular, x.holding, '60')
          arista(x.conyuge, x.holding, '40')
          arista(x.holding, x.sociedad, '70', DESDE, null, 'Registro de accionistas')
          arista(x.titular, x.sociedad, '15', DESDE, null, 'Registro de accionistas')
        } else if (fi % 4 === 2 && x.hijo) {
          // Sucesión: el titular cede parte de la sociedad a su hijo el 30-06-2026.
          arista(x.titular, x.sociedad, '100', DESDE, '2026-06-30', 'Escritura de constitución')
          arista(x.titular, x.sociedad, '60', '2026-06-30', null, 'Escritura de cesión de acciones 30-06-2026')
          arista(x.hijo, x.sociedad, '40', '2026-06-30', null, 'Escritura de cesión de acciones 30-06-2026')
        } else {
          arista(x.titular, x.sociedad, '55')
          arista(x.conyuge, x.sociedad, '45')
        }
      }
      const conFideicomiso = P.entidades === 'alta' ? fi % 3 === 1 : fi % 5 === 1
      if (conFideicomiso) {
        x.fideicomiso = parte('fideicomiso', `Fideicomiso ${ap}`, fi % 2 === 0 ? 'Uruguay' : 'Panamá')
        m(x.fideicomiso, 'vehiculo')
        arista(x.titular, x.fideicomiso, '100', DESDE, null, 'Contrato de fideicomiso')
      }
      if ((P.entidades === 'alta' && fi % 7 === 5) || (P.entidades === 'media' && fi === 4)) {
        x.fundacion = parte('fundacion', `Fundación ${ap}`)
        m(x.fundacion, 'vehiculo', DESDE, null, 'Estatutos de la fundación')
      }
    }
    porFamilia[f.id] = x
    clientGroups.push({ id: `CG-${f.id}`, familiaId: f.id, nombre: f.nombre, tipo: P.entidades === 'ninguna' ? 'cliente' : 'familia', banqueroId: f.banqueroId, miembros })
  })

  // Vehículo compartido entre dos grupos (ADR-058, ejemplo normativo 5): una sola parte, dos dueños de grupos distintos.
  let compartido = null
  if (P.entidades !== 'ninguna') {
    const a = porFamilia.F01
    const b = porFamilia.F02
    compartido = parte('vehiculo', `Inversiones ${apellidoDe(D.familias[0])}-${apellidoDe(D.familias[1])} SpA`)
    arista(a.titular, compartido, '50', '2025-03-31', null, 'Pacto de accionistas 31-03-2025')
    arista(b.titular, compartido, '35', '2025-03-31', null, 'Pacto de accionistas 31-03-2025')
    // El 15 % restante es de un tercero que la firma no atiende: no se modela (ownership < 100 es normal).
    clientGroups[0].miembros.push({ partyId: compartido, rol: 'vehiculo', validFrom: '2025-03-31', validTo: null, evidencia: 'Pacto de accionistas 31-03-2025' })
    clientGroups[1].miembros.push({ partyId: compartido, rol: 'vehiculo', validFrom: '2025-03-31', validTo: null, evidencia: 'Pacto de accionistas 31-03-2025' })
  }

  // ───────── cuentas y titulares ─────────
  const custodyAccounts = D.cuentas.map((c) => ({ id: c.id, custodioId: c.custodioId, referencia: c.referencia, moneda: c.moneda, familiaId: c.familiaId, carteraLegadoId: c.carteraId, apertura: D.carteras.find((x) => x.id === c.carteraId).apertura }))
  let conjunta = null
  D.cuentas.forEach((c, k) => {
    const x = porFamilia[c.familiaId]
    const h = (partyId, pct, evidencia = 'Contrato de apertura de cuenta') => accountHolders.push({ cuentaId: c.id, partyId, pct, validFrom: custodyAccounts[k].apertura, validTo: null, evidencia })
    const deFamilia = D.cuentas.filter((y) => y.familiaId === c.familiaId)
    const j = deFamilia.findIndex((y) => y.id === c.id)
    if (P.entidades === 'ninguna') return h(x.titular, '100')
    if (compartido && c.familiaId === 'F01' && j === deFamilia.length - 1 && deFamilia.length > 1) return h(compartido, '100', 'Contrato de apertura de cuenta · vehículo compartido')
    if (!conjunta && x.conyuge && j === 0 && c.familiaId === 'F02') {
      // Cuenta conjunta con reparto incompleto (enmienda de titularidad de ADR-025): faltan 20 puntos por declarar.
      conjunta = c.id
      h(x.titular, '50', 'Contrato de cuenta conjunta')
      return h(x.conyuge, '30', 'Contrato de cuenta conjunta')
    }
    const candidatos = [x.titular, x.sociedad, x.fideicomiso, x.fundacion, x.conyuge].filter(Boolean)
    if (j === 0 && x.conyuge && c.familiaId !== 'F02' && Number(c.familiaId.slice(1)) % 5 === 3) {
      // Cuenta conjunta completa: 60/40.
      h(x.titular, '60', 'Contrato de cuenta conjunta')
      return h(x.conyuge, '40', 'Contrato de cuenta conjunta')
    }
    h(candidatos[j % candidatos.length], '100')
  })

  // ───────── estrategias, portafolios y libros ─────────
  const strategies = [
    ...D.perfiles.map((p) => ({ id: `STR-${p.id.slice(4)}`, nombre: `Estrategia ${p.nombre.toLowerCase()}`, perfilId: p.id, referenciaId: p.referenciaId, descripcion: `Política del perfil ${p.nombre.toLowerCase()} (objetivo por clase raíz del perfil)` })),
    { id: 'STR-LIQ', nombre: 'Estrategia de liquidez', perfilId: null, referenciaId: null, descripcion: 'Caja y fondos money market para gastos y compromisos de corto plazo' },
  ]
  const managedPortfolios = D.carteras.map((c) => ({ id: `MP-${c.id}`, carteraId: c.id, nombre: c.nombre, codigo: c.codigo, familiaId: c.familiaId, monedaBase: c.monedaBase, strategyId: `STR-${c.perfilId.slice(4)}`, validFrom: c.apertura }))
  const investmentBooks = []
  const posDe = (cuentaId) => D.posiciones.filter((p) => p.cuentaId === cuentaId)
  const ins = Object.fromEntries(D.instrumentos.map((i) => [i.id, i]))
  // Cuentas multi-estrategia: cuentas en pesos con caja y money market y al menos 4 posiciones, una de cada 4.
  const multi = D.cuentas.filter((c) => c.moneda === 'CLP' && posDe(c.id).length >= 5 && posDe(c.id).some((p) => p.clase === 'caja' && ins[p.instrumentoId].tipo === 'fondo_mutuo')).filter((_, k) => k % 4 === 0).slice(0, 4)
  for (const c of D.cuentas) {
    const ps = posDe(c.id)
    const mp = `MP-${c.carteraId}`
    if (multi.includes(c)) {
      const liq = ps.filter((p) => p.clase === 'caja')
      const resto = ps.filter((p) => p.clase !== 'caja')
      const mpLiq = `MP-LIQ-${c.id.slice(4)}`
      const f = D.familias.find((x) => x.id === c.familiaId)
      managedPortfolios.push({ id: mpLiq, carteraId: null, nombre: `${apellidoDe(f)} · Liquidez`, codigo: null, familiaId: c.familiaId, monedaBase: c.moneda, strategyId: 'STR-LIQ', validFrom: '2026-01-31' })
      investmentBooks.push({ id: `BK-${c.id}-1`, cuentaId: c.id, nombre: 'Libro de la cartera', managedPortfolioId: mp, validFrom: custodyAccounts.find((x) => x.id === c.id).apertura, validTo: null, posicionIds: resto.map((p) => p.id), evidencia: 'Asignación por defecto (un libro por cuenta)' })
      investmentBooks.push({ id: `BK-${c.id}-2`, cuentaId: c.id, nombre: 'Libro de liquidez', managedPortfolioId: mpLiq, validFrom: '2026-01-31', validTo: null, posicionIds: liq.map((p) => p.id), evidencia: 'Instrucción de asignación de la familia 31-01-2026 · caja y money market' })
    } else {
      investmentBooks.push({ id: `BK-${c.id}-1`, cuentaId: c.id, nombre: 'Libro único', managedPortfolioId: mp, validFrom: custodyAccounts.find((x) => x.id === c.id).apertura, validTo: null, posicionIds: ps.map((p) => p.id), evidencia: 'Asignación por defecto (un libro por cuenta)' })
    }
  }

  // ───────── relación de servicio ─────────
  const serviceEngagements = []
  let nSe = 0
  const se = (tipo, discrecion, alcance, validFrom, extra = {}) => serviceEngagements.push({ id: `SE-${String(++nSe).padStart(3, '0')}`, tipo, discrecion, alcance, asesorId: extra.asesorId ?? null, gestorId: extra.gestorId ?? 'P-10', validFrom, validTo: null, estado: 'vigente', evidencia: extra.evidencia ?? 'Contrato de servicios firmado' })
  D.familias.forEach((f, fi) => {
    if (P.entidades !== 'ninguna') se('ocio_family_office', 'none', { tipo: 'grupo', id: `CG-${f.id}` }, DESDE, { asesorId: f.banqueroId })
    for (const mp of managedPortfolios.filter((x) => x.familiaId === f.id)) {
      const asesoria = (firmaId === 'ORG-EJ-04' && fi % 3 === 1) || (firmaId === 'ORG-EJ-03' && fi % 5 === 4)
      const soloReporte = firmaId === 'ORG-EJ-03' && fi % 7 === 6 && mp.carteraId !== null
      if (soloReporte) se('reporting_only', 'none', { tipo: 'portafolio', id: mp.id }, mp.validFrom, { asesorId: f.banqueroId })
      else if (asesoria) se('investment_advisory', 'advisory', { tipo: 'portafolio', id: mp.id }, mp.validFrom, { asesorId: f.banqueroId })
      else se('discretionary_management', 'full', { tipo: 'portafolio', id: mp.id }, mp.validFrom, { asesorId: f.banqueroId, gestorId: 'P-10' })
    }
  })
  const elegible = (mpId) => serviceEngagements.some((x) => x.alcance.tipo === 'portafolio' && x.alcance.id === mpId && x.tipo === 'discretionary_management')

  // ───────── compuestos de performance ─────────
  const performanceComposites = []
  for (const s of strategies.filter((x) => x.perfilId)) {
    for (const mon of ['CLP', 'USD']) {
      const miembros = managedPortfolios.filter((m) => m.strategyId === s.id && m.monedaBase === mon && elegible(m.id))
      if (miembros.length === 0) continue
      performanceComposites.push({ id: `CMP-${s.id.slice(4)}-${mon}`, nombre: `Compuesto ${s.nombre.replace('Estrategia ', '')} ${mon}`, strategyId: s.id, monedaBase: mon, metodo: 'Ponderado por activos al inicio de cada mes (TWR mensual de cada portafolio)', elegibilidad: 'Portafolios con gestión discrecional vigente y al menos un cierre completo', miembros: miembros.map((m) => ({ managedPortfolioId: m.id, validFrom: m.validFrom, validTo: null })) })
    }
  }

  // ───────── perímetros guardados ─────────
  const reportingScopes = []
  let nRs = 0
  const rs = (tipo, nombre, miembros, extra = {}) => reportingScopes.push({ id: `RS-${String(++nRs).padStart(3, '0')}`, tipo, nombre, lookThrough: extra.lookThrough ?? false, monedaBase: extra.monedaBase ?? 'CLP', miembros: miembros.map((x) => ({ ...x, validFrom: x.validFrom ?? DESDE, validTo: null })), creadoPor: extra.creadoPor ?? 'P-10', evidencia: extra.evidencia ?? 'Perímetro guardado por la firma' })
  const f1 = D.familias[0]
  const x1 = porFamilia.F01
  rs('view_account', `Cuenta ${D.cuentas[0].referencia} · ${f1.nombre}`, [{ tipo: 'cuenta', id: D.cuentas[0].id }])
  rs('view_mandate', D.carteras[0].nombre, [{ tipo: 'portafolio', id: `MP-${D.carteras[0].id}` }], { monedaBase: D.carteras[0].monedaBase })
  rs('view_family_consolidated', `${f1.nombre} · consolidado`, [{ tipo: 'grupo', id: 'CG-F01' }], { lookThrough: true })
  rs('view_party_look_through', `${parties.find((p) => p.id === x1.titular).nombre} · participación efectiva`, [{ tipo: 'parte', id: x1.titular }], { lookThrough: true })
  const conSoc = Object.values(porFamilia).find((x) => x.sociedad)
  if (conSoc) rs('view_party_gross', `${parties.find((p) => p.id === conSoc.sociedad).nombre} · al 100 %`, [{ tipo: 'parte', id: conSoc.sociedad }])
  const usd = D.cuentas.filter((c) => c.moneda === 'USD').slice(0, 3)
  if (usd.length) rs('view_group', 'Cuentas en dólares de las primeras relaciones', usd.map((c) => ({ tipo: 'cuenta', id: c.id })), { monedaBase: 'USD', evidencia: 'Agrupación ad hoc pedida por el banquero' })
  const mps = managedPortfolios.filter((m) => m.monedaBase === 'CLP' && m.strategyId === 'STR-AGR').slice(0, 4)
  if (mps.length) rs('view_group', 'Carteras agresivas en pesos (comité de inversiones)', mps.map((m) => ({ tipo: 'portafolio', id: m.id })), { evidencia: 'Agrupación ad hoc del comité' })
  const lib = investmentBooks.find((b) => b.id.endsWith('-2'))
  if (lib) rs('view_group', 'Libros de liquidez', investmentBooks.filter((b) => b.id.endsWith('-2')).map((b) => ({ tipo: 'libro', id: b.id })), { evidencia: 'Agrupación ad hoc de tesorería' })

  return {
    firmaId,
    modelo: P.entidades === 'ninguna' ? 'wealth_manager' : 'family_office',
    parties,
    clientGroups,
    custodyAccounts,
    investmentBooks,
    managedPortfolios,
    strategies,
    ownership,
    accountHolders,
    reportingScopes,
    performanceComposites,
    serviceEngagements,
    cuentaConjuntaIncompleta: conjunta,
    vehiculoCompartido: compartido,
  }
}

const out = {
  rotulo: 'Estructura económica de cada firma (ADR-058, ADR-025 y enmienda de titularidad)',
  corte: '2026-11-30',
  generadoCon: 'scripts/generar-estructura.mjs',
  firmas: Object.fromEntries(FIRMAS.map((id) => [id, estructura(id)])),
}
fs.writeFileSync(SALIDA, `${JSON.stringify(out)}\n`)
for (const [id, e] of Object.entries(out.firmas)) console.log(`${id}: ${e.parties.length} partes, ${e.ownership.length} aristas, ${e.investmentBooks.length} libros, ${e.managedPortfolios.length} portafolios, ${e.reportingScopes.length} perímetros`)
