// @ts-nocheck
// Cubo de renta fija (gerencia y operación). Los números vienen de src/datos/extra/cubo.json (dato de ejemplo derivado
// de las posiciones de Quillay Patrimonial); aquí solo se busca, se elige y se da formato (formato.ts). No se calcula.
import { DCLogic } from '@/comp/dc'
import { numero, porcentaje, fecha } from '@/varenne/formato'
const RAYA = '—'
import {
  CUBO,
  PERIODOS,
  periodo,
  cuboDe,
  resumenCorte,
  posicionCubo,
  UNIDAD,
  duracionesCubo,
} from './Cubo.datos'

const DIMS = [
  ['clase', 'Clase de activo', 'r'],
  ['custodio', 'Custodio', 'c'],
  ['cliente', 'Familia', 'r'],
  ['cuenta', 'Cuenta', 'r'],
  ['moneda', 'Moneda', 'c'],
  ['perfil', 'Perfil de riesgo', 'c'],
  ['instrumento', 'Instrumento', 'r'],
  ['concil', 'Estado de conciliación', 'c'],
  ['tiempo', 'Tiempo', 't'],
]
const SUB = { clase: 'tipo', cliente: 'familia', cuenta: 'cuenta', instrumento: 'instrumento' }
const COLSQL = {
  custodio: 'custodian_id',
  moneda: 'currency',
  perfil: 'risk_profile',
  concil: 'recon_status',
}
const XL = { pos: 'Posiciones', dur: 'Duración, años' }
const diaTxt = (iso) =>
  fecha(iso).slice(0, 2).replace(/^0/, '') +
  ' ' +
  ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][
    +iso.slice(5, 7) - 1
  ]
const diaAnio = (iso) => diaTxt(iso) + ' ' + iso.slice(0, 4)

class Component extends DCLogic {
  constructor(props) {
    super(props)
    const c = cuboDe('CLP', 'clase', 'custodio')
    this.state = {
      cur: 'CLP',
      mode: 'val',
      rd: 'clase',
      cd: 'custodio',
      sr: c.filas[0].k,
      sc: c.cols[0].k,
      extra: [],
      mn: false,
      dr: false,
      full: false,
      dtOpen: false,
      per: 'nov',
      from: CUBO.periodos[0].desde,
      to: CUBO.corte,
    }
  }

