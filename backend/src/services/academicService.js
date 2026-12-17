function validScore(value, max) {
    if (value == null || String(value).trim() === '') {
        return null;
    }

    const n = Number(value);

    return Number.isFinite(n) && n >= 0 && n <= max
        ? n
        : null;
}

function calculateAcademicResult(subject) {
    const rk1 = validScore(subject.attestation1, 30);
    const rk2 = validScore(subject.attestation2, 30);
    const exam = validScore(subject.exam, 40);
    const officialTotal = validScore(subject.finalGrade, 100);

    const semesterScore =
        rk1 !== null && rk2 !== null
            ? Number((rk1 + rk2).toFixed(2))
            : null;

    const accumulatedScore =
        [rk1, rk2, exam].some(v => v !== null)
            ? Number(((rk1 ?? 0) + (rk2 ?? 0) + (exam ?? 0)).toFixed(2))
            : null;

    const hasAllScores =
        rk1 !== null &&
        rk2 !== null &&
        exam !== null;

    return {
        ...subject,
        semesterScore,
        accumulatedScore,
        officialTotal,
        calculatedTotal: hasAllScores
            ? accumulatedScore
            : null,
        hasAllScores,
        isComplete: subject.isComplete === true
    };
}

module.exports = { calculateAcademicResult };
