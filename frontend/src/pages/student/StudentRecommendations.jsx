import StudyPlanner from './StudyPlanner'
import api from '../../services/api'
import useStudentData from '../../services/useStudentData'
import { useState } from 'react'
import {
  Target,
  TrendingUp,
  CircleCheck,
  CalendarDays,
  Sparkles,
  Lightbulb,
  BookOpen
} from 'lucide-react'

import './StudentRecommendations.css'

const statistics = [
  {
    title: 'Ағымдағы GPA',
    icon: TrendingUp,
    description: 'Академиялық көрсеткіш'
  },
  {
    title: 'Мақсатты GPA',
    icon: Target,
    description: 'Жеке оқу мақсаты'
  },
  {
    title: 'Апталық прогресс',
    icon: CalendarDays,
    description: 'Оқу жоспары бойынша'
  },
  {
    title: 'Орындалған ұсыныстар',
    icon: CircleCheck,
    description: 'Жеке нәтижелер'
  }
]

function StudentRecommendations() {
  const { student, subjects, linked, riskLabel, loading, error: apiError } = useStudentData()
  const [planStats, setPlanStats] = useState({ progress: null, completed: 0, total: 0 })
  const [goal, setGoal] = useState('')
  const [savedGoal, setSavedGoal] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)

  async function handleGoal(event) {
    event.preventDefault()

    setError('')
    setSuccess(false)

    const value = Number(goal)

    if (!student) {
      setError('Академиялық аккаунт байланыстырылмаған.')
      return
    }

    if (
      !goal.trim() ||
      !Number.isFinite(value) ||
      value < 0 ||
      value > 4
    ) {
      setError('GPA мәні 0 мен 4 аралығында болуы керек.')
      return
    }

    try {
      setSaving(true)

      const response = await api.patch(
        '/student/me/target-gpa',
        { targetGpa: value }
      )

      setSavedGoal(response.data.targetGpa.toFixed(2))
      setGoal('')
      setSuccess(true)

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Мақсатты сақтау мүмкін болмады.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p>Жүктелуде...</p>
  if (apiError) return <p role="alert">{apiError}</p>

  return (
    <section className="sr-page">

      <div className="sr-heading">
        <h1>Жеке ұсыныстар</h1>
        <p>
          Академиялық мақсаттарыңызды жоспарлап,
          оқу үлгеріміңізді жақсартыңыз.
        </p>
      </div>

      <div className="sr-stat-grid">

        {statistics.map(({ title, icon: Icon, description }) => (
          <div className="sr-card sr-stat" key={title}>

            <div className="sr-icon">
              <Icon size={23} />
            </div>

            <div>
              <p>{title}</p>

              <h2>
                {title === 'Мақсатты GPA'
                  ? savedGoal ?? student?.targetGpa?.toFixed(2) ?? '—'
                  : title === 'Ағымдағы GPA'
                    ? student?.gpa ?? '—'
                    : title === 'Апталық прогресс'
                      ? planStats.progress == null
                        ? '—'
                        : `${planStats.progress}%`
                    : '—'}
              </h2>

              <small>{description}</small>
            </div>

          </div>
        ))}

      </div>

      <div className="sr-goal-card">

        <div className="sr-goal-info">

          <div className="sr-icon">
            <Target size={26} />
          </div>

          <div>
            <h3>Академиялық мақсатыңыз</h3>
            <p>Семестр соңында қол жеткізгіңіз келетін GPA мәнін енгізіңіз.</p>
          </div>

        </div>

        <form className="sr-goal-form" onSubmit={handleGoal}>

          <input
            type="number"
            min="0"
            max="4"
            step="0.01"
            placeholder="Мақсатты GPA"
            aria-label="Мақсатты GPA"
            value={goal}
            onChange={event => setGoal(event.target.value)}
            required
          />

          <button type="submit" disabled={saving || !student}>
            {saving ? 'Сақталуда...' : 'Мақсат қою'}
          </button>

        </form>

        {error && (
          <p className="sr-error" role="alert">{error}</p>
        )}

        {success && !error && (
          <p className="sr-success" role="status">
            Мақсат белгіленді: GPA {savedGoal}.
            Академиялық мақсатыңыз сәтті сақталды.
          </p>
        )}

      </div>

      <div className="sr-section-heading">

        <div>
          <h2>Сізге арналған ұсыныстар</h2>
          <p>Академиялық көрсеткіштерге негізделген жеке ұсыныстар</p>
        </div>

        <span className="sr-ai-label">
          <Sparkles size={17} />
          AI талдау
        </span>

      </div>

      <div className="sr-card sr-personal-result">

        <div className="sr-personal-header">
          <div className="sr-icon">
            <Lightbulb size={26} />
          </div>

          <div>
            <h3>Жеке академиялық талдау</h3>
            <p>{student?.fullName || 'Студент'}</p>
          </div>

          <span className={`sr-risk-badge risk-${student?.riskLevel || 'unknown'}`}>
            {riskLabel}
          </span>
        </div>

        <div className="sr-recommendation-text">
          <h4>Жүйенің ұсынысы</h4>
          <p>
            {student?.recommendation ||
              'Академиялық деректер талданғаннан кейін ұсыныстар көрсетіледі.'}
          </p>
        </div>

        {Array.isArray(student?.riskFactors) &&
          student.riskFactors.length > 0 && (
          <div className="sr-factor-list">
            <h4>Назар аудару қажет көрсеткіштер</h4>

            {student.riskFactors.map((factor, index) => (
              <div className="sr-factor-item" key={index}>
                <BookOpen size={19} />
                <span>
                  {typeof factor === 'string'
                    ? factor
                    : factor?.message || factor?.reason ||
                      factor?.description || factor?.name ||
                      JSON.stringify(factor)}
                </span>
              </div>
            ))}
          </div>
        )}

      </div>

      <StudyPlanner
        subjects={subjects}
        linked={linked}
        onProgress={setPlanStats}
      />

    </section>
  )
}

export default StudentRecommendations


