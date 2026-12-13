# Hábitos Saludables

App personal para Android (Samsung) con alimentación, ejercicio por fases, hábitos y seguimiento de la báscula Xiaomi.

## Versión 3 (diciembre de 2026): a por la media maratón

- Plan de 18 semanas: 9 hasta los 10 km (prueba intermedia) y 9 hasta la media (por defecto, Media Maratón Ciudad de Chiclana, 11/4/2027), con tiradas de hasta 2 h 30′ y fuerza del corredor los viernes de la fase 2. Fechas en Ajustes; si no encajan, hay semanas puente.
- Camino a la media: hitos de 5, 10, 15, 18 y 21 km, km de la semana, el mes y el año (estimados por tiempo si no se anotan), logros nuevos y aviso de beber cada ~40′ en las tiradas largas.
- Aviso dentro de la app cuando hay un APK nuevo en Releases.

## Versión 2 (diciembre de 2026): prioridad, el deporte

- **Plan de 10 km en 9 semanas** contado hacia atrás desde la fecha de la carrera (Ajustes): 3 salidas de carrera y caminata (series, rodaje y tirada larga), 2 WODs de CrossFit adaptados al material de casa y 20′ de core y movilidad. Cada sesión tiene un día sugerido y queda pendiente si no se hace; existe una versión de 15′ de cada una.
- **Modo entreno** a pantalla completa (`www/js/player.js`): pasos con voz, vibración y pitidos, pantalla encendida, tiempo calculado con el reloj real (aguanta que Android congele o cierre la app) y avisos con el móvil bloqueado. Al terminar se anotan minutos, km, esfuerzo, dolor y resultado.
- **Diario de comidas** (`www/js/diario.js`): texto libre en español («2 huevos revueltos y una tostada con aceite») con unas 150 comidas y platos (`tools/diario_data.py`), objetivo diario que sube los días de entreno.
- **Rescate**: aviso a los 2 y 4 días sin entrenar; recordatorio del entreno del día a la hora elegida.
- **Revisión semanal de Claude**: el menú del buzón puede traer `mensaje` y `objetivo`, que se ven en Inicio.
- Arreglado: la pantalla de ejercicio ya no vuelve atrás sola al volver a la app (se repinta sin perder la posición y la pestaña se recuerda).

## Qué incluye (versión 1)

- **Inicio**: peso del día con aviso de variación diaria, camino a la meta con hitos (skate 100 kg, fuera de obesidad, surf 90 kg, meta), composición corporal y resumen del día y de la semana.
- **Comida**: menú de 5 comidas (≈ 1.900 kcal y 160 g de proteína, ajustable), 41 recetas con cantidades, cambio de plato, comida libre semanal, lista de la compra y botón SOS antipicoteo.
- **Ejercicio**: 10 h semanales con intensidad progresiva, tabla de ejercicios con el material de casa, tests de forma y desbloqueos de skate y surf.
- **Hábitos**: estudio (10 h/semana con cronómetro), lectura (20 páginas/día), sueño, pausas activas, agua, pasos, picoteo, fruta y verdura, alcohol, pantallas y pesaje, con rachas.
- **Progreso**: gráficas de peso, grasa, músculo y grasa visceral, ficha de la báscula, logros e historial.
- **Datos de la báscula**: automáticos desde Health Connect (peso, grasa, metabolismo basal y pasos) y lectura de la captura de Zepp Life dentro del móvil (sin internet).
- **Asesor semanal**: informe con propuesta de ajuste de calorías; resumen para Claude y carga del menú que prepare.

## Instalar

Cada cambio en `main` compila la APK en GitHub Actions y la publica en **Releases**. Descarga `habitos-saludables.apk` desde el móvil e instálala. Las nuevas versiones se instalan encima sin perder datos.

## Datos

Todo se guarda en el móvil. Haz copias desde Ajustes → Tus datos. La clave de firma (`signing/`) está en el repositorio para poder compilar en GitHub; al ser una app de uso personal que se instala a mano, no tiene riesgo práctico.

## Estructura

- `www/`: la app (HTML, CSS y JavaScript sin dependencias).
- `tools/build_data.py`: genera `www/js/data.js` (alimentos, recetas con macros, ejercicios, hábitos). Incluye `tools/plan_data.py` (plan de 10 km, WODs y movimientos) y `tools/diario_data.py` (comidas del diario).
- `tools/prepare-web.mjs`, `tools/patch-android.mjs`, `tools/ci-build.sh`: compilación de la APK con Capacitor 6.
- `buzon/Code.gs`: buzón opcional en Google Apps Script para el menú semanal de Claude.

Tipografías Lora e Inter con licencia SIL Open Font License.
