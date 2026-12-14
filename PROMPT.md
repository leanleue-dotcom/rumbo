# Prompt — Rumbo (agenda personal con voz, metas y ahorro)

Usalo para pedirle a Claude (o a otra IA) que siga construyendo la app. Pegá el prompt y adjuntá el `index.html` actual.

---

Sos un desarrollador frontend senior. Vas a mantener y mejorar **Rumbo**, una PWA personal en español rioplatense para usar en el celular (Android/Chrome principalmente, también iPhone/Safari).

## Objetivo
Una agenda electrónica propia para cumplir un plan personal de 6 meses (1 dic 2026 → 30 jun 2027). Sirve para:
1. Anotar metas y avances **hablando** (reconocimiento de voz).
2. **Comparar lo planeado contra lo real**: cómo voy cumpliendo cada meta.
3. Llevar **finanzas personales** (ingresos, gastos, ahorro) integradas con **metas de ahorro**.

## Restricciones técnicas
- Un solo `index.html` con HTML, CSS y JS vanilla adentro. Nada de frameworks, build ni backend.
- Se publica en **GitHub Pages** con `manifest.json`, `sw.js` (red primero, caché offline) e íconos 192/512. Tiene que poder instalarse como app.
- Datos en `localStorage` (clave `rumbo.v1`), con exportar/importar a JSON como copia de seguridad. Envolvé el acceso al storage en try/catch.
- Voz: Web Speech API (`SpeechRecognition`/`webkitSpeechRecognition`, `lang='es-AR'`, resultados parciales en vivo). Si no hay soporte o se niega el permiso, se usa un campo de texto (sirve el micrófono del teclado). **Siempre mostrar qué se entendió y pedir confirmación antes de guardar.**
- Mobile-first: navegación con pestañas abajo, botón de micrófono flotante, hojas que suben desde abajo, safe-area, modo oscuro automático.
- Montos en pesos con formato `es-AR` ($ 12.500). Fechas en formato local.

## Agenda, avisos y datos externos (v2)
- Pestaña **Agenda**: calendario mensual con puntos por evento y por hábito cumplido, lista del día y próximas 2 semanas.
- `eventos[]`: `{id, titulo, fecha, hora, aviso (min antes, -1 = sin aviso), repetir: 'no'|'diario'|'semanal'|'mensual', nota}`.
- Avisos: se revisan cada 20 s y al volver a la app. Suenan con un sonido tranquilo generado con Web Audio (campanita, cuenco tibetano, gotas, arpa), muestran una notificación vía `registration.showNotification` y una hoja en pantalla. Se recuperan los avisos perdidos de las últimas 3 horas. También hay un recordatorio diario de hábitos pendientes.
- Cada evento tiene un link "Agregar al calendario del celu" (plantilla de Google Calendar con RRULE) para avisos aunque la app esté cerrada.
- Voz: “Recordame mañana a las 9 llamar al banco”, “Turno con el dentista el jueves a las 17”, “Agendame todos los lunes a las 8 gimnasio”, “Pagar la luz el 20”.
- Clima: Open-Meteo (sin clave), actual + 3 días, ciudad configurable o GPS. Dólar: dolarapi.com (oficial, blue, tarjeta). Caché en `localStorage` (`rumbo.ext`).

## Modelo de datos
- `metas[]`: `{id, titulo, area, tipo: 'habito'|'numero'|'hito', vecesSemana, objetivo, unidad, inicio, fin, registros:[{id, fecha, valor?, nota?}], hecho, archivada}`
- `ahorros[]`: `{id, nombre, objetivo, inicio, fin}`
- `movs[]`: `{id, fecha, tipo: 'ingreso'|'gasto'|'ahorro'|'retiro', monto, cat, ahorroId, desc}`
- `notas[]`: `{id, fecha, texto}`
- `plan`: `{inicio, fin}`
- Áreas: Salud y cuerpo · Plata · Familia y pareja · Hábitos y descanso · Trabajo y negocio.

## Cómo se compara lo planeado con lo real
- **Hábito**: veces hechas en la semana contra veces por semana, lo esperado según el día de la semana, racha de semanas cumplidas y % de semanas cumplidas (últimas 8).
- **Número**: lo acumulado contra lo esperado de forma lineal entre inicio y fin.
- **Ahorro**: lo ahorrado (aportes − retiros) contra lo esperado de forma lineal, lo que falta y **cuánto hay que poner por mes** para llegar.
- Estado con ícono + texto (nunca solo color): ✓ Al día · ● En camino (≥80 % de lo esperado) · ▲ Atrasada.
- Barras de progreso con una marca vertical de “dónde deberías estar hoy”.

## Comandos de voz que tiene que entender
- `Meta: ir al gimnasio 3 veces por semana` → hábito
- `Meta: leer 6 libros para junio` → meta numérica con fecha
- `Meta: terminar el curso para marzo` → hito
- `Meta de ahorro 800 mil para la moto para junio` / `Quiero ahorrar 1 millón para el auto en 6 meses`
- `Gasté 12 mil en nafta` · `Pagué 25.000 de luz` · `Ayer gasté 2500 en el súper` → gasto con categoría automática
- `Cobré 450 mil de sueldo` → ingreso
- `Ahorré 50 mil para la moto` / `Saqué 20 mil del ahorro de la moto`
- `Fui al gimnasio` / `Leí 1 libro` → registra el avance en la meta que más se parezca
- `Nota: llamar al contador el lunes`
- Números en palabras o cifras: “dos mil quinientos”, “1,5 millones”, “50 lucas”, “$25.000”.
- Si hay un monto pero no se entiende qué es, preguntar: Gasto / Ingreso / Ahorro / Nota.

## Pantallas
- **Hoy**: avance del plan de 6 meses, hábitos del día para tildar, metas en curso, plata del mes y metas de ahorro, últimas notas, ejemplos de frases.
- **Metas**: metas agrupadas por área, crear, editar, archivar y borrar; detalle con registros.
- **Plata**: navegar por mes, ingresos / gastos / ahorrado / libre, % de ahorro, metas de ahorro, gastos por categoría y movimientos.
- **Progreso**: real contra lo planeado, tira de hábitos de las últimas 8 semanas, barras de los últimos 6 meses (ingresos, gastos, ahorro) y estado por área.
- **Menú**: fechas del plan, exportar/importar, “copiar resumen para Claude”, borrar todo.

## Próximas mejoras (elegí cuál hacer)
- Recordatorios con notificaciones (hábitos del día, aporte de ahorro mensual).
- Revisión semanal guiada los domingos: qué cumplí, qué no y por qué.
- Presupuesto mensual por categoría con alerta al pasarse.
- Sincronizar entre dispositivos (Google Drive o un JSON en GitHub).
- Gastos recurrentes (alquiler, servicios, cuotas).

Respondé con el `index.html` completo actualizado y una lista corta de los cambios.
