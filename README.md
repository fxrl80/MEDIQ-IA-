# Triaje Inteligente para Postas Rurales

## Resumen Ejecutivo

Este proyecto desarrolla un sistema web de apoyo al triaje clínico para técnicos de salud de postas rurales. La solución combina reglas locales de priorización clínica con inteligencia artificial generativa para ofrecer una evaluación rápida, estructurada y útil en contextos con limitado acceso a especialidades médicas.

## Problema Abordado

En muchas zonas rurales, los técnicos de salud enfrentan dificultades para clasificar pacientes de forma rápida y estandarizada cuando no cuentan con soporte médico inmediato. Esto puede generar retrasos en la atención, decisiones inconsistentes y mayor riesgo para pacientes con cuadros urgentes.

## Solución Propuesta

Se diseñó una aplicación web que permite:
- registrar datos básicos del paciente;
- ingresar signos vitales y síntomas;
- recibir una evaluación de triaje asistida por IA;
- generar un resumen clínico breve para referencia médica;
- visualizar el historial de pacientes en un tablero simple y funcional.

## Rol de la IA Generativa

La IA generativa se integra mediante Gemini para interpretar la información clínica ingresada y producir una recomendación de nivel de triaje junto con una explicación breve y un resumen clínico estructurado. Además, el sistema incorpora reglas locales para priorizar alertas críticas y mantener una respuesta robusta incluso si la conexión a la IA falla.

## Arquitectura del Sistema

- Frontend: HTML, CSS y JavaScript en una aplicación web simple.
- Backend: Node.js con Express.
- APIs: rutas para autenticación, pacientes y triaje.
- IA: Google Gemini mediante el SDK de Google GenAI.
- Almacenamiento: base de datos en memoria para demostración en hackathon.

## Tecnologías Utilizadas

- Node.js
- Express
- JavaScript
- HTML/CSS
- Google Gemini
- JWT para autenticación básica
- dotenv para configuración

## Evidencia de Funcionamiento

- El servidor se ejecutó correctamente en el puerto 3010 con el mensaje: "Server running on http://localhost:3010".
- La aplicación responde en la ruta principal del servidor, confirmando que el sistema web está operativo.
- La integración con IA está implementada en el endpoint de triaje y ofrece respuesta estructurada en formato JSON.

## Cómo Ejecutar el Proyecto

1. Clonar el repositorio.
2. Instalar dependencias:
   ```bash
   npm install
   ```
3. Configurar la variable de entorno `GEMINI_API_KEY`.
4. Iniciar el servidor:
   ```bash
   npm start
   ```
5. Abrir la aplicación en el navegador en:
   ```text
   http://localhost:3000
   ```

## Valor Esperado

Este software aporta una herramienta de apoyo clínico accesible, rápida y escalable para entornos rurales, mejorando la toma de decisiones en triaje y fortaleciendo la continuidad de la atención.
