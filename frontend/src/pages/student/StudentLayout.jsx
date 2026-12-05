import { Routes, Route, Navigate } from 'react-router-dom'

import AppLayout from '../../components/layout/AppLayout'

import StudentDashboard from './StudentDashboard'
import StudentProcess from './StudentProcess'
import StudentProgress from './StudentProgress'
import StudentTasks from './StudentTasks'
import StudentAI from './StudentAI'
import StudentRecommendations from './StudentRecommendations'
import StudentSettings from './StudentSettings'

export default function StudentLayout() {
  return (
    <AppLayout role="student">

      <Routes>

        <Route
          index
          element={<Navigate to="dashboard" replace />}
        />

        <Route
          path="dashboard"
          element={<StudentDashboard />}
        />

        <Route
          path="process"
          element={<StudentProcess />}
        />

        <Route
          path="progress"
          element={<StudentProgress />}
        />

        <Route
          path="tasks"
          element={<StudentTasks />}
        />

        <Route
          path="ai"
          element={<StudentAI />}
        />

        <Route
          path="recommendations"
          element={<StudentRecommendations />}
        />

        <Route
          path="settings"
          element={<StudentSettings />}
        />

        <Route
          path="*"
          element={<Navigate to="dashboard" replace />}
        />

      </Routes>

    </AppLayout>
  )
}