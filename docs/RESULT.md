# Resultado · prototipo varenne Velo (4 dic 2026)

Estados: **fiel** = misma pantalla que el `.dc.html`, solo con las reglas del prototipo (nombres de Quillay, acciones con aviso, positivos en tinta) ·
**Quillay** = cifras leídas de `src/datos/quillay.json` por `src/varenne/lectura.ts` y `formato.ts` · **propios** = datos de ejemplo de la pantalla en `src/datos/extra/`,
coherentes con Quillay. «Parcial» = parte de la pantalla quedó en «Sin dato» o se recortó.

## Qué se hizo

- **Fase 1.** Las 40 pantallas se convirtieron con `scripts/convertir-dc.mjs` (plantilla → JSX, lógica heredada en `.logica.ts`, estilos de `<helmet>` en `.css` que se montan al entrar y se quitan al salir).
  Los CSS de Velo van copiados; la única edición es `/_blob/…` → `/recursos/…` según `blob-map.json`. Los seis temas siguen funcionando (probado: Ajustes › Apariencia).
- **Fase 2.** `src/varenne/` (tipos, formato, lectura, decimal, motor y sus pruebas) viene de `ermoire/varenne@d56202d` sin cambiar la lógica; solo cambian los imports.
  `src/datos/vistas.ts` da los selectores compartidos (un patrimonio por cartera). Pruebas: las de varenne (21) + 4 de consistencia entre pantallas, todas en verde.
- **Reglas del prototipo.** Franja fija «Prototipo · datos de ejemplo»; aviso «Prototipo: esta acción no hace nada» (aprobar, enviar, exportar, Ask varenne, guardar…; exportar y Ask los intercepta `src/comp/useAcciones.ts` porque `gn.js` descargaba archivos y abría un diálogo oscuro);
  positivos en tinta con signo (el verde queda para estado); botón principal negro.

## Desviaciones de lo pedido (a propósito)

1. **`public/gn.js` no está intacto.** Tres ediciones mínimas: la lista de clientes de los filtros (traía «Pondera» y otros nombres reales) y otras listas de ejemplo por nombres de Quillay; y el «hoy» del selector de fecha (22 sep → 30 nov, el corte de Quillay).
2. **Lógica heredada con `// @ts-nocheck`.** Donde la pantalla no se reescribió (p. ej. Home, Operacion, CliValidar, CliEstado, Ajustes, Login y varios `.logica.ts` reducidos) la clase `Component` sigue sin tipar. Lo nuevo (`src/datos`, `*.datos.ts`, pantallas reescritas) es TypeScript estricto sin `any`.
   ESLint relaja `no-explicit-any` y reglas afines solo en `src/pantallas/**`.
3. **Fuentes.** Inter Tight sale de `@fontsource`. Las capturas del cliente se hicieron con una fuente más ancha (probable respaldo del sistema), por eso los textos de Velo-demo son más angostos y algunas filas cambian de salto de línea; el alto de las páginas difiere unos píxeles.
4. **Pantallas recortadas.** `cliente/Carteras` y `bpo/Carteras` perdieron selección múltiple, cajón de auditoría con linaje, atribución y gráfico contra benchmark (no hay datos en Quillay; la auditoría se hace desde Posiciones).
5. **Un enlace** de Home apuntaba a `OpsHome.dc.html` (no existe): queda como `#`.
6. **Fechas sin rehacer.** `cliente/Home`, `Operacion`, `CliValidar` y `CliEstado` conservan fechas y cifras del 15–22 sep; solo se cambiaron nombres y acciones. No están en la lista de Quillay.
7. **Avatar.** El menú de cuenta usa a Carla Ibáñez (P-10 de Quillay).
8. **D-08, unidad de millones.** Se usa «MM CLP» / «MM USD» (p. ej. «46.912,0 MM CLP», encabezados «Valor, MM CLP», interruptor «MM») en lugar de «M CLP» de la spec §4.3, porque en Chile «M$» se lee como miles. Solo cambia el rótulo, no las cifras. Pendiente ajustar la spec.

## Cifras que quedaron en «Sin dato» (no existen en el JSON de Quillay)

