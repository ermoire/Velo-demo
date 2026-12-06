// Une el selector «Cliente» del BPO (src/datos/cliente-bpo.ts, en la sesión) con la firma activa (localStorage,
// src/datos/firma-seleccion.ts) que leen los módulos de detalle (lectura.ts, operacion.ts, vistas-cartola360…).
// Esos módulos se evalúan una vez por carga, así que bajar del bosque a una firma recarga la página en esa firma.
//
//   const { firmaId, todas, cargando } = useFirmaBpo()
//     todas     → «Todos los clientes»: la pantalla pinta el bosque (src/datos/bosque-bpo.ts)
//     cargando  → se eligió otra firma y la página se está recargando en ella (no pintes el detalle viejo)
//     firmaId   → la firma activa (la que muestra el detalle)
//   abrirEnFirma(firmaId, '/bpo/carteras?alcance=familia:F03')  baja del bosque a una firma (recarga en esa ruta)
import { useEffect } from 'react'
import { FIRMA_ACTIVA } from '@/datos/firma-activa'
import { elegirFirma, nombreFirma } from '@/datos/firmas'
import { CLAVE_CLIENTE_BPO, TODAS, useClienteBpo } from '@/datos/cliente-bpo'
import { escribirSesion } from './sesion'

export interface FirmaBpo {
  elegido: string
  todas: boolean
  cargando: boolean
  firmaId: string
  nombre: string
}

// Sin transición entre documentos al recargar en otra firma: la página nueva monta sus estilos después de cargar y la
// transición se abortaría con error en la consola.
function sinTransicion(): void {
  const el = document.createElement('style')
  el.textContent = '@view-transition { navigation: none; }'
  document.head.appendChild(el)
}

// abrirEnFirma ya navega a la ruta pedida: el efecto de useFirmaBpo no debe recargar encima (perdería la ruta).
let navegando = false

export function useFirmaBpo(): FirmaBpo {
  const [elegido] = useClienteBpo()
  const todas = elegido === TODAS
  const cargando = !todas && elegido !== FIRMA_ACTIVA
  useEffect(() => {
    if (!cargando || navegando) return
    sinTransicion()
    elegirFirma(elegido)
  }, [cargando, elegido])
  return { elegido, todas, cargando, firmaId: FIRMA_ACTIVA, nombre: nombreFirma(FIRMA_ACTIVA) }
}

/** Elige el cliente en el selector del BPO y abre `ruta` (con su query) ya en esa firma. */
export function abrirEnFirma(firmaId: string, ruta: string): void {
  navegando = true
  elegirFirma(firmaId, { recargar: false })
  sinTransicion()
  window.location.assign(import.meta.env.BASE_URL.replace(/\/$/, '') + ruta)
  escribirSesion(CLAVE_CLIENTE_BPO, firmaId)
}
