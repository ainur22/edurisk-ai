require('dotenv').config();

const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');

async function createAdvisor() {
    try {
        const full_name = 'Test Advisor';
        const email = 'advisor@edurisk.kz';
        const password = process.env.ADVISOR_PASSWORD;

        if (!password || password.length < 12) {
            throw new Error('Эдвайзер паролі кемінде 12 таңба болуы керек');
        }

        const existing = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [email]
        );

        if (existing.rows.length > 0) {
            console.log('Бұл аккаунт бұрыннан бар');
            return;
        }

        const password_hash = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `INSERT INTO users
            (full_name, email, password_hash, role)
            VALUES ($1, $2, $3, $4)
            RETURNING id, full_name, email, role`,
            [full_name, email, password_hash, 'advisor']
        );

        console.log('Эдвайзер аккаунты сәтті құрылды!');
        console.table(result.rows);

    } catch (error) {
        console.error('Қате:', error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

createAdvisor();