const pool = require('../../db');

function calculateRisk(gpa, academic = {}) {
    const factors = [];
    const reasons = [];

    function addFactor(value, max, weight, label) {
        if (value == null || value === '') return;

        const n = Number(value);

        if (!Number.isFinite(n) || n < 0 || n > max) {
            return;
        }

        const performance = n / max;
        const risk = (1 - performance) * 100;

        factors.push({ risk, weight });

        if (performance < 0.5) {
            reasons.push(`${label}: төмен көрсеткіш (${n}/${max})`);
        } else if (performance < 0.75) {
            reasons.push(`${label}: жақсарту қажет (${n}/${max})`);
        }
    }

    addFactor(gpa, 4, 40, 'Жалпы GPA');
    addFactor(academic.attestation1, 30, 12.5, 'Бірінші аттестация');
    addFactor(academic.attestation2, 30, 12.5, 'Екінші аттестация');
    addFactor(academic.exam, 40, 15, 'Емтихан');
    addFactor(academic.attendance, 100, 20, 'Сабаққа қатысу');

    if (!factors.length) {
        return {
            risk_score: null,
            risk_level: 'unknown',
            reasons: ['Академиялық деректер жеткіліксіз'],
            recommendations: 'Деректерді толықтыру қажет'
        };
    }

    const totalWeight = factors.reduce(
        (sum, f) => sum + f.weight, 0
    );

    const score = Number((
        factors.reduce(
            (sum, f) => sum + f.risk * f.weight, 0
        ) / totalWeight
    ).toFixed(2));

    let level;
    let recommendation;

    if (score >= 50) {
        level = 'high';
        recommendation =
            'Эдвайзермен жеке кездесу және академиялық қолдау қажет.';
    } else if (score >= 25) {
        level = 'medium';
        recommendation =
            'Үлгерімді тұрақты бақылау және қосымша сабақтар ұсынылады.';
    } else {
        level = 'low';
        recommendation =
            'Қазіргі академиялық нәтижелерді сақтау ұсынылады.';
    }

    if (!reasons.length) {
        reasons.push('Қолжетімді академиялық көрсеткіштер жақсы');
    }

    if (academic.attestation2 == null) {
        reasons.push('Екінші аттестация деректері жеткіліксіз');
    }

    if (academic.exam == null) {
        reasons.push('Емтихан деректері жеткіліксіз');
    }

    if (academic.attendance == null) {
        reasons.push('Сабаққа қатысу деректері жеткіліксіз');
    }

    return {
        risk_score: score,
        risk_level: level,
        reasons,
        recommendations: recommendation
    };
}

async function saveRisk(studentId, advisorId, db = pool) {
    const result = await db.query(`
        SELECT id, gpa
        FROM students
        WHERE id = $1 AND advisor_id = $2
    `, [studentId, advisorId]);

    if (!result.rowCount) {
        throw new Error('Студент табылмады');
    }

    const grades = await db.query(`
        WITH latest_grades AS (
            SELECT DISTINCT ON (subject_id, assessment_type)
                subject_id,
                assessment_type,
                grade
            FROM grades
            WHERE student_id = $1 AND advisor_id = $2
            ORDER BY subject_id, assessment_type,
                     updated_at DESC NULLS LAST, id DESC
        )
        SELECT
            AVG(grade) FILTER (
                WHERE assessment_type = 'Аттестация 1'
                AND grade BETWEEN 0 AND 30
            )::float AS "attestation1",

            AVG(grade) FILTER (
                WHERE assessment_type = 'Аттестация 2'
                AND grade BETWEEN 0 AND 30
            )::float AS "attestation2",

            AVG(grade) FILTER (
                WHERE assessment_type = 'Емтихан'
                AND grade BETWEEN 0 AND 40
            )::float AS exam

        FROM latest_grades
    `, [studentId, advisorId]);

    const attendance = await db.query(`
        SELECT (
            100.0 * COUNT(*) FILTER (
                WHERE status IN ('present', 'late')
            ) / NULLIF(COUNT(*) FILTER (
                WHERE status <> 'excused'
            ), 0)
        )::float AS attendance

        FROM attendance
        WHERE student_id = $1 AND advisor_id = $2
    `, [studentId, advisorId]);

    const academic = {
        ...grades.rows[0],
        ...attendance.rows[0]
    };

    const risk = calculateRisk(
        result.rows[0].gpa,
        academic
    );

    await db.query(`
        INSERT INTO risks (
            advisor_id,
            student_id,
            risk_score,
            risk_level,
            risk_factors,
            recommendation
        )
        VALUES ($1,$2,$3,$4,$5,$6)
    `, [
        advisorId,
        studentId,
        risk.risk_score,
        risk.risk_level,
        JSON.stringify(risk.reasons),
        risk.recommendations
    ]);

    return risk;
}

module.exports = { calculateRisk, saveRisk };

