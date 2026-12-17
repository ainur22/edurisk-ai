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

        const result = await pool.query(`
            SELECT
                u.id,
                u.full_name,
                u.email,
                u.role,
                ARRAY(
                    SELECT ur.role
                    FROM user_roles ur
                    WHERE ur.user_id = u.id
                    ORDER BY ur.role
                ) AS roles
            FROM users u
            WHERE u.id = $1
        `, [decoded.id]);

        if (!result.rowCount) {
            return res.status(401).json({
                success: false,
                message: 'Пайдаланушы табылмады'
            });
        }

        req.user = result.rows[0];

        next();

    } catch (error) {
        if ([
            'JsonWebTokenError',
            'TokenExpiredError',
            'NotBeforeError'
        ].includes(error.name)) {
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
        const userRoles = req.user?.roles || [];

        if (!roles.some(role => userRoles.includes(role))) {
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
