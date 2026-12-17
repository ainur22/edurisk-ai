import { useState } from 'react'
import { Link } from 'react-router-dom'
import useApiData from '../../services/useApiData'
import ExcelUpload from '../../components/ui/ExcelUpload'
import {
  Users, ShieldAlert, ChartNoAxesColumnIncreasing,
  CircleCheck, Upload, FileSpreadsheet,
  Sparkles, GraduationCap, ArrowRight, Clock
} from 'lucide-react'

import StatCard from '../../components/ui/StatCard'
import RiskChart from '../../components/ui/RiskChart'
import QuickActions from '../../components/ui/QuickActions'

import './Dashboard.css'

export default function Dashboard() {
  const [uploadOpen, setUploadOpen] = useState(false)
  const { data, loading, error } = useApiData('/dashboard')

  if (loading) return <p>Жүктелуде...</p>
  if (error) return <p role="alert">{error}</p>

  const total = data?.totalStudents || 0
  const high = data?.highRisk || 0
  const medium = data?.mediumRisk || 0
  const low = data?.lowRisk || 0

  const percent = value =>
    total ? (value / total * 100).toFixed(1) : '0'

  const gradeStats = data?.gradeStatistics || []
  const activities = data?.activities || []

  const topStudents = [...(data?.highRiskStudents || [])]
    .sort((a,b) => (a.gpa ?? 4) - (b.gpa ?? 4))
    .slice(0,5)

  return (
    <div className="dashboard">

      {uploadOpen && (
        <ExcelUpload
          onClose={() => setUploadOpen(false)}
          onSuccess={() => {
            setUploadOpen(false)
            window.location.reload()
          }}
        />
      )}

      <div className="dashboard-heading">
        <div>
          <h1>Қайырлы күн!</h1>
          <p>Академиялық үлгерім және тәуекел көрсеткіштері</p>
        </div>

        <button className="upload-button"
          onClick={() => setUploadOpen(true)}>
          <Upload size={20}/>
          Excel жүктеу
        </button>
      </div>

      <div className="stats-grid">

        <StatCard
          title="Барлық студенттер"
          value={total}
          icon={Users}
          color="blue"
          description="Тіркелген студенттер"
        />

        <StatCard
          title="Жоғары тәуекел"
          value={high}
          icon={ShieldAlert}
          color="red"
          description={`${percent(high)}% — назар аудару қажет`}
        />

        <StatCard
          title="Орташа тәуекел"
          value={medium}
          icon={ChartNoAxesColumnIncreasing}
          color="orange"
          description={`${percent(medium)}% — бақылау қажет`}
        />

        <StatCard
          title="Төмен тәуекел"
          value={low}
          icon={CircleCheck}
          color="green"
          description={`${percent(low)}% — төмен тәуекел`}
        />

      </div>

      <section className="dashboard-gpa-banner">
        <div className="gpa-banner-icon">
          <GraduationCap size={34}/>
        </div>
        <div>
          <p>Орташа академиялық GPA</p>
          <h2>{data?.averageGpa?.toFixed(2) ?? '—'}
            <small> / 4.00</small>
          </h2>
        </div>
        <div className="gpa-banner-progress">
          <div className="gpa-progress-track">
            <div style={{
              width: `${(data?.averageGpa || 0) / 4 * 100}%`
            }}/>
          </div>
          <p>Жалпы академиялық көрсеткіш</p>
        </div>
      </section>

      <div className="dashboard-charts">

        <section className="dashboard-card">
          <h2>Тәуекел деңгейлері</h2>
          <p>Студенттердің тәуекел бойынша бөлінуі</p>
          <RiskChart statistics={data}/>
        </section>

        <section className="dashboard-card">
          <h2>Академиялық үлгерім</h2>
          <p>Сақталған бағалардың орташа нәтижесі</p>

          <div className="dashboard-grade-bars">
            {gradeStats.map(item => (
              <div key={item.name}>
                <div className="grade-bar-label">
                  <span>{item.name}</span>
                  <strong>{item.average}</strong>
                </div>
                <div className="grade-bar-track">
                  <div style={{
                    width: `${item.average}%`
                  }}/>
                </div>
                <small>{item.count} баға</small>
              </div>
            ))}

            {!gradeStats.length && (
              <div className="empty-chart">
                <FileSpreadsheet size={40}/>
                <h3>Бағалар әлі жүктелмеген</h3>
              </div>
            )}
          </div>
        </section>

        <section className="dashboard-card ai-card">
          <div className="ai-card-title">
            <Sparkles size={24}/>
            <h2>Академиялық қорытынды</h2>
          </div>

          <h3>Ағымдағы талдау</h3>

          <p>
            Жүйеде {total} студент тіркелген.
            Оның ішінде {high} студент жоғары,
            {medium} студент орташа тәуекел тобында.
          </p>

          <div className="dashboard-insight">
            {high > 0
              ? `${high} студенттің үлгерімін жеке бақылау ұсынылады.`
              : 'Жоғары тәуекелдегі студенттер анықталған жоқ.'}
          </div>

          <Link className="dashboard-primary-link"
            to="/advisor/students">
            Студенттерді талдау
            <ArrowRight size={18}/>
          </Link>
        </section>

      </div>

      <div className="dashboard-bottom">

        <section className="dashboard-card">
          <h2>Басым назардағы студенттер</h2>
          <p>GPA көрсеткіші ең төмен 5 студент</p>

          <div className="dashboard-top-list">
            {topStudents.map((student,index) => (
              <Link
                key={student.id}
                to={`/advisor/students/${student.id}`}
                className="quick-action">

                <div className="dashboard-rank">
                  {index + 1}
                </div>

                <span>{student.fullName}</span>

                <strong style={{color:'#ef4444'}}>
                  {student.gpa ?? '—'}
                </strong>

              </Link>
            ))}
          </div>

          {!topStudents.length && (
            <p>Жоғары тәуекелдегі студенттер жоқ</p>
          )}

          <Link className="dashboard-view-all"
            to="/advisor/students">
            Барлық студенттерді көру
            <ArrowRight size={16}/>
          </Link>
        </section>

        <section className="dashboard-card">
          <h2>Соңғы әрекеттер</h2>
          <p>Excel импорттау тарихы</p>

          <div className="activity-list">
            {activities.map(item => (
              <div className="activity-item" key={item.id}>
                <div className="activity-icon">
                  <FileSpreadsheet size={20}/>
                </div>
                <div style={{minWidth:0}}>
                  <h4 style={{overflowWrap:'anywhere'}}>
                    {item.name}
                  </h4>
                  <p>
                    {new Date(item.date).toLocaleString('kk-KZ')}
                  </p>
                </div>
              </div>
            ))}

            {!activities.length && (
              <div className="empty-chart">
                <Clock size={40}/>
                <h3>Әзірге әрекеттер жоқ</h3>
              </div>
            )}
          </div>
        </section>

        <QuickActions
          onUpload={() => setUploadOpen(true)}
        />

      </div>
    </div>
  )
}
