// Selector «Cliente» del equipo BPO: elige una de las 4 firmas o todas. Lo comparten las pantallas /bpo/*
// (la elección vive en la sesión, ver src/datos/cliente-bpo.ts). Va en la barra superior o en la fila de filtros.
import { opcionesClienteBpo, useClienteBpo } from '@/datos/cliente-bpo'

export default function SelectorClienteBpo({ className = '' }: { className?: string }) {
  const [elegido, elegir] = useClienteBpo()
  return (
    <label className={`sel-cliente-bpo ${className}`.trim()}>
      <span className="sel-cliente-bpo-r">Cliente</span>
      <select value={elegido} onChange={(e) => elegir(e.target.value)} aria-label="Cliente">
        {opcionesClienteBpo().map((o) => (
          <option key={o.id} value={o.id}>
            {o.nombre}
          </option>
        ))}
      </select>
    </label>
  )
}
