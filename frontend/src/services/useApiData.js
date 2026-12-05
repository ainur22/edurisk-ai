import { useEffect, useState } from 'react'
import api from './api'

export default function useApiData(path) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    setLoading(true)
    setError('')
    setData(null)

    api.get(path)
      .then(response => {
        if (active) setData(response.data)
      })
      .catch(err => {
        if (active) {
          setError(
            err.response?.data?.message ||
            'Деректерді жүктеу мүмкін болмады'
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [path])

  return { data, loading, error }
}
