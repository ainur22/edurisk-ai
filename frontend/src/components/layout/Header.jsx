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

import './Header.css'

export default function Header() {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('theme') === 'dark'
  )

  const [notificationsOpen, setNotificationsOpen] = useState(false)

  function toggleTheme() {
    const nextTheme = !darkMode

    setDarkMode(nextTheme)

    document.documentElement.dataset.theme =
      nextTheme ? 'dark' : 'light'

    localStorage.setItem(
      'theme',
      nextTheme ? 'dark' : 'light'
    )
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
          onClick={toggleTheme}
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
            onClick={() =>
              setNotificationsOpen(!notificationsOpen)
            }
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
          to="/advisor/settings"
          className="header-profile"
        >
          <div className="profile-avatar">
            <UserRound size={25} />
          </div>

          <div className="profile-info">
            <strong>Жеке кабинет</strong>
            <span>Эдвайзер</span>
          </div>

          <ChevronDown size={18} />
        </Link>

      </div>

    </header>
  )
}