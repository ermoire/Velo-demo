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

### Sesión por firma (regla única)

Los ids de los datos (F01, C01, CTA-001, MOV-…, Q-1042, T-0419) se repiten entre las 4 firmas. La separación la hace
**el almacén**, en un solo lugar (`claveAlmacen` en `src/comp/sesion.ts`), no cada pantalla:

1. **Cliente (y toda clave no marcada): por firma activa.** `leerSesion`, `escribirSesion`, `useSesion`, `useMapa`,
   `definirMapa(…).hacer/poner` guardan en `varenne:<clave>@<firma activa>`. Lo hecho en Quillay no aparece en
   Arrayán y sigue ahí al volver a Quillay. El registro de acciones (historial, `<EstadoAccion>`, `ultimoHecho`)
   también es por firma (`_registro`). Una pantalla nueva no tiene que hacer nada.
2. **BPO: claves globales con ids `claveGlobal(firmaId, id)`.** El BPO mira las 4 firmas a la vez y al bajar a una
   recarga en ella; sus mapas deben sobrevivir a eso. Son globales: toda clave que empiece por `bpo.` y los mapas
   declarados con `definirMapa(clave, { global: true })`. En ellos **cada id va con `claveGlobal(firmaId, id)`**
   («ORG-EJ-02/INC-0412»). Sus acciones van al registro global `bpo._registro`; `registroSesion()` y `useHistorial`
   unen los dos.
3. **Mercado: global.** Los ids de instrumento son los mismos en todas las firmas (maestro de activos y precios), así
   que `precios.*` y `activos.*` son globales y van por id de instrumento.

Claves globales hoy: `bpo.*`, `precios.ajustes`, `precios.pedidos`, `activos.atributos`, `activos.atributos.definidos`,
`activos.altas`, `activos.decisiones`, `activos.documentos` (mercado); `movimientos.decisiones`,
`movimientos.seguimientos`, `cola.resoluciones`, `cola.solicitudes`, `cola.decisiones`, `cola.asignaciones`,
`cierre.valorizacion`, `qa.decisiones`, `estructura.cambios`, `auditoria.senales` (BPO o compartidas con el BPO, por
`claveGlobal`/`idEnFirma`). Todo lo demás es por firma.

- Clave nueva de una pantalla del cliente: `definirMapa('cliente.<pantalla>.<cosa>')`, ids locales. Nada más.
- Clave nueva del BPO: prefijo `bpo.` (o `{ global: true }` si la comparte con el cliente) e ids con `claveGlobal`.
- El cliente lee una clave global del BPO con `claveGlobal(firmaActiva(), id)` (p. ej. `DECISIONES_MOVIMIENTO`).
- `idEnFirma` / `deFirma` / `idsDeFirma` siguen funcionando; en claves del cliente el prefijo ya es redundante.
- Pruebas: `src/comp/sesion.firma.test.ts` (Quillay → Arrayán → Quillay, deshacer, globales del BPO).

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
En `sessionStorage` quedan como `varenne:<clave>@<firma activa>`, o `varenne:<clave>` si la clave es global
(ver «Sesión por firma» más abajo).

| Constante | Clave | Valor por id | Escribe | Debería leer |
| --- | --- | --- | --- | --- |
| `RESPUESTAS_PREGUNTAS` | `preguntas.respuestas` | código de pregunta → `{ texto, personaId, en }` | `/cliente/clivalidar` | `/cliente/preguntas`, `/cliente/cliestado`, `/cliente/main` (pendientes), BPO `/bpo/proceso`, `/bpo/qa`, `/bpo/main` (pregunta respondida por la firma) |
| `DECISIONES_AJUSTE` | `precios.ajustes` | id de instrumento → `{ estado: 'Aprobado'｜'Rechazado', personaId, motivo?, en }` | `/bpo/precios` | `/cliente/precios` (ya), `/bpo/qa`, Activos (ficha), Monitor «por aprobar» |
| `PEDIDOS_PRECIO` | `precios.pedidos` | id de instrumento → `{ proveedor, personaId, en }` | Precios (los dos lados) | QA de precios, Activos |
| `TICKETS` | `tickets` | número (`siguienteTicket()` → `T-0419`…) → `{ numero, titulo, detalle?, urgente?, origen, referencias, lado, en }` | Precios («Abrir ticket» / «Pedir ticket a varenne») | `/cliente/clisolic`, `/bpo/proceso`, barra «Tickets» |
| `CUBOS_GUARDADOS` | `cubo.guardados` | `CB-001`… (`siguienteId(CUBOS_GUARDADOS, 'CB')`) → `{ nombre, config: ConfigCubo, origen, personaId, en }` | `/cliente/cubo`, `/cliente/cuboops` («Guardar cubo», renombrar, borrar) | los dos cubos (ya) |
| `REPORTES_CUBO` | `cubo.reportes` | `RP-001`… → mismo tipo que un cubo guardado | los dos cubos («Convertir en reporte», descartar) | Reporting (`/cliente/cartola`) |
| `GESTION_MOVIMIENTOS` | `movimientos.gestion` | id de movimiento → `{ estado?: 'done'｜'pend'｜'q', tipo?, pregunta?, justificacion?, revisado?, recordado?, aviso?, personaId, en }` | `/cliente/movimientos` | `/bpo/movimientos`, `/bpo/qa`, cierre (`/cliente/main`) |

