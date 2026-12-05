import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

import {
  GraduationCap,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  UserRound,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  CheckCircle2
} from 'lucide-react'

import './Login.css'

const API = 'http://localhost:5000/api/auth'

export default function Login() {
  const navigate = useNavigate()

  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('student')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const isRegister = mode === 'register'

  function changeMode(value) {
    setMode(value)
    setError('')
    setSuccess('')
    setPassword('')
    setConfirmPassword('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (isRegister) {
      if (!name.trim()) {
        setError('Аты-жөніңізді енгізіңіз.')
        return
      }

      if (password.length < 8) {
        setError('Құпиясөз кемінде 8 таңбадан тұруы керек.')
        return
      }

      if (password !== confirmPassword) {
        setError('Құпиясөздер сәйкес келмейді.')
        return
      }
    }

    try {
      setLoading(true)

      if (isRegister) {
        const response = await axios.post(`${API}/register`, {
          name: name.trim(),
          email: email.trim(),
          password,
          role
        })

        changeMode('login')

        setSuccess(
          response.data.message ||
          'Тіркелу өтінімі қабылданды.'
        )

        return
      }

      const response = await axios.post(`${API}/login`, {
        email: email.trim(),
        password
      })

      const { token, user } = response.data

      if (
        !token ||
        !user ||
        !['advisor', 'student'].includes(user.role)
      ) {
        throw new Error('INVALID_RESPONSE')
      }

      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))

      navigate(
        user.role === 'advisor'
          ? '/advisor/dashboard'
          : '/student/dashboard',
        { replace: true }
      )

    } catch (err) {
      if (err.response?.status === 409) {
        setError('Бұл электрондық пошта тіркелген.')
      } else if (err.response?.status === 401) {
        setError('Электрондық пошта немесе құпиясөз қате.')
      } else if (err.response?.status === 403) {
        setError('Аккаунтыңызға кіруге рұқсат берілмеген.')
      } else if (err.code === 'ERR_NETWORK') {
        setError('Сервермен байланыс орнатылмады.')
      } else {
        setError('Сұранысты орындау мүмкін болмады.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">

      <header className="auth-header">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <GraduationCap size={28} />
          </div>

          <div>
            <h2>EduRisk AI</h2>
            <p>Академиялық аналитика</p>
          </div>
        </div>

        <div className="auth-header-label">
          <ShieldCheck size={18} />
          Академиялық платформа
        </div>
      </header>

      <div className="auth-content">

        <div className="auth-card">

          <div className="auth-main-icon">
            <GraduationCap size={34} />
          </div>

          <h1>
            {isRegister
              ? 'Аккаунт құру'
              : 'Қош келдіңіз!'}
          </h1>

          <p className="auth-description">
            {isRegister
              ? 'EduRisk AI жүйесіне тіркеліңіз.'
              : 'Жеке кабинетіңізге кіру үшін деректеріңізді енгізіңіз.'}
          </p>

          <div className="auth-tabs">

            <button
              type="button"
              disabled={loading}
              className={mode === 'login' ? 'active' : ''}
              onClick={() => changeMode('login')}
            >
              Жүйеге кіру
            </button>

            <button
              type="button"
              disabled={loading}
              className={mode === 'register' ? 'active' : ''}
              onClick={() => changeMode('register')}
            >
              Тіркелу
            </button>

          </div>

          {error && (
            <div className="auth-error" role="alert">
              <AlertCircle size={19} />
              {error}
            </div>
          )}

          {success && (
            <div className="auth-success" role="status">
              <CheckCircle2 size={19} />
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {isRegister && (
              <>
                <div className="auth-field">
                  <label htmlFor="auth-name">Аты-жөні</label>

                  <div className="auth-input">
                    <UserRound size={19} />

                    <input
                      id="auth-name"
                      type="text"
                      placeholder="Аты-жөніңізді енгізіңіз"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      autoComplete="name"
                      required
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="auth-role">
                    Пайдаланушы рөлі
                  </label>

                  <select
                    id="auth-role"
                    value={role}
                    onChange={e => setRole(e.target.value)}
                  >
                    <option value="student">Студент</option>
                    <option value="advisor">Эдвайзер</option>
                  </select>

                  <small>
                    Рөл мен академиялық деректерге қолжетімділік
                    әкімші тарапынан расталуы тиіс.
                  </small>
                </div>
              </>
            )}

            <div className="auth-field">

              <label htmlFor="auth-email">
                Электрондық пошта
              </label>

              <div className="auth-input">
                <Mail size={19} />

                <input
                  id="auth-email"
                  type="email"
                  placeholder="example@university.kz"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

            </div>

            <div className="auth-field">

              <label htmlFor="auth-password">
                Құпиясөз
              </label>

              <div className="auth-input">
                <LockKeyhole size={19} />

                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Құпиясөзіңізді енгізіңіз"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete={
                    isRegister
                      ? 'new-password'
                      : 'current-password'
                  }
                  required
                />

                <button
                  type="button"
                  className="auth-eye"
                  aria-label={
                    showPassword
                      ? 'Құпиясөзді жасыру'
                      : 'Құпиясөзді көрсету'
                  }
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>

              </div>

            </div>

            {isRegister && (
              <div className="auth-field">

                <label htmlFor="auth-confirm">
                  Құпиясөзді растау
                </label>

                <div className="auth-input">
                  <LockKeyhole size={19} />

                  <input
                    id="auth-confirm"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Құпиясөзді қайталаңыз"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                </div>

              </div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? 'Жүктелуде...'
                : isRegister
                  ? 'Тіркелу'
                  : 'Жүйеге кіру'}

              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          <div className="auth-bottom">
            <span>
              {isRegister
                ? 'Аккаунтыңыз бар ма?'
                : 'Аккаунтыңыз жоқ па?'}
            </span>

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                changeMode(isRegister ? 'login' : 'register')
              }
            >
              {isRegister ? 'Жүйеге кіру' : 'Тіркелу'}
            </button>
          </div>

        </div>

        <div className="auth-security">
          <ShieldCheck size={17} />
          Академиялық деректердің құпиялылығы
        </div>

      </div>

      <footer className="auth-footer">
        © 2026 EduRisk AI. Академиялық қолдау жүйесі.
      </footer>

    </main>
  )
}