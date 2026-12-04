# Auditoría del prototipo · diseño, funciones y datos (4 dic 2026)

Cinco revisiones en paralelo sobre las 40 pantallas: diseño cliente, diseño BPO, funciones cliente, funciones BPO y datos.
Se hicieron con Playwright a 1440, 768 y 390 px, contra las capturas y los `.dc.html` originales y contra `quillay.json`.
Las pruebas siguen en verde tras los arreglos: lint, typecheck, 25 de Vitest, build y 122 de Playwright.

## Lo que está bien

- No hay errores de consola en las 40 rutas, ni scroll lateral a 1440, 768 o 390 px.
- La franja «Prototipo · datos de ejemplo» está en todas las pantallas.
- Ningún positivo sale en verde, los botones principales son negros, «tu color» no rellena botones y los seis temas funcionan.
- Todos los enlaces van a rutas existentes; no queda ninguno a `.dc.html` ni externo.
- Atrás, adelante y recarga directa funcionan. Los estilos de una pantalla no se quedan en la siguiente.
- El núcleo de Quillay es coherente entre pantallas:
  - Patrimonio: 46.912,0 MM CLP y 20,71 MM USD.
  - Conteos: 37 de 42, 83 de 84 y 34 de 42.
  - Por cartera: TWR y patrimonio.
  - CLP y USD nunca se suman. No aparecen NaN, undefined ni null.

## Corregido en esta auditoría

| Hallazgo | Arreglo |
|---|---|
| Nombres reales en pantalla: correos `@pondera.cl` en Ajustes, «Hola, Macarena» en Home, «Andes Custodia Pactual» en filtros y Ajustes BPO | Cambiados a Quillay o dominios `.example`; se quitaron los custodios duplicados. |
| «Exportar esta pantalla» (Excel, PDF, copiar enlace) mostraba el aviso **y además** descargaba, imprimía o copiaba | `useAcciones` intercepta en `window`, antes que `gn.js`. |
| Ajustes › «Ask varenne e inteligencia artificial» no abría su sección | Ese botón de navegación ya no se trata como acción. |
| BPO Main: marcar un pendiente lo daba por resuelto y quedaba guardado | Ahora solo muestra el aviso. |
| BPO Login: «Verificar y entrar» mostraba «Sesión iniciada» | Ahora solo muestra el aviso. |
| QA y Proceso navegaban con `location.href='/bpo/…'`, que ignora la base de GitHub Pages | Usan `BASE_URL`. |

## Pendiente · Alta

1. **Filtros globales de `gn.js`:**
   - Portafolio usa códigos ACC-xxxx y una raíz con forma de RUT que no existen en Quillay, así que el filtro nunca oculta nada.
   - Cuentas por familia no cuadran con Quillay.
   - Moneda ofrece EUR, que Quillay no tiene.
   - El selector de fecha («Ayer», «Últimos 7 días») vacía tablas sin aviso y deja contadores falsos.
   - Los filtros se guardan en una clave compartida (`vk-fb-v1`) entre cliente y BPO.
2. **Tablas ilegibles en móvil:** `cliente/cubo` y `cuboops` a 390 px, y `cliente/precios` a 768 y 390 px (columnas de 0 px y `overflow:hidden`). El CSS viene así del original.
3. **Pantallas con datos fijos de Velo que contradicen a Quillay:**
   - `cliente/operacion`: 40 carteras, 4 custodios, 22 sep.
   - `clivalidar` y `cliestado`: tickets VAL-, 22 sep, −4,4 M CLP. CliEstado dice además que «las cifras son de Quillay».
   - `bpo/riesgos`: «Septiembre · hoy (22)», Beltrán en lugar de Hidalgo, un custodio distinto para la misma glosa, «Atlas tarde 4 de 5».
4. **Insights:**
   - «Caja sobre el objetivo 3 de 30», cuando en Quillay son 21 de 30.
   - Muestra TWR de la firma y brecha contra la referencia, que el resto de pantallas da como «Sin dato».
5. **Cartola 360:** la píldora «Control de precio en falla» tapa el título del caso; a 390 px las cifras se cortan.
6. **Gerencial:** «Después #2» repite el caso principal y falta el otro escalado. Debería usar `escalados()`.
7. **Conciliación:** el titular dice «37 cuadran · 5 por revisar» y los chips «33 · 9», porque las «con ajuste» se cuentan aparte.
8. **Ventanas de entrega en tres versiones:** «Sin dato» en Gerencial y Flujo, 07:45/09:00 en Riesgos, 07:00–07:30/08:30 en Ajustes.
9. **BPO Cartola:** el botón negro «Liberar cartola» aparece en una cartola que no se puede liberar.
10. **BPO Main:** «Liberadas 34 de 42» con la barra vacía (`libPct` fijo en 0).

## Pendiente · Media (resumen)

- **Fechas:**
  - La barra dice «Hoy · 30 nov», pero hay corridas e ítems del 2 y 3 dic.
  - Hay meses «sept» y «sep».
  - Las notas, Ask varenne de BPO, Login y la vista previa de Ajustes («48.213,6 M CLP») son de Velo.
