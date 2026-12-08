const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

// JWT токен жасау
const generateToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            algorithm: 'HS256',
            expiresIn: process.env.JWT_EXPIRES_IN || '1d'
        }
    );
};

// Тіркелу
const register = async (req, res) => {
    try {
        const { full_name, email, password } = req.body;

        if (
            typeof full_name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !full_name.trim() ||
            !email.trim()
        ) {
            return res.status(400).json({
                message: 'Барлық өрістерді толтырыңыз'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({
                message: 'Email форматы дұрыс емес'
            });
        }

        if (password.length < 8 || Buffer.byteLength(password) > 72) {
            return res.status(400).json({
                message: 'Пароль кемінде 8 таңба және 72 байттан аспауы керек'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: 'Бұл email бұрын тіркелген'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `INSERT INTO users
            (full_name, email, password_hash, role)
            VALUES ($1, $2, $3, $4)
            RETURNING id, full_name, email, role, created_at`,
            [
                full_name.trim(),
                normalizedEmail,
                passwordHash,
                'student'
            ]
        );

        const user = result.rows[0];

        res.status(201).json({
            message: 'Тіркелу сәтті аяқталды',
            token: generateToken(user),
            user
        });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Бұл email бұрын тіркелген'
            });
        }

        console.error(error.code);

        res.status(500).json({
            message: 'Сервер қатесі'
        });
    }
};

// Жүйеге кіру
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password) > 72
        ) {
            return res.status(400).json({
                message: 'Email мен парольді дұрыс енгізіңіз'
            });
        }

        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email.trim().toLowerCase()]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: 'Email немесе пароль қате'
            });
        }

        const user = result.rows[0];

        const isMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Email немесе пароль қате'
            });
        }

        delete user.password_hash;

        res.json({
            message: 'Жүйеге сәтті кірдіңіз',
            token: generateToken(user),
            user
        });

    } catch (error) {
        console.error(error.code);

        res.status(500).json({
            message: 'Сервер қатесі'
        });
    }
};

// Пайдаланушы профилі
const getMe = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, full_name, email, role, created_at
             FROM users
             WHERE id = $1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Пайдаланушы табылмады'
            });
        }

        res.json({
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error.code);

        res.status(500).json({
            message: 'Сервер қатесі'
        });
    }
};

module.exports = {
    register,
    login,
    getMe
};