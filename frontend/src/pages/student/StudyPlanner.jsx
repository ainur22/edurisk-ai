import { useEffect, useState } from 'react'
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  CalendarDays,
  BookOpen,
  X
} from 'lucide-react'
import api from '../../services/api'
import './StudyPlanner.css'

const days = [
  'Дүйсенбі',
  'Сейсенбі',
  'Сәрсенбі',
  'Бейсенбі',
  'Жұма',
  'Сенбі',
  'Жексенбі'
]

const months = [
  'қаңтар',
  'ақпан',
  'наурыз',
  'сәуір',
  'мамыр',
  'маусым',
  'шілде',
  'тамыз',
  'қыркүйек',
  'қазан',
  'қараша',
  'желтоқсан'
]

function dateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getWeek(offset) {
  const start = new Date()
  start.setHours(12, 0, 0, 0)
  start.setDate(
    start.getDate() - (start.getDay() + 6) % 7 + offset * 7
  )

  return days.map((name, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)

    return {
      name,
      date: dateKey(date),
      label: `${date.getDate()} ${months[date.getMonth()]}`
    }
  })
}

export default function StudyPlanner({
  subjects = [],
  onProgress,
  linked
}) {
  const [plans, setPlans] = useState([])
  const [offset, setOffset] = useState(0)
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const week = getWeek(offset)

  const weeklyPlans = plans.filter(plan =>
    week.some(day => day.date === plan.planDate)
  )

  const completed = weeklyPlans.filter(
    plan => plan.isCompleted
  ).length

  const progress = weeklyPlans.length
    ? Math.round(completed / weeklyPlans.length * 100)
    : 0

  useEffect(() => {
    let active = true

    api.get('/student/study-plans')
      .then(response => {
        if (active) setPlans(response.data.plans || [])
      })
      .catch(err => {
        if (active) {
          setError(
            err.response?.data?.message ||
            'Оқу жоспарын жүктеу мүмкін болмады.'
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [])

  useEffect(() => {
    onProgress?.({
      progress: loading ? null : progress,
      completed,
      total: weeklyPlans.length
    })
  }, [progress, completed, weeklyPlans.length, loading, onProgress])

  async function refresh() {
    const response = await api.get('/student/study-plans')
    setPlans(response.data.plans || [])
  }

  function openForm(date, plan = null) {
    setError('')

    setForm(plan ? { ...plan } : {
      title: '',
      subjectName: '',
      planDate: date,
      planTime: ''
    })
  }

  async function save(event) {
    event.preventDefault()
    if (busy || !form.title.trim()) return

    setBusy(true)
    setError('')

    try {
      const payload = {
        title: form.title.trim(),
        subjectName: form.subjectName || null,
        planDate: form.planDate,
        planTime: form.planTime || null
      }

      if (form.id) {
        await api.patch(
          `/student/study-plans/${form.id}`,
          payload
        )
      } else {
        await api.post('/student/study-plans', payload)
      }

      setForm(null)
      await refresh()

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Жоспарды сақтау мүмкін болмады.'
      )
    } finally {
      setBusy(false)
    }
  }

  async function toggle(plan) {
    if (busy) return

    setBusy(true)
    setError('')

    try {
      await api.patch(
        `/student/study-plans/${plan.id}/complete`,
        { isCompleted: !plan.isCompleted }
      )

      await refresh()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Жоспарды жаңарту мүмкін болмады.'
      )
    } finally {
      setBusy(false)
    }
  }

  async function remove(plan) {
    if (busy || !window.confirm('Оқу жоспарын өшіру керек пе?')) {
      return
    }

    setBusy(true)
    setError('')

    try {
      await api.delete(`/student/study-plans/${plan.id}`)
      await refresh()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Жоспарды өшіру мүмкін болмады.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="sr-card sr-week-card study-planner">

      <div className="sr-week-heading">
        <div>
          <h2>Апталық оқу жоспары</h2>
          <p>Жеке оқу әрекеттеріңізді жоспарлаңыз</p>
        </div>
        <CalendarDays size={24} />
      </div>

      <div className="stp-toolbar">
        <button
          type="button"
          aria-label="Алдыңғы апта"
          onClick={() => setOffset(value => value - 1)}
        >
          <ChevronLeft size={20} />
        </button>

        <strong>
          {week[0].label} – {week[6].label}
        </strong>

        <button
          type="button"
          aria-label="Келесі апта"
          onClick={() => setOffset(value => value + 1)}
        >
          <ChevronRight size={20} />
        </button>

        <button type="button" onClick={() => setOffset(0)}>
          Осы апта
        </button>
      </div>

      <div className="stp-progress-info">
        <span>Орындалды: {completed}/{weeklyPlans.length}</span>
        <strong>{progress}%</strong>
      </div>

      <div
        className="stp-progress"
        role="progressbar"
        aria-label="Апталық прогресс"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div style={{ width: `${progress}%` }} />
      </div>

      {!linked && (
        <p>Академиялық аккаунт байланыстырылмаған.</p>
      )}

      {error && (
        <p className="sr-error" role="alert">{error}</p>
      )}

      {loading ? (
        <p>Жүктелуде...</p>
      ) : (
        <div className="stp-grid">
          {week.map(day => {
            const items = weeklyPlans.filter(
              plan => plan.planDate === day.date
            )

            return (
              <div className="stp-day" key={day.date}>
                <strong>{day.name}</strong>
                <small>{day.label}</small>

                <button
                  type="button"
                  className="stp-add"
                  disabled={!linked || busy}
                  onClick={() => openForm(day.date)}
                >
                  <Plus size={17} />
                  Қосу
                </button>

                {!items.length && (
                  <div className="sr-day-empty">
                    <BookOpen size={21} />
                    <span>Жоспар жоқ</span>
                  </div>
                )}

                {items.map(plan => (
                  <div
                    className={`stp-task ${plan.isCompleted ? 'done' : ''}`}
                    key={plan.id}
                  >
                    <label>
                      <input
                        type="checkbox"
                        checked={plan.isCompleted}
                        disabled={busy}
                        onChange={() => toggle(plan)}
                      />
                      <span>{plan.title}</span>
                    </label>

                    <small>{plan.subjectName}</small>
                    <small>{plan.planTime || ''}</small>

                    <div className="stp-actions">
                      <button
                        type="button"
                        aria-label="Өзгерту"
                        disabled={busy}
                        onClick={() => openForm(day.date, plan)}
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        type="button"
                        aria-label="Өшіру"
                        disabled={busy}
                        onClick={() => remove(plan)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      )}

      {form && (
        <div className="stp-overlay">
          <div
            className="stp-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="stp-title"
          >
            <div className="stp-modal-header">
              <h2 id="stp-title">
                {form.id ? 'Жоспарды өзгерту' : 'Жаңа оқу жоспары'}
              </h2>

              <button
                type="button"
                aria-label="Жабу"
                disabled={busy}
                onClick={() => setForm(null)}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={save}>

              <label>Тапсырма атауы
                <input
                  required
                  autoFocus
                  maxLength={255}
                  placeholder="Мысалы, емтиханға дайындалу"
                  value={form.title}
                  onChange={e => setForm({
                    ...form, title: e.target.value
                  })}
                />
              </label>

              <label>Пән
                <select
                  value={form.subjectName || ''}
                  onChange={e => setForm({
                    ...form, subjectName: e.target.value
                  })}
                >
                  <option value="">Жалпы оқу жоспары</option>

                  {subjects.map((subject, index) => (
                    <option
                      key={subject.id ?? index}
                      value={subject.name}
                    >
                      {subject.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>Күні
                <input
                  type="date"
                  required
                  value={form.planDate}
                  onChange={e => setForm({
                    ...form, planDate: e.target.value
                  })}
                />
              </label>

              <label>Уақыты
                <input
                  type="time"
                  value={form.planTime || ''}
                  onChange={e => setForm({
                    ...form, planTime: e.target.value
                  })}
                />
              </label>

              {error && (
                <p className="sr-error" role="alert">{error}</p>
              )}

              <button
                className="stp-save"
                type="submit"
                disabled={busy}
              >
                {busy ? 'Сақталуда...' : 'Сақтау'}
              </button>

            </form>
          </div>
        </div>
      )}
    </div>
  )
}

