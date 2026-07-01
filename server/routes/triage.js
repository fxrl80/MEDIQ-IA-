const express = require('express');
const router = express.Router();
const evaluarReglasLocales = require('../reglas');
const { getGeminiTriage } = require('../gemini');

router.post('/', async (req, res) => {
    try {
        const datosPaciente = req.body;
        
        if (!datosPaciente.sintomas || datosPaciente.sintomas.trim() === '') {
            return res.status(400).json({ error: 'Los síntomas son obligatorios' });
        }

        // 1. Evaluar reglas duras (Local) con los signos vitales numéricos
        const evaluacionLocal = evaluarReglasLocales(datosPaciente);
        
        // Timeout wrapper for Gemini (5 seconds)
        const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('TIMEOUT')), 5000)
        );

        let geminiResponse;
        try {
            // 2. Llama a Gemini
            geminiResponse = await Promise.race([
                getGeminiTriage(datosPaciente),
                timeoutPromise
            ]);
        } catch (error) {
            console.error('[Triage API] Gemini/Timeout Error:', error.message);
            // 5. Fallback si IA falla o da timeout
            return res.json({
                nivel: evaluacionLocal.nivel || 'Autocuidado',
                explicacion: 'Respuesta generada localmente por falta de conexión. Siga el protocolo de la posta.',
                señales_alarma: evaluacionLocal.señales_alarma || ['Vigilar evolución de síntomas.'],
                resumen_clinico: `Paciente evaluado en modo offline. Síntomas reportados: ${datosPaciente.sintomas}.`
            });
        }

        // 3. Sobrescribe a Emergencia si reglas locales detectaron señales críticas (textuales o numéricas)
        if (evaluacionLocal.nivel === 'Emergencia') {
            geminiResponse.nivel = 'Emergencia';
            geminiResponse.explicacion = `[ALERTA CLÍNICA LOCAL] ${geminiResponse.explicacion}`;
            // Mezclar señales de alarma
            if (evaluacionLocal.señales_alarma) {
                geminiResponse.señales_alarma = [...new Set([...evaluacionLocal.señales_alarma, ...geminiResponse.señales_alarma])];
            }
        }

        res.json(geminiResponse);

    } catch (error) {
        console.error('[Triage API] Fatal Error:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
});

module.exports = router;
