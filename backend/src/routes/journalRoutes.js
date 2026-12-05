const express = require('express');
const pool = require('../../db');
const { authenticate, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate, authorize('advisor'));

const configs = {
    grades: {
        table: 'grades',
        fields: ['grade', 'assessment_type', 'grade_date'],
        select: `id, student_id AS "studentId",
                 subject_id AS "subjectId",
                 grade::float AS grade,
                 assessment_type AS "assessmentType",
                 grade_date::text AS date`
    },
    attendance: {
        table: 'attendance',
        fields: ['status', 'lesson_date', 'lesson_number'],
        select: `id, student_id AS "studentId",
                 subject_id AS "subjectId",
                 status, lesson_date::text AS date,
                 lesson_number AS "lessonNumber"`
    }
};

function validId(value) {
    const n = Number(value);
    return Number.isInteger(n) && n > 0 && n <= 2147483647;
}

function validate(type, body) {
    if (!validId(body.studentId) || !validId(body.subjectId)) {
        return null;
    }

    if (typeof body.date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
        return null;
    }

    if (type === 'grades') {
        const grade = Number(body.grade);

        if (body.grade == null || String(body.grade).trim() === '' ||
            !Number.isFinite(grade) || grade < 0 || grade > 100 ||
            typeof body.assessmentType !== 'string' ||
            !body.assessmentType.trim() ||
            body.assessmentType.length > 100) {
            return null;
        }

        return [grade, body.assessmentType.trim(), body.date];
    }

    if (!['present', 'absent', 'late', 'excused'].includes(body.status) ||
        !validId(body.lessonNumber)) {
        return null;
    }

    return [body.status, body.date, Number(body.lessonNumber)];
}

router.get('/subjects', async (req, res, next) => {
    try {
        const result = await pool.query(
            `SELECT id, name, credits, semester
             FROM subjects WHERE advisor_id = $1
             ORDER BY semester, name`,
            [req.user.id]
        );

        res.json({ success: true, subjects: result.rows });
    } catch (error) {
        next(error);
    }
});

for (const [type, config] of Object.entries(configs)) {

    router.get(`/${type}`, async (req, res, next) => {
        try {
            const result = await pool.query(
                `SELECT ${config.select}
                 FROM ${config.table}
                 WHERE advisor_id = $1
                 ORDER BY id DESC`,
                [req.user.id]
            );

            res.json({
                success: true,
                [type]: result.rows
            });
        } catch (error) {
            next(error);
        }
    });

    router.post(`/${type}`, async (req, res, next) => {
        try {
            const values = validate(type, req.body);

            if (!values) {
                return res.status(400).json({
                    success: false,
                    message: 'Деректер дұрыс енгізілмеген'
                });
            }

            const result = await pool.query(
                `INSERT INTO ${config.table}
                 (advisor_id, student_id, subject_id, ${config.fields.join(', ')})
                 VALUES ($1, $2, $3, $4, $5, $6)
                 RETURNING ${config.select}`,
                [
                    req.user.id,
                    req.body.studentId,
                    req.body.subjectId,
                    ...values
                ]
            );

            res.status(201).json({
                success: true,
                record: result.rows[0]
            });
        } catch (error) {
            handleError(error, res, next);
        }
    });

    router.patch(`/${type}/:id`, async (req, res, next) => {
        try {
            const values = validate(type, req.body);

            if (!validId(req.params.id) || !values) {
                return res.status(400).json({
                    success: false,
                    message: 'Деректер дұрыс енгізілмеген'
                });
            }

            const result = await pool.query(
                `UPDATE ${config.table}
                 SET student_id = $3,
                     subject_id = $4,
                     ${config.fields[0]} = $5,
                     ${config.fields[1]} = $6,
                     ${config.fields[2]} = $7
                     ${type === 'grades' ? ', updated_at = NOW()' : ''}
                 WHERE id = $1 AND advisor_id = $2
                 RETURNING ${config.select}`,
                [
                    req.params.id,
                    req.user.id,
                    req.body.studentId,
                    req.body.subjectId,
                    ...values
                ]
            );

            if (!result.rows.length) {
                return res.status(404).json({
                    success: false,
                    message: 'Жазба табылмады'
                });
            }

            res.json({
                success: true,
                record: result.rows[0]
            });
        } catch (error) {
            handleError(error, res, next);
        }
    });
}

router.delete('/grades/:id', async (req, res, next) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'ID дұрыс емес'
            });
        }

        const result = await pool.query(
            `DELETE FROM grades
             WHERE id = $1 AND advisor_id = $2
             RETURNING id`,
            [req.params.id, req.user.id]
        );

        if (!result.rowCount) {
            return res.status(404).json({
                success: false,
                message: 'Баға табылмады'
            });
        }

        res.json({
            success: true,
            message: 'Баға өшірілді'
        });
    } catch (error) {
        next(error);
    }
});

function handleError(error, res, next) {
    if (error.code === '23503') {
        return res.status(400).json({
            success: false,
            message: 'Студент немесе пән қолжетімсіз'
        });
    }

    if (error.code === '23505') {
        return res.status(409).json({
            success: false,
            message: 'Бұл жазба бұрын қосылған'
        });
    }

    if (['23514', '22007', '22008', '22P02'].includes(error.code)) {
        return res.status(400).json({
            success: false,
            message: 'Деректер дұрыс енгізілмеген'
        });
    }

    next(error);
}

module.exports = router;
