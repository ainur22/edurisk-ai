const express = require('express');
const pool = require('../../db');

const {
    authenticate,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate, authorize('advisor'));

router.get('/', async (req, res, next) => {
    try {
        const result = await pool.query(
            `SELECT g.id, g.name, g.specialty,
                    COUNT(s.id)::int AS "studentCount"
             FROM groups g
             LEFT JOIN students s
               ON s.group_id = g.id
               AND s.advisor_id = g.advisor_id
             WHERE g.advisor_id = $1
             GROUP BY g.id
             ORDER BY g.name`,
            [req.user.id]
        );

        res.json({
            success: true,
            groups: result.rows
        });
    } catch (error) {
        next(error);
    }
});

router.post('/', async (req, res, next) => {
    try {
        const name = String(req.body.name || '').trim();
        const specialty = String(req.body.specialty || '').trim();

        if (!name || name.length > 100 || specialty.length > 255) {
            return res.status(400).json({
                message: 'Топ мәліметтерін дұрыс енгізіңіз'
            });
        }

        const result = await pool.query(
            `INSERT INTO groups (advisor_id, name, specialty)
             VALUES ($1, $2, $3)
             RETURNING id, name, specialty`,
            [req.user.id, name, specialty || null]
        );

        res.status(201).json({
            success: true,
            group: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Бұл топ бұрыннан бар'
            });
        }

        next(error);
    }
});

module.exports = router;
