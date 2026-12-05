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
                            SELECT ROUND(AVG(gr.grade), 2)::float
                            FROM grades gr
                            WHERE gr.student_id = $1
                              AND gr.advisor_id = $2
                              AND gr.subject_id = sub.id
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

        student.averageGrade = grades.rows.length
            ? Math.round(
                grades.rows.reduce((sum, g) => sum + g.grade, 0)
                / grades.rows.length * 100
              ) / 100
            : null;

        delete student.advisor_id;

        res.json({
            success: true,
            linked: true,
            student,
            subjects: subjects.rows,
            grades: grades.rows,
            attendance: attendance.rows,
            riskHistory: risks.rows
        });

    } catch (error) {
        next(error);
    }
}

module.exports = { getMyAcademicData };
