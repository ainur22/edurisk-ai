const pool = require('../../db');

async function getNotificationSettings(req, res, next) {
    try {
        const result = await pool.query(`
            SELECT academic, risk, tasks
            FROM user_notification_settings
            WHERE user_id = $1
        `, [req.user.id]);

        res.json({
            success: true,
            settings: result.rows[0] || {
                academic: false,
                risk: false,
                tasks: false
            }
        });

    } catch (error) {
        next(error);
    }
}

async function updateNotificationSettings(req, res, next) {
    try {
        const { academic, risk, tasks } = req.body || {};

        if (
            typeof academic !== 'boolean' ||
            typeof risk !== 'boolean' ||
            typeof tasks !== 'boolean'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Баптаулар дұрыс енгізілмеген'
            });
        }

        const result = await pool.query(`
            INSERT INTO user_notification_settings
                (user_id, academic, risk, tasks)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (user_id)
            DO UPDATE SET
                academic = EXCLUDED.academic,
                risk = EXCLUDED.risk,
                tasks = EXCLUDED.tasks,
                updated_at = NOW()
            RETURNING academic, risk, tasks
        `, [req.user.id, academic, risk, tasks]);

        res.json({
            success: true,
            message: 'Баптаулар сақталды',
            settings: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    getNotificationSettings,
    updateNotificationSettings
};
