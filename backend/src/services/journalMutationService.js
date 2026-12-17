const pool = require('../../db');
const { saveRisk } = require('./riskService');
const {
    checkJournalAccess,
    saveAuditLog
} = require('./journalSecurityService');

function fail(status, message) {
    const error = new Error(message);
    error.statusCode = status;
    throw error;
}

async function journalTransaction(work) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const result = await work(client);

        await client.query('COMMIT');

        return result;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

async function requireAccess(db, actorId, record) {
    const allowed = await checkJournalAccess(
        db,
        actorId,
        record.advisor_id,
        record.student_id,
        record.subject_id,
        record.academic_year,
        record.semester
    );

    if (!allowed) {
        fail(403, 'Бұл пәнді өзгертуге рұқсатыңыз жоқ');
    }
}

async function registerChange(
    db, actorId, type, action, oldData, newData
) {
    const record = newData || oldData;

    await saveAuditLog(
        db,
        actorId,
        record.advisor_id,
        record.student_id,
        record.subject_id,
        record.id,
        type,
        action,
        oldData,
        newData
    );

    await saveRisk(
        record.student_id,
        record.advisor_id,
        db
    );
}

module.exports = {
    journalTransaction,
    requireAccess,
    registerChange,
    fail
};
