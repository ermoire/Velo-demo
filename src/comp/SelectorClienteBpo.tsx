// Selector «Cliente» del equipo BPO: elige una de las 4 firmas o todas. Lo comparten las pantallas /bpo/*
// (la elección vive en la sesión, ver src/datos/cliente-bpo.ts). Va en la barra superior o en la fila de filtros.
// Trae su propio estilo (SelectorClienteBpo.css): React 19 sube el <style href> al <head> una sola vez aunque haya
// varios selectores. Con este selector en pantalla, public/gn.js no dibuja su filtro «Cliente» (uno solo por pantalla).
import { opcionesClienteBpo, useClienteBpo } from '@/datos/cliente-bpo'
import css from './SelectorClienteBpo.css?inline'

export type VarianteSelectorClienteBpo = 'linea' | 'caja' | 'apilado'

export default function SelectorClienteBpo({
  className = '',
  variante = 'linea',
}: {
  className?: string
  variante?: VarianteSelectorClienteBpo
}) {
  const [elegido, elegir] = useClienteBpo()
  const clases = [
    'sel-cliente-bpo',
    variante === 'linea' ? '' : `sel-cliente-bpo--${variante}`,
    className,
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <label className={clases}>
      <style href="sel-cliente-bpo" precedence="medium">
        {css}
      </style>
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
