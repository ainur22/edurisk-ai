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

const days = [
  'Дүйсенбі',
  'Сейсенбі',
  'Сәрсенбі',
  'Бейсенбі',
  'Жұма',
  'Сенбі',
  'Жексенбі'
]

function StudentRecommendations() {
  const [goal, setGoal] = useState('')
  const [savedGoal, setSavedGoal] = useState(null)
  const [error, setError] = useState('')

  function handleGoal(event) {
    event.preventDefault()

    const value = Number(goal)

    if (!goal || !Number.isFinite(value) || value < 0 || value > 4) {
      setError('GPA мәні 0 мен 4 аралығында болуы керек.')
      return
    }

    setSavedGoal(value.toFixed(2))
    setError('')
  }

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
                  ? savedGoal ?? '—'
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

          <button type="submit">
            Мақсат қою
          </button>

        </form>

        {error && (
          <p className="sr-error" role="alert">{error}</p>
        )}

        {savedGoal && !error && (
          <p className="sr-success" role="status">
            Мақсат белгіленді: GPA {savedGoal}.
            Әзірге осы бетте ғана сақталады.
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

      <div className="sr-card sr-empty">

        <div className="sr-empty-icon">
          <Lightbulb size={34} />
        </div>

        <h3>Жеке ұсыныстар әзірге жоқ</h3>

        <p>
          Академиялық деректер талданғаннан кейін
          сізге арналған ұсыныстар осы жерде көрсетіледі.
        </p>

      </div>

      <div className="sr-card sr-week-card">

        <div className="sr-week-heading">

          <div>
            <h2>Апталық оқу жоспары</h2>
            <p>Апта бойынша оқу әрекеттеріңіз</p>
          </div>

          <CalendarDays size={24} />

        </div>

        <div className="sr-week-grid">

          {days.map(day => (
            <div className="sr-day" key={day}>

              <strong>{day}</strong>

              <div className="sr-day-empty">
                <BookOpen size={21} />
                <span>Жоспар жоқ</span>
              </div>

            </div>
          ))}

        </div>

      </div>

    </section>
  )
}

export default StudentRecommendations