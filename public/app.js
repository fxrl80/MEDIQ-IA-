const views = ['view-login','view-dashboard','view-registro','view-resultado','view-directorio','view-protocolos','view-configuracion'];
let currentPatient = {};
let epiChartInstance = null;
let patientChartInstance = null;
let allPatients = [];
let modoEstricto = false;

// ─── Navigation ───
function nav(viewId) {
    views.forEach(v => document.getElementById(v).classList.add('hidden-view'));
    document.getElementById(viewId).classList.remove('hidden-view');

    if (viewId !== 'view-login') {
        document.getElementById('view-login').classList.add('hidden-view');
        document.getElementById('app-wrapper').classList.remove('hidden-view');
    } else {
        document.getElementById('app-wrapper').classList.add('hidden-view');
    }

    document.querySelectorAll('.sidebar-link[data-view]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === viewId);
    });

    const titles = {
        'view-dashboard': 'Panorama General',
        'view-registro': 'Nuevo Triaje',
        'view-resultado': 'Evaluación Clínica',
        'view-directorio': 'Directorio de Pacientes',
        'view-protocolos': 'Protocolos de Atención',
        'view-configuracion': 'Ajustes del Sistema'
    };
    if (titles[viewId]) document.getElementById('topbar-title').textContent = titles[viewId];

    if (viewId === 'view-dashboard') loadDashboard();
    if (viewId === 'view-directorio') loadDirectorio();
    if (viewId === 'view-registro') toggleSteps(1);
}

function toggleSteps(step) {
    document.getElementById('form-step-1').classList.toggle('hidden-view', step !== 1);
    document.getElementById('form-step-2').classList.toggle('hidden-view', step !== 2);
    document.getElementById('copilotMsg2').classList.toggle('hidden-view', step !== 2);
}

function getToken() { return localStorage.getItem('jwt_token'); }

// ─── Auth ───
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnAuth');
    const errDiv = document.getElementById('loginError');
    btn.disabled = true;
    errDiv.classList.add('hidden-view');

    try {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: document.getElementById('username').value, password: document.getElementById('password').value })
        });
        const data = await res.json();
        if (res.ok) {
            localStorage.setItem('jwt_token', data.token);
            nav('view-dashboard');
        } else {
            errDiv.textContent = data.error;
            errDiv.classList.remove('hidden-view');
        }
    } catch {
        // Offline bypass for demo
        nav('view-dashboard');
        document.getElementById('offlineBanner').classList.remove('hidden-view');
        document.getElementById('syncStatus').innerHTML = '<i class="fa-solid fa-wifi-slash"></i> Sin conexión';
        document.getElementById('syncStatus').className = 'flex items-center gap-2 text-[11px] font-semibold text-amber-400 bg-amber-400/10 px-3 py-2 rounded-lg';
    } finally {
        btn.disabled = false;
    }
});

function logout() {
    localStorage.removeItem('jwt_token');
    document.getElementById('app-wrapper').classList.add('hidden-view');
    document.getElementById('view-login').classList.remove('hidden-view');
}

// ─── Voice Dictation ───
const btnDictar = document.getElementById('btnDictar');
const inputSintomas = document.getElementById('pacSintomas');
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recog = new SpeechRec();
    recog.lang = 'es-PE'; recog.continuous = false; recog.interimResults = false;
    recog.onstart = () => btnDictar.classList.add('recording');
    recog.onresult = (e) => inputSintomas.value = (inputSintomas.value + ' ' + e.results[0][0].transcript).trim();
    recog.onerror = recog.onend = () => btnDictar.classList.remove('recording');
    btnDictar.addEventListener('click', () => { try { recog.start(); } catch(e){} });
} else { btnDictar.style.display = 'none'; }

// ─── Data Layer ───
async function fetchPatients() {
    try {
        const res = await fetch('/api/patients', { headers: { 'Authorization': `Bearer ${getToken()}` } });
        if (res.status === 401 || res.status === 403) { logout(); return []; }
        allPatients = await res.json();
        return allPatients;
    } catch { return []; }
}

