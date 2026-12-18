require('dotenv').config();
const pool = require('./db');

async function migrate() {
  const client = await pool.connect();
  try {
    const { rows } = await client.query('SELECT current_database() AS name');
    if (rows[0].name !== (process.argv[2] || 'edurisk_integration')) {
      throw new Error('Қауіпсіздік: дерекқор атауы сәйкес келмейді.');
    }
    await client.query('BEGIN');
    await client.query(`
      CREATE TABLE IF NOT EXISTS advisor_messages (
        id SERIAL PRIMARY KEY,
        advisor_id INTEGER NOT NULL REFERENCES users(id),
        student_id INTEGER NOT NULL,
        title VARCHAR(150) NOT NULL,
        body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 2000),
        recipient_user_id INTEGER REFERENCES users(id),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        FOREIGN KEY (student_id, advisor_id) REFERENCES students(id, advisor_id)
      );
      CREATE INDEX IF NOT EXISTS advisor_messages_owner_idx
        ON advisor_messages(advisor_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS advisor_messages_recipient_idx
        ON advisor_messages(recipient_user_id, created_at DESC);
      CREATE TABLE IF NOT EXISTS advisor_support_measures (
        id SERIAL PRIMARY KEY,
        advisor_id INTEGER NOT NULL REFERENCES users(id),
        student_id INTEGER NOT NULL,
        title VARCHAR(150) NOT NULL,
        description TEXT NOT NULL CHECK (length(description) BETWEEN 1 AND 2000),
        due_date DATE,
        status VARCHAR(20) NOT NULL DEFAULT 'planned'
          CHECK (status IN ('planned','in_progress','completed')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        FOREIGN KEY (student_id, advisor_id) REFERENCES students(id, advisor_id)
      );
      CREATE INDEX IF NOT EXISTS advisor_support_owner_idx
        ON advisor_support_measures(advisor_id, created_at DESC);
    `);
    await client.query('COMMIT');
    console.log('Advisor modules migration OK');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
migrate().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => pool.end());