Referencia, exceso y brecha contra benchmark; TIR, volatilidad, máxima caída, atribución, duración, rating, liquidez; rangos de política (solo hay el peso objetivo);
TWR de familia y de la firma (solo existe por cartera); efecto cambiario del puente; precio según la cartola del custodio; precios diarios;
ventanas, horas límite y de corte de las entregas; calendario de próximos 30 días; neto por día/período en Movimientos; posición total por instrumento (sumaría carteras y monedas);
definido por, bitácora de cambios y atributos del cliente en Activos; hitos, agenda y mercado salvo USD/CLP y UF en BPO/Main; cumplimiento % y meta del servicio.

## Por pantalla

### Cliente (22)

| Ruta | Estado | Notas |
|---|---|---|
| `/cliente/head` | Quillay | Patrimonio por moneda (CLP y USD separados), selector de moneda; tabla por cartera en lugar de por perfil; «Var. 12 m» sustituida por resultado y aportes de nov. |
| `/cliente/cartola` | Quillay, parcial | Alcance/período/moneda; muchas tarjetas de riesgo y atribución en «Sin dato». |
| `/cliente/posiciones` | Quillay, parcial | Subtotales los trae el cierre; sin realizado, TIR, lotes. |
| `/cliente/carteras` | Quillay, parcial (recortada) | Ver desviación 4. |
| `/cliente/movimientos` | Quillay, parcial | 192 movimientos; flujo por cuenta y «próximos 30 días» en «Sin dato». |
| `/cliente/precios` | Quillay, parcial | 40 instrumentos, serie de 36 cierres; sin precio de cartola ni diarios. |
| `/cliente/activos` | Quillay, parcial | 40 activos; mercado y bitácora en «Sin dato». |
| `/cliente/main` | Quillay | Cola, cuentas-día y entregas; grilla diaria solo del día de corte. |
| `/cliente/insights` | Quillay + propios | Ingresos, TWR y desempeño por banquero en `extra/insights.json`. |
| `/cliente/crm` · `/propuestas` · `/preguntas` | propios | `extra/crm.json`, `propuestas.json`, `preguntas.json`. |
| `/cliente/cubo` · `/cuboops` · `/cierresla` · `/clisolic` | propios | Cubo sale de las posiciones de renta fija de Quillay (coincide con la asignación del JSON). |
| `/cliente/home` · `/operacion` · `/clivalidar` · `/cliestado` · `/ajustes` · `/login` | fiel | Ver desviaciones 6 y 7. Login fuerza el tema grafito (como el original). |

### Equipo BPO (18)

| Ruta | Estado | Notas |
|---|---|---|
| `/bpo/gerencial` | Quillay | Conteos de cuentas-día, cola y entregas; sin sumas de importes. |
| `/bpo/conciliacion` | Quillay | 42 cuentas-día; solo diferencia de caja (el modo recepción/flujo quedó desactivado). |
| `/bpo/cartola` | Quillay, parcial | Slide 1080 px; 9 casos reales; conserva las props que usan Gerencial, Main y Proceso. |
| `/bpo/cartola360` · `/posiciones` | Quillay | Mismo patrimonio que el lado cliente. |
| `/bpo/carteras` | Quillay, parcial (recortada) | Ver desviación 4. |
| `/bpo/precios` · `/activos` · `/movimientos` | Quillay, parcial | Insights/Histórico, pestañas de Activos distintas de Definición y Flujo de caja en «Sin dato». |
| `/bpo/flujo` · `/qa` · `/equivalencias` · `/proceso` · `/main` | Quillay, parcial | Flujo: 84 entregas, sin ventanas horarias. Main: agenda, metas y mercado en «Sin dato». Proceso: pasos 1 y 2 no se alcanzan desde la interfaz (igual que el original). |
| `/bpo/riesgos` · `/bpo/cubo` | propios | `extra/riesgos.json`; el cubo reutiliza `extra/cubo.json`. |
| `/bpo/ajustes` · `/bpo/login` | fiel | |

## Pendientes conocidos

- El reloj, «Meta 12:00 · faltan …» y las notas de ejemplo de `gn.js` (BPO) siguen siendo de Velo.
- Las barras superiores copiadas en algunas pantallas BPO conservan textos fijos (p. ej. un aviso de Flujo con cifras y familia del original); conviene derivarlos del JSON.
- Quedan textos como «cliente» en filtros globales de `gn.js` donde Quillay habla de «familia».
- Capturas: `docs/capturas/` (1440 px de las 40 pantallas, y 768 y 390 px de las del viernes), tomadas con `npm run e2e`.
