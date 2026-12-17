const format = value =>
  value == null ? 'Дерек жоқ' : Number(value).toFixed(2)

export function getAcademicAnswer(question, student, subjects = []) {
  const text = question.toLowerCase().trim()

  if (!student) {
    return 'Академиялық аккаунтыңыз байланыстырылмаған. Эдвайзерге хабарласыңыз.'
  }

  const name = student.fullName || 'Студент'

  const riskLabels = {
    low: 'Төмен',
    medium: 'Орташа',
    high: 'Жоғары',
    unknown: 'Анықталмаған'
  }

  const ranked = subjects
    .filter(s =>
      s.semesterScore != null &&
      Number.isFinite(Number(s.semesterScore))
    )
    .sort((a, b) => a.semesterScore - b.semesterScore)

  const weakest = ranked[0]

  if (/емтихан|экзамен|қанша балл/.test(text)) {
    if (!ranked.length) {
      return 'Емтиханға қажетті балды есептеу үшін аттестация бағалары қажет.'
    }

    return [
      '70 баллдық қорытынды нәтижеге жету үшін:',
      ...ranked.map(s => {
        const needed = Math.max(0, 70 - Number(s.semesterScore))

        return `${s.name}: ${needed.toFixed(1)} / 40 балл қажет.${
          needed > 40 ? ' Қазіргі бағамен бұл мақсатқа жету мүмкін емес.' : ''
        }`
      }),
      '70 балл — мысал ретінде алынған мақсат. Ресми өту талаптарын университеттен тексеріңіз.'
    ].join('\n\n')
  }

  if (/тәуекел|риск|risk/.test(text)) {
    const factors = Array.isArray(student.riskFactors)
      ? student.riskFactors.filter(f => typeof f === 'string')
      : []

    return [
      `${name}, академиялық тәуекел деңгейіңіз: ${riskLabels[student.riskLevel] || 'Анықталмаған'}.`,
      `Тәуекел көрсеткіші: ${format(student.riskScore)} / 100.`,
      ...factors.map((f, i) => `${i + 1}. ${f}`),
      student.recommendation || 'Үлгеріміңізді тұрақты бақылаңыз.',
      'Бұл қолжетімді академиялық деректерге негізделген алдын ала бағалау.'
    ].join('\n\n')
  }

  if (/gpa|гпа/.test(text)) {
    return [
      `${name}, қазіргі GPA көрсеткішіңіз: ${format(student.gpa)} / 4.00.`,
      student.targetGpa != null
        ? `Мақсатты GPA: ${format(student.targetGpa)}.`
        : 'Жеке ұсыныстар бөлімінде мақсатты GPA белгілеңіз.',
      'GPA көрсеткішін жақсарту үшін:',
      '1. Төмен балл жинаған пәндерге көбірек уақыт бөліңіз.',
      '2. Емтиханға алдын ала дайындалыңыз.',
      '3. Тапсырмаларды уақытында орындаңыз.',
      weakest
        ? `Алдымен ${weakest.name} пәніне назар аударыңыз.`
        : 'Пәндер бойынша толық бағалар әзірге жеткіліксіз.'
    ].join('\n\n')
  }

  if (/қатысу|сабаққа|посещаемость/.test(text)) {
    return student.attendance == null
      ? 'Сабаққа қатысу туралы деректер әзірге жеткіліксіз. Электрондық журнал толтырылғаннан кейін талдау қолжетімді болады.'
      : `Сабаққа қатысу көрсеткішіңіз: ${format(student.attendance)}%. Сабақтарға тұрақты қатысу үлгерімді жақсартуға көмектеседі.`
  }

  if (/жоспар|уақыт|тапсырма|план/.test(text)) {
    return [
      'Сізге ұсынылатын оқу жоспары:',
      '1. Күн сайын 60 минут негізгі пәндерді қайталаңыз.',
      '2. 30 минут практикалық тапсырмалар орындаңыз.',
      '3. Емтихан тақырыптарын бөліктерге бөліп оқыңыз.',
      weakest
        ? `4. ${weakest.name} пәніне қосымша уақыт бөліңіз.`
        : '4. Күрделі пәндерге қосымша уақыт бөліңіз.',
      'Осы әрекеттерді апталық оқу жоспарына енгізе аласыз.'
    ].join('\n\n')
  }

  if (/баға|пән|үлгерім|балл|оценк/.test(text)) {
    if (!ranked.length) {
      return 'Пәндер бойынша талдау жасауға жеткілікті бағалар жоқ.'
    }

    return [
      'Пәндер бойынша семестрлік нәтижелеріңіз:',
      ...ranked.map(s => `${s.name}: ${s.semesterScore} / 60`),
      `Ең көп назар аудару қажет пән: ${weakest.name}.`,
      'Осы пән бойынша өткен тақырыптарды қайталап, емтиханға дайындалуды ұсынамын.'
    ].join('\n\n')
  }

  if (/сәлем|привет|hello/.test(text)) {
    return `Сәлем, ${name}! GPA, бағалар, академиялық тәуекел және оқу жоспары бойынша көмектесе аламын.`
  }

  return 'Мен академиялық көмекшімін. GPA, пәндер, бағалар, емтихан, тәуекел немесе оқу жоспары туралы сұрақ қойыңыз.'
}
