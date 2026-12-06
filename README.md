# varenne · Velo · prototipo navegable

Prototipo de maquetación de **varenne** con las 40 pantallas de la dirección visual Velo (22 del cliente y 18 del equipo BPO).
Es un sitio estático: datos de ejemplo de la firma ficticia «Quillay Patrimonial», sin base de datos, sin login real y sin backend.
Las acciones (aprobar, responder, enviar, guardar…) cambian la pantalla dentro de la sesión del navegador y ofrecen «Deshacer»; lo hecho sigue ahí al navegar y lo ven las otras pantallas que leen el mismo dato. «Exportar» descarga un CSV o Excel con lo que se ve. Guía para pantallas: [`docs/ACCIONES.md`](docs/ACCIONES.md).

**Publicado en:** https://ermoire.github.io/Velo-demo/ (GitHub Pages; se actualiza en cada push a `main` con `.github/workflows/pages.yml`).
Auditoría de diseño, funciones y datos: `docs/AUDITORIA.md`.

## Cómo levantarlo

```bash
npm ci && npm run dev
```

Otros comandos: `npm run lint`, `npm run typecheck`, `npm test` (Vitest), `npm run build` y `npm run e2e` (Playwright: las 40 rutas a 1440, 768 y 390 px;
deja capturas en `docs/capturas/`). El sitio necesita que el servidor devuelva `index.html` para cualquier ruta (como `vite preview`).

## Rutas

`/` es un índice con las 40 pantallas en dos columnas (Cliente · Equipo BPO).

### Cliente

| Ruta | Pantalla |
|---|---|
| `/cliente/main` | O1 · Ops · Hoy |
| `/cliente/ajustes` | Ajustes |
| `/cliente/insights` | G0 · Gerencia · Insights (visión general + insights) |
| `/cliente/home` | G0 · Grow · Inicio y Ask varenne |
| `/cliente/preguntas` | G1 · Grow · Mensajes |
| `/cliente/crm` | G3 · Gerencial · CRM (en construcción) |
| `/cliente/cubo` | G3 · Grow · Cubo explorador |
| `/cliente/propuestas` | G4 · Gerencial · Propuestas (en construcción) |
| `/cliente/head` | H1 · Head o socio · Hoy |
| `/cliente/operacion` | O0 · Operación · Operación en vivo |
| `/cliente/cierresla` | O0 · Operación · Cierre · Calidad y SLA |
| `/cliente/carteras` | O2 · Ops · Carteras |
| `/cliente/cartola` | O3 · Operación · Cartolas · Cartola 360 completa |
| `/cliente/posiciones` | O4 · Operación · Cartolas · Posiciones |
| `/cliente/cuboops` | O7 · Ops · Cubo explorador |
| `/cliente/clivalidar` | O7 · Ops · Tickets |
| `/cliente/clisolic` | O8 · Ops · Mis solicitudes |
| `/cliente/cliestado` | O9 · Ops · Estado del servicio |
| `/cliente/precios` | D1 · Datos · precios |
| `/cliente/activos` | D2 · Datos · activos |
| `/cliente/movimientos` | D3 · Datos · movimientos |
| `/cliente/login` | Acceso · portal de clientes |

### Equipo BPO

| Ruta | Pantalla |
|---|---|
| `/bpo/main` | 1 · Asistente · Mi día |
| `/bpo/ajustes` | Ajustes |
| `/bpo/proceso` | 0 · Asistente · Proceso del día |
| `/bpo/gerencial` | 2 · Head del BPO · Monitor de la operación |
| `/bpo/riesgos` | 3 · Vista gerencial · Riesgos e insights |
| `/bpo/flujo` | 4 · Motor de ingesta · Flujo de ingesta |
| `/bpo/conciliacion` | 4b · Conciliación · control del proceso y resultado por posición |
| `/bpo/qa` | 4c · QA · precios, rentabilidades y posiciones |
| `/bpo/cartola` | Slide de cartola |
| `/bpo/precios` | D1 · Datos · precios |
| `/bpo/activos` | D2 · Datos · activos |
| `/bpo/movimientos` | D3 · Datos · movimientos |
| `/bpo/equivalencias` | D4 · Datos · Equivalencias |
| `/bpo/posiciones` | D5 · Datos · Posiciones |
| `/bpo/carteras` | C1 · Vista cliente · Carteras y cartola por cartera |
| `/bpo/cartola360` | Cartola 360 completa |
| `/bpo/cubo` | Cubo explorador · equipo BPO |
| `/bpo/login` | Acceso · consola del equipo |

## Estructura

```
src/estilos/          CSS de Velo copiados tal cual (solo cambió /_blob/… → /recursos/…); cliente/velo.css y bpo/velo.css son distintos
public/gn.js          script compartido de Velo, tal cual; trabaja sobre el DOM con MutationObserver
public/recursos/      wordmark, grano, grano en tinta, foto del acceso
src/pantallas/        una por .dc.html: <Nombre>.tsx (plantilla), <Nombre>.logica.ts (lógica), <Nombre>.css (estilos propios)
src/comp/             piezas comunes: adaptador DCLogic, estilos por pantalla, select nativo, franja, avisos y acciones de la sesión (sesion.ts, exportar.ts)
src/datos/            vistas.ts (selectores compartidos), quillay.json (conjunto de ejemplo), extra/ (datos propios de pantallas sin datos en Quillay)
src/varenne/          funciones y datos migrados desde ermoire/varenne
scripts/              conversión .dc.html → TSX (convertir-dc.mjs) y generador de rutas
```

Las hojas de estilo de cada pantalla se montan al entrar y se quitan al salir (eran documentos distintos); por eso el lado cliente y el lado BPO no se mezclan.

## Regla de migración desde `ermoire/varenne`

Las funciones vienen de `ermoire/varenne` **en una sola dirección** (varenne → Velo-demo): se copian a `src/varenne/`, nunca se editan aquí en su lógica
(solo cambian las rutas de import) y llevan en la cabecera su commit de origen, `Origen: ermoire/varenne@d56202d <ruta>` (rama `demo-apex-2026-12-04`).
`src/datos/quillay.json` es `app/piloto/_datos/datos-apex.json` de ese mismo commit. Para actualizar, se vuelve a copiar desde un commit nuevo y se cambia el commit en las cabeceras;
nada de lo de aquí se devuelve a varenne.

## Reglas del prototipo

- Todo es ficticio: solo la firma Quillay y nombres inventados.
- Cada grupo de cifras dice su fecha de corte. En pantalla nunca aparecen «Sin dato», «prototipo», «demo», «ejemplo», «ficticia», «maqueta», «simulado» ni «M CLP» (los millones son «MM CLP»).
- Las cifras son strings decimales ya formateados o `Decimal`; nunca `number` para dinero. Si una cifra no existe, la pantalla dice «Sin registro» o «—» (nunca 0).
- Lo positivo no va en verde (va en tinta con su signo); el verde es solo estado. Botón principal negro; «tu color» no rellena botones; sin fondos oscuros.
- Autoridad visual: `DESIGN.md` y `reglas-de-interaccion.md` (del paquete de insumos).

## Skills del proyecto

En `.claude/skills/` (ver `ORIGEN.md`): ponytail, karpathy-guidelines, modern-web-guidance y superpowers.
