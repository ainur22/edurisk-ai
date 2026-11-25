import { NavLink } from 'react-router-dom'
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  CalendarDays,
  ShieldAlert,
  ChartNoAxesCombined,
  Sparkles,
  FileText,
  MessageSquare,
  Handshake,
  Bot,
  Settings
} from 'lucide-react'

import './Sidebar.css'

const menuItems = [
  { name: 'Басқару панелі', path: '/advisor/dashboard', icon: LayoutDashboard },
  { name: 'Студенттер', path: '/advisor/students', icon: Users },
  { name: 'Электронды журнал', path: '/advisor/journal', icon: CalendarDays },
  { name: 'Тәуекел мониторингі', path: '/advisor/risks', icon: ShieldAlert },
  { name: 'Академиялық аналитика', path: '/advisor/analytics', icon: ChartNoAxesCombined },
  { name: 'AI болжамдары', path: '/advisor/predictions', icon: Sparkles },
  { name: 'Академиялық есептер', path: '/advisor/reports', icon: FileText },
  { name: 'Студенттермен байланыс', path: '/advisor/messages', icon: MessageSquare },
  { name: 'Қолдау шаралары', path: '/advisor/support', icon: Handshake },
  { name: 'AI көмекші', path: '/advisor/assistant', icon: Bot }
]

export default function Sidebar() {
  return (
    <aside className="sidebar">

      <div className="sidebar-brand">
        <div className="brand-icon">
          <GraduationCap size={30} />
        </div>

        <div>
          <h2>EduRisk AI</h2>
          <span>Академиялық аналитика</span>
        </div>
      </div>

      <nav className="sidebar-menu" aria-label="Негізгі мәзір">
        {menuItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={22} strokeWidth={1.9} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-settings">
        <NavLink
          to="/advisor/settings"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? 'active' : ''}`
          }
        >
          <Settings size={22} />
          <span>Профиль және баптаулар</span>
        </NavLink>
      </div>

      <div className="sidebar-footer">
        <GraduationCap size={30} />

        <div>
          <strong>EduRisk AI</strong>
          <small>Академиялық қолдау жүйесі</small>
        </div>
      </div>

    </aside>
  )
}