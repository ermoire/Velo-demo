// Gráficos de «Carteras» (los de Carteras.dc.html): rentabilidad acumulada frente al benchmark, rentabilidad mensual
// con la marca del benchmark y patrimonio con aportes. Las cifras llegan formateables desde la vista; aquí solo se
// pasan a coordenadas (Number es geometría, no aritmética financiera).
import { numero, porcentaje } from '@/varenne/formato'
import type { BarraMes, PuntoAcum } from '@/datos/vistas-carteras-cliente'

const n = (s: string): number => Number(s)
const f1 = (x: number): string => x.toFixed(1)

/** Marcas del eje en pasos «redondos». */
function marcas(lo: number, hi: number, want: number): { st: number; v: number[] } {
  const raw = (hi - lo) / want
  const steps = [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 50000]
  const st = steps.find((s) => s >= raw) ?? steps[steps.length - 1]!
  const a = Math.floor(lo / st) * st
  const v: number[] = []
  for (let x = a; x <= hi + st * 0.001; x += st) v.push(Math.round(x / st) * st)
  return { st, v }
}
const eje = (v: number, st: number): string => numero(String(v), st < 1 ? 1 : 0)

export function LineaAcumulada({ puntos, finCartera, finBench }: { puntos: PuntoAcum[]; finCartera: string; finBench: string }) {
  const W = 760
  const H = 290
  const L = 46
  const R = 110
  const T = 14
  const B = 30
  const cnt = puntos.length
  if (cnt < 2) return null
  const pw = W - L - R
  const ph = H - T - B
  const va = puntos.map((p) => 100 + n(p.cartera))
  const vb = puntos.map((p) => 100 + n(p.bench))
  let lo = Math.min(...va, ...vb)
  let hi = Math.max(...va, ...vb)
  const pad = Math.max((hi - lo) * 0.12, 0.3)
  lo -= pad
  hi += pad
  const tk = marcas(lo, hi, 4)
  lo = Math.min(lo, tk.v[0]!)
  hi = Math.max(hi, tk.v[tk.v.length - 1]!)
  const X = (i: number) => L + (i * pw) / (cnt - 1)
  const Y = (v: number) => T + ((hi - v) / (hi - lo)) * ph
  const xs = puntos.map((_, i) => X(i))
  const ya = va.map(Y)
  const yb = vb.map(Y)
  const path = (ys: number[]) => ys.map((y, i) => `${i ? 'L' : 'M'}${f1(xs[i]!)} ${f1(y)}`).join(' ')
  const q = (a: number, b: number) => `${f1(a)} ${f1(b)}`
  let pos = ''
  let ng = ''
  for (let i = 0; i < cnt - 1; i++) {
    const x0 = xs[i]!
    const x1 = xs[i + 1]!
    const a0 = ya[i]!
    const a1 = ya[i + 1]!
    const b0 = yb[i]!
    const b1 = yb[i + 1]!
    const d0 = b0 - a0
    const d1 = b1 - a1
    const quad = `M${q(x0, a0)}L${q(x1, a1)}L${q(x1, b1)}L${q(x0, b0)}Z`
    if (d0 >= 0 && d1 >= 0) pos += quad
    else if (d0 <= 0 && d1 <= 0) ng += quad
    else {
      const t = d0 / (d0 - d1)
      const xc = x0 + (x1 - x0) * t
      const yc = a0 + (a1 - a0) * t
      const ini = `M${q(x0, a0)}L${q(xc, yc)}L${q(x0, b0)}Z`
      const fin = `M${q(xc, yc)}L${q(x1, a1)}L${q(x1, b1)}Z`
      if (d0 > 0) {
        pos += ini
        ng += fin
      } else {
        ng += ini
        pos += fin
      }
    }
  }
  const ea = ya[cnt - 1]!
  const eb = yb[cnt - 1]!
  let tA = ea + 4
  let tB = eb + 4
  if (Math.abs(tA - tB) < 17) {
    const mid = (tA + tB) / 2
    const up = tA <= tB
    tA = up ? mid - 9 : mid + 9
    tB = up ? mid + 9 : mid - 9
  }
  const ex = xs[cnt - 1]!
  const bw = pw / (cnt - 1)
  return (
    <svg className="ca-ch" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Rentabilidad acumulada en el año: cartera ${finCartera}, benchmark ${finBench}`}>
      {tk.v
        .filter((v) => v >= lo && v <= hi)
        .map((v) => (
          <g key={v}>
            <line className="gr" x1={L} y1={f1(Y(v))} x2={W - R + 4} y2={f1(Y(v))} />
            <text x={L - 6} y={f1(Y(v))} dy="4" textAnchor="end">
              {eje(v, tk.st)}
            </text>
          </g>
        ))}
      <path className="ar-p" d={pos} />
      <path className="ar-n" d={ng} />
      <path className="pb" d={path(yb)} />
      <path className="pa" d={path(ya)} />
      <circle cx={f1(ex)} cy={f1(ea)} r="4.5" style={{ fill: 'var(--accent)' }} />
      <circle cx={f1(ex)} cy={f1(eb)} r="3.5" fill="#6B6B70" />
      <text className="lbA" x={f1(ex + 10)} y={f1(tA)}>
        Cartera {finCartera}
      </text>
      <text className="lbB" x={f1(ex + 10)} y={f1(tB)}>
        Benchmark {finBench}
      </text>
      {puntos.map((p, i) => (
        <text key={`x${i}`} x={f1(xs[i]!)} y={H - 8} textAnchor="middle">
          {cnt > 10 && i % 2 === 1 && i !== cnt - 1 ? '' : p.rotulo}
        </text>
      ))}
      {puntos.map((p, i) => (
        <rect key={`h${i}`} className="hit" x={f1(xs[i]! - bw / 2)} y={T} width={f1(bw)} height={ph}>
          <title>{p.tip}</title>
        </rect>
      ))}
    </svg>
  )
}

export function BarrasBenchmark({ barras }: { barras: BarraMes[] }) {
  const W = 720
  const H = 230
  const L = 40
  const R = 8
  const T = 18
  const B = 26
  const cnt = barras.length
  if (cnt === 0) return null
  const pw = W - L - R
  const ph = H - T - B
  const slot = pw / cnt
  const bw = Math.min(30, slot * 0.64)
  const vals = barras.flatMap((b) => [n(b.pct), b.ref === null ? 0 : n(b.ref)])
  const mx = Math.max(0.2, ...vals)
  const mn = Math.min(-0.2, ...vals)
  const tk = marcas(mn, mx, 4)
  const top = Math.max(tk.v[tk.v.length - 1]!, mx)
  const bot = Math.min(tk.v[0]!, mn)
  const Y = (v: number) => T + ((top - v) / (top - bot)) * ph
  const y0 = Y(0)
  return (
    <svg className="ca-ch" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Rentabilidad mensual de la cartera frente al benchmark">
      {tk.v.map((v) => (
        <g key={v}>
          <line className={`gr ${v === 0 ? 'z' : ''}`} x1={L} y1={f1(Y(v))} x2={W - R} y2={f1(Y(v))} />
          <text x={L - 6} y={f1(Y(v))} dy="4" textAnchor="end">
            {eje(v, tk.st)}
          </text>
        </g>
      ))}
      {barras.map((b, i) => {
        const cx = L + slot * (i + 0.5)
        const v = n(b.pct)
        const yy = Y(v)
        const h = Math.max(Math.abs(yy - y0), 1)
        return (
          <g key={b.rotulo}>
            <rect className={`bar ${v < 0 ? 'neg' : b.enPeriodo ? 'in' : 'out'}`} x={f1(cx - bw / 2)} y={f1(v >= 0 ? yy : y0)} width={f1(bw)} height={f1(h)} rx="3">
              <title>{`${b.rotulo} · cartera ${porcentaje(b.pct, 2, true)}${b.ref !== null ? ` · benchmark ${porcentaje(b.ref, 2, true)}` : ''}`}</title>
            </rect>
            {b.ref !== null ? <rect className="bm" x={f1(cx - bw / 2 - 3)} y={f1(Y(n(b.ref)) - 1)} width={f1(bw + 6)} height="2" /> : null}
            <text className="vl" x={f1(cx)} y={f1(v >= 0 ? yy - 5 : yy + 13)} textAnchor="middle">
              {numero(b.pct, 1, true)}
            </text>
            <text x={f1(cx)} y={H - 8} textAnchor="middle">
              {b.rotulo.split(' ')[0]}
              {i === 0 || b.rotulo.startsWith('ene') ? ` ${b.rotulo.split(' ')[1] ?? ''}` : ''}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/** Patrimonio a fin de mes (área) y aporte neto del mes (barras). Valores en la unidad de la tabla (MM para CLP). */
export function PatrimonioAportes({ puntos, aMillones }: { puntos: { rotulo: string; valor: string; flujo: string | null; enPeriodo: boolean; tipValor: string; tipFlujo: string }[]; aMillones: boolean }) {
  const W = 720
  const H = 262
  const L = 56
  const R = 10
  const T = 12
  const hA = 130
  const gap = 26
  const hF = 58
  const cnt = puntos.length
  if (cnt === 0) return null
  const pw = W - L - R
  const slot = pw / cnt
  const k = aMillones ? 1e6 : 1
  const vals = puntos.map((p) => n(p.valor) / k)
  let lo = Math.min(...vals)
  let hi = Math.max(...vals)
  const pad = (hi - lo) * 0.18 || hi * 0.02
  lo -= pad
  hi += pad
  const tk = marcas(lo, hi, 3)
  lo = Math.min(lo, tk.v[0]!)
  hi = Math.max(hi, tk.v[tk.v.length - 1]!)
  const Y = (v: number) => T + ((hi - v) / (hi - lo)) * hA
  const X = (i: number) => L + slot * (i + 0.5)
  const pts = vals.map((v, i) => [X(i), Y(v)] as const)
  const ln = pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`).join(' ')
  const area = `${ln} L${f1(pts[pts.length - 1]![0])} ${T + hA} L${f1(pts[0]![0])} ${T + hA} Z`
  const fl = puntos.map((p) => (p.flujo === null ? 0 : n(p.flujo) / k))
  const mf = Math.max(...fl.map(Math.abs)) || 1
  const yF0 = T + hA + gap + hF / 2
  return (
    <svg className="ca-ch" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Patrimonio mensual y aportes netos">
      {tk.v
        .filter((v) => v >= lo && v <= hi)
        .map((v) => (
          <g key={v}>
            <line className="gr" x1={L} y1={f1(Y(v))} x2={W - R} y2={f1(Y(v))} />
            <text x={L - 6} y={f1(Y(v))} dy="4" textAnchor="end">
              {eje(v, tk.st)}
            </text>
          </g>
        ))}
      <path className="ar" d={area} />
      <path className="ln" d={ln} />
      {puntos.map((p, i) => (
        <g key={p.rotulo}>
          <circle className={`dot ${p.enPeriodo ? 'in' : 'out'}`} cx={f1(X(i))} cy={f1(Y(vals[i]!))} r="3.6" />
          <rect className="hit" x={f1(X(i) - slot / 2)} y="10" width={f1(slot)} height="132">
            <title>{p.tipValor}</title>
          </rect>
        </g>
      ))}
      <line className="gr z" x1={L} y1={f1(yF0)} x2={W - R} y2={f1(yF0)} />
      <text x={L - 6} y={f1(yF0)} dy="4" textAnchor="end">
        0
      </text>
      {puntos.map((p, i) => {
        const v = fl[i]!
        const h = (Math.abs(v) / mf) * (hF / 2 - 4)
        return (
          <rect key={`b${p.rotulo}`} className={`bar ${v < 0 ? 'neg' : p.enPeriodo ? 'in' : 'out'}`} x={f1(X(i) - Math.min(slot * 0.32, 14))} y={f1(v >= 0 ? yF0 - h : yF0)} width={f1(Math.min(slot * 0.64, 28))} height={f1(Math.max(h, v ? 1 : 0))} rx="2">
            <title>{p.tipFlujo}</title>
          </rect>
        )
      })}
      {puntos.map((p, i) => (
        <text key={`x${p.rotulo}`} x={f1(X(i))} y={H - 8} textAnchor="middle">
          {p.rotulo}
        </text>
      ))}
    </svg>
  )
}
