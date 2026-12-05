import useApiData from '../../services/useApiData'
import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  UserRound,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  ShieldAlert,
  Download,
  Lightbulb
} from 'lucide-react'

import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import DataTable from '../../components/ui/DataTable'
import EmptyState from '../../components/ui/EmptyState'
import GpaChart from '../../components/ui/GpaChart'

import './StudentProfile.css'

export default function StudentProfile() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data, loading, error } = useApiData(`/students/${id}`)
  const student = data?.student || null
  const subjects = data?.subjects || []
  const gpaHistory = data?.gpaHistory || []

  if (loading) return <p>Жүктелуде...</p>
  if (error) return <p role="alert">{error}</p>

  const columns = [
    {
      key: 'name',
      label: 'Пән атауы'
    },
    {
      key: 'credits',
      label: 'Кредит'
    },
    {
      key: 'semester',
      label: 'Семестр'
    },
    {
      key: 'grade',
      label: 'Баға'
    },
    {
      key: 'attendance',
      label: 'Қатысу',
      render: value =>
        value != null ? `${value}%` : '—'
    }
  ]

  return (
    <div className="student-profile-page">

      <div className="profile-page-header">

        <div>
          <Button
            variant="outline"
            icon={ArrowLeft}
            onClick={() => navigate('/advisor/students')}
          >
            Студенттер тізіміне қайту
          </Button>

          <h1>Студенттің жеке профилі</h1>

          <p>
            Академиялық көрсеткіштер және жеке талдау
          </p>
        </div>

        <Button icon={Download} disabled>
          Есепті жүктеу
        </Button>

      </div>

      {/* Студенттің жеке ақпараты */}

      <Card>
        <div className="profile-person">

          <div className="profile-avatar">
            <UserRound size={42} />
          </div>

          <div className="profile-person-info">

            <h2>
              {student?.fullName || 'Студент туралы ақпарат жоқ'}
            </h2>

            <div className="profile-person-details">

              <span>
                Мамандығы: {student?.specialty || '—'}
              </span>

              <span>
                Тобы: {student?.group || '—'}
              </span>

              <span>
                Курсы: {student?.course || '—'}
              </span>

              <span>
                ID: {id}
              </span>

            </div>

          </div>

          <Badge level={student?.riskLevel} />

        </div>
      </Card>

      {/* Академиялық көрсеткіштер */}

      <div className="profile-stats">

        <Card>
          <div className="profile-stat-icon blue">
            <GraduationCap size={26} />
          </div>

          <p>Орташа GPA</p>

          <h2>
            {student?.gpa != null
              ? Number(student.gpa).toFixed(2)
              : '—'}
          </h2>
        </Card>

        <Card>
          <div className="profile-stat-icon green">
            <CalendarCheck size={26} />
          </div>

          <p>Сабаққа қатысу</p>

          <h2>
            {student?.attendance != null
              ? `${student.attendance}%`
              : '—'}
          </h2>
        </Card>

        <Card>
          <div className="profile-stat-icon purple">
            <BookOpen size={26} />
          </div>

          <p>Пәндер саны</p>

          <h2>
            {student ? subjects.length : '—'}
          </h2>
        </Card>

        <Card>
          <div className="profile-stat-icon red">
            <ShieldAlert size={26} />
          </div>

          <p>Тәуекел деңгейі</p>

          <Badge level={student?.riskLevel} />
        </Card>

      </div>

      {/* График және тәуекел себептері */}

      <div className="profile-analysis-grid">

        <Card
          title="Академиялық үлгерім"
          subtitle="GPA көрсеткішінің өзгеруі"
        >
          <GpaChart data={gpaHistory} />
        </Card>

        <Card
          title="Тәуекел факторлары"
          subtitle="Академиялық тәуекелдің негізгі себептері"
        >

          {student?.riskFactors?.length > 0 ? (

            <ul className="profile-risk-list">
              {student.riskFactors.map((factor, index) => (
                <li key={index}>{factor}</li>
              ))}
            </ul>

          ) : (

            <EmptyState
              icon={ShieldAlert}
              title="Талдау нәтижесі жоқ"
              description="Академиялық деректер өңделгеннен кейін тәуекел себептері көрсетіледі."
            />

          )}

        </Card>

      </div>

      {/* Пәндер кестесі */}

      <Card
        title="Пәндер және бағалар"
        subtitle="Студенттің академиялық нәтижелері"
      >
        <DataTable
          columns={columns}
          data={subjects}
          emptyMessage="Пәндер туралы деректер жоқ"
        />
      </Card>

      {/* Жеке ұсыныстар */}

      <Card title="Жеке ұсыныстар">

        <div className="profile-recommendation">

          <div className="profile-stat-icon blue">
            <Lightbulb size={26} />
          </div>

          <div>
            <h3>Академиялық қолдау</h3>

            <p>
              {student?.recommendation ||
                'Жеке ұсыныстар академиялық деректер талданғаннан кейін көрсетіледі.'}
            </p>
          </div>

        </div>

      </Card>

    </div>
  )
}
