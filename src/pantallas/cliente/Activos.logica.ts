// Estado y vistas de cliente/Activos. Fase 2: reemplaza el motor heredado (catálogo inventado, factores de ejemplo,
// ediciones simuladas) por lecturas de src/datos/vistas-activos.ts (Quillay Patrimonial). La pantalla no calcula.
// Las acciones (aplicar atributos, crear/eliminar atributo, pedir ticket, descargar factsheet, editar) no hacen nada:
// responden con el aviso «Prototipo: esta acción no hace nada». Abrir fichas, pestañas, filtros y selección sí funcionan.
import { useState, type ChangeEvent } from 'react'
import { avisarAccion } from '@/comp/Aviso'
import {
  ACTIVOS,
  ATRIBUTOS,
  BITACORA_ACTIVOS,
  FECHA_CORTE,
  ROTULO_ACTIVOS,
  fichaDe,
  mayoresInstrumentos,
  tiposActivo,
  type Activo,
  type DefAtributo,
} from '@/datos/vistas-activos'
import { fecha, numero } from '@/varenne/formato'

type Vista = 'def' | 'mkt' | 'attr' | 'hist'
type Filtro = 'all' | 'miss' | 'inact' | 'stale' | 'conc' | 'norating'
type TabFicha = 'res' | 'fs' | 'at' | 'doc'
type Alcance = 'bonos' | 'fm' | 'sel' | 'otro'
type TipoNuevo = 'lista' | 'texto' | 'si-no'

const plural = (n: number, uno: string, varios: string) => (n === 1 ? uno : varios)
const cuenta = (n: number, uno: string, varios: string) => `${numero(String(n))} ${plural(n, uno, varios)}`

const CLASES_FILA = (a: Activo) => (a.inactivo ? 'inact' : '')

