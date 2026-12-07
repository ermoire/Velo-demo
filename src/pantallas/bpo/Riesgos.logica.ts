// @ts-nocheck
// Riesgos · estado de la interfaz. Recepción, indicadores y motor se cuentan desde Quillay (./Riesgos.datos);
// las incidencias y la grilla diaria del D+0 vienen de src/datos/extra/riesgos.json.
import { DCLogic } from '@/comp/dc'
import DATOS_RIESGOS from '@/datos/extra/riesgos.json'
import * as D from './Riesgos.datos'
import { DIA_VENTANA, ROTULO_VENTANAS } from '@/datos/ventanas'

class Component extends DCLogic {
  renderVals() {
    const st = Object.assign(
      { tab: 'all', sel: 'i1', full: false, per: 'sem', open: false },
      this.state || {},
    )
    const I = DATOS_RIESGOS.incidencias
    const T = [
      ['all', 'Todos'],
      ['alto', 'Alto'],
      ['medio', 'Medio'],
      ['bajo', 'Bajo'],
    ]
    const tabs = T.map((t) => ({
      lbl: t[1],
      n: t[0] === 'all' ? I.length : I.filter((i) => i.lvl === t[0]).length,
      on: st.tab === t[0],
      pick: () => {
        const f = I.filter((i) => t[0] === 'all' || i.lvl === t[0])
        this.setState({ tab: t[0], sel: f[0].id })
      },
    }))
    const list = I.filter((i) => st.tab === 'all' || i.lvl === st.tab)
    const s = I.find((i) => i.id === st.sel) || list[0]
    const rows = list.map((i) => ({
      ...i,
      on: st.open && i.id === s.id,
      pick: () => this.setState({ sel: i.id, open: true }),
    }))
    const P = [
      ['hoy', 'Hoy'],
      ['sem', 'Semana'],
      ['mes', 'Mes'],
    ]
    const pers = P.map((p) => ({
      lbl: p[1],
      on: st.per === p[0],
      pick: () => this.setState({ per: p[0] }),
    }))
    const DD = DATOS_RIESGOS.dias
    return {
      wf: D.motor(),
      rec: D.recepcion(),
      kpis: D.indicadores(),
      d0: D.titularD0(),
      ventanaNota: ROTULO_VENTANAS + ', ' + DIA_VENTANA,
      days: DD,
      tabs,
      rows,
      s,
      pers,
      open: st.open,
      close: () => this.setState({ open: false, full: false }),
      drCls: st.full ? 'full' : '',
      grid: DATOS_RIESGOS.grilla,
      full: st.full,
      notFull: !st.full,
      fullLbl: st.full ? 'Reducir a panel' : 'Abrir a pantalla completa',
      toggleFull: () => this.setState({ full: !st.full }),
    }
  }
}

export default Component
