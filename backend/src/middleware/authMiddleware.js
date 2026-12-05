const jwt = require('jsonwebtoken');
const pool = require('../../db');

async function authenticate(req, res, next) {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Жүйеге кіру қажет'
        });
    }

    try {
        const token = header.split(' ')[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const result = await pool.query(
            `SELECT id, full_name, email, role
             FROM users
             WHERE id = $1`,
            [decoded.id]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Пайдаланушы табылмады'
            });
        }

        req.user = result.rows[0];

        next();

    } catch (error) {
        if (
            error.name === 'JsonWebTokenError' ||
            error.name === 'TokenExpiredError' ||
            error.name === 'NotBeforeError'
        ) {
            return res.status(401).json({
                success: false,
                message: 'Токен жарамсыз немесе мерзімі аяқталған'
            });
        }

        next(error);
    }
}

function authorize(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Қолжетімділікке рұқсат жоқ'
            });
        }

        next();
    };
}

module.exports = {
    authenticate,
    authorize
};