Como toda clave no global, se guardan por firma activa (`varenne:cubo.guardados@ORG-EJ-02`): los ids son locales a
cada firma (docs/DATOS-FIRMAS.md) y lo hecho con una no debe aparecer en otra. (`porFirma` ya no existe: lo hace el
almacén.)

| `TICKETS` | `tickets` | número (`siguienteTicket()` → `T-0419`…) → `{ numero, titulo, detalle?, urgente?, origen, referencias, lado, en, familia?, tipo? }` | Precios («Abrir ticket» / «Pedir ticket a varenne»), `/cliente/clisolic` («Nueva solicitud», con `familia` y `tipo`) | `/cliente/clisolic` y `/cliente/cliestado` (ya: las de `lado: 'cliente'`), `/bpo/proceso`, barra «Tickets» |
| `SEGUIMIENTO_SOLICITUDES` | `solicitudes.seguimiento` | id de solicitud (`SUP-0414`, `T-0419`) → `{ pasos: [{ tipo: 'respuesta'｜'mensaje'｜'reabrir', texto?, en }] }` | `/cliente/clisolic` (responder, escribir, reabrir; Deshacer quita solo el último paso) | `/cliente/cliestado` (ya), `/bpo/proceso` |

### Mensajes, Mis solicitudes y Estado del servicio (cliente)

- `/cliente/preguntas` (Mensajes): las tarjetas de pregunta del canal escriben `RESPUESTAS_PREGUNTAS` («Confirmar…» responde
  «Sí, confirmo»; «Aclarar» abre un cuadro de respuesta; «Revisar» y «Adjuntar…» abren el selector de archivos y responden
  «Adjunto: <archivo>»). Lo respondido aquí se ve respondido en `/cliente/clivalidar`, en `/cliente/cliestado` y en el
  contador del menú (y al revés). Claves propias (`Preguntas.sesion.ts`): `cliente.mensajes.enviados` (canal → mensajes
  enviados), `cliente.mensajes.canales` (canales internos nuevos), `cliente.mensajes.automatizaciones` (interruptores).
  Los canales internos (`ops-cierres`, `varenne-soporte` y los nuevos) tienen su propio hilo.
- `/cliente/clisolic`: origen + sesión en `CliSolic.sesion.ts` (`solicitudesConSesion`), que usa también `/cliente/cliestado`.
- Menú del cliente: `contadoresMenu(respondidas)` resta las preguntas respondidas en la sesión (tickets y canales).

| `DECISIONES_MOVIMIENTO` | `movimientos.decisiones` | `claveGlobal(firmaId, movId)` → `{ accion: 'registrado'｜'por_liquidar'｜'pregunta', tipo?, destino?, texto?, personaId, en }` | `/bpo/movimientos` | `/cliente/movimientos` (con `claveGlobal(firmaActiva(), id)`), `/bpo/proceso` |
| `SEGUIMIENTOS_MOVIMIENTO` | `movimientos.seguimientos` | `claveGlobal(firmaId, movId) + ':recordatorio'｜':aviso'` → `{ tipo, personaId, en }` | `/bpo/movimientos` | — |

