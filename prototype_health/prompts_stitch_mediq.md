# Prompts para Google Stitch — Diseño UI de MEDIQ Perú AI (Copiloto de Triaje)

Basado en tu spec de Spec Kit (`prompts_speckit_mediq_antigravity.md`). Estos prompts están pensados para **Google Stitch** (stitch.withgoogle.com), que genera pantallas de UI a partir de descripciones en texto.

**Cómo usarlos:**
1. Empieza con el **Prompt 0 (Sistema de diseño)** para fijar estilo, paleta y tono visual de todo el proyecto — pégalo como primera pantalla o como contexto inicial.
2. Luego pega **una pantalla a la vez** (Prompts 1 al 7), en orden. Stitch genera mejor cuando cada prompt describe una sola pantalla con detalle, en vez de pedir la app completa de una vez.
3. Después de generar cada pantalla, usa el chat de refinamiento de Stitch para ajustar detalles (colores, espaciados, textos) antes de pasar a la siguiente.
4. Al final, exporta a Figma o al código (HTML/CSS o React) que ofrece Stitch para pasarlo a tu proyecto React + Tailwind.

---

## PROMPT 0 — Sistema de diseño (contexto base, pégalo primero)

```
Diseña la identidad visual base para "MEDIQ Perú AI", una app web/tablet de apoyo clínico para técnicos de salud en postas rurales del Perú. Se usará en campo, muchas veces con poca luz o conectividad limitada, por personal no técnico.

ESTILO GENERAL:
- Interfaz limpia, de alto contraste, con tipografía grande y legible (mínimo 16px en texto de cuerpo, botones grandes tipo "táctil/tablet").
- Tono profesional-clínico pero cálido, no frío ni corporativo genérico. Nada de imágenes de stock de hospitales; usa iconografía simple tipo line-icons.
- Paleta de color con un color primario institucional (azul salud, ej. #0F6EDB o similar) y una paleta semántica de urgencia MUY clara y reconocible de un vistazo:
  - Rojo (#DC2626) = Emergencia
  - Naranja (#F59E0B) = Prioritario
  - Amarillo/verde-azulado (#0EA5E9 o #22C55E) = Consulta
  - Verde (#16A34A) = Autocuidado
- Bordes redondeados suaves (radius medio), sombras sutiles, mucho espacio en blanco.
- Componentes: inputs grandes con labels claras arriba, botones primarios sólidos y grandes, tarjetas (cards) para agrupar información clínica.
- Incluye un indicador persistente de estado de conexión/sincronización (ícono pequeño arriba, ej. "Offline — 3 registros pendientes de sincronizar").
- Debe soportar cambio de idioma (español/quechua) con un selector simple visible en la barra superior.

Genera un estilo/tema base (colores, tipografía, componentes reutilizables: botones, inputs, cards, badges de nivel de urgencia) que usaré como fundación visual para todas las pantallas siguientes de esta app.
```

---

## PROMPT 1 — Pantalla de login / acceso

```
Diseña la pantalla de inicio de sesión de MEDIQ Perú AI, para un técnico de salud que usa una tablet en una posta rural.

CONTENIDO:
- Logo/nombre "MEDIQ Perú AI" con un subtítulo corto: "Copiloto de orientación clínica".
- Campo de usuario y campo de contraseña (o token de acceso simple), grandes y táctiles.
- Botón primario "Ingresar", ancho completo.
- Texto pequeño abajo indicando que la app funciona sin conexión salvo para IA y sincronización.
- Selector de idioma (Español/Quechua) en la esquina superior derecha.
- Diseño centrado, minimalista, con la paleta institucional azul definida en el sistema de diseño.

Usa el mismo estilo, tipografía y componentes definidos en el prompt de sistema de diseño anterior.
```

---

## PROMPT 2 — Dashboard / lista de pacientes

```
Diseña la pantalla principal (dashboard) que ve el técnico de salud después de iniciar sesión en MEDIQ Perú AI.

CONTENIDO:
- Barra superior con nombre de la posta de salud, indicador de sincronización ("Online" / "Offline — X pendientes"), selector de idioma y avatar de usuario.
- Botón primario destacado arriba: "+ Nuevo paciente".
- Lista/tabla de pacientes atendidos recientemente, cada fila mostrando: nombre, edad, hora de registro, y un badge de color con el nivel de urgencia (Emergencia/Prioritario/Consulta/Autocuidado) usando la paleta semántica ya definida.
- La lista debe estar ordenada visualmente por urgencia (los casos de Emergencia resaltan más arriba con el badge rojo bien visible).
- Un pequeño panel de resumen del día arriba de la lista: número de pacientes atendidos hoy, cuántos en cada nivel de urgencia (mini contador con los 4 colores).
- Filtro simple por nivel de urgencia y buscador por nombre.
- Diseño para tablet en horizontal, filas grandes y táctiles.

Mantén consistencia con el sistema de diseño y los componentes ya definidos.
```

---

## PROMPT 3 — Formulario: registro de nuevo paciente

```
Diseña el formulario de registro de un nuevo paciente en MEDIQ Perú AI (paso 1 de la evaluación).

CONTENIDO:
- Título "Nuevo paciente" con indicador de progreso tipo stepper: "1. Datos del paciente → 2. Signos vitales → 3. Resultado".
- Campos: nombre completo, edad, sexo (selector con 2-3 opciones grandes tipo botón), distrito (dropdown o campo de texto), idioma preferido del paciente (Español/Quechua).
- Validación visible: ejemplo de un campo con error (borde rojo + mensaje corto de error debajo, ej. "La edad debe ser un número válido").
- Botón primario "Continuar a signos vitales" al final, y un botón secundario "Cancelar".
- Formulario en una sola columna, campos grandes y espaciados, pensado para llenarse rápido en una emergencia.

Usa el mismo sistema de diseño (colores, tipografía, inputs) de las pantallas anteriores.
```

