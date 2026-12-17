const pool = require('../../db');

async function getJournalPermissions(userId, db = pool) {
    const result = await db.query(`
        SELECT
            ta.id AS "assignmentId",
            ta.advisor_id AS "advisorId",
            ta.subject_id AS "subjectId",
            ta.group_id AS "groupId",
            ta.academic_year AS "academicYear",
            ta.semester,
            s.name AS "subjectName",
            g.name AS "groupName"
        FROM teacher_assignments ta
        JOIN user_roles ur
            ON ur.user_id = ta.teacher_id
            AND ur.role = 'teacher'
        JOIN subjects s
            ON s.id = ta.subject_id
            AND s.advisor_id = ta.advisor_id
        JOIN groups g
            ON g.id = ta.group_id
            AND g.advisor_id = ta.advisor_id
        WHERE ta.teacher_id = $1
          AND ta.is_active = TRUE
        ORDER BY s.name, g.name
    `, [userId]);

    return result.rows;
}

module.exports = { getJournalPermissions };
