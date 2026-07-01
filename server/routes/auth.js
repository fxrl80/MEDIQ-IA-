const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'hackathon_secret_key_123';

// Mock user for demo
const VALID_USER = 'tecnico_01';
const VALID_PASS = '1234';

router.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    if (username === VALID_USER && password === VALID_PASS) {
        const token = jwt.sign({ user: username }, SECRET, { expiresIn: '8h' });
        res.json({ token, message: 'Autenticado con éxito' });
    } else {
        res.status(401).json({ error: 'Credenciales inválidas' });
    }
});

module.exports = router;
