import './StudentProgress.css'
import useStudentData from '../../services/useStudentData'
import { useState } from 'react'
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

import './StudentProcess.css'

const days = [
  'Дүйсенбі',
  'Сейсенбі',
  'Сәрсенбі',
  'Бейсенбі',
  'Жұма'
]

const hours = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00'
]

function StudentProcess() {
  const { student, subjects, loading, error } = useStudentData()
  const [activeTab, setActiveTab] = useState('subjects')
  const [week, setWeek] = useState(0)

  if (loading) return <p>Жүктелуде...</p>
  if (error) return <p role="alert">{error}</p>

  const monday = new Date()
  monday.setHours(0, 0, 0, 0)
  monday.setDate(
    monday.getDate() - (monday.getDay() + 6) % 7 + week * 7
  )

  const friday = new Date(monday)
  friday.setDate(friday.getDate() + 4)

  const formatDate = date =>
    date.toLocaleDateString('kk-KZ', {
      day: 'numeric',
      month: 'long'
    })

  return (
    <section className="sp-page">

      <div className="sp-heading">
        <h1>Оқу процесі</h1>
        <p>Пәндеріңізді және сабақ кестеңізді бақылаңыз.</p>
      </div>

      <div className="sp-tabs">

        <button
          className={activeTab === 'subjects' ? 'active' : ''}
          onClick={() => setActiveTab('subjects')}
        >
          <BookOpen size={19} />
          Менің пәндерім
        </button>

        <button
          className={activeTab === 'schedule' ? 'active' : ''}
          onClick={() => setActiveTab('schedule')}
        >
          <CalendarDays size={19} />
          Сабақ кестесі
        </button>

      </div>

      {activeTab === 'subjects' && (
        <>

          <div className="sp-stat-grid">

            <div className="sp-card">
              <span>Жалпы пәндер</span>
              <h2>{subjects.length}</h2>
            </div>

            <div className="sp-card">
              <span>Жалпы кредиттер</span>
              <h2>{subjects.length && subjects.every(s => s.credits != null) ? subjects.reduce((sum, s) => sum + Number(s.credits), 0) : "—"}</h2>
            </div>

            <div className="sp-card">
              <span>Орташа қорытынды балл</span>
              <h2>{student?.averageGrade ?? "—"}</h2>
            </div>

          </div>

          <div className="sp-card">

            <h3>Менің пәндерім</h3>

            {subjects.length ? (
  <div className="spr-table-scroll">
    <table className="spr-table">
      <thead>
        <tr>
          <th>Пән</th>
          <th>Кредит</th>
          <th>Семестр</th>
          <th>Атт. 1 / 30</th>
          <th>Атт. 2 / 30</th>
          <th>Семестр / 60</th>
          <th>Емтихан / 40</th>
          <th>Қорытынды / 100</th>
          <th>Әріптік баға</th>
          <th>Қатысу</th>
        </tr>
      </thead>
      <tbody>
        {subjects.map(s => (
          <tr key={s.id}>
            <td>{s.name}</td>
            <td>{s.credits ?? '—'}</td>
            <td>{s.semester ?? "—"}</td>
            <td>{s.attestation1 ?? '—'}</td>
            <td>{s.attestation2 ?? '—'}</td>
            <td>{s.semesterScore ?? '—'}</td>
            <td>{s.exam ?? '—'}</td>
            <td><strong>{s.officialTotal ?? '—'}</strong></td>
            <td>{s.letterGrade ?? '—'}</td>
            <td>{s.attendance == null ? '—' : `${s.attendance}%`}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
) : (
<div className="sp-empty">
              <BookOpen size={38} />
              <h3>Пәндер әзірге қолжетімсіз</h3>
              <p>
                Академиялық деректер жүйеге енгізілгеннен
                кейін пәндер осы жерде көрсетіледі.
              </p>
            </div>
)}

          </div>

        </>
      )}

      {activeTab === 'schedule' && (

        <div className="sp-card">

          <div className="sp-calendar-header">

            <div>
              <h3>Апталық сабақ кестесі</h3>
              <p>
                {formatDate(monday)} — {formatDate(friday)}
              </p>
            </div>

            <div className="sp-calendar-actions">

              <button
                aria-label="Алдыңғы апта"
                onClick={() => setWeek(week - 1)}
              >
                <ChevronLeft size={20} />
              </button>

              <button onClick={() => setWeek(0)}>
                Бүгін
              </button>

              <button
                aria-label="Келесі апта"
                onClick={() => setWeek(week + 1)}
              >
                <ChevronRight size={20} />
              </button>

            </div>

          </div>

          <div className="sp-calendar-scroll">

            <div className="sp-calendar">

              <div className="sp-calendar-day">Уақыт</div>

              {days.map((day, index) => {
                const date = new Date(monday)
                date.setDate(date.getDate() + index)

                return (
                  <div className="sp-calendar-day" key={day}>
                    <strong>{day}</strong>
                    <span>{date.getDate()}</span>
                  </div>
                )
              })}

              {hours.map(hour => (
                <div className="sp-calendar-row" key={hour}>

                  <div className="sp-calendar-time">
                    {hour}
                  </div>

                  {days.map(day => (
                    <div
                      className="sp-calendar-cell"
                      key={day}
                    />
                  ))}

                </div>
              ))}

            </div>

          </div>

          <p className="sp-calendar-note">
            Сабақ кестесінің деректері әзірге қолжетімсіз.
          </p>

        </div>
      )}

    </section>
  )
}

export default StudentProcess

