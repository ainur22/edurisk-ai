const pool = require('./db');

async function migrate() {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        await client.query(`
            CREATE TABLE IF NOT EXISTS user_roles (
                user_id INTEGER NOT NULL
                    REFERENCES users(id) ON DELETE CASCADE,

                role VARCHAR(20) NOT NULL
                    CHECK (role IN (
                        'advisor',
                        'teacher',
                        'student',
                        'admin'
                    )),

                created_at TIMESTAMPTZ DEFAULT NOW(),

                PRIMARY KEY (user_id, role)
            )
        `);

        await client.query(`
            INSERT INTO user_roles (user_id, role)
            SELECT id, role FROM users
            ON CONFLICT DO NOTHING
        `);

        await client.query(`
            CREATE TABLE IF NOT EXISTS teacher_assignments (
                id SERIAL PRIMARY KEY,

                teacher_id INTEGER NOT NULL
                    REFERENCES users(id),

                advisor_id INTEGER NOT NULL
                    REFERENCES users(id),

                subject_id INTEGER NOT NULL,

                group_id INTEGER NOT NULL,

                academic_year VARCHAR(20) NOT NULL,

                semester INTEGER NOT NULL
                    CHECK (semester > 0),

                is_active BOOLEAN NOT NULL DEFAULT TRUE,

                assigned_by INTEGER NOT NULL
                    REFERENCES users(id),

                created_at TIMESTAMPTZ DEFAULT NOW(),

                FOREIGN KEY (subject_id, advisor_id)
                    REFERENCES subjects(id, advisor_id),

                FOREIGN KEY (group_id, advisor_id)
                    REFERENCES groups(id, advisor_id),

                UNIQUE (
                    teacher_id,
                    advisor_id,
                    subject_id,
                    group_id,
                    academic_year,
                    semester
                )
            )
        `);

        await client.query('COMMIT');

        console.log('USER ROLES: OK');
        console.log('TEACHER ASSIGNMENTS: OK');
        console.log('MIGRATION COMPLETED');

        const result = await client.query(`
            SELECT role, COUNT(*)::int AS users
            FROM user_roles
            GROUP BY role
            ORDER BY role
        `);

        console.table(result.rows);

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
