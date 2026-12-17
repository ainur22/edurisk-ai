const pool = require('./db');
const { saveRisk } = require('./src/services/riskService');

async function run() {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const students = await client.query(`
            SELECT id, advisor_id FROM students
        `);

        let count = 0;

        for (const student of students.rows) {
            await saveRisk(
                student.id,
                student.advisor_id,
                client
            );

            count++;
        }

        await client.query('COMMIT');

        console.log('RISK RECALCULATION OK');
        console.log('Students:', count);

    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        client.release();
        await pool.end();
    }
}

run();
