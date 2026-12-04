// Estado de la pantalla Posiciones. Las cifras salen de ./Posiciones.datos.ts (lecturas de src/varenne).
import { DCLogic } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import { ESTADO_INICIAL, construirPosiciones, type EstadoPosiciones } from './Posiciones.datos'

class Component extends DCLogic {
  state: EstadoPosiciones = { ...ESTADO_INICIAL }
  renderVals() {
    const vals = construirPosiciones(this.state, (p) => this.setState(p))
    // «Exportar a Excel» no hace nada en el prototipo: avisa y no simula éxito.
    return { ...vals, exportXls: avisarAccion, hasToast: false, toast: '', toastOff: () => {} }
  }
}

export default Component
