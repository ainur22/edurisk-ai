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
  Settings,
  BookOpen,
  ClipboardList,
  Lightbulb
} from 'lucide-react'

import './Sidebar.css'

const advisorMenu = [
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

const studentMenu = [
  { name: 'Басқару панелі', path: '/student/dashboard', icon: LayoutDashboard },
  { name: 'Оқу процесі', path: '/student/process', icon: BookOpen },
  { name: 'Үлгерім және тәуекел', path: '/student/progress', icon: ChartNoAxesCombined },
  { name: 'Тапсырмалар', path: '/student/tasks', icon: ClipboardList },
  { name: 'AI көмекші', path: '/student/ai', icon: Bot },
  { name: 'Жеке ұсыныстар', path: '/student/recommendations', icon: Lightbulb }
]

export default function Sidebar({ role = 'advisor' }) {

  const isStudent = role === 'student'

  const menuItems = isStudent
    ? studentMenu
    : advisorMenu

  return (
    <aside className="sidebar">

      <div className="sidebar-brand">

        <div className="brand-icon">
          <GraduationCap size={30} />
        </div>

        <div>
          <h2>EduRisk AI</h2>

          <span>
            {isStudent
              ? 'Студент кабинеті'
              : 'Академиялық аналитика'}
          </span>
        </div>

      </div>

      <nav
        className="sidebar-menu"
        aria-label="Негізгі мәзір"
      >

        {menuItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            title={name}
            aria-label={name}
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
          to={`/${role}/settings`}
          title="Профиль және баптаулар"
          aria-label="Профиль және баптаулар"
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