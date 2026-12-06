// @ts-nocheck
// Riesgos · estado de la interfaz. Todo se cuenta desde las firmas visibles según el selector «Cliente» (./Riesgos.datos):
// con «Todos los clientes» se ve el bosque (las 4 firmas, con una fila por cliente) y al elegir uno, ese cliente.
// Acciones sobre un insight (crear plan de acción, asignar responsable, descartar con motivo, reabrir) quedan en la
// sesión (GESTION_RIESGOS) con «Deshacer». Las excepciones de QA se leen de la sesión de /bpo/qa (DECISIONES_QA).
// La ventana de entrega por custodio es la de cada firma (extra «ventanas», la misma fuente que '@/datos/ventanas').
import { DCLogic } from '@/comp/dc'
import { definirMapa, haceCuanto } from '@/comp/sesion'
import { FIRMAS } from '@/datos/firmas'
import { TODAS, firmasVisibles } from '@/datos/cliente-bpo'
import { HEAD_ID, ANALISTA_ID } from '@/datos/vistas-bpo'
import { nombrePersona } from '@/varenne/lectura'
import { numero } from '@/varenne/formato'
import * as D from './Riesgos.datos'
import { resumenQA } from './QA.universo'

/** Gestión de un insight en la sesión, por clave global (`ORG-EJ-02/i1`). Solo la escribe y la lee /bpo/riesgos. */
export const GESTION_RIESGOS = definirMapa('bpo.riesgos.gestion')

/** Equipo BPO al que se puede asignar (personas compartidas por las 4 firmas). */
const EQUIPO = ['P-01', 'P-02', 'P-03']
const n = (x) => numero(String(x))
const plural = (k, uno, varios) => n(k) + ' ' + (k === 1 ? uno : varios)