  dtVals(cfg) {
    const s = this.state,
      self = this
    const o = {
      dtOpen: !!s.dtOpen,
      dtToggle: function () {
        self.setState({ dtOpen: !s.dtOpen })
      },
      dateLabel: cfg.label,
      dtTitle: cfg.title || 'Período',
      dtNote: cfg.note || '',
      dtCustom: !!cfg.custom,
      dtMax: cfg.max || '',
      dtMin: cfg.min || '',
      dtFrom: s.from,
      dtTo: s.to,
      dtOnFrom: function (e) {
        self.setState({ from: e.target.value })
      },
      dtOnTo: function (e) {
        self.setState({ to: e.target.value })
      },
      dtApply: function () {
        self.setState({ per: 'propio', dtOpen: false })
      },
      dtModes: !!cfg.modes,
      dtM: { d: String(s.mode === 'd'), p: String(s.mode === 'p') },
      dtMd: function () {
        self.setState({ mode: 'd' })
      },
      dtMp: function () {
        self.setState({ mode: 'p' })
      },
      dtPresets: (cfg.presets || [])
        .filter(function (p) {
          return !(cfg.modes && p.m && p.m !== s.mode)
        })
        .map(function (p) {
          return {
            name: p.name,
            range: p.range,
            onStr: String(s.per === p.id),
            pick: function () {
              self.setState(Object.assign({ per: p.id, dtOpen: false }, p.set || {}))
            },
          }
        }),
      dtCal: !!cfg.cal && !(cfg.modes && s.mode === 'p'),
    }
    if (cfg.cal) {
      const y = s.calY,
        m = s.calM,
        first = new Date(y, m, 1),
        startDow = (first.getDay() + 6) % 7,
        nDays = new Date(y, m + 1, 0).getDate()
      const mn = [
        'enero',
        'febrero',
        'marzo',
        'abril',
        'mayo',
        'junio',
        'julio',
        'agosto',
        'septiembre',
        'octubre',
        'noviembre',
        'diciembre',
      ]
      const cells = []
      const rows = Math.ceil((startDow + nDays) / 7)
      for (let i = 0; i < rows * 7; i++) {
        const d = i - startDow + 1
        if (d < 1 || d > nDays) {
          cells.push({ d: '', cls: 'out', onStr: 'false', pick: function () {} })
          continue
        }
        const iso = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0')
        const dow = (startDow + d - 1) % 7,
          off = iso > cfg.maxIso || iso < cfg.minIso
        cells.push({
          d: d,
          cls: (dow > 4 ? 'wk ' : '') + (off ? 'off ' : '') + (iso === cfg.maxIso ? 'hoy' : ''),
          onStr: String(iso === s.date),
          pick: (function (iso2) {
            return function () {
              self.setState({ date: iso2, per: 'dia', dtOpen: false })
            }
          })(iso),
        })
      }
      o.calCells = cells
      o.calTitle = mn[m] + ' ' + y
      o.calPrev = function () {
        const d = new Date(y, m - 1, 1)
        self.setState({ calY: d.getFullYear(), calM: d.getMonth() })
      }
      o.calNext = function () {
        const d = new Date(y, m + 1, 1)
        self.setState({ calY: d.getFullYear(), calM: d.getMonth() })
      }
    } else {
      o.calCells = []
      o.calTitle = ''
      o.calPrev = function () {}
      o.calNext = function () {}
    }
    return o
  }

