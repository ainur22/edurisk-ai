const pool = require('./db');

async function migrate() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS grade_audit_logs (
            id BIGSERIAL PRIMARY KEY,

            actor_id INTEGER NOT NULL
                REFERENCES users(id),

            advisor_id INTEGER NOT NULL
                REFERENCES users(id),

            student_id INTEGER NOT NULL,

            subject_id INTEGER NOT NULL,

            record_id INTEGER NOT NULL,

            record_type VARCHAR(20) NOT NULL
                CHECK (record_type IN ('grades', 'attendance')),

            action VARCHAR(20) NOT NULL
                CHECK (action IN ('create', 'update', 'delete')),

            old_data JSONB,

            new_data JSONB,

            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_audit_actor
            ON grade_audit_logs(actor_id, created_at);

        CREATE INDEX IF NOT EXISTS idx_audit_student
            ON grade_audit_logs(advisor_id, student_id);
    `);

    console.log('AUDIT LOGS: OK');
}

migrate()
    .catch(error => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
