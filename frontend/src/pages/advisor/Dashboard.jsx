import {
  Users,
  ShieldAlert,
  GraduationCap,
  CalendarCheck,
  Upload,
  ChartNoAxesCombined,
  FileSpreadsheet
} from 'lucide-react'

import StatCard from '../../components/ui/StatCard'
import './Dashboard.css'

export default function Dashboard() {
  return (
    <div className="dashboard">

      <div className="dashboard-heading">
        <div>
          <h1>Басқару панелі</h1>
          <p>
            Студенттердің академиялық көрсеткіштері
            мен тәуекелдерін бақылау
          </p>
        </div>

        <button className="upload-button" disabled>
          <Upload size={20} />
          Excel жүктеу
        </button>
      </div>

      <div className="stats-grid">

        <StatCard
          title="Жалпы студенттер"
          value="—"
          icon={Users}
          color="blue"
          description="Тіркелген студенттер саны"
        />

        <StatCard
          title="Жоғары тәуекел"
          value="—"
          icon={ShieldAlert}
          color="red"
          description="Назар аударуды қажет етеді"
        />

        <StatCard
          title="Орташа GPA"
          value="—"
          icon={GraduationCap}
          color="purple"
          description="Академиялық үлгерім"
        />

        <StatCard
          title="Сабаққа қатысу"
          value="—"
          icon={CalendarCheck}
          color="green"
          description="Орташа қатысу көрсеткіші"
        />

      </div>

      <div className="dashboard-charts">

        <section className="dashboard-card">
          <h2>Академиялық динамика</h2>
          <p>Студенттердің үлгерім көрсеткіштері</p>

          <div className="empty-chart">
            <ChartNoAxesCombined size={48} />
            <h3>Әзірге деректер жоқ</h3>
            <span>
              Деректер жүктелгеннен кейін
              диаграмма көрсетіледі
            </span>
          </div>
        </section>

        <section className="dashboard-card">
          <h2>Тәуекел деңгейлері</h2>
          <p>Студенттердің тәуекел бойынша бөлінуі</p>

          <div className="empty-chart">
            <ShieldAlert size={48} />
            <h3>Әзірге деректер жоқ</h3>
            <span>
              Талдау нәтижелері осы жерде көрсетіледі
            </span>
          </div>
        </section>

      </div>

      <section className="dashboard-card">
        <h2>Назар аударуды қажет ететін студенттер</h2>

        <div className="empty-chart">
          <FileSpreadsheet size={44} />
          <h3>Студенттер тізімі бос</h3>
          <span>
            Академиялық деректерді жүктеу қажет
          </span>
        </div>
      </section>

    </div>
  )
}