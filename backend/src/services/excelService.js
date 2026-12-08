const { saveRisk } = require('./riskService');
const ExcelJS = require('exceljs');
const pool = require('../config/db');

function fail(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

async function importExcel(buffer, fileName, advisorId, body) {
    const groupId = Number(body.group_id);

    if (!Number.isInteger(groupId) || groupId <= 0) {
        fail('Академиялық топты таңдаңыз');
    }

    const workbook = new ExcelJS.Workbook();

    try {
        await workbook.xlsx.load(buffer);
    } catch {
        fail('Excel файлы жарамсыз');
    }

    const sheet = workbook.worksheets[0];

    if (!sheet || sheet.rowCount < 2) {
        fail('Excel файлында деректер жоқ');
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const group = await client.query(
            `SELECT id FROM groups
             WHERE id = $1 AND advisor_id = $2
             FOR UPDATE`,
            [groupId, advisorId]
        );

        if (!group.rowCount) {
            fail('Бұл топқа қолжетімділік жоқ', 403);
        }

        let total = 0;
        let imported = 0;

        for (let i = 2; i <= sheet.rowCount; i++) {
            const row = sheet.getRow(i);

            if (!row.hasValues) continue;

            total++;

            const studentNumber = row.getCell(1).text.trim();
            const fullName = row.getCell(2).text.trim();
            const email = row.getCell(3).text.trim();
            const gpaText = row.getCell(4).text.trim();
            const gpa = Number(gpaText.replace(',', '.'));

            if (!studentNumber || !fullName ||
                !gpaText || !Number.isFinite(gpa) ||
                gpa < 0 || gpa > 4) {
                fail(`${i}-жолдағы деректер қате`);
            }

            const result = await client.query(
                `INSERT INTO students
                 (student_number, full_name, email, group_id, gpa)
                 VALUES ($1, $2, $3, $4, $5)
                 ON CONFLICT (student_number)
                 DO UPDATE SET
                    full_name = EXCLUDED.full_name,
                    email = EXCLUDED.email,
                    gpa = EXCLUDED.gpa
                 WHERE students.group_id = EXCLUDED.group_id
                 RETURNING id`,
                [studentNumber, fullName, email || null, groupId, gpa]
            );

            if (!result.rowCount) {
                fail(`${i}-жол: студент басқа топқа тіркелген`, 409);
            }
await saveRisk(result.rows[0].id, advisorId, client);
            imported++;
        }

        if (!imported) {
            fail('Импорттайтын студенттер жоқ');
        }

        await client.query(
            `INSERT INTO excel_imports
             (advisor_id, group_id, file_name,
              total_rows, imported_rows, status)
             VALUES ($1, $2, $3, $4, $5, 'completed')`,
            [advisorId, groupId, fileName, total, imported]
        );

        await client.query('COMMIT');

        return {
            total_rows: total,
            imported_rows: imported
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

module.exports = { importExcel };