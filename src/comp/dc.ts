// Adaptador mínimo para la lógica heredada de los .dc.html (clase `Component` con `state`,
// `setState` y `renderVals()`). El visor del canvas no se reconstruye: esto solo
// conecta esa clase al ciclo de vida de React sin cambiar su lógica.
import { useReducer, useRef } from 'react'

export class DCLogic {
  props: any
  state: any = {}
  _forzar: () => void = () => {}
  constructor(props?: any) {
    this.props = props ?? {}
  }
  setState(parcial: any, despues?: () => void) {
    const siguiente = typeof parcial === 'function' ? parcial(this.state, this.props) : parcial
    this.state = { ...this.state, ...siguiente }
    this._forzar()
    if (despues) despues()
  }
  renderVals(): any {
    return {}
  }
}

export function useDC<T extends DCLogic>(Clase: new (props?: any) => T, props: any = {}): any {
  const [, forzar] = useReducer((n: number) => n + 1, 0)
  const ref = useRef<T | null>(null)
  if (ref.current === null) ref.current = new Clase(props)
  const inst = ref.current
  inst._forzar = forzar as () => void
  inst.props = props
  return inst.renderVals()
}
