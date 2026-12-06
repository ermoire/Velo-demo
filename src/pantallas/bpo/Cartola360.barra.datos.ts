// Barra superior de /bpo/cartola360 según el cliente elegido en el BPO (src/datos/cliente-bpo.ts): migas, resultados
// del buscador (cartolas, familias o clientes, archivos) y «Por aprobar». Con «Todos los clientes» mezcla las 4 firmas
// y rotula cada resultado con su firma; con un cliente, solo los suyos. Las claves son globales (firmaId/id).
import { casosBosque, familiasBosque } from '@/datos/bosque-bpo'
import { datosDe, FIRMAS, nombreFirma } from '@/datos/firmas'
import { TODAS } from '@/datos/cliente-bpo'
import { fecha, mesLargo } from '@/varenne/formato'

export interface ResultadoBarra {
  /** firmaId/id: única entre firmas. */
  clave: string
  firmaId: string
  titulo: string
  sub: string
  /** Ruta a abrir ya en la firma del resultado. */
  ruta: string
}

export interface BarraCartola360 {
  /** «Quillay Patrimonial» o «Todos los clientes». */
  cliente: string
  cartolas: ResultadoBarra[]
  clientes: ResultadoBarra[]
  archivos: ResultadoBarra[]
  porAprobar: ResultadoBarra[]
}

const TIPO_ARCHIVO = {
  saldos: 'Saldos',
  movimientos: 'Cartola de movimientos',
  precios: 'Precios',
} as const

export function barraCartola360(elegido: string): BarraCartola360 {
  const ids =
    elegido === TODAS
      ? FIRMAS.map((f) => f.id)
      : FIRMAS.filter((f) => f.id === elegido).map((f) => f.id)
  const varias = ids.length > 1
  const conFirma = (firmaId: string, sub: string) =>
    varias ? `${nombreFirma(firmaId)} · ${sub}` : sub
  // Con varias firmas, los primeros de cada una (así ninguna queda fuera de la vista inicial del buscador).
  const porFirma = varias ? 1 : 3

  const cartolas = ids.flatMap((id) =>
    casosBosque([id])
      .slice(0, porFirma)
      .map((c) => ({
        clave: c.clave,
        firmaId: id,
        titulo: `${c.familia} · ${c.custodio}`,
        sub: conFirma(id, `${c.veredicto} · ${c.diferencia}`),
        ruta: `/bpo/cartola?cid=${encodeURIComponent(c.id)}`,
      })),
  )

  const clientes = familiasBosque(ids).map((x) => ({
    clave: x.clave,
    firmaId: x.firmaId,
    titulo: x.nombre,
    sub: conFirma(
      x.firmaId,
      `${x.carteras} ${x.carteras === 1 ? 'cartera' : 'carteras'} · ${x.abiertos === 0 ? 'sin casos abiertos' : `${x.abiertos} ${x.abiertos === 1 ? 'caso abierto' : 'casos abiertos'}`}`,
    ),
    ruta: `/bpo/cartola360?alcance=${encodeURIComponent(`familia:${x.familiaId}`)}`,
  }))

  const archivos = ids.flatMap((id) => {
    const d = datosDe(id)
    const vistos = new Set<string>()
    return d.entregas
      .filter(
        (e) =>
          e.periodo === d.firma.periodo && (e.recepcion === 'faltante' || e.recepcion === 'tarde'),
      )
      .filter((e) => {
        const k = `${e.custodioId}|${e.tipoArchivo}|${e.recepcion}`
        return vistos.has(k) ? false : (vistos.add(k), true)
      })
      .slice(0, porFirma === 1 ? 1 : 2)
      .map((e) => {
        const custodio = d.custodios.find((c) => c.id === e.custodioId)?.nombre ?? e.custodioId
        const sub =
          e.recepcion === 'faltante'
            ? `No recibida · ${mesLargo(`${d.firma.periodo}-01`)}`
            : `Recibida con retraso${e.recibidoEn ? ` · ${fecha(e.recibidoEn.slice(0, 10))}` : ''}`
        return {
          clave: `${id}/${e.id}`,
          firmaId: id,
          titulo: `${TIPO_ARCHIVO[e.tipoArchivo]} de ${custodio}`,
          sub: conFirma(id, sub),
          ruta: '/bpo/flujo',
        }
      })
  })

  const porAprobar = ids.flatMap((id) => {
    const d = datosDe(id)
    return d.cola
      .filter(
        (i) => i.estado !== 'resuelto' && i.estado !== 'borrador' && i.espera === 'aprobacion',
      )
      .map((i) => {
        const familia = i.familiaId
          ? d.familias.find((x) => x.id === i.familiaId)?.nombre
          : undefined
        return {
          clave: `${id}/${i.codigo}`,
          firmaId: id,
          titulo: familia ? `${i.codigo} · ${familia}` : i.codigo,
          sub: conFirma(id, i.titulo),
          ruta: '/bpo/main',
        }
      })
  })

  return {
    cliente: elegido === TODAS ? 'Todos los clientes' : nombreFirma(elegido),
    cartolas,
    clientes,
    archivos,
    porAprobar,
  }
}
