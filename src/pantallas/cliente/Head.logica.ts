// @ts-nocheck
// Origen: Head.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { nav: true }
  }
  renderVals() {
    const self = this
    return {
      navCls: this.state.nav ? '' : 'nav-off',
      toggleNav: function () {
        self.setState({ nav: !self.state.nav })
      },
    }
  }
}

export default Component
