const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'hackathon_secret_key_123';

// In-memory Database for hackathon (clears on restart to maintain PII constraint)
let patientsDB = [];

// Middleware to protect routes
const requireAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Token requerido' });
    
    const token = authHeader.split(' ')[1];
    jwt.verify(token, SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Token inválido o expirado' });
        req.user = user;
        next();
    });
};

// Get all patients
router.get('/', requireAuth, (req, res) => {
    res.json(patientsDB);
});

// Save a patient (anonymized names to protect PII as requested in principles)
router.post('/', requireAuth, (req, res) => {
    const patient = req.body;
    
    // Mask name for privacy (e.g. "Juan Perez" -> "J*** P****")
    if (patient.nombre) {
        patient.nombre = patient.nombre.split(' ').map(w => w[0] + '*'.repeat(w.length - 1)).join(' ');
    }

    patient.id = Date.now().toString();
    patient.timestamp = Date.now();
    patientsDB.push(patient);
    
    res.json({ success: true, patient });
});

// Delete all patients (For configuration view / reset)
router.delete('/reset', requireAuth, (req, res) => {
    patientsDB = [];
    res.json({ success: true, message: "Base de datos purgada con éxito." });
});

module.exports = { router, requireAuth };
