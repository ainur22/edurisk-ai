const { calculateAcademicResult } = require('../services/academicService');
const pool = require('../../db');

const studentQuery = `
    SELECT
        s.id,
        s.full_name AS "fullName",
        g.name AS "group",
        COALESCE(s.specialty, g.specialty) AS specialty,
        s.course,
        s.gpa::float AS gpa,
s.semester_gpa::float AS "semesterGpa",
s.yearly_gpa::float AS "yearlyGpa",
r.risk_score::float AS "riskScore",
        COALESCE(r.risk_level, 'unknown') AS "riskLevel",
        COALESCE(r.risk_factors, '[]'::jsonb) AS "riskFactors",
        r.recommendation,
        a.attendance
    FROM students s
    JOIN groups g
        ON g.id = s.group_id
        AND g.advisor_id = s.advisor_id
    LEFT JOIN LATERAL (
        SELECT risk_level, risk_score, risk_factors, recommendation
        FROM risks
        WHERE student_id = s.id
          AND advisor_id = s.advisor_id
        ORDER BY calculated_at DESC, id DESC
        LIMIT 1
    ) r ON true
    LEFT JOIN LATERAL (
        SELECT ROUND(
            100.0 * COUNT(*) FILTER (
                WHERE status IN ('present', 'late')
            ) / NULLIF(COUNT(*) FILTER (
                WHERE status <> 'excused'
            ), 0), 1
        )::float AS attendance
        FROM attendance
        WHERE student_id = s.id
          AND advisor_id = s.advisor_id
    ) a ON true
    WHERE s.advisor_id = $1
`;

async function getStudents(req, res, next) {
    try {
        const result = await pool.query(
            studentQuery + ' ORDER BY s.full_name',
            [req.user.id]
        );

        res.json({
            success: true,
            students: result.rows
        });
    } catch (error) {
        next(error);
    }
}

async function getStudent(req, res, next) {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
            return res.status(400).json({
                success: false,
                message: 'Студент ID дұрыс емес'
            });
        }

        const result = await pool.query(
            studentQuery + ' AND s.id = $2',
            [req.user.id, id]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                success: false,
                message: 'Студент табылмады'
            });
        }

        const subjects = await pool.query(`
            SELECT
                sub.id,
                sub.name,
                sub.credits,
                sub.semester,
(
    SELECT gr.grade::float
    FROM grades gr
    WHERE gr.student_id = $2
      AND gr.subject_id = sub.id
      AND gr.advisor_id = $1
      AND gr.assessment_type = 'Аттестация 1' ORDER BY gr.updated_at DESC NULLS LAST, gr.id DESC LIMIT 1
) AS "attestation1",
(
    SELECT gr.grade::float
    FROM grades gr
    WHERE gr.student_id = $2
      AND gr.subject_id = sub.id
      AND gr.advisor_id = $1
      AND gr.assessment_type = 'Аттестация 2' ORDER BY gr.updated_at DESC NULLS LAST, gr.id DESC LIMIT 1
) AS "attestation2",
(
    SELECT gr.grade::float
    FROM grades gr
    WHERE gr.student_id = $2
      AND gr.subject_id = sub.id
      AND gr.advisor_id = $1
      AND gr.assessment_type = 'Емтихан' ORDER BY gr.updated_at DESC NULLS LAST, gr.id DESC LIMIT 1
) AS exam,
(
    SELECT gr.grade::float
    FROM grades gr
    WHERE gr.student_id = $2
      AND gr.subject_id = sub.id
      AND gr.advisor_id = $1
      AND gr.assessment_type = 'Қорытынды балл' ORDER BY gr.updated_at DESC NULLS LAST, gr.id DESC LIMIT 1
) AS "finalGrade",
(
    SELECT gr.letter_grade
    FROM grades gr
    WHERE gr.student_id = $2
      AND gr.subject_id = sub.id
      AND gr.advisor_id = $1
      AND gr.assessment_type = 'Қорытынды балл'
    ORDER BY gr.updated_at DESC, gr.id DESC
    LIMIT 1
) AS "letterGrade",
                (
                    SELECT ROUND(AVG(gr.grade), 2)::float
                    FROM grades gr
                    WHERE gr.student_id = $2
                      AND gr.subject_id = sub.id
                      AND gr.advisor_id = $1
                ) AS grade,
                (
                    SELECT ROUND(
                        100.0 * COUNT(*) FILTER (
                            WHERE a.status IN ('present', 'late')
                        ) / NULLIF(COUNT(*) FILTER (
                            WHERE a.status <> 'excused'
                        ), 0), 1
                    )::float
                    FROM attendance a
                    WHERE a.student_id = $2
                      AND a.subject_id = sub.id
                      AND a.advisor_id = $1
                ) AS attendance
            FROM subjects sub
            WHERE sub.advisor_id = $1
              AND (
                  EXISTS (
                      SELECT 1 FROM grades gr
                      WHERE gr.subject_id = sub.id
                        AND gr.student_id = $2
                        AND gr.advisor_id = $1
                  )
                  OR EXISTS (
                      SELECT 1 FROM attendance a
                      WHERE a.subject_id = sub.id
                        AND a.student_id = $2
                        AND a.advisor_id = $1
                  )
              )
            ORDER BY sub.semester NULLS LAST, sub.name
        `, [req.user.id, id]);

        res.json({
            success: true,
            student: result.rows[0],
            subjects: subjects.rows.map(calculateAcademicResult),
            gpaHistory: []
        });
    } catch (error) {
        next(error);
    }
}

async function getDashboard(req, res, next) {
    try {
        const result = await pool.query(
            studentQuery,
            [req.user.id]
        );

        const students = result.rows;
        const gpas = students
            .map(s => s.gpa)
            .filter(gpa => gpa !== null);

        const grades = await pool.query(`
    SELECT assessment_type AS name,
           ROUND(AVG(grade), 1)::float AS average,
           COUNT(*)::int AS count
    FROM grades
    WHERE advisor_id = $1
    GROUP BY assessment_type
    ORDER BY assessment_type
`, [req.user.id]);

const uploads = await pool.query(`
    SELECT id, file_name AS name,
           uploaded_at AS date, status
    FROM uploads
    WHERE user_id = $1 AND status = 'completed'
    ORDER BY uploaded_at DESC
    LIMIT 5
`, [req.user.id]);

const count = level =>
            students.filter(s => s.riskLevel === level).length;

        res.json({
            success: true,
            totalStudents: students.length,
            highRisk: count('high'),
            mediumRisk: count('medium'),
            lowRisk: count('low'),
            unknownRisk: count('unknown'),
            averageGpa: gpas.length
                ? Number((gpas.reduce((a, b) => a + b, 0) / gpas.length).toFixed(2))
                : null,
            highRiskStudents: students
    .filter(s => s.riskLevel === 'high')
    .sort((a,b) => (a.gpa ?? 4) - (b.gpa ?? 4)),
            gpaHistory: [],
            activities: uploads.rows,
gradeStatistics: grades.rows
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getStudents,
    getStudent,
    getDashboard
};






