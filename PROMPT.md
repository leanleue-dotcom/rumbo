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

## Físico (v3)
- Pestaña **Físico**: peso actual, cambio en kg y en % desde el peso inicial, cambio de los últimos 7 días, meta de peso con % logrado, IMC (si hay altura) y gráfico.
- GPS para caminar o correr: `watchPosition` con alta precisión, descarta lecturas con precisión > 35 m, saltos < 4 m y velocidades imposibles; pausa/seguir, Wake Lock para que no se apague la pantalla; la sesión en curso se guarda en `S.gps` y se retoma si la app se recarga.
- Km de hoy, semana, mes y total; barras de los últimos 7 días; historial con recorrido dibujado, ritmo y calorías aproximadas.
- Al guardar una actividad se marca el hábito que tenga “caminar”/“correr” en el título, o se suma a una meta numérica en km.
- Datos nuevos: `pesos[]` `{id, fecha, kg}`, `acts[]` `{id, fecha, tipo:'caminata'|'carrera', km, seg, ini, gps, pts}`, `fit` `{meta, inicial, altura}`, `gps` (sesión en curso).
- Voz: “Peso 92 kilos”, “Ayer pesé 93,5”, “Caminé 4 km en 45 minutos”, “Corrí 5 kilómetros en una hora”.
- Voz por fechas: todo lo que se dicta se guarda con fecha (“ayer”, “anteayer”, “el lunes”, “el 15”, “hace 3 días”, “el 20 de diciembre”; eventos y notas a futuro con “mañana”, “el viernes”…). Antes de guardar se muestra la fecha y se puede cambiar. En la Agenda, cada día muestra “Lo que anotaste ese día”.

## v4: app Android y más funciones
- Android con **Capacitor 9** (`capacitor.config.json`, `scripts/`, `android-res/`, workflow `.github/workflows/android.yml` que compila y publica el APK en Releases). El `index.html` detecta `NATIVE` y usa plugins: BackgroundGeolocation (GPS con pantalla bloqueada), SpeechRecognition (voz), TextToSpeech (aviso por voz cada km), LocalNotifications (avisos aunque la app esté cerrada), Filesystem + Share (copia), App (botón atrás).
- Físico: splits por km, voz cada km, récords, meta semanal de km, mapa OpenStreetMap con Leaflet (`vendor/leaflet`), agua (vasos por día) y sueño (horas, promedio 7 días).
- Hoy: ánimo del día (5 caras + nota), agua, bloque de foco 25/50 min, aviso de revisión semanal los domingos y lunes; “Metas de este mes”.
- Progreso: nivel y XP, logros (16 medallas), ánimo de 2 semanas, revisión semanal con resumen automático.
- Menú: “Cargar mi plan de 6 meses” (hábitos + hitos por mes de dic 2026 a jun 2027).
- Datos nuevos: `agua{fecha:n}`, `sueno[]`, `animo{fecha:{v,nota}}`, `foco[]`, `pomo`, `logros{}`, `revision{lunes:{bien,mal,cambio}}`; `fit` suma `kmSemana`, `agua`, `sueno`; `acts[].splits`.
- Voz nueva: “Tomé 2 vasos de agua”, “Dormí 7 horas”, “Me siento bien”.

## v4.1: mapa completo
- Mapa en vivo (Leaflet + OpenStreetMap, o satélite de Esri) mientras grabás: tu posición con círculo de precisión, recorrido, salida y marca por cada km; botones seguirme, centrar, calles/satélite y pantalla completa con km, tiempo y ritmo.
- Datos en vivo: ritmo medio, ritmo actual (último tramo de 150 m o más), desnivel positivo (altitud del GPS, filtro de 4 m), kcal.
- “Ver dónde estoy” antes de salir. “Mapa de tus recorridos”: todas las rutas juntas (azul caminatas, naranja carreras); tocás una y se abre.
- Detalle de actividad: mapa con salida, llegada y km numerados, barras por km, desnivel. Se guardan `kmPts` y `subida`.
- Capa elegida en `config.capaMapa`. Sin internet se ve el recorrido sobre fondo liso.

## v4.2: ida y vuelta, rutas repetidas y mejora del ritmo
- Los puntos del recorrido guardan el segundo de la actividad (`pts[i] = [lat, lon, seg]`).
- Ida y vuelta: el punto más lejano de la salida marca la vuelta (si terminás a menos del 35% de esa distancia). Muestra distancia, tiempo y ritmo de ida y de vuelta, y si volviste más rápido. En el mapa, punto violeta.
- Este mismo recorrido: actividades del mismo tipo que salen a menos de 150 m y dan la vuelta a menos de 220 m; mejor tiempo 🏆 y diferencia con la vez anterior.
- Mejora del ritmo (Físico): gráfico del ritmo medio por actividad (0,5 km o más), con línea de tendencia, separado en caminatas y carreras; compara las primeras con las últimas.
- En vivo: distancia hasta el punto de salida.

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

## Rumbo 4.7 (dic 2026)
- Alarmas: los recordatorios por voz con hora se agendan con alarma (`evento.alarma=true`). En Android suenan en el canal `rumbo-alarma-1` (importancia máxima, sonido propio `res/raw/rumbo_alarma.wav` de 18 s), se repiten 2 veces cada 4 min hasta tocar **Listo**, y tienen **Posponer 10 min**. Permisos `SCHEDULE_EXACT_ALARM` / `USE_EXACT_ALARM` para que suenen a la hora exacta. "Poneme una alarma mañana a las 7…" = 07:00.
- Metas nuevas: `peso` (objetivo en kg, usa los pesos cargados), `ahorroMes` (mínimo por mes ligado a un ahorro, grilla mes a mes ✓/✗) y `pasos` (proyecto con checklist; por voz se tilda el paso que coincide).
- Metas 2027 precargadas: llegar a 85 kg, ahorrar $100.000 por mes para vacaciones, hacerme los dientes (5 pasos) y empezar mi negocio propio (6 pasos).
- Balance del año: Progreso → Balance (o el aviso del 31/12 a las 20 h): metas cumplidas, mes a mes (peso, ahorro, km), plata, físico, sueño y ánimo; se puede compartir.
- Frase inspiradora distinta por día de la semana (8 por día, rotan por semana), en Hoy y como aviso a la mañana (hora configurable).
