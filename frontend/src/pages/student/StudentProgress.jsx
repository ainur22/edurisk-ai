import {
  ResponsiveContainer,
  BarChart,
  LineChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts'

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
                <small>{student?.gpa == null ? "Деректер күтілуде" : "Жалпы GPA / 4.00"}</small>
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

              {subjects.some(s =>
                [s.attestation1, s.attestation2, s.exam]
                  .some(value => value != null)
              ) ? (
                <div className="spr-performance-chart">
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart
                      data={subjects.map(s => ({
                        name: s.name.length > 18
                          ? s.name.slice(0, 18) + '…'
                          : s.name,
                        fullName: s.name,
                        attestation1: s.attestation1,
                        attestation2: s.attestation2,
                        exam: s.exam
                      }))}
                      margin={{ top: 15, right: 10, left: -20, bottom: 50 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        opacity={0.3}
                      />
                      <XAxis
                        dataKey="name"
                        angle={-35}
                        textAnchor="end"
                        interval={0}
                        tick={{ fontSize: 11 }}
                        height={90}
                      />
                      <YAxis domain={[0, 40]} />
                      <Tooltip
                        labelFormatter={(label, payload) =>
                          payload?.[0]?.payload?.fullName || label
                        }
                        formatter={(value, name) => [
                          `${value} / ${name === 'Емтихан' ? 40 : 30}`,
                          name
                        ]}
                      />
                      <Legend verticalAlign="top" height={40} />
                      <Bar
                        dataKey="attestation1"
                        name="Аттестация 1"
                        fill="#2563EB"
                        radius={[5, 5, 0, 0]}
                      />
                      <Bar
                        dataKey="attestation2"
                        name="Аттестация 2"
                        fill="#16A34A"
                        radius={[5, 5, 0, 0]}
                      />
                      <Bar
                        dataKey="exam"
                        name="Емтихан"
                        fill="#F59E0B"
                        radius={[5, 5, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyBlock
                  icon={BarChart3}
                  text="Бағалар әзірге қолжетімсіз"
                />
              )}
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

                <div className={`spr-risk-ring risk-${student?.riskLevel || "unknown"}`}>
                  <ShieldAlert size={35} />
                  <strong>{student?.riskScore ?? "—"}</strong>
                </div>

                <h3 className={`spr-risk-label risk-${student?.riskLevel || "unknown"}`}>{riskLabel}</h3>

                <p>
                  {student?.riskScore != null
                    ? "Академиялық деректер негізінде есептелген тәуекел көрсеткіші (0–100)."
                    : "Тәуекелді есептеу үшін академиялық деректер қажет."}
                </p>

              </div>
            </div>

            <div className="spr-card">
              <h3>Тәуекел факторлары</h3>

              {Array.isArray(student?.riskFactors) &&
                student.riskFactors.length ? (
                <div className="spr-real-factors">
                  {student.riskFactors.map((factor, index) => (
                    <div className="spr-real-factor" key={index}>
                      <span className="spr-factor-number">
                        {index + 1}
                      </span>
                      <p>
                        {typeof factor === 'string'
                          ? factor
                          : factor?.message || factor?.reason ||
                            factor?.description || factor?.name ||
                            JSON.stringify(factor)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyBlock
                  icon={ShieldAlert}
                  text="Тәуекел факторлары туралы деректер жоқ"
                />
              )}

            </div>

          </div>

          <div className="spr-card">
            <h3>Тәуекел деңгейінің тарихы</h3>

            {riskHistory.some(r => r.riskScore != null) ? (
              <div className="spr-performance-chart">
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart
                    data={riskHistory
                      .filter(r => r.riskScore != null)
                      .slice()
                      .reverse()
                      .map(r => ({
                        date: new Date(r.date).toLocaleString('kk-KZ'),
                        score: r.riskScore
                      }))}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      opacity={0.3}
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Line
                      type="linear"
                      dataKey="score"
                      name="Тәуекел балы"
                      stroke="#2563EB"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyBlock
                icon={History}
                text="Тәуекел тарихы әзірге қолжетімсіз"
              />
            )}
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


