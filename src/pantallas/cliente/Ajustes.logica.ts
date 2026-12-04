// @ts-nocheck
// Origen: Ajustes.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  renderVals() {
    const T = {
      menta: {
        name: 'Menta',
        accent: '#2E9C78',
        pressed: '#22755A',
        weak: '#E6F4EA',
        wash: '#E6F4EA',
        wash2: '#FAF3E1',
        on: '#0B0B0C',
      },
      lavanda: {
        name: 'Lavanda',
        accent: '#7B61FF',
        pressed: '#7B61FF',
        weak: '#EEF1FF',
        wash: '#A9B5C8',
        wash2: '#EEF1FF',
        on: '#0B0B0C',
      },
      rosa: {
        name: 'Rosa',
        accent: '#E0476F',
        pressed: '#E0476F',
        weak: '#FBECEC',
        wash: '#FBECEC',
        wash2: '#FAF3E1',
        on: '#0B0B0C',
      },
      miel: {
        name: 'Miel',
        accent: '#D9921F',
        pressed: '#C98612',
        weak: '#FAF3E1',
        wash: '#FAF3E1',
        wash2: '#FAF3E1',
        on: '#0B0B0C',
      },
      arena: {
        name: 'Arena',
        accent: '#8C7B66',
        pressed: '#716250',
        weak: '#FBECEC',
        wash: '#FAF3E1',
        wash2: '#FAF3E1',
        on: '#0B0B0C',
      },
      grafito: {
        name: 'Grafito',
        accent: '#697077',
        pressed: '#4A4A4A',
        weak: '#F1F3F4',
        wash: '#DADCE0',
        wash2: '#E8EAED',
        on: '#FFFFFF',
      },
    }
    const st = this.state || {}
    const sv = (window.__vkTheme && window.__vkTheme.read()) || {}
    const k = st.c || sv.c || this.props.color || 'menta'
    const t = T[k] || T.menta
    const leftOn = st.leftOn !== undefined ? !!st.leftOn : !!sv.leftOn
    const lk = st.l || sv.l || 'lavanda'
    const sec = st.sec || 'apa'
    const SK = [
      'apa',
      'cta',
      'reg',
      'not',
      'seg',
      'acc',
      'per',
      'opa',
      'cus',
      'prc',
      'rec',
      'dec',
      'pol',
      'fee',
      'rpt',
      'brd',
      'ask',
      'dat',
      'int',
    ]
    const nv = {}
    SK.forEach((q) => {
      nv['is_' + q] = sec === q
      nv['cur_' + q] = sec === q ? 'page' : 'false'
      nv['go_' + q] = () => this.setState({ sec: q })
    })
    const persist = (o) => {
      const n = Object.assign({ c: k, leftOn: leftOn, l: lk }, o)
      this.setState(n)
      if (window.__vkTheme) window.__vkTheme.save(n)
    }
    const wl = leftOn ? (T[lk] || T.lavanda).wash : t.wash
    const ring = (on) =>
      on ? '0 0 0 2px #FFFFFF, 0 0 0 4px #0B0B0C' : 'inset 0 0 0 1px rgba(0,0,0,.14)'
    const swatches = Object.keys(T).map((id) => ({
      id: id,
      name: T[id].name,
      fill: T[id].accent,
      on: id === k ? 'true' : 'false',
      ring: ring(id === k),
      pick: () => persist({ c: id }),
    }))
    const leftSwatches = Object.keys(T).map((id) => ({
      id: id,
      name: T[id].name,
      fill: T[id].wash,
      on: id === lk ? 'true' : 'false',
      ring: ring(id === lk),
      pick: () => persist({ l: id }),
    }))
    const shellStyle =
      '--v-accent:' +
      t.accent +
      ';--v-accent-pressed:' +
      t.pressed +
      ';--v-accent-weak:' +
      t.weak +
      ';--v-wash-l:' +
      wl +
      ';--v-wash-r:' +
      t.wash2 +
      ';--brand-accent:' +
      t.accent +
      ';--brand-accent-pressed:' +
      t.pressed +
      ';--brand-accent-weak:' +
      t.weak +
      ';--brand-on-accent:' +
      t.on
    return Object.assign(nv, {
      accent: t.accent,
      cname: t.name,
      washL: wl,
      washR: t.wash2,
      shellStyle: shellStyle,
      swatches: swatches,
      leftSwatches: leftSwatches,
      leftOn: leftOn,
      leftOff: !leftOn,
      leftOnStr: leftOn ? 'true' : 'false',
      switchBg: leftOn ? '#0B0B0C' : '#DADCE0',
      switchJustify: leftOn ? 'flex-end' : 'flex-start',
      toggleLeft: () => persist({ leftOn: !leftOn }),
      reset: () => persist({ c: 'menta', leftOn: false, l: 'lavanda' }),
    })
  }
}

export default Component
