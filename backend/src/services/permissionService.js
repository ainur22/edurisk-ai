const pool = require('../../db');

async function canManageSubject(
    userId,
    advisorId,
    subjectId,
    groupId,
    academicYear,
    semester,
    db = pool
) {
    const result = await db.query(`
        SELECT EXISTS (
            SELECT 1
            FROM teacher_assignments ta
            JOIN user_roles ur
                ON ur.user_id = ta.teacher_id
                AND ur.role = 'teacher'
            WHERE ta.teacher_id = $1
              AND ta.advisor_id = $2
              AND ta.subject_id = $3
              AND ta.group_id = $4
              AND ta.academic_year = $5
              AND ta.semester = $6
              AND ta.is_active = TRUE
        ) AS allowed
    `, [
        userId,
        advisorId,
        subjectId,
        groupId,
        academicYear,
        semester
    ]);

    return result.rows[0].allowed;
}

module.exports = { canManageSubject };
