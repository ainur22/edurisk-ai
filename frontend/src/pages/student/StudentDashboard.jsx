import useStudentData from '../../services/useStudentData'
import {
  TrendingUp,
  CalendarCheck,
  ShieldCheck,
  ClipboardList,
  Sparkles,
  CalendarDays,
  ArrowRight
} from 'lucide-react'

import { Link } from 'react-router-dom'
import './StudentDashboard.css'

const statistics = [
  { title: 'GPA', icon: TrendingUp, color: 'blue' },
  { title: 'Сабаққа қатысу', icon: CalendarCheck, color: 'green' },
  { title: 'Академиялық тәуекел', icon: ShieldCheck, color: 'blue' },
  { title: 'Тапсырмалар', icon: ClipboardList, color: 'orange' }
]

function StudentDashboard() {
  const { student, attendance, riskLabel, loading, error } = useStudentData()

  const values = [
    student?.gpa ?? '—',
    student?.attendance == null ? '—' : `${student.attendance}%`,
    student ? riskLabel : '—',
    '—'
  ]

  if (loading) return <p>Жүктелуде...</p>
  if (error) return <p role="alert">{error}</p>

  return (
    <section className="sd-page">

      <div className="sd-heading">
        <h1>Қайырлы күн{student?.fullName ? `, ${student.fullName}` : ""}!</h1>
        <p>Академиялық көрсеткіштеріңізді бақылаңыз.</p>
      </div>

      <div className="sd-stat-grid">
        {statistics.map(({ title, icon: Icon, color }, index) => (
          <div className="sd-card sd-stat" key={title}>
            <div className={`sd-icon ${color}`}>
              <Icon size={23} />
            </div>

            <div>
              <p>{title}</p>
              <h2>{values[index]}</h2>
              <small>{values[index] === "—" ? "Деректер күтілуде" : "Академиялық көрсеткіш"}</small>
            </div>
          </div>
        ))}
      </div>

      <div className="sd-chart-grid">

        <div className="sd-card">
          <h3>GPA динамикасы</h3>
          <p className="sd-description">
            Семестрлер бойынша үлгерім
          </p>

          <div className="sd-chart-empty">
            <TrendingUp size={36} />
            <p>GPA деректері әзірге жоқ</p>
          </div>
        </div>

        <div className="sd-card">
          <h3>Сабаққа қатысу</h3>
          <p className="sd-description">Ағымдағы семестр</p>

          <div className="sd-attendance">
            <div className="sd-ring">
              <strong>{values[1]}</strong>
              <span>Қатысу</span>
            </div>

            <div className="sd-attendance-info">
              <p><span className="sd-dot blue" /> Қатысқан {attendance.filter(a => ["present", "late"].includes(a.status)).length}</p>
              <p><span className="sd-dot gray" /> Қалдырған {attendance.filter(a => a.status === "absent").length}</p>
            </div>
          </div>
        </div>

      </div>

      <div className="sd-bottom-grid">

        <div className="sd-card">
          <div className="sd-card-header">
            <h3>Бүгінгі сабақтар</h3>

            <Link to="/student/process">
              Толық кесте <ArrowRight size={16} />
            </Link>
          </div>

          <div className="sd-schedule-empty">
            <CalendarDays size={30} />
            <p>Сабақ кестесі әзірге қолжетімсіз</p>
          </div>
        </div>

        <div className="sd-card sd-ai-card">

          <div className="sd-ai-heading">
            <div className="sd-icon blue">
              <Sparkles size={23} />
            </div>

            <div>
              <h3>AI ұсынысы</h3>
              <p>Академиялық қолдау</p>
            </div>
          </div>

          <p className="sd-ai-text">
            {student?.recommendation || "Жеке ұсыныстар әзірге қолжетімсіз."}
            
          </p>

          <Link className="sd-ai-link" to="/student/ai">
            AI көмекшіні ашу
            <ArrowRight size={18} />
          </Link>

        </div>

      </div>

    </section>
  )
}

export default StudentDashboard
