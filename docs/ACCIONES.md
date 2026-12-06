# Acciones en sesión y exportar

Los botones que «guardan» (aprobar, responder, enviar, guardar, marcar hecho, crear, pedir…) **cambian la pantalla**
y ofrecen **Deshacer**, como los `.dc.html`. No hay backend: el cambio vive en `sessionStorage` mientras la pestaña
esté abierta. Sobrevive a navegar entre pantallas y lo ve cualquier pantalla que lea la misma clave.
Nunca se muestra «Esta acción no está disponible».

Código: `src/comp/sesion.ts` (almacén, acciones, hooks, claves compartidas), `src/comp/exportar.ts` (CSV/XLSX),
`src/comp/EstadoAccion.tsx` (pastilla «Enviada · ahora»), `src/comp/Aviso.tsx` (el `<Toaster>` único).
Pruebas: `src/comp/sesion.test.ts`, `src/comp/exportar.test.ts`.

Ejemplos migrados (cópialos):

| Pantalla | Qué hace | Dónde |
| --- | --- | --- |
| `/cliente/clivalidar` | Responder una pregunta → pasa a «Respondida · varenne la revisa», con la respuesta y «Tú respondiste · ahora» en la actividad | `CliValidar.tsx` + `CliValidar.logica.ts` (clase DCLogic: recibe el mapa por props) |
| `/bpo/precios` (y `/cliente/precios`, mismo cuerpo) | Aprobar / rechazar con motivo el ajuste propuesto (cuatro ojos, solo BPO), pedir precio al proveedor, enviar ticket; exportar a Excel (histórico, selección, comparación) | `src/comp/PreciosCuerpo.tsx` |
| `/cliente/movimientos` | «Exportar» del histórico → CSV con filtros y orden, todas las páginas | `Movimientos.tsx`, `exportarHistorico` |

## 1. Reglas

1. **Texto en pasado y concreto**: «Precio aprobado», «Respuesta enviada a varenne · Q-1042», «Ticket T-0419 abierto».
   Una línea opcional de `detalle` dice la consecuencia («Un analista la revisa antes de cerrar.»).
2. **El cambio va al almacén**, no solo a `useState`: si no, desaparece al navegar y «Deshacer» no puede revertirlo
   desde otra pantalla (el aviso sigue visible al cambiar de ruta).
3. **Los datos de origen no se tocan**: la pantalla pinta `origen + cambios de la sesión`. Guarda solo el delta
   (p. ej. `{ texto, personaId, en }` de la respuesta), nunca la fila entera.
4. **La pantalla cambia**: el estado de la fila, el contador, el panel («Ajuste aprobado · hace 2 min»), el botón
   que ya no se ofrece. Si nada visible cambia, la acción parece de mentira.
5. **Deshacer revierte exactamente lo hecho** y solo eso (los mapas lo hacen por entidad).
6. Validaciones como en el `.dc.html` (textarea vacía, motivo mínimo) **antes** de `hacer`.
7. Horas: `Date.now()` real, mostrado con `haceCuanto` («ahora», «hace 2 min»). No inventes fechas de datos.
8. Sin cifras nuevas: una acción no recalcula montos; si hace falta una cifra, que salga de `src/datos/**`.

## 2. API

```ts
import {
  hacer, accionHecha, deshacerHecho,              // acciones y avisos
  useSesion, useMapa, useHistorial, useAhora,     // hooks
  definirMapa, cambiarSesion,                     // colecciones y valores
  leerSesion, escribirSesion, suscribirSesion,    // acceso directo (código no React)
  haceCuanto, ultimoHecho, registroSesion,
  RESPUESTAS_PREGUNTAS, DECISIONES_AJUSTE, PEDIDOS_PRECIO, TICKETS, siguienteTicket, // claves compartidas
} from '@/comp/sesion'
```

### `hacer(accion): Hecho`

