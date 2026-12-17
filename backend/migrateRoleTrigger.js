const pool = require('./db');

async function migrate() {
    await pool.query(`
        CREATE OR REPLACE FUNCTION sync_new_user_role()
        RETURNS TRIGGER AS $$
        BEGIN
            INSERT INTO user_roles (user_id, role)
            VALUES (NEW.id, NEW.role)
            ON CONFLICT DO NOTHING;

            RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;

        DROP TRIGGER IF EXISTS trg_sync_new_user_role ON users;

        CREATE TRIGGER trg_sync_new_user_role
        AFTER INSERT ON users
        FOR EACH ROW
        EXECUTE FUNCTION sync_new_user_role();
    `);

    console.log('ROLE TRIGGER: OK');
}

migrate()
    .catch(error => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
