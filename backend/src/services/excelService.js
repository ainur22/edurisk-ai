const { saveRisk } = require('./riskService');
const { readExcel } = require('./excelParser');
const pool = require('../../db');
const crypto = require('crypto');

function fail(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

function number(value) {
    const text = String(value ?? '').trim().replace(',', '.');
    if (!text) return null;
    const result = Number(text);
    return Number.isFinite(result) ? result : null;
}

async function importExcel(buffer, fileName, advisorId, body) {
    const groupId = Number(body.group_id);

    if (!Number.isInteger(groupId) || groupId <= 0) {
        fail('Академиялық топты таңдаңыз');
    }

    let parsed;

    try {
        parsed = readExcel(buffer);
    } catch (error) {
        if (error.statusCode) throw error;
        fail('Excel файлын оқу мүмкін болмады');
    }

    const { columns, rows } = parsed;
    const students = new Map();
const conflicts = new Set();

const selectedSpecialty = String(body.specialty || '').trim();
const selectedCourse = Number(body.course);

if (!selectedSpecialty || !Number.isInteger(selectedCourse) || selectedCourse < 1) {
    fail('Мамандық пен курсты таңдаңыз');
}

    let total = 0; let skippedRows = 0;

    const get = (row, key) =>
        String(row[columns[key]] ?? '').trim();

    const isIin = rows.some(row =>
        /^\d{12}$/.test(get(row, 'code'))
    );

    for (const row of rows) {
    const rowSpecialty = (get(row, 'specialty') ||
        get(row, 'specialtyCode')).replace(/\s+/g, ' ');

    if (rowSpecialty !== selectedSpecialty ||
        Number(get(row, 'course')) !== selectedCourse) {
        continue;
    }
        let rawCode = get(row, 'code');

if (rawCode === '4' &&
    get(row, 'surname') === '1' &&
    get(row, 'firstName') === '2') continue;

rawCode = rawCode.replace(/\s/g, '');

if (isIin && /^\d{11}$/.test(rawCode)) {
    rawCode = rawCode.padStart(12, '0');
}

        if (!rawCode) continue;

        // Skip the numbered header row.
        if (row.filter(v => String(v).trim()).length > 5 &&
            row.filter(v => String(v).trim()).every(v =>
                /^\d+$/.test(String(v).trim()))) continue;

        if (isIin && !/^\d{12}$/.test(rawCode)) {
            skippedRows++; continue;
        }

        const code = isIin
            ? crypto.createHash('sha256')
                .update(`${advisorId}:${rawCode}`).digest('hex')
            : rawCode;

        const fullName = get(row, 'name') ||
    [
        get(row, 'surname'),
        get(row, 'firstName'),
        get(row, 'patronymic')
    ].filter(Boolean).join(' ');
        const specialty = get(row, 'specialty') ||
                          get(row, 'specialtyCode');
        const course = number(get(row, 'course'));
        const gpa = number(get(row, 'gpa'));
        const subject = get(row, 'subject');
        const semesterValue = number(get(row, 'semester'));
const semester = Number.isInteger(semesterValue) &&
    semesterValue > 0 ? semesterValue : null;

        if (gpa !== null && (gpa < 0 || gpa > 4)) {
            fail('GPA көрсеткіші 0 мен 4 арасында болуы керек');
        }

        if (!fullName) {
            fail('Excel файлында студенттің аты-жөні табылмады');
        }

        total++;

        if (!students.has(code)) {
            students.set(code, {
                code, fullName, specialty, course,
                gpa, subjects: []
            });
        }

        const student = students.get(code);

        if (student.fullName !== fullName ||
            student.specialty !== specialty ||
            student.course !== course ||
            (student.gpa !== null && gpa !== null &&
             student.gpa !== gpa)) {
            const fields = [];
if (student.fullName !== fullName) fields.push('аты-жөні');
if (student.specialty !== specialty) fields.push('мамандық');
if (student.course !== course) fields.push('курс');
if (student.gpa !== null && gpa !== null && student.gpa !== gpa) fields.push('GPA');
conflicts.add(code); continue;
        }

        if (student.gpa === null) student.gpa = gpa;

        if (subject) {
            student.subjects.push({
                name: subject,
                letterGrade: get(row, 'letterGrade') || null,
                credits: number(get(row, 'credits')),
                semester,
                grades: [
                    ['Аттестация 1', (number(get(row, 'attestation1')) === 0 ? null : number(get(row, 'attestation1')))],
                    ['Аттестация 2', (number(get(row, 'attestation2')) === 0 ? null : number(get(row, 'attestation2')))],
                    ['Емтихан', (number(get(row, 'exam')) === 0 ? null : number(get(row, 'exam')))],
                    ['Қорытынды балл', (number(get(row, 'finalGrade')) === 0 && !get(row, 'letterGrade') ? null : number(get(row, 'finalGrade')))]
                ]
            });
        }
    }

    for (const code of conflicts) {
    students.delete(code);
}

if (!students.size) fail('Жарамды студенттер табылмады');

    const specialties = new Set(
        [...students.values()].map(s => s.specialty).filter(Boolean)
    );

    const courses = new Set(
        [...students.values()].map(s => s.course).filter(Boolean)
    );

    const fileGroups = new Set(
        rows.filter(row => (get(row, 'specialty') || get(row, 'specialtyCode')).replace(/\s+/g, ' ') === selectedSpecialty && Number(get(row, 'course')) === selectedCourse).map(row => get(row, 'group')).filter(Boolean)
    );

    if (specialties.size > 1 || courses.size > 1 ||
        fileGroups.size > 1) {
        fail('Файлда бірнеше мамандық, курс немесе топ бар. Бір топтың есебін таңдаңыз');
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const group = await client.query(
            `SELECT id, name, specialty FROM groups
             WHERE id = $1 AND advisor_id = $2
             FOR UPDATE`,
            [groupId, advisorId]
        );

        if (!group.rowCount) {
            fail('Бұл топқа қолжетімділік жоқ', 403);
        }

        if (fileGroups.size &&
            !fileGroups.has(group.rows[0].name)) {
            fail('Excel файлындағы топ таңдалған топқа сәйкес емес');
        }

        const upload = await client.query(
            `INSERT INTO uploads
             (user_id, file_name, status)
             VALUES ($1, $2, 'processing')
             RETURNING id`,
            [advisorId, fileName]
        );

        const uploadId = upload.rows[0].id;

        let imported = 0;
        let importedGrades = 0;
        let skippedSubjects = 0;

        for (const student of students.values()) {
            const result = await client.query(
                `INSERT INTO students
                 (advisor_id, upload_id, group_id,
                  student_code, full_name, specialty, course, gpa)
                 VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
                 ON CONFLICT (advisor_id, student_code)
                 DO UPDATE SET
                    upload_id = EXCLUDED.upload_id,
                    full_name = EXCLUDED.full_name,
                    specialty = EXCLUDED.specialty,
                    course = EXCLUDED.course,
                    gpa = EXCLUDED.gpa
                 WHERE students.group_id = EXCLUDED.group_id
                 RETURNING id`,
                [
                    advisorId, uploadId, groupId,
                    student.code, student.fullName,
                    student.specialty || group.rows[0].specialty,
                    student.course, student.gpa
                ]
            );

            if (!result.rowCount) {
                fail('Студент басқа топқа тіркелген', 409);
            }

            const studentId = result.rows[0].id;

            for (const subject of student.subjects) {
                

                const conflictTarget = subject.semester === null
    ? '(advisor_id,name) WHERE semester IS NULL'
    : '(advisor_id,name,semester)';

const subjectResult = await client.query(
                    `INSERT INTO subjects
                     (advisor_id, name, semester, credits)
                     VALUES ($1,$2,$3,$4)
                     ON CONFLICT ${conflictTarget}
                     DO UPDATE SET credits = COALESCE(EXCLUDED.credits, subjects.credits)
                     RETURNING id`,
                    [advisorId, subject.name, subject.semester, Number.isInteger(subject.credits) && subject.credits > 0 ? subject.credits : null]
                );

                const subjectId = subjectResult.rows[0].id;

                for (const [type, grade] of subject.grades) {
                    const limits = {
                        'Аттестация 1': 30,
                        'Аттестация 2': 30,
                        'Емтихан': 40,
                        'Қорытынды балл': 100
                    };

                    if (grade === null || grade < 0 || grade > limits[type])
                        continue;

                    const existing = await client.query(
                        `SELECT id FROM grades
                         WHERE advisor_id=$1 AND student_id=$2
                         AND subject_id=$3 AND assessment_type=$4
                         AND upload_id IS NOT NULL`,
                        [advisorId, studentId, subjectId, type]
                    );

                    if (existing.rowCount) {
                        await client.query(
                            `UPDATE grades SET grade=$1,
                             upload_id=$2, letter_grade=$5, updated_at=NOW()
                             WHERE id=$3 AND advisor_id=$4`,
                            [grade, uploadId,
                             existing.rows[0].id, advisorId, type === 'Қорытынды балл' ? subject.letterGrade : null]
                        );
                    } else {
                        await client.query(
                            `INSERT INTO grades
                             (advisor_id,student_id,subject_id,
                              upload_id,grade,assessment_type,letter_grade)
                             VALUES ($1,$2,$3,$4,$5,$6,$7)`,
                            [advisorId,studentId,subjectId,
                             uploadId,grade,type,type === 'Қорытынды балл' ? subject.letterGrade : null]
                        );
                    }

                    importedGrades++;
                }
            }

            await saveRisk(studentId, advisorId, client);
            imported++;
        }

        await client.query(
            `UPDATE uploads SET status='completed'
             WHERE id=$1 AND user_id=$2`,
            [uploadId, advisorId]
        );

        await client.query('COMMIT');

        return {
            success: true,
            uploadId,
            total_rows: total, skipped_rows: skippedRows,
            imported_rows: imported, conflicting_students: conflicts.size,
            imported_grades: importedGrades,
            skipped_subjects: skippedSubjects
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

module.exports = { importExcel };










