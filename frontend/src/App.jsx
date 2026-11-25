import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/advisor/Dashboard'

function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>

          <Route
            path="/"
            element={<Navigate to="/advisor/dashboard" replace />}
          />

          <Route
            path="/advisor/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="*"
            element={<h1>Бөлім әзірленуде</h1>}
          />

        </Routes>
      </AppLayout>
    </BrowserRouter>
  )
}

export default App