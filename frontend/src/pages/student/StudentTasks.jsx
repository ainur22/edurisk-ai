import { useEffect, useState } from 'react'
import {
  ClipboardList, Clock, CircleCheck, AlertCircle,
  Search, Plus, Pencil, Trash2, X
} from 'lucide-react'

import api from '../../services/api'
import useStudentData from '../../services/useStudentData'
import './StudentTasks.css'

const endpoint = '/student/study-plans'

const priorities = {
  low: 'Төмен',
  medium: 'Орташа',
  high: 'Жоғары'
}

const statuses = {
  progress: 'Орындалуда',
  completed: 'Аяқталған',
  overdue: 'Кешіктірілген'
}

function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}

function emptyForm() {
  return {
    title: '',
    subjectName: '',
    planDate: today(),
    planTime: '',
    priority: 'medium'
  }
}

function getStatus(task) {
  if (task.isCompleted) return 'completed'

  const deadline = new Date(
    `${task.planDate}T${task.planTime || '23:59'}:59`
  )

  return deadline < new Date() ? 'overdue' : 'progress'
}

function StudentTasks() {
  const { subjects, linked } = useStudentData()

  const [tasks, setTasks] = useState([])
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function loadTasks() {
    try {
      setLoading(true)
      const response = await api.get(endpoint)
      setTasks(response.data.plans || [])
      setError('')
    } catch {
      setError('Тапсырмаларды жүктеу мүмкін болмады.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTasks()
  }, [])

  const statistics = [
    {
      id: 'all',
      title: 'Барлық тапсырмалар',
      icon: ClipboardList,
      color: 'blue',
      value: tasks.length
    },
    {
      id: 'progress',
      title: 'Орындалуда',
      icon: Clock,
      color: 'orange',
      value: tasks.filter(t => getStatus(t) === 'progress').length
    },
    {
      id: 'completed',
      title: 'Аяқталған',
      icon: CircleCheck,
      color: 'green',
      value: tasks.filter(t => getStatus(t) === 'completed').length
    },
    {
      id: 'overdue',
      title: 'Кешіктірілген',
      icon: AlertCircle,
      color: 'red',
      value: tasks.filter(t => getStatus(t) === 'overdue').length
    }
  ]

  const filtered = tasks.filter(task => {
    const matchesTab =
      activeTab === 'all' || getStatus(task) === activeTab

    const matchesSearch =
      `${task.title} ${task.subjectName || ''}`
        .toLowerCase()
        .includes(search.toLowerCase())

    return matchesTab && matchesSearch
  })

  function openModal(task = null) {
    setError('')
    setEditing(task?.id || null)

    setForm(task ? {
      title: task.title,
      subjectName: task.subjectName || '',
      planDate: task.planDate,
      planTime: task.planTime || '',
      priority: task.priority || 'medium'
    } : emptyForm())

    setModal(true)
  }

  function updateField(event) {
    const { name, value } = event.target
    setForm(previous => ({ ...previous, [name]: value }))
  }

  async function saveTask(event) {
    event.preventDefault()

    if (saving || !form.title.trim()) return

    try {
      setSaving(true)
      setError('')

      const payload = {
        ...form,
        title: form.title.trim()
      }

      if (editing) {
        await api.patch(`${endpoint}/${editing}`, payload)
      } else {
        await api.post(endpoint, payload)
      }

      setModal(false)
      await loadTasks()

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Тапсырманы сақтау мүмкін болмады.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function toggleTask(task) {
    try {
      setSaving(true)
      setError('')

      await api.patch(`${endpoint}/${task.id}/complete`, {
        isCompleted: !task.isCompleted
      })

      await loadTasks()
    } catch {
      setError('Тапсырма күйін өзгерту мүмкін болмады.')
    } finally {
      setSaving(false)
    }
  }

  async function deleteTask(task) {
    if (!window.confirm('Тапсырманы өшіргіңіз келе ме?')) return

    try {
      setSaving(true)
      setError('')

      await api.delete(`${endpoint}/${task.id}`)
      await loadTasks()
    } catch {
      setError('Тапсырманы өшіру мүмкін болмады.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="st-page">

      <div className="st-heading st-heading-flex">
        <div>
          <h1>Тапсырмалар</h1>
          <p>Оқу тапсырмаларыңызды және тапсыру мерзімдерін бақылаңыз.</p>
        </div>

        <button
          className="st-primary"
          disabled={!linked || saving || loading}
          onClick={() => openModal()}
        >
          <Plus size={20} />
          Тапсырма қосу
        </button>
      </div>

      {!linked && !loading && (
        <p>Академиялық аккаунт байланыстырылуы қажет.</p>
      )}

      {error && !modal && (
        <p className="st-error" role="alert">{error}</p>
      )}

      <div className="st-stat-grid">
        {statistics.map(({ title, icon: Icon, color, value }) => (
          <div className="st-card st-stat" key={title}>
            <div className={`st-icon ${color}`}>
              <Icon size={23} />
            </div>
            <div>
              <p>{title}</p>
              <h2>{loading ? '—' : value}</h2>
              <small>Жеке тапсырмалар</small>
            </div>
          </div>
        ))}
      </div>

      <div className="st-card st-task-list">

        <div className="st-list-header">
          <div>
            <h3>Менің тапсырмаларым</h3>
            <p>Жеке оқу тапсырмалары</p>
          </div>

          <div className="st-search">
            <Search size={19} />
            <input
              type="search"
              placeholder="Тапсырманы іздеу..."
              aria-label="Тапсырманы іздеу"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="st-tabs">
          {statistics.map(item => (
            <button
              key={item.id}
              type="button"
              aria-pressed={activeTab === item.id}
              className={activeTab === item.id ? 'active' : ''}
              onClick={() => setActiveTab(item.id)}
            >
              {item.id === 'all' ? 'Барлығы' : item.title}
            </button>
          ))}
        </div>

        <div className="st-table-scroll">
          <table className="st-table">
            <thead>
              <tr>
                <th>Тапсырма атауы</th>
                <th>Пән</th>
                <th>Тапсыру мерзімі</th>
                <th>Маңыздылығы</th>
                <th>Күйі</th>
                <th>Әрекеттер</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(task => (
                <tr key={task.id}>
                  <td>
                    <label className="st-task-title">
                      <input
                        type="checkbox"
                        checked={task.isCompleted}
                        disabled={saving || loading}
                        onChange={() => toggleTask(task)}
                      />
                      <span className={task.isCompleted ? 'st-done' : ''}>
                        {task.title}
                      </span>
                    </label>
                  </td>

                  <td>{task.subjectName || 'Жалпы'}</td>

                  <td>
                    {task.planDate.split('-').reverse().join('.')}
                    {task.planTime && <small className="st-time">{task.planTime}</small>}
                  </td>

                  <td>
                    <span className={`st-badge ${task.priority || 'medium'}`}>
                      {priorities[task.priority] || 'Орташа'}
                    </span>
                  </td>

                  <td>
                    <span className={`st-badge ${getStatus(task)}`}>
                      {statuses[getStatus(task)]}
                    </span>
                  </td>

                  <td>
                    <div className="st-actions">
                      <button
                        title="Өзгерту"
                        aria-label="Өзгерту"
                        disabled={saving}
                        onClick={() => openModal(task)}
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        className="st-delete"
                        title="Өшіру"
                        aria-label="Өшіру"
                        disabled={saving}
                        onClick={() => deleteTask(task)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!filtered.length && (
                <tr>
                  <td colSpan={6}>
                    <div className="st-empty">
                      <div className="st-empty-icon">
                        <ClipboardList size={34} />
                      </div>
                      <h3>
                        {loading ? 'Жүктелуде...' : 'Тапсырмалар табылмады'}
                      </h3>
                      <p>Жеке тапсырмаларыңызды осы жерден басқара аласыз.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="st-note">
        <Clock size={21} />
        <div>
          <strong>Тапсыру мерзімдерін бақылаңыз</strong>
          <p>Тапсырмаларды уақытында орындау оқу үлгерімін жақсартуға көмектеседі.</p>
        </div>
      </div>

      {modal && (
        <div className="st-overlay">
          <form
            className="st-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Тапсырма"
            onSubmit={saveTask}
          >
            <div className="st-modal-header">
              <h2>{editing ? 'Тапсырманы өзгерту' : 'Жаңа тапсырма'}</h2>
              <button type="button" aria-label="Жабу" disabled={saving}
                onClick={() => setModal(false)}>
                <X size={22} />
              </button>
            </div>

            <label>
              Тапсырма атауы
              <input name="title" value={form.title}
                onChange={updateField} maxLength={255}
                placeholder="Тапсырма атауын енгізіңіз"
                required autoFocus />
            </label>

            <label>
              Пән
              <select name="subjectName" value={form.subjectName}
                onChange={updateField}>
                <option value="">Жалпы тапсырма</option>
                {[...new Set([
                  ...subjects.map(s => s.name || s.subjectName).filter(Boolean),
                  form.subjectName
                ].filter(Boolean))].map(name => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </label>

            <label>
              Тапсыру мерзімі
              <input type="date" name="planDate"
                value={form.planDate} onChange={updateField} required />
            </label>

            <label>
              Уақыты
              <input type="time" name="planTime"
                value={form.planTime} onChange={updateField} />
            </label>

            <label>
              Маңыздылығы
              <select name="priority" value={form.priority}
                onChange={updateField}>
                <option value="low">Төмен</option>
                <option value="medium">Орташа</option>
                <option value="high">Жоғары</option>
              </select>
            </label>

            {error && <p className="st-error" role="alert">{error}</p>}

            <button className="st-primary" type="submit" disabled={saving}>
              {saving ? 'Сақталуда...' : 'Сақтау'}
            </button>
          </form>
        </div>
      )}

    </section>
  )
}

export default StudentTasks