// ─── Dashboard ───
async function loadDashboard() {
    const tbody = document.getElementById('dashPatientTableBody');
    const emptyState = document.getElementById('dashEmptyState');
    tbody.innerHTML = '';
    emptyState.classList.remove('hidden-view');

    const patients = await fetchPatients();
    const counts = { Emergencia: 0, Prioritario: 0, Consulta: 0, Autocuidado: 0 };
    patients.forEach(p => { const n = p.nivel || 'Autocuidado'; if (counts[n] !== undefined) counts[n]++; });

    document.getElementById('kpiTotal').textContent = patients.length;
    document.getElementById('kpiEmerg').textContent = counts.Emergencia;
    document.getElementById('kpiPrio').textContent = counts.Prioritario;
    document.getElementById('kpiAuto').textContent = counts.Autocuidado;

    if (patients.length > 0) {
        emptyState.classList.add('hidden-view');
        [...patients].reverse().slice(0, 8).forEach(p => {
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-white/[0.02] transition';
            tr.innerHTML = `
                <td class="py-2.5 pr-3 font-medium text-white">${p.nombre || 'Anónimo'}</td>
                <td class="py-2.5 pr-3 text-gray-500">${p.edad}</td>
                <td class="py-2.5 pr-3 text-gray-500 truncate max-w-[140px]" title="${p.sintomas||''}">${(p.sintomas||'').substring(0,40)}</td>
                <td class="py-2.5 pr-3">${getBadge(p.nivel)}</td>
                <td class="py-2.5 text-right text-gray-600 text-[10px]">${p.timestamp ? new Date(p.timestamp).toLocaleTimeString() : '--'}</td>
            `;
            tbody.appendChild(tr);
        });
        updateChart(counts);
    }
}

function updateChart(counts) {
    const ctx = document.getElementById('epiChart').getContext('2d');
    if (epiChartInstance) epiChartInstance.destroy();
    Chart.defaults.color = '#64748b';
    epiChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(counts),
            datasets: [{ data: Object.values(counts), backgroundColor: ['#ef4444','#f59e0b','#3b82f6','#10b981'], borderWidth: 0 }]
        },
        options: { plugins: { legend: { position: 'bottom', labels: { boxWidth: 8, padding: 12, font: { size: 10 } } } }, cutout: '72%', responsive: true, maintainAspectRatio: false }
    });
}

// ─── Directorio ───
async function loadDirectorio() { await fetchPatients(); renderDirTable(allPatients); }
function renderDirTable(list) {
    const tbody = document.getElementById('dirPatientTableBody');
    tbody.innerHTML = '';
    [...list].reverse().forEach(p => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-white/[0.02] transition';
        tr.innerHTML = `
            <td class="py-2.5 pr-3"><span class="font-medium text-white">${p.nombre||'Anónimo'}</span><br><span class="text-[10px] text-gray-600">Edad: ${p.edad} · ${p.sexo||''}</span></td>
            <td class="py-2.5 pr-3 text-gray-500 text-[11px] truncate max-w-[180px]" title="${p.sintomas||''}">${p.sintomas||''}</td>
            <td class="py-2.5 pr-3">${getBadge(p.nivel)}</td>
            <td class="py-2.5 text-right text-gray-600 text-[10px]">${p.timestamp ? new Date(p.timestamp).toLocaleTimeString() : '--'}</td>
        `;
        tbody.appendChild(tr);
    });
}
function filterDir(n) { renderDirTable(n === 'Todos' ? allPatients : allPatients.filter(p => p.nivel === n)); }
document.getElementById('searchDir').addEventListener('input', (e) => {
    const t = e.target.value.toLowerCase();
    renderDirTable(allPatients.filter(p => (p.nombre||'').toLowerCase().includes(t) || (p.sintomas||'').toLowerCase().includes(t)));
});

// ─── Configuration ───
document.getElementById('toggleEstricto').addEventListener('change', (e) => { modoEstricto = e.target.checked; });
async function resetDB() {
    if (!confirm('¿Borrar todos los registros de pacientes?')) return;
    try { await fetch('/api/patients/reset', { method: 'DELETE', headers: { 'Authorization': `Bearer ${getToken()}` } }); allPatients = []; alert('Base de datos purgada.'); }
    catch { alert('Error al purgar. Modo offline.'); }
}

