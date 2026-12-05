import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Search,
  Sun,
  Moon,
  Bell,
  ChevronDown,
  UserRound
} from 'lucide-react'

import useTheme from '../../context/useTheme'
import './Header.css'

export default function Header({ role = 'advisor' }) {
  const [theme, setTheme] = useTheme()
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  const darkMode = theme === 'dark'
  const isStudent = role === 'student'

  let user = null

  try {
    user = JSON.parse(localStorage.getItem('user'))
  } catch {
    user = null
  }

  return (
    <header className="app-header">

      <div className="header-search">
        <Search size={22} />

        <input
          type="search"
          placeholder="Іздеу..."
          aria-label="Іздеу"
        />
      </div>

      <div className="header-actions">

        <button
          className="theme-switch"
          onClick={() => setTheme(darkMode ? 'light' : 'dark')}
          aria-label="Түс режимін ауыстыру"
          aria-pressed={darkMode}
        >
          <span className={!darkMode ? 'selected' : ''}>
            <Sun size={21} />
          </span>

          <span className={darkMode ? 'selected' : ''}>
            <Moon size={19} />
          </span>
        </button>

        <div className="notification-wrapper">

          <button
            className="notification-button"
            onClick={() => setNotificationsOpen(previous => !previous)}
            aria-label="Хабарландырулар"
            aria-expanded={notificationsOpen}
          >
            <Bell size={25} />
          </button>

          {notificationsOpen && (
            <div className="notification-panel">
              <h3>Хабарландырулар</h3>
              <p>Әзірге хабарландырулар жоқ</p>
            </div>
          )}

        </div>

        <div className="header-divider" />

        <Link
          to={`/${role}/settings`}
          className="header-profile"
        >
          <div className="profile-avatar">
            <UserRound size={21} />
          </div>

          <div className="profile-info">
            <strong>{user?.name || 'Жеке кабинет'}</strong>
            <span>{isStudent ? 'Студент' : 'Эдвайзер'}</span>
          </div>

          <ChevronDown size={18} />
        </Link>

      </div>

    </header>
  )
}
