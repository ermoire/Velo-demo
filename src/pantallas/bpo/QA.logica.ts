// @ts-nocheck
// Origen: QA.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  renderVals() {
    const st = Object.assign(
      {
        tab: 'pre',
        sf: 'open',
        ctl: null,
        open: false,
        sel: null,
        full: false,
        jus: false,
        mot: '',
        dec: {},
        note: null,
      },
      this.state || {},
    )
    const set = (o) => this.setState(o)
    const val = (e) => (e && e.target ? e.target.value : e)
    const C = {
      pre: [
        {
          id: 'QA-P01',
          name: 'Variación diaria fuera de banda',
          rule: 'acción ±5 % · renta fija ±1 % · fondo ±2 % · money market ±0,5 %',
          th: 'según tipo de activo',
          ran: 412,
        },
        {
          id: 'QA-P02',
          name: 'Precio sin actualizar',
          rule: 'más de 3 días hábiles con el mismo precio',
          th: '3 días hábiles',
          ran: 412,
        },
        {
          id: 'QA-P03',
          name: 'Diferencia con fuente secundaria',
          rule: 'precio principal vs. segunda fuente',
          th: '±0,5 %',
          ran: 268,
        },
        {
          id: 'QA-P04',
          name: 'Posición abierta sin precio',
          rule: 'activo con saldo y sin precio del día',
          th: 'ninguna',
          ran: 412,
        },
        {
          id: 'QA-P05',
          name: 'Precio cero o negativo',
          rule: 'nunca se publica',
          th: '> 0',
          ran: 412,
        },
      ],
      ren: [
        {
          id: 'QA-R01',
          name: 'Brecha diaria con la referencia',
          rule: '|TWR del día − referencia| sobre el umbral del perfil',
          th: 'conservador 0,5 · moderado 1,0 · agresivo 2,0 pts',
          ran: 36,
        },
        {
          id: 'QA-R02',
          name: 'Salto de valor sin movimiento',
          rule: 'el valor cambia más que el mercado y ningún movimiento lo explica',
          th: '±1,5 %',
          ran: 36,
        },
        {
          id: 'QA-R03',
          name: 'Retorno mensual extremo',
          rule: 'mes en curso fuera de 3 desviaciones de su historia',
          th: '3 σ',
          ran: 36,
        },
        {
          id: 'QA-R04',
          name: 'TWR vs. MWR incoherentes',
          rule: 'con flujos pequeños ambas deben ser parecidas',
          th: '±0,8 pts',
          ran: 36,
        },
        {
          id: 'QA-R05',
          name: 'Día sin valorización',
          rule: 'hueco en la serie diaria',
          th: '0 días',
          ran: 36,
        },
      ],
      pos: [
        {
          id: 'QA-S01',
          name: 'Cantidad distinta al custodio',
          rule: 'posición de varenne vs. cartola del custodio',
          th: '0 unidades · 1 peso en caja',
          ran: 1284,
        },
        {
          id: 'QA-S02',
          name: 'Rollforward no cuadra',
          rule: 'inicial + movimientos ≠ final',
          th: '0 unidades',
          ran: 1284,
        },
        {
          id: 'QA-S03',
          name: 'Posición negativa',
          rule: 'solo se permite en caja con sobregiro autorizado',
          th: '≥ 0',
          ran: 1284,
        },
        {
          id: 'QA-S04',
          name: 'Activo sin clasificación',
          rule: 'sin clase, moneda o emisor en el maestro',
          th: 'ninguno',
          ran: 1284,
        },
        {
          id: 'QA-S05',
          name: 'Concentración sobre el límite',
          rule: 'un emisor sobre el límite de la política del cliente',
          th: 'según política',
          ran: 36,
        },
      ],
    }
    const X = {
      pre: [
        {
          id: 'p1',
          ctl: 'QA-P01',
          a: 'CFINRENTA',
          aS: 'fondo de inversión · CLP',
          b: 'Bolsa de Santiago',
          bS: 'cierre 21-09',
          c: '1.412,30',
          d: '1.318,55',
          e: '+7,1 %',
          base: 'open',
          carts: [
            ['ACC-1031', 'Patrimonial Lima'],
            ['ACC-2210', 'Patrimonial Lima'],
          ],
          why: 'El fondo repartió y luego reinvirtió un dividendo el 20-09: la cuota sube por la reinversión. Revisa el hecho esencial antes de aceptar.',
        },
        {
          id: 'p2',
          ctl: 'QA-P03',
          a: 'BTP0600330',
          aS: 'bono Tesorería · UF',
          b: 'RiskAmerica',
          bS: 'vs. Bloomberg',
          c: '101,84',
          d: '101,21',
          e: '0,62 %',
          base: 'open',
          carts: [['ACC-6050', 'Gestión Austral']],
          why: 'Bloomberg cerró con una tasa de un día anterior; la diferencia desaparece si se usa la tasa del 21-09.',
        },
        {
          id: 'p3',
          ctl: 'QA-P02',
          a: 'FIP Seattle',
          aS: 'fondo privado · USD',
          b: 'Administradora',
          bS: 'último 15-09',
          c: '1.084,20',
          d: '1.084,20',
          e: '5 días',
          base: 'open',
          carts: [['ACC-7615', 'Capital Regata MFO']],
          why: 'La administradora publica valor cuota semanal. Si el contrato lo permite, se acepta con justificación hasta el próximo valor.',
        },
        {
          id: 'p4',
          ctl: 'QA-P04',
          a: 'CFIRENTAPRIV-B',
          aS: 'fondo privado · CLP',
          b: 'sin fuente',
          bS: 'activo nuevo',
          c: '—',
          d: '—',
          e: 'sin precio',
          base: 'open',
          carts: [['ACC-1031', 'Patrimonial Lima']],
          why: 'El activo se dio de alta hoy y aún no tiene fuente asignada. Se pide el valor cuota a la administradora.',
        },
        {
          id: 'p5',
          ctl: 'QA-P01',
          a: 'SQM-B',
          aS: 'acción · CLP',
          b: 'Bolsa de Santiago',
          bS: 'cierre 21-09',
          c: '38.920',
          d: '41.150',
          e: '−5,4 %',
          base: 'jus',
          by: 'Analista 05',
          carts: [['ACC-1863', 'Advisors del Sur']],
          why: 'Caída de mercado confirmada en dos fuentes.',
        },
        {
          id: 'p6',
          ctl: 'QA-P03',
          a: 'USD/CLP',
          aS: 'tipo de cambio',
          b: 'Banco Central',
          bS: 'vs. Bloomberg',
          c: '934,18',
          d: '936,02',
          e: '0,20 %',
          base: 'ok',
          carts: [['36 cartolas', 'todas las de hoy']],
          why: 'Dentro del umbral tras usar el dólar observado.',
        },
      ],
      ren: [
        {
          id: 'r1',
          ctl: 'QA-R02',
          a: 'Cartera conservadora',
          aS: 'ACC-1031 · Patrimonial Lima',
          b: 'Conservador',
          bS: 'referencia 70/30',
          c: '+1,84 %',
          d: '+0,12 %',
          e: '+1,72 pts',
          base: 'open',
          carts: [['ACC-1031', 'Patrimonial Lima']],
          why: 'El aporte X29 de 5.000 CLP aún no tiene equivalencia: entró como valor y no como flujo, por eso sube la rentabilidad. Se corrige al aprobar la equivalencia.',
        },
        {
          id: 'r2',
          ctl: 'QA-R01',
          a: 'Cartera global',
          aS: 'ACC-7615 · Capital Regata MFO',
          b: 'Agresivo',
          bS: 'MSCI ACWI en CLP',
          c: '−2,41 %',
          d: '−0,18 %',
          e: '−2,23 pts',
          base: 'open',
          carts: [['ACC-7615', 'Capital Regata MFO']],
          why: 'Precio de FIP Seattle desfasado y diferencia de −219,45 EUR en caja sin causa. Revisar ambos antes de aceptar.',
        },
        {
          id: 'r3',
          ctl: 'QA-R04',
          a: 'Cartera renta fija',
          aS: 'ACC-6050 · Gestión Austral',
          b: 'Conservador',
          bS: 'referencia RF local',
          c: '+0,41 %',
          d: '+1,36 %',
          e: '0,95 pts',
          base: 'open',
          carts: [['ACC-6050', 'Gestión Austral']],
          why: 'El cargo X29 de −1.200 CLP está registrado con fecha valor 23-09; el MWR lo toma antes que el TWR.',
        },
        {
          id: 'r4',
          ctl: 'QA-R05',
          a: 'Cartera balanceada',
          aS: 'ACC-1863 · Advisors del Sur',
          b: 'Moderado',
          bS: 'referencia 50/50',
          c: '—',
          d: '—',
          e: '3 días',
          base: 'open',
          carts: [['ACC-1863', 'vie 18, sáb 19 y dom 20 sep']],
          why: 'Faltan los saldos de DVA del fin de semana: sin ellos no hay valorización de esos días.',
        },
        {
          id: 'r5',
          ctl: 'QA-R03',
          a: 'Fondo mixto',
          aS: 'ACC-8012 · AGF Cordillera',
          b: 'Moderado',
          bS: 'referencia 50/50',
          c: '+4,10 %',
          d: '+0,95 %',
          e: '3,4 σ',
          base: 'jus',
          by: 'Head del BPO',
          carts: [['ACC-8012', 'AGF Cordillera']],
          why: 'Venta de un inmueble del fondo registrada en el mes; el retorno es real.',
        },
      ],
      pos: [
        {
          id: 's1',
          ctl: 'QA-S01',
          a: 'Caja CLP',
          aS: 'ACC-1863 · Advisors del Sur',
          b: 'DVA',
          bS: 'saldos 22-09',
          c: '1.204.330',
          d: '1.202.330',
          e: '+2.000',
          base: 'open',
          carts: [['ACC-1863', 'Advisors del Sur']],
          why: 'Faltan −2.000 CLP: corresponde al cargo de comisión que DVA informará en el archivo de saldos pendiente.',
        },
        {
          id: 's2',
          ctl: 'QA-S02',
          a: 'CFIRENTAPRIV-B',
          aS: 'ACC-1031 · Patrimonial Lima',
          b: 'Sura',
          bS: 'posiciones 22-09',
          c: '1.250',
          d: '1.250',
          e: '1.250 sin origen',
          base: 'open',
          carts: [['ACC-1031', 'Patrimonial Lima']],
          why: 'La compra existe en el custodio, pero el activo no estaba en el maestro: al aprobar el alta, el rollforward cuadra.',
        },
        {
          id: 's3',
          ctl: 'QA-S03',
          a: 'Caja EUR',
          aS: '77001122%:90:EUR · Gestión Austral',
          b: 'Sura',
          bS: 'saldos 22-09',
          c: '−3.400,00',
          d: '+3.400,00',
          e: 'signo invertido',
          base: 'open',
          carts: [['77001122%:90:EUR', 'Gestión Austral']],
          why: 'El root no tiene portafolio y el abono se leyó con la política de signo por defecto.',
        },
        {
          id: 's4',
          ctl: 'QA-S04',
          a: 'FIP Seattle',
          aS: 'ACC-7615 · Capital Regata MFO',
          b: 'Ameris',
          bS: 'posiciones 22-09',
          c: '420',
          d: '420',
          e: 'sin emisor',
          base: 'open',
          carts: [['ACC-7615', 'Capital Regata MFO']],
          why: 'Falta el emisor en el maestro: la exposición por emisor no se puede calcular.',
        },
        {
          id: 's5',
          ctl: 'QA-S05',
          a: 'Banco de Chile',
          aS: 'ACC-2210 · Patrimonial Lima',
          b: 'Sura',
          bS: 'política 25 %',
          c: '27,3 %',
          d: '25,0 %',
          e: '+2,3 pts',
          base: 'jus',
          by: 'Analista 03',
          carts: [['ACC-2210', 'Patrimonial Lima']],
          why: 'El cliente autorizó el exceso por escrito hasta el 30-09.',
        },
        {
          id: 's6',
          ctl: 'QA-S01',
          a: 'COPEC',
          aS: 'ACC-6050 · Gestión Austral',
          b: 'Sura',
          bS: 'posiciones 22-09',
          c: '3.200',
          d: '3.200',
          e: '0',
          base: 'ok',
          carts: [['ACC-6050', 'Gestión Austral']],
          why: 'Cuadra tras procesar la compra del 21-09.',
        },
      ],
    }
    const H = {
      pre: [
        ['Instrumento', ''],
        ['Fuente', ''],
        ['Precio hoy', 'n'],
        ['Precio anterior', 'n'],
        ['Variación', 'n'],
        ['Control', ''],
        ['Estado', ''],
        ['Cartolas', 'n'],
      ],
      ren: [
        ['Cartera', ''],
        ['Perfil y referencia', ''],
        ['TWR del día', 'n'],
        ['Referencia', 'n'],
        ['Brecha', 'n'],
        ['Control', ''],
        ['Estado', ''],
        ['Cartolas', 'n'],
      ],
      pos: [
        ['Activo y cartera', ''],
        ['Custodio', ''],
        ['varenne', 'n'],
        ['Custodio', 'n'],
        ['Diferencia', 'n'],
        ['Control', ''],
        ['Estado', ''],
        ['Cartolas', 'n'],
      ],
    }
    const NAME = { pre: 'precios', ren: 'rentabilidades', pos: 'posiciones' }
    const LEAD = {
      pre: 'Se ejecutan sobre todos los precios que valorizan posiciones de hoy, antes de calcular rentabilidades.',
      ren: 'Se ejecutan sobre la serie diaria de cada cartera, después de valorizar y antes de liberar la cartola.',
      pos: 'Se ejecutan sobre cada posición después de conciliar con el custodio y antes de valorizar.',
    }
    const SS = {
      open: ['Abierta', 'c-err', 'retiene la cartola'],
      jus: ['Aceptada con justificación', 'c-wait', ''],
      fix: ['Corregida', 'c-ok', 'se recalcula'],
      esc: ['Escalada', 'c-resp', 'al Head del BPO'],
      ok: ['Resuelta', 'c-ok', 'dentro del umbral'],
    }
    let lsFix = {}
    try {
      lsFix = JSON.parse(localStorage.getItem('vk-qa-fix') || '{}')
    } catch (e) {}
    const dec = Object.assign({}, lsFix, st.dec || {})
    const stOf = (x) => (dec[x.id] && dec[x.id].s) || x.base
    const byOf = (x) => (dec[x.id] && dec[x.id].by) || x.by || ''
    const cmap = {}
    Object.keys(C).forEach((k) =>
      C[k].forEach((c) => {
        cmap[c.id] = c
      }),
    )
    const openN = (k) => X[k].filter((x) => ['open', 'esc'].indexOf(stOf(x)) >= 0).length
    const tab = st.tab,
      all = X[tab]
    const grp = { open: ['open', 'esc'], jus: ['jus'], done: ['fix', 'ok'], all: null }
    const inCtl = all.filter((x) => !st.ctl || x.ctl === st.ctl)
    const rows = inCtl
      .filter((x) => !grp[st.sf] || grp[st.sf].indexOf(stOf(x)) >= 0)
      .map((x) => {
        const s = stOf(x),
          S = SS[s]
        return Object.assign({}, x, {
          ctlN: cmap[x.ctl].name,
          stLbl: S[0],
          stCls: S[1],
          stSub: s === 'jus' ? 'por ' + byOf(x) : S[2],
          imp: String(x.carts.length),
          eCls: s === 'ok' || s === 'fix' ? '' : 'neg',
          selCls: st.open && st.sel === x.id ? 'sel' : '',
          open: () => set({ open: true, sel: x.id, jus: false, mot: '' }),
        })
      })
    const ctls = C[tab].map((c) => {
      const ex = all.filter((x) => x.ctl === c.id)
      const op = ex.filter((x) => ['open', 'esc'].indexOf(stOf(x)) >= 0).length
      return Object.assign({}, c, {
        n:
          c.ran +
          ' revisados · ' +
          (op
            ? op + (op === 1 ? ' excepción abierta' : ' excepciones abiertas')
            : 'sin excepciones abiertas'),
        stLbl: op ? 'Con excepciones' : 'OK',
        stCls: op ? 'c-err' : 'c-ok',
        on: String(st.ctl === c.id),
        pick: () => set({ ctl: st.ctl === c.id ? null : c.id }),
      })
    })
    const retained = {}
    all
      .filter((x) => ['open', 'esc'].indexOf(stOf(x)) >= 0)
      .forEach((x) =>
        x.carts.forEach((c) => {
          retained[c[0]] = 1
        }),
      )
    const nRet = Object.keys(retained).length,
      nOpen = openN(tab),
      nJus = all.filter((x) => stOf(x) === 'jus').length
    const ran = C[tab].reduce((a, c) => a + c.ran, 0)
    const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    const tiles = [
      {
        k: 'Controles ejecutados',
        v: fmt(ran),
        s: C[tab].length + ' controles · corrida 08:55',
        sq: 'none',
      },
      {
        k: 'Excepciones abiertas',
        v: String(nOpen),
        s: nOpen ? 'retienen la liberación' : 'nada retiene la liberación',
        sq: nOpen ? 'err' : 'ok',
      },
      {
        k: 'Aceptadas con justificación',
        v: String(nJus),
        s: 'quedan en la cartola y se auditan',
        sq: nJus ? 'wait' : 'none',
      },
      { k: 'Cartolas retenidas', v: String(nRet), s: 'de 36 de hoy', sq: nRet ? 'err' : 'ok' },
    ]
    const totOpen = openN('pre') + openN('ren') + openN('pos')
    const tabs = [
      ['pre', 'QA de precios'],
      ['ren', 'QA de rentabilidades'],
      ['pos', 'QA de posiciones'],
    ].map((t) => ({
      lbl: t[1],
      n: String(openN(t[0])),
      on: tab === t[0],
      pick: () => set({ tab: t[0], ctl: null, open: false }),
    }))
    const sts = [
      ['open', 'Abiertas'],
      ['jus', 'Justificadas'],
      ['done', 'Resueltas'],
      ['all', 'Todas'],
    ].map((f) => ({
      lbl: f[1],
      n: String(inCtl.filter((x) => !grp[f[0]] || grp[f[0]].indexOf(stOf(x)) >= 0).length),
      on: String(st.sf === f[0]),
      pick: () => set({ sf: f[0] }),
    }))

    const x = all.find((y) => y.id === st.sel) || all[0]
    const s = stOf(x),
      S = SS[s],
      c = cmap[x.ctl],
      H0 = H[tab]
    const decide = (v, extra) => {
      const d2 = Object.assign({}, dec, {
        [x.id]: Object.assign({ s: v, by: 'Analista 03' }, extra || {}),
      })
      return d2
    }
    const hist = [
      { t: 'Corrida 2026-09-22-A ejecutó ' + c.id + ' · ' + c.name.toLowerCase(), at: '08:55' },
      { t: 'varenne propuso causa probable', at: '08:56' },
    ]
    if (x.base === 'jus') hist.push({ t: 'Aceptada con justificación por ' + x.by, at: '09:12' })
    if (dec[x.id])
      hist.push({
        t:
          dec[x.id].t ||
          {
            jus: 'Aceptada con justificación por Analista 03: «' + (dec[x.id].mot || '') + '»',
            fix: 'Marcada para corregir y recalcular por Analista 03',
            esc: 'Escalada al Head del BPO por Analista 03',
            open: 'Reabierta por Analista 03',
          }[dec[x.id].s],
        at: '09:41',
      })
    const PNEMO = {
      p1: 'CFINRENTA',
      p2: 'BTP0600330',
      p3: 'FIP-SEATTLE',
      p4: 'CFIRENTAPRIV-B',
      p5: 'SQM-B',
    }
    const acts = []
    if (s === 'open' || s === 'esc') {
      acts.push({
        lbl: 'Corregir y recalcular',
        cls: 'btn-accent',
        off: false,
        go: () =>
          set({
            dec: decide('fix'),
            note: {
              t: x.a + ': corrección enviada.',
              d:
                'Se recalcula ' +
                (tab === 'pre'
                  ? 'la valorización y las rentabilidades'
                  : tab === 'pos'
                    ? 'la valorización'
                    : 'la serie') +
                ' de las cartolas afectadas y el control se vuelve a ejecutar.',
            },
            open: false,
          }),
      })
      acts.push({
        lbl: 'Aceptar con justificación',
        cls: 'btn-secondary',
        off: false,
        go: () => set({ jus: true }),
      })
      if (tab === 'pre' && PNEMO[x.id])
        acts.push({
          lbl: 'Ajustar precio en Precios',
          cls: 'btn-secondary',
          off: false,
          go: () => {
            try {
              localStorage.setItem(
                'vk-pr-goto',
                JSON.stringify({
                  nemo: PNEMO[x.id],
                  day: '2026-09-21',
                  id: x.id,
                  ctl: c.id,
                  ctlName: c.name.toLowerCase(),
                  res: 'fuera del umbral (' + x.e + ')',
                  run: '2026-09-22-A',
                  obs:
                    x.b +
                    ' ' +
                    x.bS +
                    ' · ' +
                    (x.c === '—' ? 'sin precio' : x.c + ' vs. ' + x.d) +
                    ' · ' +
                    x.e,
                  nv: x.ctl === 'QA-P03' ? x.d : '',
                }),
              )
            } catch (e) {}
            window.location.href = '/bpo/precios'
          },
        })
      if (s !== 'esc')
        acts.push({
          lbl: 'Escalar',
          cls: 'btn-ghost',
          off: false,
          go: () => set({ dec: decide('esc') }),
        })
    } else {
      acts.push({
        lbl: 'Reabrir',
        cls: 'btn-secondary',
        off: false,
        go: () => set({ dec: decide('open') }),
      })
      acts.push({ lbl: 'Cerrar', cls: 'btn-ghost', off: false, go: () => set({ open: false }) })
    }
    const d = {
      tag: c.id + ' · QA de ' + NAME[tab],
      stLbl: S[0],
      stCls: S[1],
      ctl: c.id + ' · ' + c.name,
      title:
        tab === 'pre'
          ? x.a + ': ' + c.name.toLowerCase() + ' (' + x.e + ').'
          : tab === 'ren'
            ? x.a + ' de ' + x.aS.split(' · ')[1] + ': ' + c.name.toLowerCase() + ' (' + x.e + ').'
            : x.a + ' en ' + x.aS.split(' · ')[0] + ': ' + c.name.toLowerCase() + ' (' + x.e + ').',
      meta: x.aS + ' · ' + x.b + ' · ' + x.bS + ' · corrida 2026-09-22-A',
      kv: [
        [H0[0][0], x.a],
        [H0[1][0], x.b + ' · ' + x.bS],
        [H0[2][0], x.c],
        [H0[3][0], x.d],
        [H0[4][0], x.e],
      ].map((k) => ({ k: k[0], v: k[1] })),
      rule: c.rule,
      th: c.th,
      res: s === 'ok' || s === 'fix' ? 'dentro del umbral' : 'fuera del umbral',
      why: x.why,
      carts: x.carts.map((k) => ({ k: k[0], v: k[1] })),
      hist,
      acts,
      foot:
        s === 'open'
          ? 'Mientras siga abierta, la cartola no se libera.'
          : 'La decisión queda registrada con quién, cuándo y por qué.',
    }
    const mot = String(st.mot || '')
    return {
      sum: totOpen
        ? totOpen + ' excepciones de QA retienen cartolas de hoy.'
        : 'Ninguna excepción de QA retiene cartolas de hoy.',
      sumSub:
        'Precios ' +
        openN('pre') +
        ' · rentabilidades ' +
        openN('ren') +
        ' · posiciones ' +
        openN('pos') +
        '. Se corrige o se acepta con justificación; nada se libera con una excepción abierta.',
      tabs,
      tiles,
      tabName: NAME[tab],
      ctlLead: LEAD[tab] + ' Clic en un control filtra las excepciones.',
      ctls,
      exLead: st.ctl
        ? 'Solo ' + st.ctl + ' · ' + cmap[st.ctl].name.toLowerCase()
        : 'Ordenadas por estado; clic en una fila abre el detalle.',
      sts,
      hasCtl: !!st.ctl,
      clearCtl: () => set({ ctl: null }),
      heads: H0.map((h) => ({ t: h[0], c: h[1] })),
      cols: 'minmax(0,1.5fr) minmax(0,1.1fr) 120px 120px 130px minmax(0,1.3fr) 190px 80px',
      rows,
      none: rows.length === 0,
      note: st.note ? { has: true, t: st.note.t, d: st.note.d } : { has: false, t: '', d: '' },
      noteOff: () => set({ note: null }),
      open: st.open,
      d,
      jusOpen: st.jus,
      jusOff: mot.trim().length < 10,
      setMot: (e) => set({ mot: val(e) }),
      cancelJus: () => set({ jus: false, mot: '' }),
      doJus: () => {
        if (mot.trim().length < 10) return
        set({ dec: decide('jus', { mot: mot.trim() }), jus: false, mot: '' })
      },
      full: st.full,
      notFull: !st.full,
      drCls: st.full ? 'full' : '',
      fullLbl: st.full ? 'Reducir a panel' : 'Abrir a pantalla completa',
      toggleFull: () => set({ full: !st.full }),
      close: () => set({ open: false, full: false, jus: false }),
    }
  }
}

export default Component
