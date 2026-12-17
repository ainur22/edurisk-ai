const express = require('express');
const pool = require('../../db');

const {
    authenticate,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate, authorize('student'));

function validate(body) {
    const { title, subjectName, planDate, planTime, priority } = body;

    if (body.priority !== undefined && !['low', 'medium', 'high'].includes(body.priority)) return false;

    if (
        typeof title !== 'string' ||
        !title.trim() ||
        title.length > 255
    ) return false;

    if (
        typeof planDate !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(planDate)
    ) return false;

    const date = new Date(planDate + 'T00:00:00Z');

    if (
        !Number.isFinite(date.getTime()) ||
        date.toISOString().slice(0, 10) !== planDate
    ) return false;

    if (
        subjectName != null &&
        (typeof subjectName !== 'string' ||
         subjectName.length > 255)
    ) return false;

    if (
        planTime &&
        (typeof planTime !== 'string' ||
         !/^([01]\d|2[0-3]):[0-5]\d$/.test(planTime))
    ) return false;

    return true;
}

function validId(id) {
    const n = Number(id);
    return Number.isInteger(n) && n > 0 && n <= 2147483647;
}

// GET: student's personal study plans

router.get('/', async (req, res, next) => {
    try {
        const result = await pool.query(`
            SELECT
                p.id,
                p.title,
                p.subject_name AS "subjectName",
                p.plan_date::text AS "planDate",
                TO_CHAR(p.plan_time, 'HH24:MI') AS "planTime",
                p.is_completed AS "isCompleted", p.priority
            FROM student_study_plans p
            JOIN students s ON s.id = p.student_id
            WHERE s.user_id = $1
            ORDER BY p.plan_date, p.plan_time, p.id
        `, [req.user.id]);

        res.json({
            success: true,
            plans: result.rows
        });

    } catch (error) {
        next(error);
    }
});

// POST: create a plan

router.post('/', async (req, res, next) => {
    try {
        if (!validate(req.body)) {
            return res.status(400).json({
                success: false,
                message: 'Деректерді дұрыс толтырыңыз.'
            });
        }

        const {
            title, subjectName, planDate, planTime, priority
        } = req.body;

        const result = await pool.query(`
            INSERT INTO student_study_plans (
                student_id,
                title,
                subject_name,
                plan_date,
                plan_time, priority
            )
            SELECT
                id, $2, $3, $4, $5, COALESCE($6, 'medium')
            FROM students
            WHERE user_id = $1
            RETURNING id
        `, [
            req.user.id,
            title.trim(),
            subjectName?.trim() || null,
            planDate,
            planTime || null,
            priority ?? null
        ]);

        if (!result.rowCount) {
            return res.status(404).json({
                success: false,
                message: 'Академиялық аккаунт байланыстырылмаған.'
            });
        }

        res.status(201).json({
            success: true,
            id: result.rows[0].id,
            message: 'Оқу жоспары қосылды.'
        });

    } catch (error) {
        next(error);
    }
});

// PATCH: edit a plan

router.patch('/:id', async (req, res, next) => {
    try {
        if (!validId(req.params.id) || !validate(req.body)) {
            return res.status(400).json({
                success: false,
                message: 'Деректер дұрыс емес.'
            });
        }

        const {
            title, subjectName, planDate, planTime, priority
        } = req.body;

        const result = await pool.query(`
            UPDATE student_study_plans p
            SET
                title = $3,
                subject_name = $4,
                plan_date = $5,
                plan_time = $6,
                priority = COALESCE($7, p.priority),
                updated_at = NOW()
            FROM students s
            WHERE p.student_id = s.id
              AND s.user_id = $1
              AND p.id = $2
            RETURNING p.id
        `, [
            req.user.id,
            req.params.id,
            title.trim(),
            subjectName?.trim() || null,
            planDate,
            planTime || null,
            priority ?? null
        ]);

        if (!result.rowCount) {
            return res.status(404).json({
                success: false,
                message: 'Жоспар табылмады.'
            });
        }

        res.json({ success: true });

    } catch (error) {
        next(error);
    }
});

// PATCH: completion status

router.patch('/:id/complete', async (req, res, next) => {
    try {
        if (
            !validId(req.params.id) ||
            typeof req.body.isCompleted !== 'boolean'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Деректер дұрыс емес.'
            });
        }

        const result = await pool.query(`
            UPDATE student_study_plans p
            SET
                is_completed = $3,
                updated_at = NOW()
            FROM students s
            WHERE p.student_id = s.id
              AND s.user_id = $1
              AND p.id = $2
            RETURNING p.id
        `, [
            req.user.id,
            req.params.id,
            req.body.isCompleted
        ]);

        if (!result.rowCount) {
            return res.status(404).json({
                success: false,
                message: 'Жоспар табылмады.'
            });
        }

        res.json({ success: true });

    } catch (error) {
        next(error);
    }
});

// DELETE: remove a plan

router.delete('/:id', async (req, res, next) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Жоспар идентификаторы дұрыс емес.'
            });
        }

        const result = await pool.query(`
            DELETE FROM student_study_plans p
            USING students s
            WHERE p.student_id = s.id
              AND s.user_id = $1
              AND p.id = $2
            RETURNING p.id
        `, [req.user.id, req.params.id]);

        if (!result.rowCount) {
            return res.status(404).json({
                success: false,
                message: 'Жоспар табылмады.'
            });
        }

        res.json({ success: true });

    } catch (error) {
        next(error);
    }
});

module.exports = router;

