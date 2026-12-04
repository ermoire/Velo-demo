/// <reference types="vite/client" />
import 'react'

declare module 'react' {
  // Propiedades personalizadas CSS (--x) en `style`, como las usan las pantallas de Velo.
  interface CSSProperties {
    [propiedad: `--${string}`]: string | number | undefined
  }
}
