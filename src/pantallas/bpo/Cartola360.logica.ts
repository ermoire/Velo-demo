// @ts-nocheck
// Origen: Cartola360.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  renderVals() {
    const go = (id) => () => {
      const e = document.getElementById(id)
      if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    return {
      secs: [
        { l: 'Resumen', go: go('s-res') },
        { l: 'Patrimonio', go: go('s-evo') },
        { l: 'Rentabilidad', go: go('s-ren') },
        { l: 'Composición', go: go('s-com') },
        { l: 'Atribución', go: go('s-atr') },
        { l: 'Riesgo y liquidez', go: go('s-rie') },
        { l: 'Flujos y renta fija', go: go('s-fl') },
        { l: 'Alternativos y costos', go: go('s-alt') },
        { l: 'Posiciones', go: go('s-pos') },
        { l: 'Señales y calidad', go: go('s-sig') },
      ],
    }
  }
}

export default Component
