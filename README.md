# Tablero de Presupuesto · O&M GPM

Plan y real del presupuesto por centro de costo y cuenta, más las compras pendientes de ingreso. Uso interno de tgs: no se incorpora al portal de tableros.

## Qué muestra
- **Resumen**: plan, real, desvío, gasto sin plan y current.
- **Real contra los dos planes**: plan original (2025) y revisión de agosto de 2026, por centro de costo.
- **Plan y real** por centro de costo y por clasificación. Tocar un centro filtra el tablero.
- **Qué explica el desvío**: cuentas por encima y por debajo del plan.
- **Clasificación por centro de costo**: desvío, real o plan.
- **Pendiente de ingreso**: compras menores (con importe y centro) y solicitudes y pedidos (solo seguimiento). Lo ingresado no se muestra.
- **Planilla por cuenta** con buscador y exportación a CSV.

La vista cambia entre acumulado y mes del período bajado.

## Archivos
- `index.html`: el tablero, con catálogos de nombres y copia embebida de los datos.
- `Code.gs`: Apps Script que expone el Google Sheets como JSON.
- `logo-tgs.png`: logo.

## Fuente de datos
Google Sheets con las pestañas:
- `CECOS`: Grupo, Nombre, Tipo, Centros de costo. Un grupo con pestaña y sin fila acá se incluye igual.
- Una pestaña por grupo (`3000102`, `3000103`, `3000202`, `3000212`, `3000222`, `3000232`, `3000242`, `3000302`) con la bajada completa de SAP pegada en A1.
- `SOLP`: SolP, INV o Gasto, DETALLE, Pedido, Fecha entrega, Control. Sin importe ni centro: un pedido puede ir a varios centros y cuentas.
- `OC`: OC, Proveedor, Detalle, Fecha entrega, Control, Importe USD, Grupo CeCo.
- `COMENTARIOS`: Grupo CeCo, Centro, Cuenta, Denominación, Real USD, Comentario. El comentario aparece al pasar el mouse sobre la cuenta. Sirve para cualquier cuenta, con o sin plan.
- `Plan Original` y `Rev Agosto26`: una fila por tarea y mes, montos en pesos (SECTOR, CENTRO_COSTO, CUENTA, PERIODO, MONTO).

## Ejercicio 2027
- El plan sale de la hoja `2027` del Anexo XI (Template de carga V06), en pesos a 1.452 $/USD (hoja Menú). Está embebido por centro, cuenta y mes (`PLAN27`), sin el detalle de tareas.
- El control del año se activa al pegar la GR55 de 2027 en pestañas `2027-3000242`, `2027-3000232`, etc. Las pestañas de 2026 no se tocan.

## Puesta en marcha
1. Subir la base a Drive y guardarla como Google Sheets.
2. Extensiones > Apps Script: pegar `Code.gs` e implementar como aplicación web (Ejecutar como: Yo · Acceso: Cualquier usuario).
3. Copiar la URL `/exec` en `FUENTE.appsScriptUrl`, en `index.html`.

## Carga mensual
1. SAP: GR55 > grupo de informes CO82 > cada grupo de centro de costo, con el grupo de clases de coste `CPGTOS.SCL` y el período del mes.
2. Borrar el contenido de la pestaña del grupo y pegar la bajada completa, incluidos los renglones de título.
3. Actualizar `SOLP` y `OC`.

El tablero avisa si una pestaña tiene pegado otro grupo, si los períodos no coinciden o si la suma de cuentas no da el total de SAP.

## Criterios
- **Revisión agosto** = plan de la GR55. Coincide cuenta por cuenta con `Rev Agosto26` sin costo laboral; SAP la convirtió a unos 1.073 $/USD y la columna USD de la pestaña usa 1.181.
- **Plan original** = `Plan Original` en pesos ÷ `TC_PLAN` (1.073, en `index.html`), sin cuentas 711xxxx. Se compara desde abril (`INICIO`), cuando empieza el gasto en los centros 3000xxx; lo anterior quedó en los CC 17xx de tgsa.
- **Real agosto a diciembre** = acumulado GR55 − real hasta julio (`REAL_JUL`, del histórico mensual del Anexo XI). Es el que se compara con la revisión, que solo tiene plan desde agosto.
- Un centro con plan y sin bajada GR55 se muestra aparte y no suma al plan total.
- **Desvío** = real − plan. Positivo es gasto por encima del plan.
- **Sin plan** = cuenta con real y sin plan acumulado en ese centro.
- **Ingresado**: la columna Control dice "Ingresada/s"; no se considera. Una posición con Control vacío toma la nota de otra posición del mismo pedido.
- **Vencido**: fecha de entrega anterior a hoy y sin ingreso.
- **Current** = real acumulado + compras menores por ingresar con entrega dentro del ejercicio (`OC`, columna `Importe USD`).
- La columna CURRENT de SAP no se usa: suma el plan completo del mes en curso al real que ya incluye parte de ese mes.
