const pool = require('../config/db');

// Қателерді өңдеу
function handleError(res, error) {
    console.error(error.message);

    return res.status(500).json({
        message: 'Сервер қатесі'
    });
}

// Студенттің эдвайзерге тиесілігін тексеру
async function checkStudent(studentId, advisorId) {
    const result = await pool.query(
        `SELECT s.id
         FROM students s
         JOIN groups g ON g.id = s.group_id
         WHERE s.id = $1 AND g.advisor_id = $2`,
        [studentId, advisorId]
    );

    return result.rowCount > 0;
}

// Пәндер тізімі
const getSubjects = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM subjects ORDER BY id'
        );

        res.json(result.rows);
    } catch (error) {
        handleError(res, error);
    }
};

// Бағалар тізімі
const getGrades = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT gr.*, s.full_name,
                    sub.name AS subject_name
             FROM grades gr
             JOIN students s ON s.id = gr.student_id
             JOIN groups g ON g.id = s.group_id
             JOIN subjects sub ON sub.id = gr.subject_id
             WHERE g.advisor_id = $1
             ORDER BY gr.grade_date DESC, gr.id DESC`,
            [req.user.id]
        );

        res.json(result.rows);
    } catch (error) {
        handleError(res, error);
    }
};

// Баға қою
const addGrade = async (req, res) => {
    try {
        const {
            student_id,
            subject_id,
            grade,
            grade_type,
            grade_date
        } = req.body;

        if (
            !Number.isInteger(Number(student_id)) ||
            Number(student_id) <= 0 ||
            !Number.isInteger(Number(subject_id)) ||
            Number(subject_id) <= 0 ||
            grade == null ||
            String(grade).trim() === '' ||
            !Number.isFinite(Number(grade)) ||
            Number(grade) < 0 ||
            Number(grade) > 100
        ) {
            return res.status(400).json({
                message: 'Деректерді дұрыс енгізіңіз. Баға 0–100 аралығында болуы керек'
            });
        }

        if (!await checkStudent(student_id, req.user.id)) {
            return res.status(403).json({
                message: 'Бұл студентке қолжетімділік жоқ'
            });
        }

        const result = await pool.query(
            `INSERT INTO grades
             (student_id, subject_id, grade,
              grade_type, grade_date)
             SELECT s.id, sub.id, $3, $4,
                    COALESCE($5::date, CURRENT_DATE)
             FROM students s
             JOIN groups g ON g.id = s.group_id
             CROSS JOIN subjects sub
             WHERE s.id = $1 AND sub.id = $2
               AND g.advisor_id = $6
             RETURNING *`,
            [
                student_id,
                subject_id,
                grade,
                grade_type || null,
                grade_date || null,
                req.user.id
            ]
        );

        if (!result.rowCount) {
            return res.status(404).json({
                message: 'Студент немесе пән табылмады'
            });
        }

        res.status(201).json({
            message: 'Баға сәтті қойылды',
            grade: result.rows[0]
        });

    } catch (error) {
        handleError(res, error);
    }
};

// Бағаны өзгерту
const updateGrade = async (req, res) => {
    try {
        const { grade } = req.body;

        if (
            grade == null ||
            String(grade).trim() === '' ||
            !Number.isFinite(Number(grade)) ||
            Number(grade) < 0 ||
            Number(grade) > 100
        ) {
            return res.status(400).json({
                message: 'Баға 0–100 аралығында болуы керек'
            });
        }

        const result = await pool.query(
            `UPDATE grades gr
             SET grade = $1
             FROM students s, groups g
             WHERE gr.id = $2
               AND gr.student_id = s.id
               AND s.group_id = g.id
               AND g.advisor_id = $3
             RETURNING gr.*`,
            [grade, req.params.id, req.user.id]
        );

        if (!result.rowCount) {
            return res.status(404).json({
                message: 'Баға табылмады'
            });
        }

        res.json({
            message: 'Баға өзгертілді',
            grade: result.rows[0]
        });

    } catch (error) {
        handleError(res, error);
    }
};

// Бағаны өшіру
const deleteGrade = async (req, res) => {
    try {
        const result = await pool.query(
            `DELETE FROM grades gr
             USING students s, groups g
             WHERE gr.id = $1
               AND gr.student_id = s.id
               AND s.group_id = g.id
               AND g.advisor_id = $2
             RETURNING gr.id`,
            [req.params.id, req.user.id]
        );

        if (!result.rowCount) {
            return res.status(404).json({
                message: 'Баға табылмады'
            });
        }

        res.json({
            message: 'Баға өшірілді'
        });

    } catch (error) {
        handleError(res, error);
    }
};

// Сабаққа қатысу тізімі
const getAttendance = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT a.*, s.full_name,
                    sub.name AS subject_name
             FROM attendance a
             JOIN students s ON s.id = a.student_id
             JOIN groups g ON g.id = s.group_id
             JOIN subjects sub ON sub.id = a.subject_id
             WHERE g.advisor_id = $1
             ORDER BY a.lesson_date DESC, a.id DESC`,
            [req.user.id]
        );

        res.json(result.rows);

    } catch (error) {
        handleError(res, error);
    }
};

