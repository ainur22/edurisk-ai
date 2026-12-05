const bcrypt = require('bcryptjs');
const pool = require('../../db');

async function changePassword(req, res, next) {
    try {
        const { currentPassword, newPassword } = req.body;

        if (
            typeof currentPassword !== 'string' ||
            typeof newPassword !== 'string' ||
            newPassword.length < 8 ||
            Buffer.byteLength(newPassword, 'utf8') > 72
        ) {
            return res.status(400).json({
                success: false,
                message: 'Жаңа құпиясөз кемінде 8 таңбадан тұруы керек'
            });
        }

        const result = await pool.query(
            'SELECT password_hash FROM users WHERE id = $1',
            [req.user.id]
        );

        const user = result.rows[0];

        if (!user || !(await bcrypt.compare(currentPassword, user.password_hash))) {
            return res.status(400).json({
                success: false,
                message: 'Қазіргі құпиясөз қате'
            });
        }

        if (await bcrypt.compare(newPassword, user.password_hash)) {
            return res.status(400).json({
                success: false,
                message: 'Жаңа құпиясөз бұрынғыдан өзгеше болуы керек'
            });
        }

        const hash = await bcrypt.hash(newPassword, 12);

        const updated = await pool.query(
            `UPDATE users SET password_hash = $1
             WHERE id = $2 AND password_hash = $3`,
            [hash, req.user.id, user.password_hash]
        );

        if (!updated.rowCount) {
            return res.status(409).json({
                success: false,
                message: 'Қайталап көріңіз'
            });
        }

        res.json({
            success: true,
            message: 'Құпиясөз сәтті өзгертілді'
        });

    } catch (error) {
        next(error);
    }
}

module.exports = { changePassword };
