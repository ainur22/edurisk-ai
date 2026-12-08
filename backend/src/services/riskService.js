const pool = require('../config/db');
function calculateRisk(gpa) {
    const value = Number(gpa);

    if (gpa == null || gpa === '' ||
        !Number.isFinite(value) || value < 0 || value > 4) {
        return {
            risk_score: null,
            risk_level: 'unknown',
            reasons: ['GPA деректері жеткіліксіз'],
            recommendations: 'Деректерді толықтыру қажет'
        };
    }

    const riskScore = Number(
        ((4 - value) / 4 * 100).toFixed(2)
    );

    let riskLevel;
    let reasons;
    let recommendations;

    if (value < 2) {
        riskLevel = 'high';
        reasons = ['GPA көрсеткіші төмен'];
        recommendations = 'Эдвайзермен жеке кездесу қажет';
    } else if (value < 3) {
        riskLevel = 'medium';
        reasons = ['Үлгерімді жақсарту қажет'];
        recommendations = 'Қосымша сабақтарға қатысу ұсынылады';
    } else {
        riskLevel = 'low';
        reasons = ['GPA көрсеткіші жақсы'];
        recommendations = 'Қазіргі үлгерімді сақтау';
    }

    return {
        risk_score: riskScore,
        risk_level: riskLevel,
        reasons,
        recommendations
    };
}

async function saveRisk(studentId, advisorId, db = pool) {
    const result = await db.query(
        `SELECT s.id, s.gpa
         FROM students s
         JOIN groups g ON g.id = s.group_id
         WHERE s.id = $1 AND g.advisor_id = $2`,
        [studentId, advisorId]
    );

    if (result.rows.length === 0) {
        throw new Error('Студент табылмады');
    }

    const risk = calculateRisk(result.rows[0].gpa);

    await db.query(
        `INSERT INTO risk_assessments
        (student_id, risk_score, risk_level,
         reasons, recommendations)
        VALUES ($1, $2, $3, $4, $5)`,
        [
            studentId,
            risk.risk_score,
            risk.risk_level,
            JSON.stringify(risk.reasons),
            risk.recommendations
        ]
    );

    return risk;
}

module.exports = { calculateRisk, saveRisk };