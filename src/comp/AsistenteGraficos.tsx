import { useState, type PointerEvent } from 'react'
import type { Bloque, Chip, FilaBarra, PuntoGrafico } from '@/datos/asistente-base'

// Bloques visuales de Ask varenne, sin librerías (HTML + SVG). Solo dibujan lo que trae la respuesta: cifras ya formateadas y
// proporciones 0–1 ya calculadas. Serie en foco con el acento del tema (--series-focus); textos en tinta; estados con punto
// de color + texto (nunca color solo). Cada gráfico tiene su equivalente en texto (lista legible, aria-label o <table>).

const pct = (p: number) => `${Math.round(p * 1000) / 10}%`

function Chips({ chips }: { chips: Chip[] }) {
  return (
    <ul className="vasis-chips">
      {chips.map((c, i) => (
        <li key={i} className={`vasis-chip t-${c.tono}`}>
          <span aria-hidden="true" />
          {c.texto}
        </li>
      ))}
    </ul>
  )
}

function Barras({ titulo, filas, divergente, nota }: { titulo: string; filas: FilaBarra[]; divergente?: boolean; nota?: string }) {
  return (
    <figure className={`vasis-g vasis-barras${divergente ? ' div' : ''}`}>
      <figcaption>{titulo}</figcaption>
      <ul>
        {filas.map((f, i) => (
          <li key={i}>
            <span className="et">{f.etiqueta}</span>
            <span className="va">
              {f.valor}
              {f.objetivoTexto ? <small>{f.objetivoTexto}</small> : null}
            </span>
            <span className="pista" aria-hidden="true">
              <span className={`barra${f.negativo ? ' neg' : ''}`} style={{ width: divergente ? pct(f.proporcion / 2) : pct(f.proporcion) }} />
              {f.objetivo !== undefined ? <span className="obj" style={{ left: pct(f.objetivo) }} /> : null}
            </span>
          </li>
        ))}
      </ul>
      {nota ? <p className="vasis-gnota">{nota}</p> : null}
    </figure>
  )
}

const W = 320
const H = 64

function Serie({ titulo, puntos }: { titulo: string; puntos: PuntoGrafico[] }) {
  const ultimo = puntos.length - 1
  const [activo, setActivo] = useState<number | null>(null)
  const x = (i: number) => (i / ultimo) * W
  const y = (p: PuntoGrafico) => 4 + (1 - p.y) * (H - 8)
  const linea = puntos.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p).toFixed(1)}`).join(' ')
  const area = `${linea} L${W},${H} L0,${H} Z`
  const k = activo ?? ultimo
  const p = puntos[k]!
  const primero = puntos[0]!
  const fin = puntos[ultimo]!
  const elegir = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setActivo(Math.max(0, Math.min(ultimo, Math.round(((e.clientX - r.left) / r.width) * ultimo))))
  }
  return (
    <figure className="vasis-g vasis-serie">
      <figcaption>{titulo}</figcaption>
      <p className="lectura" aria-hidden="true">
        <b>{p.valor}</b> <span>{p.fecha}</span>
      </p>
      <div
        className="lienzo"
        role="img"
        aria-label={`${titulo}: de ${primero.valor} (${primero.fecha}) a ${fin.valor} (${fin.fecha}).`}
        onPointerMove={elegir}
        onPointerLeave={() => setActivo(null)}
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path className="area" d={area} />
          <path className="linea" d={linea} vectorEffect="non-scaling-stroke" />
        </svg>
        {activo !== null ? <span className="guia" style={{ left: pct(k / ultimo) }} aria-hidden="true" /> : null}
        <span className="punto" style={{ left: pct(k / ultimo), top: `${((y(p) / H) * 100).toFixed(1)}%` }} aria-hidden="true" />
      </div>
      <p className="ejes" aria-hidden="true">
        <span>{primero.fecha}</span>
        <span>{fin.fecha}</span>
      </p>
    </figure>
  )
}

export default function AsistenteGraficos({ bloques }: { bloques: Bloque[] }) {
  return (
    <div className="vasis-bloques">
      {bloques.map((b, i) => {
        switch (b.tipo) {
          case 'kpis':
            return (
              <dl key={i} className="vasis-kpis">
                {b.items.map((k, j) => (
                  <div key={j}>
                    <dt>{k.rotulo}</dt>
                    <dd className="v">{k.valor}</dd>
                    {k.nota ? <dd className="n">{k.nota}</dd> : null}
                  </div>
                ))}
              </dl>
            )
          case 'barras':
            return <Barras key={i} {...b} />
          case 'serie':
            return <Serie key={i} titulo={b.titulo} puntos={b.puntos} />
          case 'tabla':
            return (
              <div key={i} className="vasis-g vasis-tabla">
                <table>
                  <caption>{b.titulo}</caption>
                  <thead>
                    <tr>
                      {b.columnas.map((c, j) => (
                        <th key={j} scope="col" className={b.derecha?.includes(j) ? 'num' : undefined}>
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.filas.map((f, j) => (
                      <tr key={j}>
                        {f.map((c, m) => (
                          <td key={m} className={b.derecha?.includes(m) ? 'num' : undefined}>
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          case 'estado':
            return (
              <div key={i} className="vasis-estado">
                {b.titulo ? <p className="vasis-gtit">{b.titulo}</p> : null}
                <Chips chips={b.chips} />
              </div>
            )
          case 'progreso':
            return (
              <div key={i} className="vasis-g vasis-prog">
                <p>
                  <span>{b.rotulo}</span>
                  <b>{b.valor}</b>
                </p>
                <span
                  className="pista"
                  role="progressbar"
                  aria-label={`${b.rotulo}: ${b.valor}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(b.proporcion * 100)}
                  aria-valuetext={b.valor}
                >
                  <span className="barra" style={{ width: pct(b.proporcion) }} />
                </span>
              </div>
            )
          case 'lista':
            return (
              <div key={i} className="vasis-g vasis-lista">
                {b.titulo ? <p className="vasis-gtit">{b.titulo}</p> : null}
                <ul>
                  {b.items.map((it, j) => (
                    <li key={j}>
                      <p className="tx">{it.texto}</p>
                      {it.detalle ? <p className="de">{it.detalle}</p> : null}
                      {it.chips.length ? <Chips chips={it.chips} /> : null}
                    </li>
                  ))}
                </ul>
              </div>
            )
        }
      })}
    </div>
  )
}
