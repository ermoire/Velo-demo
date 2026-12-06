// Datos de /bpo/ajustes: el equipo del BPO, las 4 firmas que atiende y los custodios de todas ellas.
import type VENTANAS_QUILLAY from '@/datos/extra/ventanas.json'
import { cargarExtra, datosDe, FIRMAS } from '@/datos/firmas'
import { familiasUniverso } from '@/datos/universo'
import type { Ventana } from '@/datos/ventanas'
import type { ClienteBpo, CustodioAjustes } from '@/comp/AjustesCuerpo'
import { correoDe, type PersonaAjustes } from '@/comp/ajustes.logica'

const ventanas = await Promise.all(
  FIRMAS.map((f) => cargarExtra<typeof VENTANAS_QUILLAY>(f.id, 'ventanas')),
)

export const DOMINIO = 'varenne.cl'
const EQUIPO = datosDe(FIRMAS[0]!.id).personas.filter((p) => p.rol === 'bpo_operator')
export const YO = EQUIPO.find((p) => p.id === 'P-01') ?? EQUIPO[0]!
export const CORREO_YO = correoDe(YO.nombre, DOMINIO)

const n = FIRMAS.length
/** El equipo del BPO (compartido por las 4 firmas). */
export const PERSONAS: PersonaAjustes[] = EQUIPO.map((p) =>
  p.funcion.includes('checker')
    ? {
        id: p.id,
        nombre: p.nombre,
        rol: 'Revisor',
        alcance: `Revisor · aprueba, no opera · ${n} clientes`,
      }
    : { id: p.id, nombre: p.nombre, rol: 'Operaciones', alcance: `Operaciones · ${n} clientes` },
)

/** Las firmas que atiende el BPO, con su tamaño (del catálogo). */
export const CLIENTES: ClienteBpo[] = FIRMAS.map((f) => ({
  id: f.id,
  nombre: f.nombre,
  detalle: `${f.tipo === 'wealth_manager' ? 'Wealth manager' : 'Family office'} · ${f.familias} ${f.perimetro.plural} · ${f.carteras} carteras · ${f.cuentas} cuentas`,
}))

const texto = (v: Ventana) => `${v.canal} · ${v.desde} a ${v.hasta} · corte ${v.corte}`

/** Custodios de las 4 firmas, sin repetir, con su ventana y las firmas que entregan por él. */
export const CUSTODIOS: CustodioAjustes[] = (() => {
  const vistos = new Map<string, { nombre: string; texto: string; firmas: string[] }>()
  FIRMAS.forEach((f, i) => {
    for (const c of datosDe(f.id).custodios) {
      const v = (ventanas[i]!.custodios as Ventana[]).find((x) => x.custodioId === c.id)
      const e = vistos.get(c.id) ?? {
        nombre: c.nombre,
        texto: v ? texto(v) : 'ventana por acordar',
        firmas: [],
      }
      e.firmas.push(f.corto)
      vistos.set(c.id, e)
    }
  })
  return [...vistos.entries()].map(([id, e]) => ({
    id,
    nombre: e.nombre,
    texto: `${e.texto} · ${e.firmas.join(', ')}`,
  }))
})()

/** Familias y clientes de las 4 firmas («Familia Altamira · Quillay»). */
export const FAMILIAS = familiasUniverso().map(
  (f) => `${f.nombre} · ${FIRMAS.find((x) => x.id === f.firmaId)?.corto ?? f.firma}`,
)

/** Quien firmó el acuerdo vigente con la primera firma (la administradora de Quillay). */
export const FIRMA_ACUERDO =
  datosDe(FIRMAS[0]!.id).personas.find((p) => p.rol === 'org_admin')?.nombre ?? YO.nombre