| `RESOLUCIONES_CASO` | `cola.resoluciones` | `claveGlobal(firmaId, código)` → `{ modo: 'justificado'｜'tarea'｜'escalado', destino?, clase, causa, texto, evidencia, personaId, en }` | `/bpo/proceso` (panel del caso) | `/bpo/main` (bosque, pendientes), `/bpo/conciliacion`, `/bpo/qa`, `/bpo/equivalencias` |
| `SOLICITUDES_FAMILIA` | `cola.solicitudes` | `claveGlobal(firmaId, código)` → `{ texto, personaId, en }` | `/bpo/proceso` («Solicitar a la familia», «Enviar a la familia») | `/cliente/cliestado`, `/cliente/clivalidar` |
| `ENVIOS_VALORIZACION` | `cierre.valorizacion` | id de firma → `{ cartolas: ids de cuenta-día, personaId, en }` | `/bpo/proceso` (paso «Pase a valorización») | `/bpo/main` y bosque de `/bpo/proceso` (ya), Monitor |

| `CARTOLAS_BPO` | `bpo.cartolas` | `claveGlobal(firma, cuenta-día)` → `EstadoCartola` (`ap`, `dev`, `add`, `esc`, `rel`, `resp`) | Slide de cartola (`/bpo/cartola` y la misma slide en Mi día, Proceso y Monitor) | Lista de casos de `/bpo/cartola`; Mi día y Monitor (liberadas, escaladas) |

| `DECISIONES_QA` | `qa.decisiones` | `claveGlobal(firmaId, idExcepción)` (`ORG-EJ-01/p-INS-003`) → `{ estado: 'jus'｜'fix'｜'esc'｜'open', motivo?, personaId, en }` | `/bpo/qa` (una a una o «Aceptar las N abiertas con justificación», `decidirVarias` en `QA.universo.ts`) | `/bpo/riesgos` (excepciones abiertas y aceptadas por cliente) |

| `ESTRUCTURA_CAMBIOS` | `estructura.cambios` | `claveCambio(firma, id)` (`ORG-EJ-01/EC-0001`) → `RegistroCambio` `{ id, firmaId, cambio, resumen, personaId, en, estado: 'propuesto'｜'aprobado'｜'rechazado', revision? }` | `/cliente/posiciones` (cajón «Editar estructura»; «Retirar») · `/bpo/posiciones` (aprobar / rechazar con motivo) | las dos Posiciones (superponen con `estructuraConCambios`); podrían leerlo Cartola 360 y Carteras |

| `TICKETS` | `tickets` | número (`siguienteTicket()` → `T-0419`…) → `{ numero, titulo, detalle?, urgente?, origen, referencias, lado, en }` | Precios («Abrir ticket» / «Pedir ticket a varenne»), Activos («Pedir ticket»; `origen` `/bpo/activos` o `/cliente/activos`) | `/cliente/clisolic`, `/bpo/proceso`, barra «Tickets» |
| `ATRIBUTOS_ACTIVO` | `activos.atributos` | id de instrumento → `{ valores: { [atributo]: valor }, quien, en }` | Activos › Atributos (los dos lados) | Activos › Histórico (ya) |
| `ATRIBUTOS_DEFINIDOS` | `activos.atributos.definidos` | clave del atributo → `{ name, tipo, opciones, quien, en }` | Activos › «Nuevo atributo» | Activos › Atributos |
| `ALTAS_ACTIVO` | `activos.altas` | `ALTA-xx` o `C-Mxx` → `{ f, maker, at, st: 'b'｜'p', hist, chg?, en }` (borrador, propuesta o cambio de condición) | Activos › Altas y cambios; ficha › Condiciones («Proponer cambio») | Activos (ficha: «Cambio por aprobar» o el valor nuevo) |
| `DECISIONES_ALTA` | `activos.decisiones` | id de alta o cambio → `{ estado: 'Aprobada'｜'Rechazada'｜'Publicada'｜'Retirada', quien, motivo?, en }` | Activos › Altas y cambios (aprueba otra persona; rechazar pide motivo) | Activos, Monitor «por aprobar» |
| `DOCUMENTOS_ACTIVO` | `activos.documentos` | id de instrumento → `[{ nombre, bytes, quien, en }]` | Activos › ficha › «Subir documento» | Activos (ficha) |