- **Gráficos de Head e Insights:** no usan «tu color» en la serie en foco. A Insights le faltan los valores del eje.
- **Main cliente:**
  - «Conciliado 0» junto a «8 de 12 al día».
  - Grilla de 30 días vacía salvo el día de corte.
  - «Siguientes» queda tapado por el botón de pantalla completa (lo mismo pasa con la pestaña «Bajo» de Riesgos).
- **Carteras:**
  - El puente no muestra «pendiente de confirmar 97,5 MM», así que la suma no da el total.
  - «Desvíos» sale «—» aunque hay cajas muy sobre el objetivo.
- **Head:** C05 y C11 muestran «Sin dato» donde el JSON dice «Pendiente de calcular».
- **Conteos de conciliadas:** 37 en Head y BPO Main, 36 «Reconciliado» en Conciliación.
- **Ajustes:**
  - Personas que no están en Quillay; faltan Josefa Muñoz, Martín Rivas, Valentina Soto e Inés Valdivia.
  - Selects que cambian sin aviso.
- **Interruptor «M» de `gn.js`:** se arrastra a pantallas que no lo tienen.
- **Notas de `gn.js`:** guardan de verdad en el navegador.
- **Login cliente:** no tiene salida al portal y simula «Te enviamos un código».
- **BPO Main:** el selector de cliente solo cambia la etiqueta y todos los pendientes enlazan a QA.
- **BPO Cartola:** «Cerrar» y «Abrir a pantalla completa» no hacen nada ni avisan cuando la pantalla se abre sola.
- **Proceso:** «Proponer homologación» no abre el formulario en Equivalencias.
- **Instituciones reales en textos de ejemplo:** Bloomberg, Bolsa de Santiago, CMF, IPSA, S&P/Moody's/Fitch. El bono «BCU-0300-01-28» no está en Quillay.
- **«Apex» fuera de pantalla:** sigue en nombres internos (`DatosApex`, pruebas, README) y en `quillay.json.generadoCon`, que llega al bundle publicado.
- **Roturas a 390 px:** Cartola (selector Alcance), Insights, Preguntas, CliEstado, Main y Head.

## Segunda ronda (4 dic 2026)

Corregido:
- **Portada:** «Varenne instancia de demo», con dos entradas: Cliente (Inicio) y Equipo (Mi día).
- **Ask varenne:** funciona en los dos lados (`src/comp/Asistente.tsx`, respuestas en `src/datos/asistente.ts`). Responde 5 preguntas sugeridas por lado y texto libre con cifras de Quillay, con «Dónde verlo» y el corte.
- **Pendiente 1 (filtros de `gn.js`):** portafolio, familia, custodio y moneda vienen de Quillay y ocultan filas de verdad. La fecha queda en el corte y avisa. Los filtros se guardan por lado. Además se arregló el interruptor «M» y se cambiaron las notas de ejemplo.
- **Pendiente 2 (datos de Velo):**
  - Operación, CliValidar, CliEstado, Insights (21 de 30; TWR de la firma en «Sin dato»), CliSolic y CierreSLA leen Quillay.
  - Riesgos, reescrito con Quillay.
  - Head cuenta las mismas 3 preguntas que Main.
- **Pendiente 4 (conteos):** una sola definición de «cuadran» (37 = 33 + 4) para Conciliación, Gerencial y Main. Gerencial ya no repite el caso principal. La barra de liberadas de BPO Main se llena y sus pendientes llevan a su pantalla. BPO Cartola ya no permite liberar con casos abiertos.
- **Pendiente 5 (ventanas):** una sola fuente, `src/datos/extra/ventanas.json` (dato propio; Quillay no trae la ventana pactada), leída por Ajustes, Riesgos, Gerencial y Flujo.

Sin tocar, a pedido: el pendiente 3 (tablas en móvil). Siguen abiertos los puntos de «Media» que no se mencionan aquí.

## Pruebas que faltan

Las 25 pruebas cubren la coherencia interna del JSON, no lo que falló aquí. Conviene añadir:
1. Una lista negra de nombres sobre `src/` y `public/`: pondera, apex, pactual, macarena, bloomberg, BCU-, VAL-.
2. Validar `extra/*.json` contra Quillay: ids que existan y conteos declarados.
3. Un recorrido e2e que falle con «22 sep», «sep 2026», «M CLP» o enums crudos.
4. Una sola función para los conteos 37/42, 83/84 y 34/42, compartida por Head, Main, Gerencial y Conciliación.
5. Que los filtros de `gn.js` coincidan con las familias, custodios y carteras de Quillay.

## No revisado

- Lectores de pantalla y contraste WCAG medido.
- Funciones a 768 y 390 px.
- Todos los estados internos de Gerencial, Conciliación, Flujo, Equivalencias y Movimientos (solo con pruebas dirigidas).
- Cómo se veía el original a 768 y 390 px: no hay capturas de referencia en esos anchos.
