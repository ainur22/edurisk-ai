import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  UserRound, GraduationCap, LockKeyhole,
  Sun, Moon, Bell, LogOut, Monitor,
  ShieldCheck, Check
} from 'lucide-react'

import api from '../../services/api'
import useTheme from '../../context/useTheme'
import './StudentSettings.css'

export default function StudentSettings() {
  const navigate = useNavigate()
  const [theme, setTheme] = useTheme()

  const [user, setUser] = useState(null)
  const [notificationSaving, setNotificationSaving] = useState(false)
  const [notificationReady, setNotificationReady] = useState(false)
  const [notificationError, setNotificationError] = useState('')
  const [notificationMessage, setNotificationMessage] = useState('')
  const [profileError, setProfileError] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [password, setPassword] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [notifications, setNotifications] = useState({
    academic: false,
    risk: false,
    tasks: false
  })

  useEffect(() => {
    let active = true

    api.get('/auth/me')
      .then(({ data }) => {
        if (active) setUser(data.user)
      })
      .catch(err => {
        if (active) {
          setProfileError(
            err.response?.data?.message ||
            'Профильді жүктеу мүмкін болмады'
          )
        }
      })

    api.get('/auth/notifications')
      .then(({ data }) => {
        if (active) {
          setNotifications(data.settings)
          setNotificationReady(true)
        }
      })
      .catch(err => {
        if (active) {
          setNotificationError(
            err.response?.data?.message ||
            'Баптауларды жүктеу мүмкін болмады'
          )
        }
      })

    return () => { active = false }
  }, [])

  const role = user?.role === 'advisor'
    ? 'Эдвайзер'
    : user?.role === 'student'
      ? 'Студент'
      : '—'

  async function toggleNotification(key) {
    if (!user || notificationSaving || !notificationReady) return

    setNotificationError('')
    setNotificationMessage('')
    setNotificationSaving(true)

    const updated = {
      ...notifications,
      [key]: !notifications[key]
    }

    try {
      const { data } = await api.patch(
        '/auth/notifications',
        updated
      )

      setNotifications(data.settings)
      setNotificationMessage('Баптаулар сақталды')

    } catch (err) {
      setNotificationError(
        err.response?.data?.message ||
        'Баптауларды сақтау мүмкін болмады'
      )
    } finally {
      setNotificationSaving(false)
    }
  }

  async function changePassword(event) {
    event.preventDefault()

    if (saving) return

    setError('')
    setMessage('')

    if (password.newPassword.length < 8) {
      setError('Құпиясөз кемінде 8 таңбадан тұруы керек')
      return
    }

    if (password.newPassword !== password.confirmPassword) {
      setError('Жаңа құпиясөздер сәйкес келмейді')
      return
    }

    try {
      setSaving(true)

      const { data } = await api.patch('/auth/password', {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword
      })

      setMessage(data.message)

      setPassword({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Құпиясөзді өзгерту мүмкін болмады'
      )
    } finally {
      setSaving(false)
    }
  }

  function logout() {
    if (!window.confirm('Аккаунттан шыққыңыз келе ме?')) return

    localStorage.removeItem('token')
    localStorage.removeItem('user')

    navigate('/login', { replace: true })
  }

  const notificationItems = [
    {
      key: 'academic',
      title: 'Академиялық жаңалықтар',
      text: 'Бағалар мен үлгерім өзгерістері'
    },
    {
      key: 'risk',
      title: 'Тәуекел ескертулері',
      text: 'Академиялық тәуекел деңгейінің өзгеруі'
    },
    {
      key: 'tasks',
      title: 'Тапсырмалар',
      text: 'Тапсырмалардың орындалу мерзімі'
    }
  ]

  return (
    <section className="ss-page">

      <div className="ss-heading">
        <h1>Профиль және баптаулар</h1>
        <p>Аккаунтыңызды және жеке параметрлеріңізді басқарыңыз.</p>
      </div>

      {profileError && (
        <p role="alert" style={{ color: 'var(--danger)' }}>
          {profileError}
        </p>
      )}

      <div className="ss-card ss-profile">

        <div className="ss-avatar">
          <UserRound size={32} />
        </div>

        <div className="ss-profile-text">
          <h2>{user?.name || 'Жеке профиль'}</h2>
          <p>{user?.email || 'EduRisk AI'}</p>
        </div>

        <span className="ss-role">
          <GraduationCap size={17} />
          {role}
        </span>

      </div>

      <div className="ss-grid">

        <div className="ss-card">

          <div className="ss-card-heading">
            <div className="ss-icon">
              <UserRound size={20} />
            </div>
            <div>
              <h2>Жеке ақпарат</h2>
              <p>Аккаунт деректері</p>
            </div>
          </div>

          <div className="ss-fields">
            {[
              ['Аты-жөні', user?.name],
              ['Электрондық пошта', user?.email],
              ['Рөлі', role],
              ['Аккаунт ID', user?.id]
            ].map(([label, value]) => (
              <label key={label}>
                {label}
                <input value={value ?? '—'} readOnly />
              </label>
            ))}
          </div>

          <div className="ss-info">
            <ShieldCheck size={18} />
            <span>Аккаунт деректері қорғалған.</span>
          </div>

        </div>

        <div className="ss-card">

          <div className="ss-card-heading">
            <div className="ss-icon">
              <LockKeyhole size={20} />
            </div>
            <div>
              <h2>Қауіпсіздік</h2>
              <p>Аккаунт құпиясөзін басқару</p>
            </div>
          </div>

          <form className="ss-password" onSubmit={changePassword}>

            <label>
              Ағымдағы құпиясөз
              <input
                type="password"
                autoComplete="current-password"
                value={password.currentPassword}
                onChange={e => setPassword({
                  ...password,
                  currentPassword: e.target.value
                })}
                required
              />
            </label>

            <div className="ss-fields">

              <label>
                Жаңа құпиясөз
                <input
                  type="password"
                  autoComplete="new-password"
                  value={password.newPassword}
                  onChange={e => setPassword({
                    ...password,
                    newPassword: e.target.value
                  })}
                  minLength={8}
                  required
                />
              </label>

              <label>
                Құпиясөзді растау
                <input
                  type="password"
                  autoComplete="new-password"
                  value={password.confirmPassword}
                  onChange={e => setPassword({
                    ...password,
                    confirmPassword: e.target.value
                  })}
                  required
                />
              </label>

            </div>

            {error && (
              <small role="alert" style={{ color: 'var(--danger)' }}>
                {error}
              </small>
            )}

            {message && (
              <small role="status" style={{ color: 'var(--success)' }}>
                {message}
              </small>
            )}

            <button
              type="submit"
              className="ss-primary"
              disabled={saving || !user}
            >
              {saving ? 'Сақталуда...' : 'Құпиясөзді өзгерту'}
            </button>

          </form>

        </div>

        <div className="ss-card">

          <div className="ss-card-heading">
            <div className="ss-icon">
              <Monitor size={20} />
            </div>
            <div>
              <h2>Интерфейс</h2>
              <p>Өзіңізге ыңғайлы түс режимі</p>
            </div>
          </div>

          <div className="ss-theme-grid">

            {[
              { value: 'light', title: 'Жарық режим', icon: Sun },
              { value: 'dark', title: 'Қараңғы режим', icon: Moon }
            ].map(({ value, title, icon: Icon }) => (

              <button
                key={value}
                type="button"
                className={`ss-theme ${theme === value ? 'selected' : ''}`}
                onClick={() => setTheme(value)}
                aria-pressed={theme === value}
              >

                <div className={`ss-preview ${value}`}>
                  <div className="ss-preview-sidebar" />

                  <div className="ss-preview-content">
                    <div className="ss-preview-line" />
                    <div className="ss-preview-cards">
                      <span />
                      <span />
                    </div>
                    <div className="ss-preview-chart" />
                  </div>
                </div>

                <div className="ss-theme-label">
                  <Icon size={18} />
                  <strong>{title}</strong>
                  {theme === value && <Check size={18} />}
                </div>

              </button>

            ))}

          </div>

        </div>

        <div className="ss-card">

          <div className="ss-card-heading">
            <div className="ss-icon">
              <Bell size={20} />
            </div>
            <div>
              <h2>Хабарландырулар</h2>
              <p>Жеке хабарландыру параметрлері</p>
            </div>
          </div>

          {notificationItems.map(item => (
            <div className="ss-notification" key={item.key}>

              <div>
                <strong>{item.title}</strong>
                <p>{item.text}</p>
              </div>

              <button
                type="button"
                role="switch"
                aria-label={item.title}
                aria-checked={notifications[item.key]}
                className={`ss-switch ${
                  notifications[item.key] ? 'enabled' : ''
                }`}
                onClick={() => toggleNotification(item.key)}
                disabled={!user || notificationSaving || !notificationReady}
              >
                <span />
              </button>

            </div>
          ))}

                    {notificationError && (
            <p role="alert" style={{ color: 'var(--danger)' }}>
              {notificationError}
            </p>
          )}

          {notificationMessage && (
            <p role="status" style={{ color: 'var(--success)' }}>
              {notificationMessage}
            </p>
          )}

          <small className="ss-muted">
            Баптаулар жеке аккаунтыңызда сақталады.
            Хабарландыру қызметі әзірге қосылмаған.
          </small>

        </div>

      </div>

      <div className="ss-card ss-logout">

        <div className="ss-logout-info">
          <div className="ss-logout-icon">
            <LogOut size={21} />
          </div>

          <div>
            <h2>Аккаунттан шығу</h2>
            <p>Ағымдағы сеансты аяқтау</p>
          </div>
        </div>

        <button onClick={logout}>
          Шығу
        </button>

      </div>

    </section>
  )
}