Claves de una sola pantalla: `bpo.cubo.guardados` y `bpo.cubo.reportes` (`src/pantallas/bpo/Cubo.sesion.ts`, por
`claveCubo(alcance, moneda, filas, columnas, periodo)`): «Guardar cubo» y «Convertir en reporte» en `/bpo/cubo`.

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

## 6. Cierre de hoy, Operación y Calidad y SLA (cliente)

Clave nueva en `sesion.ts`:

| Constante | Clave | Valor por id | Escribe | Leen |
| --- | --- | --- | --- | --- |
| `DECISIONES_CIERRE` | `cierre.decisiones` | id de familia → `{ accion: 'confirmar'｜'cliente'｜'enviar'｜'responder', codigo, texto?, personaId, en }` | `/cliente/main` (caso sin pregunta abierta) | `/cliente/main`, `/cliente/operacion`, `/cliente/cierresla`, menú «Cierre de hoy · por revisar» |

- En el panel de `/cliente/main`, «Confirmar varenne», «Confirmar cliente», «Enviar al cliente» y «Enviar respuesta» (textarea
  obligatoria) escriben en `RESPUESTAS_PREGUNTAS[codigo]` si el caso es una pregunta abierta de la firma (la ven Tickets, el BPO,
  Operación y SLA) y en `DECISIONES_CIERRE[familia]` si no. Al reabrir el caso se ve «Tú … · ahora» y «Retirar».
- La superposición es pura y probada: `src/datos/cierre-sesion.ts` (`filasConSesion`, `preguntasConSesion`, `pendientesConSesion`,
  `contadoresConSesion`). Una familia vuelve a «En proceso» con una decisión, o si esperaba respuesta y respondiste todo lo suyo.
- `contadoresMenu(ses?)` y `pendientesBarra(ses?)` (`vistas-barra.ts`) aceptan la sesión; `MenuCliente` y `MenuPendientes` la
  pasan, así que el menú, la campana, Main, Operación y SLA dicen la misma cifra.
- Exportar: la tabla de Main y «Exportar informe» de SLA usan el menú de `gn.js` (descarga real CSV/Excel).

## 7. Cubo y Movimientos (cliente)

- **Cubo** (`/cliente/cubo`, `/cliente/cuboops`, `src/pantallas/cliente/Cubo.guardados.tsx`): «Guardar cubo» abre un
  diálogo con el nombre que propone el `.dc.html` (valida vacío, largo y repetido); el cubo queda en «Cubos guardados»
  con Abrir (rearma dimensiones, moneda, modo, métricas y período: `abrirConfig` en la lógica), Renombrar y Borrar, todo
  con Deshacer. El botón pasa a «Cubo guardado» cuando la vista actual ya está guardada. «Convertir en reporte» crea un
  borrador `RP-00x` («Reporte en borrador»), listado con «Abrir en Reporting», «Ver el cubo» y «Descartar». Los dos cubos
  comparten la lista. «Exportar este cubo a Excel» y «Exportar registros a Excel» descargan .xlsx con lo visible.
- **Movimientos** (`Movimientos.sesion.ts`): Registrar (clasificar con el tipo elegido → «Cuadrado»), Preguntar al
  cliente / al custodio (formulario con validación → «En pregunta»), Marcar por liquidar, Recordar, Avisarme si no llega,
  Marcar revisado y Justificar (en toda ficha). Las vistas de `vistas-movimientos.ts` aceptan un `ajuste` opcional
  (`vistaLista(f, ajuste)`, `detalleMov(id, ajuste)`, `vistaHistorico(p, ajuste)`) y la pantalla pasa
  `ajustarCon(gestiones)`: fichas, lista, detalle, histórico y sus filtros cuentan con el estado nuevo. Los montos y el
  flujo de caja no cambian (lo registrado entra con la corrida siguiente; la pantalla lo dice). «Exportar» de la lista
  descarga un CSV con lo filtrado.

## 8. CRM, Propuestas y Login (cliente)

