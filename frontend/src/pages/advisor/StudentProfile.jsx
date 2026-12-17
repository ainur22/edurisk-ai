import useApiData from '../../services/useApiData'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, UserRound, GraduationCap,
  BookOpen, CalendarCheck, ShieldAlert,
  Download, Lightbulb, TrendingUp
} from 'lucide-react'

import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import DataTable from '../../components/ui/DataTable'

import './StudentProfile.css'

export default function StudentProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, loading, error } = useApiData(`/students/${id}`)

  const student = data?.student
  const subjects = data?.subjects || []

  if (loading) return <p>Жүктелуде...</p>
  if (error) return <p role="alert">{error}</p>
  if (!student) return <p>Студент табылмады</p>

  const format = value => value == null ? '—' : value

  const average = key => {
    const values = subjects
      .map(s => s[key])
      .filter(v => v != null && Number.isFinite(Number(v)))
      .map(Number)

    return values.length
      ? Number((values.reduce((a,b) => a+b,0) / values.length).toFixed(1))
      : null
  }

  const completeSubjects = subjects.filter(s => s.isComplete === true)

  const semesterValues = subjects
    .filter(s => s.attestation1 != null && s.attestation2 != null)
    .map(s => Number(s.attestation1) + Number(s.attestation2))

  const semesterAverage = semesterValues.length
    ? Number((semesterValues.reduce((a,b) => a+b,0) / semesterValues.length).toFixed(1))
    : null

  const finalAverage = completeSubjects.length
    ? Number((completeSubjects.reduce((a,s) => a+Number(s.finalGrade),0) / completeSubjects.length).toFixed(1))
    : null

  const metrics = [
    { name: 'Бірінші аттестация', value: average('attestation1'), max: 30 },
    { name: 'Екінші аттестация', value: average('attestation2'), max: 30 },
    { name: 'Семестрлік балл', value: semesterAverage, max: 60 },
    { name: 'Емтихан', value: average('exam'), max: 40 },
    { name: 'Қорытынды баға', value: finalAverage, max: 100 }
  ]

  const weakSubjects = completeSubjects.filter(
    s => s.finalGrade != null && s.finalGrade < 50
  )

  const bestSubjects = completeSubjects.filter(
    s => s.finalGrade != null && s.finalGrade >= 85
  )

  const columns = [
    {
      key: 'number',
      label: '№',
      render: (_, row) => subjects.findIndex(s => s.id === row.id) + 1
    },
    {
      key: 'name',
      label: 'Пән атауы',
      render: value => (
        <span className="academic-subject-name">{value}</span>
      )
    },
    {
      key: 'attendance',
      label: 'Қатыспау',
      render: value => value == null
        ? '—'
        : `${Number((100 - value).toFixed(1))}%`
    },
    {
      key: 'attestation1',
      label: 'Атт. 1',
      render: format
    },
    {
      key: 'attestation2',
      label: 'Атт. 2',
      render: format
    },
    {
      key: 'exam',
      label: 'Емтихан',
      render: format
    },
    {
      key: 'accumulatedScore',
      label: 'Жалпы балл',
      render: (value, row) => {
        const scores = [
          row.attestation1,
          row.attestation2,
          row.exam
        ].filter(v => v != null && v !== '' && Number.isFinite(Number(v)))

        const total = value ?? (
          scores.length
            ? Number(scores.reduce((sum, v) => sum + Number(v), 0).toFixed(2))
            : row.finalGrade
        )

        return (
          <strong className="academic-total">
            {format(total)}
          </strong>
        )
      }
    },
    {
      key: 'letterGrade',
      label: 'Баға',
      render: (value, row) => row.isComplete === true
        ? format(value)
        : '—'
    }
  ]

  function downloadReport() {
    const escape = value => {
      let text = String(value ?? '')
      if (/^[\s]*[=+\-@\t\r\n]/.test(text)) text = "'" + text
      return '"' + text.replace(/"/g,'""') + '"'
    }

    const rows = [
      ['EduRisk AI — жеке академиялық есеп'],
      ['Студент', student.fullName],
      ['Мамандық', student.specialty],
      ['Топ', student.group],
      ['Курс', student.course],
      ['GPA', student.gpa],
      ['Тәуекел ұпайы', student.riskScore],
      ['Ұсыныс', student.recommendation],
      [],
      ['Пән','Аттестация 1','Аттестация 2','Емтихан','Жинақталған балл','Excel-дегі балл'],
      ...subjects.map(s => [
        s.name,s.attestation1,s.attestation2,s.exam,s.accumulatedScore,s.officialTotal
      ])
    ]

    const csv = '\uFEFF' + rows
      .map(row => row.map(escape).join(';'))
      .join('\r\n')

    const url = URL.createObjectURL(
      new Blob([csv], {type:'text/csv;charset=utf-8;'})
    )

    const link = document.createElement('a')
    link.href = url
    link.download = `EduRisk_student_${id}.csv`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="student-profile-page">

      <div className="profile-page-header">
        <div>
          <Button variant="outline" icon={ArrowLeft}
            onClick={() => navigate('/advisor/students')}>
            Студенттер тізіміне қайту
          </Button>
          <h1>Студенттің жеке профилі</h1>
          <p>Академиялық көрсеткіштер және жеке талдау</p>
        </div>

        <Button icon={Download} onClick={downloadReport}>
          Есепті жүктеу
        </Button>
      </div>

      <Card>
        <div className="profile-person">
          <div className="profile-avatar">
            <UserRound size={42}/>
          </div>
          <div className="profile-person-info">
            <h2>{student.fullName}</h2>
            <div className="profile-person-details">
              <span>Мамандық: {student.specialty || '—'}</span>
              <span>Топ: {student.group || '—'}</span>
              <span>Курс: {student.course || '—'}</span>
            </div>
          </div>
          <Badge level={student.riskLevel}/>
        </div>
      </Card>

      <div className="profile-stats">
        <Card>
          <div className="profile-stat-icon blue">
            <GraduationCap size={26}/>
          </div>
          <p>Жалпы GPA</p>
          <h2>{student.gpa?.toFixed(2) ?? '—'}</h2>
        </Card>

        <Card>
          <div className="profile-stat-icon green">
            <CalendarCheck size={26}/>
          </div>
          <p>Сабаққа қатысу</p>
          <h2>{student.attendance == null
            ? '—' : `${student.attendance}%`}</h2>
        </Card>

        <Card>
          <div className="profile-stat-icon purple">
            <BookOpen size={26}/>
          </div>
          <p>Пәндер саны</p>
          <h2>{subjects.length}</h2>
        </Card>

        <Card>
          <div className="profile-stat-icon red">
            <ShieldAlert size={26}/>
          </div>
          <p>Тәуекел ұпайы</p>
          <h2>{student.riskScore == null
            ? '—' : `${student.riskScore.toFixed(1)}`}</h2>
        </Card>
      </div>

      <div className="profile-gpa-grid">
        
        <Card>
          <p>Жылдық GPA</p>
          <h2>{student.yearlyGpa?.toFixed(2) ?? '—'}</h2>
          <small>Оқу жылының көрсеткіші</small>
        </Card>
        <Card>
          <p>Семестрлік GPA</p>
          <h2>{student.semesterGpa?.toFixed(2) ?? '—'}</h2>
          <small>Семестр көрсеткіші</small>
        </Card>
        <Card>
          <p>Аяқталған пәндер</p>
          <h2>{completeSubjects.length} / {subjects.length}</h2>
          <small>Қорытынды бағасы расталған</small>
        </Card>
      </div>

      <div className="profile-analysis-grid">
        <Card title="Академиялық үлгерім"
          subtitle="Сақталған бағалардың орташа көрсеткіштері">

          <div className="profile-metric-list">
            {metrics.map(metric => (
              <div key={metric.name}>
                <div className="profile-metric-label">
                  <span>{metric.name}</span>
                  <strong>{metric.value == null ? "Дерек жоқ" : `${metric.value} / ${metric.max}`}</strong>
                </div>

                <div className="profile-metric-track">
                  <div style={{
                    width: `${Math.max(0, Math.min(100, (metric.value ?? 0) / metric.max * 100))}%`,
                    background: metric.value == null ? 'transparent'
                      : metric.value / metric.max < 0.5 ? '#ef4444'
                      : metric.value / metric.max < 0.8 ? '#f59e0b'
                      : '#16a34a'
                  }}/>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Тәуекел факторлары"
          subtitle="Академиялық жағдайды бағалау">

          <Badge level={student.riskLevel}/>

          <ul className="profile-risk-list">
            {(student.riskFactors || []).map((factor,index) => (
              <li key={index}>{factor}</li>
            ))}

            {weakSubjects.length > 0 && (
              <li>{weakSubjects.length} пәннің қорытынды бағасы 50-ден төмен.</li>
            )}

            
          </ul>

          <div className="profile-score-note">
            Тәуекел ұпайы GPA, аттестация, емтихан және сабаққа қатысу көрсеткіштері бойынша есептеледі. Дерек жоқ көрсеткіштер есепке алынбайды.
          </div>
        </Card>
      </div>

      <div className="profile-analysis-grid">

        <Card title="Назар аударуды қажет ететін пәндер">
          {weakSubjects.length ? weakSubjects.map(s => (
            <div className="profile-subject-row" key={s.id}>
              <span>{s.name}</span>
              <strong style={{color:'#ef4444'}}>{s.finalGrade}</strong>
            </div>
          )) : <p>Аяқталған бағалаулар арасында төмен нәтиже анықталған жоқ.</p>}
        </Card>

        <Card title="Жоғары нәтиже көрсеткен пәндер">
          {bestSubjects.length ? bestSubjects.map(s => (
            <div className="profile-subject-row" key={s.id}>
              <span>{s.name}</span>
              <strong style={{color:'#16a34a'}}>{s.finalGrade}</strong>
            </div>
          )) : <p>Аяқталған бағалаулар арасында жоғары нәтиже анықталған жоқ.</p>}
        </Card>

      </div>

      <Card title="Пәндер және бағалар"
        subtitle="Студенттің нақты академиялық нәтижелері">
        <DataTable columns={columns} data={subjects}
          emptyMessage="Пәндер туралы деректер жоқ"/>
      </Card>

      <Card title="Жеке ұсыныстар">
        <div className="profile-recommendation">
          <div className="profile-stat-icon blue">
            <Lightbulb size={26}/>
          </div>
          <div>
            <h3>Академиялық қолдау</h3>
            <p>{student.recommendation || 'Қосымша деректер қажет.'}</p>
            {weakSubjects.length > 0 && (
              <p>Төмен нәтиже көрсеткен пәндер бойынша қосымша сабақ ұйымдастыру ұсынылады.</p>
            )}
          </div>
        </div>
      </Card>

    </div>
  )
}







