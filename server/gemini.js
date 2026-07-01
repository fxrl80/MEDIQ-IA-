require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function getGeminiTriage(datosPaciente) {
    const prompt = `
Evalúa al siguiente paciente (Triaje de Posta Rural):
- Nombre/ID: ${datosPaciente.nombre || 'Paciente Anónimo'}
- Edad: ${datosPaciente.edad || 'No especificada'}
- Sexo: ${datosPaciente.sexo || 'No especificado'}
- Antecedentes: ${datosPaciente.antecedentes || 'Ninguno'}
- Síntomas principales: ${datosPaciente.sintomas || 'No especificados'}

Signos Vitales:
- Temperatura: ${datosPaciente.temp || 'N/A'} °C
- Frecuencia Respiratoria: ${datosPaciente.fr || 'N/A'} rpm
- Frecuencia Cardíaca: ${datosPaciente.fc || 'N/A'} lpm
- Saturación O2 (SpO2): ${datosPaciente.spo2 || 'N/A'} %
- Presión Arterial: ${datosPaciente.pas || 'N/A'} / ${datosPaciente.pad || 'N/A'} mmHg
- Glucosa Capilar: ${datosPaciente.glucosa || 'N/A'} mg/dL

Condiciones de alarma y estado neurológico:
- Nivel de Conciencia (Escala AVDI): ${datosPaciente.conciencia || 'Alerta'}
- Dolor torácico reportado: ${datosPaciente.dolor_toracico || 'no'}
`;

    const systemInstruction = `Eres un copiloto de orientación clínica (MEDIQ Perú AI) para técnicos de salud en postas rurales. 
No diagnosticas, solo orientas el nivel de triaje clínico basándote en constantes vitales y clínica. Usa lenguaje profesional.

Niveles:
1. "Emergencia": Riesgo de vida inminente.
2. "Prioritario": Necesita atención pronta.
3. "Consulta": Atención en el día.
4. "Autocuidado": Manejo sintomático en casa.

Debes devolver un JSON estructurado con el nivel, una explicación breve para el técnico, señales de alarma, y un 'resumen_clinico' formal y corto para usar en una carta de referencia médica.`;

    const responseSchema = {
        type: "OBJECT",
        properties: {
            nivel: {
                type: "STRING",
                enum: ["Emergencia", "Prioritario", "Consulta", "Autocuidado"],
                description: "Nivel de triaje determinado"
            },
            explicacion: {
                type: "STRING",
                description: "Breve explicación clínica en lenguaje profesional para el técnico."
            },
            señales_alarma: {
                type: "ARRAY",
                items: { type: "STRING" },
                description: "Lista de señales de alarma detectadas."
            },
            resumen_clinico: {
                type: "STRING",
                description: "Resumen clínico formal (1 párrafo, formato SOAP reducido) para incluir en carta de referencia médica."
            }
        },
        required: ["nivel", "explicacion", "señales_alarma", "resumen_clinico"]
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-1.5-pro',
            contents: prompt,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.1 // Baja temperatura para determinismo clínico
            }
        });

        return JSON.parse(response.text);
    } catch (error) {
        console.error('[Gemini API] Error:', error);
        throw error;
    }
}

module.exports = { getGeminiTriage };
