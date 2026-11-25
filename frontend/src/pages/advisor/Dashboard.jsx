import {
  Users,
  ShieldAlert,
  ChartNoAxesColumnIncreasing,
  CircleCheck,
  Upload,
  FileSpreadsheet,
  Sparkles
} from 'lucide-react'

import StatCard from '../../components/ui/StatCard'
import RiskChart from '../../components/ui/RiskChart'
import GpaChart from '../../components/ui/GpaChart'
import RecentActivity from '../../components/ui/RecentActivity'
import QuickActions from '../../components/ui/QuickActions'

import './Dashboard.css'

export default function Dashboard() {
  return (
    <div className="dashboard">

      <div className="dashboard-heading">
        <div>
          <h1>Қайырлы күн!</h1>
          <p>
            Бүгінгі академиялық көрсеткіштер мен негізгі ақпарат
          </p>
        </div>

        <button className="upload-button" disabled>
          <Upload size={20} />
          Excel жүктеу
        </button>
      </div>

      <div className="stats-grid">

        <StatCard
          title="Барлық студенттер"
          value="—"
          icon={Users}
          color="blue"
          description="Студенттердің жалпы саны"
        />

        <StatCard
          title="Жоғары тәуекел"
          value="—"
          icon={ShieldAlert}
          color="red"
          description="Назар аударуды қажет етеді"
        />

        <StatCard
          title="Орташа тәуекел"
          value="—"
          icon={ChartNoAxesColumnIncreasing}
          color="orange"
          description="Бақылауды қажет етеді"
        />

        <StatCard
          title="Төмен тәуекел"
          value="—"
          icon={CircleCheck}
          color="green"
          description="Төмен тәуекел деңгейі"
        />

      </div>

      <div className="dashboard-charts">

        <section className="dashboard-card">
          <h2>Тәуекел деңгейі бойынша студенттер</h2>
          <p>Студенттердің тәуекел бойынша бөлінуі</p>

          <RiskChart />
        </section>

        <section className="dashboard-card">
          <h2>GPA динамикасы</h2>
          <p>Студенттердің академиялық үлгерімі</p>

          <GpaChart />
        </section>

        <section className="dashboard-card ai-card">

          <div className="ai-card-title">
            <Sparkles size={24} />
            <h2>AI көмекші</h2>
          </div>

          <h3>Бүгінгі талдау нәтижесі</h3>

          <p>
            Академиялық деректер жүктелгеннен кейін
            студенттердің тәуекелдері талданып,
            жеке ұсыныстар көрсетіледі.
          </p>

          <button className="ai-analysis-button" disabled>
            Толық талдауды көру
          </button>

        </section>

      </div>

      <div className="dashboard-bottom">

        <section className="dashboard-card">

          <h2>Жоғары тәуекелдегі студенттер</h2>

          <div className="empty-chart">
            <FileSpreadsheet size={44} />

            <h3>Студенттер тізімі бос</h3>

            <span>
              Академиялық деректерді жүктеу қажет
            </span>
          </div>

        </section>

        <RecentActivity />

        <QuickActions />

      </div>

    </div>
  )
}