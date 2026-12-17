const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../../db');

// Аккаунт тіркеу
async function register(req, res, next) {
    try {
        const { name, fullName, email, password, role } = req.body;
        const full_name = String(fullName || name || '').trim();
        const normalizedEmail = String(email || '').trim().toLowerCase();

        if (!full_name || !normalizedEmail || !password || !role) {
            return res.status(400).json({
                success: false,
                message: 'Барлық өрістерді толтырыңыз'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Электрондық пошта дұрыс енгізілмеген'
            });
        }

        if (
            typeof password !== 'string' ||
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                success: false,
                message: 'Құпиясөз кемінде 8 таңбадан және ең көбі 72 байттан тұруы керек'
            });
        }

        if (!['advisor', 'student'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Пайдаланушы рөлі дұрыс емес'
            });
        }

        const existingUser = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Бұл электрондық пошта тіркелген'
            });
        }

        // Эдвайзер рөлін өздігінен алуға рұқсат берілмейді
        if (role === 'advisor') {
            return res.status(403).json({
                success: false,
                message: 'Эдвайзер аккаунтын әкімші растауы қажет'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `INSERT INTO users
                (full_name, email, password_hash, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, full_name, email, role`,
            [full_name, normalizedEmail, passwordHash, role]
        );

        const user = result.rows[0];

        return res.status(201).json({
            success: true,
            message: 'Аккаунт сәтті тіркелді',
            user: {
                id: user.id,
                name: user.full_name,
                email: user.email,
                role: user.role, roles: user.roles || [user.role]
            }
        });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Бұл электрондық пошта тіркелген'
            });
        }

        next(error);
    }
}

// Жүйеге кіру
async function login(req, res, next) {
    try {
        const { email, password } = req.body;

        if (!email || typeof password !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Электрондық пошта мен құпиясөзді енгізіңіз'
            });
        }

        const result = await pool.query(
            `SELECT u.*,
    ARRAY(
        SELECT ur.role
        FROM user_roles ur
        WHERE ur.user_id = u.id
        ORDER BY ur.role
    ) AS roles
 FROM users u
 WHERE u.email = $1`,
            [String(email).trim().toLowerCase()]
        );

        const user = result.rows[0];

        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({
                success: false,
                message: 'Электрондық пошта немесе құпиясөз қате'
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role, roles: user.roles || [user.role]
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '24h'
            }
        );

        return res.json({
            success: true,
            message: 'Жүйеге сәтті кірдіңіз',
            token,
            user: {
                id: user.id,
                name: user.full_name,
                email: user.email,
                role: user.role, roles: user.roles || [user.role]
            }
        });

    } catch (error) {
        next(error);
    }
}

// Жеке профиль
async function getMe(req, res) {
    return res.json({
        success: true,
        user: {
            id: req.user.id,
            name: req.user.full_name,
            email: req.user.email,
            role: req.user.role, roles: req.user.roles
        }
    });
}

module.exports = {
    register,
    login,
    getMe
};
