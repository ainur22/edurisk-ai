const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const excelRoutes = require('./routes/excelRoutes');
const journalRoutes = require('./routes/journalRoutes');

const app = express();

app.use(cors({
    origin: 'http://localhost:5173'
}));

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/excel', excelRoutes);
app.use('/api/journal', journalRoutes);

const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
    res.json({
        message: 'EduRisk AI сервері жұмыс істеп тұр!'
    });
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'EduRisk AI'
    });
});

app.listen(PORT, () => {
    console.log(`EduRisk AI: http://localhost:${PORT}`);
});