const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoute = require('./routes/auth');
const { router: patientsRoute } = require('./routes/patients');
const triageRoute = require('./routes/triage');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// API Routes
app.use('/api/auth', authRoute);
app.use('/api/patients', patientsRoute);
app.use('/api/triage', triageRoute); // Assuming triageRoute exports router directly

// Fallback to index.html for SPA
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
    console.log(`[Triaje MVP V3] Server running on http://localhost:${PORT}`);
});
