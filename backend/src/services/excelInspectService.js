const { readExcel } = require('./excelParser');

function inspectExcel(buffer) {
    const { columns, rows } = readExcel(buffer);

    const groups = new Map();
    let skipped = 0;

    const get = (row, key) =>
        String(row[columns[key]] ?? '')
            .trim()
            .replace(/\s+/g, ' ');

    for (const row of rows) {
        const specialty = get(row, 'specialty') ||
                          get(row, 'specialtyCode');

        const course = Number(get(row, 'course'));
        const code = get(row, 'code');

        if (!specialty || !code ||
            !Number.isInteger(course) ||
            course < 1 || course > 8) {
            skipped++;
            continue;
        }

        if (code === '4' &&
            get(row, 'surname') === '1') continue;

        const key = JSON.stringify([specialty, course]);

        if (!groups.has(key)) {
            groups.set(key, {
                specialty,
                course,
                students: new Set(),
                rows: 0
            });
        }

        const group = groups.get(key);

        group.students.add(code);
        group.rows++;
    }

    return {
        success: true,
        totalRows: rows.length,
        skippedRows: skipped,
        options: [...groups.values()].map(group => ({
            specialty: group.specialty,
            course: group.course,
            studentCount: group.students.size,
            rowCount: group.rows
        })).sort((a, b) =>
            a.specialty.localeCompare(b.specialty) ||
            a.course - b.course
        )
    };
}

module.exports = { inspectExcel };
