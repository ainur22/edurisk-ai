const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./db');
const authRoutes = require('./src/routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Басты API
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'EduRisk AI Backend жұмыс істеп тұр'
    });
});

// Серверді тексеру
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        status: 'OK',
        service: 'EduRisk AI'
    });
});

// PostgreSQL байланысын тексеру
app.get('/api/db-test', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT current_database() AS database,
                   NOW() AS time
        `);

        res.json({
            success: true,
            message: 'PostgreSQL байланысы орнатылды',
            database: result.rows[0].database,
            time: result.rows[0].time
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            success: false,
            message: 'Деректер базасына қосылу мүмкін болмады'
        });
    }
});

// Авторизация маршруттары
app.use('/api/auth', authRoutes);
app.use('/api/groups', require('./src/routes/groupRoutes'));
app.use('/api/excel', require('./src/routes/excelRoutes'));
app.use('/api/journal', require('./src/routes/journalRoutes'));
app.use('/api', require('./src/routes/academicRoutes'));
app.use('/api/student/study-plans', require('./src/routes/studyPlanRoutes'));

app.use('/api/advisor/modules', require('./src/routes/advisorModulesRoutes'));

// 404 қатесі
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Сұраныс табылмады'
    });
});

// Сервер қателерін өңдеу
app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        success: false,
        message: 'Серверде қате пайда болды'
    });
});

// Серверді іске қосу
app.listen(PORT, () => {
    console.log('================================');
    console.log('EduRisk AI Backend іске қосылды');
    console.log(`Server: http://localhost:${PORT}`);
    console.log(`API: http://localhost:${PORT}/api`);
    console.log('================================');
});




