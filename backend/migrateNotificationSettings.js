const pool = require('./db');

async function main() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS user_notification_settings (
                user_id INTEGER PRIMARY KEY
                    REFERENCES users(id) ON DELETE CASCADE,

                academic BOOLEAN NOT NULL DEFAULT FALSE,
                risk BOOLEAN NOT NULL DEFAULT FALSE,
                tasks BOOLEAN NOT NULL DEFAULT FALSE,

                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            )
        `);

        const result = await pool.query(`
            SELECT column_name, data_type
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'user_notification_settings'
            ORDER BY ordinal_position
        `);

        console.table(result.rows);
        console.log('NOTIFICATION SETTINGS TABLE: OK');

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

main();