| Constante | Clave | Valor por id | Escribe | Lee |
| --- | --- | --- | --- | --- |
| `PROSPECTOS_CRM` (sesion.ts) | `crm.prospectos` | id `crm-n-…` → `{ nombre, nota, origen, monto, banqueroId, etapa, personaId, en }` | `/cliente/crm` («Nuevo prospecto») | `/cliente/crm`, `/cliente/propuestas` (sugerencias de «Familia o prospecto») |
| `ETAPAS_PROSPECTO` (sesion.ts) | `crm.etapas` | id de prospecto (`idDe(nombre)` o `crm-n-…`) → `{ etapa, personaId, en }` | `/cliente/crm` (selector «Mover a…» de cada tarjeta) | `/cliente/crm` |
| `ACTIVIDADES_CRM` (CRM.cuerpo.tsx) | `cliente.crm.actividades` | `crm-a-…` → `{ fecha, con, para, banqueroId, tipo: 'agendada'｜'registrada', personaId, en }` | «Agendar» / «Registrar actividad» | `/cliente/crm` |
| `REGISTROS_CRM` (CRM.cuerpo.tsx) | `cliente.crm.registros` | id de actividad → `{ nota, personaId, en }` | «Registrar» de una fila pendiente o vencida | `/cliente/crm` |
| `PROPUESTAS_NUEVAS` / `_EDICIONES` / `_ESTADOS` (Propuestas.cuerpo.tsx) | `cliente.propuestas.nuevas` / `.ediciones` / `.estados` | id de propuesta → alta, `{ perfilId, monto, nota }` o `{ estado, motivo? }` | «Nueva propuesta», «Editar», «Enviar a la familia», «Marcar aceptada/rechazada», «Volver a borrador» | `/cliente/propuestas` |

Lógica pura y probada: `CRM.sesion.ts` (embudo, agenda y contadores derivados: sin cambios reproducen el resumen del JSON),
`Propuestas.sesion.ts` (estados, acciones por estado, resumen, monto por clase = perfil × monto con decimal.js).
Login: «¿Olvidaste tu contraseña?» → pide el correo → «Revisa tu correo» (enlace que vence en 30 min); «reenvía el código»
avisa en la propia pantalla (hasta 3). Nada sale del navegador. El selector «Organización» del login y «Cambiar de
organización» del menú de cuenta (`CambiarOrganizacion` en BarraCliente.tsx) usan `elegirFirma`.
Las claves de sesión no llevan la firma: lo creado en una firma sigue en la sesión si se cambia de organización.

## 9. Ajustes (`/cliente/ajustes`, `/bpo/ajustes`)

Un solo cuerpo, `src/comp/AjustesCuerpo.tsx` (+ `AjustesCuerpo.css`); cada pantalla pone su barra y sus datos
(`src/pantallas/<lado>/Ajustes.datos.ts`: cliente = firma activa; BPO = su equipo, las 4 firmas de `FIRMAS` y los
custodios de todas). Lógica pura en `src/comp/ajustes.logica.ts` (probada en `ajustes.logica.test.ts`); estado en
`src/comp/ajustes.estado.ts`.

- **Lo personal** (selects, casillas, interruptores, textos) se guarda al cambiar: «Idioma: English (US) · guardado»
  con Deshacer. Volver al valor de origen borra la entrada.
- **Políticas con vigencia** (acuerdo, custodios, precios, conciliación, redondeo, comisiones, datos): lo cambiado
  queda como borrador («2 cambios sin proponer»); «Proponer nueva versión» pide motivo (≥ 10) y deja la propuesta
  «espera aprobación» con la sección bloqueada hasta «Retirar propuesta».
- Personas: cambiar rol (nunca sin administrador), invitar (nombre, correo válido y no repetido), retirar invitación.
  Seguridad: cerrar sesiones, desconectar el asistente, historial (CSV). Integraciones: conectar, probar, desconectar.
  Logo (SVG/PNG ≤ 1 MB), excepciones por familia, pie legal, tabla de rating (CSV), PDF de las versiones del acuerdo.
- Solicitudes a varenne (agregar custodio, exportación, borrado) abren además un ticket en `TICKETS`; Deshacer quita ambos.
- Temas: los seis de `gn.js` (localStorage `vk-theme`, se aplican en toda la app) con aviso y Deshacer.

Claves (una pantalla, por ámbito): `cliente.ajustes.<firmaId>.*` y `bpo.ajustes.*` con `valores`
(`sec|rótulo` → `{ valor, inicial, rotulo }`), `propuestas`, `sesiones`, `conexiones`, `roles`, `invitados`,
`solicitudes` y `seccion`. Escribe también en la compartida `TICKETS`.

