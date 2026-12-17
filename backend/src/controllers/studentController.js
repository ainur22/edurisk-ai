const { calculateAcademicResult } = require('../services/academicService');
const pool = require('../../db');

async function getMyAcademicData(req, res, next) {
    try {
        const result = await pool.query(`
            SELECT
                s.id,
                s.full_name AS "fullName",
                s.student_code AS "studentCode",
                s.advisor_id,
                COALESCE(s.specialty, g.specialty) AS specialty,
                g.name AS "group",
                s.course,
                s.gpa::float AS gpa,
                s.target_gpa::float AS "targetGpa",
                 s.semester_gpa::float AS "semesterGpa",
                 s.yearly_gpa::float AS "yearlyGpa",
                COALESCE(r.risk_level, 'unknown') AS "riskLevel",
                r.risk_score::float AS "riskScore",
                COALESCE(r.risk_factors, '[]'::jsonb) AS "riskFactors",
                r.recommendation
            FROM students s
            JOIN groups g
                ON g.id = s.group_id
                AND g.advisor_id = s.advisor_id
            LEFT JOIN LATERAL (
                SELECT *
                FROM risks
                WHERE student_id = s.id
                  AND advisor_id = s.advisor_id
                ORDER BY calculated_at DESC, id DESC
                LIMIT 1
            ) r ON true
            WHERE s.user_id = $1
        `, [req.user.id]);

        if (!result.rows.length) {
            return res.json({
                success: true,
                linked: false,
                student: null,
                subjects: [],
                grades: [],
                attendance: [],
                riskHistory: []
            });
        }

        const student = result.rows[0];
        const params = [student.id, student.advisor_id];

        const [subjects, grades, attendance, risks] =
            await Promise.all([
                pool.query(`
                    SELECT
                        sub.id,
                        sub.name,
                        sub.credits,
                        sub.semester,
                        (
                            SELECT gr.grade::float
                            FROM grades gr
                            WHERE gr.student_id = $1
                              AND gr.advisor_id = $2
                              AND gr.subject_id = sub.id
                              AND gr.assessment_type = 'Аттестация 1'
                            ORDER BY gr.updated_at DESC NULLS LAST, gr.id DESC
                            LIMIT 1
                        ) AS "attestation1",
                        (
                            SELECT gr.grade::float
                            FROM grades gr
                            WHERE gr.student_id = $1
                              AND gr.advisor_id = $2
                              AND gr.subject_id = sub.id
                              AND gr.assessment_type = 'Аттестация 2'
                            ORDER BY gr.updated_at DESC NULLS LAST, gr.id DESC
                            LIMIT 1
                        ) AS "attestation2",
                        (
                            SELECT gr.grade::float
                            FROM grades gr
                            WHERE gr.student_id = $1
                              AND gr.advisor_id = $2
                              AND gr.subject_id = sub.id
                              AND gr.assessment_type = 'Емтихан'
                            ORDER BY gr.updated_at DESC NULLS LAST, gr.id DESC
                            LIMIT 1
                        ) AS exam,
                        (
                            SELECT gr.grade::float
                            FROM grades gr
                            WHERE gr.student_id = $1
                              AND gr.advisor_id = $2
                              AND gr.subject_id = sub.id
                              AND gr.assessment_type = 'Қорытынды балл'
                            ORDER BY gr.updated_at DESC NULLS LAST, gr.id DESC
                            LIMIT 1
                        ) AS "finalGrade",
                        (
                            SELECT gr.letter_grade
                            FROM grades gr
                            WHERE gr.student_id = $1
                              AND gr.advisor_id = $2
                              AND gr.subject_id = sub.id
                              AND gr.assessment_type = 'Қорытынды балл'
                            ORDER BY gr.updated_at DESC NULLS LAST, gr.id DESC
                            LIMIT 1
                        ) AS "letterGrade",
                        (
                            SELECT ROUND(
                                100.0 * COUNT(*) FILTER (
                                    WHERE a.status IN ('present', 'late')
                                ) / NULLIF(COUNT(*) FILTER (
                                    WHERE a.status <> 'excused'
                                ), 0), 1
                            )::float
                            FROM attendance a
                            WHERE a.student_id = $1
                              AND a.advisor_id = $2
                              AND a.subject_id = sub.id
                        ) AS attendance
                    FROM subjects sub
                    WHERE sub.advisor_id = $2
                      AND (
                        EXISTS (
                            SELECT 1 FROM grades gr
                            WHERE gr.student_id = $1
                              AND gr.advisor_id = $2
                              AND gr.subject_id = sub.id
                        )
                        OR EXISTS (
                            SELECT 1 FROM attendance a
                            WHERE a.student_id = $1
                              AND a.advisor_id = $2
                              AND a.subject_id = sub.id
                        )
                      )
                    ORDER BY sub.semester, sub.name
                `, params),

                pool.query(`
                    SELECT id, subject_id AS "subjectId",
                           grade::float AS grade,
                           assessment_type AS "assessmentType",
                           grade_date::text AS date
                    FROM grades
                    WHERE student_id = $1 AND advisor_id = $2
                    ORDER BY grade_date DESC
                `, params),

                pool.query(`
                    SELECT id, subject_id AS "subjectId",
                           status, lesson_date::text AS date
                    FROM attendance
                    WHERE student_id = $1 AND advisor_id = $2
                    ORDER BY lesson_date DESC
                `, params),

                pool.query(`
                    SELECT id, risk_level AS "riskLevel",
                           risk_score::float AS "riskScore",
                           calculated_at AS date
                    FROM risks
                    WHERE student_id = $1 AND advisor_id = $2
                    ORDER BY calculated_at DESC, id DESC
                `, params)
            ]);

        const counted = attendance.rows.filter(
            item => item.status !== 'excused'
        );

        const present = counted.filter(
            item => ['present', 'late'].includes(item.status)
        ).length;

        student.attendance = counted.length
            ? Math.round(present / counted.length * 1000) / 10
            : null;

        const academicSubjects = subjects.rows.map(subject => {
            const result = calculateAcademicResult(subject);

            return {
                ...result,
                grade: result.officialTotal
            };
        });

        const totals = academicSubjects
            .map(subject => subject.officialTotal)
            .filter(value => value !== null);

        student.averageGrade = totals.length
            ? Math.round(
                totals.reduce((sum, value) => sum + value, 0)
                / totals.length * 100
              ) / 100
            : null;

        student.subjectCount = academicSubjects.length;

        student.completedSubjects = academicSubjects.filter(
            subject => subject.isComplete
        ).length;

        delete student.advisor_id;

        res.json({
            success: true,
            linked: true,
            student,
            subjects: academicSubjects,
            grades: grades.rows,
            attendance: attendance.rows,
            riskHistory: risks.rows
        });

    } catch (error) {
        next(error);
    }
}

async function updateTargetGpa(req, res, next) {
    try {
        const raw = req.body.targetGpa;

        if (
            typeof raw !== 'number' ||
            !Number.isFinite(raw) ||
            raw < 0 ||
            raw > 4
        ) {
            return res.status(400).json({
                success: false,
                message: 'GPA мәні 0 мен 4 аралығында болуы керек.'
            });
        }

        const value = Number(raw.toFixed(2));

        const result = await pool.query(`
            UPDATE students
            SET target_gpa = $1
            WHERE user_id = $2
            RETURNING target_gpa::float AS "targetGpa"
        `, [value, req.user.id]);

        if (!result.rowCount) {
            return res.status(404).json({
                success: false,
                message: 'Академиялық аккаунт байланыстырылмаған.'
            });
        }

        res.json({
            success: true,
            targetGpa: result.rows[0].targetGpa,
            message: 'Академиялық мақсат сақталды.'
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    getMyAcademicData,
    updateTargetGpa
};


