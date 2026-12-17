require('dotenv').config();
const pool = require('./db');

async function migrate() {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        await client.query(`
            ALTER TABLE students
            ADD COLUMN IF NOT EXISTS semester_gpa NUMERIC(3,2)
                CHECK (semester_gpa BETWEEN 0 AND 4),
            ADD COLUMN IF NOT EXISTS yearly_gpa NUMERIC(3,2)
                CHECK (yearly_gpa BETWEEN 0 AND 4);

            ALTER TABLE subjects
            ALTER COLUMN semester DROP NOT NULL;

            ALTER TABLE grades
            ADD COLUMN IF NOT EXISTS letter_grade VARCHAR(10);

            CREATE UNIQUE INDEX IF NOT EXISTS
                subjects_unknown_semester_unique
            ON subjects (advisor_id, name)
            WHERE semester IS NULL;
        `);

        await client.query('COMMIT');

        console.log('DATABASE UPDATE OK');

    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        client.release();
        await pool.end();
    }
}

migrate();
