const XLSX = require('xlsx');

function normalize(value) {
    return String(value ?? '')
        .toLowerCase()
        .replace(/ё/g, 'е')
        .replace(/[^a-zа-яәіңғүұқөһ0-9]/gi, '');
}

const aliases = {
    surname: ['Фамилия', 'Тегі', 'Surname', 'Last Name'],
    firstName: ['Имя', 'Аты', 'First Name'],
    patronymic: ['Отчество', 'Әкесінің аты', 'Middle Name'],
    code: [
        'ИИН', 'ЖСН', 'Student Code',
        'Код студента', 'Student ID'
    ],
    name: [
        'ФИО', 'Ф.И.О.', 'ФИО студента',
        'Фамилия Имя Отчество',
        'ФИО обучающегося',
        'Аты-жөні', 'Full Name'
    ],
    specialty: [
        'Специальность РУП',
        'Специальность',
        'Мамандық', 'Specialty'
    ],
    specialtyCode: [
        'Код специальности',
        'Код образовательной программы'
    ],
    group: [
        'Группа', 'Учебная группа',
        'Академическая группа', 'Топ', 'Group'
    ],
    course: ['Курс', 'Course'],
    gpa: [
        'Кумм.GPA', 'Кумулятивный GPA',
        'Кумм GPA', 'Cumulative GPA', 'GPA'
    ],
    subject: [
        'Название Дисциплины',
        'Наименование дисциплины',
        'Пән атауы', 'Subject'
    ],
    subjectCode: [
        'Код Дисциплины', 'Код пәні'
    ],
    attestation1: ['Аттестация 1'],
    attestation2: ['Аттестация 2'],
    exam: ['Экзамен', 'Емтихан'],
    finalGrade: ['Итоговый балл', 'Қорытынды балл', 'Общий балл', 'Final Grade'],
    letterGrade: ['Буквенная оценка', 'Букв.оценка', 'Әріптік баға', 'Letter Grade'],
    semester: ['Семестр', 'Semester'],
    credits: ['Академический кредит', 'Кредиты', 'Кредит', 'Credits'],
    semesterGpa: ['Сем.GPA', 'Семестровый GPA', 'Semester GPA'],
    yearlyGpa: ['Годовой GPA', 'Yearly GPA']
};

function detectColumns(row) {
    const columns = {};
    const normalized = row.map(normalize);

    for (const [key, names] of Object.entries(aliases)) {
        for (const name of names) {
            const index = normalized.indexOf(normalize(name));

            if (index !== -1) {
                columns[key] = index;
                break;
            }
        }
    }

    return columns;
}

function readExcel(buffer) {
    const workbook = XLSX.read(buffer, {
        type: 'buffer'
    });

    for (const sheetName of workbook.SheetNames) {
        const sheet = workbook.Sheets[sheetName];

        const rows = XLSX.utils.sheet_to_json(sheet, {
            header: 1,
            defval: '',
            raw: true,
            blankrows: false
        });

        for (let i = 0; i < Math.min(rows.length, 100); i++) {
            const columns = detectColumns(rows[i]);

            if (columns.code !== undefined &&
                columns.gpa !== undefined) {

                return {
                    sheetName,
                    columns,
                    rows: rows.slice(i + 1)
                };
            }
        }
    }

    const error = new Error(
        'Студент идентификаторы және GPA бағандары табылмады'
    );

    error.statusCode = 400;
    throw error;
}

module.exports = { readExcel };