---

## PROMPT 4 — Formulario: signos vitales y síntomas

```
Diseña el formulario de captura de signos vitales y síntomas en MEDIQ Perú AI (paso 2 de la evaluación), inmediatamente después del registro del paciente.

CONTENIDO:
- Mismo stepper de progreso, ahora en "2. Signos vitales" activo.
- Campos numéricos con unidades visibles: Temperatura (°C), Presión arterial (sistólica/diastólica, mmHg), Frecuencia respiratoria (FR, rpm), Frecuencia cardíaca (FC, lpm), Saturación de oxígeno (SpO2, %).
- Toggles/switches grandes tipo Sí/No para: Dolor torácico, Convulsiones, Embarazo (mostrar Embarazo condicionalmente).
- Un campo de texto libre grande para "Motivo de consulta / síntomas adicionales".
- Indicadores visuales sutiles de rango normal junto a cada campo numérico (ej. un texto pequeño "Normal: 95-100%" bajo SpO2), sin alarmar, solo de referencia.
- Botón primario grande y destacado al final: "Evaluar paciente" (este dispara la clasificación).
- Botón secundario "Volver".

Mantén el mismo sistema de diseño. Los campos deben ser grandes y fáciles de tocar en tablet, agrupados en una card por categoría (Signos vitales / Síntomas de alarma).
```

---

## PROMPT 5 — Pantalla de resultado: clasificación de urgencia

```
Diseña la pantalla de resultado de la evaluación en MEDIQ Perú AI, mostrada justo después de enviar el formulario de signos vitales.

CONTENIDO:
- Una tarjeta grande y protagonista en la parte superior mostrando el nivel de urgencia asignado (ej. "EMERGENCIA") con el color semántico correspondiente ocupando gran parte del fondo de la tarjeta, un ícono grande de alerta, y el nombre del paciente/edad debajo.
- Debajo, una sección "Explicación" en lenguaje simple generada por IA, con un aviso pequeño tipo etiqueta: "Generado por IA — no es un diagnóstico médico".
- Un estado alternativo a mostrar también: cuando la explicación aún está "Generando..." (loader sutil) o "No disponible sin conexión — el nivel de urgencia ya fue calculado" (para el caso donde el LLM falla, pero el nivel siempre se muestra igual).
- Sección "Resumen clínico" en formato de lista corta (edad, sexo, síntomas clave, clasificación).
- Botón secundario "Traducir a quechua" que alterna el idioma del texto mostrado.
- Botón primario "Generar carta de referencia (PDF)".
- Botón terciario "Volver al dashboard".

Este es la pantalla más importante de la app — el nivel de urgencia debe ser lo primero que el ojo capte, con máximo contraste y jerarquía visual clara. Usa la paleta semántica ya definida.
```

---

## PROMPT 6 — Vista previa de carta de referencia (PDF)

```
Diseña la vista previa de la carta de referencia médica generada en MEDIQ Perú AI, antes o después de descargarla como PDF.

CONTENIDO:
- Un documento tipo carta formal dentro de una card con bordes definidos, simulando una hoja: encabezado con "MEDIQ Perú AI — Carta de referencia médica", nombre de la posta de salud, fecha.
- Cuerpo con: datos del paciente, motivo de referencia, nivel de urgencia (con el badge de color), resumen clínico, recomendaciones.
- Firma/sello simulado al final (espacio para nombre del técnico de salud).
- Fuera del documento (en la interfaz, no en el PDF): botón primario "Descargar PDF" y botón secundario "Compartir" o "Volver".
- El documento debe verse legible, formal pero simple, en blanco y negro con acentos de color solo en el badge de urgencia.

Mantén el sistema de diseño general para los botones de la interfaz alrededor del documento.
```

---

## PROMPT 7 — Estado offline / sincronización pendiente

```
Diseña un estado/componente de banner para MEDIQ Perú AI que se muestra cuando la app está sin conexión a internet.

CONTENIDO:
- Banner delgado y persistente en la parte superior de cualquier pantalla, no intrusivo, con ícono de "sin conexión" y texto: "Sin conexión — los datos se guardan localmente y se sincronizarán automáticamente".
- Un contador visible de "X evaluaciones pendientes de sincronizar".
- Un estado alternativo cuando vuelve la conexión: banner verde breve "Sincronizando 3 registros..." con barra de progreso, que luego cambia a "✓ Todo sincronizado" y desaparece.
- Debe integrarse visualmente con el dashboard y las demás pantallas ya diseñadas, sin tapar contenido importante.

Usa el mismo sistema de diseño (colores, tipografía) del resto del proyecto.
```

---

## Orden recomendado en Stitch

1. **Prompt 0** (sistema de diseño) — define la base visual de todo el proyecto.
2. **Prompt 1** (login) → revisa y ajusta con el chat de Stitch si algo no calza con tu marca.
3. **Prompt 2** (dashboard) — la pantalla que más van a usar los técnicos, dale prioridad de revisión.
4. **Prompt 3** y **Prompt 4** (formularios) — verifica que el stepper y la validación se vean coherentes entre ambas.
5. **Prompt 5** (resultado) — la pantalla crítica del producto; revisa que el color de urgencia domine visualmente.
6. **Prompt 6** (PDF) y **Prompt 7** (offline) — detalles finales.
7. Exporta cada pantalla aprobada a Figma o código, y pásalas a tu proyecto React + Tailwind ya generado por Antigravity/Spec Kit.
