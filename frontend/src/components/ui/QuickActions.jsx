import {
  Upload,
  Users,
  BookOpen,
  ArrowRight
} from 'lucide-react'

import { Link } from 'react-router-dom'

export default function QuickActions({ onUpload }) {
  return (
    <section className="dashboard-card">

      <h2>Жылдам әрекеттер</h2>

      <div className="quick-actions">

        <button
          className="quick-action"
          onClick={onUpload}
        >
          <Upload size={22} />
          <span>Excel есеп жүктеу</span>
          <ArrowRight size={18} />
        </button>

        <Link
          to="/advisor/students"
          className="quick-action"
        >
          <Users size={22} />
          <span>Студенттерді көру</span>
          <ArrowRight size={18} />
        </Link>

        <Link
          to="/advisor/journal"
          className="quick-action"
        >
          <BookOpen size={22} />
          <span>Электронды журнал</span>
          <ArrowRight size={18} />
        </Link>

      </div>

    </section>
  )
}
