import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react'

// Equivalente de <sc-raw-select>: un <select> nativo cuyas <option> traen `data-sel`.
function marcada(nodos: ReactNode): string | undefined {
  for (const n of Children.toArray(nodos)) {
    if (!isValidElement(n)) continue
    const el = n as ReactElement<{ children?: ReactNode; value?: string; 'data-sel'?: unknown }>
    if (el.props['data-sel']) return String(el.props.value ?? '')
    const dentro = marcada(el.props.children)
    if (dentro !== undefined) return dentro
  }
  return undefined
}

export default function RawSelect({ children, ...resto }: SelectHTMLAttributes<HTMLSelectElement>) {
  const valor = marcada(children)
  return (
    <select {...resto} value={valor ?? ''} onChange={resto.onChange ?? (() => {})}>
      {children}
    </select>
  )
}