  firstRow(cur, rd, cd) {
    return cuboDe(cur, rd, cd).filas[0].k
  }
  elegir(o) {
    const s = this.state
    const n = Object.assign({ cur: s.cur, rd: s.rd, cd: s.cd }, o)
    const c = cuboDe(n.cur, n.rd, n.cd)
    // la selección parte en la primera celda con registros de la primera fila (o en su total)
    const con = c.porCorte[CUBO.corte].celdas[0].findIndex(function (m) {
      return m.n > 0
    })
    this.setState(
      Object.assign(n, { sr: c.filas[0].k, sc: con >= 0 ? c.cols[con].k : 'total', dr: false }),
    )
  }
  // Vuelve a armar un cubo guardado tal como estaba (dimensiones, moneda, modo, métricas y período).
  abrirConfig(c) {
    const okDim = (k, tipo) => DIMS.some((d) => d[0] === k && d[2] === tipo)
    const rd = okDim(c.rd, 'r') ? c.rd : 'clase'
    const cd = okDim(c.cd, 'c') ? c.cd : 'custodio'
    const per = PERIODOS.some((p) => p.id === c.per) ? c.per : this.state.per
    this.elegir({ cur: c.cur === 'USD' ? 'USD' : 'CLP', rd: rd, cd: cd })
    this.setState({
      mode: ['val', 'pct', 'var'].indexOf(c.mode) >= 0 ? c.mode : 'val',
      extra: (c.extra || []).filter((k) => k === 'pos' || k === 'dur'),
      per: per,
      mn: false,
      dtOpen: false,
    })
  }
  setRd(k) {
    this.elegir({ rd: k })
  }
  setCd(k) {
    this.elegir({ cd: k })
  }
  renderVals() {
    const s = this.state,
      self = this,
      P = periodo(s.per),
      E = P.hasta,
      cur = s.cur,
      usd = cur === 'USD',
      dec = usd ? 2 : 1,
      unit = UNIDAD(cur),
      mode = s.mode
    const cubo = cuboDe(cur, s.rd, s.cd),
      T = cubo.porCorte[E],
      V = cubo.vars[P.id],
      ex = s.extra
    const corrida = E === CUBO.corte ? ' · corrida ' + CUBO.runId : ''
    const res = resumenCorte(cur, E)
    const when = P.cuando
    const varTxt = (x) => (x === null ? RAYA : porcentaje(x, 1, true))
    const negCls = (x) => (x !== null && numero(x, 1).charAt(0) === '−' ? 'neg' : '')
    const fv = (m, x) => {
      if (mode === 'val') return numero(m.v, dec)
      if (mode === 'pct') return porcentaje(m.p, 1)
      return varTxt(x)
    }
    const fn = (x) => (mode === 'var' ? negCls(x) : '')
    const nC = cubo.cols.length
    const DUR = duracionesCubo(cur, s.rd, s.cd, E)
    const maxP = Math.max(0, ...T.filas.map((x) => Number(x.p ?? 0)))
    const rows = cubo.filas.map(function (f, ri) {
      const sel = f.k === s.sr
      const cells = cubo.cols.map(function (c, ci) {
        const m = T.celdas[ri][ci],
          x = V.celdas[ri][ci]
        return {
          txt: fv(m, x),
          neg: fn(x),
          cls: sel && s.sc === c.k ? 'cell-sel' : '',
          title: f.corto + ' · ' + c.l,
          hasBar: false,
          bw: 0,
          pick: function () {
            self.setState({ sr: f.k, sc: c.k })
          },
        }
      })
      const tf = T.filas[ri],
        xf = V.filas[ri]
      cells.push({
        txt: fv(tf, xf),
        neg: fn(xf),
        cls: sel && s.sc === 'total' ? 'cell-sel' : '',
        title: f.corto + ' · Total',
        hasBar: mode !== 'var',
        bw: maxP > 0 ? String(Math.round((Number(tf.p ?? 0) / maxP) * 100)) : '0',
        pick: function () {
          self.setState({ sr: f.k, sc: 'total' })
        },
      })
      const rest = [
        { txt: porcentaje(tf.p, 1), neg: '' },
        { txt: varTxt(xf), neg: negCls(xf) },
      ]
      if (ex.indexOf('pos') >= 0) rest.push({ txt: numero(String(tf.n)), neg: '' })
      if (ex.indexOf('dur') >= 0)
        rest.push({ txt: DUR.filas[ri] === null ? RAYA : numero(DUR.filas[ri], 1), neg: '' })
      return {
        l: f.l,
        cls: sel ? 'olap-sel' : '',
        cells: cells,
        rest: rest,
        pickRow: function () {
          self.setState({ sr: f.k, sc: 'total' })
        },
      }
    })
    const heads = cubo.cols
      .map(function (c) {
        return { l: c.l }
      })
      .concat([{ l: 'Total' }, { l: 'Peso en RF' }, { l: P.varEt }])
      .concat(
        ex.map(function (k) {
          return { l: XL[k] }
        }),
      )
    const gran = { v: T.gran, n: 0, p: '100' }
    const foot = cubo.cols
      .map(function (c, ci) {
        return { txt: fv(T.cols[ci], V.cols[ci]), neg: fn(V.cols[ci]) }
      })
      .concat([
        { txt: fv(gran, V.gran), neg: fn(V.gran) },
        { txt: '100 %', neg: '' },
        { txt: varTxt(V.gran), neg: negCls(V.gran) },
      ])
    if (ex.indexOf('pos') >= 0)
      foot.push({
        txt: numero(String(T.filas.reduce((a, x) => a + (x.n || 0), 0))),
        neg: '',
      })
    if (ex.indexOf('dur') >= 0)
      foot.push({ txt: DUR.total === null ? RAYA : numero(DUR.total, 1), neg: '' })
    // celda seleccionada
    let ri = cubo.filas.findIndex(function (f) {
      return f.k === s.sr
    })
    if (ri < 0) ri = 0
    const row = cubo.filas[ri]
    let ci = cubo.cols.findIndex(function (c) {
      return c.k === s.sc
    })
    if (ci < 0) ci = nC // total
    const celda = ci < nC ? T.celdas[ri][ci] : T.filas[ri]
    const xSel = ci < nC ? V.celdas[ri][ci] : V.filas[ri]
    const det = cubo.detalle[E][ri][ci]
    const colLbl = ci < nC ? cubo.cols[ci].l : 'Total'
    const n = celda.n || 0
    const comp = det ? det.comp : []
    const compTtl = s.rd === 'clase' ? 'Qué la compone, por familia' : 'Qué la compone, por tipo'
    const asof = E === CUBO.corte ? "run_id = '" + CUBO.runId + "'" : "as_of = '" + E + "'"
    const sql =
      'select ' +
      COLSQL[s.cd] +
      ', sum(value_base)\nfrom snapshot.position\nwhere ' +
      asof +
      "\n  and asset_class = 'RF' and base_currency = '" +
      cur +
      "' and " +
      row.sqlw +
      '\ngroup by ' +
      COLSQL[s.cd]
    const sd = {
      name: row.corto + ' · ' + colLbl,
      val: numero(celda.v, dec),
      valCap: unit + ' · ' + diaAnio(E) + corrida,
      pct: porcentaje(det ? det.pRow : '0', 1),
      pctCap: 'de ' + row.corto,
      var: varTxt(xSel),
      varNeg: negCls(xSel),
      varCap: 'frente al ' + P.ref,
      compTtl: compTtl,
      comp: comp.map(function (c, i) {
        return { l: c[0], w: c[1] ?? '0', v: porcentaje(c[1], 0), cls: 'f' + i }
      }),
      hasRecs: n > 0,
      recsLbl: 'Ver registros (' + n + (n === 1 ? ' línea)' : ' líneas)'),
      sql: sql,
    }
    let rc = {
      title: '',
      meta: '',
      n: '0',
      valK: '',
      val: '',
      cut: '',
      lines: [],
      hasMore: false,
      moreTxt: '',
      moreVal: '',
    }
    if (s.dr && n > 0 && det) {
      rc = {
        title: sd.name + ': ' + n + (n === 1 ? ' línea' : ' líneas'),
        meta: 'Corte ' + diaAnio(E) + ' · ' + unit,
        n: String(n),
        valK: 'Valor, ' + unit,
        val: sd.val,
        cut: diaTxt(E),
        lines: det.ids.map(function (id) {
          const p = posicionCubo(cur, id)
          return { inst: p.i, cli: p.c, val: numero(p.v[E], dec) }
        }),
        hasMore: !!det.resto,
        moreTxt: det.resto
          ? 'y ' + det.resto.n + (det.resto.n === 1 ? ' línea más' : ' líneas más')
          : '',
        moreVal: det.resto ? numero(det.resto.v, dec) : '',
      }
    }
    const dims = DIMS.map(function (d) {
      const on = d[0] === s.rd || d[0] === s.cd,
        suf = d[0] === s.rd ? 'filas' : d[0] === s.cd ? 'columnas' : ''
      return {
        l: d[1],
        on: String(on),
        hasSuf: on,
        suf: suf,
        isTime: d[2] === 't',
        title:
          d[2] === 'r'
            ? 'Poner ' + d[1] + ' en filas'
            : d[2] === 'c'
              ? 'Poner ' + d[1] + ' en columnas'
              : 'Elegir el período arriba a la derecha',
        pick: function () {
          if (d[2] === 'r') self.setRd(d[0])
          else if (d[2] === 'c') self.setCd(d[0])
          else self.setState({ dtOpen: !s.dtOpen, mn: false })
        },
      }
    })
    const addAll = ['pos', 'dur'],
      addOpts = addAll.filter(function (k) {
        return ex.indexOf(k) < 0
      })
    const rdL = DIMS.filter(function (d) {
        return d[0] === s.rd
      })[0][1],
      cdL = DIMS.filter(function (d) {
        return d[0] === s.cd
      })[0][1]
    const sub = SUB[s.rd]
    const top = res.custodioTop
    return Object.assign(
      {
        headline:
          'La renta fija pesa ' +
          numero(res.rfPct ?? '0', 0) +
          ' % del total ' +
          when +
          ' y ' +
          top.nombre +
          ' custodia ' +
          numero(top.pct ?? '0', 0) +
          ' % de ella.',
        subline:
          'Punto de vista: corte ' +
          diaAnio(E) +
          ' · carteras en ' +
          cur +
          corrida +
          ' · variación frente al ' +
          P.ref +
          ' · valor al cierre de cada mes',
        curLbl: cur,
        curAria: 'Moneda base de las carteras: ' + cur + '. Cambiar a ' + (usd ? 'CLP' : 'USD'),
        toggleCur: function () {
          self.elegir({ cur: usd ? 'CLP' : 'USD' })
        },
        m: {
          val: String(mode === 'val'),
          pct: String(mode === 'pct'),
          var: String(mode === 'var'),
        },
        varBtn: P.varEt,
        setVal: function () {
          self.setState({ mode: 'val' })
        },
        setPct: function () {
          self.setState({ mode: 'pct' })
        },
        setVar: function () {
          self.setState({ mode: 'var' })
        },
        // Guardar y convertir en reporte viven en la pantalla (Cubo.guardados.tsx): aquí solo la configuración
        // actual, el nombre que propone el .dc.html y cómo volver a abrir un cubo guardado.
        cfg: { cur: cur, mode: mode, rd: s.rd, cd: s.cd, extra: ex.slice(), per: s.per },
        cubeName:
          s.rd === 'clase'
            ? 'Renta fija por ' + cdL.toLowerCase()
            : 'Renta fija por ' + rdL.toLowerCase() + ' y ' + cdL.toLowerCase(),
        periodoNombre: P.nombre,
        abrirCfg: function (c) {
          self.abrirConfig(c)
        },
        dims: dims,
        rdLbl: rdL,
        cdLbl: cdL,
        crumb: s.rd === 'clase' ? 'Todas › Renta fija › nivel 2' : 'Todas › Renta fija',
        valTag: 'Valor, ' + unit,
        extraTags: ex.map(function (k) {
          return {
            l: XL[k],
            rm: function () {
              self.setState({
                extra: ex.filter(function (x) {
                  return x !== k
                }),
                mn: false,
              })
            },
          }
        }),
        canAdd: addOpts.length > 0,
        mnOpen: s.mn && addOpts.length > 0,
        mnStr: String(s.mn),
        toggleMn: function () {
          self.setState({ mn: !s.mn })
        },
        addOpts: addOpts.map(function (k) {
          return {
            l: XL[k],
            pick: function () {
              self.setState({ extra: ex.concat([k]), mn: false })
            },
          }
        }),
        gcls: 'og-' + nC + '-' + ex.length,
        rowHead: 'Renta fija › ' + sub,
        heads: heads,
        rows: rows,
        footL: 'Renta fija',
        foot: foot,
        sd: sd,
        clientLbl: s.rd === 'cliente' ? 'Volver a clase de activo' : 'Llevar familia a filas',
        toggleClient: function () {
          self.setRd(s.rd === 'cliente' ? 'clase' : 'cliente')
        },
        openRecs: function () {
          self.setState({ dr: true, full: false })
        },
        closeRecs: function () {
          self.setState({ dr: false, full: false })
        },
        toggleFull: function () {
          self.setState({ full: !s.full })
        },
        dr: !!s.dr && n > 0,
        fullCls: s.full ? 'full' : '',
        curCode: cur,
        rc: rc,
      },
      this.dtVals({
        label: P.nombre,
        title: 'Período del cubo',
        note: 'El valor es al cierre del período y la variación es contra su inicio.',
        custom: false,
        modes: false,
        cal: false,
        min: CUBO.periodos[PERIODOS.length - 1].desde,
        max: CUBO.corte,
        presets: PERIODOS.map(function (p) {
          return { id: p.id, name: p.nombre, range: p.rango }
        }),
      }),
    )
  }
}

export default Component
