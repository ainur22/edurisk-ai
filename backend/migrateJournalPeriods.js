const pool = require('./db');

async function migrate() {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        for (const table of ['grades', 'attendance']) {
            await client.query(`
                ALTER TABLE ${table}
                ADD COLUMN IF NOT EXISTS academic_year VARCHAR(20),
                ADD COLUMN IF NOT EXISTS semester INTEGER
                    CHECK (semester > 0)
            `);

            await client.query(`
                CREATE INDEX IF NOT EXISTS idx_${table}_period
                ON ${table} (
                    advisor_id,
                    subject_id,
                    academic_year,
                    semester
                )
            `);

            console.log(table.toUpperCase() + ' PERIOD: OK');
        }

        await client.query('COMMIT');

        console.log('ACADEMIC PERIOD MIGRATION: OK');

    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        process.exitCode = 1;
    } finally {
        client.release();
        await pool.end();
    }
}

migrate();
