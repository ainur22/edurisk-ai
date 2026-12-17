const pool = require('./db');

async function main() {
    try {
        await pool.query(`
            ALTER TABLE students
            ADD COLUMN IF NOT EXISTS target_gpa
            NUMERIC(3,2)
            CHECK (target_gpa >= 0 AND target_gpa <= 4)
        `);

        console.log('TARGET GPA DATABASE: OK');

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

main();