// Сабаққа қатысуды белгілеу
const addAttendance = async (req, res) => {
    try {
        const {
            student_id,
            subject_id,
            lesson_date,
            status
        } = req.body;

        const allowedStatuses = [
            'present',
            'absent',
            'late',
            'excused'
        ];

        if (
            !Number.isInteger(Number(student_id)) ||
            Number(student_id) <= 0 ||
            !Number.isInteger(Number(subject_id)) ||
            Number(subject_id) <= 0 ||
            !lesson_date ||
            !allowedStatuses.includes(status)
        ) {
            return res.status(400).json({
                message: 'Деректерді дұрыс енгізіңіз'
            });
        }

        if (!await checkStudent(student_id, req.user.id)) {
            return res.status(403).json({
                message: 'Бұл студентке қолжетімділік жоқ'
            });
        }

        const result = await pool.query(
            `INSERT INTO attendance
             (student_id, subject_id, lesson_date, status)
             SELECT s.id, sub.id, $3, $4
             FROM students s
             JOIN groups g ON g.id = s.group_id
             CROSS JOIN subjects sub
             WHERE s.id = $1 AND sub.id = $2
               AND g.advisor_id = $5
             RETURNING *`,
            [
                student_id,
                subject_id,
                lesson_date,
                status,
                req.user.id
            ]
        );

        if (!result.rowCount) {
            return res.status(404).json({
                message: 'Студент немесе пән табылмады'
            });
        }

        res.status(201).json({
            message: 'Сабаққа қатысу белгіленді',
            attendance: result.rows[0]
        });

    } catch (error) {
        handleError(res, error);
    }
};

// Сабаққа қатысуды өзгерту
const updateAttendance = async (req, res) => {
    try {
        const { status } = req.body;

        if (![
            'present',
            'absent',
            'late',
            'excused'
        ].includes(status)) {
            return res.status(400).json({
                message: 'Қатысу мәртебесі дұрыс емес'
            });
        }

        const result = await pool.query(
            `UPDATE attendance a
             SET status = $1
             FROM students s, groups g
             WHERE a.id = $2
               AND a.student_id = s.id
               AND s.group_id = g.id
               AND g.advisor_id = $3
             RETURNING a.*`,
            [status, req.params.id, req.user.id]
        );

        if (!result.rowCount) {
            return res.status(404).json({
                message: 'Қатысу дерегі табылмады'
            });
        }

        res.json({
            message: 'Қатысу мәртебесі өзгертілді',
            attendance: result.rows[0]
        });

    } catch (error) {
        handleError(res, error);
    }
};

module.exports = {
    getSubjects,
    getGrades,
    addGrade,
    updateGrade,
    deleteGrade,
    getAttendance,
    addAttendance,
    updateAttendance
};