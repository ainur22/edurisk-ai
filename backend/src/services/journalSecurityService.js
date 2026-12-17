const { canManageSubject } = require('./permissionService');

async function checkJournalAccess(
    db,
    userId,
    advisorId,
    studentId,
    subjectId,
    academicYear,
    semester
) {
    if (!academicYear || !semester) {
        return false;
    }

    const result = await db.query(`
        SELECT s.group_id
        FROM students s
        JOIN subjects sub
          ON sub.id = $3
         AND sub.advisor_id = s.advisor_id
        WHERE s.id = $1
          AND s.advisor_id = $2
        FOR SHARE OF s, sub
    `, [studentId, advisorId, subjectId]);

    if (!result.rowCount) {
        return false;
    }

    return canManageSubject(
        userId,
        advisorId,
        subjectId,
        result.rows[0].group_id,
        academicYear,
        semester,
        db
    );
}

async function saveAuditLog(
    db,
    actorId,
    advisorId,
    studentId,
    subjectId,
    recordId,
    recordType,
    action,
    oldData,
    newData
) {
    await db.query(`
        INSERT INTO grade_audit_logs (
            actor_id,
            advisor_id,
            student_id,
            subject_id,
            record_id,
            record_type,
            action,
            old_data,
            new_data
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
    `, [
        actorId,
        advisorId,
        studentId,
        subjectId,
        recordId,
        recordType,
        action,
        oldData == null ? null : JSON.stringify(oldData),
        newData == null ? null : JSON.stringify(newData)
    ]);
}

module.exports = {
    checkJournalAccess,
    saveAuditLog
};