## 10. Cartola, Carteras, Head y auditoría de cartera

Claves nuevas en `src/comp/sesion.ts`. Los ids de los datos son locales a cada firma (docs/DATOS-FIRMAS.md) y la
sesión sobrevive al cambio de firma, así que estas claves guardan cada entidad con id global `idEnFirma(firma, id)`
(«ORG-EJ-02/C01», el formato de `claveGlobal`) y cada pantalla lee solo lo suyo con `deFirma(mapa, firma)` /
`idsDeFirma(lista, firma)`.

| Constante | Clave | Valor por id | Escribe | Lee |
| --- | --- | --- | --- | --- |
| `ENVIOS_CARTOLA` | `cartola.envios` | `firma/alcance` → `{ alcance, nombre, familia, correo, periodo, moneda, mensaje?, formatos, personaId, en }` | `/cliente/cartola` («Enviar al cliente») | Cartola («Enviada a Familia X · ahora», «Reenviar»); CRM y Head podrían leerlo |
| `CIERRES_PUBLICADOS` | `cierres.publicados` | `firma/corrida` → `{ corrida, mes, personaId, en }` | `/cliente/head` («Aprobar y publicar») | Head (panel «Publicado», contador de la barra), Cartola (meta «cierre publicado por ti») |
| `CLAVE_CARTERAS_FAVORITAS` | `carteras.favoritas` | `string[]` de `firma/cartera` | `/cliente/carteras` (estrella) | Carteras (orden y filtro «Favoritas» del mapa), Cartola (grupo «Tus favoritas» del selector Alcance) |
| `DECISIONES_SENAL` | `auditoria.senales` | `firma/posición` → `{ tipo: 'justificada'｜'excepcion', texto, senal, carteraId, personaId, lado, en }` | `src/comp/AuditoriaCartera.tsx` | la misma auditoría en `/cliente/carteras` y `/bpo/carteras` (fila, grupo, resumen, linaje del proceso, evidencia) |

De una sola pantalla: `cliente.cartola.vistas` (`VISTAS_CARTOLA`, vistas guardadas, `firma/V-n` → `{ nombre, sel, en }`)
y `cliente.cartola.sel` (filtros vigentes de la Cartola, sin aviso) en `src/pantallas/cliente/Cartola.acciones.ts`.

- `AuditoriaCartera` recibe `lado` (`'cliente'` por omisión, `'bpo'` en /bpo/carteras: decide quién es «Tú»,
  `USUARIO_ID` o `HEAD_ID`) y `firma` (por omisión la activa; solo cambia el espacio de ids de las decisiones: la
  vista sigue leyendo los datos de la firma activa). Lógica pura y pruebas: `AuditoriaCartera.logica.ts`.
- Formularios: `src/comp/DialogoAccion.tsx` (`<dialog>` modal con validación antes de `onEnviar`; trae su CSS).
- Exportar: `exportarLibro(nombre, hojas)` (.xlsx de varias hojas, p. ej. la evidencia de auditoría) y
  `exportarPDF(nombre)` (diálogo de impresión con el título como nombre de archivo; cada pantalla trae su
  `@media print` que oculta barra, filtros, botones, paneles y avisos) en `src/comp/exportar.ts`. Cartola y Head
  exportan Excel y PDF con el menú «Exportar» de la barra (`data-vk-pgx`, gn.js).

## 11. BPO · Movimientos y Equivalencias (multi-cliente)

Las dos pantallas leen las 4 firmas (`@/datos/firmas`) y respetan el selector «Cliente» (`useClienteBpo`). Con «Todos los
clientes» muestran el bosque (una ficha por firma, clic para bajar a esa firma) y una columna «Cliente» en las tablas.
Todo id de la sesión es `claveGlobal(firmaId, id)`.

