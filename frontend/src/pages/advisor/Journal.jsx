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
  LockKeyhole,
  Clock
} from 'lucide-react'

import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import './Journal.css'

const gradeLimits = {
  'Аттестация 1': 30,
  'Аттестация 2': 30,
  'Емтихан': 40,
  'Қорытынды балл': 100
}

const getGradeMax = type => gradeLimits[type] ?? 100
const attendanceStatuses = {
  present: 'Қатысты',
  absent: 'Қатыспады',
  late: 'Кешікті',
  excused: 'Себепті'
}

export default function Journal() {
  const [tab, setTab] = useState('grades')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [search, setSearch] = useState('')
  const [group, setGroup] = useState('')
  const [subject, setSubject] = useState('')
  const [semester, setSemester] = useState('')

  const [permissions, setPermissions] = useState([])
  const [onlyMySubjects, setOnlyMySubjects] = useState(false)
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
      api.get('/journal/attendance'),
      api.get('/journal/permissions')
    ])
      .then(([s, sub, g, a, p]) => {
        if (!active) return
        setStudents(s.data.students)
        setSubjects(sub.data.subjects)
        setGrades(g.data.grades)
        setAttendance(a.data.attendance)
        setPermissions(p.data.permissions || [])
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
    assignmentId: '',
    studentId: '',
    subjectId: '',
    grade: '',
    assessmentType: 'Аттестация 1',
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
    if (row && !canEdit(row)) {
      alert('Бұл жазбаны өзгертуге рұқсат жоқ')
      return
    }
    setEditing(row)
    setForm(row ? { ...emptyForm, ...row } : emptyForm)
    setModal(true)
  }

  const saveRecord = async event => {
    event.preventDefault()

    if (saving) return
    if (!form.studentId || !form.subjectId) return

    if (!editing && !selectedAssignment) {
      alert('Өзіңізге бекітілген пәнді таңдаңыз')
      return
    }

    if (editing && !canEdit(editing)) return

    if (
      tab === 'grades' &&
      (
        form.grade === '' ||
        !Number.isFinite(Number(form.grade)) ||
        Number(form.grade) < 0 ||
        Number(form.grade) > getGradeMax(form.assessmentType)
      )
    ) {
      alert(`Баға 0 мен ${getGradeMax(form.assessmentType)} аралығында болуы керек`)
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

  const sameId = (a, b) => String(a) === String(b)

  const canEdit = row => {
    const student = getStudent(row.studentId)

    return permissions.some(p =>
      sameId(p.subjectId, row.subjectId) &&
      sameId(p.advisorId, row.advisorId) &&
      p.groupName === student?.group &&
      p.academicYear === row.academicYear &&
      sameId(p.semester, row.semester)
    )
  }

  const selectedAssignment = permissions.find(p =>
    sameId(p.assignmentId, form.assignmentId)
  )

  const records = tab === 'grades' ? grades : attendance

  const filteredRecords = records.filter(row => {
    const student = getStudent(row.studentId)
    const course = getSubject(row.subjectId)

    return (
      (!onlyMySubjects || permissions.some(p =>
        sameId(p.subjectId, row.subjectId) &&
        p.groupName === student?.group
      )) &&
      (!search ||
        student?.fullName
          ?.toLowerCase()
          .includes(search.toLowerCase())) &&
      (!group || student?.group === group) &&
      (!subject || String(row.subjectId) === subject) &&
      (!semester || String(course?.semester) === semester)
    )
  })
  const totalPages = Math.max(
    1, Math.ceil(filteredRecords.length / pageSize)
  )

  const currentPage = Math.min(page, totalPages)

  const visibleRecords = filteredRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  useEffect(() => {
    setPage(1)
  }, [tab, search, group, subject, semester, pageSize])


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
          disabled={loading || !students.length || !permissions.length}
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

                <div className="journal-permission-panel">
          <div>
            <strong>Менің пәндерім</strong>
            <p>Өзгертуге бекітілген пәндер: {permissions.length}</p>
          </div>

          <div className="journal-permission-switch">
            <button
              type="button"
              className={!onlyMySubjects ? 'active' : ''}
              onClick={() => {
                setOnlyMySubjects(false)
                setPage(1)
              }}
            >
              Барлық пәндер
            </button>

            <button
              type="button"
              className={onlyMySubjects ? 'active' : ''}
              onClick={() => {
                setOnlyMySubjects(true)
                setPage(1)
              }}
            >
              Менің пәндерім
            </button>
          </div>
        </div>

        {loading && <p>Журнал жүктелуде...</p>}
        {error && <p role="alert">{error}</p>}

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

                {visibleRecords.map(row => (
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
                        <div>
      <strong>{row.grade} / {getGradeMax(row.assessmentType)}</strong>
      <div style={{fontSize:12, opacity:0.7}}>{row.assessmentType}</div>
    </div>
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
                          disabled={!canEdit(row)}
                          title={canEdit(row) ? "Өзгерту" : "Тек көру"}
                          onClick={() => openModal(row)}
                        >
                          {canEdit(row) ? <Pencil size={18} /> : <LockKeyhole size={18} />}
                        </button>

                        {tab === 'grades' && canEdit(row) && (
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
        {filteredRecords.length > 0 && (
          <div className="journal-pagination">

            <span>
              {(currentPage - 1) * pageSize + 1}–
              {Math.min(currentPage * pageSize, filteredRecords.length)}
              {' / '}{filteredRecords.length} жазба
            </span>

            <div className="journal-pagination-buttons">

              <select
                aria-label="Бір беттегі жазбалар саны"
                value={pageSize}
                onChange={e => setPageSize(Number(e.target.value))}
              >
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>

              <Button
                variant="outline"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
              >
                Алдыңғы
              </Button>

              <span>{currentPage} / {totalPages}</span>

              <Button
                variant="outline"
                disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                Келесі
              </Button>

            </div>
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

              {!editing && (
                <label>
                  Менің пәндерім

                  <select
                    required
                    value={form.assignmentId}
                    onChange={e => {
                      const assignment = permissions.find(p =>
                        String(p.assignmentId) === e.target.value
                      )

                      setForm(previous => ({
                        ...previous,
                        assignmentId: e.target.value,
                        subjectId: assignment?.subjectId || '',
                        studentId: ''
                      }))
                    }}
                  >
                    <option value="">Пәнді таңдаңыз</option>

                    {permissions.map(p => (
                      <option
                        key={p.assignmentId}
                        value={p.assignmentId}
                      >
                        {p.subjectName} — {p.groupName} —
                        {p.semester}-семестр ({p.academicYear})
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label>
                Студент

                <select
                  required
                  value={form.studentId}
                   disabled={!!editing || !selectedAssignment}
                  onChange={e =>
                    updateForm('studentId', e.target.value)
                  }
                >
                  <option value="">Студентті таңдаңыз</option>

                  {students.filter(s =>
                     editing
                       ? sameId(s.id, editing.studentId)
                       : s.group === selectedAssignment?.groupName
                   ).map(s => (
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
                   disabled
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
                    Баға (0–{getGradeMax(form.assessmentType)})

                    <input
                      type="number"
                      min="0"
                      max={getGradeMax(form.assessmentType)}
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
                       disabled={!!editing}
                      onChange={e =>
                        updateForm('assessmentType', e.target.value)
                      }
                    >
                      <option>Ағымдық бақылау</option>
                      <option>Практикалық жұмыс</option>
                      <option>Зертханалық жұмыс</option>
                      <option>Аттестация 1</option>
                       <option>Аттестация 2</option>
                       <option>Қорытынды балл</option>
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





