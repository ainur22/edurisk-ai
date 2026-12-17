require('dotenv').config();

const pool = require('./db');

async function main() {
    try {
        await pool.query(`
            ALTER TABLE student_study_plans
            ADD COLUMN IF NOT EXISTS priority VARCHAR(10)
            NOT NULL DEFAULT 'medium'
            CHECK (priority IN ('low', 'medium', 'high'));
        `);

        const result = await pool.query(`
            SELECT column_name, data_type, column_default
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'student_study_plans'
            ORDER BY ordinal_position;
        `);

        console.table(result.rows);

        console.log('TASK PRIORITY: OK');

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

main();