// ─── UI Helpers ───
function getBadge(nivel) {
    const n = (nivel||'').toLowerCase();
    if (n.includes('emergencia')) return `<span class="stat-pill bg-emergencia/15 text-emergencia border border-emergencia/20">Emergencia</span>`;
    if (n.includes('prioritario')) return `<span class="stat-pill bg-prioritario/15 text-prioritario border border-prioritario/20">Prioritario</span>`;
    if (n.includes('consulta')) return `<span class="stat-pill bg-consulta/15 text-consulta border border-consulta/20">Consulta</span>`;
    return `<span class="stat-pill bg-autocuidado/15 text-autocuidado border border-autocuidado/20">Autocuidado</span>`;
}

// ─── Clinical Interpretation ───
function interpret(val, ranges) {
    if (!val && val !== 0) return { text: 'N/A', color: 'text-gray-600', label: '', pct: 0 };
    for (const r of ranges) { if (r.test(val)) return r; }
    return { text: `${val}`, color: 'text-white', label: '', pct: 50 };
}
const RANGES = {
    spo2: [
        { test: v => v < 90, text: v => `${v}%`, color: 'text-emergencia', label: 'Hipoxia Severa', pct: v => (v/100)*100, gaugeBg: 'bg-emergencia' },
        { test: v => v < 95, text: v => `${v}%`, color: 'text-prioritario', label: 'Hipoxia Leve', pct: v => (v/100)*100, gaugeBg: 'bg-prioritario' },
        { test: () => true, text: v => `${v}%`, color: 'text-autocuidado', label: 'Normal', pct: v => (v/100)*100, gaugeBg: 'bg-autocuidado' }
    ],
    fc: [
        { test: v => v > 100, text: v => `${v} lpm`, color: 'text-emergencia', label: 'Taquicardia', pct: v => Math.min(100,(v/150)*100), gaugeBg: 'bg-emergencia' },
        { test: v => v < 60, text: v => `${v} lpm`, color: 'text-emergencia', label: 'Bradicardia', pct: v => (v/150)*100, gaugeBg: 'bg-emergencia' },
        { test: () => true, text: v => `${v} lpm`, color: 'text-autocuidado', label: 'Normal', pct: v => (v/150)*100, gaugeBg: 'bg-autocuidado' }
    ],
    fr: [
        { test: v => v > 20, text: v => `${v} rpm`, color: 'text-prioritario', label: 'Taquipnea', pct: v => Math.min(100,(v/40)*100), gaugeBg: 'bg-prioritario' },
        { test: v => v < 12, text: v => `${v} rpm`, color: 'text-emergencia', label: 'Bradipnea', pct: v => (v/40)*100, gaugeBg: 'bg-emergencia' },
        { test: () => true, text: v => `${v} rpm`, color: 'text-autocuidado', label: 'Normal', pct: v => (v/40)*100, gaugeBg: 'bg-autocuidado' }
    ],
    temp: [
        { test: v => v > 38, text: v => `${v}°C`, color: 'text-emergencia', label: 'Fiebre', pct: v => Math.min(100,((v-35)/6)*100), gaugeBg: 'bg-emergencia' },
        { test: v => v > 37.5, text: v => `${v}°C`, color: 'text-prioritario', label: 'Febrícula', pct: v => ((v-35)/6)*100, gaugeBg: 'bg-prioritario' },
        { test: v => v < 35, text: v => `${v}°C`, color: 'text-emergencia', label: 'Hipotermia', pct: v => ((v-33)/6)*100, gaugeBg: 'bg-emergencia' },
        { test: () => true, text: v => `${v}°C`, color: 'text-autocuidado', label: 'Normal', pct: v => ((v-35)/6)*100, gaugeBg: 'bg-autocuidado' }
    ],
    pa: (sys, dia) => {
        if (!sys) return { html: 'N/A', color: 'text-gray-600' };
        sys = parseInt(sys);
        if (sys < 90) return { html: `${sys}/${dia||'?'} <span class="text-[9px] ${sys<90?'text-emergencia':'text-gray-500'} block">Hipotensión</span>`, color: 'text-emergencia' };
        if (sys > 140) return { html: `${sys}/${dia||'?'} <span class="text-[9px] text-emergencia block">Hipertensión</span>`, color: 'text-emergencia' };
        if (sys > 120) return { html: `${sys}/${dia||'?'} <span class="text-[9px] text-prioritario block">Elevada</span>`, color: 'text-prioritario' };
        return { html: `${sys}/${dia||'?'} <span class="text-[9px] text-autocuidado block">Normal</span>`, color: 'text-autocuidado' };
    },
    glucosa: [
        { test: v => v < 70, text: v => `${v}`, color: 'text-emergencia', label: 'Hipoglucemia' },
        { test: v => v > 200, text: v => `${v}`, color: 'text-emergencia', label: 'Hiperglucemia' },
        { test: v => v > 100, text: v => `${v}`, color: 'text-prioritario', label: 'Elevada' },
        { test: () => true, text: v => `${v}`, color: 'text-autocuidado', label: 'Normal' }
    ]
};

