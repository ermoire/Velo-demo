// @ts-nocheck
// Origen: Equivalencias.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  renderVals() {
    const st = Object.assign(
      {
        role: 'asis',
        tab: 'cola',
        q: '',
        fCus: 'all',
        fTipo: 'all',
        open: false,
        kind: 'q',
        sel: 'q1',
        dec: {},
        maker: {},
        draft: {},
        rej: false,
        mot: '',
        full: false,
        note: null,
      },
      this.state || {},
    )
    const ME = st.role === 'head' ? 'Head del BPO' : 'Analista 03'
    const MAN = (this.state && this.state.man) || []
    const saveMan = (m) => {
      try {
        window.localStorage.setItem('vk-eq-man', JSON.stringify(m))
      } catch (e) {}
      this.setState({ man: m })
    }
    const nowT = (() => {
      const d = new Date()
      return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
    })()
    const canApprove = st.role === 'head'
    const val = (e) => (e && e.target ? e.target.value : e)
    const MKEY = 'vk-eq-man'
    if (!this._manL) {
      this._manL = 1
      let m = []
      try {
        m = JSON.parse(window.localStorage.getItem(MKEY) || '[]') || []
      } catch (e) {}
      this.state = Object.assign({}, this.state || {}, { man: m })
      let pre = null
      try {
        pre = JSON.parse(window.sessionStorage.getItem('vk-eq-new') || 'null')
        window.sessionStorage.removeItem('vk-eq-new')
      } catch (e) {}
      let h = ''
      try {
        h = window.location.hash
      } catch (e) {}
      if (pre || h === '#nueva')
        this.state = Object.assign({}, this.state, {
          nwOpen: true,
          nf: Object.assign(
            {
              ty: 'transaction_type',
              cus: 'Sura',
              key: '',
              desc: '',
              dst: '',
              sign: 'preserve',
              vig: '2026-09-22',
              scope: 'Todos los clientes del custodio',
              ev: '',
              mot: '',
            },
            pre || {},
          ),
        })
    }
    const TL = {
      asset: 'Activo',
      account: 'Cuenta o portafolio',
      transaction_type: 'Tipo de movimiento',
      currency: 'Moneda',
      investor: 'Inversionista',
    }
    const SIGN = {
      preserve: 'Conserva el del archivo',
      force_debit: 'Siempre cargo',
      force_credit: 'Siempre abono',
    }
    const yn = (b) => (b ? 'Sí' : 'No')
    const effList = (p) => [
      { k: 'Tipo canónico', v: p.canon },
      { k: 'Dominio', v: p.dom === 'money' ? 'Dinero' : 'Activos' },
      { k: 'Política de signo', v: SIGN[p.sign] },
      { k: 'Necesita instrumento', v: yn(p.instr) },
      { k: 'Genera flujo de caja', v: yn(p.cash) },
      { k: 'Categoría de comisión', v: p.fee },
      { k: 'Publica precio', v: yn(p.price) },
    ]
    const sentence = (key, cus, p) =>
      'Un «' +
      key +
      '» de ' +
      cus +
      ' se registra como ' +
      p.canon.toLowerCase() +
      ': ' +
      (p.dom === 'money' ? 'mueve dinero' : 'mueve activos') +
      ', ' +
      {
        preserve: 'con el signo del archivo',
        force_debit: 'siempre como cargo',
        force_credit: 'siempre como abono',
      }[p.sign] +
      ', ' +
      (p.instr ? 'pide instrumento' : 'sin instrumento') +
      ', ' +
      (p.cash ? 'genera flujo de caja' : 'sin flujo de caja') +
      (p.fee !== 'No aplica' ? ', comisión de ' + p.fee.toLowerCase() : '') +
      (p.price ? ' y publica precio.' : ' y no publica precio.')

    /* cola de pendientes · work items mapping_required / mapping_ambiguous */
    const Q = [
      {
        id: 'q1',
        caso: 'C',
        type: 'transaction_type',
        cus: 'Sura',
        info: 'Movimientos',
        feed: 'Sura · movimientos · contrato v3',
        keyCols: 'COD_MOV',
        key: 'X29',
        desc: 'ABONO X29 REF 5521-09 · CARGO X29 REF 5522-09',
        ccy: 'CLP',
        regs: 2,
        carts: 2,
        match: 0,
        base: 'prop',
        maker0: 'Analista 03',
        at: '09:05',
        sug: {
          lbl: 'Aporte del cliente',
          band: 'alta',
          model: 'clasificador-glosas v0.3',
          expl: 'En los últimos 30 días X29 apareció 23 veces en Sura: 14 se homologaron como aporte y 9 como ajuste de caja. Los abonos coinciden con instrucciones de aporte registradas por el cliente.',
        },
        prop: {
          canon: 'Aporte del cliente',
          dom: 'money',
          sign: 'preserve',
          instr: false,
          cash: true,
          fee: 'No aplica',
          price: false,
        },
        rows: [
          [
            '22-09-2026',
            'ACC-1031',
            'Patrimonial Lima',
            '+5.000 CLP',
            'movimientos Sura v1 · línea 118',
          ],
          [
            '22-09-2026',
            'ACC-6050',
            'Gestión Austral',
            '−1.200 CLP',
            'movimientos Sura v1 · línea 204',
          ],
        ],
        imp: [2, 0, 0, 0],
        impNote:
          'ACC-1031 y ACC-6050 quedan listas para el D+0. Las 9 homologaciones anteriores como ajuste de caja siguen explicándose con la regla vigente ese día.',
        hist: [
          ['Carga de Sura encontró X29 sin regla · mapping_required', '07:44'],
          ['varenne sugirió Aporte · certeza alta, sin calibrar', '07:45'],
          ['Analista 03 propuso Aporte, signo del archivo, y escaló al Head del BPO', '09:05'],
        ],
      },
      {
        id: 'q2',
        caso: 'C',
        type: 'transaction_type',
        cus: 'BTG Pactual',
        info: 'Movimientos',
        feed: 'BTG Pactual · movimientos · package BTG v2 + overlay de la organización',
        keyCols: 'GLOSA',
        key: 'RET.DIV.EN DINERO',
        desc: 'RET.DIV.EN DINERO · retención sobre dividendo en dinero',
        ccy: 'CLP',
        regs: 3,
        carts: 1,
        match: 2,
        base: 'amb',
        matches: [
          ['R-0151 · Dividendo · package BTG v2', 'desde 01-07-2026'],
          ['R-0420 · Retención de dividendo · overlay AGF Cordillera', 'desde 17-09-2026'],
        ],
        prop: {
          canon: 'Retención de dividendo',
          dom: 'money',
          sign: 'force_debit',
          instr: true,
          cash: true,
          fee: 'No aplica',
          price: false,
        },
        rows: [
          [
            '22-09-2026',
            'ACC-8012',
            'AGF Cordillera',
            '−18.240 CLP',
            'movimientos BTG v1 · línea 41',
          ],
          [
            '22-09-2026',
            'ACC-8012',
            'AGF Cordillera',
            '−6.120 CLP',
            'movimientos BTG v1 · línea 42',
          ],
          [
            '22-09-2026',
            'ACC-8015',
            'AGF Cordillera',
            '−2.940 CLP',
            'movimientos BTG v1 · línea 77',
          ],
        ],
        imp: [1, 0, 0, 0],
        impNote:
          'Al cerrar la vigencia de una de las dos reglas, los 3 registros resuelven con la que queda. Ninguna corrida pasada cambia: se explica con lo vigente ese día.',
        hist: [
          [
            'R-0420 aprobada como overlay de AGF Cordillera (propuso Analista 01, aprobó Head del BPO)',
            '17-09',
          ],
          [
            'Carga de BTG encontró 2 reglas vigentes · mapping_ambiguous · registros bloqueados',
            '07:36',
          ],
        ],
      },
      {
        id: 'q3',
        caso: 'A',
        type: 'asset',
        cus: 'Sura',
        info: 'Movimientos',
        feed: 'Sura · movimientos · contrato v3',
        keyCols: 'NEMOTECNICO',
        key: 'CFIRENTAPRIV-B',
        desc: 'COMPRA CFIRENTAPRIV-B 1250 CTAS',
        ccy: 'CLP',
        regs: 1,
        carts: 1,
        match: 0,
        base: 'alta',
        maker0: 'Analista 05',
        at: '08:20',
        cands:
          'Sin coincidencias en el maestro (MOV-007): ningún identificador exacto, alias ni listing. Se propone alta con datos mínimos; el cliente recibe la validación del alta en su vista de cierre.',
        prop: {
          canon: 'CFIRENTAPRIV-B · fondo de inversión privado · CLP · emisor por confirmar',
          dom: 'assets',
          sign: 'preserve',
          instr: true,
          cash: false,
          fee: 'No aplica',
          price: true,
        },
        isAsset: true,
        rows: [
          [
            '22-09-2026',
            'ACC-1031',
            'Patrimonial Lima',
            '+1.250 cuotas',
            'movimientos Sura v1 · línea 141',
          ],
        ],
        imp: [1, 0, 0, 0],
        impNote:
          'La cartola ACC-1031 queda lista en su posición de cuotas; el precio sigue su propio control (CFIRENTAPRIV-B sin fuente asignada, PRE-002).',
        hist: [
          ['Maestro detectó un instrumento desconocido · mapping_required', '07:46'],
          ['Analista 05 propuso alta con datos mínimos', '08:20'],
        ],
      },
      {
        id: 'q4',
        caso: 'B',
        type: 'account',
        cus: 'Sura',
        info: 'Saldos y posiciones',
        feed: 'Sura · saldos · contrato v3',
        keyCols: 'ROOT + MONEDA',
        key: '77001122%:90:EUR',
        desc: 'Root externo sin portafolio · abono de 3.400,00 EUR',
        ccy: 'EUR',
        regs: 1,
        carts: 1,
        match: 0,
        base: 'sin',
        cands:
          'Titular en nivel referencia: Gestión Austral, por confirmar. No hay cartera en EUR abierta para ese titular. Nunca se asocia a otra organización ni a otro titular sin revisión.',
        prop: {
          canon: 'Alta de portafolio · Gestión Austral · EUR · cuenta Sura enmascarada',
          dom: 'money',
          sign: 'preserve',
          instr: false,
          cash: true,
          fee: 'No aplica',
          price: false,
        },
        isAcc: true,
        rows: [
          [
            '22-09-2026',
            '77001122%:90:EUR',
            'Gestión Austral (referencia)',
            '+3.400,00 EUR',
            'saldos Sura v1 · línea 12',
          ],
        ],
        imp: [1, 0, 0, 0],
        impNote:
          'El root queda reconocido en Saldos (SAL-14) y en Movimientos: proponerlo aquí o allí es la misma decisión, con la misma clave.',
        hist: [
          ['Carga de saldos de Sura encontró el root sin equivalencia · mapping_required', '09:14'],
        ],
      },
    ]
    const ST = {
      sin: ['Sin equivalencia', 'c-err', 'bloquea'],
      amb: ['Ambigua', 'c-err', '2 reglas vigentes · bloquea'],
      prop: ['Propuesta', 'c-wait', 'espera a otra persona'],
      alta: ['Alta propuesta', 'c-wait', 'espera a otra persona'],
      apr: ['Aprobada', 'c-ok', 'registros resueltos'],
      rej: ['Rechazada', 'c-none', 'con motivo'],
      cli: ['Pendiente con el cliente', 'c-resp', '«No sé» enviado'],
    }
    const dec = st.dec || {},
      mk = st.maker || {}
    const stOf = (x) => dec[x.id] || x.base
    const makerOf = (x) => mk[x.id] || x.maker0 || ''
    const pass = (r, txt) =>
      (st.fCus === 'all' || r.cus === st.fCus) &&
      (st.fTipo === 'all' || r.type === st.fTipo) &&
      (!st.q || txt.toLowerCase().indexOf(String(st.q).toLowerCase()) >= 0)
    const DSTQ = {
      q1: 'Aporte',
      q2: 'Retención de dividendo',
      q3: 'Activo nuevo (crear en Activos)',
      q4: 'Portafolio nuevo (crear en Carteras)',
    }
    const openQ = (id) => () => {
      const x = Q.find((y) => y.id === id)
      this.setState({
        open: false,
        nwOpen: true,
        qRej: false,
        qMot: '',
        nf: {
          qRef: id,
          ty: x.type,
          cus: x.cus,
          key: x.key,
          desc: x.desc,
          dst: DSTQ[id] || '',
          sign: x.prop.sign,
          vig: '2026-09-22',
          scope: 'Todos los clientes del custodio',
          ev: x.rows.map((r) => r[4]).join('; '),
          mot: x.sug
            ? 'Sugerencia de varenne: ' + x.sug.lbl.toLowerCase() + '. ' + x.sug.expl
            : x.cands || x.impNote,
        },
      })
    }
    const unresolved = Q.filter((x) => ['apr'].indexOf(stOf(x)) < 0)
    const cola = Q.filter((x) => pass(x, x.key + ' ' + x.desc + ' ' + x.cus))
      .sort((a, b) => b.regs - a.regs)
      .map((x) => {
        const s = stOf(x),
          S = ST[s],
          m = makerOf(x)
        const mine = m === ME
        const waits = s === 'prop' || s === 'alta'
        return {
          ...x,
          tLbl: TL[x.type],
          stLbl: S[0],
          stCls: S[1],
          stSub: waits ? (m ? 'propuso ' + m + ' · ' + S[2] : S[2]) : S[2],
          mCls: x.match === 1 ? '' : 'neg',
          caseCls: '',
          selCls: st.open && st.kind === 'q' && st.sel === x.id ? 'sel' : '',
          cta:
            s === 'apr' || s === 'rej'
              ? 'Ver decisión'
              : waits
                ? canApprove && !mine
                  ? 'Revisar y decidir'
                  : 'Ver propuesta'
                : s === 'amb'
                  ? 'Revisar ambigüedad'
                  : 'Revisar posible equivalencia',
          btnCls:
            (waits && canApprove && !mine) || s === 'sin' || s === 'amb'
              ? 'btn-secondary'
              : 'btn-ghost',
          open: openQ(x.id),
        }
      })

    /* repositorio · reglas aprobadas, append-only, con vigencia */
    const R0 = [
      {
        id: 'R-0412',
        type: 'transaction_type',
        cus: 'Sura',
        feedS: 'movimientos · contrato v3',
        key: 'K11',
        desc: 'COMISION CUSTODIA',
        eff: {
          canon: 'Comisión de custodia',
          dom: 'money',
          sign: 'force_debit',
          instr: false,
          cash: true,
          fee: 'Custodia',
          price: false,
        },
        origin: 'Persona',
        vig: 'desde 21-09-2026',
        ver: 2,
        facts: '4',
        st: 'v',
        maker: 'Analista 03',
        checker: 'Head del BPO',
        hist: [
          ['v1 · R-0388 «Gasto» vigente del 01-03-2026 al 20-09-2026', '01-03'],
          [
            'Analista 03 propuso la v2 «Comisión de custodia» con la línea K11 como evidencia',
            '21-09 10:02',
          ],
          ['Head del BPO aprobó la v2 · cuatro ojos', '21-09 10:12'],
          [
            'Cerró el caso QC-03 de ACC-1031 con causa «equivalencia corregida» (CON-01) · conciliación del 21-09: JUS-011',
            '21-09 10:13',
          ],
        ],
      },
      {
        id: 'R-0388',
        type: 'transaction_type',
        cus: 'Sura',
        feedS: 'movimientos · contrato v3',
        key: 'K11',
        desc: 'COMISION CUSTODIA',
        eff: {
          canon: 'Gasto',
          dom: 'money',
          sign: 'preserve',
          instr: false,
          cash: true,
          fee: 'No aplica',
          price: false,
        },
        origin: 'Importada (sistema anterior)',
        vig: '01-03 al 20-09-2026',
        ver: 1,
        facts: '0',
        st: 'r',
        maker: 'Importación',
        checker: 'Head del BPO',
        hist: [
          ['Importada del sistema anterior como propuesta', '01-03'],
          ['Aprobada por Head del BPO', '01-03'],
          [
            'Reemplazada por R-0412 desde el 21-09-2026; las corridas anteriores se siguen explicando con esta versión',
            '21-09 10:12',
          ],
        ],
      },
      {
        id: 'R-0301',
        type: 'transaction_type',
        cus: 'Sura',
        feedS: 'movimientos · contrato v3',
        key: 'C01',
        desc: 'ABONO DIVIDENDO',
        eff: {
          canon: 'Dividendo',
          dom: 'money',
          sign: 'preserve',
          instr: true,
          cash: true,
          fee: 'No aplica',
          price: false,
        },
        origin: 'Persona',
        vig: 'desde 01-03-2026',
        ver: 1,
        facts: '38',
        st: 'v',
        maker: 'Analista 05',
        checker: 'Head del BPO',
        hist: [
          ['Propuso Analista 05', '01-03'],
          ['Aprobó Head del BPO', '02-03'],
        ],
      },
      {
        id: 'R-0302',
        type: 'transaction_type',
        cus: 'Sura',
        feedS: 'movimientos · contrato v3',
        key: 'C14',
        desc: 'COMPRA … CTAS',
        eff: {
          canon: 'Compra',
          dom: 'assets',
          sign: 'preserve',
          instr: true,
          cash: true,
          fee: 'No aplica',
          price: true,
        },
        origin: 'Persona',
        vig: 'desde 01-03-2026',
        ver: 1,
        facts: '112',
        st: 'v',
        maker: 'Analista 05',
        checker: 'Head del BPO',
        hist: [
          ['Propuso Analista 05', '01-03'],
          ['Aprobó Head del BPO', '02-03'],
        ],
      },
      {
        id: 'R-0151',
        type: 'transaction_type',
        cus: 'BTG Pactual',
        feedS: 'movimientos · package BTG v2',
        key: 'RET.DIV.EN DINERO',
        desc: 'RET.DIV.EN DINERO',
        eff: {
          canon: 'Dividendo',
          dom: 'money',
          sign: 'preserve',
          instr: true,
          cash: true,
          fee: 'No aplica',
          price: false,
        },
        origin: 'Package BTG v2',
        vig: 'desde 01-07-2026',
        ver: 1,
        facts: '9',
        st: 'v',
        maker: 'Package BTG v2',
        checker: 'Aprobación del package',
        hist: [
          ['Aplicada desde el package BTG v2 aprobado; sin firma nueva (MAP-02 R16)', '01-07'],
          ['Hoy en conflicto con R-0420: mapping_ambiguous', '22-09 07:36'],
        ],
      },
      {
        id: 'R-0420',
        type: 'transaction_type',
        cus: 'BTG Pactual',
        feedS: 'movimientos · overlay AGF Cordillera',
        key: 'RET.DIV.EN DINERO',
        desc: 'RET.DIV.EN DINERO',
        eff: {
          canon: 'Retención de dividendo',
          dom: 'money',
          sign: 'force_debit',
          instr: true,
          cash: true,
          fee: 'No aplica',
          price: false,
        },
        origin: 'Persona',
        vig: 'desde 17-09-2026',
        ver: 1,
        facts: '0',
        st: 'v',
        maker: 'Analista 01',
        checker: 'Head del BPO',
        hist: [
          ['Propuso Analista 01', '17-09'],
          ['Aprobó Head del BPO', '17-09'],
          ['Hoy en conflicto con R-0151: mapping_ambiguous', '22-09 07:36'],
        ],
      },
      {
        id: 'R-0150',
        type: 'transaction_type',
        cus: 'BTG Pactual',
        feedS: 'movimientos · package BTG v2',
        key: 'Compra:CFI',
        desc: 'Compra de cuotas de fondo',
        eff: {
          canon: 'Compra',
          dom: 'assets',
          sign: 'preserve',
          instr: true,
          cash: true,
          fee: 'No aplica',
          price: true,
        },
        origin: 'Package BTG v2',
        vig: 'desde 01-07-2026',
        ver: 1,
        facts: '21',
        st: 'v',
        maker: 'Package BTG v2',
        checker: 'Aprobación del package',
        hist: [['Aplicada desde el package BTG v2 aprobado', '01-07']],
      },
      {
        id: 'R-0210',
        type: 'transaction_type',
        cus: 'DVA',
        feedS: 'movimientos · contrato v2',
        key: 'ABONO OPERACION DE CAMBIOS',
        desc: 'ABONO OPERACION DE CAMBIOS',
        eff: {
          canon: 'Compra de divisas',
          dom: 'money',
          sign: 'preserve',
          instr: false,
          cash: true,
          fee: 'No aplica',
          price: false,
        },
        origin: 'Modelo, aprobada por persona',
        vig: 'desde 12-05-2026',
        ver: 1,
        facts: '6',
        st: 'v',
        maker: 'Modelo · clasificador-glosas v0.2',
        checker: 'Head del BPO',
        hist: [
          ['El modelo propuso la regla (proposed_by = model)', '12-05'],
          ['Analista 03 la revisó y Head del BPO la aprobó', '12-05'],
        ],
      },
      {
        id: 'R-0230',
        type: 'account',
        cus: 'Sura',
        feedS: 'saldos · contrato v3',
        key: 'DEP. CONV',
        desc: 'misma subcuenta escrita de otra forma',
        dest: 'Régimen «Depósitos convenidos» · subcuenta de la cuenta Sura ···1031',
        origin: 'Persona',
        vig: 'desde 04-06-2026',
        ver: 1,
        facts: '14',
        st: 'v',
        maker: 'Analista 05',
        checker: 'Head del BPO',
        hist: [['Grafías distintas son reglas distintas, con el mismo circuito (R2)', '04-06']],
      },
      {
        id: 'R-0500',
        type: 'asset',
        cus: 'Sura',
        feedS: 'movimientos · contrato v3',
        key: 'COPEC',
        desc: 'EMPRESAS COPEC',
        dest: 'COPEC · acción · CLP · maestro global',
        origin: 'Persona',
        vig: 'desde 01-03-2026',
        ver: 1,
        facts: '18',
        st: 'v',
        maker: 'Analista 02',
        checker: 'Head del BPO',
        hist: [['Propuso Analista 02 · aprobó Head del BPO', '01-03']],
      },
      {
        id: 'R-0501',
        type: 'asset',
        cus: 'Ameris',
        feedS: 'posiciones · contrato v1',
        key: 'FIPASEATTLE',
        desc: 'FIP SEATTLE',
        dest: 'FIP Seattle · fondo de inversión privado · USD',
        origin: 'Persona',
        vig: 'desde 15-04-2026',
        ver: 1,
        facts: '10',
        st: 'v',
        maker: 'Analista 02',
        checker: 'Head del BPO',
        hist: [['Propuso Analista 02 · aprobó Head del BPO', '15-04']],
      },
      {
        id: 'R-0600',
        type: 'currency',
        cus: 'DVA',
        feedS: 'movimientos · contrato v2',
        key: 'US$',
        desc: 'moneda escrita por el custodio',
        dest: 'USD',
        origin: 'Persona',
        vig: 'desde 12-05-2026',
        ver: 1,
        facts: '52',
        st: 'v',
        maker: 'Analista 03',
        checker: 'Head del BPO',
        hist: [['Propuso Analista 03 · aprobó Head del BPO', '12-05']],
      },
    ]
    const R = MAN.map((m) => ({
      id: m.id,
      type: m.ty,
      cus: m.cus,
      feedS: 'creación manual',
      key: m.key,
      desc: m.desc || '—',
      dest: m.ty === 'transaction_type' ? null : m.dst,
      eff:
        m.ty === 'transaction_type'
          ? {
              canon: m.dst,
              dom: 'money',
              sign: m.sign,
              instr: false,
              cash: true,
              fee: /Comisi/.test(m.dst) ? 'Custodia' : 'No aplica',
              price: false,
            }
          : null,
      origin: 'Manual · ' + m.maker,
      vig:
        m.st === 'p'
          ? 'desde ' + m.vig.split('-').reverse().join('-') + ' · al aprobar'
          : 'desde ' + m.vig.split('-').reverse().join('-'),
      ver: 1,
      facts: '0',
      st: m.st,
      maker: m.maker,
      checker: m.checker || '—',
      hist: m.hist,
      man: true,
      mot: m.mot,
      ev: m.ev,
      scope: m.scope,
    })).concat(R0)
    const RS = {
      v: ['Vigente', 'c-ok'],
      r: ['Reemplazada', 'c-none'],
      p: ['Por aprobar', 'c-wait'],
      x: ['Rechazada', 'c-err'],
    }
    const openR = (id) => () => this.setState({ open: true, kind: 'r', sel: id, rej: false })
    const destOf = (r) =>
      r.dest || (r.eff ? r.eff.canon + ' · signo: ' + SIGN[r.eff.sign].toLowerCase() : 'sin dato')
    const repo = R.filter(
      (r) =>
        (st.tab !== 'apr' || r.st === 'p') &&
        pass(r, r.key + ' ' + r.desc + ' ' + destOf(r) + ' ' + r.id),
    ).map((r) => ({
      ...r,
      tLbl: TL[r.type],
      dest: destOf(r),
      stLbl: RS[r.st][0],
      stCls: RS[r.st][1],
      selCls: st.open && st.kind === 'r' && st.sel === r.id ? 'sel' : '',
      open: openR(r.id),
    }))
    const excl = [
      {
        what: 'Cuenta ···9911',
        cus: 'Ameris',
        why: 'Cuenta cerrada desde el 31-08-2026 según el contrato aprobado de la fuente; sus registros no entran a la conciliación y se cuentan en el lote',
        rule: 'P-AM-007',
        lot: 'L-2209-AM-02',
        n: '3',
        type: 'account',
      },
      {
        what: 'Línea «SALDO ANTERIOR»',
        cus: 'DVA',
        why: 'Línea de control del archivo, no es un hecho: el contrato DVA v2 la declara como total de control (QC-08)',
        rule: 'Contrato DVA v2',
        lot: 'L-2209-DVA-01',
        n: '12',
        type: 'transaction_type',
      },
    ].filter((x) => pass(x, x.what + ' ' + x.why))

    /* cifras: se recalculan con lo decidido en esta sesión de ejemplo */
    const affected = unresolved.reduce((a, x) => a + x.regs, 0)
    const evaluated = 3920,
      ok = evaluated - affected
    const pct = ((ok / evaluated) * 100).toFixed(1).replace('.', ',')
    const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    const waiting = Q.filter((x) => ['prop', 'alta'].indexOf(stOf(x)) >= 0).length
    const ab = {
      a: unresolved.filter((x) => x.caso === 'A').reduce((a, x) => a + x.regs, 0),
      b: unresolved.filter((x) => x.caso === 'B').reduce((a, x) => a + x.regs, 0),
      c: unresolved.filter((x) => x.caso === 'C').reduce((a, x) => a + x.regs, 0),
    }
    const tiles = [
      {
        k: 'Validación de equivalencias',
        v: fmt(ok) + ' de ' + fmt(evaluated),
        s: pct + ' % de los registros de hoy · ' + (affected ? 'con bloqueo' : 'sin bloqueo'),
        sq: affected ? 'err' : 'ok',
        on: false,
        pick: () => this.setState({ tab: 'cola' }),
      },
      {
        k: 'Claves por resolver',
        v: String(unresolved.length),
        s:
          'afectan ' +
          affected +
          ' registros de ' +
          unresolved.reduce((a, x) => a + x.carts, 0) +
          ' cartolas',
        sq: unresolved.length ? 'err' : 'ok',
        on: st.tab === 'cola',
        pick: () => this.setState({ tab: 'cola' }),
      },
      {
        k: 'Esperan aprobación',
        v: String(waiting),
        s: 'cuatro ojos: quien propone no aprueba',
        sq: waiting ? 'wait' : 'ok',
        on: false,
        pick: () => this.setState({ tab: 'cola' }),
      },
      {
        k: 'Reglas en el repositorio',
        v: String(R.length),
        s: R.filter((r) => r.st === 'v').length + ' vigentes · muestra de ejemplo',
        sq: 'none',
        on: st.tab === 'repo',
        pick: () => this.setState({ tab: 'repo' }),
      },
    ]
    const tabs = [
      ['cola', 'Cola de pendientes', cola.length],
      ['apr', 'Por aprobar', R.filter((r) => r.st === 'p').length],
      ['repo', 'Repositorio', R.length],
      ['excl', 'Exclusiones', excl.length],
    ].map((t) => ({
      lbl: t[1],
      n: String(t[2]),
      on: st.tab === t[0],
      pick: () => this.setState({ tab: t[0] }),
    }))

    /* panel al 75 %: detalle de un pendiente o de una regla */
    const setDec = (id, v, m) => {
      const d2 = Object.assign({}, dec, { [id]: v })
      const m2 = Object.assign({}, mk)
      if (m) m2[id] = m
      return { dec: d2, maker: m2 }
    }
    let d
    if (st.kind === 'r') {
      const r = R.find((x) => x.id === st.sel) || R[0]
      d = {
        tag: 'Regla ' + r.id + ' · ' + TL[r.type],
        stLbl: RS[r.st][0],
        stCls: RS[r.st][1],
        auth: r.origin.indexOf('Package') === 0 ? 'DETERMINISTIC_RESOLUTION' : 'APPLIED_APPROVED',
        title:
          '«' + r.key + '» de ' + r.cus + ' se traduce a ' + destOf(r).split(' · signo')[0] + '.',
        meta:
          r.cus +
          ' · ' +
          r.feedS +
          ' · ' +
          r.vig +
          ' · versión ' +
          r.ver +
          ' · propuso ' +
          r.maker +
          ' · aprobó ' +
          r.checker,
        key: r.key,
        desc: r.desc,
        feed: r.cus + ' · ' + r.feedS,
        info: r.feedS.split(' · ')[0],
        keyCols:
          r.type === 'transaction_type'
            ? 'código y glosa según el contrato de la fuente'
            : 'valor del custodio',
        ccy: 'según la fila',
        type: r.type,
        matchTxt: '1 · se resuelve con esta regla',
        mCls: '',
        hasMatches: false,
        matches: [],
        isRule: true,
        isQueue: false,
        effSub: r.eff
          ? 'R6 · siete efectos, ninguno admite nulo'
          : 'R9 · destino con clave del maestro, nunca un texto compuesto',
        sentence: r.eff
          ? sentence(r.key, r.cus, r.eff)
          : 'Un «' + r.key + '» de ' + r.cus + ' se traduce a ' + r.dest + '.',
        eff: r.eff
          ? effList(r.eff)
          : [
              { k: 'Destino', v: r.dest },
              { k: 'Hechos resueltos en 30 días', v: r.facts },
            ],
        hasSug: false,
        sug: {},
        hasCands: false,
        cands: '',
        hasProp: false,
        imp: [],
        impNote: '',
        hist: r.hist.map((h) => ({ t: h[0], at: h[1] })),
        acts:
          r.st === 'p'
            ? r.maker === ME
              ? [
                  {
                    lbl: 'Aprobar',
                    cls: 'btn-accent',
                    off: true,
                    tip: 'Cuatro ojos: no puedes aprobar lo que propusiste',
                    go: () => {},
                  },
                  {
                    lbl: 'Retirar propuesta',
                    cls: 'btn-ghost',
                    off: false,
                    tip: '',
                    go: () => {
                      saveMan(MAN.filter((m) => m.id !== r.id))
                      this.setState({
                        open: false,
                        note: {
                          t: r.id + ' retirada.',
                          d: 'La propuesta manual se eliminó antes de aprobarse.',
                        },
                      })
                    },
                  },
                ]
              : !canApprove
                ? [
                    {
                      lbl: 'Aprobar',
                      cls: 'btn-accent',
                      off: true,
                      tip: 'La aprueba el Head del BPO',
                      go: () => {},
                    },
                  ]
                : [
                    {
                      lbl: 'Aprobar',
                      cls: 'btn-accent',
                      off: false,
                      tip: '',
                      go: () => {
                        saveMan(
                          MAN.map((m) =>
                            m.id === r.id
                              ? Object.assign({}, m, {
                                  st: 'v',
                                  checker: ME,
                                  hist: m.hist.concat([
                                    [ME + ' aprobó la equivalencia · cuatro ojos', nowT],
                                  ]),
                                })
                              : m,
                          ),
                        )
                        this.setState({
                          note: {
                            t: r.id + ' aprobada.',
                            d:
                              'Queda vigente y se aplica desde su fecha a los registros pendientes de ' +
                              r.cus +
                              '.',
                          },
                        })
                      },
                    },
                    {
                      lbl: 'Rechazar',
                      cls: 'btn-secondary',
                      off: false,
                      tip: '',
                      go: () => {
                        saveMan(
                          MAN.map((m) =>
                            m.id === r.id
                              ? Object.assign({}, m, {
                                  st: 'x',
                                  checker: ME,
                                  hist: m.hist.concat([[ME + ' rechazó la propuesta', nowT]]),
                                })
                              : m,
                          ),
                        )
                      },
                    },
                  ]
            : r.st === 'x'
              ? [
                  {
                    lbl: 'Cerrar',
                    cls: 'btn-ghost',
                    off: false,
                    tip: '',
                    go: () => this.setState({ open: false }),
                  },
                ]
              : r.st === 'v'
                ? [
                    {
                      lbl: 'Proponer corrección',
                      cls: 'btn-secondary',
                      off: false,
                      tip: 'Crea una versión nueva que reemplaza a esta desde una fecha (R11)',
                      go: () =>
                        this.setState({
                          note: {
                            t: 'Corrección preparada para ' + r.id + '.',
                            d: 'Queda como propuesta de una versión nueva; la aprueba otra persona y rige desde la fecha que se elija. Dato de ejemplo.',
                          },
                          open: false,
                        }),
                    },
                    {
                      lbl: 'Ver hechos que resolvió',
                      cls: 'btn-ghost',
                      off: false,
                      tip: '',
                      go: () => this.setState({ open: false, tab: 'repo' }),
                    },
                  ]
                : [
                    {
                      lbl: 'Ver la versión que la reemplazó',
                      cls: 'btn-secondary',
                      off: false,
                      tip: '',
                      go: () => this.setState({ sel: 'R-0412' }),
                    },
                  ],
        footNote: 'Una corrida pasada se explica siempre con la regla vigente ese día.',
      }
    } else {
      const x = Q.find((y) => y.id === st.sel) || Q[0]
      const s = stOf(x),
        S = ST[s],
        m = makerOf(x),
        mine = m === ME,
        waits = s === 'prop' || s === 'alta',
        done = s === 'apr' || s === 'rej' || s === 'cli'
      const hist = x.hist.map((h) => ({ t: h[0], at: h[1] }))
      if (mk[x.id] && (s === 'prop' || s === 'alta'))
        hist.push({
          t:
            m +
            ' propuso ' +
            (x.isAsset ? 'el alta' : x.isAcc ? 'el alta de portafolio' : 'la equivalencia') +
            ' en esta sesión de ejemplo',
          at: '09:41',
        })
      if (s === 'apr')
        hist.push({
          t:
            'Aprobada por ' +
            (dec[x.id + ':by'] || 'Head del BPO') +
            ' · se reprocesa el lote y los registros pasan a resueltos',
          at: '09:42',
        })
      if (s === 'rej')
        hist.push({
          t: 'Rechazada con motivo: «' + (dec[x.id + ':mot'] || '') + '» · nada se borra',
          at: '09:42',
        })
      if (s === 'cli')
        hist.push({
          t: '«No sé»: se creó un ítem para el cliente en su vista de cierre (CAP-UI-CC-01 R5)',
          at: '09:42',
        })
      const p = x.prop
      const showProp = waits || s === 'apr' || !!st.draft[x.id] || s === 'amb'
      const acts = []
      const approve = () => {
        const o = setDec(x.id, 'apr')
        o.dec[x.id + ':by'] = ME
        this.setState(
          Object.assign(o, {
            note: {
              t: '«' + x.key + '» aprobada por ' + ME + '.',
              d:
                'Se reprocesa el lote: ' +
                x.regs +
                (x.regs === 1 ? ' registro pasa' : ' registros pasan') +
                ' a resueltos citando la regla nueva.' +
                (x.id === 'q1'
                  ? ' El caso QC-03 de ACC-1031 se reevalúa y, si cuadra, cierra con causa «equivalencia corregida» (CON-01).'
                  : '') +
                ' Dato de ejemplo.',
            },
          }),
        )
      }
      const propose = () =>
        this.setState(
          Object.assign(setDec(x.id, x.isAsset || x.isAcc ? 'alta' : 'prop', ME), {
            draft: Object.assign({}, st.draft, { [x.id]: true }),
          }),
        )
      if (done)
        acts.push({
          lbl: 'Cerrar',
          cls: 'btn-secondary',
          off: false,
          tip: '',
          go: () => this.setState({ open: false }),
        })
      else if (waits) {
        acts.push({
          lbl: x.isAsset ? 'Aprobar alta' : 'Aprobar',
          cls: 'btn-accent',
          off: !canApprove || mine,
          tip: mine
            ? 'Quien propone no aprueba: la decide otra persona (regla 28)'
            : !canApprove
              ? 'Tu rol no aprueba equivalencias'
              : '',
          go: approve,
        })
        acts.push({
          lbl: 'Rechazar con motivo',
          cls: 'btn-secondary',
          off: !canApprove || mine,
          tip: mine ? 'Quien propone no decide' : '',
          go: () => this.setState({ rej: true }),
        })
        acts.push({
          lbl: 'No sé · preguntar al cliente',
          cls: 'btn-ghost',
          off: false,
          tip: '',
          go: () => this.setState(setDec(x.id, 'cli')),
        })
      } else {
        if (s === 'amb')
          acts.push({
            lbl: 'Proponer cierre de R-0151 para este overlay',
            cls: 'btn-accent',
            off: false,
            tip: 'Deja una sola regla vigente; la aprueba otra persona',
            go: propose,
          })
        else
          acts.push({
            lbl: x.isAsset
              ? 'Proponer alta con datos mínimos'
              : x.isAcc
                ? 'Proponer alta de portafolio'
                : 'Proponer homologación',
            cls: 'btn-accent',
            off: false,
            tip: 'Deja la propuesta en la cola; ninguna acción aprueba en el mismo paso',
            go: propose,
          })
        if (x.sug)
          acts.push({
            lbl: 'Usar la sugerencia como borrador',
            cls: 'btn-secondary',
            off: false,
            tip: 'Solo precarga los efectos',
            go: () => this.setState({ draft: Object.assign({}, st.draft, { [x.id]: true }) }),
          })
        acts.push({
          lbl: 'Mantener pendiente',
          cls: 'btn-ghost',
          off: false,
          tip: '',
          go: () => this.setState({ open: false }),
        })
        acts.push({
          lbl: 'No sé · preguntar al cliente',
          cls: 'btn-ghost',
          off: false,
          tip: '',
          go: () => this.setState(setDec(x.id, 'cli')),
        })
      }
      const IMPL = ['Quedan listas', 'Se reprocesan', 'Se reexpresan', 'Sin cambio']
      d = {
        tag: 'Caso ' + x.caso + ' · ' + TL[x.type],
        stLbl: S[0],
        stCls: S[1],
        auth: {
          sin: 'REVIEW_REQUIRED',
          amb: 'BLOCKED',
          prop: 'PROPOSED',
          alta: 'PROPOSED',
          apr: 'APPLIED_APPROVED',
          rej: 'REVIEW_REQUIRED',
          cli: 'REVIEW_REQUIRED',
        }[s],
        title:
          s === 'amb'
            ? '«' +
              x.key +
              '» de ' +
              x.cus +
              ' tiene dos reglas vigentes: sus registros quedan bloqueados.'
            : s === 'apr'
              ? '«' + x.key + '» de ' + x.cus + ' ya tiene una equivalencia aprobada.'
              : '«' + x.key + '» de ' + x.cus + ' no tiene una equivalencia aprobada.',
        meta:
          x.regs +
          (x.regs === 1 ? ' registro' : ' registros') +
          ' · ' +
          x.carts +
          (x.carts === 1 ? ' cartola' : ' cartolas') +
          ' · ' +
          x.feed +
          (m ? ' · propuso ' + m + (x.at && !mk[x.id] ? ' a las ' + x.at : '') : ''),
        key: x.key,
        desc: x.desc,
        feed: x.feed,
        info: x.info,
        keyCols: x.keyCols,
        ccy: x.ccy,
        type: x.type,
        matchTxt:
          x.match === 0
            ? '0 · sin equivalencia (mapping_required)'
            : x.match + ' · ambigua (mapping_ambiguous), bloquea',
        mCls: 'neg',
        hasMatches: !!x.matches,
        matches: (x.matches || []).map((y) => ({ t: y[0], at: y[1] })),
        isRule: false,
        isQueue: true,
        rows: x.rows.map((y) => ({
          f: y[0],
          acc: y[1],
          cli: y[2],
          amt: y[3],
          src: y[4],
          st: s === 'apr' ? 'Resuelto' : 'Sin resolver',
          stCls: s === 'apr' ? 'c-ok' : 'c-err',
        })),
        hasSug: !!x.sug && s !== 'amb',
        sug: x.sug || {},
        hasCands: !!x.cands,
        cands: x.cands || '',
        hasProp: showProp,
        propT:
          s === 'amb'
            ? 'Regla que queda'
            : x.isAsset
              ? 'Alta propuesta con datos mínimos'
              : x.isAcc
                ? 'Alta de portafolio propuesta'
                : 'Equivalencia propuesta',
        propSub: waits
          ? 'propuso ' + m + ' · la decide otra persona'
          : st.draft[x.id] && !waits && s !== 'apr'
            ? 'borrador precargado con la sugerencia · aún no es una propuesta'
            : 'siete efectos, ninguno admite nulo (R6)',
        sentence: sentence(x.key, x.cus, p),
        eff: effList(p),
        propNote: x.isAsset
          ? 'El emisor queda «por confirmar»: no se rellena. Al aprobarse, el cliente valida el alta en su vista de cierre.'
          : 'La política de signo vive en la regla, nunca en el parser (R7). Vigencia desde el 22-09-2026; las corridas anteriores no cambian.',
        imp: x.imp.map((n, k) => ({
          k: IMPL[k],
          v: String(n) + (k === 0 ? (n === 1 ? ' cartola' : ' cartolas') : ''),
        })),
        impNote: x.impNote,
        hist,
        acts,
        footNote: waits
          ? mine
            ? 'La propusiste tú: la aprueba otra persona.'
            : 'Propuso ' + m + '. La decisión queda registrada con quién, cuándo y por qué.'
          : 'varenne prepara; la decisión es de una persona.',
      }
    }
    const mot = String(st.mot || '')
    const nf = Object.assign(
      {
        ty: 'transaction_type',
        cus: 'Sura',
        key: '',
        desc: '',
        dst: '',
        sign: 'preserve',
        vig: '2026-09-22',
        scope: 'Todos los clientes del custodio',
        ev: '',
        mot: '',
      },
      (this.state && this.state.nf) || {},
    )
    const DST = {
      transaction_type: [
        'Aporte',
        'Retiro',
        'Dividendo',
        'Retención de dividendo',
        'Interés',
        'Comisión de custodia',
        'Ajuste de caja',
        'Transferencia saliente',
        'Transferencia entrante',
        'Compra',
        'Venta',
      ],
      asset: [
        'CFIRENTAPRIV-B · Fondo de inversión privado',
        'CFINRENTA · Fondo de inversión',
        'BTP0600330 · Bono Tesorería',
        'Activo nuevo (crear en Activos)',
      ],
      account: [
        'ACC-1031 · Cartera conservadora',
        'ACC-6050 · Cartera renta fija',
        'ACC-7615 · Cartera global',
        'Portafolio nuevo (crear en Carteras)',
      ],
    }
    const setNf = (o) => this.setState({ nf: Object.assign({}, nf, o) })
    const vv = (e) => (e && e.target ? e.target.value : e)
    const dst = nf.dst && DST[nf.ty].indexOf(nf.dst) >= 0 ? nf.dst : DST[nf.ty][0]
    const dup = R.find(
      (r) =>
        r.cus === nf.cus &&
        String(r.key).toLowerCase() === String(nf.key).trim().toLowerCase() &&
        (r.st === 'v' || r.st === 'p'),
    )
    const qx = nf.qRef ? Q.find((y) => y.id === nf.qRef) : null
    const qs = qx ? stOf(qx) : '',
      qm = qx ? makerOf(qx) : '',
      qMine = qm === ME,
      qWaits = qs === 'prop' || qs === 'alta',
      qDone = qs === 'apr' || qs === 'rej' || qs === 'cli'
    const qRo = !!qx && (qWaits || qDone)
    const qSetDec = (v, by) => {
      const o = setDec(qx.id, v, by)
      return o
    }
    const qMot = String((this.state && this.state.qMot) || '')
    let qActs = []
    if (qx) {
      const closeNw = () => this.setState({ nwOpen: false, nf: null })
      if (qDone) qActs = [{ lbl: 'Cerrar', cls: 'btn-secondary', off: false, tip: '', go: closeNw }]
      else if (qWaits) {
        qActs = [
          {
            lbl: qx.isAsset ? 'Aprobar alta' : 'Aprobar',
            cls: 'btn-accent',
            off: !canApprove || qMine,
            tip: qMine
              ? 'Quien propone no aprueba: la decide otra persona'
              : !canApprove
                ? 'La aprueba el Head del BPO'
                : '',
            go: () => {
              const o = qSetDec('apr')
              o.dec[qx.id + ':by'] = ME
              this.setState(
                Object.assign(o, {
                  nwOpen: false,
                  nf: null,
                  note: {
                    t: '«' + qx.key + '» aprobada por ' + ME + '.',
                    d:
                      'Se reprocesa el lote: ' +
                      qx.regs +
                      (qx.regs === 1 ? ' registro pasa' : ' registros pasan') +
                      ' a resueltos citando la regla nueva. Dato de ejemplo.',
                  },
                }),
              )
            },
          },
          {
            lbl: 'Rechazar con motivo',
            cls: 'btn-secondary',
            off: !canApprove || qMine,
            tip: qMine ? 'Quien propone no decide' : '',
            go: () => this.setState({ qRej: true }),
          },
          {
            lbl: 'No sé · preguntar al cliente',
            cls: 'btn-ghost',
            off: false,
            tip: '',
            go: () => this.setState(Object.assign(qSetDec('cli'), { nwOpen: false, nf: null })),
          },
        ]
      } else {
        qActs = [
          {
            lbl: qx.isAsset
              ? 'Proponer alta con datos mínimos'
              : qx.isAcc
                ? 'Proponer alta de portafolio'
                : qs === 'amb'
                  ? 'Proponer la regla que queda'
                  : 'Proponer para aprobación',
            cls: 'btn-accent',
            off: !String(nf.ev).trim(),
            tip: '',
            go: () =>
              this.setState(
                Object.assign(qSetDec(qx.isAsset || qx.isAcc ? 'alta' : 'prop', ME), {
                  nwOpen: false,
                  nf: null,
                  note: {
                    t: '«' + qx.key + '» propuesta.',
                    d: 'Queda en la cola como «Propuesta» y no se aplica hasta que otra persona la apruebe. Cambia a «Head del BPO · aprueba» arriba para revisarla.',
                  },
                }),
              ),
          },
          {
            lbl: 'No sé · preguntar al cliente',
            cls: 'btn-ghost',
            off: false,
            tip: '',
            go: () => this.setState(Object.assign(qSetDec('cli'), { nwOpen: false, nf: null })),
          },
          { lbl: 'Mantener pendiente', cls: 'btn-ghost', off: false, tip: '', go: closeNw },
        ]
      }
    }
    const qWho = !qx
      ? ''
      : !canApprove
        ? 'Ves la pantalla como ' +
          ME +
          ': solo el Head del BPO aprueba o rechaza. Cambia «Ver como» a Head del BPO para decidirla.'
        : qMine
          ? 'La propusiste tú: aunque seas Head, la aprueba otra persona (cuatro ojos).'
          : 'Puedes aprobarla: eres Head del BPO y no la propusiste tú (la propuso ' + qm + ').'
    const nw = {
      isQ: !!qx,
      who: qWaits ? qWho : '',
      hasWho: qWaits,
      notQ: !qx,
      ro: qRo,
      tag: qx ? 'Caso ' + qx.caso + ' · desde la cola' : 'Creación manual',
      chipL: qx ? ST[qs][0] : 'Queda por aprobar',
      chipC: qx ? ST[qs][1] : 'c-wait',
      sub: qx
        ? qWaits
          ? 'Propuso ' + qm + '. La decide otra persona (cuatro ojos); hasta entonces no se aplica.'
          : qDone
            ? 'Decisión registrada con quién, cuándo y por qué.'
            : 'varenne dejó una propuesta prearmada con los datos del archivo. Revísala, ajústala y propónla: la aprueba otra persona.'
        : 'La propones tú y la aprueba otra persona (cuatro ojos). Hasta aprobarla no se aplica a ningún registro.',
      q: qx
        ? {
            regs:
              qx.regs +
              (qx.regs === 1 ? ' registro' : ' registros') +
              ' en ' +
              qx.carts +
              (qx.carts === 1 ? ' cartola' : ' cartolas') +
              ' · ' +
              qx.feed,
            hasSug: !!qx.sug,
            sug: qx.sug
              ? 'Propuesta de varenne: ' +
                qx.sug.lbl +
                ' · certeza ' +
                qx.sug.band +
                ' · ' +
                qx.sug.model
              : '',
            expl: qx.sug ? qx.sug.expl : qx.cands || '',
            hasM: !!qx.matches,
            matches: (qx.matches || []).map((y) => ({ t: y[0], at: y[1] })),
            mTit:
              qs === 'amb'
                ? 'Dos reglas vigentes para la misma llave · los registros quedan bloqueados'
                : '',
            rows: qx.rows.map((y) => ({ f: y[0], acc: y[1] + ' · ' + y[2], amt: y[3], src: y[4] })),
            imp: qx.impNote,
            isAlta: !!(qx.isAsset || qx.isAcc),
            altaTxt: qx.isAsset
              ? 'El activo no existe en el maestro: al aprobarse se crea con datos mínimos y se completa en Activos.'
              : 'El root no tiene portafolio: al aprobarse se crea el portafolio y se asocia el root.',
          }
        : { rows: [], matches: [] },
      qActs,
      qRej: !!(this.state && this.state.qRej),
      qMot,
      setQMot: (e) => this.setState({ qMot: vv(e) }),
      qRejOff: qMot.trim().length < 10,
      qRejGo: () => {
        if (qMot.trim().length < 10) return
        const o = qSetDec('rej')
        o.dec[qx.id + ':mot'] = qMot.trim()
        this.setState(Object.assign(o, { nwOpen: false, nf: null, qRej: false, qMot: '' }))
      },
      open: !!(this.state && this.state.nwOpen),
      openF: () => this.setState({ nwOpen: true, nf: null }),
      close: () => this.setState({ nwOpen: false, nf: null }),
      f: nf,
      fromCase: !!nf.caseRef,
      caseRef: nf.caseRef || '',
      types: [
        ['transaction_type', 'Tipo de movimiento'],
        ['asset', 'Activo'],
        ['account', 'Cuenta o portafolio'],
      ].map((t) => ({
        l: t[1],
        on: String(nf.ty === t[0]),
        pick: () => setNf({ ty: t[0], dst: '' }),
      })),
      cusOpts: ['Sura', 'DVA', 'Ameris', 'BTG Pactual', 'MBI'].map((c) => ({
        v: c,
        sel: nf.cus === c,
      })),
      setCus: (e) => setNf({ cus: vv(e) }),
      keyL:
        nf.ty === 'transaction_type'
          ? 'Código del custodio'
          : nf.ty === 'asset'
            ? 'Nemotécnico o código del custodio'
            : 'Cuenta o root del custodio',
      keyPh:
        nf.ty === 'transaction_type'
          ? 'Ej.: X29'
          : nf.ty === 'asset'
            ? 'Ej.: CFIRENTAPRIV-B'
            : 'Ej.: 77001122%:90:EUR',
      setKey: (e) => setNf({ key: vv(e) }),
      setDesc: (e) => setNf({ desc: vv(e) }),
      setVig: (e) => setNf({ vig: vv(e) }),
      setEv: (e) => setNf({ ev: vv(e) }),
      setMot: (e) => setNf({ mot: vv(e) }),
      dstL:
        nf.ty === 'transaction_type'
          ? 'Se registra en varenne como'
          : nf.ty === 'asset'
            ? 'Activo del maestro'
            : 'Portafolio de varenne',
      dstOpts: DST[nf.ty].map((d) => ({ v: d, sel: d === dst })),
      setDst: (e) => setNf({ dst: vv(e) }),
      isTx: nf.ty === 'transaction_type',
      signOpts: Object.keys(SIGN).map((s) => ({ v: s, l: SIGN[s], sel: nf.sign === s })),
      setSign: (e) => setNf({ sign: vv(e) }),
      scopeOpts: [
        'Todos los clientes del custodio',
        'Solo Patrimonial Lima',
        'Solo Gestión Austral',
        'Solo Capital Regata MFO',
      ].map((s) => ({ v: s, sel: nf.scope === s })),
      setScope: (e) => setNf({ scope: vv(e) }),
      sentence: !String(nf.key).trim()
        ? 'Completa el código del custodio.'
        : nf.ty === 'transaction_type'
          ? sentence(nf.key.trim(), nf.cus, {
              canon: dst,
              dom: 'money',
              sign: nf.sign,
              instr: false,
              cash: true,
              fee: /Comisi/.test(dst) ? 'Custodia' : 'No aplica',
              price: false,
            })
          : 'Un «' + nf.key.trim() + '» de ' + nf.cus + ' se traduce a ' + dst + '.',
      check: dup
        ? 'Ya existe una regla ' +
          (dup.st === 'p' ? 'por aprobar' : 'vigente') +
          ' con esta llave (' +
          dup.id +
          '): corrige esa en vez de crear otra.'
        : 'Sin conflicto con reglas vigentes. ' +
          (/crear en/.test(dst)
            ? 'Primero crea el destino; la equivalencia queda esperando que exista.'
            : ''),
      off: !String(nf.key).trim() || !String(nf.ev).trim() || !!dup,
      foot: qx
        ? qWaits
          ? canApprove && !qMine
            ? 'Revisa la evidencia antes de decidir.'
            : 'Aprobar y rechazar están desactivados: mira «Quién decide».'
          : qDone
            ? ''
            : 'Al proponer queda «Propuesta» en la cola; no se aplica hasta que otra persona la apruebe.'
        : !String(nf.ev).trim()
          ? 'La evidencia es obligatoria.'
          : 'Al proponer, queda en «Por aprobar» y no se aplica hasta que otra persona la apruebe.',
      submit: () => {
        if (!String(nf.key).trim() || !String(nf.ev).trim() || dup) return
        const id = 'R-M' + String(MAN.length + 1).padStart(2, '0')
        const m = {
          id: id,
          ty: nf.ty,
          cus: nf.cus,
          key: nf.key.trim(),
          desc: nf.desc,
          dst: dst,
          sign: nf.sign,
          vig: nf.vig,
          scope: nf.scope,
          ev: nf.ev,
          mot: nf.mot,
          st: 'p',
          maker: ME,
          hist: [
            [
              ME +
                ' creó la equivalencia a mano' +
                (nf.caseRef ? ' desde el caso ' + nf.caseRef : '') +
                ' · evidencia: ' +
                nf.ev,
              nowT,
            ],
            ['Queda por aprobar por otra persona (cuatro ojos)', nowT],
          ],
        }
        saveMan([m].concat(MAN))
        this.setState({
          nwOpen: false,
          nf: null,
          tab: 'apr',
          note: {
            t: id + ' propuesta.',
            d: 'Quedó en «Por aprobar». Cambia a «Head del BPO · aprueba» arriba para revisarla como la otra persona.',
          },
        })
      },
    }
    return {
      nw,
      roles: [
        ['asis', 'Analista 03 · propone'],
        ['head', 'Head del BPO · aprueba'],
      ].map((r) => ({
        lbl: r[1],
        on: st.role === r[0],
        pick: () => this.setState({ role: r[0] }),
      })),
      sum: unresolved.length
        ? unresolved.length +
          (unresolved.length === 1
            ? ' texto de los archivos de hoy no tiene equivalencia aprobada'
            : ' textos de los archivos de hoy no tienen equivalencia aprobada') +
          ' y bloquean ' +
          affected +
          ' registros.'
        : 'Todos los textos de los archivos de hoy tienen equivalencia aprobada.',
      sumSub:
        'Los registros afectados no se publican hasta que una persona apruebe la regla y otra distinta la haya propuesto. Ningún modelo escribe una regla (regla 16).',
      tiles,
      ab,
      tabs,
      tCola: st.tab === 'cola',
      tRepo: st.tab === 'repo' || st.tab === 'apr',
      tExcl: st.tab === 'excl',
      cola,
      colaNone: cola.length === 0,
      repo,
      repoNone: repo.length === 0,
      excl,
      q: st.q,
      fCus: st.fCus,
      fTipo: st.fTipo,
      hasF: !!st.q || st.fCus !== 'all' || st.fTipo !== 'all',
      setQ: (e) => this.setState({ q: val(e) }),
      setCus: (e) => this.setState({ fCus: val(e) }),
      setTipo: (e) => this.setState({ fTipo: val(e) }),
      clearF: () => this.setState({ q: '', fCus: 'all', fTipo: 'all' }),
      note: st.note ? { has: true, t: st.note.t, d: st.note.d } : { has: false, t: '', d: '' },
      open: st.open,
      d,
      rejOpen: st.rej,
      rejOff: mot.trim().length < 10,
      setMot: (e) => this.setState({ mot: val(e) }),
      cancelRej: () => this.setState({ rej: false, mot: '' }),
      doReject: () => {
        if (mot.trim().length < 10) return
        const o = setDec(st.sel, 'rej')
        o.dec[st.sel + ':mot'] = mot.trim()
        this.setState(Object.assign(o, { rej: false, mot: '' }))
      },
      full: st.full,
      notFull: !st.full,
      drCls: st.full ? 'full' : '',
      fullLbl: st.full ? 'Reducir a panel' : 'Abrir a pantalla completa',
      toggleFull: () => this.setState({ full: !st.full }),
      close: () => this.setState({ open: false, full: false, rej: false }),
    }
  }
}

export default Component
