// Reglas Duras Locales para Seguridad Clínica de Doble Capa
// Retorna nivel 'Emergencia' si encuentra alguna palabra clave crítica o parámetro numérico crítico

const PALABRAS_CLAVE_CRITICAS = [
    'dolor de pecho',
    'presión en el pecho',
    'dificultad para respirar',
    'asfixia',
    'sangrado abundante',
    'hemorragia',
    'convulsión',
    'convulsiones',
    'pérdida de conciencia',
    'desmayo',
    'inconsciente',
    'no responde',
    'fiebre muy alta',
    'intoxicación',
    'envenenamiento',
    'fractura expuesta'
];

function evaluarSintomas(datosPaciente) {
    if (!datosPaciente) return { hit: false, nivel: 'Autocuidado' };

    const textoSintomas = (datosPaciente.sintomas || '').toLowerCase();
    const señalesEncontradas = [];

    // 1. Evaluación por texto (palabras clave)
    for (const palabra of PALABRAS_CLAVE_CRITICAS) {
        if (textoSintomas.includes(palabra)) {
            señalesEncontradas.push(`Palabra clave crítica: ${palabra}`);
        }
    }

    // 2. Evaluación por signos vitales numéricos (umbral de emergencia)
    const spo2 = parseInt(datosPaciente.spo2);
    if (!isNaN(spo2) && spo2 < 90) {
        señalesEncontradas.push(`Saturación de Oxígeno crítica (${spo2}%)`);
    }

    const fr = parseInt(datosPaciente.fr);
    if (!isNaN(fr) && (fr < 10 || fr > 30)) {
        señalesEncontradas.push(`Frecuencia Respiratoria anormal (${fr} rpm)`);
    }

    const fc = parseInt(datosPaciente.fc);
    if (!isNaN(fc) && (fc < 40 || fc > 130)) {
        señalesEncontradas.push(`Frecuencia Cardíaca crítica (${fc} lpm)`);
    }
    
    const temp = parseFloat(datosPaciente.temp);
    // Modo estricto o normal
    const tempUmbral = datosPaciente.modoEstricto ? 39 : 40;
    if (!isNaN(temp) && temp >= tempUmbral) {
        señalesEncontradas.push(`Hipertermia crítica (${temp}°C)`);
    }

    // Presión Arterial
    const pas = parseInt(datosPaciente.pas);
    if (!isNaN(pas) && (pas < 90 || pas > 180)) {
        señalesEncontradas.push(`Presión Sistólica crítica (${pas} mmHg)`);
    }

    // Glucosa
    const glucosa = parseInt(datosPaciente.glucosa);
    if (!isNaN(glucosa) && (glucosa < 60 || glucosa > 300)) {
        señalesEncontradas.push(`Glucosa crítica (${glucosa} mg/dL)`);
    }

    if (datosPaciente.dolor_toracico === 'si') {
        señalesEncontradas.push('Reporta dolor torácico (Triage: Emergencia)');
    }

    // Conciencia AVDI
    const conciencia = (datosPaciente.conciencia || '').toLowerCase();
    if (conciencia === 'dolor' || conciencia === 'inconsciente') {
        señalesEncontradas.push(`Alteración grave del estado mental (${conciencia.toUpperCase()})`);
    }

    if (señalesEncontradas.length > 0) {
        return {
            hit: true,
            nivel: 'Emergencia',
            señales_alarma: señalesEncontradas
        };
    }

    // Default fallback seguro
    return {
        hit: false,
        nivel: 'Autocuidado' 
    };
}

module.exports = evaluarSintomas;
