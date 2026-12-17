const {
    journalTransaction,
    requireAccess,
    registerChange,
    fail
} = require('../services/journalMutationService');

const express = require('express');
const pool = require('../../db');
const { saveRisk } = require('../services/riskService');
const { authenticate, authorize } = require('../middleware/authMiddleware');

const gradeLimits = {
    'Аттестация 1': 30,
    'Аттестация 2': 30,
    'Емтихан': 40,
    'Қорытынды балл': 100
};
const router = express.Router();

router.use(authenticate, authorize('advisor'));

const configs = {
    grades: {
        table: 'grades',
        fields: ['grade', 'assessment_type', 'grade_date'],
        select: `id, student_id AS "studentId",
                 subject_id AS "subjectId",
                 advisor_id AS "advisorId",
                 academic_year AS "academicYear",
                 semester,
                 grade::float AS grade,
                 assessment_type AS "assessmentType",
                 grade_date::text AS date`
    },
    attendance: {
        table: 'attendance',
        fields: ['status', 'lesson_date', 'lesson_number'],
        select: `id, student_id AS "studentId",
                 subject_id AS "subjectId",
                 advisor_id AS "advisorId",
                 academic_year AS "academicYear",
                 semester,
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
            !Number.isFinite(grade) || grade < 0 || grade > (gradeLimits[typeof body.assessmentType === "string" ? body.assessmentType.trim() : ""] ?? 100) ||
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

router.get('/permissions', async (req, res, next) => {
    try {
        const { getJournalPermissions } =
            require('../services/journalPermissionService');

        const permissions = await getJournalPermissions(req.user.id);

        res.json({
            success: true,
            permissions
        });
    } catch (error) {
        next(error);
    }
});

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

            if (!values || !validId(req.body.assignmentId)) {
                fail(400, 'Деректерді толық енгізіңіз');
            }

            const record = await journalTransaction(async db => {
                const assignment = await db.query(`
                    SELECT *
                    FROM teacher_assignments
                    WHERE id = $1
                      AND teacher_id = $2
                      AND subject_id = $3
                      AND is_active = TRUE
                    FOR SHARE
                `, [
                    req.body.assignmentId,
                    req.user.id,
                    req.body.subjectId
                ]);

                if (!assignment.rowCount) {
                    fail(403, 'Бұл пәнге рұқсатыңыз жоқ');
                }

                const a = assignment.rows[0];

                const target = {
                    advisor_id: a.advisor_id,
                    student_id: Number(req.body.studentId),
                    subject_id: a.subject_id,
                    academic_year: a.academic_year,
                    semester: a.semester
                };

                await requireAccess(db, req.user.id, target);

                const result = await db.query(`
                    INSERT INTO ${config.table}
                    (
                        advisor_id,
                        student_id,
                        subject_id,
                        ${config.fields.join(', ')},
                        academic_year,
                        semester
                    )
                    VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
                    RETURNING *
                `, [
                    target.advisor_id,
                    target.student_id,
                    target.subject_id,
                    ...values,
                    target.academic_year,
                    target.semester
                ]);

                const row = result.rows[0];

                await registerChange(
                    db, req.user.id, type,
                    'create', null, row
                );

                const response = await db.query(`
                    SELECT ${config.select}
                    FROM ${config.table}
                    WHERE id = $1
                `, [row.id]);

                return response.rows[0];
            });

            res.status(201).json({
                success: true,
                record
            });

        } catch (error) {
            handleError(error, res, next);
        }
    });

    router.patch(`/${type}/:id`, async (req, res, next) => {
        try {
            const values = validate(type, req.body);

            if (!validId(req.params.id) || !values) {
                fail(400, 'Деректер дұрыс енгізілмеген');
            }

            const record = await journalTransaction(async db => {
                const previous = await db.query(`
                    SELECT *
                    FROM ${config.table}
                    WHERE id = $1
                    FOR UPDATE
                `, [req.params.id]);

                if (!previous.rowCount) {
                    fail(404, 'Жазба табылмады');
                }

                const old = previous.rows[0];

                await requireAccess(db, req.user.id, old);

                if (
                    Number(req.body.studentId) !== old.student_id ||
                    Number(req.body.subjectId) !== old.subject_id
                ) {
                    fail(400, 'Студент пен пәнді ауыстыруға болмайды');
                }

                if (
                    type === 'grades' &&
                    req.body.assessmentType.trim() !== old.assessment_type
                ) {
                    fail(400, 'Бағалау түрін ауыстыруға болмайды');
                }

                const result = await db.query(`
                    UPDATE ${config.table}
                    SET ${config.fields[0]} = $2,
                        ${config.fields[1]} = $3,
                        ${config.fields[2]} = $4
                        ${type === 'grades' ? ', updated_at = NOW()' : ''}
                    WHERE id = $1
                    RETURNING *
                `, [old.id, ...values]);

                const row = result.rows[0];

                await registerChange(
                    db, req.user.id, type,
                    'update', old, row
                );

                const response = await db.query(`
                    SELECT ${config.select}
                    FROM ${config.table}
                    WHERE id = $1
                `, [row.id]);

                return response.rows[0];
            });

            res.json({
                success: true,
                record
            });

        } catch (error) {
            handleError(error, res, next);
        }
    });
}

router.delete('/grades/:id', async (req, res, next) => {
    try {
        if (!validId(req.params.id)) {
            fail(400, 'ID дұрыс емес');
        }

        await journalTransaction(async db => {
            const result = await db.query(`
                SELECT *
                FROM grades
                WHERE id = $1
                FOR UPDATE
            `, [req.params.id]);

            if (!result.rowCount) {
                fail(404, 'Баға табылмады');
            }

            const old = result.rows[0];

            await requireAccess(db, req.user.id, old);

            await db.query(
                'DELETE FROM grades WHERE id = $1',
                [old.id]
            );

            await registerChange(
                db, req.user.id, 'grades',
                'delete', old, null
            );
        });

        res.json({
            success: true,
            message: 'Баға өшірілді'
        });

    } catch (error) {
        handleError(error, res, next);
    }
});

function handleError(error, res, next) {
    if ([400, 403, 404, 409].includes(error.statusCode)) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message
        });
    }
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





