import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import api from '../services/api'

export default function ProtectedRoute({ role, children }) {
  const [state, setState] = useState({
    loading: true,
    user: null,
    error: false
  })

  useEffect(() => {
    let active = true

    async function verify() {
      if (!localStorage.getItem('token')) {
        if (active) setState({ loading: false, user: null })
        return
      }

      try {
        const { data } = await api.get('/auth/me')

        if (!active) return

        localStorage.setItem('user', JSON.stringify(data.user))
        setState({ loading: false, user: data.user })
      } catch (error) {
        if (!active) return

        if (error.response?.status === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          setState({ loading: false, user: null })
        } else {
          setState({ loading: false, user: null, error: true })
        }
      }
    }

    verify()

    return () => {
      active = false
    }
  }, [])

  if (state.loading) {
    return <div style={{ padding: 32 }}>Жүктелуде...</div>
  }

  if (state.error) {
    return (
      <div style={{ padding: 32 }}>
        <p>Сервермен байланыс орнатылмады.</p>
        <button onClick={() => window.location.reload()}>
          Қайта жүктеу
        </button>
      </div>
    )
  }

  if (!state.user) {
    return <Navigate to="/login" replace />
  }

  if (state.user.role !== role) {
    return <Navigate to={`/${state.user.role}/dashboard`} replace />
  }

  return children
}
