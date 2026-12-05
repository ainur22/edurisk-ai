import api from '../../services/api'
import { useState, useEffect } from 'react'
import {
  BookOpen,
  CalendarCheck,
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react'

import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import './Journal.css'

const attendanceStatuses = {
  present: 'Қатысты',
  absent: 'Қатыспады',
  late: 'Кешікті',
  excused: 'Себепті'
}

export default function Journal() {
  const [tab, setTab] = useState('grades')
  const [search, setSearch] = useState('')
  const [group, setGroup] = useState('')
  const [subject, setSubject] = useState('')
  const [semester, setSemester] = useState('')

  const [students, setStudents] = useState([])
  const [subjects, setSubjects] = useState([])
  const [grades, setGrades] = useState([])
  const [attendance, setAttendance] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true

    Promise.all([
      api.get('/students'),
      api.get('/journal/subjects'),
      api.get('/journal/grades'),
      api.get('/journal/attendance')
    ])
      .then(([s, sub, g, a]) => {
        if (!active) return
        setStudents(s.data.students)
        setSubjects(sub.data.subjects)
        setGrades(g.data.grades)
        setAttendance(a.data.attendance)
      })
      .catch(err => {
        if (active) setError(
          err.response?.data?.message ||
          'Журналды жүктеу мүмкін болмады'
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [])

  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)

  const emptyForm = {
    studentId: '',
    subjectId: '',
    grade: '',
    assessmentType: 'Ағымдық бақылау',
    status: 'present',
    date: new Date().toLocaleDateString('en-CA'),
    lessonNumber: 1
  }

  const [form, setForm] = useState(emptyForm)

  const groups = [
    ...new Set(students.map(s => s.group).filter(Boolean))
  ]

  const semesters = [
    ...new Set(subjects.map(s => s.semester).filter(Boolean))
  ]

  const updateForm = (key, value) => {
    setForm(previous => ({
      ...previous,
      [key]: value
    }))
  }

  const openModal = (row = null) => {
    setEditing(row)
    setForm(row ? { ...emptyForm, ...row } : emptyForm)
    setModal(true)
  }

  const saveRecord = async event => {
    event.preventDefault()

    if (saving) return
    if (!form.studentId || !form.subjectId) return

    if (
      tab === 'grades' &&
      (
        form.grade === '' ||
        !Number.isFinite(Number(form.grade)) ||
        Number(form.grade) < 0 ||
        Number(form.grade) > 100
      )
    ) {
      alert('Баға 0 мен 100 аралығында болуы керек')
      return
    }

    try {
      setSaving(true)

      const path = `/journal/${tab}`

      const response = editing
        ? await api.patch(`${path}/${editing.id}`, form)
        : await api.post(path, form)

      const record = response.data.record

      const setter = tab === 'grades'
        ? setGrades
        : setAttendance

      setter(previous =>
        editing
          ? previous.map(item =>
              item.id === editing.id ? record : item
            )
          : [record, ...previous]
      )

      setModal(false)

    } catch (err) {
      alert(
        err.response?.data?.message ||
        'Жазбаны сақтау мүмкін болмады'
      )
    } finally {
      setSaving(false)
    }
  }

  const deleteGrade = async id => {
    if (saving) return
    if (!window.confirm('Бағаны өшіргіңіз келе ме?')) return

    try {
      setSaving(true)
      await api.delete(`/journal/grades/${id}`)
      setGrades(previous =>
        previous.filter(item => item.id !== id)
      )
    } catch (err) {
      alert(
        err.response?.data?.message ||
        'Бағаны өшіру мүмкін болмады'
      )
    } finally {
      setSaving(false)
    }
  }

  const getStudent = id =>
    students.find(s => String(s.id) === String(id))

  const getSubject = id =>
    subjects.find(s => String(s.id) === String(id))

  const records = tab === 'grades' ? grades : attendance

  const filteredRecords = records.filter(row => {
    const student = getStudent(row.studentId)
    const course = getSubject(row.subjectId)

    return (
      (!search ||
        student?.fullName
          ?.toLowerCase()
          .includes(search.toLowerCase())) &&
      (!group || student?.group === group) &&
      (!subject || String(row.subjectId) === subject) &&
      (!semester || String(course?.semester) === semester)
    )
  })

  return (
    <div className="journal-page">

      <div className="journal-header">
        <div>
          <h1>Электронды журнал</h1>
          <p>
            Студенттердің бағалары мен сабаққа қатысуын басқару
          </p>
        </div>

        <Button
          icon={Plus}
          disabled={!students.length || !subjects.length}
          onClick={() => openModal()}
        >
          {tab === 'grades'
            ? 'Баға қосу'
            : 'Қатысуды белгілеу'}
        </Button>
      </div>

      <div className="journal-stats">

        <Card>
          <div className="journal-stat-icon blue">
            <Users size={24} />
          </div>
          <p>Студенттер саны</p>
          <h2>{students.length}</h2>
        </Card>

        <Card>
          <div className="journal-stat-icon green">
            <CheckCircle size={24} />
          </div>
          <p>Қатысты</p>
          <h2>
            {attendance.filter(
              a => a.status === 'present'
            ).length}
          </h2>
        </Card>

        <Card>
          <div className="journal-stat-icon red">
            <XCircle size={24} />
          </div>
          <p>Қатыспады</p>
          <h2>
            {attendance.filter(
              a => a.status === 'absent'
            ).length}
          </h2>
        </Card>

        <Card>
          <div className="journal-stat-icon orange">
            <Clock size={24} />
          </div>
          <p>Кешікті</p>
          <h2>
            {attendance.filter(
              a => a.status === 'late'
            ).length}
          </h2>
        </Card>

      </div>

      <Card>

        <div className="journal-tabs">

          <button
            className={tab === 'grades' ? 'active' : ''}
            onClick={() => setTab('grades')}
          >
            <BookOpen size={20} />
            Бағалар
          </button>

          <button
            className={tab === 'attendance' ? 'active' : ''}
            onClick={() => setTab('attendance')}
          >
            <CalendarCheck size={20} />
            Сабаққа қатысу
          </button>

        </div>

        <div className="journal-filters">

          <div className="journal-search">
            <Search size={20} />

            <input
              aria-label="Студентті іздеу"
              placeholder="Студентті іздеу..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            aria-label="Топ"
            value={group}
            onChange={e => setGroup(e.target.value)}
          >
            <option value="">Барлық топтар</option>

            {groups.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            aria-label="Пән"
            value={subject}
            onChange={e => setSubject(e.target.value)}
          >
            <option value="">Барлық пәндер</option>

            {subjects.map(item => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Семестр"
            value={semester}
            onChange={e => setSemester(e.target.value)}
          >
            <option value="">Барлық семестрлер</option>

            {semesters.map(item => (
              <option key={item} value={item}>
                {item}-семестр
              </option>
            ))}
          </select>

          <Button
            variant="outline"
            onClick={() => {
              setSearch('')
              setGroup('')
              setSubject('')
              setSemester('')
            }}
          >
            Тазарту
          </Button>

        </div>

        {filteredRecords.length === 0 ? (

          <EmptyState
            icon={tab === 'grades' ? BookOpen : CalendarCheck}
            title={
              tab === 'grades'
                ? 'Бағалар әлі қосылмаған'
                : 'Қатысу деректері жоқ'
            }
            description="Студенттердің академиялық деректері қосылғаннан кейін журнал толтырылады."
          />

        ) : (

          <div className="journal-table-wrapper">

            <table className="journal-table">

              <thead>
                <tr>
                  <th>Студент</th>
                  <th>Тобы</th>
                  <th>Пән</th>
                  <th>Күні</th>

                  <th>
                    {tab === 'grades'
                      ? 'Баға'
                      : 'Қатысу мәртебесі'}
                  </th>

                  <th>Әрекеттер</th>
                </tr>
              </thead>

              <tbody>

                {filteredRecords.map(row => (
                  <tr key={row.id}>

                    <td>
                      {getStudent(row.studentId)?.fullName}
                    </td>

                    <td>
                      {getStudent(row.studentId)?.group}
                    </td>

                    <td>
                      {getSubject(row.subjectId)?.name}
                    </td>

                    <td>{row.date}</td>

                    <td>
                      {tab === 'grades' ? (
                        <strong>{row.grade}</strong>
                      ) : (
                        <span
                          className={`journal-status ${row.status}`}
                        >
                          {attendanceStatuses[row.status]}
                        </span>
                      )}
                    </td>

                    <td>
                      <div className="journal-actions">

                        <button
                          type="button"
                          aria-label="Өзгерту"
                          onClick={() => openModal(row)}
                        >
                          <Pencil size={18} />
                        </button>

                        {tab === 'grades' && (
                          <button
                            type="button"
                            className="delete"
                            aria-label="Өшіру"
                            onClick={() => deleteGrade(row.id)}
                          >
                            <Trash2 size={18} />
                          </button>
                        )}

                      </div>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

        )}

      </Card>

      {modal && (

        <div className="journal-modal-overlay">

          <div
            className="journal-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Журнал жазбасы"
          >

            <h2>
              {editing
                ? 'Жазбаны өзгерту'
                : tab === 'grades'
                  ? 'Баға қосу'
                  : 'Қатысуды белгілеу'}
            </h2>

            <form onSubmit={saveRecord}>

              <label>
                Студент

                <select
                  required
                  value={form.studentId}
                  onChange={e =>
                    updateForm('studentId', e.target.value)
                  }
                >
                  <option value="">Студентті таңдаңыз</option>

                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.fullName}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Пән

                <select
                  required
                  value={form.subjectId}
                  onChange={e =>
                    updateForm('subjectId', e.target.value)
                  }
                >
                  <option value="">Пәнді таңдаңыз</option>

                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Күні

                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={e =>
                    updateForm('date', e.target.value)
                  }
                />
              </label>

              {tab === 'grades' ? (

                <>
                  <label>
                    Баға (0–100)

                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      required
                      value={form.grade}
                      onChange={e =>
                        updateForm('grade', e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Бағалау түрі

                    <select
                      value={form.assessmentType}
                      onChange={e =>
                        updateForm('assessmentType', e.target.value)
                      }
                    >
                      <option>Ағымдық бақылау</option>
                      <option>Практикалық жұмыс</option>
                      <option>Зертханалық жұмыс</option>
                      <option>Аралық бақылау</option>
                      <option>Емтихан</option>
                    </select>
                  </label>
                </>

              ) : (

                <>
                  <label>
                    Сабақ нөмірі

                    <input
                      type="number"
                      min="1"
                      required
                      value={form.lessonNumber}
                      onChange={e =>
                        updateForm('lessonNumber', e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Қатысу мәртебесі

                    <select
                      value={form.status}
                      onChange={e =>
                        updateForm('status', e.target.value)
                      }
                    >
                      {Object.entries(attendanceStatuses).map(
                        ([key, value]) => (
                          <option key={key} value={key}>
                            {value}
                          </option>
                        )
                      )}
                    </select>
                  </label>
                </>

              )}

              <div className="journal-modal-actions">

                <Button
                  variant="outline"
                  onClick={() => setModal(false)}
                >
                  Болдырмау
                </Button>

                <Button type="submit" disabled={saving}>
                  Сақтау
                </Button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  )
}
