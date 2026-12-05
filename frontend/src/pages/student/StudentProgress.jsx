import useStudentData from '../../services/useStudentData'
import { useState } from 'react'
import {
  TrendingUp,
  CalendarCheck,
  ShieldAlert,
  BarChart3,
  Sparkles,
  History,
  BookOpen
} from 'lucide-react'

import './StudentProgress.css'

const tabs = [
  { id: 'performance', title: 'Үлгерім', icon: BarChart3 },
  { id: 'risk', title: 'Тәуекел талдауы', icon: ShieldAlert },
  { id: 'recommendations', title: 'AI ұсыныстары', icon: Sparkles }
]

function EmptyBlock({ icon: Icon, text }) {
  return (
    <div className="spr-empty">
      <Icon size={34} />
      <p>{text}</p>
    </div>
  )
}

function StudentProgress() {
  const [activeTab, setActiveTab] = useState('performance')
  const { student, subjects, riskLabel, riskHistory, loading, error } = useStudentData()

  if (loading) return <p>Жүктелуде...</p>
  if (error) return <p role="alert">{error}</p>

  return (
    <section className="spr-page">

      <div className="spr-heading">
        <h1>Үлгерім және тәуекел</h1>
        <p>
          Академиялық көрсеткіштеріңізді талдап,
          тәуекел деңгейін бақылаңыз.
        </p>
      </div>

      <div className="spr-tabs">
        {tabs.map(({ id, title, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={activeTab === id}
            className={activeTab === id ? 'active' : ''}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={19} />
            {title}
          </button>
        ))}
      </div>

      {activeTab === 'performance' && (
        <>

          <div className="spr-stat-grid">

            <div className="spr-card spr-stat">
              <div className="spr-icon blue">
                <TrendingUp size={23} />
              </div>
              <div>
                <p>Ағымдағы GPA</p>
                <h2>{student?.gpa ?? "—"}</h2>
                <small>Деректер күтілуде</small>
              </div>
            </div>

            <div className="spr-card spr-stat">
              <div className="spr-icon green">
                <CalendarCheck size={23} />
              </div>
              <div>
                <p>Сабаққа қатысу</p>
                <h2>{student?.attendance == null ? "—" : `${student.attendance}%`}</h2>
                <small>Ағымдағы семестр</small>
              </div>
            </div>

            <div className="spr-card spr-stat">
              <div className="spr-icon blue">
                <BarChart3 size={23} />
              </div>
              <div>
                <p>Орташа үлгерім</p>
                <h2>{student?.averageGrade ?? "—"}</h2>
                <small>Пәндер бойынша</small>
              </div>
            </div>

          </div>

          <div className="spr-grid">

            <div className="spr-card">
              <h3>GPA динамикасы</h3>
              <p className="spr-description">
                Семестрлер бойынша өзгеріс
              </p>

              <EmptyBlock
                icon={TrendingUp}
                text="GPA деректері әзірге қолжетімсіз"
              />
            </div>

            <div className="spr-card">
              <h3>Пәндер бойынша үлгерім</h3>
              <p className="spr-description">
                Академиялық бағалар
              </p>

              <EmptyBlock
                icon={BarChart3}
                text="Бағалар әзірге қолжетімсіз"
              />
            </div>

          </div>

          <div className="spr-card">
            <h3>Академиялық нәтижелер</h3>

            <div className="spr-table-scroll">
              <table className="spr-table">
                <thead>
                  <tr>
                    <th>Пән атауы</th>
                    <th>Орташа баға</th>
                    <th>Қатысу</th>
                    <th>Тәуекел деңгейі</th>
                  </tr>
                </thead>

                <tbody>
{subjects.length ? subjects.map(s => (
  <tr key={s.id}>
    <td>{s.name}</td>
    <td>{s.grade ?? '—'}</td>
    <td>{s.attendance == null ? '—' : `${s.attendance}%`}</td>
    <td>—</td>
  </tr>
)) : (
                  <tr>
                    <td colSpan={4}>
                      <EmptyBlock
                        icon={BookOpen}
                        text="Академиялық деректер енгізілмеген"
                      />
                    </td>
                  </tr>
                )} </tbody>
              </table>
            </div>
          </div>

        </>
      )}

      {activeTab === 'risk' && (
        <>

          <div className="spr-grid">

            <div className="spr-card">
              <h3>Академиялық тәуекел деңгейі</h3>

              <div className="spr-risk-content">

                <div className="spr-risk-ring">
                  <ShieldAlert size={35} />
                  <strong>{student?.riskScore ?? "—"}</strong>
                </div>

                <h3>{riskLabel}</h3>

                <p>
                  Тәуекелді есептеу үшін академиялық
                  деректер қажет.
                </p>

              </div>
            </div>

            <div className="spr-card">
              <h3>Тәуекел факторлары</h3>

              <div className="spr-factor">
                <span>Академиялық үлгерім: {student?.averageGrade ?? "—"}</span>
                <strong>{student?.riskScore ?? "—"}</strong>
              </div>

              <div className="spr-factor">
                <span>Сабаққа қатысу: {student?.attendance ?? "—"}</span>
                <strong>{student?.riskScore ?? "—"}</strong>
              </div>

              <div className="spr-factor">
                <span>GPA көрсеткіші: {student?.gpa ?? "—"}</span>
                <strong>{student?.riskScore ?? "—"}</strong>
              </div>

              <div className="spr-factor">
                <span>Үлгерім динамикасы</span>
                <strong>{student?.riskScore ?? "—"}</strong>
              </div>

            </div>

          </div>

          <div className="spr-card">
            <h3>Тәуекел деңгейінің тарихы</h3>

            <EmptyBlock
              icon={History}
              text="Тәуекел тарихы әзірге қолжетімсіз"
            />
          </div>

        </>
      )}

      {activeTab === 'recommendations' && (
        <>

          <div className="spr-card spr-ai-banner">

            <div className="spr-icon blue">
              <Sparkles size={25} />
            </div>

            <div>
              <h3>Жасанды интеллект ұсыныстары</h3>
              <p>
                Жүйе академиялық көрсеткіштеріңізді
                талдау арқылы жеке ұсыныстар береді.
              </p>
            </div>

          </div>

          <div className="spr-card">
            <h3>Сізге арналған ұсыныстар</h3>

            <EmptyBlock
              icon={Sparkles}
              text={student?.recommendation || "Жеке ұсыныстар әзірге қолжетімсіз"}
            />
          </div>

        </>
      )}

    </section>
  )
}

export default StudentProgress