| Pantalla | Acción | Clave | Qué cambia |
| --- | --- | --- | --- |
| `/bpo/movimientos` | Registrar como (tipo) | `DECISIONES_MOVIMIENTO` | fila «Registrado» con el tipo elegido; fichas y bosque recuentan; «Volver a como venía» |
| | Preguntar al cliente / al custodio (texto ≥ 10) | `DECISIONES_MOVIMIENTO` | fila «En pregunta» con la pregunta en el panel |
| | Marcar por liquidar | `DECISIONES_MOVIMIENTO` | fila «Por liquidar» |
| | Recordar a la firma · Avisarme si no llega | `SEGUIMIENTOS_MOVIMIENTO` | pastilla «Recordatorio enviado · ahora» en lugar del botón |
| | Exportar (histórico) | — | CSV con filtros y orden, todas las páginas, con columna Cliente |
| `/bpo/equivalencias` | Proponer, Aprobar, Rechazar con motivo (≥ 10), «No sé · preguntar al cliente», Reabrir | `bpo.equivalencias.casos` (`EQ_CASOS`) | estado del caso en la cola, fichas (claves por resolver, esperan aprobación), bosque, historial y aviso «Ver en el monitor» |
| | Nueva equivalencia (evidencia obligatoria, sin duplicar llave) · Proponer corrección (versión nueva) · Aprobar / Rechazar / Retirar una manual | `bpo.equivalencias.manuales` (`EQ_MANUALES`) | regla «Por aprobar» en el repositorio, pestaña «Por aprobar» recuenta |
| | Aprobar / Rechazar con motivo una regla «por aprobar» del repositorio | `bpo.equivalencias.reglas` (`EQ_REGLAS`) | la regla pasa a Vigente o Rechazada, con quién y cuándo |
| | «Ver como» (propone / aprueba) | `bpo.equivalencias.rol` | estado de vista; cuatro ojos: quien propone no aprueba |

## 12. BPO multi-cliente · Mi día y Proceso del día

Las dos pantallas respetan el selector compartido «Cliente» (`SelectorClienteBpo`, en la cabecera):

- **Todos los clientes**: primero el bosque. Mi día muestra las 4 firmas (avance del cierre, cuentas-día liberadas,
  cartolas recibidas, casos abiertos, patrimonio en MM CLP, total) y los widgets suman las firmas visibles; Proceso
  muestra los tres pasos por firma (completitud, casuísticas, pase a valorización) con el total.
- **Un cliente**: Mi día baja a sus familias y, al abrir una, a cada cuenta-día con sus casos (`Main.bosque.tsx`,
  selectores en `Main.firmas.ts`, con `datosDe`, sin recargar). Proceso trabaja el proceso completo de esa firma: si
  no es la firma activa, la activa con `elegirFirma` (una recarga, porque `lectura.ts` lee una firma por carga).
- Lo hecho en la sesión se superpone en ambas (`estadoEfectivo`, `src/datos/cola-sesion.ts`): justificar un caso en
  Proceso lo saca de «por resolver», puede hacer pasar su cartola a valorización y libera la cuenta-día en el bosque
  de Mi día; el pendiente correspondiente aparece hecho («Justificado en Proceso del día · ahora»).

Acciones (todas con «Deshacer», en el aviso y en la pantalla):

| Pantalla | Acción | Clave |
| --- | --- | --- |
| `/bpo/proceso` | Justificar (exige descripción), crear tarea interna, escalar a la familia / supervisor / ambos | `RESOLUCIONES_CASO` |
| `/bpo/proceso` | «Solicitar a la familia» (paso 1) y «Enviar a la familia» (panel del mensaje) | `SOLICITUDES_FAMILIA` |
| `/bpo/proceso` | «Enviar N cartolas a valorización» (paso 4); la tabla marca «Enviada a valorización» | `ENVIOS_VALORIZACION` |
| `/bpo/proceso` | «Ver original» abre la cartola de la cuenta-día del caso | — |
| `/bpo/main` | Marcar pendiente hecho / reabrir | `bpo.midia.hechos` (mapa) |
| `/bpo/main` | Agregar y quitar pendiente propio; agregar evento a la agenda | `bpo.midia.propios`, `bpo.midia.agenda` |
| `/bpo/main` | «Volver a lo predeterminado» (widgets) | preferencia local, con Deshacer |
| `/bpo/main` y `/bpo/proceso` | «Exportar» del bosque (Excel / CSV de lo visible) | — |

## 13. Carteras y cartolas del BPO (multi-cliente)

