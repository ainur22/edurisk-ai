import { Risks, Analytics, Predictions, Reports, Messages, Support, Assistant } from './pages/advisor/AdvisorModules'
﻿import AdvisorSettings from './pages/advisor/AdvisorSettings'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import AppLayout from './components/layout/AppLayout'
import ProtectedRoute from './context/ProtectedRoute'
import Login from './pages/Login'
import Dashboard from './pages/advisor/Dashboard'
import Students from './pages/advisor/Students'
import StudentProfile from './pages/advisor/StudentProfile'
import Journal from './pages/advisor/Journal'
import StudentLayout from './pages/student/StudentLayout'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/advisor/*"
          element={
            <ProtectedRoute role="advisor">
              <AppLayout role="advisor">
                <Routes>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="students" element={<Students />} />
                  <Route path="students/:id" element={<StudentProfile />} />
                  <Route path="journal" element={<Journal />} />
          <Route path="settings" element={<AdvisorSettings />} />                  <Route path="risks" element={<Risks />} />
                  <Route path="analytics" element={<Analytics />} />
                  <Route path="predictions" element={<Predictions />} />
                  <Route path="reports" element={<Reports />} />
                  <Route path="messages" element={<Messages />} />
                  <Route path="support" element={<Support />} />
                  <Route path="assistant" element={<Assistant />} />

                  <Route path="*" element={<h1>Бөлім әзірленуде</h1>} />
                </Routes>
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/student/*"
          element={
            <ProtectedRoute role="student">
              <StudentLayout />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