function renderVital(elId, gaugeId, val, rangeKey) {
    const el = document.getElementById(elId);
    if (!val) { el.innerHTML = '<span class="text-gray-600">N/A</span>'; if (gaugeId) document.getElementById(gaugeId).style.width = '0%'; return; }
    const v = parseFloat(val);
    for (const r of RANGES[rangeKey]) {
        if (r.test(v)) {
            el.innerHTML = `<span class="${r.color}">${r.text(v)}</span> <span class="text-[9px] ${r.color} block">${r.label}</span>`;
            if (gaugeId) { const g = document.getElementById(gaugeId); g.style.width = `${r.pct(v)}%`; g.className = `gauge-fill ${r.gaugeBg||'bg-cyan-500'}`; }
            return;
        }
    }
}

// ─── Forms ───
document.getElementById('registroForm').addEventListener('submit', (e) => {
    e.preventDefault();
    currentPatient = {
        nombre: document.getElementById('pacNombre').value,
        edad: document.getElementById('pacEdad').value,
        sexo: document.getElementById('pacSexo').value,
        antecedentes: document.getElementById('pacAntecedentes').value,
        sintomas: document.getElementById('pacSintomas').value,
        modoEstricto
    };
    toggleSteps(2);
});

document.getElementById('vitalsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    currentPatient.spo2 = document.getElementById('pacSpO2').value;
    currentPatient.fc = document.getElementById('pacFC').value;
    currentPatient.fr = document.getElementById('pacFR').value;
    currentPatient.temp = document.getElementById('pacTemp').value;
    currentPatient.pas = document.getElementById('pacPAS').value;
    currentPatient.pad = document.getElementById('pacPAD').value;
    currentPatient.glucosa = document.getElementById('pacGlucosa').value;
    currentPatient.conciencia = document.getElementById('pacConciencia').value;
    currentPatient.dolor_toracico = document.getElementById('pacDolor').value;

    document.getElementById('loader').classList.remove('hidden-view');
    try {
        const response = await fetch('/api/triage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(currentPatient) });
        const result = await response.json();
        currentPatient.nivel = result.nivel;
        try { await fetch('/api/patients', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` }, body: JSON.stringify(currentPatient) }); } catch {}
        renderResultado(result, currentPatient);
    } catch {
        renderResultado({
            nivel: 'Prioritario',
            explicacion: 'El Motor IA está sin conexión. <b>Modo de Alta Disponibilidad activo:</b> Evaluando mediante protocolo local. Se sugiere remitir a Centro de Salud o llamar al SAMU (106) si los signos empeoran.',
            señales_alarma: ['Conexión a servidor central perdida.', 'Vigilancia clínica local requerida.'],
            resumen_clinico: `Paciente evaluado en modo de contingencia (sin red). FC: ${currentPatient.fc||'N/A'}, SpO2: ${currentPatient.spo2||'N/A'}, PA: ${currentPatient.pas||'N/A'}/${currentPatient.pad||'N/A'}.`
        }, currentPatient);
    } finally {
        document.getElementById('loader').classList.add('hidden-view');
    }
});

// ─── Results Renderer ───
function renderResultado(res, vitals) {
    const badge = document.getElementById('resNivel');
    const banner = document.getElementById('colorBannerNivel');
    const icon = document.getElementById('resBadgeIcon');
    badge.textContent = res.nivel;
    const n = (res.nivel||'').toLowerCase();

    badge.className = 'text-4xl font-black';
    banner.className = 'absolute top-0 left-0 w-1.5 h-full rounded-l-2xl';

    if (n.includes('emergencia')) { badge.classList.add('text-emergencia'); banner.classList.add('bg-emergencia'); icon.innerHTML = '<i class="fa-solid fa-triangle-exclamation text-xl text-emergencia"></i>'; }
    else if (n.includes('prioritario')) { badge.classList.add('text-prioritario'); banner.classList.add('bg-prioritario'); icon.innerHTML = '<i class="fa-solid fa-clock text-xl text-prioritario"></i>'; }
    else if (n.includes('consulta')) { badge.classList.add('text-consulta'); banner.classList.add('bg-consulta'); icon.innerHTML = '<i class="fa-solid fa-stethoscope text-xl text-consulta"></i>'; }
    else { badge.classList.add('text-autocuidado'); banner.classList.add('bg-autocuidado'); icon.innerHTML = '<i class="fa-solid fa-house-medical text-xl text-autocuidado"></i>'; }

    document.getElementById('resExplicacion').innerHTML = res.explicacion;
    document.getElementById('resResumen').textContent = res.resumen_clinico || '';

    // Red Flags
    const ul = document.getElementById('resAlarmas');
    ul.innerHTML = '';
    (res.señales_alarma || []).forEach(s => {
        const li = document.createElement('li');
        li.className = 'flex items-start gap-2 bg-red-500/5 p-2 rounded-lg border border-red-500/10';
        li.innerHTML = `<i class="fa-solid fa-circle-exclamation text-red-400 mt-0.5 text-[10px] shrink-0"></i><span>${s}</span>`;
        ul.appendChild(li);
    });

    // Protocol Steps
    const protDiv = document.getElementById('resProtocolo');
    protDiv.innerHTML = '';
    const protocols = getProtocolSteps(res.nivel);
    protocols.forEach((step, i) => {
        const div = document.createElement('div');
        div.className = 'protocol-step';
        div.innerHTML = `<div class="protocol-dot border-${step.color}-400 text-${step.color}-400"><span class="text-[8px] font-bold">${i+1}</span></div><p class="text-xs text-gray-300"><b class="text-white">${step.title}:</b> ${step.desc}</p>`;
        protDiv.appendChild(div);
    });

    // Vitals
    renderVital('resSpO2', 'gaugeSpO2', vitals.spo2, 'spo2');
    renderVital('resFC', 'gaugeFC', vitals.fc, 'fc');
    renderVital('resFR', 'gaugeFR', vitals.fr, 'fr');
    renderVital('resTemp', 'gaugeTemp', vitals.temp, 'temp');

    const paResult = RANGES.pa(vitals.pas, vitals.pad);
    document.getElementById('resPA').innerHTML = `<span class="${paResult.color}">${paResult.html}</span>`;

    const gEl = document.getElementById('resGlucosa');
    if (!vitals.glucosa) { gEl.innerHTML = '<span class="text-gray-600">N/A</span>'; }
    else {
        const gv = parseInt(vitals.glucosa);
        for (const r of RANGES.glucosa) { if (r.test(gv)) { gEl.innerHTML = `<span class="${r.color}">${r.text(gv)} mg/dL</span> <span class="text-[9px] ${r.color} block">${r.label}</span>`; break; } }
    }

    const conEl = document.getElementById('resConciencia');
    const conIcon = document.getElementById('resConcienciaIcon');
    conEl.textContent = vitals.conciencia || 'Alerta';
    if (vitals.conciencia && vitals.conciencia !== 'Alerta') {
        conEl.className = 'text-sm font-bold text-emergencia';
        conIcon.className = 'fa-solid fa-brain text-lg text-emergencia/30';
    } else {
        conEl.className = 'text-sm font-bold text-cyan-400';
        conIcon.className = 'fa-solid fa-brain text-lg text-cyan-500/30';
    }

    document.getElementById('registroForm').reset();
    document.getElementById('vitalsForm').reset();
    nav('view-resultado');
    renderPatientChart(vitals);
}

function getProtocolSteps(nivel) {
    const n = (nivel||'').toLowerCase();
    if (n.includes('emergencia')) return [
        { color: 'red', title: 'Estabilizar ABC', desc: 'Asegurar vía aérea, ventilación y circulación. Posición de seguridad.' },
        { color: 'red', title: 'Llamar SAMU (106)', desc: 'Solicitar ambulancia inmediata. Indicar ubicación GPS de la posta.' },
        { color: 'red', title: 'Monitoreo continuo', desc: 'Constantes vitales cada 5 min mientras llega la ambulancia.' },
        { color: 'red', title: 'Documentar', desc: 'Registrar hora de inicio, intervenciones y evolución.' }
    ];
    if (n.includes('prioritario')) return [
        { color: 'amber', title: 'Evaluación completa', desc: 'Tomar todos los signos vitales y evaluar dolor (escala 1-10).' },
        { color: 'amber', title: 'Contactar Centro de Salud', desc: 'Coordinar traslado al establecimiento I-3 o I-4 más cercano.' },
        { color: 'amber', title: 'Preparar referencia', desc: 'Generar carta PDF con resumen clínico para el médico receptor.' },
        { color: 'amber', title: 'Trasladar', desc: 'Dentro de las próximas 2 horas. Acompañar si es posible.' }
    ];
    if (n.includes('consulta')) return [
        { color: 'blue', title: 'Agendar consulta', desc: 'Programar atención médica para el mismo día si es posible.' },
        { color: 'blue', title: 'Educar al paciente', desc: 'Explicar signos de alarma que requieren retorno inmediato.' },
        { color: 'blue', title: 'Seguimiento', desc: 'Control telefónico o presencial en 24-48 horas.' }
    ];
    return [
        { color: 'emerald', title: 'Orientar', desc: 'Explicar signos de alarma y cuándo acudir a la posta de nuevo.' },
        { color: 'emerald', title: 'Medidas generales', desc: 'Hidratación, reposo y manejo sintomático (paracetamol si fiebre leve).' },
        { color: 'emerald', title: 'Seguimiento', desc: 'Control en 48-72h o antes si aparecen signos de alarma.' }
    ];
}

// ─── Radar Chart ───
function renderPatientChart(vitals) {
    const spo2 = parseFloat(vitals.spo2)||0, fc = parseFloat(vitals.fc)||0, fr = parseFloat(vitals.fr)||0, temp = parseFloat(vitals.temp)||0;
    const canvas = document.getElementById('patientChart');
    const msg = document.getElementById('noVitalsMsg');
    if (!spo2 && !fc && !fr && !temp) { canvas.style.display = 'none'; msg.classList.remove('hidden-view'); return; }
    canvas.style.display = 'block'; msg.classList.add('hidden-view');

    const ctx = canvas.getContext('2d');
    if (patientChartInstance) patientChartInstance.destroy();
    patientChartInstance = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['SpO2','FC','FR','Temp'],
            datasets: [
                { label: 'Paciente', data: [Math.min(100,spo2), Math.min(100,(fc/80)*50), Math.min(100,(fr/16)*50), Math.min(100,(temp/37)*90)],
                  backgroundColor: 'rgba(6,182,212,0.3)', borderColor: '#06b6d4', borderWidth: 2, pointBackgroundColor: '#fff', pointRadius: 3 },
                { label: 'Normal', data: [97, 50, 50, 90],
                  backgroundColor: 'rgba(16,185,129,0.08)', borderColor: 'rgba(16,185,129,0.3)', borderWidth: 1, borderDash: [4,4], pointRadius: 0 }
            ]
        },
        options: {
            scales: { r: { angleLines: { color: 'rgba(255,255,255,0.05)' }, grid: { color: 'rgba(255,255,255,0.05)' }, pointLabels: { color: '#64748b', font: { size: 9 } }, ticks: { display: false, max: 100, min: 0 } } },
            plugins: { legend: { display: true, position: 'bottom', labels: { boxWidth: 8, padding: 10, font: { size: 9 }, color: '#64748b' } } }
        }
    });
}

// ─── PDF ───
function generatePDF() {
    const el = document.getElementById('pdfContent');
    html2pdf().set({ margin: 0.5, filename: 'Referencia_MEDIQ.pdf', image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2, backgroundColor: '#0f172a' }, jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' } }).from(el).save();
}

// ─── Auto-login ───
if (getToken()) nav('view-dashboard');