```ts
hacer({
  texto: 'Justificación guardada',          // aviso, en pasado
  detalle?: 'La ve el Head del BPO',        // segunda línea opcional
  aplicar: () => escribirSesion(...),       // hace el cambio
  deshacer?: () => escribirSesion(...),     // sin ella no hay botón «Deshacer»
  clave?: 'gerencial.justificaciones',      // para historial / <EstadoAccion>
  entidad?: 'CTA-0042',
  textoDeshecho?: 'Justificación retirada', // aviso al deshacer (por omisión «Deshecho: …»)
})
```

Casi siempre basta con los atajos de abajo, que arman `aplicar` y `deshacer` solos.

### Mapas por entidad (lo más común)

```ts
// Una vez, a nivel de módulo (en sesion.ts si la leen dos pantallas o más):
interface Justificacion { texto: string; personaId: string; en: number }
export const JUSTIFICACIONES = definirMapa<Justificacion>('gerencial.justificaciones')

// En el componente:
const justif = useMapa(JUSTIFICACIONES)          // Record<id, Justificacion>, se repinta al cambiar
const j = justif[cuenta.id]                      // undefined = como viene en los datos
JUSTIFICACIONES.hacer(
  cuenta.id,
  { texto, personaId: HEAD_ID, en: Date.now() },
  'Justificación guardada',
  { detalle: cuenta.nombre },
)
JUSTIFICACIONES.hacer(cuenta.id, undefined, 'Justificación borrada')   // quitar, también con Deshacer
JUSTIFICACIONES.poner(id, valor)                 // sin aviso (estado que debe persistir pero no es acción)
```

Deshacer de `mapa.hacer` restaura **solo esa entidad** a su valor previo: si respondiste Q-1 y Q-2, deshacer Q-1 deja Q-2.

### Un valor entero

```ts
const { valor, set, hacer, ultimo, historial } = useSesion<boolean>('cliente.cubo.guardado', false)
hacer(true, 'Cubo guardado')     // aviso + Deshacer (vuelve al valor anterior)
set(false)                       // sin aviso
```

`cambiarSesion(clave, inicial, siguiente, texto, opciones)` es lo mismo fuera de React.

### Solo aviso

```ts
accionHecha('Enlace copiado')                          // sin Deshacer, sin cambio de datos
accionHecha('Recordatorio programado', { detalle: '…' })
```

Úsalo solo cuando la acción no cambia datos de la pantalla (copiar, imprimir, descargar).

### `<EstadoAccion>` y la hora relativa

```tsx
import EstadoAccion from '@/comp/EstadoAccion'
<EstadoAccion texto="Enviada" en={r.en} tono="c-resp" />            // «Enviada · ahora»
<EstadoAccion texto="Guardada" clave={JUSTIFICACIONES.clave} entidad={id} />  // toma la hora del historial
```

Pastilla `.chip` (toma el estilo de cada pantalla; `tono` = `c-ok`, `c-wait`, `c-resp`, `c-err`, `c-none`…). Se
renueva sola cada 30 s. Para texto suelto: `haceCuanto(en, useAhora())`.

### Pantallas con lógica DCLogic (`*.logica.ts`)

La clase no puede usar hooks. Lee el mapa en el `.tsx` y pásalo por props; la clase superpone y escribe con el mapa:

```tsx
// Pantalla.tsx
const respuestas = useMapa(RESPUESTAS_PREGUNTAS)
const ahora = useAhora()
const dc_ = useDC(Component, { ...props, respuestas, ahora })
```

```ts
// Pantalla.logica.ts
conSesion() {                              // origen + cambios de la sesión
  const resp = this.props.respuestas || {}
  return this.state.vs.map((v) => (resp[v.id] ? { ...v, si: 1, reply: resp[v.id].texto } : v))
}
send() { RESPUESTAS_PREGUNTAS.hacer(T.id, { texto, personaId: USUARIO_ID, en: Date.now() }, 'Respuesta enviada a varenne · ' + T.id) }
```

Quita el `toast`/`canUndo`/`last`/`undo` heredado del `.dc.html` y su `<div className="toast">`: el aviso y el
Deshacer los pone `hacer`. (Un snackbar local que no cambia datos —«Selección quitada»— puede quedarse.)

## 3. Claves compartidas

