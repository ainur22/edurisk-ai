const pool = require('./db');

async function main() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS student_study_plans (
                id SERIAL PRIMARY KEY,

                student_id INTEGER NOT NULL
                    REFERENCES students(id)
                    ON DELETE CASCADE,

                title VARCHAR(255) NOT NULL,

                subject_name VARCHAR(255),

                plan_date DATE NOT NULL,

                plan_time TIME,

                is_completed BOOLEAN NOT NULL
                    DEFAULT FALSE,

                created_at TIMESTAMPTZ NOT NULL
                    DEFAULT NOW(),

                updated_at TIMESTAMPTZ NOT NULL
                    DEFAULT NOW()
            );

            CREATE INDEX IF NOT EXISTS
                idx_student_study_plans_date
            ON student_study_plans(student_id, plan_date);
        `);

        console.log('STUDY PLAN DATABASE: OK');

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

main();