class Component extends DCLogic {
  renderVals() {
    const st = Object.assign(
      { tab: 'all', sel: null, full: false, per: 'mes', open: false, form: null, txt: '', resp: '' },
      this.state || {},
    )
    const P = this.props || {}
    const gest = P.gestion || {}
    const decQA = P.decisiones || {}
    const ajustes = P.ajustes || {}
    const ahora = P.ahora || Date.now()
    const cliente = P.cliente || TODAS
    const todas = cliente === TODAS
    const fids = firmasVisibles(cliente)
    const fs = D.fuentes(fids)
    const set = (o) => this.setState(o)
    const val = (e) => (e && e.target ? e.target.value : e)

    // ── insights con la gestión de la sesión encima
    const I = D.incidencias(fs).map((i) => {
      const g = gest[i.gid] || {}
      const desc = !!g.descartada
      const owner = g.responsable ? g.responsable.nombre : i.owner
      const extra = []
      if (g.plan) extra.push('Plan de acción · ' + g.plan.responsable + ' · ' + haceCuanto(g.plan.en, ahora))
      if (g.responsable) extra.push('Responsable asignado ' + haceCuanto(g.responsable.en, ahora))
      if (desc) extra.push('Descartado por ' + nombrePersona(g.descartada.personaId) + ' · ' + haceCuanto(g.descartada.en, ahora))
      return Object.assign({}, i, {
        g,
        desc,
        owner,
        chipV: desc ? 'chip-plain' : g.plan ? 'chip-info' : i.chip,
        sevV: desc ? 'Descartado' : g.plan ? 'Con plan de acción' : i.sev,
        areaV: (todas ? i.firma + ' · ' : '') + i.area + (desc || g.plan ? ' · ' + i.sev.toLowerCase() : ''),
        mV: i.m + (extra.length ? ' · ' + extra.join(' · ') : ''),
      })
    })
    const vivos = I.filter((i) => !i.desc)
    const T = [
      ['all', 'Todos'],
      ['alto', 'Alto'],
      ['medio', 'Medio'],
      ['bajo', 'Bajo'],
      ['desc', 'Descartados'],
    ]
    const enTab = (t) => (t === 'all' ? I : t === 'desc' ? I.filter((i) => i.desc) : vivos.filter((i) => i.lvl === t))
    const tabs = T.filter((t) => t[0] !== 'desc' || I.some((i) => i.desc)).map((t) => ({
      lbl: t[1],
      n: enTab(t[0]).length,
      on: st.tab === t[0],
      pick: () => set({ tab: t[0] }),
    }))
    const tab = st.tab === 'desc' && !I.some((i) => i.desc) ? 'all' : st.tab
    const list = enTab(tab)
      .map((i, k) => ({ i, k }))
      .sort((a, b) => Number(a.i.desc) - Number(b.i.desc) || a.k - b.k)
      .map((x) => x.i)
    const s = I.find((i) => i.gid === st.sel) || list[0] || I[0]
    const rows = list.map((i) => ({
      ...i,
      key: i.gid,
      on: st.open && s && i.gid === s.gid,
      pick: () => set({ sel: i.gid, open: true, form: null, txt: '', resp: '' }),
    }))
    const altos = vivos.filter((i) => i.lvl === 'alto').length
    const corteMes = 'el cierre de noviembre'

    // ── acciones del panel
    const quien = nombrePersona(HEAD_ID)
    const txt = String(st.txt || '')
    const resp = st.resp || (s ? EQUIPO.find((id) => nombrePersona(id) === s.owner) || ANALISTA_ID : ANALISTA_ID)
    const g = (s && s.g) || {}
    const guardar = (valor, texto, detalle) => GESTION_RIESGOS.hacer(s.gid, valor, texto, { detalle })
    const sinForm = { form: null, txt: '', resp: '' }
    const acc = s
      ? {
          desc: s.desc,
          plan: g.plan
            ? {
                texto: g.plan.texto,
                meta: 'Responsable ' + g.plan.responsable + ' · creado por ' + nombrePersona(g.plan.personaId) + ' · ' + haceCuanto(g.plan.en, ahora),
              }
            : null,
          descTxt: s.desc
            ? '«' + g.descartada.motivo + '» · ' + nombrePersona(g.descartada.personaId) + ' · ' + haceCuanto(g.descartada.en, ahora)
            : '',
          form: st.form,
          txt,
          equipo: EQUIPO.map((id) => ({ id, nombre: nombrePersona(id) })),
          resp,
          setTxt: (e) => set({ txt: val(e) }),
          setResp: (e) => set({ resp: val(e) }),
          cancelar: () => set(sinForm),
          abrirPlan: () => set({ form: 'plan', txt: s.rec, resp }),
          abrirAsig: () => set({ form: 'asig', resp }),
          abrirDesc: () => set({ form: 'desc', txt: '' }),
          planOff: txt.trim().length < 10,
          descOff: txt.trim().length < 10,
          crearPlan: () => {
            if (txt.trim().length < 10) return
            const r = nombrePersona(resp)
            guardar(
              Object.assign({}, g, { plan: { texto: txt.trim(), responsable: r, personaId: HEAD_ID, en: Date.now() } }),
              'Plan de acción creado',
              s.area + ' · ' + s.firma + ' · responsable ' + r,
            )
            set(sinForm)
          },
          asignar: () => {
            const r = nombrePersona(resp)
            guardar(
              Object.assign({}, g, { responsable: { nombre: r, personaId: HEAD_ID, en: Date.now() } }),
              'Responsable asignado · ' + r,
              s.area + ' · ' + s.firma,
            )
            set(sinForm)
          },
          descartar: () => {
            if (txt.trim().length < 10) return
            guardar(
              Object.assign({}, g, { descartada: { motivo: txt.trim(), personaId: HEAD_ID, en: Date.now() } }),
              'Riesgo descartado con motivo',
              s.area + ' · ' + s.firma,
            )
            set(sinForm)
          },
          reabrir: () => {
            const sig = Object.assign({}, g)
            delete sig.descartada
            guardar(Object.keys(sig).length ? sig : undefined, 'Riesgo reabierto', s.area + ' · ' + s.firma)
          },
        }
      : null

    // ── excepciones de QA (con las decisiones de /bpo/qa)
    const qas = fids.map((f) => resumenQA(f, decQA, ajustes))
    const qa = {
      abiertas: qas.reduce((a, r) => a + r.abiertas, 0),
      aceptadas: qas.reduce((a, r) => a + r.aceptadas, 0),
      retenidas: qas.reduce((a, r) => a + r.retenidas, 0),
    }
    const qaTxt =
      plural(qa.abiertas, 'excepción abierta', 'excepciones abiertas') +
      ' · ' +
      plural(qa.aceptadas, 'aceptada', 'aceptadas') +
      ' con justificación · ' +
      plural(qa.retenidas, 'cartola retenida', 'cartolas retenidas')

    // ── bosque: una fila por cliente
    const porCliente = todas
      ? FIRMAS.map((f, k) => {
          const uno = [D.fuente(f.id)]
          const kp = D.indicadores(uno)
          const r = qas[k]
          const alt = vivos.filter((i) => i.firmaId === f.id && i.lvl === 'alto').length
          return {
            key: f.id,
            n: f.nombre,
            sub: plural(f.familias, f.perimetro.singular, f.perimetro.plural) + ' · ' + plural(f.cuentas, 'cuenta', 'cuentas'),
            arch: kp[0].v,
            cuad: kp[1].v,
            casos: kp[2].v,
            qa: plural(r.abiertas, 'abierta', 'abiertas') + ' · ' + plural(r.aceptadas, 'aceptada', 'aceptadas'),
            qaCls: r.abiertas ? 'neg' : '',
            altos: n(alt),
            altCls: alt ? 'neg' : '',
            pick: () => P.elegirCliente && P.elegirCliente(f.id),
          }
        })
      : []

    const enc = D.encabezado(fs)
    const per = D.d0(fs, st.per)
    const PP = [
      ['hoy', 'Hoy'],
      ['sem', 'Semana'],
      ['mes', 'Mes'],
    ]
    const pers = PP.map((p) => ({
      lbl: p[1],
      on: st.per === p[0],
      pick: () => set({ per: p[0] }),
    }))
    return {
      meta: enc.meta,
      fuentesNota: enc.nota,
      sum:
        altos === 0
          ? 'Ningún riesgo alto requiere atención en ' + corteMes + '.'
          : (altos === 1 ? 'Un riesgo alto requiere' : plural(altos, '', 'riesgos altos').trim() + ' requieren') +
            ' atención en ' +
            corteMes +
            (todas ? ', en ' + plural(new Set(vivos.filter((i) => i.lvl === 'alto').map((i) => i.firmaId)).size, 'cliente', 'clientes') : '') +
            '.',
      qaTxt,
      qaCls: qa.abiertas ? 'neg' : '',
      todas,
      porCliente,
      wf: D.motor(fs),
      rec: D.recepcion(fs),
      kpis: D.indicadores(fs),
      d0: { t: per.t, sub: per.sub },
      ventanaNota: D.notaVentanas(fs),
      days: per.dias,
      nDias: String(per.dias.length),
      tabs,
      rows,
      s,
      acc,
      pers,
      open: st.open && !!s,
      close: () => set({ open: false, full: false, form: null }),
      drCls: st.full ? 'full' : '',
      grid: per.filas,
      full: st.full,
      notFull: !st.full,
      fullLbl: st.full ? 'Reducir a panel' : 'Abrir a pantalla completa',
      toggleFull: () => set({ full: !st.full }),
    }
  }
}

export default Component