Toda clave que lean dos pantallas o más se declara en `src/comp/sesion.ts` con su tipo y se lista aquí. Las de una
sola pantalla pueden vivir en ella, con prefijo de ruta (`cliente.cubo.guardado`, `bpo.qa.revisadas`).
En `sessionStorage` quedan como `varenne:<clave>`.

| Constante | Clave | Valor por id | Escribe | Debería leer |
| --- | --- | --- | --- | --- |
| `RESPUESTAS_PREGUNTAS` | `preguntas.respuestas` | código de pregunta → `{ texto, personaId, en }` | `/cliente/clivalidar` | `/cliente/preguntas`, `/cliente/cliestado`, `/cliente/main` (pendientes), BPO `/bpo/proceso`, `/bpo/qa`, `/bpo/main` (pregunta respondida por la firma) |
| `DECISIONES_AJUSTE` | `precios.ajustes` | id de instrumento → `{ estado: 'Aprobado'｜'Rechazado', personaId, motivo?, en }` | `/bpo/precios` | `/cliente/precios` (ya), `/bpo/qa`, Activos (ficha), Monitor «por aprobar» |
| `PEDIDOS_PRECIO` | `precios.pedidos` | id de instrumento → `{ proveedor, personaId, en }` | Precios (los dos lados) | QA de precios, Activos |
| `TICKETS` | `tickets` | número (`siguienteTicket()` → `T-0419`…) → `{ numero, titulo, detalle?, urgente?, origen, referencias, lado, en }` | Precios («Abrir ticket» / «Pedir ticket a varenne») | `/cliente/clisolic`, `/bpo/proceso`, barra «Tickets» |

Quien agregue una clave compartida nueva: `definirMapa<Tipo>('dominio.cosa')` en `sesion.ts`, una fila en esta tabla
y una prueba si la lógica de superponer no es trivial. Personas: `personaId` es un id de `personas` en los datos
(cliente: `USUARIO_ID` de `@/datos/vistas-barra`; BPO: `HEAD_ID`/`ANALISTA_ID` de `@/datos/vistas-bpo`), y cada
lado lo muestra a su modo («Tú» en el cliente).

Contadores que dependen de la sesión (p. ej. «3 esperan tu respuesta» en el menú): leen el mismo mapa con `useMapa` y
restan lo respondido. No guardes contadores: se derivan.

## 4. Exportar

```ts
import { exportarCSV, exportarXLSX, hojaContexto, descargarTexto, type Columna } from '@/comp/exportar'

const columnas: Columna<FilaMovimiento>[] = [
  { titulo: 'Fecha', valor: (f) => f.fecha },       // el texto que se ve (es-CL, «MM CLP»…)
  { titulo: 'Monto', valor: (f) => f.monto },
]
exportarCSV('Movimientos de noviembre', columnas, filasVisibles)
// → descarga varenne-movimientos-de-noviembre.csv y avisa «CSV descargado · 42 filas · …»
exportarXLSX('Precios seleccionados', columnas, filas, [hojaContexto([['Alcance', '3 instrumentos'], ['Corte', '30-11-2026']])])
descargarTexto('varenne-nota.txt', texto)
```

- Exporta **lo que se ve**: con los filtros y el orden aplicados y **todas las páginas** (si la vista pagina, pide
  la vista sin paginar, como `exportarHistorico` en Movimientos).
- Celdas como se ven en pantalla (strings ya formateados). Un `number` se escribe como número en el .xlsx.
- CSV: BOM UTF-8, separador `;`, CRLF (Excel es-CL lo abre bien). XLSX: OOXML mínimo sin librerías, una hoja por
  tabla, encabezado en negrita y fijo, `hojaContexto` para alcance y corte.
- `{ aviso: false }` como último argumento descarga sin aviso.
- Las tablas con `data-vk` ya tienen el menú de `gn.js` (CSV / Excel / «Exportar esta pantalla», PDF y copiar enlace),
  que lee el DOM y descarga de verdad: ya no se intercepta (se borró `src/comp/useAcciones.ts`).

## 5. Migrar `avisarAccion`

