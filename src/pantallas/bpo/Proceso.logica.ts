// @ts-nocheck
// Origen: Proceso.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  cpVals() {
    const st = Object.assign(
      { tab: 'res', pf: 'all', open: false, sel: null, full: false, flow: false },
      this.state.cp || {},
    )
    const set = (p) => this.setState({ cp: Object.assign({}, st, p) })
    const R = [
      {
        id: 'ct1',
        pr: 1,
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'res',
        p: 1,
        acc: 'ACC-1031',
        cust: 'Sura',
        cli: 'Patrimonial Lima',
        port: 'Cartera conservadora',
        pipe: ['ok', 'warn', 'err', 'warn', 'run', ''],
        j: '1 propuesta · 2 en curso por otros',
        q: '+5.000 CLP',
        v: '10:00',
        vCls: 'neg',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct2',
        pr: 2,
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'res',
        p: 2,
        acc: 'ACC-1863',
        cust: 'DVA',
        cli: 'Advisors del Sur',
        port: 'Cartera balanceada',
        pipe: ['err', 'warn', 'ok', 'warn', '', ''],
        j: '1 propuesta · saldos sin recibir',
        q: '−2.000 CLP',
        v: '11:30',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct2v',
        pr: 2,
        base: 'ct2',
        dia: 'vie 18 sep',
        diaSub: 'cierre del lunes',
        tab: 'res',
        p: 3,
        acc: 'ACC-1863',
        cust: 'DVA',
        cli: 'Advisors del Sur',
        port: 'Cartera balanceada',
        pipe: ['err', 'warn', 'ok', 'warn', '', ''],
        j: '1 propuesta · saldos sin recibir',
        q: '−2.000 CLP',
        v: '11:30',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct2s',
        pr: 2,
        base: 'ct2',
        dia: 'sáb 19 sep',
        diaSub: 'cierre del lunes',
        tab: 'res',
        p: 4,
        acc: 'ACC-1863',
        cust: 'DVA',
        cli: 'Advisors del Sur',
        port: 'Cartera balanceada',
        pipe: ['err', 'warn', 'ok', 'warn', '', ''],
        j: '1 propuesta · saldos sin recibir',
        q: '−2.000 CLP',
        v: '11:30',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct2d',
        pr: 2,
        base: 'ct2',
        dia: 'dom 20 sep',
        diaSub: 'cierre del lunes',
        tab: 'res',
        p: 5,
        acc: 'ACC-1863',
        cust: 'DVA',
        cli: 'Advisors del Sur',
        port: 'Cartera balanceada',
        pipe: ['err', 'warn', 'ok', 'warn', '', ''],
        j: '1 propuesta · saldos sin recibir',
        q: '−2.000 CLP',
        v: '11:30',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct3',
        pr: 1,
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'res',
        p: 6,
        acc: 'ACC-6050',
        cust: 'Sura',
        cli: 'Gestión Austral',
        port: 'Cartera renta fija',
        pipe: ['ok', 'warn', 'warn', 'warn', 'ok', ''],
        j: '1 propuesta · 1 con Head del BPO',
        q: '−750 CLP',
        v: '10:30',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct4',
        pr: 3,
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'res',
        p: 7,
        acc: 'ACC-7615',
        cust: 'Ameris',
        cli: 'Capital Regata MFO',
        port: 'Cartera global',
        pipe: ['ok', 'warn', 'ok', 'err', 'warn', ''],
        j: 'sin causa · precio desfasado',
        q: '−219,45 EUR',
        v: '12:00',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct5',
        pr: 3,
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'res',
        p: 8,
        acc: '77001122%:90:EUR',
        cust: 'Sura',
        cli: 'Gestión Austral',
        port: 'sin portafolio',
        pipe: ['ok', 'ok', 'err', 'warn', 'ok', ''],
        j: 'portafolio nuevo',
        q: '+3.400,00 EUR',
        v: '12:00',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
      {
        id: 'ct6',
        pr: 3,
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'esp',
        p: 9,
        acc: 'ACC-2210',
        cust: 'Sura',
        cli: 'Patrimonial Lima',
        port: 'Cartera crecimiento',
        pipe: ['ok', 'ok', 'ok', 'warn', 'ok', ''],
        j: 'falta fecha valor del cliente',
        q: '+250.000 CLP',
        v: 'sin plazo',
        vCls: '',
        who: 'Cliente',
        mine: true,
      },
      {
        id: 'ct7',
        pr: 3,
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'esp',
        p: 10,
        acc: 'ACC-8012',
        cust: 'BTG Pactual',
        cli: 'AGF Cordillera',
        port: 'Fondo mixto',
        pipe: ['ok', 'warn', 'ok', 'warn', 'ok', ''],
        j: 'duplicado · con Head del BPO',
        q: '+48.210,10 USD',
        v: '12:00',
        vCls: '',
        who: 'Analista 01',
        mine: false,
      },
      {
        id: 'ct8',
        pr: 3,
        dia: 'lun 21 sep',
        diaSub: 'D+0 de hoy',
        tab: 'lib',
        p: '—',
        acc: 'ACC-1044',
        cust: 'Ameris',
        cli: 'Capital Regata MFO',
        port: 'Cartera dólar',
        pipe: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'],
        j: '1 aplicada',
        q: '0,00 USD',
        v: '08:47',
        vCls: '',
        who: 'Tú',
        mine: true,
      },
    ]
    const vis = R.filter((r) => r.mine)
    const T = [
      ['res', 'Por resolver'],
      ['esp', 'Esperando a otros'],
      ['lib', 'Liberadas'],
    ]
    const libN = 17
    const SL = {
      ok: 'lista',
      warn: 'con alerta',
      err: 'bloqueada',
      run: 'en curso',
      '': 'pendiente',
    }
    const K = ['recibida', 'validada', 'homologada', 'cuadrada', 'valorizada', 'liberada']
    const CM = {
      'ACC-1031': ['eq1', 'an1'],
      'ACC-6050': ['mf2', 'eq2'],
      '77001122%:90:EUR': ['pn1'],
      'ACC-7615': ['eq3'],
      'ACC-1863': ['mf1'],
    }
    const open = (id) => () => {
      const r = R.find((x) => x.id === id)
      const ids = r && r.tab === 'res' && CM[r.acc]
      if (ids) {
        const rs = this.state.res || {}
        const c = ids.find((i) => rs[i] !== 'ok' && rs[i] !== 'prop') || ids[0]
        this.setState({ open: true, kind: 'case', sel: c, dtab: 'jus', full: false, jd: null })
        return
      }
      set({ open: true, sel: id })
    }
    const inTab = vis.filter((r) => r.tab === st.tab)
    const rows = inTab
      .filter((r) => st.pf === 'all' || r.pr === st.pf)
      .map((r) =>
        Object.assign({}, r, {
          pCls: r.p === 1 ? 'p1' : '',
          selCls: st.open && st.sel === r.id ? 'sel' : '',
          pipeLbl: r.pipe.map((d, i) => K[i] + ' ' + SL[d]).join(', '),
          pick: open(r.id),
        }),
      )
    const q = vis.filter((r) => r.tab === (st.tab === 'lib' ? 'res' : st.tab))
    const k = q.findIndex((r) => r.id === st.sel),
      nx = q[k + 1]
    return {
      cpTabs: T.map((t) => ({
        lbl: t[1],
        n: t[0] === 'lib' ? libN : vis.filter((r) => r.tab === t[0]).length,
        on: st.tab === t[0],
        pick: () => set({ tab: t[0] }),
      })),
      cpRows: rows,
      cpPf: [
        [1, 'Prioridad 1'],
        [2, 'Prioridad 2'],
        [3, 'Prioridad 3'],
        ['all', 'Todas las cartolas'],
      ].map((x) => ({
        lbl: x[1],
        n: x[0] === 'all' ? inTab.length : inTab.filter((r) => r.pr === x[0]).length,
        on: String(st.pf === x[0]),
        pick: () => set({ pf: x[0] }),
      })),
      cpNone: rows.length === 0,
      cpFoot:
        st.tab === 'lib'
          ? 'Se muestra 1 de ' + libN + ' cartolas liberadas'
          : rows.length +
            (st.pf === 'all' ? '' : ' de ' + inTab.length) +
            ' cartolas' +
            (st.pf === 'all' ? '' : ' · prioridad ' + st.pf) +
            ' · ordenadas por prioridad · clic para ver cómo se explica cada diferencia',
      cpFlow: st.flow,
      cpFlowOpen: String(st.flow),
      cpToggleFlow: () => set({ flow: !st.flow }),
      cpOpen: st.open,
      cpFull: st.full,
      cpDrCls: st.full ? 'full' : '',
      cpCid: (R.find((r) => r.id === st.sel) || {}).base || st.sel || 'ct1',
      cpToggleFull: () => set({ full: !st.full }),
      cpClose: () => set({ open: false, full: false }),
      cpNext: nx ? () => set({ sel: nx.id, open: true }) : null,
      cpNextLbl: nx ? 'Siguiente caso · ' + nx.acc + ' · quedan ' + (q.length - k - 1) : '',
      cpNextTip: nx ? nx.cli + ' · vence ' + nx.v : '',
    }
  }
  renderVals() {
    const st = Object.assign(
      {
        step: 3,
        cap: 'comp',
        ct: 'all',
        res: {},
        opt: {},
        corr: {},
        open: false,
        kind: 'case',
        sel: 'eq1',
        msg: null,
        reqSent: {},
        bk: 'all',
        sent: false,
        full: false,
        view: 'case',
      },
      this.state || {},
    )
    const H = (a) => a.map((x) => ({ t: x[0], at: x[1] }))
    const K = [
      {
        id: 'eq1',
        key: 'X29 · Sura',
        ty: 'eq',
        title: 'El código X29 de Sura no tiene equivalencia.',
        cart: 'ACC-1031',
        cli: 'Patrimonial Lima',
        regla: 'MOV-003',
        why: 'bloquea el D+0 de las 10:00',
        what: 'Sura informó un abono de 5.000 CLP con el código X29, que no está en el maestro de equivalencias. Hasta homologarlo, la caja de la cartola no cuadra.',
        ev: 'Cartola Sura · movimientos 22-09-2026',
        evm: 'línea 118 · «ABONO X29 REF 5521-09» · 5.000 CLP',
        sug: 'Homologar como Aporte y reutilizar para Sura (MOV-008)',
        cert: 91,
        alts: [
          ['Aporte', 91],
          ['Ajuste de caja', 7],
          ['Dividendo', 2],
        ],
        miss: [
          'X29 tuvo dos tratamientos distintos este mes.',
          'No hay instrucción del cliente asociada al abono.',
        ],
        ask: '¿El abono de 5.000 CLP del 22-09 en ACC-1031 es un aporte del cliente?',
        taskTxt: 'Revisar tratamiento único de X29 en Sura.',
        hist: H([
          ['Cartola leyó el archivo de Sura', '07:42'],
          ['varenne propuso Aporte · 91 %', '07:44'],
          ['Asignado a Analista 03', '07:45'],
        ]),
      },
      {
        id: 'an1',
        ty: 'an',
        title: 'CFIRENTAPRIV-B no existe en el maestro de activos.',
        cart: 'ACC-1031',
        cli: 'Patrimonial Lima',
        regla: 'MOV-001',
        why: 'misma cartola, vence 10:00',
        what: 'Sura informó la compra de 1.250 cuotas de CFIRENTAPRIV-B. El instrumento no está en el maestro común: corresponde un alta mínima y que el cliente la valide.',
        ev: 'Cartola Sura · movimientos 22-09-2026',
        evm: 'línea 141 · «COMPRA CFIRENTAPRIV-B 1250 CTAS»',
        sug: 'Alta mínima: fondo de inversión privado en CLP',
        cert: 84,
        alts: [
          ['Fondo de inversión privado', 84],
          ['Fondo mutuo', 12],
          ['Otro instrumento', 4],
        ],
        miss: [
          'No hay ficha pública del fondo con ese nemotécnico.',
          'El emisor no viene en la cartola.',
        ],
        ask: '¿Pueden confirmar el emisor y el tipo del instrumento CFIRENTAPRIV-B?',
        taskTxt: 'Completar ficha de CFIRENTAPRIV-B en el maestro.',
        crea: 'Validar alta de activo CFIRENTAPRIV-B',
        formT: 'Alta mínima del activo',
        form: [
          ['Nemotécnico', 'CFIRENTAPRIV-B'],
          ['Tipo', 'Fondo de inversión privado'],
          ['Moneda', 'CLP'],
          ['Emisor', '[POR CONFIRMAR]'],
          ['Fuente de precio', 'Custodio · nivel 2 de la cascada'],
        ],
        hist: H([
          ['Maestro detectó el instrumento', '07:46'],
          ['varenne buscó coincidencias previas (MOV-007): ninguna', '07:46'],
        ]),
      },
      {
        id: 'mf2',
        ty: 'mf',
        title: 'Faltan +450 CLP en la caja de ACC-6050.',
        cart: 'ACC-6050',
        cli: 'Gestión Austral',
        regla: 'CON-002',
        why: 'vence 10:30',
        what: 'Saldo anterior más movimientos no llega al saldo informado por Sura. La diferencia no tiene un movimiento que la explique.',
        ev: 'Cartola Sura · movimientos 22-09-2026',
        evm: 'sin línea asociada · diferencia de caja +450 CLP',
        sug: 'Registrar interés de caja de septiembre',
        cert: 72,
        alts: [
          ['Interés de caja', 72],
          ['Devolución de comisión', 18],
          ['Aporte no informado', 10],
        ],
        miss: [
          'Sura no informa intereses en el archivo de movimientos.',
          'En agosto el interés fue de 431 CLP, no de 450.',
        ],
        ask: '¿Los 450 CLP del 22-09 en ACC-6050 corresponden al interés de caja de septiembre?',
        taskTxt: 'Confirmar con Sura el abono de intereses de septiembre.',
        hist: H([
          ['Cuadre detectó la diferencia', '07:50'],
          ['varenne propuso interés de caja · 72 %', '07:51'],
        ]),
      },
      {
        id: 'eq2',
        key: 'X29 · Sura',
        ty: 'eq',
        title: 'El cargo X29 de ACC-6050 no tiene equivalencia.',
        cart: 'ACC-6050',
        cli: 'Gestión Austral',
        regla: 'MOV-003',
        why: 'misma cartola',
        what: 'Sura informó un cargo de 1.200 CLP con el código X29. Es la tercera vez este mes.',
        ev: 'Cartola Sura · movimientos 22-09-2026',
        evm: 'línea 204 · «CARGO X29 REF 5530-09» · −1.200 CLP',
        sug: 'Homologar como Ajuste de caja',
        cert: 62,
        alts: [
          ['Ajuste de caja', 62],
          ['Comisión', 30],
          ['Rescate', 8],
        ],
        miss: [
          'El mismo código se usó para un abono y para un cargo.',
          'Sura no explica el código en su documentación.',
        ],
        ask: '¿Pueden indicarnos a qué corresponde el cargo de 1.200 CLP con código X29?',
        taskTxt: 'Pedir a Sura la definición del código X29.',
        hist: H([
          ['Cartola leyó el archivo', '07:42'],
          ['varenne propuso Ajuste de caja · 62 %', '07:44'],
        ]),
      },
      {
        id: 'pn1',
        ty: 'pn',
        title: 'El root 77001122%:90:EUR no tiene portafolio.',
        cart: '77001122%:90:EUR',
        cli: 'Gestión Austral',
        regla: 'MOV-002',
        why: 'abono de 3.400 EUR sin portafolio',
        what: 'Sura informa un abono de 3.400 EUR en un root externo que no está asociado a ningún portafolio.',
        ev: 'Cartola Sura · saldos 22-09-2026',
        evm: 'recibida 09:12 · root 77001122%:90:EUR',
        sug: 'Crear portafolio nuevo de Gestión Austral en EUR',
        cert: 64,
        alts: [
          ['Cuenta nueva del cliente', 64],
          ['Cuenta de otro cliente', 24],
          ['Error del custodio', 12],
        ],
        miss: [
          'El titular informado coincide con el cliente, pero falta el contrato de la cuenta.',
        ],
        ask: '¿El root 77001122%:90:EUR es una cuenta nueva de Gestión Austral? ¿Cómo quieren llamar al portafolio?',
        taskTxt: 'Revisar contrato de la cuenta 77001122.',
        crea: 'Validar alta de portafolio 77001122%:90:EUR',
        formT: 'Alta mínima del portafolio',
        form: [
          ['Root del custodio', '77001122%:90:EUR'],
          ['Cliente', 'Gestión Austral'],
          ['Moneda', 'EUR'],
          ['Nombre del portafolio', '[POR CONFIRMAR]'],
        ],
        hist: H([['Maestro detectó el root', '09:14']]),
      },
      {
        id: 'eq3',
        key: 'TRF-EXT · Ameris',
        ty: 'eq',
        title: 'El código TRF-EXT de Ameris no tiene equivalencia.',
        cart: 'ACC-7615',
        cli: 'Capital Regata MFO',
        regla: 'MOV-003',
        why: 'certeza alta, se resuelve rápido',
        what: 'Ameris informó un cargo de 219,45 EUR con el código TRF-EXT. Explica la diferencia de caja de la cartola.',
        ev: 'Cartola Ameris · 22-09-2026',
        evm: 'línea 77 · «TRF-EXT BENEF 0091» · −219,45 EUR',
        sug: 'Homologar como Rescate',
        cert: 97,
        alts: [
          ['Rescate', 97],
          ['Comisión', 3],
        ],
        miss: [],
        ask: '',
        taskTxt: '',
        hist: H([
          ['Cartola leyó el archivo de Ameris', '07:38'],
          ['varenne propuso Rescate · 97 %', '07:39'],
        ]),
      },
      {
        id: 'mf1',
        ty: 'mf',
        title: 'Faltan −2.000 CLP en la caja de ACC-1863.',
        cart: 'ACC-1863',
        cli: 'Advisors del Sur',
        regla: 'CON-002',
        why: 'cartola incompleta',
        inc: 'el archivo de posiciones de DVA',
        what: 'La caja de DVA tiene 2.000 CLP menos de lo esperado y no hay un movimiento que lo explique.',
        ev: 'Cartola DVA · movimientos 22-09-2026',
        evm: 'sin línea asociada · diferencia −2.000 CLP',
        sug: 'Registrar comisión de custodia de septiembre',
        cert: 88,
        alts: [
          ['Comisión de custodia', 88],
          ['Retiro no informado', 8],
          ['Error del custodio', 4],
        ],
        miss: [
          'DVA no detalla comisiones en el archivo.',
          'En agosto la comisión llegó el día 22; hoy no aparece.',
        ],
        ask: '¿El cargo de 2.000 CLP del 22-09 en ACC-1863 es la comisión de custodia de septiembre?',
        taskTxt: 'Confirmar comisión con DVA.',
        hist: H([['Cuadre detectó la diferencia', '07:58']]),
      },
    ]
    const TY = [
      ['mf', 'Movimiento faltante', 'No llegó un movimiento que explique la diferencia'],
      ['an', 'Activo nuevo', 'El instrumento no está en el maestro'],
      ['pn', 'Portafolio nuevo', 'Root o cuenta sin portafolio'],
      ['eq', 'Movimiento no identificado', 'Equivalencia nueva · la IA propone el tipo'],
    ]
    const CART = {
      'ACC-1031': ['eq1', 'an1'],
      'ACC-6050': ['mf2', 'eq2'],
      '77001122%:90:EUR': ['pn1'],
      'ACC-7615': ['eq3'],
      'ACC-1863': ['mf1'],
    }
    const CCLI = {
      'ACC-1031': 'Patrimonial Lima',
      'ACC-6050': 'Gestión Austral',
      '77001122%:90:EUR': 'Gestión Austral',
      'ACC-7615': 'Capital Regata MFO',
    }
    const isOk = (id) => st.res[id] === 'ok' || st.res[id] === 'prop'
    try {
      const rs = JSON.stringify(st.res || {})
      if (this._rsPrev !== rs) {
        this._rsPrev = rs
        window.localStorage.setItem('vk-proc-res', rs)
      }
    } catch (e) {}
    const VEN = {
      'ACC-1031': ['10:00', 1, 'D+0 del cliente'],
      'ACC-6050': ['10:30', 1, 'con Head del BPO'],
      'ACC-1863': ['11:30', 2, 'corte de saldos DVA'],
      'ACC-7615': ['12:00', 3, 'meta de liberación'],
      '77001122%:90:EUR': ['12:00', 3, 'meta de liberación'],
    }
    const sibs = (k) => (k.key ? K.filter((x) => x.key === k.key && x.id !== k.id) : [])
    const SL = {
      ok: ['Resuelto', 'ok'],
      cli: ['Esperando cliente', 'mut'],
      task: ['Tarea creada', 'run'],
      esc: ['Escalado al supervisor', 'mut'],
      prop: ['Propuesta · espera aprobación', 'warn'],
    }
    const pend = K.filter((k) => !isOk(k.id))
    const pendN = pend.length
    const open = (id) => () =>
      this.setState({ open: true, kind: 'case', sel: id, dtab: 'jus', jd: null })
    const reqDone = (id) => !!st.reqSent[id]
    const passCarts = Object.keys(CART).filter((c) => CART[c].every(isOk))
    const crea = (c) => CART[c].some((id) => K.find((k) => k.id === id).crea)
    const justN = passCarts.filter((c) => !crea(c)).length
    const creaN = passCarts.filter((c) => crea(c)).length
    const noN = 13 + (4 - passCarts.length)
    const passN = 16 + 3 + justN + creaN
    const steps = [
      {
        n: 1,
        t: 'Ingesta y completitud',
        s: '23 de 36 cartolas completas' + (reqDone('r1') ? '' : ' · 1 por solicitar'),
        cls: st.step > 1 ? 'done' : '',
      },
      {
        n: 3,
        t: 'Casuísticas',
        s: pendN ? pendN + ' por resolver' : 'todas resueltas',
        cls: st.step > 3 ? 'done' : pendN ? 'warn' : 'done',
      },
      {
        n: 4,
        t: 'Pase a valorización',
        s: passN + ' de 36 cartolas listas',
        cls: st.sent ? 'done' : '',
      },
    ].map((s) => ({
      ...s,
      s:
        s.n === 1
          ? s.s + ' · abre Flujo de ingesta ↗'
          : s.n === 2
            ? s.s + ' · abre Validaciones en Flujo de ingesta ↗'
            : s.s,
      dn: s.n === 1 ? 1 : s.n - 1,
      isLink: s.n === 1,
      notLink: s.n !== 1,
      href: s.n === 1 ? '/bpo/flujo' : '/bpo/flujo#validaciones',
      hint: s.n === 1 ? 'Abre Flujo de ingesta' : 'Abre las validaciones en Flujo de ingesta',
      goLink: () => {
        try {
          window.sessionStorage.setItem('vk-go', s.n === 2 ? 'validaciones' : '')
        } catch (e) {}
      },
      cur: st.step === s.n ? 'step' : 'false',
      pick: () => {
        if (s.n === 1) {
          window.location.href = '/bpo/flujo'
          return
        }
        this.setState({ step: s.n })
      },
    }))
    const NAMES = [
      '',
      'Ingesta y completitud',
      'Coherencia automática',
      'Casuísticas',
      'Pase a valorización',
    ]
    const HERO = [
      '',
      '23 de 36 cartolas llegaron completas. Falta pedir posiciones a DVA.',
      'varenne revisó 23 cartolas: 19 pasan solas y 7 casos necesitan a una persona.',
      pendN
        ? 'Resuelve ' +
          pendN +
          ' casos y ' +
          (4 - passCarts.length) +
          ' cartolas más pasan a valorización.'
        : 'Resolviste todas las casuísticas. Revisa el pase a valorización.',
      passN + ' de 36 cartolas pasan a valorización. ' + noN + ' todavía no.',
    ]
    const caps = [
      ['comp', 'Por componente'],
      ['cli', 'Por cliente'],
      ['cart', 'Por cartola'],
    ].map((c) => ({ lbl: c[1], on: st.cap === c[0], pick: () => this.setState({ cap: c[0] }) }))
    const comps = [
      {
        t: 'Precios',
        v: '2',
        u: 'de 2 fuentes',
        s: '1.204 precios · recibidas 07:30 · comunes a todos los clientes',
        chip: 'chip-ok',
        st: 'Completo',
        w: '100%',
      },
      {
        t: 'Movimientos',
        v: '7',
        u: 'de 7 archivos',
        s: '1 dato faltante del cliente: fecha valor de ACC-2210',
        chip: 'chip-warn',
        st: '1 dato faltante',
        w: '96%',
      },
      {
        t: 'Posiciones',
        v: '3',
        u: 'de 4 archivos',
        s: 'DVA no entregó posiciones · esperado 08:30 · 12 cartolas',
        chip: 'chip-err',
        st: '1 sin recibir',
        w: '75%',
      },
    ]
    const cliRows = [
      {
        n: 'Patrimonial Lima',
        cust: 'Sura',
        k: 9,
        p: 'Fuente 07:30',
        pc: 'ok',
        m: 'Sura 07:42 · 1 dato faltante',
        mc: 'warn',
        o: 'Sura 07:55',
        oc: 'ok',
        ok: '8 de 9',
      },
      {
        n: 'Advisors del Sur',
        cust: 'DVA',
        k: 12,
        p: 'Fuente 07:30',
        pc: 'ok',
        m: 'DVA 07:55',
        mc: 'ok',
        o: 'DVA sin recibir',
        oc: 'err',
        ok: '0 de 12',
      },
      {
        n: 'Gestión Austral',
        cust: 'Sura',
        k: 8,
        p: 'Fuente 07:30',
        pc: 'ok',
        m: 'Sura 07:42',
        mc: 'ok',
        o: 'Sura 09:12 · tarde',
        oc: 'warn',
        ok: '8 de 8',
      },
      {
        n: 'Capital Regata MFO',
        cust: 'Ameris',
        k: 7,
        p: 'Fuente 07:30',
        pc: 'ok',
        m: 'Ameris 07:38',
        mc: 'ok',
        o: 'Ameris 07:41',
        oc: 'ok',
        ok: '7 de 7',
      },
    ]
    const incRows = [
      {
        c: 'ACC-2210 · Sura',
        cli: 'Patrimonial Lima',
        f: 'Fecha valor de un aporte de 250.000 CLP',
        st: 'Solicitado 08:12',
        sc: 'mut',
      },
      {
        c: 'ACC-1863 · DVA',
        cli: 'Advisors del Sur',
        f: 'Archivo de posiciones del 22-09',
        st: reqDone('r1') ? 'Solicitado 09:41' : 'Por solicitar',
        sc: reqDone('r1') ? 'mut' : 'err',
      },
      {
        c: 'ACC-1870 · DVA',
        cli: 'Advisors del Sur',
        f: 'Archivo de posiciones del 22-09',
        st: reqDone('r1') ? 'Solicitado 09:41' : 'Por solicitar',
        sc: reqDone('r1') ? 'mut' : 'err',
      },
      {
        c: 'y 10 cartolas más de DVA',
        cli: 'Advisors del Sur',
        f: 'Archivo de posiciones del 22-09',
        st: reqDone('r1') ? 'Solicitado 09:41' : 'Por solicitar',
        sc: reqDone('r1') ? 'mut' : 'err',
      },
    ]
    const MSG = {
      r1: {
        t: 'Envíennos el archivo de posiciones de DVA del 22-09-2026',
        cli: 'Advisors del Sur',
        lead: 'El cliente recibe un formulario para subir el archivo o confirmar que DVA lo enviará. Mientras no llegue, 12 cartolas esperan.',
        body: 'No recibimos el archivo de posiciones de DVA del 22-09-2026, esperado a las 08:30. Sin él no podemos cuadrar 12 cartolas ni liberarlas para el D+0.',
        fields: [
          ['Custodio', 'DVA'],
          ['Archivo', 'Posiciones 22-09-2026'],
          ['Cartolas afectadas', '12'],
        ],
        b1: 'Subir archivo',
        b2: 'DVA lo enviará',
        ref: 'ARC-005 · ALT-001',
        due: 'hoy 11:00',
        hist: H([
          ['Cartola marcó el archivo como atrasado', '08:31'],
          ['varenne preparó el mensaje', '09:40'],
        ]),
      },
      r2: {
        t: 'Confirmen la fecha valor del aporte de ACC-2210',
        cli: 'Patrimonial Lima',
        lead: 'Pregunta enviada a las 08:12. Sin respuesta todavía.',
        body: 'Recibimos un aporte de 250.000 CLP en ACC-2210 sin fecha valor. Necesitamos la fecha para registrarlo en el período correcto.',
        fields: [
          ['Cuenta', 'ACC-2210'],
          ['Monto', '250.000 CLP'],
          ['Custodio', 'Sura'],
        ],
        b1: 'Indicar fecha',
        b2: 'Usar fecha de la transferencia',
        ref: 'ALT-006',
        due: 'hoy 12:00',
        hist: H([['Analista 03 envió la pregunta', '08:12']]),
      },
      an1: {
        t: 'Validen el alta del activo CFIRENTAPRIV-B',
        cli: 'Patrimonial Lima',
        lead: 'Creamos una ficha mínima para valorizar hoy. El cliente confirma o corrige los datos.',
        body: 'Sura informó la compra de 1.250 cuotas de CFIRENTAPRIV-B, que no estaba en el maestro. Creamos una ficha mínima con estos datos. Confirmen o corrijan.',
        fields: [
          ['Tipo', 'Fondo de inversión privado'],
          ['Moneda', 'CLP'],
          ['Emisor', '[POR CONFIRMAR]'],
        ],
        b1: 'Validar',
        b2: 'Corregir datos',
        ref: 'MOV-001 · ALT-002',
        due: 'mañana 12:00',
        hist: H([
          ['Analista 03 creó el alta mínima', '09:44'],
          ['Evidencia: cartola Sura, línea 141', '09:44'],
          ['Mensaje publicado en la vista de cierre', '09:44'],
        ]),
      },
      pn1: {
        t: 'Validen el portafolio nuevo 77001122%:90:EUR',
        cli: 'Gestión Austral',
        lead: 'Creamos el portafolio para no perder el abono de hoy. El cliente confirma el nombre y la titularidad.',
        body: 'Sura informa un abono de 3.400 EUR en la cuenta 77001122%:90:EUR, que no estaba asociada a un portafolio. Creamos un portafolio provisorio en EUR.',
        fields: [
          ['Moneda', 'EUR'],
          ['Abono', '3.400,00 EUR'],
          ['Nombre', '[POR CONFIRMAR]'],
        ],
        b1: 'Validar',
        b2: 'No es nuestra cuenta',
        ref: 'MOV-002 · ALT-003',
        due: 'mañana 12:00',
        hist: H([
          ['Analista 03 creó el portafolio', '09:46'],
          ['Mensaje publicado en la vista de cierre', '09:46'],
        ]),
      },
    }
    const reqs = [
      {
        id: 'r1',
        t: 'Posiciones DVA del 22-09-2026 · Advisors del Sur',
        d: 'Esperado 08:30 · 12 cartolas esperan · regla ARC-005',
        st: reqDone('r1') ? 'Solicitado 09:41' : 'Por solicitar',
        sc: reqDone('r1') ? 'mut' : 'err',
        can: !reqDone('r1'),
        cant: reqDone('r1'),
      },
      {
        id: 'r2',
        t: 'Fecha valor del aporte de ACC-2210 · Patrimonial Lima',
        d: 'Aporte de 250.000 CLP · regla ALT-006',
        st: 'Solicitado 08:12 · sin respuesta',
        sc: 'mut',
        can: false,
        cant: true,
      },
    ].map((r) => ({ ...r, open: () => this.setState({ open: true, kind: 'msg', msg: r.id }) }))
    const autoRules = [
      {
        t: 'Precio del día faltante: se valorizó con el último precio disponible',
        st: 'Regla automática',
        chip: 'chip-info',
        d: '3 activos en 5 cartolas · FIPASEATTLE (último 17-09), CFINRENTA-A (21-09), BCU-0530 (21-09). La política de vigencia sigue pendiente (PRE-004).',
        hasCasc: false,
        casc: [],
      },
      {
        t: 'Cascada de precios por cliente',
        st: 'Regla automática',
        chip: 'chip-info',
        d: 'Cada cliente define el orden de sus fuentes. Para cada activo se usa la primera fuente con precio válido.',
        hasCasc: true,
        casc: [
          {
            cli: 'Patrimonial Lima',
            lv: [
              { n: '1 · Proveedor de precios', k: '1.188' },
              { n: '2 · Custodio', k: '14' },
              { n: '3 · Último disponible', k: '2' },
            ],
          },
          {
            cli: 'Gestión Austral',
            lv: [
              { n: '1 · Custodio', k: '402' },
              { n: '2 · Proveedor de precios', k: '9' },
              { n: '3 · Último disponible', k: '1' },
            ],
          },
          {
            cli: 'Capital Regata MFO',
            lv: [
              { n: '1 · Proveedor de precios', k: '611' },
              { n: '2 · Último disponible', k: '2' },
            ],
          },
        ],
      },
      {
        t: 'Controles de coherencia QC-01 a QC-08',
        st: '19 cartolas sin alerta',
        chip: 'chip-ok',
        d: 'Cantidad × precio, cuadratura de posiciones y caja, variación de precio, cantidades negativas, duplicados y totales del documento.',
        hasCasc: false,
        casc: [],
      },
    ]
    const toCases = TY.map((t) => ({
      t: t[1],
      n: String(K.filter((k) => k.ty === t[0]).length),
      chip: t[0] === 'mf' ? 'chip-err' : 'chip-warn',
      d: t[2],
    }))
    const ctypes = [{ id: 'all', t: 'Todas', s: 'ordenadas por prioridad' }]
      .concat(TY.map((t) => ({ id: t[0], t: t[1], s: t[2] })))
      .map((t) => {
        const l = K.filter((k) => t.id === 'all' || k.ty === t.id)
        const p = l.filter((k) => !isOk(k.id)).length
        return {
          ...t,
          c: p + ' de ' + l.length,
          on: st.ct === t.id,
          pick: () => this.setState({ ct: t.id }),
        }
      })
    const ctT = st.ct === 'all' ? 'Todas las casuísticas' : TY.find((t) => t[0] === st.ct)[1]
    const cases = K.filter((k) => st.ct === 'all' || k.ty === st.ct)
      .slice()
      .sort(
        (a, b) =>
          (VEN[a.cart] || ['99', 9])[1] - (VEN[b.cart] || ['99', 9])[1] ||
          String((VEN[a.cart] || ['99'])[0]).localeCompare(String((VEN[b.cart] || ['99'])[0])),
      )
      .map((k) => {
        const r = st.res[k.id]
        const sl = r ? SL[r] : ['Por resolver', 'err']
        const vn = VEN[k.cart] || ['—', 3, '']
        const sb = sibs(k)
        return {
          ...k,
          pr: String(vn[1]),
          pCls: vn[1] === 1 ? 'p1' : '',
          v: vn[0],
          vSub: 'prioridad ' + vn[1],
          vCls: vn[1] === 1 && !isOk(k.id) ? 'neg' : '',
          sib: sb.length > 0,
          sibTxt:
            'Misma clave ' +
            String(k.key || '').replace(' · ', ' de ') +
            ' en ' +
            sb.map((x) => x.cart).join(', ') +
            ' · se resuelven juntos',
          stL: sl[0],
          sc: sl[1],
          certL: 'IA ' + k.cert + ' %' + (k.cert < 95 ? ' · con dudas' : ''),
          selCls: st.open && st.kind === 'case' && st.sel === k.id ? 'sel' : '',
          open: open(k.id),
        }
      })
    const nxK = pend[0]
    const nx = nxK
      ? { title: nxK.title, why: nxK.cli + ', ' + nxK.why, open: open(nxK.id) }
      : { title: '', why: '', open: () => {} }
    const BK = [
      { id: 'dir', k: 'Pasó directo', v: 16, s: 'sin alertas ni reglas', cls: 'ok' },
      {
        id: 'auto',
        k: 'Pasó con regla de precio',
        v: 3,
        s: 'último precio o cascada',
        cls: 'info',
      },
      {
        id: 'just',
        k: 'Pasó con justificación',
        v: justN,
        s: 'casuística resuelta por una persona',
        cls: 'warn',
      },
      {
        id: 'crea',
        k: 'Pasó con creación',
        v: creaN,
        s: 'activo o portafolio nuevo · cliente valida',
        cls: 'plum',
      },
      { id: 'no', k: 'No pasó', v: noN, s: 'incompletas o con casos abiertos', cls: 'err' },
    ]
    const buckets = BK.map((b) => ({
      ...b,
      on: st.bk === b.id,
      pick: () => this.setState({ bk: st.bk === b.id ? 'all' : b.id }),
    }))
    const cartRow = (c) => {
      const ok = CART[c].every(isOk)
      const cr = crea(c)
      const ids = CART[c]
      const det = ids
        .map((id) => {
          const k = K.find((x) => x.id === id)
          return k.title.replace(/\.$/, '') + (isOk(id) ? ' · resuelto' : ' · abierto')
        })
        .join(' · ')
      return {
        b: ok ? (cr ? 'crea' : 'just') : 'no',
        c: c + ' · ' + (c === 'ACC-7615' ? 'Ameris' : 'Sura'),
        cli: CCLI[c],
        d: det,
        st: ok
          ? cr
            ? 'Pasa · cliente valida'
            : 'Pasa con justificación'
          : 'No pasa · caso abierto',
        sc: ok ? (cr ? 'ok' : 'ok') : 'err',
      }
    }
    const rowsAll = [
      {
        b: 'dir',
        c: 'ACC-1044 · Ameris',
        cli: 'Capital Regata MFO',
        d: 'Sin alertas',
        st: 'Pasa',
        sc: 'ok',
      },
      {
        b: 'dir',
        c: 'ACC-1102 · Sura',
        cli: 'Patrimonial Lima',
        d: 'Sin alertas',
        st: 'Pasa',
        sc: 'ok',
      },
      {
        b: 'dir',
        c: 'y 14 cartolas más',
        cli: '4 clientes',
        d: 'Sin alertas',
        st: 'Pasa',
        sc: 'ok',
      },
      {
        b: 'auto',
        c: 'ACC-7620 · Ameris',
        cli: 'Capital Regata MFO',
        d: 'FIPASEATTLE con último precio del 17-09 · regla automática',
        st: 'Pasa con regla',
        sc: 'run',
      },
      {
        b: 'auto',
        c: 'ACC-1120 · Sura',
        cli: 'Patrimonial Lima',
        d: 'CFINRENTA-A con precio del custodio · nivel 2 de la cascada',
        st: 'Pasa con regla',
        sc: 'run',
      },
      {
        b: 'auto',
        c: 'ACC-6071 · Sura',
        cli: 'Gestión Austral',
        d: 'BCU-0530 con último precio del 21-09 · regla automática',
        st: 'Pasa con regla',
        sc: 'run',
      },
    ].concat(Object.keys(CART).map(cartRow), [
      {
        b: 'no',
        c: '12 cartolas de DVA',
        cli: 'Advisors del Sur',
        d:
          'Incompleta: falta el archivo de posiciones' +
          (isOk('mf1') ? ' · ACC-1863 con caso resuelto' : ''),
        st: 'No pasa · incompleta',
        sc: 'err',
      },
      {
        b: 'no',
        c: 'ACC-2210 · Sura',
        cli: 'Patrimonial Lima',
        d: 'Incompleta: falta la fecha valor del aporte',
        st: 'No pasa · incompleta',
        sc: 'err',
      },
    ])
    const bkRows = rowsAll.filter((r) => st.bk === 'all' || r.b === st.bk)
    const bkTitle = st.bk === 'all' ? 'Qué pasó con cada cartola' : BK.find((b) => b.id === st.bk).k
    const V = (id, t, cli, tr, sc, stx) => ({
      t,
      cli,
      tr,
      view: 'Cierre',
      sc,
      st: stx,
      open: () => this.setState({ open: true, kind: 'msg', msg: id }),
    })
    const vals = []
    if (isOk('an1'))
      vals.push(
        V(
          'an1',
          'Validen el alta del activo CFIRENTAPRIV-B',
          'Patrimonial Lima',
          'Analista 03 · 09:44 · MOV-001 · cartola Sura, línea 141',
          'warn',
          'Por validar',
        ),
      )
    else
      vals.push(
        V(
          'an1',
          'Alta del activo CFIRENTAPRIV-B',
          'Patrimonial Lima',
          'se envía al resolver el caso',
          'mut',
          'Se enviará al resolver',
        ),
      )
    if (isOk('pn1'))
      vals.push(
        V(
          'pn1',
          'Validen el portafolio nuevo 77001122%:90:EUR',
          'Gestión Austral',
          'Analista 03 · 09:46 · MOV-002 · cartola Sura saldos',
          'warn',
          'Por validar',
        ),
      )
    else
      vals.push(
        V(
          'pn1',
          'Alta del portafolio 77001122%:90:EUR',
          'Gestión Austral',
          'se envía al resolver el caso',
          'mut',
          'Se enviará al resolver',
        ),
      )
    vals.push(
      V(
        'r1',
        'Envíennos el archivo de posiciones de DVA',
        'Advisors del Sur',
        reqDone('r1') ? 'Analista 03 · 09:41 · ARC-005' : 'preparado por varenne · 09:40',
        reqDone('r1') ? 'warn' : 'err',
        reqDone('r1') ? 'Enviado · sin respuesta' : 'Por enviar',
      ),
    )
    vals.push(
      V(
        'r2',
        'Confirmen la fecha valor del aporte de ACC-2210',
        'Patrimonial Lima',
        'Analista 03 · 08:12 · ALT-006',
        'warn',
        'Enviado · sin respuesta',
      ),
    )
    Object.keys(st.res)
      .filter((id) => st.res[id] === 'cli')
      .forEach((id) => {
        const k = K.find((x) => x.id === id)
        vals.push({
          t: k.ask,
          cli: k.cli,
          tr: 'Analista 03 · 09:44 · ' + k.regla,
          view: 'Cierre',
          sc: 'warn',
          st: 'Enviado · sin respuesta',
          open: open(id),
        })
      })
    const k0 = K.find((k) => k.id === st.sel) || K[0]
    const o0 = st.opt[k0.id] && st.opt[k0.id] !== 'apr' ? st.opt[k0.id] : 'corr'
    const o = o0 === 'cli' ? 'esc' : o0
    /* a quién se escala: regla de ruteo (ver especificación · Escalamiento) */
    const ESC_REC = {
      eq1: ['cli', 'Sólo el cliente sabe si el abono de 5.000 CLP es un aporte suyo.'],
      an1: [
        'both',
        'Activo fuera del maestro: el alta la aprueba el supervisor y el cliente tiene la última palabra sobre el activo (R7).',
      ],
      mf2: ['cli', 'Falta un movimiento que sólo el cliente o su custodio pueden confirmar.'],
      eq2: [
        'sup',
        'El código X29 se repite por tercera vez este mes: hay que decidir una regla para todo el custodio.',
      ],
      pn1: [
        'cli',
        'El cliente debe confirmar que el root es una cuenta nueva y cómo se llama el portafolio.',
      ],
      eq3: [
        'sup',
        'Cargo en EUR sin glosa del custodio: la regla afecta a todos los clientes de Ameris.',
      ],
      mf1: ['cli', 'El cliente confirma si el cargo es la comisión de custodia de septiembre.'],
    }
    const venP = VEN[k0.cart] ? VEN[k0.cart][1] : 9
    const recE =
      venP === 1 && (ESC_REC[k0.id] || ['sup'])[0] === 'cli' && st.res[k0.id] === 'cli'
        ? [
            'sup',
            'El cliente ya fue consultado y la cartola vence hoy con prioridad 1: sube al supervisor.',
          ]
        : ESC_REC[k0.id] || ['sup', 'Requiere una decisión interna.']
    const eDst = (st.edst || {})[k0.id] || (o0 === 'cli' ? 'cli' : recE[0])
    const isCrea = !!k0.crea
    const OP = [
      [
        'apr',
        isCrea
          ? 'Confirmar el alta'
          : k0.ty === 'eq'
            ? 'Proponer la homologación'
            : 'Aprobar la propuesta',
        isCrea ? 'Se crea con los datos de abajo y el cliente la valida' : k0.sug,
      ],
      ['corr', 'Justificar', 'Explica la diferencia; queda con tu nombre y su evidencia'],
      ['task', 'Crear tarea interna', 'En ClickUp, con evidencia y responsable'],
      ['esc', 'Escalar', 'Al cliente o al supervisor, según el caso'],
    ]
    const opts = OP.filter((x) => x[0] !== 'apr').map((x) => ({
      t: x[1],
      s: x[2],
      on: o === x[0],
      pick: () => this.setState({ opt: Object.assign({}, st.opt, { [k0.id]: x[0] }) }),
    }))
    const corrSel = st.corr[k0.id] || (k0.alts[1] || k0.alts[0])[0]
    const corrOpts = k0.alts.map((a) => ({
      l: a[0],
      on: corrSel === a[0],
      pick: () => this.setState({ corr: Object.assign({}, st.corr, { [k0.id]: a[0] }) }),
    }))
    const isEq = k0.ty === 'eq'
    const RL = {
      apr: isCrea
        ? 'Confirmar alta y avisar al cliente'
        : isEq
          ? 'Proponer homologación' +
            (sibs(k0).length ? ' · ' + (sibs(k0).length + 1) + ' casos' : '')
          : 'Aprobar propuesta',
      corr: 'Guardar como ' + corrSel,
      cli: 'Enviar al cliente',
      task: 'Crear tarea',
    }
    const curRes = st.res[k0.id]
    const sb0 = sibs(k0)
    const cartIds = CART[k0.cart] || [k0.id]
    const othersOpen = cartIds.filter((id) => id !== k0.id && !isOk(id))
    const impL = []
    impL.push(
      othersOpen.length
        ? 'La cartola ' +
            k0.cart +
            ' sigue con ' +
            othersOpen.length +
            (othersOpen.length === 1 ? ' caso abierto' : ' casos abiertos') +
            ': ' +
            othersOpen
              .map((id) => K.find((x) => x.id === id).title.replace(/\.$/, ''))
              .join(' · ') +
            '.'
        : 'La cartola ' +
            k0.cart +
            ' queda sin casos abiertos' +
            (k0.inc
              ? ', pero sigue incompleta hasta que llegue ' + k0.inc
              : ' y pasa a valorización') +
            '.',
    )
    if (sb0.length)
      impL.push(
        'También se resuelve' +
          (sb0.length === 1 ? ' el caso' : 'n los casos') +
          ' con la misma clave ' +
          String(k0.key).replace(' · ', ' de ') +
          ' en ' +
          sb0.map((x) => x.cart).join(', ') +
          '.',
      )
    if (VEN[k0.cart])
      impL.push(
        'Vence a las ' +
          VEN[k0.cart][0] +
          ' · prioridad ' +
          VEN[k0.cart][1] +
          ' (' +
          VEN[k0.cart][2] +
          ').',
      )
    if (k0.ty === 'eq')
      impL.push(
        'La regla queda en Equivalencias y se reutiliza en las próximas cargas de ' +
          String(k0.key || '').split(' · ')[1] +
          '.',
      )
    const AMT = {
      eq1: ['Caja', '+5.000 CLP'],
      an1: ['Posiciones · CFIRENTAPRIV-B', '1.250 cuotas'],
      mf2: ['Caja', '+450 CLP'],
      eq2: ['Caja', '−1.200 CLP'],
      pn1: ['Caja EUR del root', '+3.400 EUR'],
      eq3: ['Caja', '−219,45 EUR'],
      mf1: ['Caja', '−2.000 CLP'],
    }
    const CLS = {
      eq: 'Movimiento no identificado',
      an: 'Activo nuevo',
      pn: 'Portafolio nuevo',
      mf: 'Movimiento faltante',
    }
    const CAUSES = {
      eq: [
        'Código nuevo del custodio',
        'Código conocido con otro texto',
        'Error del custodio',
        'Otro',
      ],
      an: ['Instrumento nuevo comprado', 'Cambio de nemotécnico', 'Error del custodio', 'Otro'],
      pn: ['Cuenta nueva del cliente', 'Root mal asociado', 'Error del custodio', 'Otro'],
      mf: [
        'Comisión no informada',
        'Ajuste del custodio',
        'Diferencia de redondeo',
        'Fecha valor posterior',
        'Precio desfasado',
        'Otro',
      ],
    }
    const NEW = {
      eq: {
        t: 'Crea una equivalencia.',
        d: 'El código del custodio no existe en el maestro: homologarlo evita que se repita en las próximas cargas.',
        btn: 'Proponer homologación',
        href: '/bpo/equivalencias#nueva',
      },
      an: {
        t: 'Crea el activo.',
        d: 'El instrumento no está en el maestro común: se da de alta y el cliente lo valida.',
        btn: 'Crear activo en el maestro',
        href: '/bpo/activos#nuevo',
      },
      pn: {
        t: 'Crea el portafolio.',
        d: 'El root no está asociado a ningún portafolio: se crea y se asocia para que la caja tenga dueño.',
        btn: 'Crear portafolio y asociar root',
        href: '/bpo/carteras',
      },
    }
    const clsTy = (st.jcls || {})[k0.id] || k0.ty
    const JT0 = { eq: CAUSES.eq[0], an: CAUSES.an[0], pn: CAUSES.pn[0], mf: CAUSES.mf[0] }
    const jusAll = st.jus || {}
    const jdft = { t: JT0[clsTy], d: '', e: k0.ev + ' · ' + k0.evm }
    const jd = st.jd && st.jd.id === k0.id ? st.jd : Object.assign({ id: k0.id }, jdft)
    const setJd = (o) => this.setState({ jd: Object.assign({}, jd, o) })
    const JTYPES = CAUSES[clsTy]
    const isEqC = k0.ty === 'eq'
    const curR = st.res[k0.id]
    const cIds = CART[k0.cart] || [k0.id]
    const jsv = jusAll[k0.id]
    const nowT = (() => {
      const d = new Date()
      return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
    })()
    const jc = {
      tJus: String((st.dtab || 'jus') === 'jus'),
      tDet: String(st.dtab === 'det'),
      isJus: (st.dtab || 'jus') === 'jus',
      isDet: st.dtab === 'det',
      footCase: false,
      showEsc: !curR && o !== 'esc',
      escBtnL: 'Escalar',
      goEsc: () => this.setState({ opt: Object.assign({}, st.opt, { [k0.id]: 'esc' }) }),
      goJus: () => this.setState({ dtab: 'jus' }),
      goDet: () => this.setState({ dtab: 'det' }),
      concept: (AMT[k0.id] || ['la cartola'])[0],
      amt: (AMT[k0.id] || ['', ''])[1],
      types: JTYPES.map((t) => ({
        l: t,
        on: String((JTYPES.indexOf(jd.t) >= 0 ? jd.t : JT0[clsTy]) === t),
        pick: () => setJd({ t: t }),
      })),
      cls: CLS[clsTy],
      clsSub:
        clsTy === k0.ty
          ? 'clasificado por varenne al detectar la diferencia'
          : 'reclasificado por ti (varenne lo había clasificado como ' +
            CLS[k0.ty].toLowerCase() +
            ')',
      clsOpen: !!st.jclsOpen,
      clsBtn: st.jclsOpen ? 'Listo' : 'Cambiar clasificación',
      togCls: () => this.setState({ jclsOpen: !st.jclsOpen }),
      clsOpts: ['eq', 'an', 'pn', 'mf'].map((c) => ({
        l: CLS[c],
        on: String(clsTy === c),
        pick: () =>
          this.setState({
            jcls: Object.assign({}, st.jcls || {}, { [k0.id]: c }),
            jclsOpen: false,
            jd: Object.assign({}, jd, { t: JT0[c] }),
          }),
      })),
      showNew: o === 'corr' && !!NEW[clsTy],
      nw: Object.assign({}, NEW[clsTy] || { t: '', d: '', btn: '', href: '#' }, {
        go: () => {
          const m = /«([^»]+)»/.exec(k0.evm || '')
          const kk = String(k0.key || '').split(' · ')
          const ev = k0.ev + ' · ' + k0.evm
          try {
            if (clsTy === 'eq')
              window.sessionStorage.setItem(
                'vk-eq-new',
                JSON.stringify({
                  caseRef: k0.cart + ' · ' + k0.title.replace(/\.$/, ''),
                  ty: 'transaction_type',
                  cus: kk[1] || 'Sura',
                  key: kk[0] || '',
                  desc: m ? m[1] : '',
                  dst:
                    { eq1: 'Aporte', eq2: 'Ajuste de caja', eq3: 'Transferencia saliente' }[
                      k0.id
                    ] || '',
                  ev: ev,
                  mot: 'Resuelve el caso de ' + k0.cart + ' (' + k0.cli + ')',
                }),
              )
            if (clsTy === 'an')
              window.sessionStorage.setItem(
                'vk-ac-new',
                JSON.stringify({
                  caseRef: k0.cart + ' · ' + k0.title.replace(/\.$/, ''),
                  name: 'Fondo de Inversión Privado Renta B',
                  nemo: 'CFIRENTAPRIV-B',
                  tipo: 'FIP e inmobiliarios',
                  cls: 'Alternativo',
                  ccy: 'CLP',
                  issuer: '',
                  cus: 'Sura',
                  src: 'Administradora',
                  freq: 'Mensual',
                  ev: ev,
                  mot: 'Compra de 1.250 cuotas informada por Sura en ' + k0.cart,
                }),
              )
          } catch (e) {}
        },
      }),
      d: jd.d,
      e: jd.e,
      setD: (ev) => setJd({ d: ev && ev.target ? ev.target.value : ev }),
      setE: (ev) => setJd({ e: ev && ev.target ? ev.target.value : ev }),
      phD:
        k0.ty === 'mf'
          ? 'Ej.: comisión de custodia de septiembre no informada'
          : 'Ej.: ' + String(k0.sug || '').replace(/\.$/, ''),
      useAi: () => setJd({ d: String(k0.sug || '').replace(/\.$/, '') }),
      showJus: o === 'apr' || o === 'corr',
      showCrea: o === 'apr' && isCrea,
      fourN: isEqC && o === 'apr',
      oEsc: o === 'esc',
      eCli: o === 'esc' && (eDst === 'cli' || eDst === 'both'),
      eSup: o === 'esc' && (eDst === 'sup' || eDst === 'both'),
      eRec:
        'varenne recomienda escalar ' +
        { cli: 'al cliente', sup: 'al supervisor', both: 'al supervisor y al cliente a la vez' }[
          recE[0]
        ] +
        ': ' +
        recE[1],
      eOver:
        eDst !== recE[0]
          ? 'Cambiaste el destino recomendado: queda registrado en la trazabilidad.'
          : '',
      hasOver: eDst !== recE[0],
      eDsts: [
        ['cli', 'Al cliente'],
        ['sup', 'Al supervisor'],
        ['both', 'A ambos'],
      ].map((x) => ({
        l: x[1] + (x[0] === recE[0] ? ' · recomendado' : ''),
        on: String(eDst === x[0]),
        pick: () => this.setState({ edst: Object.assign({}, st.edst || {}, { [k0.id]: x[0] }) }),
      })),
      es: jd.es != null ? jd.es : 'Necesito tu revisión: ' + k0.title,
      setEs: (ev) => setJd({ es: ev && ev.target ? ev.target.value : ev }),
      q: jd.q != null ? jd.q : k0.ask,
      tk: jd.tk != null ? jd.tk : k0.taskTxt,
      setQ: (ev) => setJd({ q: ev && ev.target ? ev.target.value : ev }),
      setTk: (ev) => setJd({ tk: ev && ev.target ? ev.target.value : ev }),
      addOff: !!curR || ((o === 'apr' || o === 'corr') && !String(jd.d || '').trim()),
      addL: curR
        ? (SL[curR] || ['Resuelto'])[0]
        : o === 'task'
          ? 'Crear tarea en ClickUp'
          : o === 'esc'
            ? {
                cli: 'Escalar al cliente',
                sup: 'Escalar a supervisor',
                both: 'Escalar a supervisor y cliente',
              }[eDst]
            : o === 'corr'
              ? 'Agregar justificación'
              : isCrea
                ? 'Confirmar alta y justificar'
                : isEqC
                  ? 'Proponer homologación y justificar por ' + (AMT[k0.id] || ['', ''])[1]
                  : 'Agregar justificación por ' + (AMT[k0.id] || ['', ''])[1],
      sibNote: sibs(k0).length
        ? ' También se resuelve' +
          (sibs(k0).length === 1 ? ' el caso' : 'n los casos') +
          ' con la misma clave en ' +
          sibs(k0)
            .map((x) => x.cart)
            .join(', ') +
          '.'
        : '',
      add: () => {
        const just = o === 'apr' || o === 'corr'
        if (just && !String(jd.d || '').trim()) return
        const v =
          o === 'task'
            ? 'task'
            : o === 'esc'
              ? eDst === 'cli'
                ? 'cli'
                : 'esc'
              : isEqC && o === 'apr'
                ? 'prop'
                : 'ok'
        const how =
          o === 'esc'
            ? {
                cli: 'Escalado al cliente',
                sup: 'Escalado al supervisor',
                both: 'Escalado al supervisor y al cliente',
              }[eDst] + (eDst !== recE[0] ? ' (cambió el destino recomendado)' : '')
            : OP.find((x) => x[0] === o)[1]
        const rec = just
          ? {
              how: how,
              t: CLS[clsTy] + ' · ' + (JTYPES.indexOf(jd.t) >= 0 ? jd.t : JT0[clsTy]),
              d: jd.d,
              e: jd.e,
              at: nowT,
            }
          : {
              how: how,
              t: '—',
              d:
                o === 'esc' && eDst === 'both'
                  ? 'Supervisor: ' +
                    (jd.es != null ? jd.es : 'Necesito tu revisión: ' + k0.title) +
                    ' · Cliente: ' +
                    (jd.q != null ? jd.q : k0.ask)
                  : o === 'esc' && eDst === 'cli'
                    ? jd.q != null
                      ? jd.q
                      : k0.ask
                    : o === 'esc'
                      ? jd.es != null
                        ? jd.es
                        : 'Necesito tu revisión: ' + k0.title
                      : jd.tk != null
                        ? jd.tk
                        : k0.taskTxt,
              e: k0.ev + ' · ' + k0.evm,
              at: nowT,
            }
        const r2 = Object.assign({}, st.res, { [k0.id]: v })
        const j2 = Object.assign({}, jusAll, { [k0.id]: rec })
        if (isEqC && o === 'apr')
          sibs(k0).forEach((x) => {
            if (!isOk(x.id)) {
              r2[x.id] = v
              j2[x.id] = Object.assign({}, rec, { d: jd.d + ' (misma clave que ' + k0.cart + ')' })
            }
          })
        this.setState({ res: r2, jus: j2, jd: null })
      },
      done: !!jsv && !!curR,
      sv: Object.assign({ how: '', t: '', d: '', e: '' }, jsv || {}),
      doneLbl: (SL[curR] || ['Justificado'])[0],
      doneCls: curR === 'ok' ? 'chip-ok' : curR === 'prop' ? 'chip-warn' : 'chip-info',
      doneBy: jsv ? 'Analista 03 · ' + jsv.at : '',
      multi: cIds.length > 1,
      siblings: cIds.map((id) => {
        const c = K.find((x) => x.id === id)
        const r = st.res[id]
        return {
          t: c.title.replace(/\.$/, '').replace(/ no (tiene|existe).*/, ''),
          on: String(id === k0.id),
          dot: r === 'ok' ? 'ok' : r ? 'wa' : '',
          go: () => this.setState({ sel: id, jd: null }),
        }
      }),
    }
    const k = {
      ...k0,
      hasSib: sb0.length > 0,
      sibN: sb0.length === 1 ? '1 caso más' : sb0.length + ' casos más',
      sibTxt:
        'El mismo texto ' +
        (k0.key || '').replace(' · ', ' de ') +
        ' aparece en ' +
        sb0.map((x) => x.cart).join(', ') +
        ': al proponer o corregir aquí, se resuelven juntos.',
      four: k0.ty === 'eq' && (o === 'apr' || o === 'corr'),
      imp: impL,
      w: k0.cert + '%',
      doubt: k0.cert < 95,
      sure: k0.cert >= 95,
      isCrea: isCrea && (o === 'apr' || o === 'corr'),
      form: (k0.form || []).map((f) => ({ l: f[0], v: f[1] })),
      alts: k0.alts.map((a) => ({ l: a[0], p: a[1], w: a[1] + '%' })),
      inc: k0.inc || '',
      hist: k0.hist.concat(curRes ? [{ t: SL[curRes][0] + ' por Analista 03', at: '09:44' }] : []),
    }
    const mid = st.msg || 'r1'
    const m0 = MSG[mid] || MSG.r1
    const m = {
      ...m0,
      fields: m0.fields.map((f) => ({ l: f[0], v: f[1] })),
      canSend: mid === 'r1' && !reqDone('r1'),
    }
    let pn
    if (st.kind === 'case') {
      const r = st.res[k0.id]
      const sl = r ? SL[r] : ['Por resolver', 'err']
      pn = {
        chip: r === 'ok' ? 'chip-ok' : r ? 'chip-info' : 'chip-err',
        st: sl[0],
        eyebrow: TY.find((t) => t[0] === k0.ty)[1] + ' · cartola ' + k0.cart + ' · ' + k0.cli,
        title: k0.title,
      }
    } else {
      pn = {
        chip: mid === 'r1' && !reqDone('r1') ? 'chip-warn' : 'chip-info',
        st: mid === 'r1' && !reqDone('r1') ? 'Borrador' : 'Enviado',
        eyebrow: 'Mensaje al cliente · ' + m0.cli + ' · vista de cierre',
        title: m0.t + '.',
      }
    }
    const ids = K.map((x) => x.id)
    const nextId = (pend.find((x) => x.id !== k0.id) || K[(ids.indexOf(k0.id) + 1) % K.length]).id
    const NX = [
      '',
      'Continuar a coherencia',
      'Resolver casuísticas',
      'Ir al pase a valorización',
      'Enviar ' + passN + ' cartolas a valorización',
    ]
    const BAR = [
      '',
      '23 cartolas completas pasan · 13 esperan datos del cliente',
      '19 cartolas sin intervención · 7 casos a resolver',
      pendN + ' de 7 casos por resolver · puedes avanzar con lo resuelto (LIB-003)',
      passN + ' pasan · ' + noN + ' esperan · la valorización es automática',
    ]
    const RF = (n, cli, ini, lim, cor, arr, rs, rd, ps) => {
      const R = {
        ok: ['Recibido oportunamente', 'c-ok'],
        late: ['Recibido con retraso', 'c-wait'],
        delay: ['Atrasado', 'c-wait'],
        miss: ['No recibido al corte', 'c-err'],
      }[rs]
      const P = {
        ok: ['Finalizado', 'c-ok'],
        warn: ['Con advertencias', 'c-wait'],
        run: ['En curso', 'c-proc'],
        none: ['Sin ejecución', 'c-none'],
      }[ps]
      return { n, cli, ini, lim, cor, arr, rl: R[0], rc: R[1], rd, pl: P[0], pc: P[1] }
    }
    const recF = [
      RF(
        'Fuente de precios',
        'Precios comunes',
        '07:00',
        '07:30',
        '08:30',
        '07:30',
        'ok',
        'en la hora límite',
        'warn',
      ),
      RF(
        'Sura · movimientos',
        'Patrimonial Lima · Gestión Austral',
        '07:00',
        '07:45',
        '09:00',
        '07:42',
        'ok',
        '3 min antes del límite',
        'run',
      ),
      RF(
        'Sura · saldos',
        'Patrimonial Lima · Gestión Austral',
        '07:15',
        '07:45',
        '09:30',
        '09:12',
        'late',
        '87 min después del límite',
        'run',
      ),
      RF(
        'DVA · movimientos',
        'Advisors del Sur',
        '07:30',
        '08:00',
        '09:30',
        '07:55',
        'ok',
        '5 min antes del límite',
        'warn',
      ),
      RF(
        'DVA · saldos',
        'Advisors del Sur',
        '08:00',
        '08:30',
        '10:30',
        '—',
        'delay',
        'atrasado 70 min · corte 10:30',
        'none',
      ),
      RF(
        'Ameris · movimientos',
        'Capital Regata MFO',
        '07:00',
        '07:45',
        '09:00',
        '07:38',
        'ok',
        '7 min antes del límite',
        'ok',
      ),
      RF(
        'Ameris · saldos',
        'Capital Regata MFO',
        '07:00',
        '07:45',
        '09:30',
        '07:41',
        'ok',
        '4 min antes del límite',
        'ok',
      ),
    ]
    return {
      ...this.cpVals(),
      recF,
      steps,
      stepD: String(st.step === 1 ? 1 : st.step - 1),
      step: st.step,
      stepName: NAMES[st.step],
      hero: HERO[st.step],
      pendN: String(pendN),
      s1: st.step === 1,
      s2: st.step === 2,
      s3: st.step === 3,
      s4: st.step === 4,
      caps,
      capComp: st.cap === 'comp',
      capCli: st.cap === 'cli',
      capCart: st.cap === 'cart',
      comps,
      cliRows,
      incRows,
      reqs,
      autoRules,
      toCases,
      go3: () => this.setState({ step: 3 }),
      ctypes,
      ctTitle: ctT,
      ctNote: 'IA bajo 95 %: el caso trae su panel de dudas',
      cases,
      hasNext: !!nxK,
      nx,
      buckets,
      bkRows,
      bkTitle,
      vals,
      passN: String(passN),
      sent: st.sent,
      unsend: () => this.setState({ sent: false }),
      hasPrev: st.step > 3,
      prevL: 'Volver a ' + NAMES[st.step - 1].toLowerCase(),
      prev: () => this.setState({ step: Math.max(3, st.step - 1) }),
      nextL: st.step === 4 && st.sent ? 'Enviadas a valorización' : NX[st.step],
      nextOff: st.step === 4 && st.sent,
      barTxt: BAR[st.step],
      next: () =>
        st.step < 4
          ? this.setState({ step: Math.max(3, st.step + 1) })
          : this.setState({ sent: true }),
      jc,
      open: st.open,
      pCase: st.kind === 'case',
      pMsg: st.kind === 'msg',
      pn,
      k,
      opts,
      oCorr: o === 'corr',
      oCli: o === 'cli',
      oTask: o === 'task',
      corrOpts,
      m,
      resL: curRes === 'ok' ? 'Resuelto' : curRes === 'prop' ? 'Propuesta enviada' : RL[o],
      resOff: curRes === 'ok' || curRes === 'prop',
      resolve: () => {
        const v = o === 'cli' ? 'cli' : o === 'task' ? 'task' : isEq ? 'prop' : 'ok'
        const r2 = Object.assign({}, st.res, { [k0.id]: v })
        if (isEq && (o === 'apr' || o === 'corr'))
          sibs(k0).forEach((x) => {
            if (!isOk(x.id)) r2[x.id] = v
          })
        this.setState({ res: r2 })
      },
      nextCase: () => this.setState({ sel: nextId }),
      nav: (() => {
        const ord = cases.length ? cases.map((c) => c.id) : K.map((c) => c.id)
        let i = ord.indexOf(k0.id)
        if (i < 0) i = 0
        const pv = ord[(i - 1 + ord.length) % ord.length],
          nx = ord[(i + 1) % ord.length]
        const tt = (id) => (K.find((x) => x.id === id) || k0).title
        return {
          i: String(i + 1),
          n: String(ord.length),
          prev: () => this.setState({ sel: pv, jd: null }),
          next: () => this.setState({ sel: nx, jd: null }),
          prevTip: 'Anterior: ' + tt(pv),
          nextTip: 'Siguiente: ' + tt(nx),
        }
      })(),
      vCase: st.view === 'case',
      vCart: st.view === 'cart',
      vCaseS: String(st.view === 'case'),
      vCartS: String(st.view === 'cart'),
      goCaseV: () => this.setState({ view: 'case' }),
      goCartV: () => this.setState({ view: 'cart' }),
      nCases: String(pendN),
      nCarts: '8',
      vHint:
        st.view === 'case'
          ? 'Resuelves cada caso aquí; los casos con la misma clave se resuelven juntos.'
          : 'Cada cartola con su flujo, prioridad y vencimiento, incluidas las que esperan archivos o a otras personas.',
      nxLbl:
        'Siguiente caso · ' +
        (K.find((x) => x.id === nextId) || k0).cart +
        ' · quedan ' +
        Math.max(0, pend.filter((x) => x.id !== k0.id).length),
      nxTip: (K.find((x) => x.id === nextId) || k0).title,
      escL: curRes === 'esc' ? 'Escalado al supervisor' : 'Escalar a supervisor',
      escOff: curRes === 'esc' || curRes === 'ok',
      escCase: () => this.setState({ res: Object.assign({}, st.res, { [k0.id]: 'esc' }) }),
      addJus: () => {
        const CID = {
          'ACC-1031': 'ct1',
          'ACC-1863': 'ct2',
          'ACC-6050': 'ct3',
          'ACC-7615': 'ct4',
          '77001122%:90:EUR': 'ct5',
        }
        this.setState({
          open: false,
          full: false,
          cp: Object.assign({}, this.state.cp || {}, { open: true, sel: CID[k0.cart] || 'ct1' }),
        })
      },
      sendMsg: () => this.setState({ reqSent: Object.assign({}, st.reqSent, { r1: true }) }),
      full: st.full,
      notFull: !st.full,
      drCls: st.full ? 'full' : '',
      fullLbl: st.full ? 'Reducir a panel' : 'Abrir a pantalla completa',
      toggleFull: () => this.setState({ full: !st.full }),
      close: () => this.setState({ open: false, full: false }),
    }
  }
}

export default Component