`/bpo/carteras`, `/bpo/cartola360` y `/bpo/cartola` llevan el selector «Cliente» (`SelectorClienteBpo`). Con «Todos los
clientes» muestran el bosque (`src/comp/BosqueBpo.tsx` sobre `src/datos/bosque-bpo.ts`: las 4 firmas con totales y las 72
familias, o los casos de cartola, agrupados por cliente); al elegir un cliente, una familia o un caso se baja a su
detalle. El detalle lee la firma activa: `useFirmaBpo()` / `abrirEnFirma(firmaId, ruta)` (`src/comp/firma-bpo.ts`)
alinean la firma activa con el selector y recargan en esa firma cuando hace falta.

| Pantalla | Acción | Clave |
| --- | --- | --- |
| Slide de cartola | Aprobar / devolver (motivo obligatorio) una justificación, liberar precios, agregar justificación (descripción obligatoria), escalar (pedido obligatorio), reasignar (Head), liberar la cartola y retirar la liberación; «Descargar original» baja el CSV del archivo | `CARTOLAS_BPO` (compartida) |
| Carteras | Favoritas (estrella del panel de alcance); «Exportar cartolas» descarga un .xlsx (resumen + una hoja de posiciones por cartera) | `bpo.carteras.favoritas` (`claveGlobal(firma, cartera)` → boolean) |
| Cartola 360 | «Guardar vista» (alcance, período y moneda; se reaplica o se quita desde «Tus vistas»), «Enviar a revisión» del Head y «Retirar de revisión» | `bpo.cartola360.vistas`, `bpo.cartola360.revision` |
| Las tres, con «Todos los clientes» | «Exportar a Excel» del bosque (lo visible, con la búsqueda) | — |

## 14. /bpo/qa y /bpo/riesgos (multi-cliente)

- `/bpo/qa`: corregir y recalcular (→ «Corregida», nota en la pantalla), aceptar con justificación (≥ 10 caracteres),
  escalar al Head, reabrir; y aceptar en lote todas las abiertas que muestra el filtro (pestaña, control y cliente) con
  una justificación común, en un solo aviso con «Deshacer». Un ajuste aprobado en `/bpo/precios` (`DECISIONES_AJUSTE`)
  deja la excepción de precio como «Corregida · ajuste aprobado en Precios», salvo que haya una decisión de QA posterior.
- `/bpo/riesgos`: en cada insight, crear plan de acción (texto precargado con la recomendación + responsable),
  asignar responsable, descartar con motivo (≥ 10 caracteres) y reabrir. Clave local `bpo.riesgos.gestion`
  (`GESTION_RIESGOS` en `Riesgos.logica.ts`), por `claveGlobal(firmaId, idInsight)`. La línea «Excepciones de QA» y la
  columna del bosque leen `DECISIONES_QA`.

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

## 15. Estructura (Posiciones por estructura, ADR-058 · ADR-025)

`src/datos/estructura-edicion.ts` (lógica pura, probada en `estructura-edicion.test.ts`):

- `validarCambio(e, d, cambio) → Problema[]` — `{ campo, texto }` para mostrar junto al campo. Participación 0 < % ≤ 100,
  dueños ≤ 100 por ventana, sin ciclos, una persona no tiene dueños; reparto de cuenta ≤ 100 (menos es válido: el
  faltante se ve junto al total y abre un ítem de cola del cliente, `colaTitularidad`); un libro en una sola cuenta;
  cero o un portafolio por intervalo y de la misma relación; nombre único de perímetro. La nueva versión empieza después
  de la vigente y no antes del corte (no se edita el pasado).
- `aplicarCambio(e, cambio, id)` — cierra la versión vigente en `desde` (`validTo = desde`) y abre otra (`OWN-002.v2`,
  `BK-CTA-001-2.v2`, `RS-EC-0003`…). No toca la estructura de entrada.
- `efectoCambio(e, d, cambio)` — cifras antes → después (familia consolidada, portafolio, libro o perímetro) para la
  vista previa; `deltaEfectivo`, `resumenCambio`.
- `estructuraConCambios(e, d, registros)` — base + cambios en orden; el cliente aplica los no rechazados, el BPO los
  aprobados. Un cambio que ya no valida (dependía de otro deshecho) se omite y se avisa.

Tipos de `cambio`: `participacion_alta | participacion_cambio | participacion_cierre | reparto | libro_nuevo |
libro_portafolio | perimetro`. El menú cliente tiene «Datos › Estructura» → `/cliente/posiciones?panel=estructura`.