export function useActivos() {
  const [vista, setVista] = useState<Vista>('def')
  const [filtro, setFiltro] = useState<Filtro>('all')
  const [tipo, setTipo] = useState<string>('all')
  const [pills, setPills] = useState(true)
  const [sel, setSel] = useState<string | null>(null)
  const [full, setFull] = useState(false)
  const [tabFicha, setTabFicha] = useState<TabFicha>('res')
  const [chk, setChk] = useState<Record<string, boolean>>({})
  const [curId, setCurId] = useState<string>(ATRIBUTOS[0]?.id ?? '')
  const [valor, setValor] = useState('')
  const [creando, setCreando] = useState(false)
  const [nNombre, setNNombre] = useState('')
  const [nTipo, setNTipo] = useState<TipoNuevo>('lista')
  const [nValores, setNValores] = useState('')
  const [tk, setTk] = useState(false)
  const [tkTitulo, setTkTitulo] = useState('')
  const [tkCuerpo, setTkCuerpo] = useState('')
  const [tkAlcance, setTkAlcance] = useState<Alcance>('bonos')
  const [tkPrio, setTkPrio] = useState<'Normal' | 'Urgente'>('Normal')
  const [tkErr, setTkErr] = useState(false)

  const todos = ACTIVOS
  const vigentes = todos.filter((a) => !a.inactivo)
  const nIncompletos = vigentes.filter((a) => a.incompleto).length
  const nInactivos = todos.length - vigentes.length
  const nFuera = vigentes.filter((a) => a.precioFuera).length
  const nRiesgoAlto = todos.filter((a) => a.riesgoAlto).length
  const mayores = mayoresInstrumentos()
  const idsMayores = new Set(mayores.map((m) => m.id))
  const esDef = vista === 'def'
  const esMkt = vista === 'mkt'
  const esAttr = vista === 'attr'
  const esHist = vista === 'hist'
  const cur: DefAtributo = ATRIBUTOS.find((a) => a.id === curId) ?? (ATRIBUTOS[0] as DefAtributo)

  const filtrados = todos.filter((a) => {
    if (esDef && tipo !== 'all' && a.clase !== tipo) return false
    if (esAttr) return true
    if (filtro === 'miss') return !a.inactivo && a.incompleto
    if (filtro === 'inact') return a.inactivo
    if (filtro === 'stale') return !a.inactivo && a.precioFuera
    if (filtro === 'conc') return idsMayores.has(a.id)
    if (filtro === 'norating') return a.riesgoAlto
    return true
  })

  const nChk = Object.values(chk).filter(Boolean).length
  const abrir = (id: string) => {
    setSel(id)
    setTabFicha('res')
    setFull(false)
    setTk(false)
  }
  const cerrar = () => {
    setSel(null)
    setTk(false)
    setFull(false)
  }

  const filas = filtrados.map((a) => ({
    id: a.id,
    name: a.nombre,
    ids: a.ids,
    tipo: a.tipoTxt,
    clsCcy: a.claseMoneda,
    issuer: a.emisor,
    nPort: a.nCarterasTxt,
    custs: a.custodios,
    pos: a.pos,
    posSub: a.posSub,
    src: a.fuente,
    freq: a.fuenteSub,
    pct: a.pct,
    pctW: a.pctAncho,
    barCls: a.incompleto ? 'miss' : '',
    pctSub: a.pctSub,
    est: a.inactivo ? 'Inactivo' : 'Activo',
    estCls: a.inactivo ? 'c-pend' : '',
    by: a.definidoPor,
    bySub: a.definidoSub,
    cls: CLASES_FILA(a),
    openStr: sel === a.id,
    open: () => abrir(a.id),
    rating: a.rating,
    agency: a.clasificadora,
    risk: a.riesgo,
    var12: a.varMes,
    v12Cls: a.varNeg ? 'neg' : '',
    vol: a.vol,
    w: a.peso,
    pchip: a.inactivo ? 'c-pend' : a.estadoPrecio.cls,
    pstate: a.estadoPrecio.txt,
    chkStr: !!chk[a.id],
    toggle: () => setChk((c) => ({ ...c, [a.id]: !c[a.id] })),
    curVal: a.atributos[cur.id] ?? 'Sin valor',
    curCls: a.atributos[cur.id] ? '' : 'miss',
    edited: a.editado,
    setOne: avisarAccion,
  }))

  const pickFiltro = (f: Filtro) => () => {
    setFiltro((x) => (x === f ? 'all' : f))
    setSel(null)
  }
  const lista: { k: Filtro; sq: string; t: string; s: string }[] = esDef
    ? [
        {
          k: 'all',
          sq: 'ok',
          t: `${numero(String(todos.length))} activos · ${cuenta(tiposActivo().length, 'clase', 'clases')}`,
          s: `${cuenta(vigentes.length, 'activo', 'activos')}${nInactivos ? ` · ${cuenta(nInactivos, 'inactivo', 'inactivos')}` : ''} · al ${FECHA_CORTE}`,
        },
        { k: 'miss', sq: 'resp', t: `${numero(String(nIncompletos))} con definición incompleta`, s: 'falta identidad, términos, flujos o publicación · salen como «Otros» en la cartola' },
        { k: 'inact', sq: 'pend', t: cuenta(nInactivos, 'inactivo', 'inactivos'), s: nInactivos ? 'sin posiciones al corte' : 'todos los activos tienen posiciones' },
        { k: 'stale', sq: 'stale', t: `${numero(String(nFuera))} con precio fuera de política`, s: 'desfasado, arrastrado, incoherente o sin testigo · detalle en Precios' },
      ]
    : [
        { k: 'all', sq: 'ok', t: `${numero(String(todos.length))} activos · ${cuenta(tiposActivo().length, 'clase', 'clases')}`, s: `precio y posición al ${FECHA_CORTE}` },
        {
          k: 'conc',
          sq: 'dif',
          t: mayores.length ? `Mayor concentración: ${mayores.map((m) => m.nombre).join(' · ')}` : 'Concentración repartida',
          s: mayores.length ? mayores.map((m) => `${m.peso} del patrimonio en ${m.moneda}`).join(' · ') : 'ningún instrumento destaca por peso',
        },
        {
          k: 'norating',
          sq: 'dif',
          t: `${numero(String(nRiesgoAlto))} con riesgo alto`,
          s: 'riesgo 6 o 7 de 7 · rating, riesgo y volatilidad de 3 años por activo',
        },
        { k: 'stale', sq: 'stale', t: `${numero(String(nFuera))} con precio fuera de política`, s: 'desfasado, arrastrado, incoherente o sin testigo · detalle en Precios' },
      ]
  const pillList = lista.map((p) => ({
    sq: p.sq,
    t: p.t,
    s: p.s,
    onStr: filtro === p.k,
    pick:
      p.k === 'all'
        ? () => {
            setFiltro('all')
            setTipo('all')
          }
        : pickFiltro(p.k),
  }))

  const types = [
    { name: 'Todos', n: todos.length, onStr: tipo === 'all', pick: () => setTipo('all') },
    ...tiposActivo().map((t) => ({ name: t.nombre, n: t.n, onStr: tipo === t.clase, pick: () => setTipo(t.clase) })),
  ].map((t) => ({ ...t, n: numero(String(t.n)) }))
  const missChip = { n: numero(String(nIncompletos)), onStr: filtro === 'miss', pick: pickFiltro('miss') }

  // ficha
  const ficha = sel ? fichaDe(sel) : null
  const act = sel ? todos.find((a) => a.id === sel) : undefined
  const fichaVals =
    ficha && act
      ? {
          ids: act.ids,
          name: act.nombre,
          est: act.inactivo ? 'Inactivo' : 'Activo',
          estCls: act.inactivo ? 'c-pend' : '',
          pchip: act.estadoPrecio.cls,
          pstate: act.estadoPrecio.txt,
          cls: act.claseTxt,
          ccy: act.moneda,
          issuer: act.emisor,
          nPort: act.inactivo ? 'en ninguna cartera' : `en ${act.nCarterasTxt}`,
          tipo: act.tipoTxt,
          clsCcy: act.claseMoneda,
          src: act.fuente,
          freq: act.fuenteSub,
          pxLine: ficha.fuenteLinea,
          pct: act.pct,
          pctSub: act.pctSub === 'completo' ? 'definición completa' : act.pctSub,
          by: act.definidoPor,
          bySub: `definido por: ${act.definidoPor}`,
          accTitle: ficha.titulo,
          posLine: ficha.linea,
          ports: ficha.posiciones.map((p) => ({
            name: `${p.cartera} · ${p.cliente}`,
            acc: p.cuenta,
            qty: p.cantidad,
            val: p.valor,
            w: p.peso,
            bw: p.ancho,
            contrib: p.noRealizado,
          })),
          chartTitle: ficha.tituloGrafico,
          grafico: ficha.grafico,
          path: ficha.grafico?.path ?? '',
          area: ficha.grafico?.area ?? '',
          noPx: ficha.grafico === null,
          isFund: ficha.esFondo,
          fsDate: FECHA_CORTE,
          vid: ficha.vid,
          isin: ficha.isin,
          nemo: ficha.nemo,
          dcv: ficha.dcv,
          ccy3: ficha.moneda3,
          rule: ficha.regla,
          custs: act.custodios,
          facts: ficha.hechos,
          srcs: ficha.fuentes,
          master: ficha.maestro,
          docs: ficha.documentos.map((d) => ({ k: d.nombre, v: `${d.formato} · ${fecha(d.fecha)}` })),
          attrs: ATRIBUTOS.map((d) => ({ k: d.nombre, v: act.atributos[d.id] ?? 'Sin valor', cls: act.atributos[d.id] ? '' : 'miss' })),
        }
      : null

  // ticket
  const bonos = vigentes.filter((a) => a.tipoTxt === 'Bono')
  const fondos = vigentes.filter((a) => a.tipoTxt === 'Fondo mutuo')
  const elegidos = todos.filter((a) => chk[a.id])
  const alcances: { id: Alcance; label: string; count: string; set: Activo[] }[] = [
    { id: 'bonos', label: 'Todos los bonos', count: `${cuenta(bonos.length, 'activo', 'activos')}: ${bonos.map((a) => a.nombre).join(', ')}`, set: bonos },
    { id: 'fm', label: 'Todos los fondos mutuos', count: `${cuenta(fondos.length, 'activo', 'activos')}: ${fondos.map((a) => a.nombre).join(', ')}`, set: fondos },
    {
      id: 'sel',
      label: 'La lista de activos seleccionados',
      count: nChk ? `${cuenta(nChk, 'activo elegido', 'activos elegidos')} en Atributos` : 'ninguno todavía: elígelos con las casillas en Atributos',
      set: elegidos,
    },
    { id: 'otro', label: 'Otro alcance', count: 'lo describes abajo; varenne lo cuenta y te confirma', set: [] },
  ]
  const alcanceSel = alcances.find((o) => o.id === tkAlcance) ?? (alcances[0] as (typeof alcances)[number])

  const headline = esDef
    ? nIncompletos > 0
      ? `${nIncompletos} de ${vigentes.length} activos vigentes tienen la definición incompleta.`
      : 'Todos los activos vigentes tienen su definición completa.'
    : esMkt
      ? nFuera > 0
        ? `${nFuera} de ${vigentes.length} activos tienen el precio fuera de política.`
        : 'Todos los activos tienen el precio al día.'
      : esHist
        ? `${cuenta(BITACORA_ACTIVOS.length, 'cambio', 'cambios')} de definición en 2026.`
        : 'Subclase, mercado, sector de reporte y región de cada activo.'
  const meta = `${
    esMkt
      ? 'Datos de mercado · opcional: varenne no depende de esta vista para cuadrar'
      : esAttr
        ? 'Complétalos aquí o pídele a varenne un cambio en lote'
        : esHist
          ? 'Qué se cambió en la definición de los activos, con autor y fecha'
          : 'El activo tal como está definido dentro de varenne; lo incompleto sale como «Otros» en la cartola'
  } · ${numero(String(todos.length))} activos · posiciones al ${FECHA_CORTE} · ${ROTULO_ACTIVOS}`

  const todosSel = filtrados.length > 0 && filtrados.every((a) => chk[a.id])

  return {
    headline,
    meta,
    asof: `al ${FECHA_CORTE}`,
    posHead: `Mayor posición al ${FECHA_CORTE}`,
    t: { def: esDef, mkt: esMkt, attr: esAttr },
    tHist: esHist,
    goDef: () => {
      setVista('def')
      setFiltro('all')
    },
    goMkt: () => {
      setVista('mkt')
      setFiltro('all')
    },
    goAttr: () => setVista('attr'),
    goHist: () => {
      setVista('hist')
      setSel(null)
      setTk(false)
      setFull(false)
    },
    isDef: esDef,
    isMkt: esMkt,
    isAttr: esAttr,
    isHist: esHist,
    nAttrs: ATRIBUTOS.length,
    nHist: numero(String(BITACORA_ACTIVOS.length)),
    hist: BITACORA_ACTIVOS,
    nAssets: todos.length,
    showPillBtn: !esAttr && !esHist,
    showPills: pills && !esAttr && !esHist,
    pillsLabel: pills ? 'Ocultar indicadores' : 'Mostrar indicadores',
    togglePills: () => setPills((p) => !p),
    pillList,
    types,
    missChip,
    rows: filas,
    empty: filas.length === 0,
    clearFilters: () => {
      setFiltro('all')
      setTipo('all')
    },
    openTk: () => {
      setTk(true)
      setSel(null)
      setTkTitulo('')
      setTkCuerpo('')
      setTkAlcance(nChk ? 'sel' : 'bonos')
      setTkPrio('Normal')
      setTkErr(false)
      setFull(false)
    },
    // atributos
    attrs: ATRIBUTOS.map((a) => ({
      name: a.nombre,
      type: a.tipo === 'lista' ? 'Lista' : 'Texto',
      vals: a.tipo === 'lista' ? cuenta(a.opciones.length, 'valor', 'valores') : 'libre',
      filled: numero(String(todos.filter((x) => x.atributos[a.id]).length)),
      onStr: a.id === curId,
      pick: () => {
        setCurId(a.id)
        setValor(a.opciones[0] ?? '')
        setCreando(false)
      },
    })),
    cur: {
      name: cur.nombre,
      isList: cur.tipo === 'lista',
      isFree: cur.tipo !== 'lista',
      options: cur.opciones.map((o) => ({ v: o, sel: o === (valor || cur.opciones[0]) })),
    },
    canDelete: false,
    delAttr: avisarAccion,
    nChk: numero(String(nChk)),
    applyLabel: nChk ? `Aplicar a ${numero(String(nChk))}` : 'Aplicar',
    chkWord: plural(nChk, 'seleccionado', 'seleccionados'),
    val: valor,
    onVal: (e: ChangeEvent<HTMLSelectElement>) => setValor(e.target.value),
    onValTxt: (e: ChangeEvent<HTMLInputElement>) => setValor(e.target.value),
    apply: avisarAccion,
    selMiss: () => setChk(Object.fromEntries(todos.filter((a) => !a.atributos[cur.id]).map((a) => [a.id, true]))),
    selNone: () => setChk({}),
    allChk: todosSel,
    toggleAll: () =>
      setChk((c) => {
        const n = { ...c }
        for (const a of filtrados) {
          if (todosSel) delete n[a.id]
          else n[a.id] = true
        }
        return n
      }),
    creating: creando,
    newAttr: () => {
      setCreando(true)
      setNNombre('')
      setNTipo('lista')
      setNValores('')
    },
    cancelAttr: () => setCreando(false),
    nName: nNombre,
    nVals: nValores,
    nT: { lista: nTipo === 'lista', texto: nTipo === 'texto', si: nTipo === 'si-no', isLista: nTipo === 'lista' },
    onNName: (e: ChangeEvent<HTMLInputElement>) => setNNombre(e.target.value),
    onNVals: (e: ChangeEvent<HTMLInputElement>) => setNValores(e.target.value),
    nTLista: () => setNTipo('lista'),
    nTTexto: () => setNTipo('texto'),
    nTSi: () => setNTipo('si-no'),
    saveAttr: avisarAccion,
    // ficha
    hasSel: fichaVals !== null && !tk,
    sel: fichaVals,
    fullCls: full ? 'full' : '',
    toggleFull: () => setFull((f) => !f),
    closeAll: cerrar,
    dt: { res: tabFicha === 'res', fs: tabFicha === 'fs', at: tabFicha === 'at', doc: tabFicha === 'doc', isRes: tabFicha === 'res', isFs: tabFicha === 'fs', isAt: tabFicha === 'at', isDoc: tabFicha === 'doc' },
    dtRes: () => setTabFicha('res'),
    dtFs: () => setTabFicha('fs'),
    dtAt: () => setTabFicha('at'),
    dtDoc: () => setTabFicha('doc'),
    editSel: avisarAccion,
    dlFact: avisarAccion,
    // ticket
    tk,
    tkId: 'borrador',
    tkTitle: tkTitulo,
    tkBody: tkCuerpo,
    onTkTitle: (e: ChangeEvent<HTMLInputElement>) => {
      setTkTitulo(e.target.value)
      setTkErr(false)
    },
    onTkBody: (e: ChangeEvent<HTMLTextAreaElement>) => {
      setTkCuerpo(e.target.value)
      setTkErr(false)
    },
    tkScopes: alcances.map((o) => ({
      label: o.label,
      count: o.count,
      onStr: tkAlcance === o.id,
      pick: () => {
        setTkAlcance(o.id)
        setTkErr(false)
      },
    })),
    tkN: tkAlcance === 'otro' ? 'los' : numero(String(alcanceSel.set.length)),
    tkNoun: tkAlcance === 'otro' ? 'activos que describas' : plural(alcanceSel.set.length, 'activo', 'activos'),
    tkChips: [
      ...alcanceSel.set.slice(0, 6).map((a) => ({ n: a.nombre })),
      ...(alcanceSel.set.length > 6 ? [{ n: `y ${alcanceSel.set.length - 6} más` }] : []),
    ],
    tkP: { n: tkPrio === 'Normal', u: tkPrio === 'Urgente' },
    tkPn: () => setTkPrio('Normal'),
    tkPu: () => setTkPrio('Urgente'),
    tkErr,
    tkSend: () => {
      if (!tkCuerpo.trim()) {
        setTkErr(true)
        return
      }
      avisarAccion()
    },
  }
}
