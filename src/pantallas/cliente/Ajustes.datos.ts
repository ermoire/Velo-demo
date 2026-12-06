// Datos de /cliente/ajustes: la firma activa (personas, custodios y sus ventanas de entrega, nombres de la firma).
import type VENTANAS_QUILLAY from '@/datos/extra/ventanas.json'
import { extraActiva, FIRMA_ACTIVA } from '@/datos/firma-activa'
import { firmaCatalogo } from '@/datos/firma-seleccion'
import type { Ventana } from '@/datos/ventanas'
import { USUARIO_ID } from '@/datos/vistas-barra'
import { DATOS, nombrePersona } from '@/varenne/lectura'
import type { CustodioAjustes } from '@/comp/AjustesCuerpo'
import { correoDe } from '@/comp/ajustes.logica'
import type { PersonaAjustes } from '@/comp/ajustes.logica'

const ventanas = await extraActiva<typeof VENTANAS_QUILLAY>('ventanas')

export const FIRMA_ID = FIRMA_ACTIVA
const catalogo = firmaCatalogo(FIRMA_ACTIVA)
export const NOMBRE_FIRMA = catalogo?.nombre ?? DATOS.firma.nombre
export const CORTO_FIRMA = catalogo?.corto ?? NOMBRE_FIRMA.split(' ')[0] ?? NOMBRE_FIRMA
const PLURAL = DATOS.firma.perimetro?.plural ?? 'familias'
const SINGULAR = DATOS.firma.perimetro?.singular ?? 'familia'

/** Dominio de la firma para correos y portal (como en el .dc.html: «quillay.example»). */
export const DOMINIO = `${CORTO_FIRMA.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()}.example`

const texto = (v: Ventana) => `${v.canal} · ${v.desde} a ${v.hasta} · corte ${v.corte}`

export const CUSTODIOS: CustodioAjustes[] = DATOS.custodios.map((c) => {
  const v = (ventanas.custodios as Ventana[]).find((x) => x.custodioId === c.id)
  return {
    id: c.id,
    nombre: c.nombre,
    texto: v
      ? `${texto(v)} · ${v.requerido ? 'requerido' : 'opcional'}`
      : 'ventana por acordar · requerido',
  }
})

const pp = ventanas.proveedorPrecios
export const PROVEEDOR_PRECIOS = pp
  ? `${pp.canal} · ${pp.desde} a ${pp.hasta} · corte ${pp.corte} · opcional`
  : null

const nFam = (id: string): string => {
  const n = DATOS.familias.filter((f) => f.banqueroId === id).length
  return `${n} ${n === 1 ? SINGULAR : PLURAL}`
}

export const YO = DATOS.personas.find((p) => p.id === USUARIO_ID) ?? DATOS.personas[0]!

// Personas de la organización cliente: quien administra, cada banquero con su cartera y el revisor de varenne.
export const PERSONAS: PersonaAjustes[] = [
  ...DATOS.personas
    .filter((p) => p.rol === 'org_admin')
    .map((p) => ({
      id: p.id,
      nombre: p.nombre,
      rol: 'Administrador' as const,
      alcance: `Administración · toda la organización · ${nFam(p.id)}`,
    })),
  ...DATOS.personas
    .filter((p) => p.rol === 'family_viewer')
    .map((p) => ({
      id: p.id,
      nombre: p.nombre,
      rol: 'Banquero' as const,
      alcance: `${p.funcion} · ${nFam(p.id)}`,
    })),
  {
    id: 'P-02',
    nombre: nombrePersona('P-02'),
    rol: 'Revisor' as const,
    alcance: 'Revisor · aprueba, no opera',
  },
]

export const CORREO_YO = correoDe(YO.nombre, DOMINIO)
export const FAMILIAS = DATOS.familias.map((f) => f.nombre)