`avisarAccion` sigue exportada desde `@/comp/Aviso` por compatibilidad, pero ya no dice «no está disponible»:
como manejador de clic avisa «Listo · <texto del botón>»; llamada sin argumentos, «Listo». **No cambia nada en la
pantalla**, así que cada uso debe migrarse:

| Antes | Después |
| --- | --- |
| `onClick={avisarAccion}` en «Aprobar», «Enviar», «Guardar», «Marcar hecho»… | `onClick={() => MAPA.hacer(id, valor, 'Aprobado · …')}` y la pantalla pinta `MAPA` encima del origen |
| `avisarAccion()` dentro de una clase `*.logica.ts` | mapa por props (sección 2) y `MAPA.hacer(...)` en el método |
| «Exportar» / «Descargar» | `exportarCSV` / `exportarXLSX` con las filas visibles |
| «Copiar enlace», «Imprimir» | hacerlo (`navigator.clipboard.writeText`, `window.print()`) y `accionHecha('Enlace copiado')` |
| Algo que de verdad necesitaría un tercero (enviar correo real) | registrar el envío en la sesión («Enviado a la familia Arancibia · ahora») con Deshacer |

`avisarAccion(texto, { detalle })` con texto equivale a `accionHecha(texto, { detalle })`.
Comprobación: `grep -rn avisarAccion src/pantallas/<lado>/<Pantalla>*` debe quedar vacío al terminar una pantalla.

## BPO · Monitor (`/bpo/gerencial`) y Conciliación (`/bpo/conciliacion`)

Multi-cliente: las dos pantallas leen `useClienteBpo()`; con «Todos los clientes» muestran el bosque de las 4 firmas
(totales por firma) y al elegir una bajan a familia → cuenta → detalle. Todo id que cruza firmas es `claveGlobal`.
Contexto por firma en `src/datos/bpo-contexto.ts`: `ctxBpo(firmaId)`, `ctxsBpo(ids)`, `ctxDeClave(clave)` y
`colaConSesion(ctx, { decisiones, asignaciones, familias })` (la cola con la sesión encima; probado en
`Gerencial.multicliente.test.ts`).

Claves compartidas nuevas (en `sesion.ts`, por `claveGlobal(firmaId, código del ítem de la cola)`):

| Constante | Clave | Valor por id | Escribe | Debería leer |
| --- | --- | --- | --- | --- |
| `DECISIONES_COLA` | `cola.decisiones` | `{ estado: 'Aprobada'｜'Devuelta', instruccion?, personaId, en }` | Monitor (alerta «Aprobar propuesta» / «Devolver con instrucción») | `/bpo/main`, `/bpo/proceso`, `/bpo/qa` (ítem resuelto o devuelto) |
| `ASIGNACIONES_COLA` | `cola.asignaciones` | `{ personaId, porId, en }` | Monitor («Tomar el caso», «Reasignar») | `/bpo/main`, `/bpo/proceso` (responsable del caso) |

Claves locales: `bpo.gerencial.carteras` (`CARTERAS_REASIGNADAS`, familia global → `{ personaId, en }`, «Reasignar
cartera» del equipo; mueve los casos BPO de esa familia) y `bpo.conciliacion.preguntas` (`PREGUNTAS_CONCILIACION`,
cuenta-día global → `{ texto, personaId, en }`, pregunta al cliente preparada desde el panel de una diferencia).

Filtros por URL de Conciliación: `/bpo/conciliacion?cliente=ORG-EJ-02&familia=F02&cuenta=CTA-003` (ids locales de la
firma). `filtrosDeUrl(search)` los lee (familia y cuenta sin cliente válido no aplican) y `urlDeFiltros(...)` los
reescribe con `history.replaceState` al cambiar filtros. Con cuenta, se abre sola su diferencia. El Monitor arma el
enlace con `urlConciliacion(firmaId, familiaId, cuentaId)` («Abrir en Conciliación»).

Exportar: «Exportar flujo completo · Excel» (hoja por etapa + contexto), «Descargar ficha del archivo» (CSV) y la
exportación de la tabla de Conciliación (`data-vk`).
