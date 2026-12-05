import useApiData from '../../services/useApiData'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users,
  Search,
  SlidersHorizontal,
  Eye,
  Upload
} from 'lucide-react'

import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import DataTable from '../../components/ui/DataTable'
import EmptyState from '../../components/ui/EmptyState'

import './Students.css'

export default function Students() {
  const navigate = useNavigate()

  const { data, loading, error } = useApiData('/students')
  const students = data?.students || []
  const [search, setSearch] = useState('')
  const [group, setGroup] = useState('all')
  const [risk, setRisk] = useState('all')
  const [sort, setSort] = useState('default')

  const groups = [
    ...new Set(
      students.map(student => student.group).filter(Boolean)
    )
  ]

  const filteredStudents = students
    .filter(student => {
      const matchesSearch = [
        student.fullName,
        student.group,
        student.specialty
      ].some(value =>
        String(value ?? '')
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )

      const matchesGroup =
        group === 'all' || student.group === group

      const matchesRisk =
        risk === 'all' ||
        (student.riskLevel ?? 'unknown') === risk

      return matchesSearch && matchesGroup && matchesRisk
    })
    .sort((a, b) => {
      if (sort === 'gpa-high') {
        return (b.gpa ?? -1) - (a.gpa ?? -1)
      }

      if (sort === 'gpa-low') {
        return (a.gpa ?? Infinity) - (b.gpa ?? Infinity)
      }

      if (sort === 'name') {
        return a.fullName.localeCompare(b.fullName, 'kk')
      }

      return 0
    })

  const resetFilters = () => {
    setSearch('')
    setGroup('all')
    setRisk('all')
    setSort('default')
  }

  if (loading) return <p>Жүктелуде...</p>
  if (error) return <p role="alert">{error}</p>

  const columns = [
    {
      key: 'fullName',
      label: 'Студент',
      render: (value, row) => (
        <div className="student-name-cell">

          <div className="student-avatar">
            {value?.slice(0, 1).toUpperCase() || '?'}
          </div>

          <div>
            <strong>{value}</strong>
            <span>{row.specialty || '—'}</span>
          </div>

        </div>
      )
    },
    {
      key: 'group',
      label: 'Тобы'
    },
    {
      key: 'gpa',
      label: 'GPA',
      render: value => (
        <strong className="student-gpa">
          {value != null ? Number(value).toFixed(2) : '—'}
        </strong>
      )
    },
    {
      key: 'attendance',
      label: 'Сабаққа қатысу',
      render: value => (
        value != null ? `${value}%` : '—'
      )
    },
    {
      key: 'riskLevel',
      label: 'Тәуекел деңгейі',
      render: value => <Badge level={value} />
    },
    {
      key: 'actions',
      label: 'Әрекет',
      render: (_, row) => (
        <Button
          variant="outline"
          icon={Eye}
          onClick={() =>
            navigate(`/advisor/students/${row.id}`)
          }
        >
          Қарау
        </Button>
      )
    }
  ]

  return (
    <div className="students-page">

      {/* Беттің тақырыбы */}

      <div className="students-page-header">

        <div>
          <h1>Студенттер</h1>

          <p>
            Студенттердің академиялық көрсеткіштері
            мен тәуекел деңгейлерін бақылау
          </p>
        </div>

        <Button icon={Upload} disabled>
          Excel жүктеу
        </Button>

      </div>

      {/* Статистика */}

      <div className="students-stats">

        <div className="student-stat">
          <span>Барлық студенттер</span>
          <strong>{students.length}</strong>
        </div>

        <div className="student-stat high">
          <span>Жоғары тәуекел</span>
          <strong>
            {students.filter(
              s => s.riskLevel === 'high'
            ).length}
          </strong>
        </div>

        <div className="student-stat medium">
          <span>Орташа тәуекел</span>
          <strong>
            {students.filter(
              s => s.riskLevel === 'medium'
            ).length}
          </strong>
        </div>

        <div className="student-stat low">
          <span>Төмен тәуекел</span>
          <strong>
            {students.filter(
              s => s.riskLevel === 'low'
            ).length}
          </strong>
        </div>

      </div>

      {/* Студенттер кестесі */}

      <Card
        title="Студенттер тізімі"
        subtitle="Академиялық деректерді іздеу және сүзгілеу"
      >

        <div className="students-filters">

          <div className="students-search">
            <Search size={20} />

            <input
              type="search"
              aria-label="Студентті іздеу"
              placeholder="Студентті іздеу..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            aria-label="Академиялық топ"
            value={group}
            onChange={e => setGroup(e.target.value)}
          >
            <option value="all">Барлық топтар</option>

            {groups.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            aria-label="Тәуекел деңгейі"
            value={risk}
            onChange={e => setRisk(e.target.value)}
          >
            <option value="all">Барлық тәуекелдер</option>
            <option value="high">Жоғары</option>
            <option value="medium">Орташа</option>
            <option value="low">Төмен</option>
            <option value="unknown">Анықталмаған</option>
          </select>

          <select
            aria-label="Сұрыптау"
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            <option value="default">Сұрыптау</option>
            <option value="gpa-high">GPA: жоғарыдан төмен</option>
            <option value="gpa-low">GPA: төменнен жоғары</option>
            <option value="name">Аты-жөні бойынша</option>
          </select>

          <Button
            variant="outline"
            icon={SlidersHorizontal}
            onClick={resetFilters}
          >
            Тазарту
          </Button>

        </div>

        <div className="students-result-count">
          Табылған студенттер: {filteredStudents.length}
        </div>

        {students.length === 0 ? (

          <EmptyState
            icon={Users}
            title="Студенттер әлі қосылмаған"
            description="Excel файлы жүктеліп, деректер өңделгеннен кейін студенттер осы жерде көрсетіледі."
          />

        ) : (

          <DataTable
            columns={columns}
            data={filteredStudents}
            emptyMessage="Іздеу бойынша студент табылмады"
          />

        )}

      </Card>

    </div>
  )
}
